/**
 * Reanimated 대역 (jest.config.js 의 moduleNameMapper 가 꽂는다).
 *
 * 애니메이션은 UI 스레드(worklet)에서 돈다. jsdom 에는 그 스레드가 없고,
 * 이 버전의 공식 mock 은 worklets 런타임을 먼저 찾다가 깨진다. 그래서 테스트가
 * 실제로 필요로 하는 만큼만 — **무엇이 그려지는지** — 평범한 React 로 대신한다.
 *
 * 움직임 자체는 검증 대상이 아니다. 스켈레톤이 깜박이는지가 아니라
 * 스켈레톤이 그 자리에 있는지를 본다.
 */
import { forwardRef } from 'react';
import { ScrollView, Text, View } from 'react-native';

type AnyProps = Record<string, unknown>;

// biome-ignore lint/suspicious/noExplicitAny: 대역이라 원본 시그니처를 그대로 받는다
const passthrough = (Component: any) =>
  // biome-ignore lint/suspicious/noExplicitAny: 위와 같다
  forwardRef<any, AnyProps>((props, ref) => <Component ref={ref} {...props} />);

const AnimatedView = passthrough(View);

const AnimatedDefault = Object.assign(AnimatedView, {
  View: AnimatedView,
  Text: passthrough(Text),
  ScrollView: passthrough(ScrollView),
  createAnimatedComponent: passthrough,
});

/** 진입·퇴장 애니메이션은 체이닝만 되면 된다 (`FadeIn.duration(200)`) */
const entry = () => {
  const chain: AnyProps = {};
  for (const key of ['duration', 'delay', 'springify', 'damping', 'withInitialValues', 'build']) {
    chain[key] = () => chain;
  }
  return chain;
};

const easingFn = (value: number) => value;
const easingFactory = () => easingFn;

export default AnimatedDefault;

export const useSharedValue = (initial: unknown) => ({ value: initial });
export const useAnimatedStyle = (factory: () => AnyProps) => factory();
export const useDerivedValue = (factory: () => unknown) => ({ value: factory() });
export const useAnimatedRef = () => ({ current: null });
export const withTiming = (toValue: unknown) => toValue;
export const withSpring = (toValue: unknown) => toValue;
export const withRepeat = (animation: unknown) => animation;
export const withSequence = (...animations: unknown[]) => animations[animations.length - 1];
export const withDelay = (_delay: number, animation: unknown) => animation;
export const cancelAnimation = () => {};
export const runOnJS =
  (fn: (...args: unknown[]) => unknown) =>
  (...args: unknown[]) =>
    fn(...args);
export const runOnUI =
  (fn: (...args: unknown[]) => unknown) =>
  (...args: unknown[]) =>
    fn(...args);

export const FadeIn = entry();
export const FadeOut = entry();
export const SlideInDown = entry();
export const SlideOutDown = entry();

export const Easing = {
  linear: easingFn,
  ease: easingFn,
  quad: easingFn,
  cubic: easingFn,
  in: easingFactory,
  out: easingFactory,
  inOut: easingFactory,
  bezier: easingFactory,
};
