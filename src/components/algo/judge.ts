"use client";

import type { Problem, TestResult, Verdict } from "@/games/algo/types";
import { sameOutput } from "@/games/algo/util";
import { runPython } from "./pyRunner";

export type JudgeMode = "examples" | "submit";

export interface JudgeReport {
  mode: JudgeMode;
  verdict: Verdict;
  results: TestResult[];
  /** Total number of tests in this run. */
  total: number;
}

/**
 * Runs the code on the examples (all of them, with details) or on examples +
 * hidden tests (stops at the first failure; hidden inputs are never shown).
 */
export async function judge(
  problem: Pick<Problem, "examples" | "tests" | "solve" | "timeLimitMs">,
  code: string,
  mode: JudgeMode,
  onProgress: (done: number, total: number, results: TestResult[]) => void,
): Promise<JudgeReport> {
  const examples = problem.examples.map((e) => ({ input: e.input, expected: e.output, shown: true }));
  const hidden = mode === "submit" ? problem.tests().map((input) => ({ input, expected: problem.solve(input), shown: false })) : [];
  const cases = [...examples, ...hidden];
  const results: TestResult[] = [];
  onProgress(0, cases.length, results);

  for (let i = 0; i < cases.length; i++) {
    const c = cases[i];
    const out = await runPython(code, c.input, problem.timeLimitMs);
    const verdict: Verdict = out.timedOut ? "TLE" : out.error ? "RE" : sameOutput(out.stdout, c.expected) ? "AC" : "WA";
    const result: TestResult = { index: i, verdict, timeMs: out.timeMs };
    if (c.shown) {
      result.input = c.input;
      result.expected = c.expected;
      result.actual = out.stdout;
    }
    if (out.error) result.error = out.error;
    results.push(result);
    onProgress(i + 1, cases.length, [...results]);
    if (verdict !== "AC" && mode === "submit") break;
  }

  const failed = results.find((r) => r.verdict !== "AC");
  return { mode, verdict: failed ? failed.verdict : "AC", results, total: cases.length };
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  AC: "맞았습니다",
  WA: "틀렸습니다",
  TLE: "시간 초과",
  RE: "런타임 에러",
  PENDING: "채점 중",
};

export const VERDICT_TIP: Record<Exclude<Verdict, "AC" | "PENDING">, string> = {
  WA: "출력 형식(줄바꿈, 공백)과 경계값(최솟값·최댓값, 0, 같은 값)을 먼저 확인해 보세요.",
  TLE: "제약 조건의 최댓값을 넣어 연산 횟수를 계산해 보세요. 입력이 많다면 sys.stdin.readline을 쓰세요.",
  RE: "에러 메시지의 줄 번호를 보세요. 인덱스 범위, 0으로 나누기, 빈 입력, 재귀 깊이를 확인하세요.",
};
