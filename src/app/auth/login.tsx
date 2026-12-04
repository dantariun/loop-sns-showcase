import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { DEMO_PASSWORD, DEMO_PHONE } from '@/data/fake/dummy-data';
import { useLogin } from '@/features/auth/use-auth';
import {
  formatPhone,
  MAX_PASSWORD,
  onlyDigits,
  validatePassword,
  validatePhone,
} from '@/features/auth/validation';
import { LoopMark } from '@/features/splash/loop-mark';
import { Button, Screen, TextField } from '@/shared/ui';

/**
 * 로그인.
 *
 * 앱에 들어오는 기본 경로다. 검증 메시지는 입력을 시작한 뒤에만 보여준다 —
 * 화면에 들어온 순간부터 빨간 글씨가 떠 있으면 혼난 느낌만 준다.
 */
export default function LoginScreen() {
  const router = useRouter();
  const login = useLogin();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);

  const phoneError = validatePhone(phone);
  const passwordError = validatePassword(password);
  const canSubmit = !phoneError && !passwordError && !login.isPending;

  const submit = () => {
    setTouched(true);
    if (!canSubmit) return;
    login.mutate(
      { phone: onlyDigits(phone), password },
      { onSuccess: () => router.replace('/(tabs)') },
    );
  };

  const fillDemo = () => {
    setPhone(formatPhone(DEMO_PHONE));
    setPassword(DEMO_PASSWORD);
    setTouched(false);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="pb-8">
          <View className="items-center pb-8 pt-12">
            <LoopMark spinning={false} />
            <Text className="mt-5 text-3xl font-black tracking-tight text-content">Loop</Text>
            <Text className="mt-2 text-sm text-content-hint">이어지는 순간들</Text>
          </View>

          <TextField
            label="휴대폰 번호"
            value={phone}
            onChangeText={(t) => setPhone(formatPhone(t))}
            placeholder="010-0000-0000"
            keyboardType="number-pad"
            autoCapitalize="none"
            returnKeyType="next"
            error={touched ? phoneError : null}
          />

          <TextField
            label="비밀번호"
            value={password}
            onChangeText={(t) => setPassword(t.slice(0, MAX_PASSWORD))}
            placeholder="영문·숫자 8자 이상"
            autoCapitalize="none"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={submit}
            error={touched ? passwordError : null}
          />

          {/* 서버가 거절한 경우 — 번호/비밀번호 불일치 */}
          {login.isError ? (
            <Text className="px-screen pt-3 text-xs font-medium text-like">
              {login.error instanceof Error ? login.error.message : '로그인하지 못했습니다'}
            </Text>
          ) : null}

          <View className="px-screen pt-6">
            <Button label="로그인" onPress={submit} loading={login.isPending} />
          </View>

          <View className="flex-row items-center justify-center gap-5 pt-5">
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/auth/sign-up/terms')}
            >
              <Text className="text-sm font-semibold text-content">회원가입</Text>
            </Pressable>
            <View className="h-3 w-px bg-border" />
            <Pressable accessibilityRole="button" onPress={() => router.push('/auth/find')}>
              <Text className="text-sm text-content-hint">계정 찾기</Text>
            </Pressable>
          </View>

          {/* 더미 데이터로 도는 앱이라 처음 켠 사람이 들어갈 길을 열어 둔다 */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="데모 계정으로 채우기"
            onPress={fillDemo}
            className="mx-screen mt-10 rounded-card border border-border px-4 py-3.5"
          >
            <Text className="text-xs font-bold uppercase text-content-hint">데모 계정</Text>
            <Text className="mt-1.5 text-[13px] text-content-secondary">
              {formatPhone(DEMO_PHONE)} · {DEMO_PASSWORD}
            </Text>
            <Text className="mt-1.5 text-[13px] font-semibold text-brand">눌러서 채우기</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
