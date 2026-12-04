import { usePathname, useRouter } from 'expo-router';
import { type ReactNode, useEffect } from 'react';
import { useAuth } from './auth-store';

/**
 * 보호 라우트.
 *
 * 화면마다 로그인 여부를 확인하는 대신 루트에서 한 번만 본다 —
 * 새 화면을 추가할 때 가드를 빼먹을 자리를 없앤다.
 *
 * 스플래시(`/`)는 건드리지 않는다. 세션 복구가 끝나기 전에 끼어들면
 * 로그인되어 있는데도 로그인 화면이 한 프레임 비친다.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const status = useAuth((s) => s.status);

  const inAuthGroup = pathname.startsWith('/auth');
  const onSplash = pathname === '/';

  useEffect(() => {
    if (status === 'restoring' || onSplash) return;

    if (status === 'anonymous' && !inAuthGroup) {
      router.replace('/auth/login');
      return;
    }
    // 로그인한 채로 인증 화면을 열었다 — 딥링크나 뒤로가기로 들어온 경우
    if (status === 'authenticated' && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [status, inAuthGroup, onSplash, router]);

  return children;
}
