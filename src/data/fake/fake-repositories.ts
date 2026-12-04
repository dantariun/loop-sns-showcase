import type { AppNotification, AuthSession, Comment, Message, Post, User } from '@/entities';
import type {
  AuthRepository,
  ChatRepository,
  FeedRepository,
  NotificationRepository,
  Repositories,
  SearchRepository,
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
};

/** 최신순 정렬 — 피드·탐색이 공유한다 */
const byNewest = (a: Post, b: Post) => b.createdAt - a.createdAt;

function requirePost(id: string): Post {
  const post = db.posts.find((p) => p.id === id);
  if (!post) throw new Error(`게시물 없음: ${id}`);
  return post;
}

const feed: FeedRepository = {
  async feed() {
    return delay([...db.posts].sort(byNewest));
  },

  async post(id) {
    return delay(db.posts.find((p) => p.id === id) ?? null);
  },

  async comments(postId) {
    return delay(db.comments.get(postId) ?? []);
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

  async addComment(postId, body) {
    const comment: Comment = {
      id: `${postId}_c_${Date.now()}`,
      postId,
      author: db.me,
      body,
      likeCount: 0,
      liked: false,
      createdAt: Date.now(),
    };
    db.comments.set(postId, [...(db.comments.get(postId) ?? []), comment]);

    const post = requirePost(postId);
    db.posts = replaceById(db.posts, { ...post, commentCount: post.commentCount + 1 });

    return delay(comment);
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

/** 더미 구현 묶음 */
export const fakeRepositories: Repositories = {
  auth,
  feed,
  users,
  notifications,
  chat,
  search,
};
