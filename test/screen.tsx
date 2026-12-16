import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createQueryClient } from '@/shared/lib/query-client';

/**
 * 화면 하나를 운영과 같은 Provider 속에서 띄운다.
 *
 * 라우터까지 띄우는 쪽(`test/router.ts`)과 역할이 다르다. 여기서는 **화면 안에서
 * 일어나는 일** — 입력·검증·저장소 반영 — 을 보고, 라우터는 가짜로 둔다.
 * 쿼리 클라이언트는 테스트마다 새로 만든다. 공유하면 앞 테스트의 캐시가 남는다.
 *
 * RNTL 14 의 render 는 비동기다 — 반드시 await 해야 화면이 붙는다.
 */
export async function renderScreen(ui: ReactElement) {
  const queryClient = createQueryClient();

  /*
   * 운영 정책을 그대로 쓰되 두 가지만 끈다.
   * - gcTime: 캐시 수거 타이머(5분)가 살아 있으면 테스트가 끝나도 jest 가 안 끝난다
   * - retry: 실패를 일부러 만드는 테스트가 1초를 더 기다릴 이유가 없다
   */
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, gcTime: 0, retry: false },
  });

  const result = await render(
    <SafeAreaProvider
      // jsdom 에는 화면 크기가 없다. 값을 주지 않으면 안전영역 계산에서 멈춘다.
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 47, left: 0, right: 0, bottom: 34 },
      }}
    >
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </SafeAreaProvider>,
  );

  return { ...result, queryClient };
}
