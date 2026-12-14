import { Text, View } from 'react-native';
import { cn } from '@/shared/lib/cn';

/**
 * 문의 답변 상태 표시.
 *
 * 상태를 따로 저장하지 않고 답변 유무에서 그린다 — 두 곳에 적어 두면 어긋난다.
 * 색만으로 구분하지 않도록 글자를 함께 둔다.
 */
export function StatusTag({ answered }: { answered: boolean }) {
  return (
    <View
      className={cn(
        'h-5 justify-center rounded px-1.5',
        answered ? 'bg-brand/10' : 'border border-border',
      )}
    >
      <Text className={cn('text-[11px] font-bold', answered ? 'text-brand' : 'text-content-hint')}>
        {answered ? '답변 완료' : '답변 대기'}
      </Text>
    </View>
  );
}
