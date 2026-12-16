/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    // CSS 를 먼저 걸러낸다 — 아래 '@/...' 규칙이 global.css 까지 집어삼킨다 (순서가 규칙이다)
    '\\.css$': '<rootDir>/test/style-stub.js',
    '^@/(.*)$': '<rootDir>/src/$1',
    // Reanimated 는 UI 스레드(worklet)에서 돈다. jsdom 에는 그 스레드가 없고 이 버전의
    // 공식 mock 은 worklets 런타임을 찾다가 깨져, 필요한 만큼만 대역을 세운다.
    '^react-native-reanimated$': '<rootDir>/test/reanimated-mock.tsx',
    // lucide 는 react-native 조건에서 .mjs 를 내준다. Metro 는 읽지만 jest 변환기는
    // .mjs 를 건너뛰어 'Unexpected token export' 로 깨진다 — CJS 빌드로 돌린다.
    '^lucide-react-native$': '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|standard-navigation|lucide-react-native|@sentry/react-native|native-base|react-native-svg|nativewind|react-native-css-interop))',
  ],
};
