import type { FaqCategory } from '@/entities';

/**
 * 1:1 문의 작성 폼의 규칙.
 *
 * 인증 폼과 같은 방식으로 **순수 함수**에 담는다 — 화면 없이 단위 테스트로 검증하고,
 * 저장소가 거절하는 조건(빈 제목·본문)과 화면이 막는 조건을 한곳에서 맞춘다.
 */

export const TITLE_MAX = 40;
export const BODY_MAX = 1000;
/** 너무 짧은 본문은 운영팀이 되물을 수밖에 없다 — 보내기 전에 막는 편이 빠르다 */
export const BODY_MIN = 10;

export function validateTitle(title: string): string | null {
  const value = title.trim();
  if (!value) return '제목을 입력해 주세요';
  if (value.length > TITLE_MAX) return `제목은 ${TITLE_MAX}자까지 쓸 수 있습니다`;
  return null;
}

export function validateBody(body: string): string | null {
  const value = body.trim();
  if (!value) return '문의 내용을 입력해 주세요';
  if (value.length < BODY_MIN) return `${BODY_MIN}자 이상 적어 주세요`;
  if (value.length > BODY_MAX) return `내용은 ${BODY_MAX}자까지 쓸 수 있습니다`;
  return null;
}

export interface InquiryForm {
  category: FaqCategory;
  title: string;
  body: string;
}

export interface InquiryFormErrors {
  title: string | null;
  body: string | null;
}

export function validateInquiry(form: InquiryForm): InquiryFormErrors {
  return {
    title: validateTitle(form.title),
    body: validateBody(form.body),
  };
}

/** 보낼 수 있는 상태인가 — 버튼 활성이 아니라 **제출 시 판정**에 쓴다 */
export function isSubmittable(errors: InquiryFormErrors): boolean {
  return errors.title === null && errors.body === null;
}
