import type {
  AppNotification,
  AuthSession,
  ChatThread,
  Comment,
  Faq,
  FaqCategory,
  Inquiry,
  Message,
  Notice,
  Post,
  User,
} from '@/entities';

/**
 * 데이터 계약.
 *
 * 화면은 이 인터페이스만 알고, 구현이 더미인지 HTTP 인지 모른다.
 * 실제 API 가 생기면 `src/data/index.ts` 의 바인딩만 교체하면 된다 —
 * Kotlin 쪽 Repository + DI 모듈과 같은 역할이다.
 *
 * 전부 Promise 를 돌려준다. 더미라도 비동기 경계를 유지해야
 * 로딩·에러·재시도 경로가 실제와 같은 모양으로 검증된다.
 */

/** 글쓰기 화면이 모아 보내는 초안 */
export interface NewPostDraft {
  /** 선택한 미디어 id 목록 — 첫 장이 대표 */
  mediaIds: string[];
  body: string;
  hashtags: string[];
  locationTag: string | null;
}

/** 로그인 화면이 보내는 자격 증명 */
export interface Credentials {
  /** 숫자만 — 화면에서 하이픈을 떼고 넘긴다 */
  phone: string;
  password: string;
}

/** 인증번호 발송 결과 */
export interface SmsChallenge {
  /** 이 시각까지 유효하다 (epoch ms) — 타이머는 이 값으로 그린다 */
  expiresAt: number;
  /**
   * 더미 구현만 돌려주는 인증번호.
   *
   * 실제 서버는 절대 내려보내지 않는다. 포트폴리오 앱에 실제 SMS 발송이 없어
   * 화면이 "데모용 인증번호" 를 안내할 수 있도록 두었다.
   */
  devCode: string | null;
}

/** 회원가입 3단계를 모두 지나고 한 번에 보내는 값 */
export interface SignUpDraft {
  phone: string;
  email: string;
  password: string;
  handle: string;
  displayName: string;
  /** 선택 약관 — 필수 약관은 동의 없이 여기까지 올 수 없다 */
  agreedMarketing: boolean;
}

export interface AuthRepository {
  login(credentials: Credentials): Promise<AuthSession>;
  /** 만료된 액세스 토큰을 재발급 — 리프레시 토큰이 죽었으면 거절한다 */
  refresh(refreshToken: string): Promise<AuthSession>;
  logout(): Promise<void>;
  /** 인증번호 발송 — 가입·계정 찾기가 함께 쓴다 */
  requestSmsCode(phone: string): Promise<SmsChallenge>;
  /** 틀리거나 만료되면 거절한다 */
  verifySmsCode(phone: string, code: string): Promise<void>;
  signUp(draft: SignUpDraft): Promise<AuthSession>;
  /** 쓸 수 있는 아이디면 true */
  isHandleAvailable(handle: string): Promise<boolean>;
  /** 번호로 가입된 아이디 — 없으면 null */
  findHandle(phone: string): Promise<string | null>;
  /** 인증을 통과한 번호의 비밀번호를 바꾼다 */
  resetPassword(phone: string, password: string): Promise<void>;
  /**
   * 회원 탈퇴 — 되돌릴 수 없다.
   *
   * 비밀번호를 다시 받는다. 로그인 상태로 들어온 화면이라도
   * 기기를 잠깐 빌려준 사이에 눌리는 것을 막아야 한다.
   */
  deleteAccount(password: string): Promise<void>;
}

/**
 * 커서 페이지.
 *
 * offset 이 아니라 커서를 쓴다 — 보고 있는 동안 앞에 새 글이 끼어들면
 * offset 기반은 같은 글을 두 번 보내거나 한 건을 건너뛴다.
 */
export interface Page<T> {
  items: T[];
  /** 다음 페이지를 요청할 커서. null 이면 끝이다 */
  nextCursor: string | null;
}

/** 홈 피드의 두 갈래 */
export type FeedScope = 'following' | 'recommended';

export interface FeedParams {
  scope: FeedScope;
  /** 첫 페이지는 비워 둔다 */
  cursor?: string | null;
  limit?: number;
}

/** 게시물을 피드에서 치우는 이유 */
export type PostReportReason = 'spam' | 'inappropriate' | 'fake' | 'other';

export interface FeedRepository {
  feed(params: FeedParams): Promise<Page<Post>>;
  post(id: string): Promise<Post | null>;
  /** 최상위 댓글만 — 답글은 replies 로 따로 받는다 */
  comments(postId: string): Promise<Comment[]>;
  /** 한 댓글에 달린 답글 */
  replies(commentId: string): Promise<Comment[]>;
  toggleLike(postId: string): Promise<Post>;
  toggleBookmark(postId: string): Promise<Post>;
  /** 좋아요한 사람 목록 */
  likers(postId: string): Promise<User[]>;
  /** parentId 를 주면 그 댓글의 답글이 된다 */
  addComment(postId: string, body: string, parentId?: string | null): Promise<Comment>;
  /** 내 댓글만 수정할 수 있다 */
  editComment(commentId: string, body: string): Promise<Comment>;
  /** 내 댓글만 삭제할 수 있다. 답글이 달려 있으면 함께 지운다 */
  deleteComment(commentId: string): Promise<void>;
  /** 관심 없음 — 내 피드에서만 치운다 */
  hidePost(postId: string): Promise<void>;
  /** 신고 — 접수하고 피드에서도 치운다 */
  reportPost(postId: string, reason: PostReportReason): Promise<void>;
  /** 특정 사용자가 작성한 게시물 (프로필 그리드용) */
  postsBy(userId: string): Promise<Post[]>;
  /** 북마크한 게시물 */
  bookmarks(): Promise<Post[]>;
  /** 새 게시물 등록 — 작성자는 항상 나 */
  createPost(draft: NewPostDraft): Promise<Post>;
}

/** 프로필 편집 화면이 모아 보내는 수정분 */
export interface ProfilePatch {
  handle: string;
  displayName: string;
  bio: string;
}

export interface UserRepository {
  me(): Promise<User>;
  user(id: string): Promise<User | null>;
  suggestions(): Promise<User[]>;
  toggleFollow(userId: string): Promise<User>;
  followers(userId: string): Promise<User[]>;
  following(userId: string): Promise<User[]>;
  /** 내 프로필 수정 — handle 이 이미 쓰이고 있으면 거절한다 */
  updateMe(patch: ProfilePatch): Promise<User>;
}

export interface NotificationRepository {
  notifications(): Promise<AppNotification[]>;
  unreadCount(): Promise<number>;
  markAllRead(): Promise<void>;
  /** 알림 한 건을 읽음 처리 — 목록에서 눌렀을 때 */
  markRead(id: string): Promise<AppNotification>;
  /** 알림 한 건 삭제 — 스와이프 */
  remove(id: string): Promise<void>;
}

export interface ChatRepository {
  threads(): Promise<ChatThread[]>;
  messages(threadId: string): Promise<Message[]>;
  send(threadId: string, body: string): Promise<Message>;
}

export interface SearchRepository {
  trendingTags(): Promise<string[]>;
  suggestedUsers(): Promise<User[]>;
  /** 탐색 그리드: 미디어가 있는 게시물 */
  explore(): Promise<Post[]>;
  searchUsers(query: string): Promise<User[]>;
  searchPosts(query: string): Promise<Post[]>;
}

/** 1:1 문의 작성 화면이 모아 보내는 값 */
export interface NewInquiryDraft {
  category: FaqCategory;
  title: string;
  body: string;
}

/**
 * 고객센터 — 운영자 웹이 쓴 것을 앱이 읽는 쪽.
 *
 * 공지는 **읽음 상태가 사람마다 다르다.** 목록을 받을 때 함께 내려오고,
 * 미읽음 수는 알림과 같은 규칙으로 목록에서 파생시킨다.
 */
export interface SupportRepository {
  notices(): Promise<Notice[]>;
  notice(id: string): Promise<Notice | null>;
  unreadNoticeCount(): Promise<number>;
  /** 공지 한 건 읽음 처리 — 상세에 들어갔을 때 */
  markNoticeRead(id: string): Promise<Notice>;
  /** 카테고리를 주면 그것만, 비우면 전체 */
  faqs(category?: FaqCategory | null): Promise<Faq[]>;
  /** 내 문의 내역 — 최근 순 */
  inquiries(): Promise<Inquiry[]>;
  inquiry(id: string): Promise<Inquiry | null>;
  /** 제목·본문이 비어 있으면 거절한다 */
  createInquiry(draft: NewInquiryDraft): Promise<Inquiry>;
}

/** 앱이 쓰는 저장소 묶음 — 이 한 덩어리를 통째로 갈아끼운다 */
export interface Repositories {
  auth: AuthRepository;
  feed: FeedRepository;
  users: UserRepository;
  notifications: NotificationRepository;
  chat: ChatRepository;
  search: SearchRepository;
  support: SupportRepository;
}
