import { FlashList } from '@shopify/flash-list';
import { useState } from 'react';
import type { FaqCategory } from '@/entities';
import { FaqFilter } from '@/features/support/faq-filter';
import { FaqRow } from '@/features/support/faq-row';
import { useFaqs } from '@/features/support/use-support';
import { AppBar, EmptyState, ErrorState, ListSkeleton, Screen } from '@/shared/ui';

/**
 * 자주 묻는 질문.
 *
 * 필터를 화면 상태로 두고 카테고리별로 **따로 캐시한다** — 칩을 오가며 되돌아올 때
 * 매번 다시 불러오면 목록이 깜빡인다.
 */
export default function FaqScreen() {
  const [category, setCategory] = useState<FaqCategory | null>(null);
  const { data, isPending, isError, refetch } = useFaqs(category);

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="자주 묻는 질문" />

      <FaqFilter value={category} onChange={setCategory} />

      {isPending ? (
        <ListSkeleton avatar={false} rows={8} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <FlashList
          data={data}
          keyExtractor={(f) => f.id}
          // 행이 펼쳐지며 커지는 목록이다. FlashList 는 기본적으로 보이는 위치를 유지하려고
          // 아래 항목을 기준으로 삼아, 맨 위 항목을 펼치면 그 질문이 화면 밖으로 밀려난다.
          maintainVisibleContentPosition={{ disabled: true }}
          ListEmptyComponent={<EmptyState title="등록된 질문이 없습니다" />}
          renderItem={({ item }) => <FaqRow faq={item} />}
        />
      )}
    </Screen>
  );
}
