import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { repositories } from '@/data';
import { qk } from '@/data/query-keys';
import type { FeedScope, Page, PostReportReason } from '@/data/repositories';
import type { Comment, Post } from '@/entities';

/**
 * 홈 피드 — 커서 페이징.
 *
 * 갈래(팔로잉/추천)마다 캐시가 따로라 탭을 오가도 각자 읽던 자리를 지킨다.
 */
export function useFeed(scope: FeedScope) {
  return useInfiniteQuery({
    queryKey: qk.posts.feed(scope),
    queryFn: ({ pageParam }) => repositories.feed.feed({ scope, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function usePost(id: string) {
  return useQuery({
    queryKey: qk.posts.detail(id),
    queryFn: () => repositories.feed.post(id),
    enabled: Boolean(id),
  });
}

export function useComments(postId: string) {
  return useQuery({
    queryKey: qk.posts.comments(postId),
    queryFn: () => repositories.feed.comments(postId),
    enabled: Boolean(postId),
  });
}

/** 한 댓글의 답글 — 펼쳤을 때만 받는다 */
export function useReplies(commentId: string, enabled: boolean) {
  return useQuery({
    queryKey: qk.posts.replies(commentId),
    queryFn: () => repositories.feed.replies(commentId),
    enabled: enabled && Boolean(commentId),
  });
}

export function useLikers(postId: string) {
  return useQuery({
    queryKey: qk.posts.likers(postId),
    queryFn: () => repositories.feed.likers(postId),
    enabled: Boolean(postId),
  });
}

/** 무한 쿼리 캐시인지 — 피드만 이 모양이고 나머지는 평범한 배열이다 */
function isPaged(value: unknown): value is InfiniteData<Page<Post>, string | null> {
  return typeof value === 'object' && value !== null && 'pages' in value;
}

/**
 * 게시물이 들어 있을 수 있는 모든 캐시에 같은 변경을 적용한다.
 *
 * 한 게시물이 피드·상세·프로필 그리드·북마크에 동시에 떠 있을 수 있어,
 * 한 곳만 고치면 탭을 옮겼을 때 좋아요가 되돌아간 것처럼 보인다.
 *
 * 피드가 무한 쿼리로 바뀌면서 캐시 모양이 두 가지가 됐다 — 평범한 배열과
 * `{ pages }`. 배열만 보던 때 그대로 두면 피드에서 누른 좋아요가 반영되지 않는다.
 */
function patchPostEverywhere(
  queryClient: ReturnType<typeof useQueryClient>,
  postId: string,
  patch: (post: Post) => Post,
) {
  const apply = (p: Post) => (p.id === postId ? patch(p) : p);

  queryClient.setQueriesData({ queryKey: qk.posts.all }, (old: unknown) => {
    if (Array.isArray(old)) return old.map(apply);
    if (isPaged(old)) {
      return {
        ...old,
        pages: old.pages.map((page) => ({ ...page, items: page.items.map(apply) })),
      };
    }
    return old;
  });

  queryClient.setQueryData<Post | null>(qk.posts.detail(postId), (old) => (old ? patch(old) : old));
}

/** 좋아요·북마크가 공유하는 낙관적 토글 — 실패하면 찍어둔 스냅샷으로 되돌린다 */
function useOptimisticPostToggle(
  mutationFn: (postId: string) => Promise<Post>,
  patch: (post: Post) => Post,
  onSettled?: (queryClient: ReturnType<typeof useQueryClient>) => void,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,

    onMutate: async (postId: string) => {
      await queryClient.cancelQueries({ queryKey: qk.posts.all });
      const snapshot = queryClient.getQueriesData({ queryKey: qk.posts.all });
      patchPostEverywhere(queryClient, postId, patch);
      return { snapshot };
    },

    onError: (_err, _postId, context) => {
      for (const [key, data] of context?.snapshot ?? []) {
        queryClient.setQueryData(key, data);
      }
    },

    onSettled: () => onSettled?.(queryClient),
  });
}

/** 좋아요 토글 — 응답을 기다리지 않고 먼저 반영하고, 실패하면 되돌린다 */
export function useToggleLike() {
  return useOptimisticPostToggle(
    (postId) => repositories.feed.toggleLike(postId),
    (p) => ({ ...p, liked: !p.liked, likeCount: p.likeCount + (p.liked ? -1 : 1) }),
  );
}

/** 북마크 토글 */
export function useToggleBookmark() {
  return useOptimisticPostToggle(
    (postId) => repositories.feed.toggleBookmark(postId),
    (p) => ({ ...p, bookmarked: !p.bookmarked }),
    // 북마크 목록은 구성이 바뀌므로 서버 기준으로 다시 받는다
    (queryClient) => {
      queryClient.invalidateQueries({ queryKey: qk.posts.bookmarks() });
    },
  );
}

/**
 * 관심 없음 · 신고.
 *
 * 둘 다 결과가 같다 — 그 게시물이 내 피드에서 사라진다. 낙관적으로 먼저 치우지 않고
 * 서버가 받은 뒤 피드를 다시 받는다. 잘못 눌렀을 때 되돌릴 길이 없는 동작이라
 * "사라졌는데 사실은 안 사라졌다" 가 더 나쁘다.
 */
export function useHidePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, reason }: { postId: string; reason?: PostReportReason }) =>
      reason ? repositories.feed.reportPost(postId, reason) : repositories.feed.hidePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.posts.all });
    },
  });
}

export function useAddComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ body, parentId = null }: { body: string; parentId?: string | null }) =>
      repositories.feed.addComment(postId, body, parentId),
    onSuccess: (comment) => {
      queryClient.invalidateQueries({ queryKey: qk.posts.comments(postId) });
      // 답글은 부모 아래 목록도 다시 받아야 한다
      if (comment.parentId) {
        queryClient.invalidateQueries({ queryKey: qk.posts.replies(comment.parentId) });
      }
      patchPostEverywhere(queryClient, postId, (p) => ({
        ...p,
        commentCount: p.commentCount + 1,
      }));
    },
  });
}

export function useEditComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, body }: { commentId: string; body: string }) =>
      repositories.feed.editComment(commentId, body),

    // 본문만 바뀌고 목록 구성은 그대로라 바로 반영해도 어긋날 것이 없다
    onSuccess: (next) => {
      const key = next.parentId ? qk.posts.replies(next.parentId) : qk.posts.comments(postId);
      queryClient.setQueryData<Comment[]>(key, (old) =>
        old?.map((c) => (c.id === next.id ? next : c)),
      );
    },
  });
}

export function useDeleteComment(postId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (comment: Comment) => repositories.feed.deleteComment(comment.id),

    onSuccess: (_void, comment) => {
      queryClient.invalidateQueries({ queryKey: qk.posts.comments(postId) });
      if (comment.parentId) {
        queryClient.invalidateQueries({ queryKey: qk.posts.replies(comment.parentId) });
      } else {
        // 답글까지 함께 지워졌다 — 펼쳐 둔 목록이 남아 있으면 유령이 보인다
        queryClient.removeQueries({ queryKey: qk.posts.replies(comment.id) });
      }
      // 답글이 몇 개 딸려 갔는지는 서버만 안다 — 숫자는 다시 받아 맞춘다
      queryClient.invalidateQueries({ queryKey: qk.posts.detail(postId) });
    },
  });
}

export function usePostsBy(userId: string) {
  return useQuery({
    queryKey: qk.posts.byUser(userId),
    queryFn: () => repositories.feed.postsBy(userId),
    enabled: Boolean(userId),
  });
}

export function useBookmarks() {
  return useQuery({
    queryKey: qk.posts.bookmarks(),
    queryFn: () => repositories.feed.bookmarks(),
  });
}
