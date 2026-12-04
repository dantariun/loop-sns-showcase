import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSignUpDraft } from '@/features/auth/signup-store';
import { useRequestSmsCode, useVerifySmsCode } from '@/features/auth/use-auth';
import {
  CODE_LENGTH,
  formatCountdown,
  maskPhone,
  onlyDigits,
  validateCode,
} from '@/features/auth/validation';
import { Button, Screen, TextField } from '@/shared/ui';
import { AppBar } from '@/shared/ui/app-bar';

/** 재발송을 누를 수 있게 되기까지 — 연타로 발송을 반복하는 것을 막는다 */
const RESEND_LOCK_SEC = 30;

type Purpose = 'signup' | 'reset';

/**
 * SMS 인증번호 입력.
 *
 * 가입과 비밀번호 재설정이 같은 화면을 쓴다 — 하는 일이 같고,
 * 통과한 뒤 어디로 가는지만 다르다. 그 차이를 `purpose` 파라미터로 받는다.
 */
export default function VerifyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    phone?: string;
    purpose?: Purpose;
    expiresAt?: string;
    devCode?: string;
  }>();
  const phone = onlyDigits(params.phone ?? '');
  const purpose: Purpose = params.purpose === 'reset' ? 'reset' : 'signup';

  const setVerified = useSignUpDraft((s) => s.setVerified);
  const requestCode = useRequestSmsCode();
  const verifyCode = useVerifySmsCode();

  const [code, setCode] = useState('');
  const [touched, setTouched] = useState(false);

  // 앞 화면이 발송하고 넘겨준 만료 시각에서 출발한다
  const [expiresAt, setExpiresAt] = useState(() => Number(params.expiresAt) || Date.now());
  const [now, setNow] = useState(() => Date.now());
  const sentAt = useRef(Date.now());

  // 타이머는 1초마다 현재 시각만 갱신한다 — 남은 초를 직접 세면 화면이 멈춘 동안 어긋난다
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainSec = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const expired = remainSec === 0;
  const canResend = expired || (now - sentAt.current) / 1000 >= RESEND_LOCK_SEC;

  const codeError = validateCode(code);
  const canSubmit = !codeError && !expired && !verifyCode.isPending;

  const resend = () => {
    if (!canResend || requestCode.isPending) return;
    setCode('');
    setTouched(false);
    verifyCode.reset();
    requestCode.mutate(phone, {
      onSuccess: (challenge) => {
        setExpiresAt(challenge.expiresAt);
        setNow(Date.now());
        sentAt.current = Date.now();
      },
    });
  };

  const submit = () => {
    setTouched(true);
    if (!canSubmit) return;

    verifyCode.mutate(
      { phone, code: onlyDigits(code) },
      {
        onSuccess: () => {
          if (purpose === 'signup') {
            setVerified(true);
            router.replace('/auth/sign-up/profile');
          } else {
            router.replace({ pathname: '/auth/reset', params: { phone } });
          }
        },
      },
    );
  };

  const devCode = requestCode.data?.devCode ?? params.devCode ?? null;

  const errorMessage = verifyCode.isError
    ? verifyCode.error instanceof Error
      ? verifyCode.error.message
      : '인증하지 못했습니다'
    : null;

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="인증번호 입력" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="px-screen pb-6 pt-6">
            <Text className="text-xl font-bold leading-7 text-content">
              {maskPhone(phone)} 로{'\n'}인증번호를 보냈습니다
            </Text>
            <Text className="mt-2 text-sm text-content-hint">
              문자가 오지 않으면 번호를 다시 확인해 주세요.
            </Text>
          </View>

          <TextField
            label="인증번호"
            value={code}
            onChangeText={(t) => setCode(onlyDigits(t).slice(0, CODE_LENGTH))}
            placeholder={'0'.repeat(CODE_LENGTH)}
            keyboardType="number-pad"
            autoCapitalize="none"
            autoFocus
            returnKeyType="done"
            onSubmitEditing={submit}
            counter={`${code.length} / ${CODE_LENGTH}`}
            error={touched ? codeError : null}
            right={
              <Text className={expired ? 'text-[13px] text-like' : 'text-[13px] text-brand'}>
                {expired ? '만료' : formatCountdown(remainSec)}
              </Text>
            }
          />

          {errorMessage ? (
            <Text className="px-screen pt-3 text-xs font-medium text-like">{errorMessage}</Text>
          ) : null}

          {expired ? (
            <Text className="px-screen pt-3 text-xs font-medium text-like">
              인증 시간이 지났습니다. 다시 받아 주세요.
            </Text>
          ) : null}

          <View className="px-screen pt-6">
            <Button
              label="확인"
              onPress={submit}
              disabled={expired}
              loading={verifyCode.isPending}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !canResend }}
            disabled={!canResend || requestCode.isPending}
            onPress={resend}
            className="items-center py-5"
          >
            <Text
              className={
                canResend ? 'text-sm font-semibold text-content' : 'text-sm text-content-disabled'
              }
            >
              {requestCode.isPending ? '발송 중…' : '인증번호 다시 받기'}
            </Text>
          </Pressable>

          {/* 실제 SMS 발송이 없는 더미 단계 — 받은 것으로 치는 번호를 알려 준다.
              처음 발송은 앞 화면에서 했으므로 그때 받은 값을 파라미터로 물려받는다. */}
          {devCode ? (
            <Text className="px-screen text-center text-xs text-content-disabled">
              데모용 인증번호 {devCode}
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
