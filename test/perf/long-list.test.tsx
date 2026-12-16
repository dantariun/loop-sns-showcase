import { screen, waitFor } from '@testing-library/react-native';
import FeedScreen from '@/app/(tabs)/index';
import { repositories } from '@/data';
import { db } from '@/data/fake/db';
import type { Post } from '@/entities';
import { renderScreen } from '../screen';

/**
 * 긴 목록 성능 측정 — 게시물 1,000건.
 *
 * **무엇을 재는가**: 목록이 길어질 때 비용이 같이 늘어나는지를 본다. 기기의
 * 프레임률이 아니다 — jsdom 에는 화면도 UI 스레드도 없다. 대신 "1,000건이어도
 * 첫 화면은 한 페이지 값만 한다", "뒤쪽 페이지도 앞쪽과 같은 값에 온다" 처럼
 * **상대적인** 성질을 확인한다. 절대 시간은 기계마다 다르지만 이 성질은 같다.
 *
 * 그래서 기준치도 배수로 잡는다. 고정 밀리초로 못 박으면 CI 머신이 느린 날
 * 빌드가 깨지고, 그런 테스트는 곧 아무도 믿지 않게 된다.
 */

// 화면 이동은 이 측정의 관심사가 아니다 — 라우터는 가짜로 둔다
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => ({}),
  usePathname: () => '/',
}));

const LONG = 1000;

/**
 * 시드 게시물을 복제해 긴 피드를 만든다 — 내용은 같고 id·시각만 다르다.
 *
 * 본은 **팔로잉 피드에 걸리는 글**이어야 한다. 아무 글이나 복제하면 전부 '추천'
 * 쪽으로 새서 측정 대상 화면에 한 건도 뜨지 않는다.
 */
function seedLongFeed(count: number) {
  const template = db.posts.find((p) => p.author.isMe || p.author.isFollowing);
  if (!template) throw new Error('팔로잉 피드에 쓸 시드 게시물이 없다');

  const extra: Post[] = Array.from({ length: count }, (_, i) => ({
    ...template,
    id: `perf_${i}`,
    body: `${i}번째 글 — 긴 목록 측정용`,
    createdAt: Date.now() - i * 1000,
  }));
  db.posts = [...extra, ...db.posts];
}

/** 첫 화면이 뜰 때까지 걸린 시간 */
async function measureFirstScreen(expected: RegExp) {
  const started = Date.now();
  await renderScreen(<FeedScreen />);
  // 여러 건이 걸려도 상관없다 — "첫 화면에 글이 떴다"가 신호다
  await waitFor(() => expect(screen.getAllByText(expected).length).toBeGreaterThan(0));
  return Date.now() - started;
}

describe('긴 목록', () => {
  it('1,000건이어도 첫 화면 비용이 시드와 같은 급이다', async () => {
    // 기준: 시드 그대로
    const baseline = await measureFirstScreen(/좋아요/);
    screen.unmount();

    seedLongFeed(LONG);
    expect(db.posts.length).toBeGreaterThan(LONG);
    const long = await measureFirstScreen(/0번째 글/);

    console.log(`[perf] 첫 화면 — 시드 ${baseline}ms vs ${LONG}건 ${long}ms`);

    // 커서 페이징이라 화면은 한 페이지(6건)만 그린다. 목록 길이에 비례해 늘면
    // 어딘가에서 전체를 훑고 있다는 뜻이다.
    expect(long).toBeLessThan(Math.max(baseline * 3, 1500));
  });

  it('뒤쪽 페이지도 첫 페이지와 같은 값에 온다', async () => {
    seedLongFeed(LONG);

    const firstStarted = Date.now();
    let page = await repositories.feed.feed({ scope: 'following', cursor: null });
    const firstCost = Date.now() - firstStarted;

    // 100페이지쯤 들어간다 — 커서는 "마지막으로 본 id" 라 깊이가 비용이 되면 안 된다
    for (let i = 0; i < 100 && page.nextCursor; i++) {
      page = await repositories.feed.feed({ scope: 'following', cursor: page.nextCursor });
    }

    const deepStarted = Date.now();
    const deepPage = await repositories.feed.feed({ scope: 'following', cursor: page.nextCursor });
    const deepCost = Date.now() - deepStarted;

    console.log(`[perf] 페이지 요청 — 1쪽 ${firstCost}ms vs 100쪽 ${deepCost}ms`);
    expect(deepPage.items.length).toBeGreaterThan(0);

    // 더미 서버의 인위적 지연이 양쪽에 똑같이 깔려 있다. 차이가 벌어지면
    // 그건 지연이 아니라 목록을 훑는 비용이다.
    expect(deepCost).toBeLessThan(Math.max(firstCost * 2, 300));
  });
});
