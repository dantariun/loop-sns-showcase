import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useDeleteAccount } from '@/features/auth/use-auth';
import { useMe } from '@/features/profile/use-users';
import { AppBar, Button, Screen, TextField } from '@/shared/ui';

/**
 * 회원 탈퇴.
 *
 * 로그인 상태로 들어오는 화면이지만 **비밀번호를 다시 받는다** —
 * 기기를 잠깐 빌려준 사이에 눌려서 될 일이 아니다.
 *
 * 성공하면 세션이 비워지고 AuthGate 가 로그인 화면으로 보낸다.
 * 여기서 직접 이동시키지 않는 것은 로그아웃과 같은 이유다.
 */
export default function WithdrawScreen() {
  const { data: me } = useMe();
  const deleteAccount = useDeleteAccount();

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const confirm = () => {
    if (!password) {
      setError('비밀번호를 입력해 주세요');
      return;
    }
    setError(null);

    Alert.alert(
      '정말 탈퇴하시겠어요?',
      '작성한 게시물과 댓글이 모두 삭제되며 되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '탈퇴',
          style: 'destructive',
          onPress: () =>
            deleteAccount.mutate(password, {
              onError: (err) => setError(err.message),
            }),
        },
      ],
    );
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="회원 탈퇴" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
          <View className="px-screen pb-5 pt-6">
            <Text className="text-lg font-bold leading-7 text-content">
              {me ? `${me.displayName} 님,` : ''}
              {me ? '\n' : ''}
              탈퇴하면 아래 정보가 사라집니다
            </Text>
          </View>

          <Bullet text="작성한 게시물과 댓글이 모두 삭제됩니다" />
          <Bullet text="팔로워·팔로잉 관계가 해제됩니다" />
          <Bullet text="같은 아이디로 다시 가입할 수 없습니다" />
          <Bullet text="삭제된 데이터는 복구할 수 없습니다" />

          <View className="pt-6">
            <TextField
              label="비밀번호 확인"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (error) setError(null);
              }}
              placeholder="비밀번호를 입력해 주세요"
              secureTextEntry
              autoCapitalize="none"
              error={error}
            />
          </View>

          <Text className="px-screen pt-4 text-xs leading-5 text-content-hint">
            이 앱은 더미 데이터로 도는 포트폴리오입니다. 탈퇴해도 앱을 다시 시작하면 데모 계정이
            초기 상태로 돌아옵니다.
          </Text>
        </ScrollView>

        <View className="border-t border-border px-screen py-3">
          <Button
            label="탈퇴하기"
            variant="danger"
            onPress={confirm}
            loading={deleteAccount.isPending}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <View className="flex-row gap-2 px-screen py-1.5">
      <Text className="text-[15px] leading-[22px] text-content-hint">·</Text>
      <Text className="flex-1 text-[15px] leading-[22px] text-content-secondary">{text}</Text>
    </View>
  );
}
