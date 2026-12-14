import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useLogout } from '@/features/auth/use-auth';
import { type SettingsToggleKey, useSettings } from '@/features/settings/settings-store';
import { useUnreadNoticeCount } from '@/features/support/use-support';
import { useThemeColor } from '@/shared/lib/use-theme-color';
import { AppBar, Screen } from '@/shared/ui';

const SECTIONS: {
  title: string;
  rows: { key: SettingsToggleKey; label: string; hint?: string }[];
}[] = [
  {
    title: '알림',
    rows: [
      { key: 'pushEnabled', label: '푸시 알림', hint: '끄면 아래 항목이 모두 멈춥니다' },
      { key: 'likeNotifications', label: '좋아요' },
      { key: 'commentNotifications', label: '댓글' },
      { key: 'followNotifications', label: '새 팔로워' },
    ],
  },
  {
    title: '화면',
    rows: [{ key: 'reduceMotion', label: '동작 줄이기', hint: '전환 애니메이션을 최소화합니다' }],
  },
];

export default function SettingsScreen() {
  const router = useRouter();
  const settings = useSettings();
  const logout = useLogout();
  const { data: unreadNotices = 0 } = useUnreadNoticeCount();
  const brand = useThemeColor('brand');
  const border = useThemeColor('border');
  const hint = useThemeColor('content-hint');

  // 잘못 눌러 로그아웃되면 다시 로그인해야 들어온다 — 한 번 더 묻는다.
  // 세션이 비워지면 AuthGate 가 로그인 화면으로 보내므로 여기서 이동시키지 않는다.
  const confirmLogout = () => {
    Alert.alert('로그아웃', '정말 로그아웃하시겠어요?', [
      { text: '취소', style: 'cancel' },
      { text: '로그아웃', style: 'destructive', onPress: () => logout.mutate() },
    ]);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="설정" />

      <ScrollView>
        {SECTIONS.map((section) => (
          <View key={section.title}>
            <Text className="px-screen pb-1 pt-5 text-xs font-bold uppercase text-content-hint">
              {section.title}
            </Text>

            {section.rows.map((row) => {
              // 푸시를 끄면 하위 알림 항목은 조작할 수 없다
              const dependent = section.title === '알림' && row.key !== 'pushEnabled';
              const disabled = dependent && !settings.pushEnabled;

              return (
                <View
                  key={row.key}
                  className={`flex-row items-center justify-between border-b border-border px-screen py-3.5 ${
                    disabled ? 'opacity-40' : ''
                  }`}
                >
                  <View className="flex-1 pr-4">
                    <Text className="text-[15px] text-content">{row.label}</Text>
                    {row.hint ? (
                      <Text className="mt-0.5 text-xs text-content-hint">{row.hint}</Text>
                    ) : null}
                  </View>

                  <Switch
                    value={settings[row.key]}
                    onValueChange={() => settings.toggle(row.key)}
                    disabled={disabled}
                    trackColor={{ true: brand, false: border }}
                  />
                </View>
              );
            })}
          </View>
        ))}

        <Text className="px-screen pb-1 pt-5 text-xs font-bold uppercase text-content-hint">
          이용 안내
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            unreadNotices > 0 ? `고객센터, 읽지 않은 공지 ${unreadNotices}건` : '고객센터'
          }
          onPress={() => router.push('/support')}
          className="flex-row items-center border-b border-border px-screen py-3.5"
        >
          <Text className="text-[15px] text-content">고객센터</Text>
          {/* 안 읽은 공지가 있으면 점 하나 — 설정에서 고객센터까지 들어가 보게 만드는 유일한 단서다 */}
          {unreadNotices > 0 ? <View className="ml-1.5 h-1.5 w-1.5 rounded-full bg-brand" /> : null}
          <View className="flex-1" />
          <ChevronRight size={18} color={hint} />
        </Pressable>

        <Text className="px-screen pb-1 pt-5 text-xs font-bold uppercase text-content-hint">
          계정
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="로그아웃"
          accessibilityState={{ busy: logout.isPending }}
          disabled={logout.isPending}
          onPress={confirmLogout}
          className="border-b border-border px-screen py-3.5"
        >
          <Text className="text-[15px] font-semibold text-like">
            {logout.isPending ? '로그아웃 중…' : '로그아웃'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="회원 탈퇴"
          onPress={() => router.push('/withdraw')}
          className="border-b border-border px-screen py-3.5"
        >
          <Text className="text-[15px] text-content-hint">회원 탈퇴</Text>
        </Pressable>

        <Text className="px-screen py-8 text-center text-xs text-content-disabled">
          Loop · v 1.0.0{'\n'}더미 데이터로 동작하는 포트폴리오 앱입니다
        </Text>
      </ScrollView>
    </Screen>
  );
}
