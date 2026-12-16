import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { Pencil } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { FAQ_CATEGORY_LABEL, isAnswered } from '@/entities';
import { StatusTag } from '@/features/support/status-tag';
import { useInquiries } from '@/features/support/use-support';
import { dateLabel } from '@/shared/lib/relative-time';
import { useThemeColor } from '@/shared/lib/use-theme-color';
import { AppBar, EmptyState, ErrorState, ListSkeleton, Screen } from '@/shared/ui';

/** 1:1 문의 내역 */
export default function InquiriesScreen() {
  const router = useRouter();
  const brandColor = useThemeColor('brand');
  const { data, isPending, isError, refetch } = useInquiries();

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar
        showBack
        title="1:1 문의"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="문의 작성"
            hitSlop={8}
            onPress={() => router.push('/support/write')}
            className="flex-row items-center gap-1"
          >
            <Pencil size={14} color={brandColor} />
            <Text className="text-[13px] font-semibold text-brand">문의하기</Text>
          </Pressable>
        }
      />

      {isPending ? (
        <ListSkeleton avatar={false} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlashList
          data={data}
          keyExtractor={(i) => i.id}
          // 새 문의는 목록 맨 위에 끼어든다. FlashList 는 보던 위치를 유지하려고
          // 그만큼 스크롤을 내려 버려서, 방금 보낸 문의가 화면 위로 밀려난다.
          maintainVisibleContentPosition={{ disabled: true }}
          ListEmptyComponent={
            <EmptyState
              title="문의 내역이 없습니다"
              description="궁금한 점이 있으면 우측 상단에서 문의를 남겨 주세요"
            />
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.title}, ${isAnswered(item) ? '답변 완료' : '답변 대기'}`}
              onPress={() => router.push(`/support/inquiry?id=${item.id}`)}
              className="border-b border-border px-screen py-4"
            >
              <View className="flex-row items-center gap-2">
                <StatusTag answered={isAnswered(item)} />
                <Text className="text-xs text-content-hint">
                  {FAQ_CATEGORY_LABEL[item.category]}
                </Text>
              </View>

              <Text numberOfLines={1} className="mt-1.5 text-[15px] font-semibold text-content">
                {item.title}
              </Text>
              <Text numberOfLines={1} className="mt-0.5 text-[13px] text-content-hint">
                {item.body}
              </Text>
              <Text className="mt-1.5 text-xs text-content-disabled">
                {dateLabel(item.createdAt)}
              </Text>
            </Pressable>
          )}
        />
      )}
    </Screen>
  );
}
