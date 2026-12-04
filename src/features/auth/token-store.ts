import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { AuthSession } from '@/entities';

/**
 * 토큰 보관소.
 *
 * 세션은 AsyncStorage 가 아니라 SecureStore 에 둔다 — 설정 값과 달리
 * 토큰은 기기 키체인에 들어가야 한다. 그래서 Zustand `persist` 를 쓰지 않고
 * 이 파일이 저장소 접근을 전담한다.
 */

const KEY = 'loop.session';

/**
 * 웹에는 SecureStore 가 없다.
 *
 * 포트폴리오 앱을 `expo start --web` 으로도 열어볼 수 있어야 해서
 * 웹에서는 메모리로 떨어진다. 새로고침하면 로그아웃되는 것이 맞다 —
 * 브라우저 저장소에 토큰을 남기는 쪽이 더 나쁘다.
 */
const useSecureStore = Platform.OS !== 'web';
let memory: AuthSession | null = null;

export async function saveSession(session: AuthSession): Promise<void> {
  if (!useSecureStore) {
    memory = session;
    return;
  }
  await SecureStore.setItemAsync(KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<AuthSession | null> {
  if (!useSecureStore) return memory;

  const raw = await SecureStore.getItemAsync(KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    // 저장 형식이 바뀌어 읽을 수 없는 값 — 지우고 비로그인으로 떨어진다
    await SecureStore.deleteItemAsync(KEY);
    return null;
  }
}

export async function clearSession(): Promise<void> {
  memory = null;
  if (useSecureStore) await SecureStore.deleteItemAsync(KEY);
}
