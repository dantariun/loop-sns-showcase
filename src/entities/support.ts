/**
 * 고객센터 도메인 — 공지 · FAQ · 1:1 문의.
 *
 * 공지와 FAQ 는 운영자 웹(sns-admin)이 쓰는 모델과 **같은 모양**이다.
 * 한쪽은 쓰고 한쪽은 읽을 뿐이라, 필드를 따로 정의하면 둘이 조용히 어긋난다.
 *
 * 다만 운영자 쪽의 `isPublished` 는 이 경계를 넘어오지 않는다 —
 * 앱은 게시된 공지만 받는다. 앱에 보내 놓고 숨기는 것은 숨기는 게 아니다.
 */

export const FAQ_CATEGORIES = ['ACCOUNT', 'FEED', 'REPORT', 'ETC'] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export const FAQ_CATEGORY_LABEL: Record<FaqCategory, string> = {
  ACCOUNT: '계정',
  FEED: '피드',
  REPORT: '신고',
  ETC: '기타',
};

/** 공지사항 한 건. `read` 만 앱이 들고 있는 값이다 (사람마다 다르다) */
export interface Notice {
  id: string;
  title: string;
  content: string;
  /** epoch millis */
  createdAt: number;
  read: boolean;
}

/** 자주 묻는 질문 한 건 */
export interface Faq {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

/** 운영팀이 단 답변 */
export interface InquiryAnswer {
  body: string;
  /** epoch millis */
  answeredAt: number;
}

/**
 * 1:1 문의 한 건.
 *
 * 분류는 FAQ 와 같은 축을 쓴다 — 반복되는 문의를 운영자가 FAQ 로 옮길 때
 * 분류를 다시 고르지 않아도 된다.
 *
 * `status` 필드를 따로 두지 않는다. 답변 유무에서 나오는 값이라
 * 두 곳에 적어 두면 어긋날 자리가 생긴다 — `isAnswered()` 로 그때그때 판단한다.
 */
export interface Inquiry {
  id: string;
  category: FaqCategory;
  title: string;
  body: string;
  /** epoch millis */
  createdAt: number;
  answer: InquiryAnswer | null;
}

export function isAnswered(inquiry: Inquiry): boolean {
  return inquiry.answer !== null;
}
