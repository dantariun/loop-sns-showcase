import { Pressable, Text, View } from 'react-native';
import type { FeedScope } from '@/data/repositories';
import { cn } from '@/shared/lib/cn';

export const FEED_SCOPES: { value: FeedScope; label: string }[] = [
  { value: 'following', label: '팔로잉' },
  { value: 'recommended', label: '추천' },
];

interface FeedTabsProps {
  value: FeedScope;
  onChange: (scope: FeedScope) => void;
}

/**
 * 피드 갈래 전환.
 *
 * 두 개뿐이라 가로 스크롤 없이 균등 분할한다. 선택된 쪽 아래에만 밑줄을 긋되
 * 줄 자리는 늘 차지하게 둔다 — 전환할 때 목록이 1px 씩 흔들리지 않게.
 */
export function FeedTabs({ value, onChange }: FeedTabsProps) {
  return (
    <View className="flex-row border-b border-border">
      {FEED_SCOPES.map((scope) => {
        const selected = scope.value === value;
        return (
          <Pressable
            key={scope.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(scope.value)}
            className="flex-1 items-center"
          >
            <Text
              className={cn(
                'py-3 text-[15px]',
                selected ? 'font-bold text-content' : 'text-content-hint',
              )}
            >
              {scope.label}
            </Text>
            <View className={cn('h-0.5 w-full', selected ? 'bg-content' : 'bg-transparent')} />
          </Pressable>
        );
      })}
    </View>
  );
}
