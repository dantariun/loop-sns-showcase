import type {
  AppNotification,
  ChatThread,
  Comment,
  Faq,
  Inquiry,
  Message,
  Notice,
  Post,
  User,
} from '@/entities';
import type { Account } from './dummy-data';
import * as seed from './dummy-data';

/**
 * 인메모리 "서버".
 *
 * 저장소 구현이 읽고 쓰는 유일한 상태다. 화면이 여기에 직접 접근하지 않는 것이 핵심 —
 * 그래야 나중에 이 파일을 통째로 들어내고 HTTP 구현을 넣어도 화면이 그대로 돈다.
 *
 * React 상태가 아니라 평범한 모듈 변수다. 서버를 흉내 내는 자리이므로
 * 렌더링과 무관해야 하고, 변경 전파는 TanStack Query 캐시가 맡는다.
 */

interface Db {
  me: User;
  users: User[];
  posts: Post[];
  comments: Map<string, Comment[]>;
  notifications: AppNotification[];
  threads: ChatThread[];
  messages: Map<string, Message[]>;
  /** 가입된 계정 — 로그인·가입·비밀번호 재설정이 읽고 쓴다 */
  accounts: Account[];
  /** 발송된 인증번호: 번호 -> { code, 만료 시각 } */
  smsCodes: Map<string, { code: string; expiresAt: number }>;
  /** 살아 있는 리프레시 토큰: 토큰 -> 주인. 로그아웃하면 비운다 */
  refreshTokens: Map<string, string>;
  /** 관심 없음·신고로 내 피드에서 치운 게시물 */
  hiddenPostIds: Set<string>;
  /** 접수된 신고: 게시물 -> 사유 */
  reports: Map<string, string>;
  /** 공지사항 — 운영자가 쓰고 앱은 읽기만 한다 (read 플래그만 앱이 바꾼다) */
  notices: Notice[];
  faqs: Faq[];
  /** 내가 보낸 1:1 문의 */
  inquiries: Inquiry[];
}

function initialDb(): Db {
  return {
    me: { ...seed.me },
    users: seed.users.map((u) => ({ ...u })),
    posts: seed.posts.map((p) => ({ ...p })),
    comments: new Map(seed.posts.map((p) => [p.id, seed.commentsFor(p.id)])),
    notifications: seed.notifications.map((n) => ({ ...n })),
    threads: seed.threads.map((t) => ({ ...t })),
    messages: new Map(seed.threads.map((t) => [t.id, seed.messagesFor(t.id)])),
    accounts: seed.accounts.map((a) => ({ ...a })),
    smsCodes: new Map(),
    refreshTokens: new Map(),
    hiddenPostIds: new Set(),
    reports: new Map(),
    notices: seed.notices.map((n) => ({ ...n })),
    faqs: seed.faqs.map((f) => ({ ...f })),
    inquiries: seed.inquiries.map((i) => ({ ...i })),
  };
}

export const db: Db = initialDb();

/** 테스트에서 각 케이스를 깨끗한 상태로 시작시킨다 */
export function resetDb(): void {
  Object.assign(db, initialDb());
}

/**
 * 네트워크 왕복 흉내.
 *
 * 0 이 아니어야 스켈레톤·당겨서 새로고침·낙관적 업데이트가 실제로 보이는 경로를 탄다.
 * 테스트에서는 0 으로 떨어뜨려 기다리지 않는다.
 */
export const LATENCY_MS = process.env.NODE_ENV === 'test' ? 0 : 220;

export function delay<T>(value: T, ms: number = LATENCY_MS): Promise<T> {
  if (ms <= 0) return Promise.resolve(value);
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/**
 * 나를 포함한 전체 사용자.
 *
 * `db.users` 에 나는 들어 있지 않다 — 시드가 `me` 를 따로 들고 있다.
 * 아이디 중복처럼 "모든 사용자" 를 봐야 하는 자리에서 이 함수를 쓴다.
 */
export function allUsers(): User[] {
  return [db.me, ...db.users];
}

/** 목록 안의 한 항목만 교체한 새 배열 — 불변 갱신 */
export function replaceById<T extends { id: string }>(list: T[], next: T): T[] {
  return list.map((item) => (item.id === next.id ? next : item));
}

/** 사용자 정보가 바뀌면 그 사용자가 박혀 있는 게시물·댓글·대화방도 같이 갱신한다 */
export function syncUserEverywhere(next: User): void {
  if (next.isMe) db.me = next;
  db.users = replaceById(db.users, next);
  db.posts = db.posts.map((p) => (p.author.id === next.id ? { ...p, author: next } : p));
  db.threads = db.threads.map((t) => (t.peer.id === next.id ? { ...t, peer: next } : t));
  for (const [postId, list] of db.comments) {
    db.comments.set(
      postId,
      list.map((c) => (c.author.id === next.id ? { ...c, author: next } : c)),
    );
  }
}
