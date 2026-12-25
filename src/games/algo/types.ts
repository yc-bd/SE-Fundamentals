/** One example shown in the problem statement. */
export interface Example {
  input: string;
  output: string;
  note?: string;
}

export interface Problem {
  /** "레벨-번호", e.g. "3-1". */
  id: string;
  level: number;
  title: string;
  /** Short tags, e.g. ["누적 합", "빠른 입출력"]. */
  tags: string[];
  /** The idea to understand before solving. */
  concept: { title: string; body: string[]; code?: string };
  statement: string[];
  input: string[];
  output: string[];
  constraints: string[];
  examples: Example[];
  /** Graded hints: direction → key idea → pseudo code. */
  hints: string[];
  solution: { explain: string[]; code: string; complexity: string; pitfalls?: string[] };
  starter: string;
  /** Per-test time limit in the browser (Python on WebAssembly). */
  timeLimitMs: number;
  /** Hidden test inputs (deterministic). */
  tests: () => string[];
  /** Reference solver: expected output for an input. */
  solve: (input: string) => string;
}

export interface Level {
  level: number;
  name: string;
  difficulty: string;
  goal: string;
}

export type Verdict = "AC" | "WA" | "TLE" | "RE" | "PENDING";

export interface TestResult {
  index: number;
  verdict: Verdict;
  timeMs?: number;
  /** Only filled for example tests. */
  input?: string;
  expected?: string;
  actual?: string;
  error?: string;
}
