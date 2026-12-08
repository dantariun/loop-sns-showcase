import { useLocalSearchParams } from 'expo-router';
import { FlatList } from 'react-native';
import { useLikers } from '@/features/feed/use-feed';
import { UserRow } from '@/features/profile/user-row';
import { AppBar, EmptyState, ErrorState, LoadingState, Screen } from '@/shared/ui';

/**
 * 좋아요한 사람 목록.
 *
 * 경로를 `/post/[id]/likers` 가 아니라 쿼리 파라미터로 받는다 — 정적 구간이
 * 동적 구간보다 먼저 잡히므로 `/post/likers` 는 `/post/[id]` 를 타지 않는다.
 */
export default function LikersScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const { data, isPending, isError, refetch } = useLikers(postId);

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="좋아요" />

      {isPending ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(user) => user.id}
          renderItem={({ item }) => <UserRow user={item} />}
          ListEmptyComponent={<EmptyState title="아직 좋아요가 없습니다" />}
        />
      )}
    </Screen>
  );
}
