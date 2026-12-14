import {
  BODY_MAX,
  BODY_MIN,
  isSubmittable,
  TITLE_MAX,
  validateBody,
  validateInquiry,
  validateTitle,
} from './inquiry-form';

describe('validateTitle', () => {
  it('정상 제목을 통과시킨다', () => {
    expect(validateTitle('사진 순서를 바꾸고 싶어요')).toBeNull();
  });

  it.each([
    ['', '제목을 입력해 주세요'],
    ['   ', '제목을 입력해 주세요'],
    ['가'.repeat(TITLE_MAX + 1), `제목은 ${TITLE_MAX}자까지 쓸 수 있습니다`],
  ])('%s 를 거절한다', (input, message) => {
    expect(validateTitle(input)).toBe(message);
  });

  it('공백을 뗀 길이로 센다', () => {
    expect(validateTitle(`  ${'가'.repeat(TITLE_MAX)}  `)).toBeNull();
  });
});

describe('validateBody', () => {
  it('정상 본문을 통과시킨다', () => {
    expect(validateBody('대표 이미지를 두 번째 사진으로 바꾸고 싶습니다.')).toBeNull();
  });

  it.each([
    ['', '문의 내용을 입력해 주세요'],
    ['짧아요', `${BODY_MIN}자 이상 적어 주세요`],
    ['가'.repeat(BODY_MAX + 1), `내용은 ${BODY_MAX}자까지 쓸 수 있습니다`],
  ])('%s 를 거절한다', (input, message) => {
    expect(validateBody(input)).toBe(message);
  });
});

describe('validateInquiry', () => {
  it('두 항목의 오류를 한 번에 돌려준다', () => {
    const errors = validateInquiry({ category: 'ETC', title: '', body: '' });

    expect(errors.title).toBe('제목을 입력해 주세요');
    expect(errors.body).toBe('문의 내용을 입력해 주세요');
    expect(isSubmittable(errors)).toBe(false);
  });

  it('둘 다 통과하면 보낼 수 있다', () => {
    const errors = validateInquiry({
      category: 'FEED',
      title: '사진 순서 변경',
      body: '대표 이미지를 바꾸는 방법이 궁금합니다.',
    });

    expect(isSubmittable(errors)).toBe(true);
  });
});
