import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useMarkNoticeRead, useNotice } from '@/features/support/use-support';
import { dateLabel } from '@/shared/lib/relative-time';
import { AppBar, ArticleSkeleton, EmptyState, ErrorState, Screen } from '@/shared/ui';

/** 공지 상세 — 들어온 순간 읽음 처리한다 */
export default function NoticeDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const noticeId = id ?? '';

  const { data: notice, isPending, isError, refetch } = useNotice(noticeId);
  const markRead = useMarkNoticeRead();

  // 목록에서 눌러 들어온 그 건만 읽음 처리한다. 활동 화면에서 "진입 즉시 전부 읽음" 이
  // 미읽음 표시를 못 보게 만들었던 전례가 있어, 여기서도 건 단위로만 처리한다.
  const { mutate } = markRead;
  const unread = notice !== null && notice !== undefined && !notice.read;
  useEffect(() => {
    if (unread) mutate(noticeId);
  }, [unread, noticeId, mutate]);

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="공지사항" />

      {isPending ? (
        <ArticleSkeleton />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : !notice ? (
        <EmptyState title="공지를 찾을 수 없습니다" />
      ) : (
        <ScrollView>
          <View className="border-b border-border px-screen py-5">
            <Text className="text-xl font-bold leading-7 text-content">{notice.title}</Text>
            <Text className="mt-2 text-xs text-content-disabled">
              {dateLabel(notice.createdAt)}
            </Text>
          </View>

          <Text className="px-screen py-5 text-[15px] leading-[24px] text-content-secondary">
            {notice.content}
          </Text>
        </ScrollView>
      )}
    </Screen>
  );
}
