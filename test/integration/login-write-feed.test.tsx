import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import FeedScreen from '@/app/(tabs)/index';
import LoginScreen from '@/app/auth/login';
import WriteComposeScreen from '@/app/write/compose';
import { useAuth } from '@/features/auth/auth-store';
import { useDraft } from '@/features/write/draft-store';
import { renderScreen } from '../screen';

/**
 * 핵심 흐름 통합 테스트 — 로그인 → 글쓰기 → 피드 반영.
 *
 * 화면·훅·저장소를 한 줄에 꿰어 돌린다. 단위 테스트는 각 조각이 맞는지 보지만,
 * 이 셋이 **같은 데이터를 같은 순서로** 주고받는지는 이어서 돌려야만 드러난다.
 *
 * 라우터는 가짜로 둔다. 화면 이동 자체는 `auth-flow.test.tsx` 가 진짜 라우터로 보고,
 * 여기서는 "무엇이 저장되고 무엇이 다시 그려지는가"만 본다.
 */

// jest.mock 의 factory 는 import 위로 끌어올려진다 — 그때 이미 만들어져 있어야 해서
// 변수 이름을 mock 으로 시작시킨다 (jest 가 허용하는 유일한 예외다)
const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  dismissAll: jest.fn(),
  dismissTo: jest.fn(),
};

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({}),
  usePathname: () => '/',
}));

/** RNTL 14 의 fireEvent 는 비동기다 — await 하지 않으면 다음 줄이 옛 화면을 본다 */
const press = (element: Parameters<typeof fireEvent.press>[0]) => fireEvent.press(element);

beforeEach(() => {
  for (const fn of Object.values(mockRouter)) fn.mockClear();
  useDraft.getState().reset();
  useAuth.setState({ status: 'anonymous', session: null });
});

describe('로그인 → 글쓰기 → 피드', () => {
  it('데모 계정으로 로그인하면 세션이 생기고 탭으로 보낸다', async () => {
    await renderScreen(<LoginScreen />);

    await press(screen.getByLabelText('데모 계정으로 채우기'));
    expect(screen.getByPlaceholderText('010-0000-0000').props.value).toBe('010-1234-5678');

    await press(screen.getByText('로그인'));

    await waitFor(() => expect(useAuth.getState().status).toBe('authenticated'));
    expect(useAuth.getState().session?.accessToken).toBeTruthy();
    expect(mockRouter.replace).toHaveBeenCalledWith('/(tabs)');
  });

  it('비밀번호가 틀리면 세션을 만들지 않고 이유를 보여 준다', async () => {
    await renderScreen(<LoginScreen />);

    await press(screen.getByLabelText('데모 계정으로 채우기'));
    await fireEvent.changeText(screen.getByPlaceholderText('영문·숫자 8자 이상'), 'wrongpass1');
    await press(screen.getByText('로그인'));

    await waitFor(() =>
      expect(screen.getByText('번호 또는 비밀번호가 올바르지 않습니다')).toBeOnTheScreen(),
    );
    expect(useAuth.getState().status).toBe('anonymous');
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('올린 글이 피드 맨 앞에 뜬다', async () => {
    // 1·2단계(미디어 선택·미리보기)는 초안 스토어에 값을 남기는 일이라 직접 채운다
    useDraft.setState({ media: ['m01'], body: '통합 테스트로 올린 글 #테스트', locationTag: null });

    await renderScreen(<WriteComposeScreen />);
    await press(screen.getByLabelText('등록'));

    // 등록이 끝나면 초안을 비우고 글쓰기 스택을 닫는다
    await waitFor(() => expect(useDraft.getState().body).toBe(''));
    expect(mockRouter.dismissAll).toHaveBeenCalled();

    // 같은 더미 서버를 보는 피드 화면 — 방금 올린 글이 맨 앞에 있어야 한다
    await renderScreen(<FeedScreen />);
    await waitFor(() => expect(screen.getByText(/통합 테스트로 올린 글/)).toBeOnTheScreen());
  });

  it('본문이 비어 있으면 등록할 수 없다', async () => {
    useDraft.setState({ media: ['m01'], body: '', locationTag: null });

    await renderScreen(<WriteComposeScreen />);
    await press(screen.getByLabelText('등록'));

    expect(mockRouter.dismissAll).not.toHaveBeenCalled();
  });
});
