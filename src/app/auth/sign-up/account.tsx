import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SIGNUP_STEPS } from '@/features/auth/signup-steps';
import { hasRequiredAgreements, useSignUpDraft } from '@/features/auth/signup-store';
import { useRequestSmsCode } from '@/features/auth/use-auth';
import {
  formatPhone,
  MAX_PASSWORD,
  onlyDigits,
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
  validatePhone,
} from '@/features/auth/validation';
import { AppBar, Button, Screen, StepIndicator, TextField } from '@/shared/ui';

/**
 * 회원가입 2/3 — 계정 정보.
 *
 * "다음" 은 번호로 인증번호를 발송한 뒤 인증 화면으로 넘긴다.
 * 번호 소유 확인을 가입 끝에 몰아 두면 공들여 프로필까지 채운 뒤 막힌다.
 */
export default function SignUpAccountScreen() {
  const router = useRouter();
  const draft = useSignUpDraft();
  const requestCode = useRequestSmsCode();

  const [phone, setPhone] = useState(() => formatPhone(draft.phone));
  const [email, setEmail] = useState(draft.email);
  const [password, setPassword] = useState(draft.password);
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState(false);

  // 약관 단계를 건너뛰고 들어온 경우 — 딥링크로 바로 열렸을 때
  if (!hasRequiredAgreements(draft)) {
    return (
      <Screen edges={['top', 'bottom']}>
        <AppBar showBack title="회원가입" />
        <View className="flex-1 items-center justify-center px-10">
          <Text className="text-center text-base font-semibold text-content">
            약관 동의가 필요합니다
          </Text>
          <Text className="mt-1.5 text-center text-sm text-content-hint">
            첫 단계부터 다시 진행해 주세요.
          </Text>
          <View className="w-full pt-6">
            <Button
              label="약관 동의로 이동"
              variant="outline"
              onPress={() => router.replace('/auth/sign-up/terms')}
            />
          </View>
        </View>
      </Screen>
    );
  }

  const phoneError = validatePhone(phone);
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  const confirmError = validatePasswordConfirm(password, confirm);
  const canProceed =
    !phoneError && !emailError && !passwordError && !confirmError && !requestCode.isPending;

  const submit = () => {
    setTouched(true);
    if (!canProceed) return;

    const digits = onlyDigits(phone);
    draft.setAccount({ phone: digits, email: email.trim(), password });

    requestCode.mutate(digits, {
      onSuccess: (challenge) =>
        router.push({
          pathname: '/auth/verify',
          params: {
            phone: digits,
            purpose: 'signup',
            expiresAt: String(challenge.expiresAt),
            devCode: challenge.devCode ?? '',
          },
        }),
    });
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="회원가입" />
      <StepIndicator steps={SIGNUP_STEPS} current={1} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="px-screen pb-4 pt-5">
            <Text className="text-xl font-bold leading-7 text-content">
              로그인에 쓸 정보를{'\n'}입력해 주세요
            </Text>
          </View>

          <TextField
            label="휴대폰 번호"
            value={phone}
            onChangeText={(v) => setPhone(formatPhone(v))}
            placeholder="010-0000-0000"
            keyboardType="number-pad"
            autoCapitalize="none"
            error={touched ? phoneError : null}
          />

          <TextField
            label="이메일 (선택)"
            value={email}
            onChangeText={setEmail}
            placeholder="비밀번호를 잊었을 때 쓰입니다"
            keyboardType="email-address"
            autoCapitalize="none"
            error={touched ? emailError : null}
          />

          <TextField
            label="비밀번호"
            value={password}
            onChangeText={(v) => setPassword(v.slice(0, MAX_PASSWORD))}
            placeholder="영문·숫자 8자 이상"
            autoCapitalize="none"
            secureTextEntry
            counter={`${password.length} / ${MAX_PASSWORD}`}
            error={touched ? passwordError : null}
          />

          <TextField
            label="비밀번호 확인"
            value={confirm}
            onChangeText={(v) => setConfirm(v.slice(0, MAX_PASSWORD))}
            placeholder="한 번 더 입력해 주세요"
            autoCapitalize="none"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={submit}
            error={touched ? confirmError : null}
          />

          {requestCode.isError ? (
            <Text className="px-screen pt-3 text-xs font-medium text-like">
              {requestCode.error instanceof Error
                ? requestCode.error.message
                : '인증번호를 보내지 못했습니다'}
            </Text>
          ) : null}

          <View className="px-screen pt-6">
            <Button label="인증번호 받기" onPress={submit} loading={requestCode.isPending} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
