import type {
  AppNotification,
  AuthSession,
  Comment,
  Inquiry,
  Message,
  Notice,
  Post,
  User,
} from '@/entities';
import type {
  AuthRepository,
  ChatRepository,
  FeedParams,
  FeedRepository,
  NotificationRepository,
  Page,
  Repositories,
  SearchRepository,
  SupportRepository,
  UserRepository,
} from '../repositories';
import { allUsers, db, delay, replaceById, syncUserEverywhere } from './db';
import { DEMO_SMS_CODE, trendingTags } from './dummy-data';

/** 인증번호 유효 시간 — 화면 타이머도 이 값에서 나온다 */
const SMS_TTL_MS = 3 * 60 * 1000;
/** 액세스 토큰 유효 시간. 짧게 잡아 두어야 재발급 경로가 실제로 돌아간다. */
const ACCESS_TTL_MS = 30 * 60 * 1000;

/** 발급 일련번호 — 같은 밀리초에 두 번 발급해도 토큰이 겹치지 않게 */
let tokenSeq = 0;

function issueSession(userId: string): AuthSession {
  tokenSeq += 1;
  const refreshToken = `rt_${userId}_${tokenSeq}`;
  db.refreshTokens.set(refreshToken, userId);
  return {
    accessToken: `at_${userId}_${tokenSeq}`,
    refreshToken,
    expiresAt: Date.now() + ACCESS_TTL_MS,
    userId,
  };
}

const auth: AuthRepository = {
  async login({ phone, password }) {
    const account = db.accounts.find((a) => a.phone === phone);
    // 번호가 없는 경우와 비밀번호가 틀린 경우를 구분해서 알리지 않는다 —
    // 어느 번호가 가입되어 있는지 알려 주는 셈이 된다.
    if (!account || account.password !== password) {
      throw new Error('번호 또는 비밀번호가 올바르지 않습니다');
    }
    return delay(issueSession(account.userId));
  },

  async refresh(refreshToken) {
    const userId = db.refreshTokens.get(refreshToken);
    if (!userId) throw new Error('다시 로그인해 주세요');
    // 한 번 쓴 리프레시 토큰은 버린다 (rotation)
    db.refreshTokens.delete(refreshToken);
    return delay(issueSession(userId));
  },

  async logout() {
    db.refreshTokens.clear();
    db.smsCodes.clear();
    return delay(undefined);
  },

  async requestSmsCode(phone) {
    const expiresAt = Date.now() + SMS_TTL_MS;
    db.smsCodes.set(phone, { code: DEMO_SMS_CODE, expiresAt });
    return delay({ expiresAt, devCode: DEMO_SMS_CODE });
  },

  async verifySmsCode(phone, code) {
    const issued = db.smsCodes.get(phone);
    if (!issued) throw new Error('인증번호를 먼저 요청해 주세요');
    if (issued.expiresAt < Date.now()) {
      db.smsCodes.delete(phone);
      throw new Error('인증번호가 만료되었습니다. 다시 받아 주세요');
    }
    if (issued.code !== code) throw new Error('인증번호가 일치하지 않습니다');
    return delay(undefined);
  },

  async signUp(draft) {
    if (db.accounts.some((a) => a.phone === draft.phone)) {
      throw new Error('이미 가입된 번호입니다');
    }
    if (allUsers().some((u) => u.handle === draft.handle)) {
      throw new Error('이미 사용 중인 아이디입니다');
    }

    const userId = `u_${Date.now()}`;
    db.accounts = [
      ...db.accounts,
      { userId, phone: draft.phone, email: draft.email, password: draft.password },
    ];

    // 가입한 사람이 곧 "나" 가 된다 — 더미 서버에 로그인 개념이 하나뿐이라서다
    const user: User = {
      id: userId,
      handle: draft.handle,
      displayName: draft.displayName,
      bio: '',
      avatarUrl: null,
      followerCount: 0,
      followingCount: 0,
      postCount: 0,
      isFollowing: false,
      isMe: true,
    };
    // db.users 에는 넣지 않는다 — 나는 db.me 에만 산다는 규칙을 깨면 목록에 내가 두 번 뜬다
    db.me = user;
    db.smsCodes.delete(draft.phone);

    return delay(issueSession(userId));
  },

  async isHandleAvailable(handle) {
    const taken = allUsers().some((u) => u.handle === handle.trim().toLowerCase());
    return delay(!taken);
  },

  async findHandle(phone) {
    const account = db.accounts.find((a) => a.phone === phone);
    if (!account) return delay(null);
    return delay(allUsers().find((u) => u.id === account.userId)?.handle ?? null);
  },

  async resetPassword(phone, password) {
    const account = db.accounts.find((a) => a.phone === phone);
    if (!account) throw new Error('가입되지 않은 번호입니다');
    db.accounts = db.accounts.map((a) => (a.phone === phone ? { ...a, password } : a));
    db.smsCodes.delete(phone);
    return delay(undefined);
  },

  async deleteAccount(password) {
    const account = db.accounts.find((a) => a.userId === db.me.id);
    if (!account || account.password !== password) {
      throw new Error('비밀번호가 올바르지 않습니다');
    }

    // 계정만 지우고 글을 남기면 작성자 없는 게시물이 피드에 떠 있게 된다.
    // 탈퇴 안내 문구에 적은 대로 글·댓글까지 함께 걷어낸다.
    db.accounts = db.accounts.filter((a) => a.userId !== db.me.id);
    db.posts = db.posts.filter((p) => p.author.id !== db.me.id);
    for (const [postId, list] of db.comments) {
      db.comments.set(
        postId,
        list.filter((c) => c.author.id !== db.me.id),
      );
      syncCommentCount(postId);
    }

    db.refreshTokens.clear();
    db.smsCodes.clear();
    return delay(undefined);
  },
};

/** 최신순 정렬 — 피드·탐색이 공유한다 */
const byNewest = (a: Post, b: Post) => b.createdAt - a.createdAt;

function requirePost(id: string): Post {
  const post = db.posts.find((p) => p.id === id);
  if (!post) throw new Error(`게시물 없음: ${id}`);
  return post;
}

/** 댓글 id 일련번호 — 같은 밀리초에 두 건을 달아도 겹치지 않게 */
let commentSeq = 0;

/** 한 페이지 기본 크기 — 화면 하나를 조금 넘기는 정도 */
const PAGE_SIZE = 6;

/**
 * 커서 한 칸 잘라내기.
 *
 * 커서는 "마지막으로 보낸 항목의 id" 다. 그 다음 칸부터 limit 개를 보낸다 —
 * 그 사이 앞쪽에 글이 끼어들어도 이미 본 글이 다시 오지 않는다.
 */
function paginate<T extends { id: string }>(
  list: T[],
  cursor: string | null,
  limit: number,
): Page<T> {
  const start = cursor ? list.findIndex((item) => item.id === cursor) + 1 : 0;
  // 커서가 가리키던 항목이 사라졌으면(삭제·숨김) 처음부터 — 조용히 빈 목록을 주는 것보다 낫다
  const from = cursor && start === 0 ? 0 : start;
  const items = list.slice(from, from + limit);
  const last = items.at(-1);
  const hasMore = last ? list.indexOf(last) < list.length - 1 : false;
  return { items, nextCursor: hasMore && last ? last.id : null };
}

/** 피드에 보일 게시물 — 숨긴 것은 빠진다 */
function visiblePosts(): Post[] {
  return db.posts.filter((p) => !db.hiddenPostIds.has(p.id)).sort(byNewest);
}

/** 한 게시물의 댓글 전체 (답글 포함) */
function commentsOf(postId: string): Comment[] {
  return db.comments.get(postId) ?? [];
}

/** 댓글 id 로 그 댓글과 속한 게시물을 함께 찾는다 */
function findComment(commentId: string): { postId: string; comment: Comment } {
  for (const [postId, list] of db.comments) {
    const comment = list.find((c) => c.id === commentId);
    if (comment) return { postId, comment };
  }
  throw new Error(`댓글 없음: ${commentId}`);
}

/** 게시물의 댓글 수를 실제 목록에서 다시 센다 — 답글까지 포함 */
function syncCommentCount(postId: string): void {
  const post = db.posts.find((p) => p.id === postId);
  if (!post) return;
  db.posts = replaceById(db.posts, { ...post, commentCount: commentsOf(postId).length });
}

const feed: FeedRepository = {
  async feed({ scope, cursor = null, limit = PAGE_SIZE }: FeedParams) {
    const all = visiblePosts();
    // 팔로잉은 내가 보기로 한 사람들(+나), 추천은 아직 팔로우하지 않은 사람들
    const scoped = all.filter((p) =>
      scope === 'following'
        ? p.author.isMe || p.author.isFollowing
        : !p.author.isMe && !p.author.isFollowing,
    );
    return delay(paginate(scoped, cursor, limit));
  },

  async post(id) {
    return delay(db.posts.find((p) => p.id === id) ?? null);
  },

  async comments(postId) {
    return delay(commentsOf(postId).filter((c) => c.parentId === null));
  },

  async replies(commentId) {
    const { postId } = findComment(commentId);
    return delay(commentsOf(postId).filter((c) => c.parentId === commentId));
  },

  async toggleLike(postId) {
    const post = requirePost(postId);
    const next: Post = {
      ...post,
      liked: !post.liked,
      likeCount: post.likeCount + (post.liked ? -1 : 1),
    };
    db.posts = replaceById(db.posts, next);
    return delay(next);
  },

  async toggleBookmark(postId) {
    const post = requirePost(postId);
    const next: Post = { ...post, bookmarked: !post.bookmarked };
    db.posts = replaceById(db.posts, next);
    return delay(next);
  },

  async addComment(postId, body, parentId = null) {
    // 답글의 답글은 받지 않는다 — 스레드가 두 단 이상 깊어지면 목록이 읽히지 않는다
    if (parentId) {
      const { comment: parent } = findComment(parentId);
      if (parent.parentId) throw new Error('답글에는 답글을 달 수 없습니다');
    }

    commentSeq += 1;
    const comment: Comment = {
      id: `${postId}_c_${commentSeq}`,
      postId,
      author: db.me,
      body,
      likeCount: 0,
      liked: false,
      parentId,
      replyCount: 0,
      edited: false,
      createdAt: Date.now(),
    };

    let list = [...commentsOf(postId), comment];
    if (parentId) {
      list = list.map((c) => (c.id === parentId ? { ...c, replyCount: c.replyCount + 1 } : c));
    }
    db.comments.set(postId, list);
    syncCommentCount(postId);

    return delay(comment);
  },

  async editComment(commentId, body) {
    const { postId, comment } = findComment(commentId);
    if (!comment.author.isMe) throw new Error('내가 쓴 댓글만 수정할 수 있습니다');

    const next: Comment = { ...comment, body: body.trim(), edited: true };
    db.comments.set(postId, replaceById(commentsOf(postId), next));
    return delay(next);
  },

  async deleteComment(commentId) {
    const { postId, comment } = findComment(commentId);
    if (!comment.author.isMe) throw new Error('내가 쓴 댓글만 삭제할 수 있습니다');

    // 부모를 지우면 그 아래 답글도 함께 사라진다 — 주인 없는 답글이 남지 않게
    let list = commentsOf(postId).filter((c) => c.id !== commentId && c.parentId !== commentId);
    if (comment.parentId) {
      list = list.map((c) =>
        c.id === comment.parentId ? { ...c, replyCount: Math.max(0, c.replyCount - 1) } : c,
      );
    }
    db.comments.set(postId, list);
    syncCommentCount(postId);

    return delay(undefined);
  },

  async likers(postId) {
    const post = requirePost(postId);
    if (!post.liked && post.likeCount === 0) return delay([]);

    // 더미 단계라 실제 명단이 없다. 게시물마다 같은 사람이 같은 순서로 나오도록
    // id 를 시드 삼아 고르고, 내가 눌렀으면 맨 앞에 나를 세운다.
    const seed = postId.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    // 193명을 다 흉내 낼 필요는 없다 — "최근에 누른 몇 명" 만 보여준다
    const count = 3 + (seed % Math.max(1, db.users.length - 3));
    const picked = Array.from({ length: count }, (_, i) => db.users[(seed + i) % db.users.length]);

    return delay(post.liked ? [db.me, ...picked] : picked);
  },

  async hidePost(postId) {
    requirePost(postId);
    db.hiddenPostIds.add(postId);
    return delay(undefined);
  },

  async reportPost(postId, reason) {
    requirePost(postId);
    db.reports.set(postId, reason);
    // 신고한 글을 계속 보여줄 이유가 없다
    db.hiddenPostIds.add(postId);
    return delay(undefined);
  },

  async postsBy(userId) {
    return delay(db.posts.filter((p) => p.author.id === userId).sort(byNewest));
  },

  async bookmarks() {
    return delay(db.posts.filter((p) => p.bookmarked).sort(byNewest));
  },

  async createPost(draft) {
    const post: Post = {
      id: `me_${Date.now()}`,
      author: db.me,
      body: draft.body,
      mediaUrls: draft.mediaIds,
      hashtags: draft.hashtags,
      locationTag: draft.locationTag,
      likeCount: 0,
      commentCount: 0,
      liked: false,
      bookmarked: false,
      createdAt: Date.now(),
    };
    db.posts = [post, ...db.posts];
    db.comments.set(post.id, []);
    db.me = { ...db.me, postCount: db.me.postCount + 1 };
    return delay(post);
  },
};

const users: UserRepository = {
  async me() {
    return delay(db.me);
  },

  async user(id) {
    if (id === db.me.id) return delay(db.me);
    return delay(db.users.find((u) => u.id === id) ?? null);
  },

  async suggestions() {
    return delay(db.users.filter((u) => !u.isFollowing).slice(0, 5));
  },

  async toggleFollow(userId) {
    const target = db.users.find((u) => u.id === userId);
    if (!target) throw new Error(`사용자 없음: ${userId}`);

    const next: User = {
      ...target,
      isFollowing: !target.isFollowing,
      followerCount: target.followerCount + (target.isFollowing ? -1 : 1),
    };
    syncUserEverywhere(next);

    // 내 팔로잉 수도 따라 움직인다
    db.me = {
      ...db.me,
      followingCount: db.me.followingCount + (target.isFollowing ? -1 : 1),
    };

    return delay(next);
  },

  async followers(userId) {
    // 더미: 본인을 제외한 사용자 중 앞쪽 일부
    return delay(db.users.filter((u) => u.id !== userId).slice(0, 6));
  },

  async following(userId) {
    return delay(db.users.filter((u) => u.id !== userId && u.isFollowing));
  },

  async updateMe(patch) {
    const handle = patch.handle.trim();
    const taken = db.users.some((u) => u.id !== db.me.id && u.handle === handle);
    if (taken) throw new Error('이미 사용 중인 아이디입니다');

    const next: User = {
      ...db.me,
      handle,
      displayName: patch.displayName.trim(),
      bio: patch.bio.trim(),
    };
    // 내 이름은 게시물·댓글·대화방에도 박혀 있다 — 한 번에 갈아끼운다
    syncUserEverywhere(next);

    return delay(next);
  },
};

const notifications: NotificationRepository = {
  async notifications() {
    return delay([...db.notifications].sort((a, b) => b.createdAt - a.createdAt));
  },

  async unreadCount() {
    return delay(db.notifications.filter((n) => !n.read).length);
  },

  async markAllRead() {
    db.notifications = db.notifications.map((n) => (n.read ? n : { ...n, read: true }));
    return delay(undefined);
  },

  async markRead(id) {
    const target = db.notifications.find((n) => n.id === id);
    if (!target) throw new Error(`알림 없음: ${id}`);

    const next: AppNotification = { ...target, read: true };
    db.notifications = replaceById(db.notifications, next);
    return delay(next);
  },

  async remove(id) {
    db.notifications = db.notifications.filter((n) => n.id !== id);
    return delay(undefined);
  },
};

const chat: ChatRepository = {
  async threads() {
    return delay([...db.threads].sort((a, b) => b.lastMessageAt - a.lastMessageAt));
  },

  async messages(threadId) {
    // 방에 들어가면 읽음 처리
    const thread = db.threads.find((t) => t.id === threadId);
    if (thread && thread.unreadCount > 0) {
      db.threads = replaceById(db.threads, { ...thread, unreadCount: 0 });
    }
    return delay(db.messages.get(threadId) ?? []);
  },

  async send(threadId, body) {
    const message: Message = {
      id: `${threadId}_m_${Date.now()}`,
      threadId,
      senderId: db.me.id,
      body,
      sentAt: Date.now(),
      mine: true,
    };
    db.messages.set(threadId, [...(db.messages.get(threadId) ?? []), message]);

    const thread = db.threads.find((t) => t.id === threadId);
    if (thread) {
      db.threads = replaceById(db.threads, {
        ...thread,
        lastMessage: body,
        lastMessageAt: message.sentAt,
      });
    }
    return delay(message);
  },
};

const search: SearchRepository = {
  async trendingTags() {
    return delay(trendingTags);
  },

  async suggestedUsers() {
    return delay(db.users.filter((u) => !u.isFollowing).slice(0, 6));
  },

  async explore() {
    return delay(db.posts.filter((p) => p.mediaUrls.length > 0).sort(byNewest));
  },

  async searchUsers(query) {
    const q = query.trim().toLowerCase();
    if (!q) return delay([]);
    return delay(
      db.users.filter(
        (u) => u.handle.toLowerCase().includes(q) || u.displayName.toLowerCase().includes(q),
      ),
    );
  },

  async searchPosts(query) {
    const q = query.trim().toLowerCase();
    if (!q) return delay([]);
    return delay(
      db.posts.filter(
        (p) =>
          p.body.toLowerCase().includes(q) || p.hashtags.some((t) => t.toLowerCase().includes(q)),
      ),
    );
  },
};

/** 문의 id 일련번호 — 같은 밀리초에 두 번 보내도 id 가 겹치지 않게 */
let inquirySeq = 0;

const support: SupportRepository = {
  async notices() {
    return delay([...db.notices].sort((a, b) => b.createdAt - a.createdAt));
  },

  async notice(id) {
    return delay(db.notices.find((n) => n.id === id) ?? null);
  },

  async unreadNoticeCount() {
    return delay(db.notices.filter((n) => !n.read).length);
  },

  async markNoticeRead(id) {
    const target = db.notices.find((n) => n.id === id);
    if (!target) throw new Error(`공지 없음: ${id}`);

    const next: Notice = { ...target, read: true };
    db.notices = replaceById(db.notices, next);
    return delay(next);
  },

  async faqs(category) {
    const list = category ? db.faqs.filter((f) => f.category === category) : db.faqs;
    return delay([...list]);
  },

  async inquiries() {
    return delay([...db.inquiries].sort((a, b) => b.createdAt - a.createdAt));
  },

  async inquiry(id) {
    return delay(db.inquiries.find((i) => i.id === id) ?? null);
  },

  async createInquiry({ category, title, body }) {
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    // 화면에서도 막지만 저장소가 다시 본다 — 빈 문의가 내역에 쌓이면 지울 길이 없다
    if (!trimmedTitle || !trimmedBody) throw new Error('제목과 내용을 모두 입력해 주세요');

    inquirySeq += 1;
    const inquiry: Inquiry = {
      id: `iq_new_${inquirySeq}`,
      category,
      title: trimmedTitle,
      body: trimmedBody,
      createdAt: Date.now(),
      // 더미 단계에서는 답변을 자동으로 달지 않는다. 보내자마자 답이 와 있으면
      // "답변 대기" 상태를 화면에서 확인할 수 없다.
      answer: null,
    };
    db.inquiries = [inquiry, ...db.inquiries];
    return delay(inquiry);
  },
};

/** 더미 구현 묶음 */
export const fakeRepositories: Repositories = {
  auth,
  feed,
  users,
  notifications,
  chat,
  search,
  support,
};
