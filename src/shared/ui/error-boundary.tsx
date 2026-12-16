import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Button } from './button';
import { Screen } from './screen';

interface Props {
  children: ReactNode;
  /** 복구 시도에 함께 비워야 할 상태가 있을 때 (예: 쿼리 캐시) */
  onReset?: () => void;
}

interface State {
  error: Error | null;
}

/**
 * 렌더 중 터진 예외를 받아 내는 마지막 그물.
 *
 * 쿼리 실패는 각 화면이 `ErrorState` 로 처리한다 — 그건 "데이터를 못 받았다"이지
 * "앱이 깨졌다"가 아니다. 여기까지 올라오는 것은 렌더 코드의 버그뿐이라,
 * 화면 하나가 아니라 **앱 전체**가 흰 화면이 되는 것을 막는 것이 목적이다.
 *
 * 훅으로 쓸 수 없어 클래스 컴포넌트로 남는다 — React 19 에서도
 * componentDidCatch 를 대체하는 훅은 없다.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // 실제 서비스라면 여기서 Sentry 로 보낸다. 포트폴리오에서는 콘솔까지만.
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  private reset = () => {
    this.props.onReset?.();
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <Screen>
        <View className="flex-1 items-center justify-center gap-3 px-10">
          <Text className="text-lg font-bold text-content">문제가 발생했습니다</Text>
          <Text className="text-center text-sm leading-5 text-content-hint">
            화면을 그리는 중 오류가 났습니다.{'\n'}다시 시도해도 같으면 앱을 재시작해 주세요.
          </Text>

          {/* 원인은 개발 중에만 보여 준다 — 사용자에게는 의미 없는 문자열이다 */}
          {__DEV__ ? (
            <Text className="mt-1 text-center text-xs text-content-disabled">{error.message}</Text>
          ) : null}

          <View className="mt-2 w-40">
            <Button label="다시 시도" onPress={this.reset} />
          </View>
        </View>
      </Screen>
    );
  }
}
