import { StepIndicator } from '@/shared/ui';

export const WRITE_STEPS = ['미디어', '미리보기', '본문'] as const;

export type WriteStep = 0 | 1 | 2;

/** 글쓰기 3단계 진행 표시 — 단계 이름만 고정하고 그리는 일은 공용 컴포넌트가 한다 */
export function StepBar({ current }: { current: WriteStep }) {
  return <StepIndicator steps={WRITE_STEPS} current={current} />;
}
