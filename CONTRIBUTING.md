# Contributing

기여해 주셔서 감사합니다. 이슈와 PR 모두 환영합니다.

## 개발 환경

- Node.js 20.19 이상 (`.nvmrc`는 22)
- pnpm (`corepack enable`을 실행하면 `package.json`에 고정된 버전이 자동으로 사용됩니다)

```bash
pnpm install
pnpm dev          # Storybook (http://localhost:6006)
```

PR을 올리기 전에 아래 명령이 모두 통과해야 합니다. CI도 같은 순서로 실행합니다.

```bash
pnpm lint
pnpm format:check   # 실패하면 pnpm format
pnpm typecheck
pnpm test
pnpm build
pnpm size           # 번들 크기 예산 확인 (build 후)
pnpm verify:pack    # npm 발행물 내용 검사 (build 후)
```

## 커밋 메시지

[Conventional Commits](https://www.conventionalcommits.org/ko/v1.0.0/)를 따릅니다.

```
feat(ui): add Switch component
fix(tokens): raise muted text contrast in dark theme
docs: explain theming in the introduction
chore: bump dependencies
ci: cache Playwright browsers
```

## 컴포넌트를 추가할 때

1. `packages/components/src/components/<Name>/` 아래에 `<Name>.tsx`, `<Name>.module.css`, `<Name>.test.tsx`, `index.ts`를 만듭니다.
2. 색상, 간격, 글꼴은 **토큰(`var(--maru-...)`)만** 사용합니다. 새 값이 필요하면 먼저 `packages/tokens`에 추가하고, 라이트와 다크 양쪽의 대비율 테스트를 함께 추가합니다.
3. 테스트에는 최소한 아래를 포함합니다.
   - 키보드 조작 (Tab, Enter, Space 등 해당 패턴에 맞는 키)
   - 비활성, 로딩 같은 상태 동작
   - `expectNoA11yViolations`를 이용한 axe 검사
   - 테스트 파일과 스토리, axe 검사, (조작하는 컴포넌트는) 키보드 테스트가 있는지는 `pnpm check:tests`가 확인합니다. 조작하는 컴포넌트라면 [`scripts/check-component-tests.mjs`](./scripts/check-component-tests.mjs)의 `interactive` 목록에 이름을 추가하세요.
4. `src/index.ts`에서 컴포넌트와 타입을 내보냅니다. 여기에 있는 것이 공개 API입니다.
5. `apps/docs/stories/<Name>.stories.tsx`에 스토리를 추가하고, 컴포넌트 설명에 **왜 이런 API인지**를 한두 문장으로 적습니다.
6. 사용자에게 영향이 있는 변경이면 `pnpm changeset`을 실행합니다.
7. 설계상 선택지가 있었다면 `docs/adr`에 기록합니다.

## 번들 크기

소비자가 내려받는 파일(`index.js`, `styles.css`, `tokens.css`)에는 gzip 기준 **예산**이 있습니다. `pnpm size`가 크기를 표로 보여 주고, 예산을 넘으면 실패합니다. CI에서도 같은 검사를 하고, 결과 표는 Actions 실행 요약에 남습니다.

- 예산은 [`scripts/size-report.mjs`](./scripts/size-report.mjs)의 `BUDGETS`에 있습니다.
- 예산을 넘었다면 먼저 불필요한 의존성이나 중복 CSS가 없는지 확인하세요.
- 꼭 필요한 증가라면 같은 PR에서 예산을 올리고, PR 설명에 이유를 적어 주세요.

## 릴리스

릴리스는 [changesets](https://github.com/changesets/changesets)로 관리합니다.

1. 변경이 있는 PR에 changeset 파일을 포함합니다.
2. `main`에 병합되면 릴리스 워크플로가 "version packages" PR을 엽니다.
3. 그 PR을 병합하면 npm에 발행됩니다.

`@ohseungik/maru-tokens`와 `@ohseungik/maru-ui`는 항상 같은 버전으로 발행됩니다. `1.0` 이전에는 호환성이 깨지는 변경과 새 컴포넌트·새 prop을 `minor`, 버그 수정을 `patch`로 올립니다.

릴리스 워크플로는 기본적으로 꺼져 있습니다. npm 토큰 준비, GitHub 설정, 첫 릴리스 순서와 문제 해결은 [docs/releasing.md](./docs/releasing.md)에 정리했습니다.
