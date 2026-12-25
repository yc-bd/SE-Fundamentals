import type { Level, Problem } from "./types";
import { opensNext } from "../path/units";
import { LEVEL_1_3 } from "./problems/level1-3";
import { LEVEL_4_6 } from "./problems/level4-6";
import { LEVEL_7_9 } from "./problems/level7-9";
import { LEVEL_10_11 } from "./problems/level10-11";
import { GOLD } from "./problems/gold";

export const LEVELS: Level[] = [
  { level: 1, name: "코테 파이썬 던전", difficulty: "준비 운동", goal: "함정, 도구, 탐색, 제약 읽기까지 4개 구역. 자신 있으면 보스부터 잡아도 돼요" },
  { level: 2, name: "문자열과 구현", difficulty: "쉬움", goal: "문자열을 다루고 빈도를 세기" },
  { level: 3, name: "누적 합과 정렬", difficulty: "쉬움", goal: "시간 복잡도를 따지고 미리 계산해 두기" },
  { level: 4, name: "이분 탐색", difficulty: "보통", goal: "정렬된 범위를 반씩 줄이고, 답을 이분 탐색하기" },
  { level: 5, name: "스택과 해시", difficulty: "보통", goal: "알맞은 자료구조로 O(N)에 풀기" },
  { level: 6, name: "완전 탐색과 백트래킹", difficulty: "보통", goal: "경우의 수를 세고 모두 탐색하되 가지치기" },
  { level: 7, name: "그리디와 투 포인터", difficulty: "어려움", goal: "선택 기준을 증명하고, 구간을 효율적으로 훑고, 힙으로 가장 작은 것부터 꺼내기" },
  { level: 8, name: "그래프 탐색", difficulty: "어려움", goal: "BFS로 최단 거리, DFS로 연결 요소, 트리 탐색" },
  { level: 9, name: "다이나믹 프로그래밍", difficulty: "어려움", goal: "상태를 정의하고 점화식 세우기" },
  { level: 10, name: "그래프 심화", difficulty: "매우 어려움", goal: "다익스트라, 위상 정렬, MST" },
  { level: 11, name: "최상급", difficulty: "최상", goal: "펜윅 트리, 비트마스크 DP, DP 최적화" },
];

/** The unit after the last level: long implementation and the 4 + 1 mock exams (path.ts). */
export const FINAL_LEVEL = 12;

/**
 * Levels in the order the path teaches them. The numbers stay what ids and
 * stored records use; what people see is the step (`stepOf`). 1차 topics come
 * first (구현 · 자료구조 · 정렬 · 그리디), then search, graphs and DP. Level 11 is
 * not on the path.
 */
export const LEVEL_ORDER: readonly number[] = [1, 2, 5, 3, 7, 6, 8, 9, 4, 10, FINAL_LEVEL];

/** Taken off the path (플로이드–워셜, level 1 warm-up, level 11). Their pages and records stay. */
const RETIRED_PROBLEMS = new Set(["1-1", "1-2", "10-4", "11-1", "11-2", "11-3"]);

/** Place of a level on the path, or null when it is not on it. */
export function stepOf(level: number): number | null {
  if (level === 0) return 0;
  const i = LEVEL_ORDER.indexOf(level);
  return i < 0 ? null : i + 1;
}

export const stepLabel = (level: number) => (stepOf(level) === null ? "경로 밖" : `${stepOf(level)}단계`);

const order = (p: Problem) => p.level * 100 + Number(p.id.split("-")[1]);

/** All problems in path order (level, then number). Gold-level extras live in problems/gold.ts. */
export const PROBLEMS: Problem[] = [...LEVEL_1_3, ...LEVEL_4_6, ...LEVEL_7_9, ...LEVEL_10_11, ...GOLD].sort((a, b) => order(a) - order(b));

export const getProblem = (id: string) => PROBLEMS.find((p) => p.id === id);

export const problemsOfLevel = (level: number) => PROBLEMS.filter((p) => p.level === level);

/** The problems of the learning path, in the order it asks them. */
export const PATH_PROBLEMS: Problem[] = LEVEL_ORDER.flatMap(problemsOfLevel).filter((p) => !RETIRED_PROBLEMS.has(p.id));

export const isRetired = (id: string) => RETIRED_PROBLEMS.has(id);

/**
 * What the problems alone say about a level. Level 2 also waits for the
 * worlds of level 1: ask `unitOpen` (path.ts) before showing something.
 * A level opens once at most one problem of the level before it on the path is
 * left, so a hard last problem never blocks the way. Levels off the path are open.
 */
export function isLevelUnlocked(level: number, solved: readonly string[]): boolean {
  const i = LEVEL_ORDER.indexOf(level);
  if (i <= 1) return true;
  return opensNext(PATH_PROBLEMS.filter((p) => p.level === LEVEL_ORDER[i - 1]).map((p) => p.id), solved);
}

export function nextProblem(id: string): Problem | undefined {
  const i = PATH_PROBLEMS.findIndex((p) => p.id === id);
  return i >= 0 ? PATH_PROBLEMS[i + 1] : undefined;
}
