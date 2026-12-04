import { create } from 'zustand';
import { repositories } from '@/data';
import type { AuthSession } from '@/entities';
import { clearSession, loadSession, saveSession } from './token-store';

/**
 * 로그인 상태 — 화면 전환을 결정하는 단 하나의 출처.
 *
 * 서버 데이터는 TanStack Query 가 맡지만 세션은 Zustand 에 둔다.
 * 쿼리 캐시에 넣으면 로그아웃할 때 토큰이 캐시 어딘가에 남는다.
 */

/** 재발급을 미리 시작하는 여유 — 만료 직전에 떠난 요청이 401 로 돌아오지 않게 */
const REFRESH_MARGIN_MS = 60 * 1000;

export type AuthStatus = 'restoring' | 'authenticated' | 'anonymous';

interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
  /** 앱이 켜질 때 한 번 — 저장된 세션을 읽고, 만료되었으면 재발급까지 시도한다 */
  restore: () => Promise<void>;
  /** 로그인·가입이 성공한 직후 */
  signIn: (session: AuthSession) => Promise<void>;
  signOut: () => Promise<void>;
  /**
   * 유효한 액세스 토큰을 돌려준다. 만료가 가까우면 먼저 재발급한다.
   *
   * HTTP 구현이 붙으면 요청 인터셉터가 부를 자리다 —
   * 지금은 앱이 켜질 때 `restore()` 가 같은 경로를 탄다.
   */
  freshAccessToken: () => Promise<string | null>;
}

export const useAuth = create<AuthState>()((set, get) => ({
  status: 'restoring',
  session: null,

  restore: async () => {
    const stored = await loadSession();
    if (!stored) {
      set({ status: 'anonymous', session: null });
      return;
    }

    set({ status: 'authenticated', session: stored });

    // 저장된 토큰이 이미 늙어 있으면 여기서 갈아끼운다.
    // 실패하면 freshAccessToken 이 로그아웃까지 처리한다.
    await get().freshAccessToken();
  },

  signIn: async (session) => {
    await saveSession(session);
    set({ status: 'authenticated', session });
  },

  signOut: async () => {
    // 저장소를 먼저 비운다 — 서버 호출이 실패해도 기기에 토큰이 남으면 안 된다
    await clearSession();
    set({ status: 'anonymous', session: null });
    await repositories.auth.logout().catch(() => {});
  },

  freshAccessToken: async () => {
    const session = get().session;
    if (!session) return null;
    if (session.expiresAt - REFRESH_MARGIN_MS > Date.now()) return session.accessToken;

    try {
      const next = await repositories.auth.refresh(session.refreshToken);
      await saveSession(next);
      set({ status: 'authenticated', session: next });
      return next.accessToken;
    } catch {
      // 리프레시 토큰까지 죽었다 — 조용히 로그인 화면으로 보낸다
      await clearSession();
      set({ status: 'anonymous', session: null });
      return null;
    }
  },
}));
