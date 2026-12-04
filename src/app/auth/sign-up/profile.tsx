import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SIGNUP_STEPS } from '@/features/auth/signup-steps';
import { useSignUpDraft } from '@/features/auth/signup-store';
import { useHandleAvailability, useSignUp } from '@/features/auth/use-auth';
import {
  MAX_HANDLE,
  MAX_NAME,
  validateDisplayName,
  validateHandle,
} from '@/features/auth/validation';
import { useDebounced } from '@/shared/lib/use-debounced';
import { AppBar, Avatar, Button, Screen, StepIndicator, TextField } from '@/shared/ui';

/**
 * 회원가입 3/3 — 프로필 설정.
 *
 * 아이디 중복 확인은 입력이 멈춘 뒤에만 묻는다. 글자마다 물으면
 * 지우는 중간 상태("lo", "loo")까지 서버에 다 들어간다.
 */
export default function SignUpProfileScreen() {
  const router = useRouter();
  const draft = useSignUpDraft();
  const signUp = useSignUp();

  const [handle, setHandle] = useState(draft.handle);
  const [displayName, setDisplayName] = useState(draft.displayName);
  const [touched, setTouched] = useState(false);

  const debouncedHandle = useDebounced(handle);
  const availability = useHandleAvailability(debouncedHandle);

  // 번호 인증을 지나지 않고 들어온 경우 — 딥링크로 바로 열렸을 때
  if (!draft.verified) {
    return (
      <Screen edges={['top', 'bottom']}>
        <AppBar showBack title="회원가입" />
        <View className="flex-1 items-center justify-center px-10">
          <Text className="text-center text-base font-semibold text-content">
            번호 인증이 필요합니다
          </Text>
          <Text className="mt-1.5 text-center text-sm text-content-hint">
            계정 정보부터 다시 진행해 주세요.
          </Text>
          <View className="w-full pt-6">
            <Button
              label="계정 정보로 이동"
              variant="outline"
              onPress={() => router.replace('/auth/sign-up/account')}
            />
          </View>
        </View>
      </Screen>
    );
  }

  const handleError = validateHandle(handle);
  const nameError = validateDisplayName(displayName);

  // 입력이 멈춘 값에 대한 답만 신뢰한다 — 그 사이 더 타이핑했으면 아직 모르는 상태다
  const settled = debouncedHandle === handle && !availability.isFetching;
  const taken = settled && availability.data === false;
  const available = settled && availability.data === true;

  const handleMessage = handleError ?? (taken ? '이미 사용 중인 아이디입니다' : null);
  const canSubmit = !handleMessage && !nameError && available && !signUp.isPending;

  const submit = () => {
    setTouched(true);
    if (!canSubmit) return;

    draft.setProfile({ handle, displayName });
    signUp.mutate(
      {
        phone: draft.phone,
        email: draft.email,
        password: draft.password,
        handle: handle.trim().toLowerCase(),
        displayName: displayName.trim(),
        agreedMarketing: draft.agreedMarketing,
      },
      {
        onSuccess: () => {
          // 초안에 비밀번호가 남아 있다 — 가입이 끝나면 바로 비운다
          draft.reset();
          router.replace('/(tabs)');
        },
      },
    );
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="회원가입" />
      <StepIndicator steps={SIGNUP_STEPS} current={2} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <View className="items-center py-6">
            <Avatar seed={handle || 'new'} name={displayName} size="lg" />
            <Text className="mt-3 text-sm text-content-hint">
              {displayName.trim() || '이름을 입력해 주세요'}
            </Text>
          </View>

          <TextField
            label="아이디"
            value={handle}
            onChangeText={(v) => setHandle(v.slice(0, MAX_HANDLE).toLowerCase())}
            placeholder="영문 소문자·숫자"
            prefix="@"
            autoCapitalize="none"
            counter={`${handle.length} / ${MAX_HANDLE}`}
            error={touched || taken ? handleMessage : null}
            hint={available ? '사용할 수 있는 아이디입니다' : null}
          />

          <TextField
            label="이름"
            value={displayName}
            onChangeText={(v) => setDisplayName(v.slice(0, MAX_NAME))}
            placeholder="프로필에 보일 이름"
            counter={`${displayName.length} / ${MAX_NAME}`}
            returnKeyType="done"
            onSubmitEditing={submit}
            error={touched ? nameError : null}
          />

          {signUp.isError ? (
            <Text className="px-screen pt-3 text-xs font-medium text-like">
              {signUp.error instanceof Error ? signUp.error.message : '가입하지 못했습니다'}
            </Text>
          ) : null}

          <View className="px-screen pt-6">
            <Button label="가입 완료" onPress={submit} loading={signUp.isPending} />
          </View>

          <Text className="px-screen pb-6 pt-4 text-center text-xs text-content-disabled">
            소개는 가입 후 프로필 편집에서 채울 수 있습니다
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
