/**
 * 로그인 성공 후 받는 세션.
 *
 * 토큰은 화면이나 쿼리 캐시에 두지 않는다 — `features/auth/token-store` 가
 * SecureStore 에 보관하고, 앱은 이 모양만 주고받는다.
 */
export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  /** epoch ms — 이 시각을 지나면 재발급이 필요하다 */
  expiresAt: number;
  /** 이 세션의 주인 */
  userId: string;
}
