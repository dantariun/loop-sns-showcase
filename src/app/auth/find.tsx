import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useFindHandle, useRequestSmsCode } from '@/features/auth/use-auth';
import {
  formatPhone,
  maskHandle,
  maskPhone,
  onlyDigits,
  validatePhone,
} from '@/features/auth/validation';
import { AppBar, Button, Screen, TextField } from '@/shared/ui';

/**
 * 계정 찾기.
 *
 * 번호로 가입된 아이디를 찾아 일부만 보여준다 — 전체를 그대로 띄우면
 * 남의 번호를 넣어 아이디를 수집할 수 있다.
 * 비밀번호 재설정은 여기서 다시 번호 인증을 거친 뒤에만 열린다.
 */
export default function FindAccountScreen() {
  const router = useRouter();
  const findHandle = useFindHandle();
  const requestCode = useRequestSmsCode();

  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);

  const phoneError = validatePhone(phone);
  const digits = onlyDigits(phone);
  const canSearch = !phoneError && !findHandle.isPending;

  // 찾기를 누른 뒤 번호를 고쳤으면 이전 결과는 버린다
  const result = findHandle.isSuccess && findHandle.variables === digits ? findHandle.data : null;
  const notFound = findHandle.isSuccess && findHandle.variables === digits && result === null;

  const search = () => {
    setTouched(true);
    if (!canSearch) return;
    findHandle.mutate(digits);
  };

  const startReset = () => {
    requestCode.mutate(digits, {
      onSuccess: (challenge) =>
        router.push({
          pathname: '/auth/verify',
          params: {
            phone: digits,
            purpose: 'reset',
            expiresAt: String(challenge.expiresAt),
            devCode: challenge.devCode ?? '',
          },
        }),
    });
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="계정 찾기" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="px-screen pb-4 pt-6">
            <Text className="text-xl font-bold leading-7 text-content">
              가입할 때 쓴{'\n'}휴대폰 번호를 입력해 주세요
            </Text>
          </View>

          <TextField
            label="휴대폰 번호"
            value={phone}
            onChangeText={(v) => setPhone(formatPhone(v))}
            placeholder="010-0000-0000"
            keyboardType="number-pad"
            autoCapitalize="none"
            autoFocus
            returnKeyType="search"
            onSubmitEditing={search}
            error={touched ? phoneError : null}
          />

          <View className="px-screen pt-6">
            <Button label="아이디 찾기" onPress={search} loading={findHandle.isPending} />
          </View>

          {result ? (
            <View className="mx-screen mt-6 rounded-card border border-border px-4 py-4">
              <Text className="text-xs font-bold uppercase text-content-hint">찾은 아이디</Text>
              <Text className="mt-2 text-lg font-bold text-content">@{maskHandle(result)}</Text>
              <Text className="mt-1 text-xs text-content-hint">
                {maskPhone(digits)} 로 가입된 계정입니다
              </Text>

              <View className="gap-2 pt-4">
                <Button label="로그인하기" onPress={() => router.replace('/auth/login')} />
                <Button
                  label="비밀번호 재설정"
                  variant="outline"
                  onPress={startReset}
                  loading={requestCode.isPending}
                />
              </View>
            </View>
          ) : null}

          {notFound ? (
            <Text className="px-screen pt-5 text-center text-sm text-content-hint">
              이 번호로 가입된 계정이 없습니다.
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
