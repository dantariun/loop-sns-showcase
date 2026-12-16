import { View } from 'react-native';
import { ListSkeleton, Skeleton } from '@/shared/ui';

/** 게시물 한 장의 뼈대 — PostCard 와 같은 간격을 쓴다 */
function PostSkeleton() {
  return (
    <View className="border-b border-border pb-3">
      {/* 작성자 줄 */}
      <View className="flex-row items-center gap-3 px-screen py-3">
        <Skeleton className="h-9 w-9 rounded-full" />
        <View className="flex-1 gap-1.5">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-2.5 w-20" />
        </View>
      </View>

      {/* 사진 — 1:1 이라 들어올 자리를 그대로 비워 둔다 */}
      <Skeleton className="aspect-square w-full rounded-none" />

      {/* 액션 줄 */}
      <View className="flex-row gap-4 px-screen pt-3">
        <Skeleton className="h-6 w-6 rounded-full" />
        <Skeleton className="h-6 w-6 rounded-full" />
        <Skeleton className="h-6 w-6 rounded-full" />
      </View>

      {/* 본문 */}
      <View className="gap-2 px-screen pt-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-2/3" />
      </View>
    </View>
  );
}

/**
 * 피드 첫 로딩.
 *
 * 두 장만 그린다. 화면에 들어오는 만큼만 있으면 되고, 더 그려도 스크롤되지 않는다.
 */
export function FeedSkeleton() {
  return (
    <View className="flex-1">
      <PostSkeleton />
      <PostSkeleton />
    </View>
  );
}

/** 게시물 상세 — 글 한 장 + 댓글 몇 줄 */
export function PostDetailSkeleton() {
  return (
    <View className="flex-1">
      <PostSkeleton />
      <ListSkeleton rows={3} />
    </View>
  );
}
