import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useResetPassword } from '@/features/auth/use-auth';
import {
  MAX_PASSWORD,
  maskPhone,
  onlyDigits,
  validatePassword,
  validatePasswordConfirm,
} from '@/features/auth/validation';
import { AppBar, Button, Screen, TextField } from '@/shared/ui';

/**
 * 비밀번호 재설정.
 *
 * 번호 인증을 통과한 직후에만 열린다 — 인증 화면이 `replace` 로 넘기므로
 * 뒤로가기로 인증 단계를 다시 지나지 않고 돌아올 수 없다.
 */
export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string }>();
  const phone = onlyDigits(params.phone ?? '');
  const resetPassword = useResetPassword();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState(false);

  const passwordError = validatePassword(password);
  const confirmError = validatePasswordConfirm(password, confirm);
  const canSubmit = !passwordError && !confirmError && !resetPassword.isPending;

  const submit = () => {
    setTouched(true);
    if (!canSubmit) return;
    resetPassword.mutate({ phone, password });
  };

  // 바꾼 뒤에는 새 비밀번호로 직접 로그인하게 한다 — 자동 로그인시키면
  // 방금 정한 비밀번호를 한 번도 써 보지 않고 넘어간다
  if (resetPassword.isSuccess) {
    return (
      <Screen edges={['top', 'bottom']}>
        <AppBar title="비밀번호 재설정" />
        <View className="flex-1 items-center justify-center px-10">
          <Text className="text-center text-base font-semibold text-content">
            비밀번호를 바꿨습니다
          </Text>
          <Text className="mt-1.5 text-center text-sm text-content-hint">
            새 비밀번호로 로그인해 주세요.
          </Text>
          <View className="w-full pt-6">
            <Button label="로그인으로" onPress={() => router.replace('/auth/login')} />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="비밀번호 재설정" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="px-screen pb-4 pt-6">
            <Text className="text-xl font-bold leading-7 text-content">
              새 비밀번호를{'\n'}입력해 주세요
            </Text>
            <Text className="mt-2 text-sm text-content-hint">
              {maskPhone(phone)} 계정의 비밀번호를 바꿉니다
            </Text>
          </View>

          <TextField
            label="새 비밀번호"
            value={password}
            onChangeText={(v) => setPassword(v.slice(0, MAX_PASSWORD))}
            placeholder="영문·숫자 8자 이상"
            autoCapitalize="none"
            secureTextEntry
            autoFocus
            counter={`${password.length} / ${MAX_PASSWORD}`}
            error={touched ? passwordError : null}
          />

          <TextField
            label="새 비밀번호 확인"
            value={confirm}
            onChangeText={(v) => setConfirm(v.slice(0, MAX_PASSWORD))}
            placeholder="한 번 더 입력해 주세요"
            autoCapitalize="none"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={submit}
            error={touched ? confirmError : null}
          />

          {resetPassword.isError ? (
            <Text className="px-screen pt-3 text-xs font-medium text-like">
              {resetPassword.error instanceof Error
                ? resetPassword.error.message
                : '비밀번호를 바꾸지 못했습니다'}
            </Text>
          ) : null}

          <View className="px-screen pt-6">
            <Button label="비밀번호 바꾸기" onPress={submit} loading={resetPassword.isPending} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
