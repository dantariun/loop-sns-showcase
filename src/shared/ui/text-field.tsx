import type { ReactNode } from 'react';
import { Text, TextInput, type TextInputProps, View } from 'react-native';
import { cn } from '../lib/cn';
import { useThemeColor } from '../lib/use-theme-color';

interface TextFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** `12 / 20` 모양 — 길이 제한이 있는 입력란만 */
  counter?: string;
  /** 입력값 앞에 붙는 고정 문자 (`@` 등) */
  prefix?: string;
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences';
  /** 문제가 있으면 메시지, 없으면 null */
  error?: string | null;
  /** 문제가 없을 때 보여줄 안내 — 중복 확인 통과 같은 */
  hint?: string | null;
  secureTextEntry?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
  editable?: boolean;
  /** 입력란 오른쪽 액션 — 재발송 버튼 등 */
  right?: ReactNode;
}

/**
 * 폼 입력란 — 라벨·오류·글자수의 자리를 한곳에서 통일한다.
 *
 * 오류 줄은 메시지가 없어도 높이를 차지한다. 오류가 뜰 때마다 아래 요소가
 * 밀려 내려가면 버튼 위치가 흔들린다.
 */
export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  counter,
  prefix,
  multiline = false,
  autoCapitalize = 'sentences',
  error = null,
  hint = null,
  secureTextEntry = false,
  keyboardType,
  returnKeyType,
  onSubmitEditing,
  autoFocus = false,
  editable = true,
  right,
}: TextFieldProps) {
  const hintColor = useThemeColor('content-hint');

  return (
    <View className={cn('border-b border-border px-screen py-3', !editable && 'opacity-50')}>
      <Text className="text-xs font-bold uppercase text-content-hint">{label}</Text>

      <View className="flex-row items-start">
        {prefix ? <Text className="pt-2 text-[15px] text-content-hint">{prefix}</Text> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={hintColor}
          multiline={multiline}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          autoFocus={autoFocus}
          editable={editable}
          className={cn(
            'flex-1 pt-1.5 text-[15px] leading-[22px] text-content',
            multiline && 'min-h-20',
          )}
        />
        {right ? <View className="pl-2 pt-1">{right}</View> : null}
      </View>

      <View className="flex-row items-center justify-between pt-1">
        <Text
          numberOfLines={1}
          className={cn('flex-1 text-[11px] font-medium', error ? 'text-like' : 'text-brand')}
        >
          {error ?? hint ?? ''}
        </Text>
        {counter ? <Text className="pl-2 text-[11px] text-content-disabled">{counter}</Text> : null}
      </View>
    </View>
  );
}
