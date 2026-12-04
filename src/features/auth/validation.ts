/**
 * 폼 검증 규칙 — 순수 함수만 둔다.
 *
 * 화면 안에 조건식을 흩어두면 같은 규칙이 가입과 재설정에서 미묘하게 달라진다.
 * 전부 "문제가 있으면 메시지, 없으면 null" 한 가지 모양으로 돌려준다.
 */

export const CODE_LENGTH = 6;
export const MIN_PASSWORD = 8;
export const MAX_PASSWORD = 32;
export const MIN_HANDLE = 2;
export const MAX_HANDLE = 20;
export const MIN_NAME = 2;
export const MAX_NAME = 20;

/** 아이디 규칙 — 영문 소문자·숫자·밑줄·마침표 (프로필 편집과 같은 규칙) */
const HANDLE_RULE = /^[a-z0-9._]+$/;
/** 실무에서 쓰는 수준의 느슨한 이메일 검사 — 엄격한 RFC 검증은 서버 몫이다 */
const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** 숫자만 남긴다 — 사용자가 하이픈을 섞어 입력해도 같은 값이 되게 */
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * 010-1234-5678 모양으로 끊어 보여준다.
 *
 * 입력 중에도 호출되므로 자리수가 모자란 값도 그대로 받아 넘긴다.
 */
export function formatPhone(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  // 010-1234-5678 (11자리) 과 010-123-4567 (10자리) 를 모두 맞춘다
  const mid = d.length === 10 ? 6 : 7;
  return `${d.slice(0, 3)}-${d.slice(3, mid)}-${d.slice(mid)}`;
}

/** 가운데 자리를 가린다 — 계정 찾기 결과처럼 일부만 보여줄 때 */
export function maskPhone(value: string): string {
  const d = onlyDigits(value);
  if (d.length < 10) return formatPhone(d);
  const mid = d.length === 10 ? d.slice(3, 6) : d.slice(3, 7);
  return formatPhone(d).replace(mid, '*'.repeat(mid.length));
}

/** 아이디 뒤 절반을 가린다 — 계정 찾기 결과 */
export function maskHandle(handle: string): string {
  if (handle.length <= 2) return handle;
  const shown = Math.ceil(handle.length / 2);
  return handle.slice(0, shown) + '*'.repeat(handle.length - shown);
}

export function validatePhone(value: string): string | null {
  const d = onlyDigits(value);
  if (d.length === 0) return '휴대폰 번호를 입력해 주세요';
  if (!d.startsWith('01')) return '01로 시작하는 번호를 입력해 주세요';
  if (d.length < 10 || d.length > 11) return '번호 자리수를 확인해 주세요';
  return null;
}

export function validateCode(value: string): string | null {
  const d = onlyDigits(value);
  if (d.length === 0) return '인증번호를 입력해 주세요';
  if (d.length !== CODE_LENGTH) return `인증번호 ${CODE_LENGTH}자리를 입력해 주세요`;
  return null;
}

export function validatePassword(value: string): string | null {
  if (value.length === 0) return '비밀번호를 입력해 주세요';
  if (value.length < MIN_PASSWORD) return `${MIN_PASSWORD}자 이상 입력해 주세요`;
  if (value.length > MAX_PASSWORD) return `${MAX_PASSWORD}자 이하로 입력해 주세요`;
  if (!/[a-zA-Z]/.test(value)) return '영문을 한 자 이상 넣어 주세요';
  if (!/[0-9]/.test(value)) return '숫자를 한 자 이상 넣어 주세요';
  if (/\s/.test(value)) return '공백은 쓸 수 없습니다';
  return null;
}

export function validatePasswordConfirm(password: string, confirm: string): string | null {
  if (confirm.length === 0) return '비밀번호를 한 번 더 입력해 주세요';
  if (password !== confirm) return '비밀번호가 서로 다릅니다';
  return null;
}

export function validateHandle(value: string): string | null {
  const v = value.trim();
  if (v.length === 0) return '아이디를 입력해 주세요';
  if (v.length < MIN_HANDLE) return `아이디는 ${MIN_HANDLE}자 이상이어야 합니다`;
  if (v.length > MAX_HANDLE) return `아이디는 ${MAX_HANDLE}자 이하여야 합니다`;
  if (!HANDLE_RULE.test(v)) return '영문 소문자·숫자·밑줄·마침표만 쓸 수 있습니다';
  return null;
}

export function validateDisplayName(value: string): string | null {
  const v = value.trim();
  if (v.length === 0) return '이름을 입력해 주세요';
  if (v.length < MIN_NAME) return `이름은 ${MIN_NAME}자 이상이어야 합니다`;
  if (v.length > MAX_NAME) return `이름은 ${MAX_NAME}자 이하여야 합니다`;
  return null;
}

/** 이메일은 선택 입력이다 — 비어 있으면 통과시킨다 */
export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (v.length === 0) return null;
  if (!EMAIL_RULE.test(v)) return '이메일 형식을 확인해 주세요';
  return null;
}

/** 남은 시간을 m:ss 로 — 인증번호 타이머 */
export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
