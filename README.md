# Maru UI

> React + TypeScript 디자인 시스템 · CSS 변수 토큰 · a11y 테스트 · Storybook

작지만 프로덕션 수준을 목표로 합니다.
컴포넌트 수보다 **접근성, 테스트, 문서, 릴리스의 완성도**에 집중합니다.

[![CI](https://github.com/ohseungik/Maru-UI/actions/workflows/ci.yml/badge.svg)](https://github.com/ohseungik/Maru-UI/actions/workflows/ci.yml)
[![license](https://img.shields.io/github/license/ohseungik/Maru-UI)](./LICENSE)
[![npm](https://img.shields.io/npm/v/@ohseungik/maru-ui)](https://www.npmjs.com/package/@ohseungik/maru-ui)

**[📖 문서 / Storybook 보기](https://ohseungik.github.io/Maru-UI/)** · **[💬 채팅 데모 보기](https://ohseungik.github.io/Maru-UI/demo/)**

| 라이트                                                        | 다크                                                       |
| ------------------------------------------------------------- | ---------------------------------------------------------- |
| ![채팅 데모의 라이트 테마 화면](./docs/assets/demo-light.png) | ![채팅 데모의 다크 테마 화면](./docs/assets/demo-dark.png) |

## 3분 안에 보기

| 궁금한 것                      | 볼 곳                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| 실제로 어떻게 동작하나         | [채팅 데모](https://ohseungik.github.io/Maru-UI/demo/)를 마우스 없이 Tab과 Enter로 써 보기 |
| 컴포넌트와 API                 | [Storybook](https://ohseungik.github.io/Maru-UI/)                                          |
| 왜 이렇게 설계했나             | [설계 결정 기록](#설계-결정-기록-adr)                                                      |
| 접근성 구현 예                 | [`Menu`](./packages/components/src/components/Menu): 메뉴 버튼 패턴, 타입어헤드, 포커스    |
| 어떤 문제를 만나 어떻게 풀었나 | [만들면서 잡은 문제](#만들면서-잡은-문제)                                                  |

---

## 왜 만들었나

디자인 시스템을 "많이 만드는 것"보다 "제대로 운영 가능한 상태로 만드는 것"이 더 어렵다고 생각해서 시작했습니다.
이 프로젝트는 아래 질문에 대한 저의 답을 코드와 문서로 남기는 과정입니다.

- 토큰은 어떤 구조여야 테마 확장과 다크모드에 유리한가?
- 어디까지 직접 구현하고, 어디부터 검증된 headless 라이브러리에 맡길 것인가?
- 접근성과 SSR 호환을 컴포넌트 단위로 어떻게 보장할 것인가?
- 소비하는 쪽(앱)에서 쓰기 쉬운 API와 번들 크기는 어떤 모습인가?

## 설계 원칙

1. **접근성이 기본값입니다.** 키보드 조작, 포커스 관리, aria 연결을 컴포넌트마다 테스트하고, 색상 대비는 토큰 단계에서 검증합니다.
2. **런타임 비용을 만들지 않습니다.** CSS 변수 토큰 + CSS Modules로 zero-runtime 스타일링을 사용합니다.
3. **판단 근거를 기록합니다.** 주요 결정은 [`docs/adr`](./docs/adr)에 ADR로 남깁니다.
4. **작게, 끝까지.** 적은 수의 컴포넌트를 문서·테스트·릴리스까지 완성합니다.

## 컴포넌트

| 분류        | 컴포넌트                                                                             |
| ----------- | ------------------------------------------------------------------------------------ |
| 입력        | Button, Input, Textarea, Field, Checkbox, Switch, Radio/RadioGroup, Select, Combobox |
| 탐색        | Tabs, Menu, Breadcrumb, Pagination                                                   |
| 오버레이    | Dialog, Popover, Tooltip                                                             |
| 피드백      | Toast, Alert, Badge, Progress, Spinner, Skeleton                                     |
| 표시와 배치 | Text, Heading, Stack, Card, Accordion, Avatar, Table                                 |

모든 컴포넌트에 테스트와 스토리가 있고, `pnpm check:tests`가 빠진 것을 CI에서 막습니다.
`Progress`, `Spinner`, `Card`, `Avatar`는 `0.4.0`부터 npm에 포함됩니다.

## 만들면서 잡은 문제

| 증상                                                            | 원인과 해결                                                                                         |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Menu에서 Tab을 누르면 jsdom 테스트에서 페이지 맨 앞으로 이동    | 포커스를 가진 항목이 먼저 사라졌습니다. 트리거로 포커스를 옮긴 뒤 닫아, 환경에 기대지 않게 했습니다 |
| 처음부터 열린 Accordion 항목이 `onOpenChange(true)`를 호출      | 브라우저가 초기 상태에도 `toggle` 이벤트를 보냅니다. 상태가 실제로 바뀐 경우만 알립니다             |
| 모든 항목이 비활성인 Menu가 Esc로 닫히지 않음                   | 포커스를 받을 항목이 없었습니다. 메뉴 자체가 포커스를 받습니다                                      |
| 서버에서 렌더한 Avatar 이미지가 실패하면 깨진 채로 남을 수 있음 | React가 붙기 전의 `error` 이벤트는 놓칩니다. 마운트 후 이미지 상태를 한 번 더 확인합니다            |
| 데모에서 Stop을 누르면 입력해 둔 다음 질문이 전송됨             | 누르는 도중 같은 버튼이 `submit`으로 바뀌었습니다. 기본 동작을 막았습니다. E2E 테스트로 확인        |
| 답변이 멈추거나 끝나면 키보드 포커스가 사라짐                   | 버튼이 비활성 Send로 바뀌었습니다. 입력창으로 포커스를 옮깁니다. E2E 테스트로 확인                  |

## 직접 구현 vs 라이브러리 활용

컴포넌트마다 같은 순서로 따져 보는 기준은 [ADR-003](./docs/adr/003-build-vs-wrap.md)에 있습니다.

| 구분      | 컴포넌트                                                                            | 이유                                                                                        |
| --------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 직접 구현 | Button, Checkbox, Switch, Tabs, Dialog, Select, Tooltip, Popover, Combobox, Menu 등 | 접근성 패턴이 명확하거나, 네이티브 요소(`<input>`, `<dialog>`)가 이미 해결해 주는 부분이 큼 |
| 래핑      | DatePicker 등                                                                       | 포지셔닝, 충돌 감지, 스크린리더 호환 등 엣지 케이스가 많아 검증된 구현을 사용               |

## 토큰 구조

```
Palette                    →  Semantic                  →  Component (컴포넌트 CSS 내부)
--maru-palette-blue-600       --maru-color-action-bg       --button-bg
--maru-palette-gray-900       --maru-color-text-default    --button-fg

Scale: --maru-space-4, --maru-radius-md, --maru-font-size-md, --maru-motion-duration-fast
```

- **Palette**: 날 것의 값 (팔레트)
- **Scale**: 간격, 반경, 타이포그래피, 모션 스케일
- **Semantic**: 의도를 담은 이름. **테마는 이 계층에서만 교체**합니다.
- **Component**: 토큰 파일이 아니라 각 컴포넌트 CSS의 지역 변수로 둡니다.

자세한 배경은 [ADR-001](./docs/adr/001-token-architecture.md)을 참고하세요.

## 빠른 시작

```bash
pnpm add @ohseungik/maru-ui @ohseungik/maru-tokens
```

```tsx
// 앱 진입점에서 한 번만 불러옵니다.
import '@ohseungik/maru-tokens/css';
import '@ohseungik/maru-ui/styles.css';

import { Button, Stack } from '@ohseungik/maru-ui';

export function App() {
  return (
    <Stack direction="horizontal" gap={3}>
      <Button>저장</Button>
      <Button variant="secondary">취소</Button>
    </Stack>
  );
}
```

다크모드는 기본적으로 OS 설정을 따르고, 루트 요소의 `data-theme="light | dark"` 속성으로 고정할 수 있습니다.

Next.js App Router의 Server Component에서도 import 할 수 있도록 빌드 결과물에 `"use client"`를 넣어 두었습니다. [`apps/next-example`](./apps/next-example)가 Server Component에서 import 해 서버 HTML, 하이드레이션 오류, id 일치를 검사하는 스모크 테스트를 `Next.js` 워크플로가 실행합니다. 통과 기록은 Actions에서 확인하세요.

## 패키지 구성

| 패키지                                        | 설명                                                                |
| --------------------------------------------- | ------------------------------------------------------------------- |
| [`@ohseungik/maru-tokens`](./packages/tokens) | JSON 디자인 토큰 → CSS 변수 (light / dark) + 타입이 있는 JS 값      |
| [`@ohseungik/maru-ui`](./packages/components) | React 컴포넌트 (ESM, 타입 포함)                                     |
| [`apps/docs`](./apps/docs)                    | Storybook 기반 문서 사이트 (GitHub Pages 배포)                      |
| [`apps/demo`](./apps/demo)                    | 이 디자인 시스템만으로 만든 채팅 화면 데모 (Pages `/demo/`)         |
| [`apps/next-example`](./apps/next-example)    | Next.js App Router에서 Server Component로 쓰는 예제와 스모크 테스트 |

## 품질 관리

- **타입**: TypeScript strict (`noUncheckedIndexedAccess` 포함)
- **E2E**: Playwright로 데모의 전송, 중지, 메뉴, 대화상자, 포커스 이동을 실제 Chromium에서 검증합니다. (`apps/demo/e2e`)
- **단위/인터랙션 테스트**: Vitest + Testing Library. 키보드 조작, 비활성·로딩 상태, 폼 연동을 검증합니다.
- **접근성**: axe-core 자동 검사, `eslint-plugin-jsx-a11y`, Storybook a11y 패널
- **색상 대비**: 토큰 테스트가 라이트·다크 양쪽에서 텍스트 4.5:1, 포커스 링·컨트롤 테두리 3:1(WCAG AA)을 검증합니다.
- **SSR**: id는 `useId`로만 만들고, `renderToString` 테스트와 Next.js App Router 스모크 테스트를 둡니다. ([ADR-004](./docs/adr/004-ssr-strategy.md))
- **번들 크기**: gzip 예산을 넘으면 CI가 실패합니다. 예산은 이유를 남기고 올립니다. (`pnpm size`)
- **패키지 검사**: 발행될 tarball에 들어갈 파일을 확인합니다. (`pnpm verify:pack`)
- **시각 회귀**: Playwright 비교 워크플로가 있습니다. 기준 이미지를 커밋하기 전에는 비교를 건너뜁니다. ([설명](./docs/visual-regression.md))

### 자동 검사의 한계

axe와 jsdom은 스크린리더가 실제로 어떻게 읽는지 알려 주지 않습니다. 색 대비 계산과 `<summary>`의 Enter/Space 동작처럼 jsdom이 하지 못하는 것도 있습니다.

## CI/CD (GitHub Actions)

| 워크플로                                                         | 시점               | 하는 일                                                                 |
| ---------------------------------------------------------------- | ------------------ | ----------------------------------------------------------------------- |
| [`ci.yml`](./.github/workflows/ci.yml)                           | push, pull request | lint, 포맷, typecheck, 테스트 존재 검사, test, build, 크기, 패키지 검사 |
| [`next.yml`](./.github/workflows/next.yml)                       | push, pull request | Next.js App Router 예제 빌드와 스모크 테스트                            |
| [`e2e.yml`](./.github/workflows/e2e.yml)                         | push, pull request | 데모의 핵심 흐름을 실제 브라우저에서 검증                               |
| [`visual.yml`](./.github/workflows/visual.yml)                   | push, pull request | 스토리 스크린샷 비교                                                    |
| [`visual-baseline.yml`](./.github/workflows/visual-baseline.yml) | 수동 실행          | 시각 비교 기준 이미지 생성                                              |
| [`pages.yml`](./.github/workflows/pages.yml)                     | `main` push        | Storybook과 데모를 GitHub Pages에 배포                                  |
| [`release.yml`](./.github/workflows/release.yml)                 | `main` push        | changesets 버전 PR 생성, 병합 시 npm 발행 (`NPM_RELEASE_ENABLED`일 때)  |

## 개발하기

```bash
# 요구사항: Node.js 20.19+ (.nvmrc는 22), pnpm (corepack enable)
pnpm install

pnpm dev          # Storybook 실행
pnpm build        # 전체 패키지 빌드
pnpm test         # 단위/인터랙션/토큰 테스트
pnpm lint         # ESLint
pnpm typecheck    # tsc --noEmit
pnpm format       # Prettier
pnpm changeset    # 변경사항 기록 (릴리스용)
```

## 저장소 구조

```
.
├─ packages/
│  ├─ tokens/        # 디자인 토큰 (JSON → CSS 변수, 대비율 테스트)
│  └─ components/    # React 컴포넌트 (Vite 라이브러리 빌드)
├─ apps/
│  ├─ docs/          # Storybook 문서 사이트
│  ├─ demo/          # 채팅 화면 데모 (Vite)
│  └─ next-example/  # Next.js App Router 예제
├─ docs/             # 설계 결정(ADR), 릴리스, 시각 회귀 안내
├─ .changeset/       # 릴리스 변경 기록
└─ .github/          # CI, Pages, 릴리스 워크플로
```

## 버전 이력

| 버전           | 주요 내용                                                        |
| -------------- | ---------------------------------------------------------------- |
| `0.1.x`        | 기본 컴포넌트, 토큰, Storybook, 첫 npm 발행, Popover·Table·Toast |
| `0.2.0`        | Textarea, Radio, Badge, Alert, Toast 톤                          |
| `0.3.0`        | Combobox, Menu, Accordion, Breadcrumb, Pagination                |
| `0.4.0` (예정) | Progress, Spinner, Card, Avatar, Menu 수정                       |

자세한 변경 내용은 [CHANGELOG](./packages/components/CHANGELOG.md)에 있습니다.

## 설계 결정 기록 (ADR)

| #   | 제목                                                                                     | 상태   |
| --- | ---------------------------------------------------------------------------------------- | ------ |
| 001 | [토큰 3단 구조](./docs/adr/001-token-architecture.md)                                    | 채택됨 |
| 002 | [CSS Modules + `data-*` variant 방식](./docs/adr/002-css-modules-and-data-attributes.md) | 채택됨 |
| 003 | [직접 구현 vs headless 래핑 기준](./docs/adr/003-build-vs-wrap.md)                       | 채택됨 |
| 004 | [SSR 호환 전략 (`"use client"`, id 생성)](./docs/adr/004-ssr-strategy.md)                | 채택됨 |

## 개발 방식에 대한 메모

이 프로젝트는 AI 도구(Claude)를 활용해 초안을 작성하고, 접근성·API 설계·SSR 호환 등 핵심 부분은 직접 검토하며 다듬어 갑니다.
리뷰에서 발견한 문제와 수정 이유는 커밋 메시지와 ADR에 기록합니다.

## 기여

이슈와 PR 환영합니다. 시작하기 전에 [CONTRIBUTING.md](./CONTRIBUTING.md)를 읽어주세요.

## 라이선스

MIT © ohseungik
