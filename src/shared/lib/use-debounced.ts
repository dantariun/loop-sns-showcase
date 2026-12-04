import { useEffect, useState } from 'react';

/**
 * 입력이 멈춘 뒤의 값만 흘려보낸다.
 *
 * 아이디 중복 확인처럼 글자마다 서버를 부르면 안 되는 자리에 쓴다.
 * 값이 또 바뀌면 이전 타이머를 버리므로 마지막 입력만 남는다.
 */
export function useDebounced<T>(value: T, delayMs = 400): T {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return settled;
}
