import { View } from 'react-native';
import { Skeleton } from '@/shared/ui';

/** 말풍선 한 줄의 폭 — 내 말/상대 말이 번갈아 나오도록 고정해 둔다 */
const BUBBLES = [
  { mine: false, width: 'w-[55%]' },
  { mine: true, width: 'w-[40%]' },
  { mine: false, width: 'w-[70%]' },
  { mine: true, width: 'w-[48%]' },
  { mine: false, width: 'w-[35%]' },
] as const;

/**
 * 대화방 첫 로딩.
 *
 * 폭을 난수로 흔들면 다시 그릴 때마다 모양이 바뀌어 더 어수선하다. 고정된 형태가
 * "곧 이런 게 온다"는 신호 역할을 한다.
 */
export function ChatSkeleton() {
  return (
    <View className="flex-1 gap-2 p-4">
      {BUBBLES.map((bubble, i) => (
        <View
          // biome-ignore lint/suspicious/noArrayIndexKey: 자리 표시라 식별할 내용이 없다
          key={i}
          className={bubble.mine ? 'items-end' : 'items-start'}
        >
          <Skeleton className={`h-10 rounded-2xl ${bubble.width}`} />
        </View>
      ))}
    </View>
  );
}
