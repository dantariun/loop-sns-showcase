import { View } from 'react-native';
import { GridSkeleton, Skeleton } from '@/shared/ui';

/**
 * 프로필 첫 로딩.
 *
 * 아바타·지표·소개·액션·사진 격자까지 실제 배치와 같은 자리를 잡아 둔다.
 * 들어오고 나서 레이아웃이 튀지 않는 것이 목적이라, 간격은 ProfileView 와 맞춘다.
 */
export function ProfileSkeleton() {
  return (
    <View className="flex-1">
      {/* 아바타 + 지표 */}
      <View className="flex-row items-center gap-6 px-screen pt-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <View className="flex-1 flex-row justify-around">
          {Array.from({ length: 3 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: 자리 표시라 식별할 내용이 없다
            <View key={i} className="items-center gap-1.5">
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-2.5 w-10" />
            </View>
          ))}
        </View>
      </View>

      {/* 소개 */}
      <View className="gap-2 px-screen pt-4">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3 w-2/3" />
      </View>

      {/* 액션 */}
      <View className="flex-row gap-2 px-screen pt-4">
        <Skeleton className="h-10 flex-1 rounded-lg" />
      </View>

      {/* 탭 */}
      <View className="mt-4 h-[1px] bg-border" />

      {/* 사진 격자 — 2px 틈까지 실제와 같게 */}
      <View className="mt-0.5">
        <GridSkeleton rows={3} />
      </View>
    </View>
  );
}

/** 프로필 편집 폼 — 아바타 한 개와 입력 세 칸 */
export function EditProfileSkeleton() {
  return (
    <View className="flex-1">
      <View className="items-center py-6">
        <Skeleton className="h-24 w-24 rounded-full" />
      </View>
      {Array.from({ length: 3 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 자리 표시라 식별할 내용이 없다
        <View key={i} className="gap-2 px-screen pb-5">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-11 w-full rounded-lg" />
        </View>
      ))}
    </View>
  );
}
