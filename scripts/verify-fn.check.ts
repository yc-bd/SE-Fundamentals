/**
 * Runs the `solution()` answer of every Python problem (src/games/algo/fn) on
 * all examples and hidden tests with the local `python`, through the same
 * harness as the browser. Part of `npm run verify:algo`.
 */
import { execFile, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { describe, it } from "vitest";
import { ALL_PRACTICES } from "../src/games/algo/chapters";
import { TRAIN_PROBLEMS } from "../src/games/algo/data/curriculum";
import { DRILL_PROBLEMS } from "../src/games/algo/drillProblems";
import { getFn, starterOf, toCases } from "../src/games/algo/fn";
import { PROBLEMS } from "../src/games/algo/levels";
import { MOCK_PROBLEMS } from "../src/games/algo/mockProblems";

const run = promisify(execFile);
const hasPython = spawnSync("python", ["--version"]).status === 0;
const dir = mkdtempSync(join(tmpdir(), "fn-"));
const harness = /const HARNESS = `([\s\S]+?)`;/.exec(readFileSync("public/py-runner.mjs", "utf8"))![1];
const runner = join(dir, "runner.py");
writeFileSync(
  runner,
  `${harness}
job = json.load(open(sys.argv[1], encoding="utf8"))
report = {"bad": [], "slowest": 0, "starter": 0}
for i, c in enumerate(job["cases"]):
    value, problem, stdout, err, ms = __cgg_call(job["answer"], c["args"])
    report["slowest"] = max(report["slowest"], ms)
    if value != c["expected"] or stdout:
        report["bad"].append([i, (err or problem or value or "")[-300:], c["expected"][:200], c["args"][:200]])
    if i < 20 and __cgg_call(job["starter"], c["args"])[0] == c["expected"]:
        report["starter"] += 1
print(json.dumps(report))
`,
);

const fromFile = (id: string) => (JSON.parse(readFileSync(join("public", "practice", `${id}.json`), "utf8")) as { tests: { input: string; output: string }[] }).tests;
const solved = (p: { examples: { input: string; output: string }[]; tests: () => string[]; solve: (i: string) => string }) => [
  ...p.examples,
  ...p.tests().map((input) => ({ input, output: p.solve(input) })),
];
const all = [
  ...[...PROBLEMS, ...TRAIN_PROBLEMS].map((p) => ({ id: p.id, title: p.title, limit: p.timeLimitMs, tests: () => solved(p) })),
  ...ALL_PRACTICES.map((p) => ({ id: p.id, title: p.title, limit: 4000, tests: () => [...p.examples, ...fromFile(p.id)] })),
  ...[...MOCK_PROBLEMS, ...DRILL_PROBLEMS].map((p) => ({ id: p.id, title: p.title, limit: p.timeLimitMs, tests: () => [...p.examples, ...fromFile(p.id)] })),
];

describe.skipIf(!hasPython).concurrent("solution() answers", () => {
  for (const p of all) {
    it(`${p.id} ${p.title}`, { timeout: 120_000 }, async ({ expect }) => {
      const spec = getFn(p.id);
      const cases = p.tests().flatMap((t) => toCases(spec, t)).map((c) => ({ args: `[${c.args.join(", ")}]`, expected: c.expected }));
      const job = join(dir, `${p.id}.json`);
      writeFileSync(job, JSON.stringify({ answer: spec.answer, starter: starterOf(spec), cases }));
      const res = await run("python", ["-I", "-X", "utf8", runner, job], { encoding: "utf8", maxBuffer: 64 << 20 });
      expect(res.stderr).toBe("");
      const report = JSON.parse(res.stdout) as { bad: unknown[]; slowest: number; starter: number };
      expect(report.bad.slice(0, 3)).toEqual([]);
      expect(report.starter, "the starter must not pass").toBeLessThan(Math.min(20, cases.length));
      // Pyodide is ~3-5x slower than native CPython; keep a wide margin.
      expect(report.slowest, "slowest native call").toBeLessThan(p.limit / 4);
    });
  }
});
