import { Text, View } from 'react-native';
import { cn } from '../lib/cn';

interface StepIndicatorProps {
  steps: readonly string[];
  /** 0부터 */
  current: number;
}

/**
 * 단계 진행 표시.
 *
 * 뒤 단계는 앞 단계가 끝나야 열린다 — 글쓰기도 회원가입도 같은 규칙이라
 * 그 규칙을 화면이 아니라 여기서 눈에 보이게 만든다.
 */
export function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <View className="flex-row items-center gap-2 px-screen pb-3">
      {steps.map((label, i) => {
        const reached = i <= current;
        return (
          <View key={label} className="flex-1">
            <View className={cn('h-1 rounded-full', reached ? 'bg-brand' : 'bg-border')} />
            <Text
              className={cn(
                'mt-1.5 text-[11px]',
                i === current ? 'font-semibold text-brand' : 'text-content-hint',
              )}
            >
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
