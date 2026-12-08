import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { repositories } from '@/data';
import { qk } from '@/data/query-keys';
import { useAuth } from '@/features/auth/auth-store';
import { LoopMark } from '@/features/splash/loop-mark';
import { Screen } from '@/shared/ui';

/** 홈이 처음 보여주는 갈래 — 피드 화면의 초기값과 같아야 미리 받은 것이 쓰인다 */
const FIRST_SCOPE = 'following' as const;

/** 브랜드 화면이 한 프레임 만에 사라지며 깜빡이지 않도록 하는 최소 노출 시간 */
const MIN_HOLD_MS = 1400;

SplashScreen.preventAutoHideAsync().catch(() => {
  // 이미 숨겨진 경우 — 무시해도 안전하다
});

/**
 * 첫 진입 화면.
 *
 * 저장된 세션을 복구한 뒤 갈 곳을 정한다 — 로그인되어 있으면 탭, 아니면 로그인.
 * 홈 데이터는 복구 결과가 나온 다음에만 미리 받는다. 비로그인 상태에서
 * 피드를 당겨 두면 보여줄 데 없는 데이터를 받는 셈이다.
 */
export default function SplashRoute() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const handedOff = useRef(false);

  // 탭·당겨서 준비 완료 중 먼저 온 쪽 한 번만 넘어간다
  const handOff = useCallback(() => {
    if (handedOff.current) return;

    // 복구 결과를 그 순간의 스토어에서 읽는다 — 렌더 시점의 값을 닫아 두면
    // 복구가 늦게 끝났을 때 한 박자 전 상태로 보낸다
    const { status } = useAuth.getState();
    // 복구가 끝나기 전에는 갈 곳을 모른다 — 화면을 눌러도 넘기지 않는다
    if (status === 'restoring') return;

    handedOff.current = true;
    SplashScreen.hideAsync().catch(() => {});
    router.replace(status === 'authenticated' ? '/(tabs)' : '/auth/login');
  }, [router]);

  useEffect(() => {
    let cancelled = false;

    const warmUp = async () => {
      const startedAt = Date.now();

      // 키체인에 남은 세션을 읽고, 만료되었으면 재발급까지 여기서 끝낸다
      await useAuth.getState().restore();

      // 홈이 첫 프레임에 바로 그려지도록 피드 첫 페이지를 미리 채운다.
      // 피드가 무한 쿼리라 prefetchQuery 로 넣으면 캐시 모양이 달라 홈이 다시 받는다.
      if (useAuth.getState().status === 'authenticated') {
        await queryClient.prefetchInfiniteQuery({
          queryKey: qk.posts.feed(FIRST_SCOPE),
          queryFn: () => repositories.feed.feed({ scope: FIRST_SCOPE }),
          initialPageParam: null as string | null,
        });
      }

      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_HOLD_MS) {
        await new Promise((r) => setTimeout(r, MIN_HOLD_MS - elapsed));
      }
      if (!cancelled) setReady(true);
    };

    warmUp();
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  useEffect(() => {
    if (ready) handOff();
  }, [ready, handOff]);

  return (
    <Screen edges={['top', 'bottom']}>
      <Pressable className="flex-1 items-center justify-center" onPress={handOff}>
        <LoopMark spinning={!ready} />

        <Animated.View entering={FadeIn.duration(600).delay(120)} className="items-center">
          <Text className="mt-6 text-3xl font-black tracking-tight text-content">Loop</Text>
          <Text className="mt-2.5 text-sm text-content-hint">이어지는 순간들</Text>
        </Animated.View>
      </Pressable>

      <View className="items-center pb-10">
        <Text className="text-xs text-content-disabled">v 1.0.0</Text>
      </View>
    </Screen>
  );
}
