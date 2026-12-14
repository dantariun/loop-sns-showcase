import { ActivityIndicator, Pressable, Text } from 'react-native';
import { cn } from '../lib/cn';

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

const BOX: Record<ButtonVariant, string> = {
  primary: 'bg-brand',
  outline: 'border border-border bg-transparent',
  ghost: 'bg-transparent',
  // 되돌릴 수 없는 액션 — 채우지 않고 테두리와 글자만 붉게 한다.
  // 꽉 찬 빨강은 "주 동작" 으로 읽혀 무심코 눌리기 쉽다.
  danger: 'border border-like bg-transparent',
};

const LABEL: Record<ButtonVariant, string> = {
  primary: 'text-white',
  outline: 'text-content',
  ghost: 'text-brand',
  danger: 'text-like',
};

/**
 * 가로로 꽉 차는 액션 버튼 — 인증 흐름의 "다음" 처럼 화면마다 하나씩 있는 자리.
 *
 * 누를 수 없는 상태를 색으로만 알리지 않도록 `disabled` 를 그대로 넘긴다.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  className,
}: ButtonProps) {
  const blocked = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      className={cn(
        'h-[52px] flex-row items-center justify-center rounded-card',
        BOX[variant],
        // 비활성은 투명도로 — 변형마다 색을 따로 정의하지 않는다
        blocked && 'opacity-40',
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' ? '#fff' : undefined} />
      ) : (
        <Text className={cn('text-[16px] font-bold', LABEL[variant])}>{label}</Text>
      )}
    </Pressable>
  );
}
