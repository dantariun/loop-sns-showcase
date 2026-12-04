import { Stack } from 'expo-router';

/**
 * 인증 그래프.
 *
 * 탭 밖에 둔다 — 로그인 전에는 바텀 탭이 보여서는 안 되고,
 * 가입을 끝내면 이 스택을 `replace` 로 떠나므로 뒤로가기로 돌아올 수 없다.
 */
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
