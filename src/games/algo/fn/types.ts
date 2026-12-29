/**
 * Programmers-style version of a Python problem: the learner writes
 * `def solution(...)` and returns the answer.
 *
 * The original stdin tests stay the source of truth; `input` and `returns`
 * tell `adapter.ts` how to turn them into arguments and a return value.
 *
 * `input`: elements separated by `;`, each one line (or a group of lines).
 *   n k          integers on one line          -n     read but not passed
 *   s/s          one word                      s$     the whole line as text
 *   a[n]         integers on one line          a[n]/s words on one line
 *   g{n}  g{n,m} n lines of text               a{n}/i one integer per line
 *   a{n}(*)      n rows of integers            a{n}(iis) rows with typed columns (i = int, s = text)
 *   {n}<a/s b>   n rows, one list per column
 *   x:name       passed as `name`              @t     the rest repeats t times (t separate calls)
 * `returns`: int, str, bool, int[], str[] (one per line), int[][], any[], any[][]; `+1` skips the first line.
 */
export interface FnSpec {
  id: string;
  input: string;
  returns: string;
  /** In the order `solution` takes them. */
  params: { name: string; desc: string }[];
  /** 문제 설명. Backticks mark code. */
  story: string[];
  /** 입출력 예 설명, one per example. */
  examples: string[];
  /** The whole idea in everyday words. */
  easy: string;
  /** The solution, one step at a time. */
  steps: string[];
  mistakes: string[];
  answer: string;
}

/** One call of `solution`. Values are JSON text, so big integers stay exact. */
export interface FnCase {
  args: string[];
  expected: string;
}
