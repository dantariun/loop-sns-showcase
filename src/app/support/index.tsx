import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { ChevronRight, HelpCircle, Megaphone, MessageSquareText } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useUnreadNoticeCount } from '@/features/support/use-support';
import { useThemeColor } from '@/shared/lib/use-theme-color';
import { AppBar, Screen } from '@/shared/ui';

/**
 * 고객센터 허브.
 *
 * 공지·FAQ·문의 세 갈래의 입구만 둔다. 설정에서 바로 각 화면으로 보내지 않고
 * 한 단계를 두는 이유는, 문의하기 전에 FAQ 를 지나가게 하기 위해서다 —
 * 같은 질문이 반복되는 것은 대개 답이 어디 있는지 몰라서다.
 */
export default function SupportScreen() {
  const router = useRouter();
  const { data: unreadNotices = 0 } = useUnreadNoticeCount();

  return (
    <Screen edges={['top', 'bottom']}>
      <AppBar showBack title="고객센터" />

      <ScrollView>
        <MenuRow
          icon={Megaphone}
          label="공지사항"
          description="서비스 변경·점검 안내"
          badge={unreadNotices}
          onPress={() => router.push('/support/notices')}
        />
        <MenuRow
          icon={HelpCircle}
          label="자주 묻는 질문"
          description="계정 · 피드 · 신고 · 기타"
          onPress={() => router.push('/support/faq')}
        />
        <MenuRow
          icon={MessageSquareText}
          label="1:1 문의"
          description="직접 묻고 답변받기"
          onPress={() => router.push('/support/inquiries')}
        />

        <Text className="px-screen py-8 text-[13px] leading-5 text-content-hint">
          FAQ 에서 답을 찾지 못하셨다면 1:1 문의를 남겨 주세요.{'\n'}
          영업일 기준 1~2일 안에 답변 드립니다.
        </Text>
      </ScrollView>
    </Screen>
  );
}

function MenuRow({
  icon: Icon,
  label,
  description,
  badge = 0,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  description: string;
  badge?: number;
  onPress: () => void;
}) {
  const iconColor = useThemeColor('content');
  const hintColor = useThemeColor('content-hint');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={badge > 0 ? `${label}, 읽지 않은 공지 ${badge}건` : label}
      onPress={onPress}
      className="flex-row items-center gap-3.5 border-b border-border px-screen py-4"
    >
      <Icon size={20} color={iconColor} />

      <View className="flex-1">
        <View className="flex-row items-center gap-1.5">
          <Text className="text-[15px] font-semibold text-content">{label}</Text>
          {/* 숫자가 아니라 점 — 공지 개수는 사용자가 셀 이유가 없는 값이다 */}
          {badge > 0 ? <View className="h-1.5 w-1.5 rounded-full bg-brand" /> : null}
        </View>
        <Text className="mt-0.5 text-xs text-content-hint">{description}</Text>
      </View>

      <ChevronRight size={18} color={hintColor} />
    </Pressable>
  );
}
