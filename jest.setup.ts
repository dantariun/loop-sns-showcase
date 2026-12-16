// RNTL 14 부터 jest 매처가 기본 포함이라 별도 extend 가 필요 없다
import { resetDb } from '@/data/fake/db';

/*
 * 세션 저장소는 기기 키체인이다. 테스트에서는 메모리 한 칸으로 대신한다 —
 * 각 테스트가 로그인 상태를 스스로 만들 수 있어야 한다.
 */
jest.mock('expo-secure-store', () => {
  let store: Record<string, string> = {};
  return {
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
    getItemAsync: jest.fn(async (key: string) => store[key] ?? null),
    deleteItemAsync: jest.fn(async (key: string) => {
      delete store[key];
    }),
    __reset: () => {
      store = {};
    },
  };
});

// 각 테스트가 같은 시드에서 출발하도록 더미 서버를 되돌린다
beforeEach(() => {
  resetDb();
});
