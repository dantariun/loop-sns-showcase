import '@/global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthGate } from '@/features/auth/auth-gate';
import { createQueryClient } from '@/shared/lib/query-client';
import { ErrorBoundary } from '@/shared/ui';

/**
 * 앱 루트 — 전역 Provider 조립만 한다.
 *
 * QueryClient 를 useState 초기값으로 만드는 이유: 모듈 최상단에서 만들면
 * Fast Refresh 때 캐시가 살아남아 이전 상태가 섞인다.
 */
export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="auto" />
          {/*
            그물은 Provider 안쪽에 둔다 — 복구할 때 쿼리 캐시를 비워야 하고,
            오류 화면 자체도 테마 색(Provider 밖에서는 읽을 수 없다)을 쓴다.
          */}
          <ErrorBoundary onReset={() => queryClient.clear()}>
            <AuthGate>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="auth" />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="chat" options={{ presentation: 'card' }} />
                <Stack.Screen name="support" />
                <Stack.Screen name="withdraw" />
                <Stack.Screen name="write" options={{ presentation: 'modal' }} />
              </Stack>
            </AuthGate>
          </ErrorBoundary>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
