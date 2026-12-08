import type { ReactNode } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cn } from '../lib/cn';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

/**
 * 아래에서 올라오는 패널.
 *
 * `Modal` 위에 올린다 — 화면 안에 절대배치로 띄우면 탭 바와 키보드 위로 올라오지 못한다.
 * 배경을 누르면 닫히고, 패널 자체를 누른 것은 배경까지 올라가지 않는다.
 */
export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View
        entering={FadeIn.duration(150)}
        exiting={FadeOut.duration(150)}
        className="flex-1"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="닫기"
          onPress={onClose}
          className="flex-1 bg-black/40"
        />
      </Animated.View>

      <Animated.View
        entering={SlideInDown.duration(220)}
        exiting={SlideOutDown.duration(180)}
        className="absolute inset-x-0 bottom-0 rounded-t-[20px] bg-bg"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        {/* 손잡이 — 끌어내릴 수 있는 것처럼 보이게 하는 표식 */}
        <View className="items-center py-2.5">
          <View className="h-1 w-10 rounded-full bg-border" />
        </View>

        {title ? (
          <Text className="px-screen pb-2 text-sm font-bold text-content-hint">{title}</Text>
        ) : null}

        {children}
      </Animated.View>
    </Modal>
  );
}

interface SheetActionProps {
  label: string;
  hint?: string;
  onPress: () => void;
  /** 되돌릴 수 없는 동작 — 빨갛게 */
  destructive?: boolean;
  disabled?: boolean;
}

/** 시트 안의 액션 한 줄 */
export function SheetAction({
  label,
  hint,
  onPress,
  destructive = false,
  disabled = false,
}: SheetActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn('border-t border-border px-screen py-4', disabled && 'opacity-40')}
    >
      <Text className={cn('text-[15px] font-semibold', destructive ? 'text-like' : 'text-content')}>
        {label}
      </Text>
      {hint ? <Text className="mt-0.5 text-xs text-content-hint">{hint}</Text> : null}
    </Pressable>
  );
}
