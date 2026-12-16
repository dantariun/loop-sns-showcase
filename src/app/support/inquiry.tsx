import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { FAQ_CATEGORY_LABEL, isAnswered } from '@/entities';
import { StatusTag } from '@/features/support/status-tag';
import { useInquiry } from '@/features/support/use-support';
import { dateLabel } from '@/shared/lib/relative-time';
import { AppBar, ArticleSkeleton, EmptyState, ErrorState, Screen } from '@/shared/ui';

/**
 * 문의 상세 — 내가 보낸 글과 운영팀 답변을 위아래로 둔다.
 *
 * 답변이 없으면 빈 영역 대신 **언제쯤 오는지**를 적는다.
 * 대기 중이라는 사실만 보여 주면 사용자는 다시 문의를 넣는다.
 */
export default function InquiryDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data: inquiry, isPending, isError, refetch } = useInquiry(id ?? '');

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="문의 내역" />

      {isPending ? (
        <ArticleSkeleton />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : !inquiry ? (
        <EmptyState title="문의를 찾을 수 없습니다" />
      ) : (
        <ScrollView>
          <View className="border-b border-border px-screen py-5">
            <View className="flex-row items-center gap-2">
              <StatusTag answered={isAnswered(inquiry)} />
              <Text className="text-xs text-content-hint">
                {FAQ_CATEGORY_LABEL[inquiry.category]}
              </Text>
            </View>

            <Text className="mt-2 text-lg font-bold leading-6 text-content">{inquiry.title}</Text>
            <Text className="mt-1 text-xs text-content-disabled">
              {dateLabel(inquiry.createdAt)}
            </Text>

            <Text className="mt-4 text-[15px] leading-[23px] text-content-secondary">
              {inquiry.body}
            </Text>
          </View>

          {inquiry.answer ? (
            <View className="bg-surface px-screen py-5">
              <Text className="text-[13px] font-bold text-brand">운영팀 답변</Text>
              <Text className="mt-1 text-xs text-content-disabled">
                {dateLabel(inquiry.answer.answeredAt)}
              </Text>
              <Text className="mt-3 text-[15px] leading-[23px] text-content-secondary">
                {inquiry.answer.body}
              </Text>
            </View>
          ) : (
            <View className="px-screen py-8">
              <Text className="text-center text-[13px] leading-5 text-content-hint">
                답변을 준비하고 있습니다.{'\n'}영업일 기준 1~2일 안에 등록됩니다.
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}
