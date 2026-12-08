import type { User } from './user';

export interface Comment {
  id: string;
  postId: string;
  author: User;
  body: string;
  likeCount: number;
  liked: boolean;
  /** 답글이면 부모 댓글 id, 최상위 댓글이면 null */
  parentId: string | null;
  /** 이 댓글에 달린 답글 수 — 목록에서 "답글 N개" 를 그리는 데 쓴다 */
  replyCount: number;
  /** 수정된 적이 있는지 — 화면에 "(수정됨)" 을 붙인다 */
  edited: boolean;
  /** epoch millis */
  createdAt: number;
}
