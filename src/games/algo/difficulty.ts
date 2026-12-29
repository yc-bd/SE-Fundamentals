/**
 * How hard each Python problem is for a beginner, in one table for every screen.
 *   쉬움   one tool just learned, used as it is
 *   보통   one more idea on top, or two tools together
 *   어려움 several steps, a state to design, or a new algorithm
 * Lists of problems always go 쉬움 → 보통 → 어려움 (`byDifficulty`).
 * No imports from the problem data, so curriculum.ts and path.ts can use it.
 */
export type Difficulty = "쉬움" | "보통" | "어려움";
export const DIFFICULTIES: readonly Difficulty[] = ["쉬움", "보통", "어려움"];

/** Inside one difficulty the ids are in teaching order, one row per topic: /dsa/problems lists them like this. */
const TABLE: Record<Difficulty, string> = {
  쉬움: `
    p1-1 1-1 d1-1 d1-2 1-2 d1-3 s0-0 p1-2 p2-1 s0-1 s0-2 2-1
    p0-1 p2-3 d2-2 d2-6
    2-2 s0-3 p2-2 unfinished-runner d2-1 m1-2
    p4-1 p5-2 two-sum d5-3 d5-7
    p3-2 s0-4 3-2 d3-4 d3-2
    p5-1 5-1 valid-parentheses s0-5 p5-3
    best-time-stock d7-3 p7-1 valid-palindrome d7-2
    p3-1 3-1 d3-1 d7-8
    s0-6 p6-1 p6-2 d6-3
    binary-search 4-1 d4-1 p7-3 kth-largest-stream
    p9-1 9-1 p8-1 p8-2`,
  보통: `
    2-3 m2-1 d2-3 spiral-matrix p2-4 m1-1 n1-1 d2-4 q01 q02 q03 snake
    5-2 d5-5 n1-3 longest-consecutive d2-5 n1-2 p0-5 p0-2 best-album d5-8
    m2-2 h1-2 3-3 d3-3 d3-5 d3-6 p0-4 p0-6
    feature-release d5-4 daily-temperatures 5-3 m2-3 d5-1 q04
    two-sum-sorted most-water p7-2 7-2 m2-4 longest-unique d7-4 h1-4
    max-subarray jump-game rescue-boats 7-1 q10 d7-5 d7-7 more-spicy 7-3 d7-6 h1-3
    p4-2 n1-4 4-2 koko-bananas d4-2 d4-3 m1-4 q09 d4-4
    6-1 subsets combination-sum n1-6 d6-4 d6-7 dungeon-fatigue p0-3 d6-6 d6-1 d6-2 d6-5
    number-of-islands q06 8-2 d8-1 maze-shortest 8-1 m1-3 d8-4 d8-2 rotting-oranges 8-3 d10-1 d8-5 p8-3
    house-robber d9-2 d9-1 p9-2 school-road q14 coin-change q15 d9-3 9-2 m1-5 lcs 9-3 d9-4 d9-7
    p10-1 d10-6 d10-4 10-2 d10-3 p11-1`,
  어려움: `
    6-3 d2-7 h1-1 d3-7
    d5-6 n1-5 d5-2 d7-9 d7-1 q05 d5-9
    d4-5 stepping-stones d4-7 d4-6 q11
    6-2 q07
    8-4 h1-5 q08 d8-3 p10-2 d8-7 d8-8 d8-6
    h1-6 d9-8 d9-6 d9-5 9-4 p9-3 q13 q12 11-3
    10-3 m2-5 10-1 d10-2 m1-6 q17 q16 q18 10-4 d10-5
    11-1 d11-1 d11-4 11-2 m2-6 d11-2 d11-3`,
};

const BY_ID = new Map(DIFFICULTIES.flatMap((d) => TABLE[d].trim().split(/\s+/).map((id) => [id, d] as const)));
export const RATED_IDS = [...BY_ID.keys()];

export function difficultyOf(id: string): Difficulty {
  const d = BY_ID.get(id);
  if (!d) throw new Error(`no difficulty for ${id}`);
  return d;
}

export const rankOf = (id: string) => DIFFICULTIES.indexOf(difficultyOf(id));

/** 쉬움 → 보통 → 어려움. Problems of the same difficulty keep their order. */
export const byDifficulty = <T extends { id: string }>(items: readonly T[]): T[] => [...items].sort((a, b) => rankOf(a.id) - rankOf(b.id));
