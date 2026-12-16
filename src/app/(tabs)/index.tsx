import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { MessageSquare } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, View } from 'react-native';
import type { FeedScope } from '@/data/repositories';
import type { Post } from '@/entities';
import { useFeedScroll } from '@/features/feed/feed-scroll';
import { FeedSkeleton } from '@/features/feed/feed-skeleton';
import { FeedTabs } from '@/features/feed/feed-tabs';
import { PostCard } from '@/features/feed/post-card';
import { useFeed } from '@/features/feed/use-feed';
import { useThemeColor } from '@/shared/lib/use-theme-color';
import { AppBar, EmptyState, ErrorState, Screen } from '@/shared/ui';

export default function FeedScreen() {
  const router = useRouter();
  const [scope, setScope] = useState<FeedScope>('following');

  const { data, isPending, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useFeed(scope);

  const [refreshing, setRefreshing] = useState(false);
  const listRef = useRef<FlashListRef<Post>>(null);
  const pendingScrollTop = useFeedScroll((s) => s.pending);
  const consumeScrollTop = useFeedScroll((s) => s.consume);
  const iconColor = useThemeColor('content');
  const brand = useThemeColor('brand');

  // 페이지들을 한 줄로 편다 — 리스트는 페이지 경계를 알 필요가 없다
  const posts = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);

  /*
   * 글을 올리고 돌아오면 방금 쓴 글로 올려 준다.
   *
   * FlashList 는 maintainVisibleContentPosition 이 기본이라 앞에 글이 끼어들어도
   * 보던 위치를 지킨다 — 새 글이 화면 위로 밀려 안 보인다. 포커스 시점이 아니라
   * **갱신된 data 가 도착한 뒤** 올려야 한다. 포커스가 먼저 오면 옛 목록의 맨 위로
   * 갔다가 새 글이 다시 위로 끼어들어 제자리가 된다.
   */
  useEffect(() => {
    if (!pendingScrollTop || posts.length === 0) return;
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
    consumeScrollTop();
  }, [pendingScrollTop, posts.length, consumeScrollTop]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // 다음 페이지가 이미 오는 중이면 또 부르지 않는다 — 끝까지 끌면 여러 번 발동한다
  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  };

  return (
    <Screen>
      <AppBar
        wordmark
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="메시지"
            hitSlop={8}
            onPress={() => router.push('/chat')}
          >
            <MessageSquare size={24} color={iconColor} />
          </Pressable>
        }
      />

      <FeedTabs value={scope} onChange={setScope} />

      {isPending ? (
        <FeedSkeleton />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlashList
          ref={listRef}
          data={posts}
          // 거의 맨 위를 보고 있을 때 글이 추가되면 따라 올라간다
          maintainVisibleContentPosition={{ autoscrollToTopThreshold: 200 }}
          keyExtractor={(post) => post.id}
          renderItem={({ item }) => <PostCard post={item} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.6}
          ListEmptyComponent={
            <EmptyState
              title={
                scope === 'following' ? '팔로우한 사람의 글이 없습니다' : '추천할 글이 없습니다'
              }
              description={
                scope === 'following' ? '추천 탭에서 새로운 사람을 찾아보세요' : undefined
              }
            />
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="py-6">
                <ActivityIndicator color={brand} />
              </View>
            ) : null
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={brand} />
          }
        />
      )}
    </Screen>
  );
}
