import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SIGNUP_STEPS } from '@/features/auth/signup-steps';
import { hasRequiredAgreements, useSignUpDraft } from '@/features/auth/signup-store';
import { cn } from '@/shared/lib/cn';
import { AppBar, Button, Screen, StepIndicator } from '@/shared/ui';

const ITEMS = [
  { key: 'agreedTerms', label: '이용약관 동의', required: true },
  { key: 'agreedPrivacy', label: '개인정보 수집·이용 동의', required: true },
  { key: 'agreedMarketing', label: '마케팅 정보 수신 동의', required: false },
] as const;

/**
 * 회원가입 1/3 — 약관 동의.
 *
 * 필수 약관을 모두 켜지 않으면 다음 단계가 열리지 않는다.
 * 그 규칙은 `hasRequiredAgreements` 한 곳에만 둔다.
 */
export default function SignUpTermsScreen() {
  const router = useRouter();
  const draft = useSignUpDraft();

  const allChecked = ITEMS.every((item) => draft[item.key]);
  const canProceed = hasRequiredAgreements(draft);

  const toggleAll = () => {
    const next = !allChecked;
    draft.setAgreements({ agreedTerms: next, agreedPrivacy: next, agreedMarketing: next });
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="회원가입" />
      <StepIndicator steps={SIGNUP_STEPS} current={0} />

      <ScrollView>
        <View className="px-screen pb-5 pt-5">
          <Text className="text-xl font-bold leading-7 text-content">
            Loop 를 쓰기 전에{'\n'}약관에 동의해 주세요
          </Text>
        </View>

        <CheckRow label="전체 동의" checked={allChecked} onPress={toggleAll} emphasized />

        {ITEMS.map((item) => (
          <CheckRow
            key={item.key}
            label={`${item.required ? '[필수]' : '[선택]'} ${item.label}`}
            checked={draft[item.key]}
            onPress={() => draft.setAgreements({ [item.key]: !draft[item.key] })}
          />
        ))}

        <Text className="px-screen pt-5 text-xs leading-5 text-content-disabled">
          포트폴리오용 더미 화면입니다. 실제 약관 본문과 외부 링크는 넣지 않았습니다.
        </Text>
      </ScrollView>

      <View className="px-screen pb-4 pt-2">
        <Button
          label="다음"
          disabled={!canProceed}
          onPress={() => router.push('/auth/sign-up/account')}
        />
      </View>
    </Screen>
  );
}

interface CheckRowProps {
  label: string;
  checked: boolean;
  onPress: () => void;
  emphasized?: boolean;
}

function CheckRow({ label, checked, onPress, emphasized = false }: CheckRowProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onPress}
      className={cn(
        'flex-row items-center gap-3 border-b border-border px-screen py-3.5',
        emphasized && 'bg-brand/5',
      )}
    >
      <View
        className={cn(
          'h-6 w-6 items-center justify-center rounded-full',
          checked ? 'bg-brand' : 'border border-border bg-transparent',
        )}
      >
        {checked ? <Check size={15} color="#fff" strokeWidth={3} /> : null}
      </View>
      <Text
        className={cn(
          'flex-1 text-[15px]',
          emphasized ? 'font-bold text-content' : 'text-content-secondary',
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}
