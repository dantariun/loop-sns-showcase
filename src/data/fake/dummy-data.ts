import type { AppNotification, ChatThread, Comment, Message, Post, User } from '@/entities';

/**
 * 앱 전체가 쓰는 더미 데이터의 단일 출처.
 *
 * API 가 없으므로 모든 화면이 이 시드에서 나온다. id 는 안정적이라 좋아요·팔로우 토글
 * 상태가 화면 간에 일관되게 유지된다. 시각은 앱 로드 시점 기준 상대값이라 늘 자연스럽다.
 */

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const now = Date.now();
const ago = (millis: number): number => now - millis;

/** User 기본값 — 더미 선언에서 반복을 걷어낸다 */
function mkUser(partial: Partial<User> & Pick<User, 'id' | 'handle' | 'displayName'>): User {
  return {
    bio: '',
    avatarUrl: null,
    followerCount: 0,
    followingCount: 0,
    postCount: 0,
    isFollowing: false,
    isMe: false,
    ...partial,
  };
}

export const me: User = mkUser({
  id: 'u_me',
  handle: 'yourname',
  displayName: '김루프',
  bio: '매일의 순간을 기록합니다 📷\n서울 · 사진 · 커피',
  followerCount: 1240,
  followingCount: 312,
  postCount: 48,
  isMe: true,
});

export const users: User[] = [
  mkUser({
    id: 'u1',
    handle: 'mint_daily',
    displayName: '민트데일리',
    bio: '일상 · 카페투어 ☕️',
    followerCount: 8300,
    followingCount: 210,
    postCount: 132,
    isFollowing: true,
  }),
  mkUser({
    id: 'u2',
    handle: 'seoul_walker',
    displayName: '서울워커',
    bio: '걷다가 찍은 서울',
    followerCount: 15400,
    followingCount: 88,
    postCount: 300,
  }),
  mkUser({
    id: 'u3',
    handle: 'film_grain',
    displayName: '필름그레인',
    bio: '필름 카메라 기록',
    followerCount: 5200,
    followingCount: 340,
    postCount: 76,
    isFollowing: true,
  }),
  mkUser({
    id: 'u4',
    handle: 'plant_mom',
    displayName: '식집사',
    bio: '우리집 초록이들 🌿',
    followerCount: 2100,
    followingCount: 190,
    postCount: 54,
  }),
  mkUser({
    id: 'u5',
    handle: 'run_every',
    displayName: '러닝하는사람',
    bio: '아침 러닝 · 마라톤',
    followerCount: 9800,
    followingCount: 120,
    postCount: 210,
    isFollowing: true,
  }),
  mkUser({
    id: 'u6',
    handle: 'book_nook',
    displayName: '책읽는밤',
    bio: '한 달 12권',
    followerCount: 3400,
    followingCount: 500,
    postCount: 95,
  }),
  mkUser({
    id: 'u7',
    handle: 'code_life',
    displayName: '개발자의삶',
    bio: '리액트 네이티브 · Expo',
    followerCount: 6700,
    followingCount: 230,
    postCount: 61,
  }),
  mkUser({
    id: 'u8',
    handle: 'trip_log',
    displayName: '여행로그',
    bio: '37개국 기록 중 ✈️',
    followerCount: 24000,
    followingCount: 60,
    postCount: 480,
  }),
];

const user = (id: string): User => {
  const found = users.find((u) => u.id === id);
  if (!found) throw new Error(`더미 사용자 없음: ${id}`);
  return found;
};

/** Post 기본값 */
function mkPost(partial: Partial<Post> & Pick<Post, 'id' | 'author' | 'body' | 'createdAt'>): Post {
  return {
    mediaUrls: [],
    hashtags: [],
    locationTag: null,
    likeCount: 0,
    commentCount: 0,
    liked: false,
    bookmarked: false,
    ...partial,
  };
}

export const posts: Post[] = [
  mkPost({
    id: 'p1',
    author: user('u2'),
    body: '퇴근길 골목에서 만난 노을. 이 시간의 서울은 늘 좋다.',
    mediaUrls: ['m_p1_1', 'm_p1_2'],
    hashtags: ['서울', '노을', '일상'],
    locationTag: '성수동',
    likeCount: 342,
    commentCount: 18,
    createdAt: ago(2 * HOUR),
  }),
  mkPost({
    id: 'p2',
    author: user('u1'),
    body: '새로 문 연 카페. 라떼 밸런스가 좋았어요.',
    mediaUrls: ['m_p2_1'],
    hashtags: ['카페투어', '라떼'],
    locationTag: '연남동',
    likeCount: 128,
    commentCount: 9,
    liked: true,
    createdAt: ago(5 * HOUR),
  }),
  mkPost({
    id: 'p3',
    author: user('u5'),
    body: '오늘 아침 10km. 날이 선선해져서 페이스가 잘 나온다 🏃',
    hashtags: ['러닝', '모닝루틴'],
    likeCount: 512,
    commentCount: 41,
    bookmarked: true,
    createdAt: ago(8 * HOUR),
  }),
  mkPost({
    id: 'p4',
    author: user('u3'),
    body: '필름 두 롤 현상 맡기고 왔다. 기다리는 시간이 제일 설렘.',
    mediaUrls: ['m_p4_1', 'm_p4_2', 'm_p4_3'],
    hashtags: ['필름카메라', '포트라'],
    likeCount: 267,
    commentCount: 22,
    liked: true,
    createdAt: ago(DAY),
  }),
  mkPost({
    id: 'p5',
    author: user('u4'),
    body: '몬스테라 새 잎이 드디어 펼쳐졌다 🌿 3주 걸림.',
    mediaUrls: ['m_p5_1'],
    hashtags: ['식물', '몬스테라'],
    likeCount: 96,
    commentCount: 7,
    createdAt: ago(DAY + 3 * HOUR),
  }),
  mkPost({
    id: 'p6',
    author: user('u8'),
    body: '치앙마이에서의 마지막 밤. 야시장 국수 한 그릇.',
    mediaUrls: ['m_p6_1', 'm_p6_2'],
    hashtags: ['여행', '치앙마이', '태국'],
    locationTag: 'Chiang Mai',
    likeCount: 1203,
    commentCount: 88,
    createdAt: ago(2 * DAY),
  }),
  mkPost({
    id: 'p7',
    author: user('u7'),
    body: 'Expo Router 로 탭 구조 다시 짜다가 하루 다 갔네. 그래도 깔끔해서 만족.',
    hashtags: ['리액트네이티브', 'Expo', '개발일지'],
    likeCount: 178,
    commentCount: 33,
    createdAt: ago(3 * DAY),
  }),
  mkPost({
    id: 'p8',
    author: user('u6'),
    body: '이번 달 완독. 문장 하나하나 밑줄 긋고 싶은 책이었다.',
    mediaUrls: ['m_p8_1'],
    hashtags: ['독서', '책추천'],
    likeCount: 84,
    commentCount: 12,
    createdAt: ago(4 * DAY),
  }),

  // 내 게시물 — 프로필 그리드를 채운다
  mkPost({
    id: 'me1',
    author: me,
    body: '주말 아침 홈카페. 직접 내린 핸드드립 한 잔.',
    mediaUrls: ['m_me1_1'],
    hashtags: ['홈카페', '핸드드립'],
    likeCount: 63,
    commentCount: 5,
    createdAt: ago(6 * HOUR),
  }),
  mkPost({
    id: 'me2',
    author: me,
    body: '성수동 골목 산책. 오래된 간판들이 좋다.',
    mediaUrls: ['m_me2_1', 'm_me2_2'],
    hashtags: ['성수동', '산책'],
    locationTag: '성수동',
    likeCount: 128,
    commentCount: 11,
    createdAt: ago(DAY + 2 * HOUR),
  }),
  mkPost({
    id: 'me3',
    author: me,
    body: '새로 산 필름 카메라 첫 롤. 결과가 기대된다.',
    mediaUrls: ['m_me3_1'],
    hashtags: ['필름카메라'],
    likeCount: 94,
    commentCount: 8,
    createdAt: ago(2 * DAY),
  }),
  mkPost({
    id: 'me4',
    author: me,
    body: '책상 정리 완료. 미니멀하게.',
    mediaUrls: ['m_me4_1'],
    hashtags: ['데스크셋업'],
    likeCount: 210,
    commentCount: 19,
    createdAt: ago(3 * DAY),
  }),
  mkPost({
    id: 'me5',
    author: me,
    body: '한강 야경. 오늘도 수고했어요.',
    mediaUrls: ['m_me5_1', 'm_me5_2'],
    hashtags: ['한강', '야경'],
    likeCount: 302,
    commentCount: 24,
    createdAt: ago(5 * DAY),
  }),
  mkPost({
    id: 'me6',
    author: me,
    body: '오랜만의 러닝. 페이스는 느렸지만 기분은 최고.',
    mediaUrls: ['m_me6_1'],
    hashtags: ['러닝', '주말'],
    likeCount: 77,
    commentCount: 6,
    createdAt: ago(6 * DAY),
  }),
];

/**
 * 무한 스크롤용 과거 게시물.
 *
 * 손으로 쓴 게시물만으로는 한 페이지에 다 들어가 다음 페이지 요청 자체가 일어나지 않는다.
 * 본문·태그·작성자를 돌려 쓰되 시각만 하루씩 과거로 밀어, 커서 페이징이 실제로 도는지
 * 화면에서 확인할 수 있게 한다.
 */
const FILLER: { body: string; hashtags: string[]; place: string | null }[] = [
  { body: '아침 공기가 달라졌다. 이제 진짜 겨울.', hashtags: ['일상'], place: null },
  { body: '동네 책방에서 산 시집. 천천히 읽는 중.', hashtags: ['독서', '책방'], place: '망원동' },
  { body: '점심 산책길. 이 골목이 제일 좋다.', hashtags: ['산책', '점심'], place: '서촌' },
  { body: '오래된 필름 한 롤을 이제야 현상했다.', hashtags: ['필름', '사진'], place: null },
  {
    body: '주말에 다녀온 전시. 생각보다 오래 머물렀다.',
    hashtags: ['전시', '주말'],
    place: '한남동',
  },
  { body: '집에서 내린 커피가 제일 맛있는 날이 있다.', hashtags: ['커피', '홈카페'], place: null },
  { body: '야근하고 나오니 눈이 왔다.', hashtags: ['퇴근길', '겨울'], place: '을지로' },
  { body: '새 운동화 신고 첫 러닝. 발이 가볍다.', hashtags: ['러닝'], place: '여의도' },
  { body: '창가 자리 명당. 두 시간 순삭.', hashtags: ['카페투어'], place: '연남동' },
  { body: '오늘의 기록. 별일 없었지만 좋았다.', hashtags: ['일상', '기록'], place: null },
  { body: '화분 하나 더 들였다. 이번엔 꼭 살리기.', hashtags: ['식물'], place: null },
  { body: '해 질 무렵 강변. 자전거 타기 좋은 날씨.', hashtags: ['한강', '자전거'], place: '뚝섬' },
  { body: '오랜만에 본가. 밥이 다르다.', hashtags: ['주말'], place: null },
  { body: '새벽에 쓴 글은 아침에 다시 읽어야 한다.', hashtags: ['기록'], place: null },
  { body: '골목 끝 작은 식당. 또 가고 싶다.', hashtags: ['맛집'], place: '해방촌' },
  { body: '빨래 널기 좋은 날. 이런 게 행복.', hashtags: ['일상'], place: null },
  { body: '지난달 여행 사진 정리 중.', hashtags: ['여행', '사진'], place: null },
  { body: '밤 산책. 조용해서 좋다.', hashtags: ['산책', '밤'], place: null },
];

/** 작성자를 돌려 쓴다 — 팔로잉/추천 탭 양쪽에 고르게 쌓이도록 */
const fillerPosts: Post[] = FILLER.map((f, i) =>
  mkPost({
    id: `f${i + 1}`,
    author: users[i % users.length],
    body: f.body,
    // 두 개 중 하나는 글만 — 미디어 없는 카드도 목록에 섞이게 한다
    mediaUrls: i % 2 === 0 ? [`m_f${i + 1}_1`] : [],
    hashtags: f.hashtags,
    locationTag: f.place,
    likeCount: 12 + ((i * 37) % 300),
    commentCount: (i * 5) % 24,
    liked: i % 7 === 0,
    bookmarked: i % 11 === 0,
    // 손으로 쓴 게시물(최대 6일 전)보다 뒤로 — 목록 순서가 뒤섞이지 않게
    createdAt: ago((7 + i) * DAY),
  }),
);

posts.push(...fillerPosts);

/** 댓글 본문 풀 — 게시물마다 여기서 몇 개를 골라 쓴다 */
const COMMENT_POOL: { userId: string; body: string }[] = [
  { userId: 'u1', body: '우와 색감 미쳤다 😍' },
  { userId: 'u5', body: '여기 어디예요? 저장해둘래요' },
  { userId: 'u3', body: '역시 이 시간대가 최고죠' },
  { userId: 'u7', body: '사진만 봐도 공기가 느껴지는데요' },
  { userId: 'u8', body: '다음엔 같이 가요 꼭!' },
  { userId: 'u2', body: '보정값 좀 공유해주세요 🙏' },
  { userId: 'u4', body: '이 구도 참고하겠습니다' },
  { userId: 'u6', body: '오늘 하루가 괜히 기분 좋아졌어요' },
  { userId: 'u1', body: '저도 어제 같은 곳 다녀왔어요 ㅋㅋ' },
  { userId: 'u5', body: '진짜 잘 찍으시네요...' },
];

/**
 * 게시물 아이디에서 뽑은 고정 시드.
 *
 * 난수를 쓰면 같은 게시물이 열 때마다 다른 댓글을 갖는다. 시드를 아이디에서
 * 계산하면 게시물마다 다르면서도 늘 같은 결과가 나온다.
 */
function seedOf(key: string): number {
  let acc = 7;
  for (let i = 0; i < key.length; i += 1) acc = (acc * 31 + key.charCodeAt(i)) % 9973;
  return acc;
}

/**
 * 게시물의 시드 댓글.
 *
 * 게시물의 `commentCount` 는 이 목록에서 계산한다 — 손으로 적어 둔 숫자를 쓰면
 * "댓글 41개" 라고 적힌 글을 열었을 때 세 개만 나온다.
 */
export function commentsFor(postId: string): Comment[] {
  const seed = seedOf(postId);
  const count = 3 + (seed % 5); // 3~7개

  const top: Comment[] = Array.from({ length: count }, (_, i) => {
    const pick = COMMENT_POOL[(seed + i * 3) % COMMENT_POOL.length];
    return {
      id: `${postId}_c${i + 1}`,
      postId,
      author: user(pick.userId),
      body: pick.body,
      likeCount: (seed + i * 11) % 9,
      liked: (seed + i) % 6 === 0,
      parentId: null,
      // 첫 댓글에만 답글을 달아 둔다
      replyCount: i === 0 ? 1 : 0,
      edited: false,
      createdAt: ago((20 + i * 37) * MIN),
    };
  });

  // 스레드가 실제로 그려지는지 보려면 시드에 답글이 하나는 있어야 한다
  const reply: Comment = {
    id: `${postId}_c1_r1`,
    postId,
    author: user('u7'),
    body: '저도 그 생각 했어요 ㅋㅋ',
    likeCount: 0,
    liked: false,
    parentId: `${postId}_c1`,
    replyCount: 0,
    edited: false,
    createdAt: ago(15 * MIN),
  };

  return [...top, reply];
}

// 시드 댓글 수를 게시물에 반영한다 — 목록과 숫자가 어긋나지 않게
for (const post of posts) {
  post.commentCount = commentsFor(post.id).length;
}

export const notifications: AppNotification[] = [
  {
    id: 'n1',
    type: 'LIKE',
    actor: user('u1'),
    postThumbnailUrl: 'm_p2_1',
    previewText: '회원님의 게시물을 좋아합니다',
    createdAt: ago(12 * MIN),
    read: false,
  },
  {
    id: 'n2',
    type: 'FOLLOW',
    actor: user('u7'),
    postThumbnailUrl: null,
    previewText: '회원님을 팔로우하기 시작했습니다',
    createdAt: ago(HOUR),
    read: false,
  },
  {
    id: 'n3',
    type: 'COMMENT',
    actor: user('u5'),
    postThumbnailUrl: 'm_p3_1',
    previewText: '댓글: 페이스 정말 좋으시네요!',
    createdAt: ago(3 * HOUR),
    read: true,
  },
  {
    id: 'n4',
    type: 'MENTION',
    actor: user('u3'),
    postThumbnailUrl: 'm_p4_1',
    previewText: '회원님을 언급했습니다: @yourname 이 사진 어때요?',
    createdAt: ago(DAY),
    read: true,
  },
  {
    id: 'n5',
    type: 'LIKE',
    actor: user('u8'),
    postThumbnailUrl: 'm_p6_1',
    previewText: '회원님의 게시물을 좋아합니다',
    createdAt: ago(2 * DAY),
    read: true,
  },
  {
    id: 'n6',
    type: 'FOLLOW',
    actor: user('u4'),
    postThumbnailUrl: null,
    previewText: '회원님을 팔로우하기 시작했습니다',
    createdAt: ago(3 * DAY),
    read: true,
  },
];

export const threads: ChatThread[] = [
  {
    id: 't1',
    peer: user('u1'),
    lastMessage: '그 카페 위치 공유해줄 수 있어요?',
    lastMessageAt: ago(5 * MIN),
    unreadCount: 2,
  },
  {
    id: 't2',
    peer: user('u5'),
    lastMessage: '내일 아침 같이 뛰어요 🏃',
    lastMessageAt: ago(40 * MIN),
    unreadCount: 0,
  },
  {
    id: 't3',
    peer: user('u7'),
    lastMessage: '그 라이브러리 링크 고마워요!',
    lastMessageAt: ago(3 * HOUR),
    unreadCount: 0,
  },
  {
    id: 't4',
    peer: user('u8'),
    lastMessage: '다음 여행지 추천 좀요 ✈️',
    lastMessageAt: ago(DAY),
    unreadCount: 1,
  },
];

export function messagesFor(threadId: string): Message[] {
  const thread = threads.find((t) => t.id === threadId);
  if (!thread) return [];
  const peer = thread.peer.id;
  return [
    {
      id: `${threadId}_m1`,
      threadId,
      senderId: peer,
      body: '안녕하세요! 피드 잘 보고 있어요',
      sentAt: ago(2 * HOUR),
      mine: false,
    },
    {
      id: `${threadId}_m2`,
      threadId,
      senderId: me.id,
      body: '앗 감사합니다 😄',
      sentAt: ago(2 * HOUR - MIN),
      mine: true,
    },
    {
      id: `${threadId}_m3`,
      threadId,
      senderId: peer,
      body: '혹시 그 사진 어디서 찍으신 거예요?',
      sentAt: ago(HOUR),
      mine: false,
    },
    {
      id: `${threadId}_m4`,
      threadId,
      senderId: me.id,
      body: '성수동 골목이에요! 위치 보내드릴게요',
      sentAt: ago(55 * MIN),
      mine: true,
    },
    {
      id: `${threadId}_m5`,
      threadId,
      senderId: peer,
      body: thread.lastMessage,
      sentAt: ago(5 * MIN),
      mine: false,
    },
  ];
}

/** 검색 화면 인기 태그 */
export const trendingTags: string[] = [
  '일상',
  '카페투어',
  '러닝',
  '필름카메라',
  '여행',
  '독서',
  '홈카페',
  '성수동',
  '야경',
  '식물',
];

/**
 * 갤러리에 보여줄 더미 미디어.
 *
 * 실제 사진 라이브러리를 읽지 않는다 — 이 앱은 자산 없이 도는 쇼케이스라
 * 권한 흐름을 끌어들이는 대신 시드 그라데이션 타일로 채운다.
 * (실기기 사진이 필요해지면 이 목록 대신 expo-image-picker 를 끼우면 된다)
 */
export const galleryMedia: string[] = Array.from({ length: 24 }, (_, i) => `m_gallery_${i + 1}`);

/** 위치 태그 후보 */
export const places: string[] = [
  '성수동',
  '연남동',
  '망원동',
  '을지로',
  '한남동',
  '서촌',
  '북촌',
  '해방촌',
  '송리단길',
  '삼청동',
  '제주 애월',
  '강릉 안목해변',
  '부산 전포동',
  '경주 황리단길',
];

/**
 * 데모 계정.
 *
 * 로그인 화면에 그대로 안내한다 — 포트폴리오 앱을 처음 켠 사람이
 * 가입 흐름을 지나지 않고도 안을 볼 수 있어야 한다.
 */
export const DEMO_PHONE = '01012345678';
export const DEMO_PASSWORD = 'loop1234';

/** 더미 단계의 고정 인증번호. 실제 SMS 발송이 없으니 난수를 만들 이유가 없다. */
export const DEMO_SMS_CODE = '123456';

/** 가입된 계정 — 사용자 프로필(User)과 로그인 정보를 분리해서 들고 있다 */
export interface Account {
  userId: string;
  /** 숫자만 */
  phone: string;
  email: string;
  password: string;
}

export const accounts: Account[] = [
  { userId: me.id, phone: DEMO_PHONE, email: 'me@loop.app', password: DEMO_PASSWORD },
];
