import {
  formatCountdown,
  formatPhone,
  maskHandle,
  maskPhone,
  onlyDigits,
  validateCode,
  validateDisplayName,
  validateEmail,
  validateHandle,
  validatePassword,
  validatePasswordConfirm,
  validatePhone,
} from './validation';

describe('onlyDigits', () => {
  it('숫자가 아닌 문자를 전부 지운다', () => {
    expect(onlyDigits('010-1234-5678')).toBe('01012345678');
    expect(onlyDigits(' 010 1234 ')).toBe('0101234');
  });
});

describe('formatPhone', () => {
  it('11자리를 3-4-4 로 끊는다', () => {
    expect(formatPhone('01012345678')).toBe('010-1234-5678');
  });

  it('10자리를 3-3-4 로 끊는다', () => {
    expect(formatPhone('0101234567')).toBe('010-123-4567');
  });

  it('입력 중인 짧은 값도 그대로 받는다', () => {
    expect(formatPhone('010')).toBe('010');
    expect(formatPhone('0101')).toBe('010-1');
  });

  it('11자리를 넘는 입력은 잘라낸다', () => {
    expect(formatPhone('010123456789999')).toBe('010-1234-5678');
  });
});

describe('maskPhone', () => {
  it('가운데 자리를 가린다', () => {
    expect(maskPhone('01012345678')).toBe('010-****-5678');
    expect(maskPhone('0101234567')).toBe('010-***-4567');
  });
});

describe('maskHandle', () => {
  it('뒤 절반을 가린다', () => {
    expect(maskHandle('yourname')).toBe('your****');
    expect(maskHandle('abc')).toBe('ab*');
  });

  it('너무 짧으면 그대로 둔다 — 가려도 의미가 없다', () => {
    expect(maskHandle('ab')).toBe('ab');
  });
});

describe('validatePhone', () => {
  it('정상 번호를 통과시킨다', () => {
    expect(validatePhone('010-1234-5678')).toBeNull();
    expect(validatePhone('0101234567')).toBeNull();
  });

  it.each([
    ['', '휴대폰 번호를 입력해 주세요'],
    ['0212345678', '01로 시작하는 번호를 입력해 주세요'],
    ['010123', '번호 자리수를 확인해 주세요'],
    ['010123456789', '번호 자리수를 확인해 주세요'],
  ])('%s 를 거절한다', (input, message) => {
    expect(validatePhone(input)).toBe(message);
  });
});

describe('validateCode', () => {
  it('6자리를 통과시킨다', () => {
    expect(validateCode('123456')).toBeNull();
  });

  it('자리수가 맞지 않으면 거절한다', () => {
    expect(validateCode('12345')).toBe('인증번호 6자리를 입력해 주세요');
    expect(validateCode('')).toBe('인증번호를 입력해 주세요');
  });
});

describe('validatePassword', () => {
  it('영문·숫자가 섞인 8자 이상을 통과시킨다', () => {
    expect(validatePassword('loop1234')).toBeNull();
    expect(validatePassword('Loop1234!')).toBeNull();
  });

  it.each([
    ['', '비밀번호를 입력해 주세요'],
    ['loop12', '8자 이상 입력해 주세요'],
    ['looploop', '숫자를 한 자 이상 넣어 주세요'],
    ['12345678', '영문을 한 자 이상 넣어 주세요'],
    ['loop 1234', '공백은 쓸 수 없습니다'],
  ])('%s 를 거절한다', (input, message) => {
    expect(validatePassword(input)).toBe(message);
  });

  it('32자를 넘기면 거절한다', () => {
    expect(validatePassword(`a1${'x'.repeat(31)}`)).toBe('32자 이하로 입력해 주세요');
  });
});

describe('validatePasswordConfirm', () => {
  it('같으면 통과시킨다', () => {
    expect(validatePasswordConfirm('loop1234', 'loop1234')).toBeNull();
  });

  it('다르면 거절한다', () => {
    expect(validatePasswordConfirm('loop1234', 'loop1235')).toBe('비밀번호가 서로 다릅니다');
  });

  it('확인란이 비면 먼저 입력을 요구한다', () => {
    expect(validatePasswordConfirm('loop1234', '')).toBe('비밀번호를 한 번 더 입력해 주세요');
  });
});

describe('validateHandle', () => {
  it('규칙에 맞는 아이디를 통과시킨다', () => {
    expect(validateHandle('loop.user_1')).toBeNull();
  });

  it.each([
    ['', '아이디를 입력해 주세요'],
    ['a', '아이디는 2자 이상이어야 합니다'],
    ['Loop', '영문 소문자·숫자·밑줄·마침표만 쓸 수 있습니다'],
    ['루프유저', '영문 소문자·숫자·밑줄·마침표만 쓸 수 있습니다'],
    ['loop user', '영문 소문자·숫자·밑줄·마침표만 쓸 수 있습니다'],
  ])('%s 를 거절한다', (input, message) => {
    expect(validateHandle(input)).toBe(message);
  });

  it('20자를 넘기면 거절한다', () => {
    expect(validateHandle('a'.repeat(21))).toBe('아이디는 20자 이하여야 합니다');
  });
});

describe('validateDisplayName', () => {
  it('2~20자를 통과시킨다', () => {
    expect(validateDisplayName('김루프')).toBeNull();
  });

  it('앞뒤 공백은 길이에서 빼고 센다', () => {
    expect(validateDisplayName('  김  ')).toBe('이름은 2자 이상이어야 합니다');
  });

  it('비면 거절한다', () => {
    expect(validateDisplayName('   ')).toBe('이름을 입력해 주세요');
  });
});

describe('validateEmail', () => {
  it('선택 입력이라 비어 있으면 통과시킨다', () => {
    expect(validateEmail('')).toBeNull();
    expect(validateEmail('   ')).toBeNull();
  });

  it('형식에 맞으면 통과시킨다', () => {
    expect(validateEmail('loop@example.com')).toBeNull();
  });

  it.each(['loop', 'loop@', 'loop@example', 'loop @example.com'])('%s 를 거절한다', (input) => {
    expect(validateEmail(input)).toBe('이메일 형식을 확인해 주세요');
  });
});

describe('formatCountdown', () => {
  it('남은 초를 m:ss 로 바꾼다', () => {
    expect(formatCountdown(180)).toBe('3:00');
    expect(formatCountdown(65)).toBe('1:05');
    expect(formatCountdown(9)).toBe('0:09');
  });

  it('음수는 0으로 바닥을 잡는다 — 타이머가 한 틱 넘겨도 -0:01 이 보이지 않게', () => {
    expect(formatCountdown(-3)).toBe('0:00');
  });
});
