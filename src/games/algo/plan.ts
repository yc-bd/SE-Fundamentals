/**
 * What the path adds to the chapters so that following it is enough for a
 * coding test (4 algorithm problems + 1 SQL in 120 minutes): more code to
 * write by hand, SQL problems, and selectable study schedules (4/6/8/12 weeks).
 * Pure data and date helpers.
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

export type PlanDuration = 4 | 6 | 8 | 12;

export const PLAN_DURATIONS: readonly PlanDuration[] = [4, 6, 8, 12];

export const DEFAULT_PLAN_WEEKS: PlanDuration = 8;

export interface PlanWeek {
  week: number;
  /** Path levels studied this week. */
  levels: number[];
  focus: string;
}

export interface DatedPlanWeek extends PlanWeek {
  /** First and last day, as YYYY-MM-DD calendar keys. */
  from: string;
  to: string;
}

export const PLANS: Readonly<Record<PlanDuration, readonly PlanWeek[]>> = {
  4: [
    { week: 1, levels: [0, 1, 2], focus: "파이썬 문법·던전으로 손 풀고 문자열·구현까지 빠르게 돌파" },
    { week: 2, levels: [5, 3, 7], focus: "스택·해시, 누적 합·정렬, 그리디·힙까지 핵심 자료구조 집중" },
    { week: 3, levels: [6, 8, 9], focus: "백트래킹, BFS·DFS·트리, DP까지 탐색·점화식 집중 공략" },
    { week: 4, levels: [4, 10, FINAL_LEVEL], focus: "이분 탐색·최소 비용 그래프 정리 후 120분 실전 모의고사 반복" },
  ],
  6: [
    { week: 1, levels: [0, 1], focus: "파이썬 손 풀기. 안 보고 입력부터 출력까지 쓰는 감각 되찾기" },
    { week: 2, levels: [2, 5], focus: "구현과 자료구조(스택·해시). 손으로 가장 많이 쓰는 주" },
    { week: 3, levels: [3, 7], focus: "누적 합·정렬, 그리디·투 포인터·힙 집중 훈련" },
    { week: 4, levels: [6, 8], focus: "백트래킹과 그래프·트리 탐색, 중간 모의고사로 점검" },
    { week: 5, levels: [9, 4], focus: "경우의 수·배낭 DP와 이분 탐색 집중 훈련" },
    { week: 6, levels: [10, FINAL_LEVEL], focus: "최소 비용 그래프 마무리 후 120분 실전 모의고사 집중" },
  ],
  8: [
    { week: 1, levels: [0, 1], focus: "파이썬 손 풀기. 안 보고 입력부터 출력까지 쓰는 감각 되찾기" },
    { week: 2, levels: [2, 5], focus: "문자열·구현과 스택·해시. 기본기 탄탄히 다지기" },
    { week: 3, levels: [3, 7], focus: "정렬·누적 합·그리디·힙. 빈출 유형 완성" },
    { week: 4, levels: [6], focus: "재귀와 백트래킹, 첫 실전형 모의고사로 현재 위치 확인" },
    { week: 5, levels: [8], focus: "BFS·DFS·트리 탐색 집중 훈련" },
    { week: 6, levels: [9], focus: "경우의 수 DP와 배낭, 두 번째 실전형 모의고사" },
    { week: 7, levels: [4, 10], focus: "이분 탐색과 최소 비용 그래프(다익스트라·위상 정렬·MST)" },
    { week: 8, levels: [FINAL_LEVEL], focus: "2일에 한 번 120분 모의고사, 다음 날은 틀린 문제만 다시 쓰기" },
  ],
  12: [
    { week: 1, levels: [0], focus: "DSA 파이썬 문법 기초와 시간 복잡도 감각 익히기" },
    { week: 2, levels: [1], focus: "파이썬 던전 4구역과 보스전으로 자주 하는 실수 없애기" },
    { week: 3, levels: [2], focus: "문자열·구현과 SQL 레벨 1 손코딩" },
    { week: 4, levels: [5], focus: "스택·해시로 O(N) 최적화 익히기와 SQL 레벨 2" },
    { week: 5, levels: [3], focus: "누적 합·정렬과 SQL 레벨 3" },
    { week: 6, levels: [7], focus: "그리디·투 포인터·힙과 SQL 레벨 4" },
    { week: 7, levels: [6], focus: "완전 탐색·백트래킹, SQL 레벨 5 및 첫 실전형 모의고사" },
    { week: 8, levels: [8], focus: "BFS·DFS·트리 탐색과 SQL 레벨 6" },
    { week: 9, levels: [9], focus: "다이나믹 프로그래밍, SQL 레벨 7 및 두 번째 모의고사" },
    { week: 10, levels: [4], focus: "이분 탐색·파라메트릭 서치와 SQL 레벨 8" },
    { week: 11, levels: [10], focus: "최단 경로·위상 정렬·MST와 SQL 레벨 9" },
    { week: 12, levels: [FINAL_LEVEL], focus: "긴 구현 문제와 SQL 레벨 10 마무리, 120분 실전 모의고사" },
  ],
};

function addDaysUtc(day: string, offset: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offset));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export const isPlanDuration = (v: unknown): v is PlanDuration => v === 4 || v === 6 || v === 8 || v === 12;

export const planFor = (weeks: PlanDuration): readonly PlanWeek[] => PLANS[weeks];

export function datedPlan(weeks: PlanDuration, startDay: string): DatedPlanWeek[] {
  return PLANS[weeks].map((w) => ({
    ...w,
    from: addDaysUtc(startDay, (w.week - 1) * 7),
    to: addDaysUtc(startDay, w.week * 7 - 1),
  }));
}

export const weekOf = (level: number, weeks: PlanDuration = DEFAULT_PLAN_WEEKS): number | null =>
  PLANS[weeks].find((w) => w.levels.includes(level))?.week ?? null;

export const planWeekOn = (day: string, weeks: PlanDuration, startDay: string): DatedPlanWeek | null =>
  datedPlan(weeks, startDay).find((w) => w.from <= day && day <= w.to) ?? null;
