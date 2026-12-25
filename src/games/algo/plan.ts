/**
 * What the path adds to the chapters so that following it is enough for the
 * SW마에스트로 1·2차 tests (4 algorithm problems + 1 SQL in 120 minutes): more
 * code to write by hand, SQL problems, and a 9-week schedule. Pure data.
 */
import { FINAL_LEVEL } from "./levels";

export interface UnitExtras {
  /** Bank problems to write from an empty editor (drill or mock ids). */
  drills: string[];
  /** SQL course level whose problems belong to this unit (explanations stay on /sql). */
  sql: number;
}

export const UNIT_EXTRAS: Readonly<Record<number, UnitExtras>> = {
  2: { drills: ["d2-2", "d2-3", "d2-5", "d2-7"], sql: 1 },
  5: { drills: ["d5-4", "d5-6", "d5-8"], sql: 2 },
  3: { drills: ["d3-2", "d3-3", "d3-7"], sql: 3 },
  7: { drills: ["d7-2", "d7-6", "d7-1", "d5-9"], sql: 4 },
  6: { drills: ["d6-1", "d6-2", "d6-5"], sql: 5 },
  8: { drills: ["d8-2", "d8-5", "d8-7", "d8-8"], sql: 6 },
  9: { drills: ["d9-2", "d9-3", "d9-4"], sql: 7 },
  4: { drills: ["d4-1", "d4-3", "d4-5"], sql: 8 },
  10: { drills: ["d10-1", "d10-2", "d10-3"], sql: 9 },
  [FINAL_LEVEL]: { drills: ["q02", "q03", "q01"], sql: 10 },
};

export interface PlanWeek {
  week: number;
  /** First and last day, as local day keys (gamify.ts `dayKey`). */
  from: string;
  to: string;
  /** Path levels studied this week. */
  levels: number[];
  focus: string;
}

/** Counted back from the 17기 dates (1차 2/28, 2차 3/7). The 18기 dates are not published yet. */
export const PLAN: PlanWeek[] = [
  { week: 1, from: "2026-12-25", to: "2026-12-31", levels: [0, 1], focus: "파이썬 손 풀기. 안 보고 입력부터 출력까지 쓰는 감각 되찾기" },
  { week: 2, from: "2027-01-01", to: "2027-01-07", levels: [2, 5], focus: "1차의 중심인 구현과 자료구조. 손으로 가장 많이 쓰는 주" },
  { week: 3, from: "2027-01-08", to: "2027-01-14", levels: [3, 7], focus: "정렬 · 누적 합 · 그리디 · 힙. 여기까지가 1차 단골 유형" },
  { week: 4, from: "2027-01-15", to: "2027-01-21", levels: [6], focus: "재귀와 백트래킹, 첫 모의고사(1차형)로 위치 확인" },
  { week: 5, from: "2027-01-22", to: "2027-01-28", levels: [8], focus: "BFS · DFS · 트리. 2차의 트리 탐색 대비" },
  { week: 6, from: "2027-01-29", to: "2027-02-04", levels: [9], focus: "경우의 수 DP와 배낭, 두 번째 모의고사" },
  { week: 7, from: "2027-02-05", to: "2027-02-11", levels: [4], focus: "이분 탐색 + 밀린 단계 따라잡기. 작년 지원 마감은 2/11이었어요" },
  { week: 8, from: "2027-02-12", to: "2027-02-18", levels: [10], focus: "최소 비용 그래프(다익스트라 · 위상 정렬 · MST)" },
  { week: 9, from: "2027-02-19", to: "2027-02-27", levels: [FINAL_LEVEL], focus: "2일에 한 번 120분 모의고사, 다음 날은 틀린 문제만 다시 쓰기" },
];

export const weekOf = (level: number) => PLAN.find((w) => w.levels.includes(level))?.week ?? null;

/** The week `day` falls in: null before the plan starts and after it ends. */
export const planWeekOn = (day: string) => PLAN.find((w) => w.from <= day && day <= w.to) ?? null;
