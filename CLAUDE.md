@AGENTS.md

# Classic Game Gym — 프로젝트 규칙

SSOT: `docs/SPEC.md` (명세), `docs/TASKS.md` (작업 목록). 작업 전 반드시 읽고, 끝나면 TASKS 체크박스를 갱신할 것.

## 아키텍처 규칙
- 게임 룰/AI 로직은 `src/games/<game>/`의 순수 TS에만 둔다. React 컴포넌트에 룰 로직을 넣지 말 것.
- 무거운 연산(AI 탐색, 복기)은 반드시 Web Worker(`ai.worker.ts`)에서 실행. 사용자 파이썬 코드는 `public/py-runner.mjs`, 사용자 SQL은 사용자가 고른 데이터베이스의 워커(MySQL: MariaDB-WASM `public/mariadb/worker.mjs` + `src/games/sql/engine.ts`, PostgreSQL: PGlite `public/postgres/worker.mjs` + `enginePg.ts`)에서만 실행하고, MariaDB를 못 여는 브라우저에서만 `public/sql-runner.mjs`(SQLite, Pyodide)로 대체. MariaDB는 COOP/COEP 헤더가 있어야 켜지므로 `next.config.ts`와 `public/_headers`를 함께 유지할 것. 메인 번들에서 `ai.ts`/`review.ts`를 import 하지 말 것.
- 외부 유료 API, 서버 연산 금지(채점 · AI · 복기는 모두 브라우저). 앱이 읽는 저장소는 `src/lib/storage.ts`(오목), `src/lib/algoStorage.ts`(알고리즘·SQL + 사이트 공통 XP·연속 일수)의 localStorage.
- 예외는 기기 동기화뿐: `worker/index.ts`(Cloudflare Worker)가 `/api/sync`에서 D1에 기록 스냅샷을 저장·반환만 한다(계정 없음, 동기화 코드의 SHA-256이 키). 병합은 브라우저의 `src/lib/syncMerge.ts`(순수 함수, 테스트 있음). 새 localStorage 필드를 추가하면 `mergeAlgo`/`mergeLearning` 규칙도 정할 것.
- SQL 화면은 문제 · 답안 · 레벨 설명을 `src/games/sql/content.ts`로만 읽고 `DialectToggle`을 보여 줄 것. 원문은 MySQL이고 PostgreSQL판은 `postgres.ts` · `postgresSheet.ts`가 만든다. Oracle 내용은 넣지 않는다.
- 알고리즘-수련 로드맵(`/algo`)의 카테고리 · 문제는 `src/games/algo/data/`에만 추가한다(형식은 `schema.ts`). 화면 코드에 내용을 넣지 말 것.
- 파이썬 문제는 모두 프로그래머스처럼 `solution()`을 완성한다. 문제 글 · 해설 · 정답 코드는 `src/games/algo/fn/data/`에만 쓰고(형식 `fn/types.ts`), 풀이 화면은 `src/components/algo/solve/`를 쓴다. 문제를 추가하면 `fn/data`(줄별 해설 `fn/data/notes` 포함)와 난이도표 `difficulty.ts`에도 같은 id로 추가할 것(`fn.test.ts`가 확인). 문제 목록은 `byDifficulty`로 쉬움 → 보통 → 어려움 순서로 보여 줄 것.
- 개념 설명은 초보자 기준으로 쓴다: 비유 → 손으로 따라가기 → 줄마다 설명이 달린 `solution()` 코드. 레슨은 `src/games/algo/easy/`, Cheatsheet와 로드맵 개념 카드는 `src/games/algo/sheet/`에만 쓴다. 암기를 권하는 문구와 stdin 예제는 넣지 말 것.
- 숫자 지표(수순, 타이머, 점수, 승률)에는 `tabular-nums` 적용.
- 레벨 · 단계가 있는 학습 페이지(새로 만드는 것 포함)는 `PathUI.tsx`의 `PathUnitSection` + `useUnitFolds`로 만들고, 처음 펼침과 해금은 `src/games/path/units.ts`(`unfoldedAtFirst`, `opensNext`: 앞 유닛에 하나만 남으면 다음이 열림)를 쓴다. 페이지마다 따로 만들지 말 것.
- 다크/우드 톤 유지 (stone 계열 배경, amber 포인트).

## 화면 확인
- 화면을 바꾸면 Playwright CLI(`playwright-cli`, 전역 설치 `npm i -g @playwright/cli`)로 확인한다. 헤드리스 브라우저 스크립트를 직접 만들지 말 것. 사용법은 `.claude/skills/playwright-cli/SKILL.md`.
- 토큰을 아끼려면: 스냅샷 파일(`.playwright-cli/*.yml`, 한 장이 100KB를 넘기도 함)을 통째로 읽지 말고 `find` · `eval`로 필요한 것만 본다. 여러 단계는 `--raw run-code --filename=…` 한 번으로 묶고, 스크린샷은 모양을 봐야 할 때만. 끝나면 `playwright-cli close`.

## 명령어
- `npm run dev` — 개발 서버
- `npm test` — vitest 단위 테스트 (엔진/AI/복기/알고리즘 문제)
- `npm run verify:algo` — 알고리즘 정답 코드(파이썬)를 네이티브 python으로 돌려 TS 기준 풀이와 교차 검증, SQL 답안(`answers.ts`의 대체 답안 포함) · 문법 사전 예제도 MariaDB와 PostgreSQL로 검증 (문제 추가/수정 시)
- `npm run lint`, `npx tsc --noEmit`, `npm run build` — 커밋 전 검증
- `npm run deploy` — 정적 내보내기(`build:static`) 후 Cloudflare 배포. 로컬에서 동기화까지 보려면 `npm run build:static && npx wrangler dev --local`
