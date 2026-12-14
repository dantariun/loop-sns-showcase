import { Pressable, ScrollView, Text } from 'react-native';
import { FAQ_CATEGORIES, FAQ_CATEGORY_LABEL, type FaqCategory } from '@/entities';
import { cn } from '@/shared/lib/cn';

interface FaqFilterProps {
  /** null 이면 전체 */
  value: FaqCategory | null;
  onChange: (category: FaqCategory | null) => void;
}

/**
 * FAQ 카테고리 칩.
 *
 * 활동 화면의 탭과 달리 **선택을 해제할 수 있어야 한다** — "전체" 를 칩 하나로 두고
 * 같은 줄에 늘어놓는다. 밑줄 탭으로 만들면 전체가 카테고리처럼 보인다.
 */
export function FaqFilter({ value, onChange }: FaqFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // 가로 스크롤뷰는 기본값으로 세로로도 늘어나 아래 목록을 밀어낸다
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}
    >
      <Chip label="전체" selected={value === null} onPress={() => onChange(null)} />
      {FAQ_CATEGORIES.map((category) => (
        <Chip
          key={category}
          label={FAQ_CATEGORY_LABEL[category]}
          selected={value === category}
          onPress={() => onChange(category)}
        />
      ))}
    </ScrollView>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        'h-8 justify-center rounded-full px-3.5',
        selected ? 'bg-content' : 'border border-border bg-transparent',
      )}
    >
      <Text
        className={cn('text-[13px] font-semibold', selected ? 'text-bg' : 'text-content-secondary')}
      >
        {label}
      </Text>
    </Pressable>
  );
}
