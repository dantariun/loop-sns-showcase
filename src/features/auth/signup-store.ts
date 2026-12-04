import { create } from 'zustand';

/**
 * 회원가입 3단계가 나눠 채우는 초안.
 *
 * 글쓰기 초안(`features/write/draft-store`)과 같은 이유로 저장하지 않는다 —
 * 앱을 껐다 켰을 때 남의 번호와 비밀번호가 입력란에 남아 있으면 안 된다.
 */
interface SignUpState {
  // 1단계 — 약관
  agreedTerms: boolean;
  agreedPrivacy: boolean;
  agreedMarketing: boolean;
  // 2단계 — 계정
  phone: string;
  email: string;
  password: string;
  /** SMS 인증을 통과했는지 */
  verified: boolean;
  // 3단계 — 프로필
  handle: string;
  displayName: string;

  setAgreements: (next: Partial<Pick<SignUpState, Agreement>>) => void;
  setAccount: (next: { phone: string; email: string; password: string }) => void;
  setVerified: (verified: boolean) => void;
  setProfile: (next: Partial<Pick<SignUpState, 'handle' | 'displayName'>>) => void;
  reset: () => void;
}

type Agreement = 'agreedTerms' | 'agreedPrivacy' | 'agreedMarketing';

const EMPTY = {
  agreedTerms: false,
  agreedPrivacy: false,
  agreedMarketing: false,
  phone: '',
  email: '',
  password: '',
  verified: false,
  handle: '',
  displayName: '',
};

export const useSignUpDraft = create<SignUpState>()((set) => ({
  ...EMPTY,
  setAgreements: (next) => set(next),
  // 번호가 바뀌면 이전 인증은 무효다
  setAccount: (next) => set((s) => ({ ...next, verified: s.verified && s.phone === next.phone })),
  setVerified: (verified) => set({ verified }),
  setProfile: (next) => set(next),
  reset: () => set(EMPTY),
}));

/** 필수 약관 두 건에 동의했는지 — 2단계로 넘어갈 조건 */
export function hasRequiredAgreements(state: Pick<SignUpState, Agreement>): boolean {
  return state.agreedTerms && state.agreedPrivacy;
}
