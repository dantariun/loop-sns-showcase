import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { repositories } from '@/data';
import { qk } from '@/data/query-keys';
import type { Credentials, SignUpDraft } from '@/data/repositories';
import { useAuth } from './auth-store';
import { validateHandle } from './validation';

/**
 * 인증 동작 묶음.
 *
 * 성공한 세션은 쿼리 캐시가 아니라 `useAuth` 로 들어간다 —
 * 보호 라우트가 보는 곳이 한 군데여야 한다.
 */

export function useLogin() {
  const signIn = useAuth((s) => s.signIn);

  return useMutation({
    mutationFn: (credentials: Credentials) => repositories.auth.login(credentials),
    onSuccess: (session) => signIn(session),
  });
}

export function useSignUp() {
  const signIn = useAuth((s) => s.signIn);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (draft: SignUpDraft) => repositories.auth.signUp(draft),
    onSuccess: async (session) => {
      await signIn(session);
      // 가입하면 "나" 가 바뀐다 — 이전 계정으로 채워진 캐시를 비운다
      queryClient.clear();
    },
  });
}

export function useLogout() {
  const signOut = useAuth((s) => s.signOut);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => signOut(),
    // 남겨 두면 다음 로그인 화면 뒤에 이전 계정의 피드가 잠깐 비친다
    onSettled: () => queryClient.clear(),
  });
}

/**
 * 회원 탈퇴.
 *
 * 저장소가 계정을 지우고 나서 세션을 비운다 — 순서가 반대면
 * 세션이 먼저 사라져 AuthGate 가 로그인 화면으로 보내 버리고,
 * 탈퇴가 실패했을 때 사용자는 이유도 모른 채 로그아웃당한다.
 */
export function useDeleteAccount() {
  const signOut = useAuth((s) => s.signOut);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (password: string) => {
      await repositories.auth.deleteAccount(password);
      await signOut();
    },
    onSettled: () => queryClient.clear(),
  });
}

export function useRequestSmsCode() {
  return useMutation({
    mutationFn: (phone: string) => repositories.auth.requestSmsCode(phone),
  });
}

export function useVerifySmsCode() {
  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) =>
      repositories.auth.verifySmsCode(phone, code),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ phone, password }: { phone: string; password: string }) =>
      repositories.auth.resetPassword(phone, password),
  });
}

export function useFindHandle() {
  return useMutation({
    mutationFn: (phone: string) => repositories.auth.findHandle(phone),
  });
}

/**
 * 아이디 중복 확인.
 *
 * 입력할 때마다 묻지 않도록 호출하는 쪽에서 `debounced` 값을 넘긴다.
 * 형식이 틀린 값은 서버까지 보내지 않는다 — 어차피 거절당한다.
 */
export function useHandleAvailability(handle: string) {
  const normalized = handle.trim().toLowerCase();
  const wellFormed = validateHandle(normalized) === null;

  return useQuery({
    queryKey: qk.auth.handle(normalized),
    queryFn: () => repositories.auth.isHandleAvailable(normalized),
    enabled: wellFormed,
    // 같은 아이디를 다시 묻지 않는다 — 화면을 오가며 입력을 고칠 때 깜빡이지 않게
    staleTime: 30_000,
  });
}
