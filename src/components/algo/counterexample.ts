"use client";

import { GUIDES } from "@/games/algo/guides";
import type { Problem } from "@/games/algo/types";
import { rng, sameOutput } from "@/games/algo/util";
import { runPython } from "./pyRunner";

export interface Counterexample {
  input: string;
  expected: string;
  actual: string;
  error: string | null;
  timedOut: boolean;
}

export interface SearchResult {
  tried: number;
  found: Counterexample | null;
}

/**
 * Runs the user's code on small random inputs (smallest first) and returns
 * the first input where it disagrees with the reference solution.
 */
export async function findCounterexample(
  problem: Problem,
  code: string,
  onProgress: (tried: number, total: number) => void,
  count = 120,
): Promise<SearchResult> {
  const guide = GUIDES[problem.id];
  if (!guide) return { tried: 0, found: null };
  const r = rng(Date.now() >>> 0);
  const seen = new Set<string>();
  const inputs: string[] = [];
  for (let i = 0; i < count * 3 && inputs.length < count; i++) {
    const input = guide.small(r);
    if (!seen.has(input)) {
      seen.add(input);
      inputs.push(input);
    }
  }
  inputs.sort((a, b) => a.length - b.length);

  // Small inputs should finish fast; a long run here means an infinite loop.
  const limit = Math.min(problem.timeLimitMs, 2000);
  for (let i = 0; i < inputs.length; i++) {
    onProgress(i, inputs.length);
    const input = inputs[i];
    const expected = problem.solve(input);
    const out = await runPython(code, input, limit);
    if (out.timedOut || out.error || !sameOutput(out.stdout, expected)) {
      onProgress(i + 1, inputs.length);
      return { tried: i + 1, found: { input, expected, actual: out.stdout, error: out.error, timedOut: out.timedOut } };
    }
  }
  onProgress(inputs.length, inputs.length);
  return { tried: inputs.length, found: null };
}
