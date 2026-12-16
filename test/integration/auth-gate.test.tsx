import { render, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AuthGate } from '@/features/auth/auth-gate';
import { useAuth } from '@/features/auth/auth-store';

/**
 * 보호 라우트 — 가드 하나가 전 화면을 책임진다.
 *
 * 화면마다 로그인 확인을 넣는 대신 루트에서 한 번만 보기 때문에, 이 컴포넌트가
 * 틀리면 **모든 화면**이 틀린다. 상태(복구 중·비로그인·로그인)와 현재 주소의
 * 조합마다 어디로 보내는지를 못 박아 둔다.
 *
 * 라우터는 가짜다. 진짜 라우터(expo-router 의 renderRouter)로도 띄워 봤지만,
 * 그쪽은 가짜 타이머를 켜 두는 탓에 전환이 테스트 안에서 끝나지 않았다.
 * 여기서 보려는 것은 "어떤 상태에서 어디로 보내는가" 하나뿐이라 이 편이 정확하다.
 */

const mockReplace = jest.fn();
let mockPathname = '/';

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn(), back: jest.fn() }),
  usePathname: () => mockPathname,
}));

function renderGate(pathname: string) {
  mockPathname = pathname;
  return render(
    <AuthGate>
      <Text>내용</Text>
    </AuthGate>,
  );
}

beforeEach(() => {
  mockReplace.mockClear();
});

describe('AuthGate', () => {
  it('비로그인 상태로 보호 화면을 열면 로그인으로 보낸다', async () => {
    useAuth.setState({ status: 'anonymous', session: null });

    await renderGate('/settings');

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/auth/login'));
  });

  it('로그인 상태로 인증 화면을 열면 탭으로 보낸다', async () => {
    useAuth.setState({
      status: 'authenticated',
      session: {
        userId: 'u1',
        accessToken: 'a',
        refreshToken: 'r',
        expiresAt: Date.now() + 3_600_000,
      },
    });

    await renderGate('/auth/login');

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/(tabs)'));
  });

  it('세션을 복구하는 동안에는 아무 데도 보내지 않는다', async () => {
    useAuth.setState({ status: 'restoring', session: null });

    await renderGate('/settings');

    await waitFor(() => expect(mockReplace).not.toHaveBeenCalled());
  });

  it('스플래시에서는 끼어들지 않는다 — 복구가 끝나기 전에 로그인 화면이 비친다', async () => {
    useAuth.setState({ status: 'anonymous', session: null });

    await renderGate('/');

    await waitFor(() => expect(mockReplace).not.toHaveBeenCalled());
  });

  it('비로그인 상태로 인증 화면에 있으면 그대로 둔다', async () => {
    useAuth.setState({ status: 'anonymous', session: null });

    await renderGate('/auth/sign-up/terms');

    await waitFor(() => expect(mockReplace).not.toHaveBeenCalled());
  });
});
