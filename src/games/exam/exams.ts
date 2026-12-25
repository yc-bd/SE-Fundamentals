/**
 * Timed mock exams ("타임어택 모의고사"). One engine for every track:
 * an exam is a list of items, each either a Python problem (curriculum or
 * mock) or an SQL problem (curriculum or mock), solved against a clock.
 * Pure data + helpers; the screen is components/exam/ExamView.tsx.
 */
import { rng } from "../algo/util";

/** algo = curriculum problem, mock = mock-exam problem, sql / sqlMock likewise. */
export type ExamItem = { kind: "algo" | "mock" | "sql" | "sqlMock"; id: string };

/** How a random exam draws: by curriculum level band, or by type group from a mock-problem bank. */
export type RandomPart =
  | { kind: "algo" | "sql"; levels: [number, number]; count: number }
  | { kind: "mock" | "sqlMock"; group: string; count: number };

export interface ExamDef {
  id: string;
  track: "algo" | "sql";
  title: string;
  desc: string;
  /** Time options in minutes; the first is the default. */
  minutes: number[];
  /** Same shape as the real test: 4 algorithm problems + 1 SQL. */
  real?: true;
  /** Checkpoint: shown in the learning path at the end of this level. */
  after?: number;
  /** Fixed items, or a recipe for drawing random problems. */
  items: ExamItem[] | { random: RandomPart[]; skip?: readonly string[] };
}

const fixed = (kind: ExamItem["kind"], ids: string[]): ExamItem[] => ids.map((id) => ({ kind, id }));
const ALGO_MIN = [120, 90, 150];
const SQL_MIN = [40, 30, 60];
/** SW마에스트로 빈출 유형 6가지, 한 문제씩 (그룹 id는 algo/mockProblems.ts의 MockGroup). */
const ALGO_SLOTS = ["impl", "ds", "search", "opt", "dp", "graph"];
const SQL_SLOTS = ["basic", "join", "sub", "win"];
const mocks = (groups: string[]): RandomPart[] => groups.map((group) => ({ kind: "mock", group, count: 1 }));
/** Bank problems on topics the path left out: 비트마스크, 벨만–포드, 0-1 BFS and level 11. */
const OFF_PATH = ["m2-6", "d8-3", "d8-6", "d10-5", "d11-1", "d11-2", "d11-3", "d11-4"];

export const EXAMS: ExamDef[] = [
  {
    id: "real-check-1",
    track: "algo",
    real: true,
    title: "중간 점검 · 1차형",
    desc: "구현 · 자료구조 · 그리디 · 스택 + SQL JOIN. 작년 1차와 같은 구성으로 지금 위치를 확인해요.",
    minutes: ALGO_MIN,
    after: 6,
    items: [...fixed("mock", ["n1-1", "n1-2", "h1-3", "n1-5"]), ...fixed("sqlMock", ["s1-3"])],
  },
  {
    id: "real-check-2",
    track: "algo",
    real: true,
    title: "중간 점검 · 2차형",
    desc: "시뮬레이션 · 정렬 · BFS · 배낭 DP + SQL 서브쿼리.",
    minutes: ALGO_MIN,
    after: 9,
    items: [...fixed("mock", ["h1-1", "h1-2", "h1-5", "m1-5"]), ...fixed("sqlMock", ["s3-3"])],
  },
  {
    id: "real-1",
    track: "algo",
    real: true,
    title: "실전 모의고사 · 1차형",
    desc: "구현 → 자료구조 → 이분 탐색 → 자료구조 → SQL. 17기 1차 후기와 비슷한 구성이에요.",
    minutes: ALGO_MIN,
    after: 12,
    items: [...fixed("mock", ["m1-1", "q04", "q09", "m2-3"]), ...fixed("sqlMock", ["s6-2"])],
  },
  {
    id: "real-2",
    track: "algo",
    real: true,
    title: "실전 모의고사 · 2차형",
    desc: "구현 → 경우의 수 DP → 트리 → 최소 비용 그래프 → 어려운 SQL. 17기 2차 후기의 유형 순서예요.",
    minutes: ALGO_MIN,
    after: 12,
    items: [...fixed("mock", ["m2-1", "q14", "q18", "m1-6"]), ...fixed("sqlMock", ["s8-4"])],
  },
  {
    id: "real-random-1",
    track: "algo",
    real: true,
    title: "랜덤 실전 · 1차형",
    desc: "구현 1 · 자료구조 2 · 그리디/이분 탐색 1 + SQL 1. 볼 때마다 문제가 바뀌어요.",
    minutes: ALGO_MIN,
    after: 12,
    items: { random: [...mocks(["impl", "ds", "opt", "ds"]), { kind: "sqlMock", group: "join", count: 1 }], skip: OFF_PATH },
  },
  {
    id: "real-random-2",
    track: "algo",
    real: true,
    title: "랜덤 실전 · 2차형",
    desc: "구현 1 · DP 1 · 탐색 1 · 그래프 1 + 어려운 SQL 1. 볼 때마다 문제가 바뀌어요.",
    minutes: ALGO_MIN,
    after: 12,
    items: { random: [...mocks(["impl", "dp", "search", "graph"]), { kind: "sqlMock", group: "win", count: 1 }], skip: OFF_PATH },
  },
  {
    id: "algo-random",
    track: "algo",
    title: "랜덤 6문제",
    desc: "모의고사 문제 은행에서 빈출 유형 6가지(구현 · 자료구조 · 탐색 · 이분 탐색/그리디 · DP · 그래프)를 한 문제씩 매번 새로 뽑아요.",
    minutes: ALGO_MIN,
    items: { random: mocks(ALGO_SLOTS) },
  },
  {
    id: "check-normal",
    track: "algo",
    title: "6문제 세트 · 보통",
    desc: "구현 · 문자열 · 누적 합 · 이분 탐색 · 스택 · 백트래킹. 처음 보는 6문제.",
    minutes: ALGO_MIN,
    items: fixed("mock", ["n1-1", "n1-2", "n1-3", "n1-4", "n1-5", "n1-6"]),
  },
  {
    id: "check-hard",
    track: "algo",
    title: "6문제 세트 · 어려움",
    desc: "시뮬레이션 · 정렬 · 그리디 · 투 포인터 · 다중 시작 BFS · 2차원 DP.",
    minutes: ALGO_MIN,
    items: fixed("mock", ["h1-1", "h1-2", "h1-3", "h1-4", "h1-5", "h1-6"]),
  },
  {
    id: "algo-1",
    track: "algo",
    title: "6문제 세트 · 매우 어려움 1",
    desc: "구현 → 해시 → BFS → 이분 탐색 → 배낭 DP → 상태 다익스트라. 실전과 같은 난이도 흐름.",
    minutes: ALGO_MIN,
    items: fixed("mock", ["m1-1", "m1-2", "m1-3", "m1-4", "m1-5", "m1-6"]),
  },
  {
    id: "algo-2",
    track: "algo",
    title: "6문제 세트 · 매우 어려움 2",
    desc: "시뮬레이션 → 정렬 → 단조 스택 → 투 포인터 → MST → 비트마스크 DP.",
    minutes: ALGO_MIN,
    items: fixed("mock", ["m2-1", "m2-2", "m2-3", "m2-4", "m2-5", "m2-6"]),
  },
  {
    id: "sql-random",
    track: "sql",
    title: "랜덤 모의고사",
    desc: "SQL 모의고사 문제 은행에서 유형 4가지(조건·집계 · JOIN · 서브쿼리 · 윈도 함수)를 한 문제씩 매번 새로 뽑아요.",
    minutes: SQL_MIN,
    items: { random: SQL_SLOTS.map((group) => ({ kind: "sqlMock" as const, group, count: 1 })) },
  },
  {
    id: "sql-1",
    track: "sql",
    title: "SQL 모의고사 1",
    desc: "조건 · 그룹 · 3중 JOIN · LAG. 처음 보는 4문제.",
    minutes: SQL_MIN,
    items: fixed("sqlMock", ["s1-1", "s1-2", "s1-3", "s1-4"]),
  },
  {
    id: "sql-2",
    track: "sql",
    title: "SQL 모의고사 2",
    desc: "IN · HAVING · 안티 조인 · CASE + LAG.",
    minutes: SQL_MIN,
    items: fixed("sqlMock", ["s2-1", "s2-2", "s2-3", "s2-4"]),
  },
  {
    id: "sql-3",
    track: "sql",
    title: "SQL 모의고사 3",
    desc: "WHERE 집계 · JOIN + DATEDIFF · 그룹 평균 비교 · ROW_NUMBER.",
    minutes: SQL_MIN,
    items: fixed("sqlMock", ["s3-1", "s3-2", "s3-3", "s3-4"]),
  },
  {
    id: "sql-4",
    track: "sql",
    title: "SQL 모의고사 4",
    desc: "DATE_FORMAT · 국적별 JOIN · NOT EXISTS · 집계 → 순위 → 1위.",
    minutes: SQL_MIN,
    items: fixed("sqlMock", ["s4-1", "s4-2", "s4-3", "s4-4"]),
  },
];

export const getExam = (id: string) => EXAMS.find((e) => e.id === id);
export const examsOf = (track: ExamDef["track"]) => EXAMS.filter((e) => e.track === track);
/** Exams that sit at the end of `level` in the algorithm path. */
export const checkpointsAfter = (level: number) => EXAMS.filter((e) => e.after === level);

/** Problems a random exam may draw from (passed in to keep this module light). */
export interface ExamPools {
  algo: readonly { id: string; level: number }[];
  sql: readonly { id: string; level: number }[];
  mock: readonly { id: string; group: string }[];
  sqlMock: readonly { id: string; group: string }[];
}

/** The items of one sitting. Random exams draw with `seed` (stored with the run). */
export function drawItems(exam: ExamDef, seed: number, pools: ExamPools): ExamItem[] {
  if (Array.isArray(exam.items)) return exam.items;
  const r = rng(seed);
  const { random, skip = [] } = exam.items;
  const out: ExamItem[] = [];
  const free = (p: { id: string }) => !skip.includes(p.id) && !out.some((it) => it.id === p.id);
  for (const part of random) {
    const pool =
      "levels" in part
        ? pools[part.kind].filter((p) => p.level >= part.levels[0] && p.level <= part.levels[1] && free(p)).map((p) => p.id)
        : pools[part.kind].filter((p) => p.group === part.group && free(p)).map((p) => p.id);
    for (let i = 0; i < part.count && pool.length; i++) {
      const k = r.int(0, pool.length - 1);
      out.push({ kind: part.kind, id: pool[k] });
      pool.splice(k, 1);
    }
  }
  return out;
}

export const itemKey = (it: ExamItem) => `${it.kind}:${it.id}`;

export const isSqlItem = (it: ExamItem) => it.kind === "sql" || it.kind === "sqlMock";

/** XP for a finished sitting: 5 per solved problem, +10 for a perfect score. */
export const examXp = (solved: number, total: number) => solved * 5 + (total > 0 && solved === total ? 10 : 0);

/** Number of problems in one sitting. */
export const examSize = (exam: ExamDef) => (Array.isArray(exam.items) ? exam.items.length : exam.items.random.reduce((a, r) => a + r.count, 0));

/**
 * Pass line ("안전선"), set from public pass reviews of the SW마에스트로 coding test
 * (unofficial; no cutoff is ever published). The real test is 5 problems
 * (SQL 1 + algorithms 4). Reported cutoffs: about 1.5–2 solved (15기 2차) and
 * about 2.5–3 solved (16기 1·2차, 19:1). A 50 % solve rate is "경계" here and
 * anything above the highest estimate (3 / 5 = 60 %) is "안전":
 *   - real shape, 4 algorithms + 1 SQL: 3 = 경계 (the highest estimate itself), 4 or more = 안전
 *   - algorithms, 6 problems: 3 = 경계 (50 %), 4 or more = 안전 (67 %)
 *   - SQL, 4 problems: SQL is the problem everyone is expected to get in the
 *     real test, so the bar is higher: 2 = 경계, 3 or more = 안전
 * All of it only counts inside the time limit.
 */
type ExamShape = Pick<ExamDef, "track" | "real">;
const PASS_LINE: Record<ExamDef["track"] | "real", { safe: number; border: number }> = {
  real: { safe: 4, border: 3 },
  algo: { safe: 4, border: 3 },
  sql: { safe: 3, border: 2 },
};

export type PassVerdict = "safe" | "border" | "short";

export const passLine = (exam: ExamShape) => PASS_LINE[exam.real ? "real" : exam.track];

export function passVerdict(exam: ExamShape, solved: number): PassVerdict {
  const line = passLine(exam);
  return solved >= line.safe ? "safe" : solved >= line.border ? "border" : "short";
}

export const PASS_LABEL: Record<PassVerdict, string> = {
  safe: "안전권",
  border: "경계선",
  short: "아직 부족",
};

/** "1:05:09" / "4:09" */
export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}
