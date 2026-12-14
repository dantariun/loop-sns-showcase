import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { FAQ_CATEGORY_LABEL, type Faq } from '@/entities';
import { useThemeColor } from '@/shared/lib/use-theme-color';

/**
 * FAQ 한 줄 — 누르면 답이 펼쳐진다.
 *
 * 펼침 상태를 행이 직접 들고 있다. 화면이 들고 있으면 목록이 길어질수록
 * "어느 행이 열렸는지" 를 관리하는 코드가 화면에 쌓인다.
 * 한 번에 하나만 열리게 할 이유도 없다 — 두 답을 나란히 비교하는 경우가 있다.
 */
export function FaqRow({ faq }: { faq: Faq }) {
  const [open, setOpen] = useState(false);
  const hintColor = useThemeColor('content-hint');

  return (
    <View className="border-b border-border">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${FAQ_CATEGORY_LABEL[faq.category]} · ${faq.question}`}
        onPress={() => setOpen((v) => !v)}
        className="flex-row items-start gap-3 px-screen py-4"
      >
        <Text className="pt-px text-[13px] font-bold text-brand">
          {FAQ_CATEGORY_LABEL[faq.category]}
        </Text>

        <Text className="flex-1 text-[15px] leading-[21px] text-content">{faq.question}</Text>

        {/* 화살표는 애니메이션 없이 상태에 따라 고정값으로만 돌린다 — 동작 줄이기와 무관하게 같은 화면 */}
        <ChevronDown
          size={18}
          color={hintColor}
          style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}
        />
      </Pressable>

      {open ? (
        <View className="bg-surface px-screen py-4">
          <Text className="text-[14px] leading-[22px] text-content-secondary">{faq.answer}</Text>
        </View>
      ) : null}
    </View>
  );
}
