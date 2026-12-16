import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useNotices } from '@/features/support/use-support';
import { cn } from '@/shared/lib/cn';
import { dateLabel } from '@/shared/lib/relative-time';
import { AppBar, EmptyState, ErrorState, ListSkeleton, Screen } from '@/shared/ui';

/**
 * 공지사항 목록.
 *
 * 상세는 `/support/notice?id=` 로 보낸다 — Phase 4 에서 정한 규칙을 따른다.
 * 정적 세그먼트가 동적 세그먼트를 이기므로, `/support/notice/[id]` 를 두면
 * 나중에 `/support/notice/…` 아래 정적 화면을 더할 자리가 막힌다.
 */
export default function NoticesScreen() {
  const router = useRouter();
  const { data, isPending, isError, refetch } = useNotices();

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="공지사항" />

      {isPending ? (
        <ListSkeleton avatar={false} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlashList
          data={data}
          keyExtractor={(n) => n.id}
          ListEmptyComponent={<EmptyState title="등록된 공지가 없습니다" />}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.read ? item.title : `${item.title}, 읽지 않음`}
              onPress={() => router.push(`/support/notice?id=${item.id}`)}
              className="border-b border-border px-screen py-4"
            >
              <View className="flex-row items-center gap-1.5">
                {item.read ? null : <View className="h-1.5 w-1.5 rounded-full bg-brand" />}
                <Text
                  numberOfLines={2}
                  className={cn(
                    'flex-1 text-[15px] leading-[21px]',
                    // 안 읽은 공지만 굵게. 색을 바꾸면 "비활성" 처럼 읽힌다
                    item.read ? 'text-content' : 'font-bold text-content',
                  )}
                >
                  {item.title}
                </Text>
              </View>

              <Text className="mt-1 text-xs text-content-disabled">
                {dateLabel(item.createdAt)}
              </Text>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}
