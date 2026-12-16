import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { cn } from '../lib/cn';

/**
 * 뼈대 한 조각.
 *
 * 스피너 대신 **들어올 내용의 모양**을 먼저 보여 준다. 글자 한 줄, 아바타 하나처럼
 * 자리를 차지하는 단위로 쪼개 두고, 화면별 뼈대는 이 조각을 모아 만든다.
 *
 * 깜박임은 UI 스레드(Reanimated)에서 돈다 — 목록을 받아 오느라 JS 가 바빠도 멈추지 않는다.
 * 이게 스켈레톤을 두는 이유라, 여기서 JS 애니메이션을 쓰면 앞뒤가 맞지 않는다.
 */
export function Skeleton({ className, style }: { className?: string; style?: object }) {
  const progress = useSharedValue(0.4);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [progress]);

  const animated = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <Animated.View
      // 접근성 트리에서 숨긴다 — 읽을 내용이 없는 자리 표시다
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[animated, style]}
      className={cn('rounded bg-surface', className)}
    />
  );
}

/**
 * 사진 격자(검색·프로필)의 뼈대 — 한 줄에 3장, 틈 2px.
 *
 * 줄을 직접 쌓는다. `flex-wrap` + 퍼센트 폭으로 접으면 칸이 너비를 못 잡고
 * 통째로 사라진다 (시뮬레이터에서 확인). 실제 격자도 numColumns=3 으로
 * 줄 단위라, 모양을 맞춘다는 점에서도 이쪽이 맞다.
 */
export function GridSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View className="gap-0.5">
      {Array.from({ length: rows }, (_, row) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 자리 표시라 식별할 내용이 없다
        <View key={row} className="flex-row gap-0.5">
          {Array.from({ length: 3 }, (_, col) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: 위와 같다
            <Skeleton key={col} className="aspect-square flex-1 rounded-none" />
          ))}
        </View>
      ))}
    </View>
  );
}

/** 제목 + 본문 몇 줄짜리 글의 뼈대 (공지·문의 상세) */
export function ArticleSkeleton() {
  return (
    <View className="gap-3 px-screen pt-5">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-3 w-24" />
      <View className="gap-2 pt-3">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-4/5" />
      </View>
    </View>
  );
}

/**
 * 아바타 + 글 두 줄짜리 행이 반복되는 목록의 뼈대.
 *
 * 알림·대화 목록·팔로워 목록처럼 모양이 같은 화면이 여럿이라 한 벌로 쓴다.
 */
export function ListSkeleton({ rows = 6, avatar = true }: { rows?: number; avatar?: boolean }) {
  return (
    <View className="px-screen pt-2">
      {Array.from({ length: rows }, (_, i) => (
        <View
          // biome-ignore lint/suspicious/noArrayIndexKey: 자리 표시라 식별할 내용이 없다
          key={i}
          className="flex-row items-center gap-3 py-3.5"
        >
          {avatar ? <Skeleton className="h-11 w-11 rounded-full" /> : null}
          <View className="flex-1 gap-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-3/4" />
          </View>
        </View>
      ))}
    </View>
  );
}
