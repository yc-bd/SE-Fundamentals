"use client";

import { getFn, toCases, verdictOf, type CallOutput, type FnCase } from "@/games/algo/fn";
import { GUIDES } from "@/games/algo/guides";
import type { Problem } from "@/games/algo/types";
import { rng } from "@/games/algo/util";
import { callPython } from "./pyRunner";

export interface Counterexample {
  /** Arguments of the call, as JSON text. */
  args: string[];
  expected: string;
  out: CallOutput;
}

export interface SearchResult {
  tried: number;
  found: Counterexample | null;
}

/**
 * Calls the user's solution() with small random inputs (smallest first) and
 * returns the first one where it disagrees with the reference solution.
 */
export async function findCounterexample(
  problem: Problem,
  code: string,
  onProgress: (tried: number, total: number) => void,
  count = 120,
): Promise<SearchResult> {
  const guide = GUIDES[problem.id];
  if (!guide) return { tried: 0, found: null };
  const spec = getFn(problem.id);
  const r = rng(Date.now() >>> 0);
  const cases = new Map<string, FnCase>();
  for (let i = 0; i < count * 3 && cases.size < count; i++) {
    const input = guide.small(r);
    for (const c of toCases(spec, { input, output: problem.solve(input) })) cases.set(c.args.join(), c);
  }
  const list = [...cases.values()].sort((a, b) => a.args.join().length - b.args.join().length);

  // Small inputs should finish fast; a long run here means an infinite loop.
  const limit = Math.min(problem.timeLimitMs, 2000);
  for (let i = 0; i < list.length; i++) {
    onProgress(i, list.length);
    const out = await callPython(code, list[i].args, limit);
    if (verdictOf(out, list[i].expected) !== "pass") {
      onProgress(i + 1, list.length);
      return { tried: i + 1, found: { ...list[i], out } };
    }
  }
  onProgress(list.length, list.length);
  return { tried: list.length, found: null };
}
