# 작업 인계 문서 (Claude → Codex)

이 문서는 진행 중인 작업을 다른 에이전트가 이어받을 수 있게 정리한 것입니다. 작업 전 `CLAUDE.md`, `AGENTS.md`, `docs/SPEC.md`, `docs/TASKS.md`를 읽으세요.
개발 서버: `npx next dev -p 3123` (이미 떠 있을 수 있음). 검증: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run verify:algo`, `npm run build`.

## 사용자 요청 (2026-12-21)
1. 레벨 0(DSA 파이썬 문법)을 "파이썬 기초는 안다"고 가정하고 DSA에서 실제로 자주 쓰는 내용으로 다시 작성.
2. 레벨 1~11을 하면 SW마에스트로 코딩테스트 2차까지 무난히 통과할 수준인지 점검. 백준·프로그래머스 문제를 참고해 부족한 유형을 보강.
3. 알고리즘 설명은 VisuAlgo(https://visualgo.net/en)처럼 단계별 모션그래픽(애니메이션)으로, 고등학생 이상 누구나 이해할 정도로 쉽게.
4. SQL은 **새로운 게임**으로 따로 만들기 (로비에 추가).
5. (추가 요청) 모바일 반응형 정리 + PWA 지원(manifest, 아이콘, 서비스 워커, 오프라인 캐시). 화면을 줄이면 레이아웃이 맞지 않는 문제 해결.
6. 토큰이 만료되면 Codex 세션을 열어 이 작업을 넘기기 → 이 문서가 그 인계용.

## 조사 결과 (SW마에스트로 2차 코테, 기수별 후기)
- 16기: 알고리즘 4 + SQL 1, 2시간. 1~2번은 구현 위주, 3~4번은 백준 골드 경험 필요. 컷 ≈ 3솔.
- 15기: 5문제(그리디 S5, DP G3~2, 분할정복 S1~G5, 완전탐색+그리디 G1~P5, SQL 프로그래머스 Lv3). 컷 추정 2~2.5솔.
- 13기: 알고리즘 3(조합 완전탐색 S1, BFS/유니온파인드 G4, DP) + SQL(JOIN, BETWEEN, DATEDIFF) + WEB 1.
- 결론: 기존 24문제는 대부분 실버 수준. 부족한 유형 = 구현·시뮬레이션, 2차원 누적 합, 단조 스택, 분할 정복, 우선순위 큐 그리디, 다중 시작 BFS, 상태 BFS(벽 부수기), LCS, 격자 DP(메모이제이션), 플로이드–워셜, 그리고 SQL.

## 계획과 진행 상태
- [x] A. 레벨 0 재작성 (완료: 8단원·퀴즈·Cheatsheet 갱신, verify 34/34 통과) (`src/games/algo/syntax.ts`의 SYNTAX_LESSONS, `syntaxQuiz.ts`, Cheatsheet 보강). 단원: 0-1 빠른 입출력 패턴, 0-2 격자와 2차원 리스트, 0-3 정렬 기준 만들기, 0-4 해시로 O(1) 찾기, 0-5 deque와 heapq 활용, 0-6 재귀와 DFS 도구, 0-7 수 계산과 비트마스크, 0-8 itertools로 완전 탐색. 예제 출력은 `npm run verify:algo`가 네이티브 파이썬으로 검증.
- [x] B. (완료: viz 34개, 개념 탭·퀴즈 첫 카드에 표시, viz.test.ts) 애니메이션 엔진 `src/games/algo/viz/` (프레임 = 설명 + 의사코드 줄 + 뷰들[array/grid/graph/table/bars] + 변수) + `src/components/algo/Visualizer.tsx`(재생/일시정지/한 단계/속도/슬라이더, 의사코드 강조). 문제별 애니메이션 매핑 `VIZ_FOR`. 개념 탭과 퀴즈 첫 카드에 표시.
- [x] C. (완료: problems/gold.ts + goldMeta.ts, verify 44/44) 새 문제 10개 (기존 id를 바꾸지 않도록 레벨 안에 번호 추가): 2-3 로봇 시뮬레이션(백준 14503·3190 유형), 3-3 2차원 구간 합(11660), 5-3 오큰수(17298), 6-3 쿼드트리(1992), 7-3 강의실 배정(11000), 8-3 토마토(7576), 8-4 벽 부수고 이동하기(2206), 9-3 LCS(9251), 9-4 욕심쟁이 판다(1937), 10-4 플로이드(11404). 문제마다 Problem + GUIDES + OPTIMAL + ANATOMY 필요(테스트가 키 일치 검사).
- [x] D. (완료: practice.ts, 문제 탭 하단 표시, 프로그래머스 id 20개 확인) 문제별 "실전 연습" 링크(백준/프로그래머스) `src/games/algo/practice.ts`, 문제 화면에 표시.
- [x] E. (완료: 7레벨 22문제, verify-sql 22/22, 브라우저에서 22개 정답 실행 확인) SQL 게임 (`/sql`, `src/games/sql/`, 브라우저 SQLite — sql.js 또는 Pyodide sqlite3, 외부 API 없음). 로비 GAMES 목록에 추가.
- [x] G. (완료: 10개 화면 360px 가로 넘침 0, build에 /manifest.webmanifest) 모바일 반응형 점검(375px 기준: 로비, 학습 경로, 문제 화면 2단 → 1단, 퀴즈, 오목 보드) + PWA(app/manifest.ts, 아이콘, public/sw.js 등록).
- [x] F. (완료: npm test 240, verify:algo 66, lint·tsc·build 통과) 테스트·문서(SPEC/TASKS) 갱신, 브라우저 확인.

## 사용자 요청 2 (2026-12-21) — 완료
"알고리즘 수련이 너무 압축됨 → 듀오링고처럼 챕터별로 이어서, 파이썬 기초 아는 성인 누구나. 중간중간 코테 문제. 오목 수읽기 예제 업그레이드 + 2수·3수 앞 보기. SQL 챕터 끝 코테 문제 + 레벨 8 이상."
- [x] A. 알고리즘 챕터: `src/games/algo/chapters.ts`(생성 파일: 개념 레슨 39, 연습 23), `public/practice/*.json`, `path.ts` learn/practice 노드, `PracticeView.tsx`. 생성기는 세션 임시 폴더에 있었으므로 내용 수정은 chapters.ts를 직접 고치고 `npm run verify:algo`로 확인.
- [x] B. 수읽기 코스 9단계: `course.ts`, `coursePuzzles.ts`(정답 트리), `solver.ts`, `ExamplePuzzle.tsx`(수순 퍼즐), `storage.ts` `migrateCourse`. 퍼즐을 고치면 `course.test.ts`가 솔버로 정답 집합을 다시 확인한다.
- [x] C/D. SQL 10레벨 41문제(Phase 32에서 보충 14개 추가, `levels.ts`의 `exam: true` = 챕터 마무리 코테), `viz.ts` 레벨 8~10 애니메이션.
- [x] 검증: npm test 303, verify:algo 147, lint·tsc·build 통과, 브라우저(시크릿 탭)에서 퍼즐 수순·연습 문제 채점·SQL 19문제 실행 확인.

## 사용자 요청 3 (2026-12-21) — 완료
"장기, 포커도 준비 중에 넣기. 알고리즘·SQL 챕터 끝에 실전 모의고사(DSA 6문제, SQL 4문제 타임어택). SW마에스트로 코테 합격 안전 기준을 웹에서 찾아 기준점 잡기."
- [x] 로비(`src/app/page.tsx`): 장기 · 포커 준비 중.
- [x] 모의고사: `src/games/exam/exams.ts`(정의 · 추첨 · XP · 합격선 `PASS_LINE`), `src/components/exam/{ExamView,ExamCards,examItems}.tsx|ts`, 라우트 `/algo/exam/[id]`, `/sql/exam/[id]`, 저장 `algoStorage`의 `examRuns/examBest/examCount`.
- [x] 문제: `src/games/algo/mockProblems.ts` + `public/practice/m*.json`(생성기는 세션 임시 폴더에 있었음 → 수정은 파일을 직접 고치고 `npm run verify:algo`), `src/games/sql/mockProblems.ts`.
- [x] 합격선 근거: 15기 2차 컷 약 1.5~2솔, 16기 1·2차 컷 약 2.5~3솔(5문제 중). 50% = 경계, 60% 초과 = 안전 → 알고리즘 4/6, SQL 3/4.
- [x] 다른 에이전트의 `/rehearsal`(2차 대비 혼합 보스전) 링크는 PathView · SqlPathView 하단에 그대로 둠.

## 사용자 요청 4 (2026-12-21) — 완료
"알고리즘: 보통 끝 테스트 1개, 어려움 끝 1개, 매우 어려움 끝 2개. 실전 모의고사는 SW마에스트로 빈출 문제를 많이 만들어 랜덤으로. 알고리즘·SQL 즐겨찾기."
- [x] `exams.ts`: `after`(경로 체크포인트), 랜덤 = 유형 그룹별 추첨(`RandomPart`), `checkpointsAfter`, `examSize`. `path.ts`에 `exam` 노드(완료 = `examBest` 있음).
- [x] `mockProblems.ts` 42문제(`group`, `band`). 생성기는 세션 임시 폴더(mock.py + mock_more.py)라 사라질 수 있음 → 문제를 고치면 파일과 `public/practice/<id>.json`을 직접 고치고 `npm run verify:algo`.
- [x] SQL `mockProblems.ts` 16문제 + `SQL_MOCK_GROUP`. verify-sql 57 통과.
- [x] 즐겨찾기: `algoStorage.favorites`, `toggleFavorite`, `setFavoriteNote`, `components/favorites/*`.
- [x] 검증: npm test 311, verify:algo 205, 브라우저 Pyodide로 새 30문제 정답 전부 통과(최장 0.6초).

## 사용자 요청 5 (2026-12-21) — 완료
"모의고사 문제도 즐겨찾기 되게 복습 페이지, 이름은 그냥 랜덤 모의고사로 (알고리즘 · SQL 둘 다)."
- [x] `src/components/exam/{MockBankView,MockProblemView}.tsx`, 라우트 `/algo/mock(/[id])`, `/sql/mock(/[id])`. `PracticeView`의 작업 공간을 `PracticeWorkspace`로 export해 재사용, `SqlProblemView`에 `mock` 옵션.
- [x] `algoStorage.mockSolved` + `recordMockSolve` (시험 제출 정답도 기록).

## 사용자 요청 6 (2026-12-21) — 완료
"SW마에스트로 대비에 충분하도록 로드맵에 맞는 여러 난이도 문제 추가 → Cloudflare 임시 배포. D1 · Google 로그인 · 관리자 기능은 만들기 전에 방법을 설명."
- [x] 알고리즘 추가 문제 60개(Phase 32에서 71개): 내용을 고치려면 `scripts/problems/drills_*.py`를 고치고 `python scripts/problems/build.py [id...]` 후 `npm run verify:algo`.
- [x] SQL 모의고사 24개: `src/games/sql/mockMore.ts`.
- [x] 배포: `npm run deploy` (정적 내보내기 + `npx wrangler@4 deploy`). 주소 https://classic-game-gym.limyecham.workers.dev
- [x] 동기화: 계정 없는 동기화 코드 방식으로 구현 (요청 7).
- [ ] Google 로그인/관리자: 나중에.

## 사용자 요청 7 (2026-12-21) — 완료
"모바일과 데스크톱 이력을 같게, 로그인 없이 → 동기화 코드 방식."
- 구조는 SPEC 8-5. 로그인을 붙일 때는 users 표에 sync id를 연결하면 기록이 그대로 넘어간다.

## 사용자 요청 8 (2026-12-21) — 완료
- SQL Cheatsheet를 레벨 1 위에(작성 · 실행 순서, 문법, 팁, MySQL 함수(IFNULL 등) 빠짐없이, 장별 목차). → `/sql/cheatsheet` (Phase 21)
- 옆의 프로그래머스 문제도 별(즐겨찾기)로. → 실전 링크 옆 ☆

## 사용자 요청 9 (2026-12-21) — 완료
- SQL · 오목 페이지에 알고리즘식 게임화 UI, 홈 상단 배너 2개 삭제, 수읽기 코스를 오목 페이지에 통합, 하루 목표(분) 선택 삭제, 배포. (Phase 22)

## 사용자 요청 10 (2026-12-21) — 완료
- SQL 실행 옆 초기화, 알고리즘 퀴즈에서 입력 없이 출력 묻는 문제 · sys.stdin 설명 부족 해소, vizlearn · hello-algo식 구성을 참고한 파이썬 DSA Cheatsheet를 레벨 0 위에. (Phase 23)

## 사용자 요청 11 (2026-12-21) — 완료(로컬, 배포 전)
- 기본 문법은 안다고 가정: 레벨 0을 파이썬 심화(py-1~5) → 복잡도 → DSA 도구(0-1~0-8) 순서로, 퀴즈는 전부 사고형. (Phase 24) 레벨 4~11 문제 퀴즈는 다른 스레드(e67af4da…)가 `reasoningQuiz.ts`로 맡음.

## 사용자 요청 12 (2026-12-22)
- 커리큘럼 점검 · 수정 후 배포(Phase 25). 개념 레슨 46개, 연습 27개, 레벨 0 15단원.

## 규칙 메모
- 문제 id를 바꾸면 사용자 진행이 깨짐 → 새 문제는 기존 레벨에 `-3`, `-4`로 추가.
- 출력 예시·정답 코드는 반드시 네이티브 파이썬으로 검증(`scripts/verify-algo.check.ts`).
- 한국어 조사: 좌표 바로 뒤에 은/는/이/가/로/를 붙이지 말 것. 숫자에는 `tabular-nums`.
- SW마에스트로 로고/브랜딩 금지, "SW마에스트로 코딩테스트 대비"라고만 표기.

## 사용자 요청 13 (2026-12-22) — 완료(로컬, 배포 전)
"SQL에 MySQL 실행 환경, SQL 문법 색, 2-4처럼 답을 여러 개 추천 순으로, REGEXP처럼 설명 없는 개념은 해설에서 역할 · 사용법." → Phase 26. 문제를 추가하면 `answers.ts`에도 항목을 넣을 것(테스트가 확인).

## 사용자 요청 14 (2026-12-23) — 완료(로컬, 배포 전)
"Python Cheatsheet를 지금 커리큘럼에 맞게, SQL의 Oracle 내용 삭제, PostgreSQL 환경을 무료로 적용하고 페이지마다 MySQL / PostgreSQL 선택." → Phase 33. SQL 문제를 추가하면 MySQL로 쓰고 `npx vitest run --config scripts/vitest.check.config.ts scripts/verify-sql.check.ts`로 두 데이터베이스를 확인할 것.
