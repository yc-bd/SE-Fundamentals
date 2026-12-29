# TASKS.md — 오목 MVP 구현 작업 목록

에이전트 지침: 반드시 `docs/SPEC.md`를 먼저 읽고 아래 순서대로 1단계씩 구현 및 검증하세요.

## Phase 1: 코어 엔진 & 로컬 2인 플레이
- [x] `src/games/gomoku/types.ts` 정의 (`Stone`, `Difficulty`, `Position`, `Move`, `GameState`)
- [x] `src/games/gomoku/engine.ts` 구현 (초기화, 착수 유효성, 4방향 5목 판정, 무승부 체크)
- [x] `src/components/gomoku/Board.tsx` 구현 (15x15 2D SVG, 호버 미리보기, 마지막 수 마커, 수순 번호 토글)
- [x] `src/app/games/gomoku/page.tsx` 연결 (로컬 2인 플레이, 무르기, 재시작 동작 확인)

## Phase 2: 클라이언트 무료 AI (Web Worker)
- [x] `src/games/gomoku/heuristic.ts` 구현 (거리 2칸 이내 후보 추출, 4방향 패턴 점수 계산, 공수 가중치)
- [x] `src/games/gomoku/ai.ts` 구현 (Minimax + Alpha-Beta Pruning, easy/normal/hard 난이도)
- [x] `src/games/gomoku/ai.worker.ts` 래퍼 작성 및 `page.tsx` 비동기 연동
- [x] `ControlPanel.tsx`에 난이도 선택, AI 생각 중 상태 표시, `[AI 추천 수 힌트]` 기능 추가

## Phase 3: 복기 리포트 & 로컬 저장
- [x] `src/games/gomoku/review.ts` 구현 (기보 순회, Blunder 상위 3개 추출, 템플릿 코멘트 생성)
- [x] `src/components/gomoku/ReviewPanel.tsx` 구현 (클릭 시 해당 턴 보드 상태 미리보기 및 하이라이트)
- [x] `src/lib/storage.ts` 구현 (`localStorage` 전적/기보 저장)
- [x] `src/app/page.tsx` 메인 로비 및 간단한 전적 대시보드 연결

## Phase 4: 렌주룰 옵션
- [x] `src/games/gomoku/renju.ts` 금수 판정 (장목 / 4-4 / 3-3, 정확한 5목 우선)
- [x] 엔진: `GameState.rule`, 흑 금수 착수 거부, 흑은 정확히 5목만 승리
- [x] AI/복기/워커에 `rule` 전달, 흑일 때 금수 후보 제외
- [x] UI: 규칙 선택, 금수 자리 ✕ 표시, 금수 클릭 시 사유 안내, 전적에 규칙 저장
- [x] `renju.test.ts` 단위 테스트

## Phase 5: 기보 재생
- [x] `src/components/gomoku/ReplayBar.tsx` (슬라이더, 처음/이전/다음/마지막, 자동 재생, 실수 눈금)
- [x] 대국 종료 후 표시, 복기 실수 선택과 재생 위치 연동 (실수 직전 국면에서 실제 수/추천 수 표시)

## Phase 6: 패배 원인 코칭
- [x] `heuristic.ts`에 `threatStats` 공개 (위협 형태 집계)
- [x] `coach.ts`: 결정적 장면 선정, 개념 분류(7종), 관련 돌 추출, 퍼즐 정답 목록 계산
- [x] `lessons.ts`: 수 찾기 체크리스트 6단계 & 개념별 설명·팁
- [x] `LessonPanel.tsx`: 정답 찾기 퍼즐(단계별 힌트, 3회 시도) → 설명/체크리스트/팁
- [x] 전적에 패배 개념 저장, 로비 "자주 놓친 개념" 카드
- [x] `coach.test.ts` (열린 3 방치, 4 미방어, 5목 놓침, 실수 없는 판)

## Phase 7: 수읽기 코스
- [x] `course.ts` 7단계 (방법 · 예제 국면 · 난이도 · 도우미 범위), `heuristic.ts`로 `gained`/`isDouble` 이동
- [x] `assist.ts` 체크리스트 도우미 (배운 단계까지만, 위치는 알려 주지 않음)
- [x] 코스 지도(`/games/gomoku/course`), 단계 페이지(`/games/gomoku/course/[stage]`), 예제 퍼즐
- [x] `GomokuGame` 코스 모드: 설정 고정, 무르기/힌트 없음, 통과/재도전 배너, 진행 저장
- [x] 로비 "수읽기 코스" 추천 카드
- [x] `course.test.ts` (예제 정답 검증, 도우미 단계 판정, 잠금 규칙)

## Phase 8: 알고리즘 수련 (SW마에스트로 코딩테스트 대비)
- [x] `src/games/algo/`: 문제 타입, 시드 RNG·입력 파서·출력 비교 유틸, 11레벨 24문제 (개념·문제·힌트 3단계·해설·TS 기준 풀이·숨겨진 테스트 생성기)
- [x] `public/py-runner.mjs`: Pyodide(module worker)로 브라우저 안에서 파이썬 실행, 표준 입출력·트레이스백
- [x] 채점: 예제 실행(상세 비교) / 제출(예제 + 숨겨진 테스트, 첫 실패에서 중단), 시간 초과 시 워커 종료 후 재시작
- [x] `/algo` 레벨 지도(이전 레벨 전부 해결 시 열림), `/algo/[id]` 문제 화면(개념→문제→힌트→해설 탭, 편집기, 직접 입력 실행)
- [x] `src/lib/algoStorage.ts` (해결·제출 수·코드 초안·힌트 공개), 로비에서 오목 앞에 배치
- [x] 최적해 정답 카드 (`optimal.ts`): 단순 풀이 ↔ 최적해 아이디어·복잡도·최대 입력 연산 수, "왜 최적인가", 정답 코드. 개념/문제/힌트 탭 하단(접힘), 해설 탭 상단(펼침). 해설 잠금 제거
- [x] 레벨 0 · DSA 파이썬 문법 (`syntax.ts`, `BasicsView.tsx`, `/algo/basics/[page]`): 0-1 입출력 ~ 0-8 itertools·math·비트 8단원. 예제마다 고쳐서 바로 실행(Pyodide), 자주 하는 실수, "직접 해보기" 연습(통과 시 `basics`에 기록). 레벨 1 잠금과 무관
- [x] (DSA for Python) Cheatsheet (레벨 0 마지막, `/algo/basics/cheatsheet`): 입력 크기별 복잡도 표, 8개 분류의 문법·메서드와 시간 복잡도, 실행 가능한 템플릿 5개(격자 BFS, 스택 DFS, 다익스트라, 파라메트릭 서치, 바텀업 DP). 문제 화면 상단에 새 탭 링크
- [x] `verify:algo`에 레벨 0 예제·연습 정답·템플릿 출력을 네이티브 파이썬으로 검증 추가
- [x] 파이썬 실행기 콘솔 (편집기 아래 항상 표시): 입력(stdin) ↔ 출력 2칸, 예제 입력 채우기, ▶ 실행(Ctrl+Enter) / 예제 채점(Ctrl+Shift+Enter), 에러 시 줄 번호·한 줄 설명 + "에러 도움 받기"
- [x] 해답 해부 (`anatomy.ts`, 최적해 카드 안): 쓰는 자료구조(파이썬 타입·역할), 메서드별 호출 형태·비용·쓰는 법, 단계별 비용 표로 시간 복잡도 도출 + 합산 설명 + 공간 복잡도
- [x] `problems.test.ts` (예제 = 기준 풀이, 테스트 결정성, 모든 문제에 최적해 비교·해답 해부)
- [x] 막힘 도우미 ("막혔어요" 탭, `guides.ts`/`diagnose.ts`/`counterexample.ts`/`StuckHelper.tsx`): 막힌 지점 6가지 선택
  - 문제 이해(쉬운 말 + 예제 손 추적), 접근 방법(생각 질문 3단계 객관식 + 해설), 코드 구현(정답 코드 한 줄/한 덩어리씩 공개 + 내 코드 점검)
  - 틀렸습니다: 작은 무작위 입력으로 정답 풀이와 비교해 가장 짧은 반례 찾기 → 직접 입력 칸으로 보내기
  - 시간 초과: 최적해 대비 반복 겹수·느린 패턴(pop(0), 반복 안 sum/count/index/슬라이싱/정렬, 재귀, input/print) 정적 분석
  - 에러: 트레이스백 종류별 설명 + 문제 줄 표시 + 에러 나는 작은 입력 찾기
  - 채점 실패 시 "막힌 원인 찾기" 버튼과 판정별 추천 모드
- [x] `stuck.test.ts` (가이드 완비, 작은 입력 유효성, 진단 규칙), `verify:algo`에 작은 입력 교차 검증 추가, `npm run verify:algo` (네이티브 파이썬 정답 코드 ↔ TS 기준 풀이 교차 검증)

## Phase 9 — 게임화 (학습 경로)
- [x] `gamify.ts`: XP 규칙(퀴즈 10 · 무실수 +5 · 복습 5 · 실습 10 · 문제 10+2×레벨 · Cheatsheet 5 · 오목 코스 첫 클리어 20), 하루 통계, 연속 일수(🔥), 오늘의 퀘스트 3개, 하루 목표 20/30/50
- [x] `path.ts`: 하나의 학습 경로. 레벨 0 = 단원마다 📖 배우고 실습 → 💡 퀴즈, 마지막 📄 Cheatsheet. 레벨 1~11 = 문제마다 💡 퀴즈 → ⌨️ 풀기. 레벨 안에서는 앞 단계를 끝내야 다음이 열리고, 레벨은 이전 레벨 문제를 모두 풀면 열림(레벨 0은 건너뛰기 가능)
- [x] `quiz.ts`/`syntaxQuiz.ts`: 문제 퀴즈는 기존 개념·생각 질문·최적해 복잡도·메서드 비용·정답 코드 줄 순서 맞추기로 자동 구성, 문법 퀴즈는 직접 작성(출력 예측 문제는 `verify:algo`로 검증). 줄 순서는 서로 독립인 줄의 교환을 정답으로 인정(`orderAccepts`)
- [x] `/algo` 경로 화면(`PathView`): 지그재그 노드, 현재 노드 "시작" 표시, 노드 카드(+XP), 상단 🔥·⚡ 바, 오늘의 퀘스트·하루 목표 사이드바, 첫 방문 온보딩(목표 → 시작 위치)
- [x] `/algo/learn/[id]` 퀴즈(`LessonQuiz`): 진행 바, 하트 3개, 확인 → 정답/오답 하단 패널, 틀린 문제는 뒤에 다시 출제, 하트 0이면 다시 도전, 완료 화면(XP·정확도·연속)
- [x] 문제 첫 정답 시 축하 창(+XP, 다음 단계로), 실습 통과 시 +XP와 퀴즈로 이어가기, 로비 카드에 🔥·⚡ 표시
- [x] `gamify.test.ts` (연속 일수, 퀘스트, 경로 잠금, 모든 퀴즈 유효성, 줄 순서 판정)

## Phase 10 — 코테 수준 보강 · SQL · 모바일
- [x] 레벨 0 재작성: 파이썬 기초 대신 코테용 관용구 8단원 + 퀴즈 + Cheatsheet(유니온 파인드 템플릿 추가)
- [x] 알고리즘 애니메이션 34개(`viz/`, `Visualizer.tsx`), 개념 탭·퀴즈 첫 카드, `viz.test.ts`
- [x] 골드 유형 문제 10개(`gold.ts`, `goldMeta.ts`), 백준·프로그래머스 실전 링크(`practice.ts`)
- [x] SQL 수련 게임: `/sql`, `/sql/[id]`, 7레벨 22문제, Pyodide sqlite3 워커 + MySQL 호환 함수, 예시·숨은 데이터 채점, 레벨별 표 애니메이션, `sql.test.ts`, `verify-sql.check.ts`
- [x] 모바일 반응형(375px: 학습 경로·문제 화면·SQL 화면 1단, 탭 줄 축소) + PWA(manifest, 아이콘, 서비스 워커)

## Phase 11 — 챕터 학습 · 수읽기 3수 앞 · SQL 확장
- [x] 알고리즘 챕터: 개념 레슨 39개(각 4문제 이상) + 연습 문제 23개를 레벨 1~11 경로에 코테 문제 사이사이 배치(`chapters.ts`, `PracticeView`, `/algo/practice/[id]`), `gamify.test` 경로 순서·포함 검사, `verify:algo`에 레슨 출력·연습 문제 테스트 검증 추가
- [x] 수읽기 코스 9단계로 재구성: 1수 앞(5목, 4 막기) → 2수 앞(열린 4, 열린 3 막기) → 3수 앞(4-3, 교차점, 연속 4, 막으면서 공격) → 졸업. 단계마다 예제 2~3개 수순 퍼즐(백 응수 포함, `coursePuzzles.ts`)
- [x] `solver.ts`(n수 승리 탐색)로 모든 퍼즐의 정답 트리·"더 빠른 승리 없음"·수비 정답 집합을 `course.test.ts`에서 검증, 옛 7단계 진행 자동 이전(`migrateCourse`)
- [x] SQL: 레벨 1~7 끝에 챕터 마무리 코테 문제 7개, 레벨 8(CASE·피벗)·9(다중 JOIN·문자열·날짜)·10(WITH RECURSIVE·NTILE·모의고사) 12문제, 표 애니메이션 3개. 총 10레벨 41문제, 네이티브·브라우저 SQLite 모두 정답 확인

## Phase 12 — 실전 모의고사 · 로비 준비 중 게임
- [x] 로비에 장기 · 포커 "준비 중" 카드
- [x] 모의고사 엔진(`src/games/exam/exams.ts`, 알고리즘·SQL 문항 혼합 가능) + `ExamView`, `/algo/exam/[id]`, `/sql/exam/[id]`, 학습 경로 끝 카드
- [x] 알고리즘 모의고사 전용 12문제(`mockProblems.ts`, 숨은 테스트 JSON, 완전 탐색과 교차 검증) · SQL 모의고사 8문제
- [x] 합격 안전선(합격 후기 기반: 알고리즘 4/6, SQL 3/4) 표시와 결과 판정, `exams.test.ts`

## Phase 13 — 졸업 시험 · 문제 은행 랜덤 모의고사 · 즐겨찾기
- [x] 알고리즘 경로에 졸업 시험 노드: 레벨 6 뒤(보통) 1개, 레벨 9 뒤(어려움) 1개, 레벨 11 뒤(매우 어려움·최상) 2개
- [x] 알고리즘 모의고사 문제 30개 추가(총 42, 빈출 유형 6가지 × 5문제 이상, 36문제는 완전 탐색과 교차 검증, 브라우저 Pyodide 시간 확인) → 랜덤 모의고사는 유형별 1문제씩
- [x] SQL 모의고사 문제 8개 추가(총 16, 4유형), 모의고사 3·4, 랜덤은 유형별 1문제씩
- [x] 즐겨찾기(☆ 버튼 + 메모 · 검색 목록), 알고리즘·SQL 모두

## Phase 14 — 랜덤 모의고사 문제 복습 페이지
- [x] `/algo/mock`, `/sql/mock` 목록 + 문제별 복습 페이지(즐겨찾기 가능), 시험 결과에서 복습 링크·☆, 랜덤 시험 이름 "랜덤 모의고사"

## Phase 15 — 로비 카테고리
- [x] 로비를 "코딩"(알고리즘 · SQL)과 "게임" 카테고리로 나눔, 스도쿠 · 숫자야구 · 트레이딩 준비 중 카드

## Phase 16 — 내 기록(프로필)
- [x] 게임 기록 대시보드를 홈에서 빼고 `/profile`(내 기록)로 이동: 코딩 통계(XP · 연속 · 해결 수 · 즐겨찾기), 모의고사 최고 기록과 합격선 판정, 오목 대시보드. 홈 헤더에 👤 내 기록

## Phase 17 — 홈 5개 플레이 축
- [x] 홈을 로직·감각 → 시스템·구조 → 전략 보드 → 불확실성·실전 → 구조 이해 순서로 재편(`lobby/catalog.ts`), 금융·경제 시뮬레이터(4가지 플레이) 준비 중 카드

## 다음 단계 (Backlog)
- [ ] SQL: 레벨 11+ (셀프 조인용 직원 표 추가, 시간대별 집계)
- [ ] 알고리즘: 문제 추가(문자열 심화, 세그먼트 트리 lazy, LCA 등), 모의고사 문제 은행 확장(유형별 10문제+)
- [ ] 자주 놓친 개념별 연습 문제 모드 (저장된 기보의 결정적 장면 모아 풀기)
- [ ] 렌주 3-3 재귀 판정 (완성 수가 금수인 "가짜 3" 제외)
- [ ] 공유용 기보 문자열 내보내기 / 로비의 지난 대국 다시 보기
- [ ] 두 번째 게임 모듈 추가 (`src/games/<name>/` 동일 구조)

## Phase 18 — 문제 보강 (레벨별 추가 문제 · SQL 모의고사)
- [x] 알고리즘 레벨별 추가 문제 60개 (`src/games/algo/drillProblems.ts`, 생성기 `scripts/problems/build.py` + `drills_{a,b,c}.py`, 테스트 `public/practice/d*.json`). 작은 테스트는 완전 탐색 풀이와 교차 검증.
- [x] `/algo/drill`(레벨별 목록, `#lv-N`), `/algo/drill/[id]`, 학습 경로 레벨마다 "추가 문제 (선택)" 링크, 프로필 통계.
- [x] 레벨 4 이상 · band 2 이상 추가 문제는 랜덤 모의고사 풀(`EXAM_MOCK_POOL`, `src/games/algo/bank.ts`)에 포함.
- [x] SQL 모의고사 문제 24개 추가 (`src/games/sql/mockMore.ts`, s5~s10, 유형별 6개씩 → 총 40).
- [x] 검증: npm test 312, verify:algo 289, lint · tsc · build 통과.

## Phase 19 — Cloudflare 임시 배포
- [x] `npm run build:static`(STATIC_EXPORT=1 → `output: "export"`, cacheComponents 끔) → `out/`, `wrangler.jsonc`(Workers Static Assets), `npm run deploy`.
- [x] `app/manifest.ts` → `public/manifest.webmanifest`(정적 내보내기와 cacheComponents 둘 다 호환).
- [x] 배포 주소: https://classic-game-gym.limyecham.workers.dev (배포본에서 Pyodide 채점 동작 확인).
- [x] 기록 동기화 → Phase 20 (동기화 코드)
- [ ] Google 로그인 · 관리자 (나중에, 동기화 기록을 계정에 연결)

## Phase 20 — 기기 동기화 (동기화 코드)
- [x] `src/lib/syncMerge.ts` 3-way 병합 + 테스트 13개, `src/lib/sync.ts`(코드 · 상태 · 자동 동기화), `SyncAgent`(layout), `profile/SyncPanel.tsx`(만들기 · 입력 · QR · 코드 바꾸기 · 끊기).
- [x] `worker/index.ts` `/api/sync` + D1 `cgg-sync`(`migrations/0001_sync.sql`), `wrangler.jsonc` `main` · `run_worker_first`.
- [x] 정적 내보내기의 세그먼트 프리페치 파일 경로(`__next.a.b.__PAGE__.txt` → `__next.a/b/__PAGE__.txt`)를 워커에서 매핑 → 클라이언트 내비게이션 404 해결.
- [x] 로컬 wrangler dev에서 두 출처(127.0.0.1 / localhost)로 두 기기 흉내: 연결 · 병합 · 자동 업로드 · 코드 바꾸기(옛 기기 410) 확인.

## Phase 21 — SQL Cheatsheet · 외부 실전 문제 즐겨찾기
- [x] `src/games/sql/cheatsheet.ts`(작성 순서 · 실행 순서 · 규칙 · 풀이 순서 · 레벨 1~10 장 · MySQL 함수 사전 · 체크리스트 · 데이터베이스 차이) + `/sql/cheatsheet`(목차 · 실행 가능한 예제).
- [x] `/sql` 레벨 1 위 카드, SQL 문제 헤더 · 개념 탭에서 해당 레벨 장으로 링크.
- [x] 예제 쿼리 전부 네이티브 sqlite3로 실행 검증(`scripts/verify-sql.check.ts`).
- [x] 프로그래머스 · 백준 실전 링크 옆 ☆ 즐겨찾기(SQL · 알고리즘 문제 · 연습), 즐겨찾기 목록에서 외부 링크는 새 탭.

## Phase 22 — SQL · 오목 게임화 UI 통일, 홈 상단 정리
- [x] 공용 경로 UI `src/components/path/PathUI.tsx`(고정 헤더 · 유닛 배너 · 지그재그 노드 · 오늘의 퀘스트 · 통계). 알고리즘 · SQL · 오목이 함께 사용.
- [x] `/sql`: Cheatsheet 노드(시작 전) + 레벨 1~10 노드 경로, 사이드바(즐겨찾기 · 퀘스트 · XP).
- [x] `/games/gomoku`: 수읽기 코스 9단계를 유닛 3개 경로로 통합 + 자유 대국 카드(`/games/gomoku/play`). 옛 `/games/gomoku/course`도 같은 화면.
- [x] 홈 상단 "알고리즘 수련" · "오목 수읽기 코스" 배너 삭제.
- [x] 하루 목표(5 · 10 · 20분) 선택 제거(온보딩 · 사이드바). 목표는 기본 30 XP 고정.

## Phase 23 — 파이썬 DSA Cheatsheet · 퀴즈 입력 표시 · SQL 초기화
- [x] `src/games/algo/cheatsheet.ts` 17장(기본기 · 자료구조 · 알고리즘 패턴: 언제 · 쉬운 설명 · 비용 표 · 이럴 때 틀려요 · 입력 있는 실행 예제 + 따라가기) + `/algo/cheatsheet`. 경로에서 레벨 0 위 "시작 전" 유닛(`level -1`), 옛 `/algo/basics/cheatsheet`도 같은 화면.
- [x] 예제 출력 전부 네이티브 python으로 검증(`verify-algo.check.ts`).
- [x] 퀴즈: 코드 문제에 입력 블록 표시(없으면 "입력 없음" 안내), 답한 뒤 ▶ 직접 실행. `input()`/`stdin`을 읽는 코드인데 입력이 없으면 테스트 실패.
- [x] sys.stdin 쉬운 설명: 0-1 첫 예제(readline · readlines · repr), c1-2 정보 카드.
- [x] SQL 문제 화면 ▶ 실행 옆 ↺ 초기화(확인 후 시작 쿼리로, 결과 지움).

## Phase 24 — 레벨 0 재구성(파이썬 심화 → 복잡도 → DSA 도구) · 사고형 퀴즈
- [x] `src/games/algo/pythonAdv.ts` 새 5단원(py-1 컴프리헨션, py-2 이중 for문, py-3 key · lambda · zip · 언패킹, py-4 참조와 복사, py-5 시간 복잡도 · 숨은 반복)을 레벨 0 맨 앞에. 기존 0-1~0-8(DSA 도구)은 그 뒤. 기초 문법(sum/min/max, 사칙연산, 단순 for/if)은 묻지 않음.
- [x] 퀴즈 전부 사고형: py-1~5 각 4문항(함정 추적 · 비용 어림 · 버그 찾기), 0-1~0-8에 1문항씩 추가, 레벨 0 퀴즈의 '정답 코드 줄 배치' 제거.
- [x] 레벨 1~3 개념 레슨(c1-1~c3-4)의 단순 출력 · 문법 질문을 경계 입력 · 입력 형식 · 숨은 O(N) · 안정 정렬 · 오프바이원 판단 문제로 교체. 문제 가이드(1-1, 1-2, 2-1, 2-2, 3-2)도 같은 방식.
- [x] 문제 퀴즈의 복잡도 질문은 최적해 아이디어를 숨기고 단순 풀이만 보여 줌(최적해는 해설에서 공개).
- [x] (다른 스레드 담당) 레벨 4~11 메서드 비용 암기 문제 → 반례 · 불변식 판단(`reasoningQuiz.ts`), 1-1/1-2 해금 검사(`curriculum.test.ts`).
- [x] Cheatsheet도 경로 순서로: 파이썬 심화(py-1~4 레슨에서 예제 · 함정 재사용) → 시간 복잡도(py-5 숨은 비용 예제 · 표 추가) → DSA 기본 도구 → 자료구조 → 알고리즘 패턴 (`PY_CHEAT_PARTS`).

## Phase 25 — 커리큘럼 점검 · 빈 유형 채우기
- [x] 레벨 0에 0-9 문자열 메서드와 파싱, 0-10 모듈 고르기(`toolLessons.ts`) 추가, Cheatsheet에도 같은 두 장.
- [x] 레벨 4~11 개념 퀴즈의 중복 · 암기 질문 43개를 판단 · 반례 · 비용 질문으로 교체.
- [x] 새 유형: 트리(c8-5, p8-3), 트리 DP(c9-5, p9-3), 0-1 BFS(c10-5, p10-2), 로그 파싱(p2-4).
- [x] 유형을 섞는 종합 복습: c3-5, c6-5, c9-6, c11-4.

## Phase 26: SQL을 MySQL 호환 엔진으로 · 색 있는 편집기 · 답안 여러 개 (2026-12-22)
- [x] MariaDB 11.8 WebAssembly 엔진(`public/mariadb`, `scripts/vendor-mariadb.mjs`로 복사). 못 여는 브라우저는 SQLite로 자동 대체.
- [x] COOP/COEP 헤더: 개발 `next.config.ts`, 배포 `public/_headers`. `sw.js` cgg-v13, 엔진은 별도 캐시.
- [x] SQL 문법 색: `tokenize.ts`, `SqlHighlight.tsx`, `SqlEditor.tsx` (문제 · 시험 · Cheatsheet).
- [x] 해설: 81문제 답안을 추천 순서로(`answers.ts`), 쓰인 문법의 역할 · 사용법(`terms.ts`).
- [x] 검증: `scripts/verify-sql.check.ts`가 모든 답안 · 예제를 MariaDB로 실행.
- [x] 배포 (2026-12-22, cgg-v14)

## Phase 27: 레벨 0을 "코테 파이썬 던전"으로 (2026-12-22)
- [x] 언어 기능 순서의 15단원 → 4개 구역 20칸(`camp.ts`): 스테이지 12 · 실전 미션 4 · 보스전 4. 예전 레슨은 선택 심화로 유지.
- [x] 새 문제 유형: 버그 사냥 · 느린 줄 찾기 · 빈칸 채우기 · 짝 맞추기(`QuestionViews.tsx`).
- [x] 게임화: 콤보 · 보스 HP와 치명타 · 등급 · 배지 10개 · 복수전(`/algo/rematch`, `missed` 필드와 동기화 병합).
- [x] 검증: npm test 373, verify:algo 442(정답이 둘인 빈칸, 멀쩡한 버그 문제까지 검사), 브라우저에서 전 스테이지 · 보스 · 미션 통과 확인.

## Phase 28: 한 줄씩 실행 · Cheatsheet 재구성 (2026-12-22)
- [x] Python Tutor 방식 단계 실행(`public/py-tracer.py`, `trace.ts`, `TraceDialog.tsx`): 줄마다 실제 값으로 쓴 설명, 변수 · 객체 화살표, 처음 나오는 개념에 도움말. 퀴즈와 Cheatsheet 예제에서 사용.
- [x] 단독으로 실행되지 않던 퀴즈 코드 3개에 시작값 추가.
- [x] Cheatsheet를 새 레벨 0의 네 구역 순서로 재구성: 단서 → 도구 표, 격자 장, 새 예제, 연습 스테이지 링크.
- [x] 검증: `scripts/trace.check.ts`(추적 출력 = 보통 출력), `trace.test.ts`.

## Phase 29: 사람이 보기 쉬운 실행 그림 · 선택 구역 게임화 (2026-12-22)
- [x] 한 줄씩 실행의 화살표 그림을 격자 · 칸 그림으로 교체. 바뀐 칸 · 인덱스 위치 · 같은 리스트(🔗) 표시, 밀려난 값은 바뀐 것으로 치지 않음.
- [x] 선택 심화 15개 레슨에서 레벨 0과 겹치거나 코테에 잘 안 쓰는 문법을 빼고, 남은 것을 5 · 6구역(스테이지 6 · 미션 2 · 보스 2)으로 새로 작성. 배지 2개 추가.
- [x] 레벨 1을 접힌 목록에서 일반 유닛으로. 겹치는 c1-2 · p1-1 제외, c1-1 · c1-3은 버그 사냥 · 빈칸 · 짝 맞추기로 다시 작성.
- [x] Cheatsheet의 연습 링크를 새 스테이지에 연결.
- [x] 검증: npm test, verify:algo(개념 레슨의 버그 · 빈칸 문제도 검사), 브라우저에서 새 스테이지 · 보스 · 미션 통과.
- [x] 배포 (2026-12-22, cgg-v14)

## Phase 30: 레벨 접기 · 다음 레벨 미리 열기 (2026-12-22)
- [x] 알고리즘 경로의 레벨마다 접기/펼치기. 기본은 끝내지 않은 가장 낮은 레벨만 펼침(`defaultOpenUnits`).
- [x] 앞 레벨의 코테 문제가 하나만 남으면 다음 레벨이 열리고 함께 펼쳐짐. 문제 화면의 잠금 안내와 정답 화면 문구도 맞춤.
- [x] 배포 (2026-12-22, cgg-v14)

## Phase 31: 접기 · 미리 열기를 모든 경로 페이지에 (2026-12-22)
- [x] 공통 규칙 `src/games/path/units.ts`(+ 테스트), 공통 화면 `PathUnitSection` · `useUnitFolds`. 알고리즘 · SQL · 오목이 함께 사용.
- [x] SQL · 오목도 앞 유닛에 하나만 남으면 다음이 열림. 잠금 안내와 결과 화면 문구도 맞춤.
- [x] 앞으로 만들 페이지도 따르도록 CLAUDE.md에 규칙 추가.
- [x] 배포 (2026-12-22, cgg-v14)

## Phase 32: 챕터에 맞는 링크 · 새 레벨 0 · 콘텐츠 보강 (2026-12-23)
- [x] SQL 바깥 문제 링크를 레벨에 맞게 교체(2-4의 JOIN 문제 포함). `practice.ts`에 필요한 레벨을 적고 테스트로 강제.
- [x] SQL 보충 문제 14개(`extra`, 해금 조건에서 제외), 답안 · 문법 설명 추가. 총 55문제.
- [x] 알고리즘 추가 문제 11개(`drills_d.py`), 총 71문제. 추가 문제 화면에도 실전 연습 링크.
- [x] 레벨 0 = DSA 파이썬 문법(레슨 12 · 연습 6), 예전 레벨 0 · 준비 운동 · 심화를 레벨 1로 통합. 겹치는 카드는 레벨 1에서 제거.
- [x] p0-1을 더 쉽게, 연습 · 미션 화면에 비슷한 프로그래머스 문제 링크.
- [x] 한 줄씩 실행: 값과 변수 이름을 함께 표시, 한 줄에 여러 문장 · 동시 대입 · 연쇄 비교 설명 수정, 설명의 식을 실제 값과 비교하는 검사 추가.
- [x] 첫 화면은 Cheatsheet · 레벨 0 · 레벨 1만. 이후 레벨은 차례로 표시. 페이지 제목 "알고리즘".
- [x] 검증: npm test, verify:algo 501, lint, tsc, build 통과. 화면을 눈으로 확인하지는 않음.
- [x] 배포 (2026-12-23, cgg-v15)

## Phase 33: Python Cheatsheet 정리 · Oracle 삭제 · PostgreSQL 선택 (2026-12-23)
- [x] Python Cheatsheet를 지금 커리큘럼 순서로: 단서 → 도구 표, 레벨 0(함수 장 추가), 레벨 1 구역. 모든 개념 레슨 · 연습에 링크.
- [x] 화면 · 답안 · 문서에서 Oracle 내용 삭제. 차이 표는 MySQL · PostgreSQL로.
- [x] PostgreSQL 엔진 PGlite(`public/postgres`, `enginePg.ts`), 전체 문제 · 답안 · 레벨 설명 · Cheatsheet의 PostgreSQL판(`postgres.ts`, `postgresSheet.ts`).
- [x] 모든 SQL 화면에 MySQL / PostgreSQL 전환 버튼, 선택은 저장 · 기기 동기화.
- [x] 검증: npm test 430, verify:algo 711(모든 답안 · 예제를 MariaDB와 PostgreSQL에서 실행해 비교), lint, tsc, build 통과. 헤드리스 Edge로 전환 버튼 · 실행 · 오류 안내 · 초안 분리 · 시험 화면 · 375px 폭 확인.
- [x] 배포 (2026-12-23, cgg-v15)

## Phase 34: Cheatsheet 번호만 · 시간 복잡도 · Playwright CLI (2026-12-23)
- [x] Python Cheatsheet에서 레벨 · 구역 제목을 빼고 1~26장 번호로만 구분.
- [x] 시간 복잡도: 레벨 0에 레슨 2개(c0-13 세는 법, c0-14 N 보고 방법 고르기), 레벨 3의 c3-1은 심화(여러 변수 · 분할 상환 · 메모리)로 다시 작성, Cheatsheet 2장으로 확장.
- [x] 화면 확인 도구를 Playwright CLI로(`.claude/skills/playwright-cli`, CLAUDE.md에 규칙).
- [x] 배포 (2026-12-23, cgg-v15)

## Phase 35: 시간 복잡도 줄이기 · 바깥 문제 풀이 표시 (2026-12-23)
- [x] 시간 복잡도를 bigocheatsheet.com에 있는 것만으로: Cheatsheet 2장은 표 3개(`bigO.ts`, `BigOTables.tsx`), 레벨 0 레슨은 1개(c0-13). 레벨 3의 c3-1은 경로에서 뺌(주소는 유지).
- [x] SQL 레벨 1 · 2의 기존 8문제는 배포판과 문제 · 정답이 같음을 확인(푼 기록 유지). 바깥 문제 ✓ 표시 추가, 레벨 1 · 2만 푼 기존 기록은 그때의 프로그래머스 문제 12개를 표시한 채로 시작(`firstOutsideSolved`).
- [x] 배포 (2026-12-23, cgg-v15)

## Phase 36: 알고리즘-수련 (로드맵 · 4단계 풀이 · 7일 재풀이) (2026-12-25)
- [x] `/algo`를 로드맵 화면으로: 오늘의 재풀이, 12개 카테고리 트리, 심화 · 선택은 접힘. 이전 레벨 경로는 `/algo/path`(기초 레벨)로 옮기고 기록 · 주소 유지.
- [x] `/algo/topic/[id]`, `/algo/train/[id]`: ① 개념 ② 의사코드 ③ 풀기 ④ 정리, 3분할(모바일은 탭). 20분 타이머, 힌트 3단계, 원문 링크 · 배지.
- [x] 데이터 `src/games/algo/data/`(schema · curriculum · problems). 1~3장은 개념 카드 + 대표 문제 3개씩(총 9문제), 4~12장은 무기 카드 · 시각화 · 사이트 안 같은 유형 문제만.
- [x] 입력을 바꿔 보는 시각화: 투 포인터, 슬라이딩 윈도우, 격자 BFS/DFS(`viz/interactive.ts`). 나머지는 기존 애니메이션 또는 VisuAlgo 링크.
- [x] 4줄 노트와 재풀이 큐(`review.ts`), 새 필드 `trainSolved` · `trainWork` · `trainTimer` · `reviewNotes`와 병합 규칙.
- [x] 이름을 '알고리즘-수련'으로 통일(제목 · 메뉴 · 매니페스트).
- [x] 검증: npm test 456, verify:algo 722(대표 문제 정답을 파이썬으로 채점, 작은 입력은 완전 탐색과 비교), lint, tsc, build, build:static 통과. Playwright CLI로 개념 → 오답 → 힌트 → 정답 → 노트 → 7일 뒤 재풀이 흐름과 375px 폭 확인.
- [x] 추천 해설강의: 전체 16개 카테고리에 NeetCode · Michael Sambol · Abdul Bari 영상(`Topic.lectures`). 채널 검색으로 찾은 ID만 넣고 oEmbed로 채널 · 제목 확인.
- [x] 배포 (2026-12-25, `sw.js` cgg-v16): 로드맵, 1~3장, 추천 해설강의.

## Phase 37: 알고리즘-수련 4~12장 채우기 (2026-12-25)
- [x] 개념 카드 9장(`data/lessons.ts`): 핵심 생각, 신호 → 패턴, 비용, 외워 둘 틀, 자주 하는 실수.
- [x] 대표 문제 29개(`problems4to6.ts` · `problems7to9.ts` · `problems10to12.ts`): 스택 3, 이분 탐색 4, 힙 3, 트리 3, 그래프 3, 백트래킹 3, DP 4, 그리디 3, 국내 코테 3. 전체 38문제.
- [x] 검증: 정답 코드를 네이티브 파이썬과 브라우저(Pyodide)에서 채점, 작은 입력은 완전 탐색과 비교, 프로그래머스 · LeetCode 원문 링크 제목 확인(백준은 자동 조회가 막혀 확인 못 함).
- [ ] 4~12장 배포 (`sw.js` cgg-v17로 올리기)
- [ ] 심화 · 선택 4개(연결 리스트, 트라이, 그래프 심화, 비트 연산)의 개념 카드와 대표 문제.

## Phase 38: 기초 레벨을 SW마에스트로 1·2차 대비 경로로 (2026-12-25)
- [x] 뺀 것: 레벨 11, 플로이드–워셜, 0-1 BFS, 레벨 1의 준비 운동과 5 · 6구역(주소 · 기록 유지).
- [x] 순서를 1차 유형 먼저로 바꾸고(neon과 조율) 화면 표시는 "N단계"로 통일.
- [x] 9주 일정 카드, 단계마다 손으로 더 쓰기 · SQL 문제 · 실전 구성(4+1) 모의고사 6세트.
- [x] 긴 구현 문제 4개 추가(물류 창고 로봇, 대회 순위판, 유통기한 창고, 같은 색 블록 터뜨리기). 다른 방식의 풀이와 교차 검증.
- [x] 코드를 쓰는 모든 노드 옆에 프로그래머스 링크(제목을 실제 페이지와 대조).
- [ ] 18기 공고가 나오면 `plan.ts`의 날짜 고치기.
- [ ] 배포 (`sw.js` cgg-v17)

## Phase 39: 문제 풀이를 프로그래머스 방식으로, 설명을 초보자 말로 (2026-12-28)
- [x] 파이썬 문제 223개를 `solution()` 완성 방식으로 다시 씀(문제 · 제한사항 · 입출력 예 설명 · 쉽게 말하면 · 풀이 순서 · 실수 · 정답 코드): `src/games/algo/fn/data/`.
- [x] 기존 stdin 테스트를 함수 인자와 기댓값으로 바꾸는 변환기(`fn/adapter.ts`), 실행기의 `call` 메시지.
- [x] 공통 풀이 화면 `src/components/algo/solve/`를 단계별 문제 · 연습 · 로드맵 · 추가 문제 · 모의고사 · 시험에 적용.
- [x] 틀린 이유 한 문장 도움말, 풀이 순서 한 단계씩 열기, 한 줄 해설 문장 다듬기, 개념 · 막혔어요의 input/print 설명 정리.
- [x] p5-2 숨은 테스트 3번의 중복 이름 제거(문제 조건과 어긋나 있었음).
- [x] 검증: 정답 223개를 네이티브 파이썬(`scripts/verify-fn.check.ts`)과 브라우저 Pyodide에서 모든 테스트로 채점, Playwright CLI로 실행 · 오답 · 시간 초과 · 제출 · 케이스 추가 · 반례 · 시험 · 375px 확인.
- [x] 첫 레슨(c0-0a)의 빈칸 문제에서 `or`도 맞는 출력이 나오던 것 수정.
- [x] 1단계 구역 레슨 · 퀴즈 · Cheatsheet의 input()/print 설명 정리(Phase 41).
- [x] 배포 (2026-12-29, `sw.js` se-fundamentals-v5, Vercel)

## Phase 40: 한 줄씩 해설 · 쉬움 → 보통 → 어려움 배치 (2026-12-29)
- [x] 223문제의 정답 코드에 줄마다 직접 쓴 해설(`fn/data/notes/`). 줄 수가 맞는지 `fn.test.ts`가 확인.
- [x] 해설에 '코드에 나온 말' 풀이와 '입출력 예 1로 따라가기'(값이 바뀌는 모습) 추가. `trace.check.ts`가 223문제 모두 확인.
- [x] 난이도표 `difficulty.ts`, 모든 문제 목록을 쉬움 → 보통 → 어려움 순서로. 로드맵의 장마다 쉬운 문제를 앞에 추가. 힙 장의 보스는 '모두 맵게 섞기'로 바뀜.
- [x] 난이도순 전체 문제 페이지 `/dsa/problems`, `/dsa` 맨 위에 바로 가기. 문제 화면의 잠금 해제.
- [x] 배포 (2026-12-29, `sw.js` se-fundamentals-v5, Vercel)

## Phase 41: 개념 레슨 · 퀴즈 · Cheatsheet를 초보자가 이해할 수 있게 (2026-12-29)
- [x] 개념 레슨과 1단계 구역 앞에 비유 · 손으로 따라가기 · 줄별 설명 코드를 넣음(`src/games/algo/easy/`). 첫 레슨 3개는 처음부터 다시 씀.
- [x] 퀴즈: 문제 뜻부터 설명, 말 풀이, 앞의 설명 다시 보기, 순서 맞추기 해설, 어려운 문제는 '도전'으로 표시하고 하트를 깎지 않음.
- [x] Cheatsheet를 28주제로 새로 씀(`src/games/algo/sheet/`). 암기 탭과 stdin 예제를 없앰. 로드맵 개념 카드도 같은 내용을 씀.
- [x] 검증: 단위 테스트, 레슨 · Cheatsheet 코드의 실제 출력, 한 줄씩 보기, Playwright CLI로 화면과 375px.
- [ ] 경로에서 뺀 옛 레슨 c1-2(입력 받기 4가지)는 stdin 설명 그대로(예전 링크용).
- [x] 배포 (2026-12-29, `sw.js` se-fundamentals-v5, Vercel)

## Phase 42: 네트워크 기본 · 시스템 아키텍처 기본 (2026-12-29)
- [x] `/network`, `/architecture`: 내용은 `src/games/learning/`, 화면은 `src/components/learning/`, 기록은 `src/lib/learningStorage.ts`. 홈의 "준비 중" 카드를 링크로 바꿈.
- [x] 배포 (2026-12-29, `sw.js` se-fundamentals-v5, Vercel)

## Phase 43: 네트워크 · 아키텍처 기록 기기 동기화 (2026-12-29)
- [x] 동기화 스냅샷에 `learning` 추가, `mergeLearning` 규칙과 테스트, 기록이 바뀌면 자동 동기화.
- [x] 배포 (2026-12-29, `sw.js` se-fundamentals-v6, `main` 푸시로 Vercel 자동 배포)

## 나중에: 유료화하기 전에 할 일 (사용자 결정 2026-12-22)
SQL 엔진은 소셜 로그인을 붙인 뒤에도 MariaDB를 계속 쓴다(SQLite로 전환하지 않음). 사용료 · 서버 비용은 없고 GPL-2.0 의무만 지키면 된다.
- [ ] 사이트에 '오픈소스 라이선스' 페이지를 만들고 `public/mariadb/NOTICE.txt`와 `licenses/`, `public/postgres/NOTICE.txt`를 연결.
- [ ] 배포한 바이너리에 해당하는 소스(MariaDB 원본 · 패치 · 빌드 스크립트 · 고친 `worker.mjs`)를 직접 받을 수 있게 제공.
- [ ] 로그인은 리디렉션 방식으로(COOP 헤더 때문에 팝업 로그인은 막힌다).
