/**
 * 쿼리 키 단일 출처.
 *
 * 문자열을 화면에 흩어두면 무효화 대상이 조용히 어긋난다.
 * 계층 구조라 `qk.posts.all` 하나로 그 아래를 통째로 무효화할 수 있다.
 */
export const qk = {
  auth: {
    all: ['auth'] as const,
    /** 아이디 사용 가능 여부 — 아이디별로 따로 캐시한다 */
    handle: (handle: string) => [...qk.auth.all, 'handle', handle] as const,
  },
  posts: {
    all: ['posts'] as const,
    /** 피드는 갈래마다 따로 캐시한다 — 탭을 오갈 때 목록이 섞이지 않게 */
    feed: (scope: string) => [...qk.posts.all, 'feed', scope] as const,
    detail: (id: string) => [...qk.posts.all, 'detail', id] as const,
    byUser: (userId: string) => [...qk.posts.all, 'by-user', userId] as const,
    bookmarks: () => [...qk.posts.all, 'bookmarks'] as const,
    comments: (postId: string) => [...qk.posts.all, 'comments', postId] as const,
    replies: (commentId: string) => [...qk.posts.all, 'replies', commentId] as const,
    likers: (postId: string) => [...qk.posts.all, 'likers', postId] as const,
  },
  users: {
    all: ['users'] as const,
    me: () => [...qk.users.all, 'me'] as const,
    detail: (id: string) => [...qk.users.all, 'detail', id] as const,
    suggestions: () => [...qk.users.all, 'suggestions'] as const,
    followers: (id: string) => [...qk.users.all, 'followers', id] as const,
    following: (id: string) => [...qk.users.all, 'following', id] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: () => [...qk.notifications.all, 'list'] as const,
    unreadCount: () => [...qk.notifications.all, 'unread-count'] as const,
  },
  chat: {
    all: ['chat'] as const,
    threads: () => [...qk.chat.all, 'threads'] as const,
    messages: (threadId: string) => [...qk.chat.all, 'messages', threadId] as const,
  },
  support: {
    all: ['support'] as const,
    notices: () => [...qk.support.all, 'notices'] as const,
    notice: (id: string) => [...qk.support.all, 'notice', id] as const,
    /** 공지 미읽음 수 — 목록에서 파생시키되 키는 따로 둔다(설정 화면이 목록 없이 본다) */
    unreadNotices: () => [...qk.support.all, 'unread-notices'] as const,
    /** 카테고리별로 따로 캐시한다 — 칩을 오갈 때 목록이 섞이지 않게 */
    faqs: (category: string) => [...qk.support.all, 'faqs', category] as const,
    inquiries: () => [...qk.support.all, 'inquiries'] as const,
    inquiry: (id: string) => [...qk.support.all, 'inquiry', id] as const,
  },
  search: {
    all: ['search'] as const,
    trending: () => [...qk.search.all, 'trending'] as const,
    suggested: () => [...qk.search.all, 'suggested'] as const,
    explore: () => [...qk.search.all, 'explore'] as const,
    users: (q: string) => [...qk.search.all, 'users', q] as const,
    posts: (q: string) => [...qk.search.all, 'posts', q] as const,
  },
} as const;
