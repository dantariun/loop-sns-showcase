# Loop — 아키텍처

> 작성일: 2026-12-16 · 대상: `src/` 전체

이 문서는 **무엇이 무엇을 알아도 되는가**를 그린다. 화면 목록은
[README](../README.md), 진행 상황은 [로드맵](roadmap.md)에 있다.

---

## 레이어

```mermaid
flowchart TB
    subgraph app["src/app — 라우트"]
        routes["화면 파일<br/>(expo-router 파일 기반)"]
        layout["_layout.tsx<br/>Provider · ErrorBoundary · AuthGate"]
    end

    subgraph features["src/features — 기능"]
        hooks["훅 (use-*.ts)<br/>쿼리 · 뮤테이션 · 낙관적 갱신"]
        parts["기능 전용 컴포넌트<br/>PostCard · FaqRow · 스켈레톤"]
        stores["Zustand 스토어<br/>세션 · 초안 · 설정"]
    end

    subgraph shared["src/shared — 공용"]
        ui["UI 조각<br/>Button · Screen · Skeleton"]
        lib["유틸<br/>cn · 상대시각 · 테마색"]
        config["디자인 토큰<br/>palette.ts ↔ global.css"]
    end

    subgraph entities["src/entities — 도메인 모델"]
        models["User · Post · Comment · Notification<br/>ChatThread · Notice · Faq · Inquiry"]
    end

    subgraph data["src/data — 데이터 계층"]
        contract["repositories/index.ts<br/><b>인터페이스(계약)</b>"]
        binding["index.ts<br/><b>교체 지점 1곳</b>"]
        fake["fake/<br/>인메모리 더미 서버"]
        keys["query-keys.ts<br/>캐시 키 단일 출처"]
    end

    routes --> hooks
    routes --> parts
    routes --> ui
    layout --> stores
    hooks --> contract
    hooks --> keys
    parts --> ui
    parts --> models
    hooks --> models
    contract --> models
    binding -. 지금은 더미 .-> fake
    contract --- binding
    ui --> config
    ui --> lib
```

규칙은 하나다. **화살표는 아래로만 간다.** `shared` 는 `features` 를 모르고,
`entities` 는 아무도 모른다. 이 방향이 지켜지는 한 어느 층이든 들어내고 갈아끼울 수 있다.

---

## 데이터가 흐르는 길

```mermaid
sequenceDiagram
    participant 화면 as 화면 (src/app)
    participant 훅 as 훅 (features)
    participant Q as TanStack Query
    participant R as Repository 인터페이스
    participant S as 더미 서버 (fake/db.ts)

    화면->>훅: useFeed('following')
    훅->>Q: useInfiniteQuery(qk.posts.feed)
    Q->>R: repositories.feed.feed({ cursor })
    R->>S: 인메모리 조회 + 인위적 지연
    S-->>Q: Page<Post>
    Q-->>화면: data · isPending · isError

    Note over 화면,S: 좋아요처럼 되돌릴 수 있는 동작은<br/>캐시를 먼저 고치고(낙관적 갱신) 실패하면 되돌린다
```

- **서버 상태**는 TanStack Query 가 쥔다. 캐시 키는 `query-keys.ts` 한 곳에서만 만든다.
- **클라이언트 상태**는 Zustand 가 쥔다 — 세션(SecureStore), 글쓰기 초안(영속 안 함),
  설정(AsyncStorage). 서버가 모르는 값만 여기에 둔다.
- **화면은 저장소를 직접 부르지 않는다.** 훅을 거친다. 그래야 캐시 정책이 한곳에 모인다.

---

## 교체 지점

```mermaid
flowchart LR
    hooks["features/*/use-*.ts"] --> iface["Repositories<br/>(인터페이스)"]
    iface -. 현재 .-> fake["fakeRepositories<br/>인메모리"]
    iface -. 이후 .-> http["httpRepositories<br/>fetch + { code, data }"]

    style http stroke-dasharray: 5 5
```

`src/data/index.ts` 의 한 줄이 전부다.

```ts
export const repositories: Repositories = fakeRepositories;
```

백엔드가 붙으면 이 줄만 바뀐다. 화면도 훅도 손대지 않는다 — 더미로 먼저 전 화면을
완성한 이유가 이것이다.

---

## 실패를 다루는 자리

| 층 | 무엇을 맡나 | 사용자에게 보이는 것 |
|---|---|---|
| 화면 | 쿼리 실패 (`isError`) | `ErrorState` + "다시 시도" |
| 화면 | 로딩 (`isPending`) | 화면 모양을 닮은 스켈레톤 |
| 훅 | 뮤테이션 실패 | 낙관적 갱신 롤백 · 폼 오류 문구 |
| 루트 | 렌더 중 예외 | `ErrorBoundary` — 앱이 흰 화면이 되는 것을 막는다 |

데이터를 못 받은 것과 앱이 깨진 것은 다른 사건이다. 섞어서 한 곳에서 처리하면
"다시 시도"가 무엇을 다시 하는지 알 수 없게 된다.

---

## 테스트가 보는 자리

```mermaid
flowchart TB
    unit["단위<br/>검증 규칙 · 해시태그 파서 · 토큰 일치"] --> pure["순수 함수 · 팔레트"]
    repo["저장소<br/>fake-repositories.test.ts"] --> db["더미 서버 상태"]
    integ["통합<br/>test/integration"] --> screens["화면 + 훅 + 저장소"]
    perf["성능<br/>test/perf"] --> long["1,000건 목록"]
```

- 단위 테스트는 **규칙**을, 저장소 테스트는 **상태 변화**를, 통합 테스트는 **이어짐**을 본다.
- 성능 테스트는 절대 시간이 아니라 **길이에 따라 비용이 늘어나는지**를 본다.
