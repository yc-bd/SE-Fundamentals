/**
 * Runs public/py-tracer.py natively over every piece of code that has a
 * "한 줄씩 실행" button and checks that tracing does not change the program:
 * same output as a plain run, and every step has a readable explanation.
 * Part of `npm run verify:algo`.
 */
import { execFile, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";
import { CAMP_BOSSES, CAMP_STAGES } from "../src/games/algo/camp";
import { ALL_LESSONS } from "../src/games/algo/chapters";
import { SHEET_TOPICS } from "../src/games/algo/sheet";
import { ALL_PRACTICES } from "../src/games/algo/chapters";
import { TRAIN_PROBLEMS } from "../src/games/algo/data/curriculum";
import { DRILL_PROBLEMS } from "../src/games/algo/drillProblems";
import { demoOf, getFn, toCases, toPython } from "../src/games/algo/fn";
import { MOCK_PROBLEMS } from "../src/games/algo/mockProblems";
import { PROBLEMS } from "../src/games/algo/levels";
import { buildQuiz, filledCode, fixedCode, type Step } from "../src/games/algo/quiz";
import { SYNTAX_QUIZ } from "../src/games/algo/syntaxQuiz";
import { buildTrace, type RawTrace } from "../src/games/algo/trace";

const hasPython = spawnSync("python", ["--version"]).status === 0;
const dir = mkdtempSync(join(tmpdir(), "trace-"));

interface Job {
  at: string;
  code: string;
  input: string;
}
type Result = { at: string; plain: string; error: string | null; trace: RawTrace; wrong: string[] };

const DRIVER = `
import contextlib, io, json, sys
exec(compile(open(sys.argv[1], encoding="utf-8").read(), "py-tracer.py", "exec"))
def plain(code, data):
    out, old = io.StringIO(), sys.stdin
    sys.stdin = io.TextIOWrapper(io.BytesIO(data.encode()), encoding="utf-8")
    err, limit = None, sys.getrecursionlimit()
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, "solution.py", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except BaseException as e:
        err = type(e).__name__
    finally:
        sys.stdin = old
        sys.setrecursionlimit(limit)
    return out.getvalue(), err
def value(text):
    return eval(text, {n: __import__(m).__dict__[n] for m, ns in (("collections", ("Counter", "deque", "defaultdict")), ("bisect", ("bisect_left", "bisect_right"))) for n in ns})
def wrong(steps):
    """Explanations whose numbers do not add up: "5 + 3" shown for a variable that became 7."""
    bad = []
    for s in steps:
        f = s["fact"]
        shown = []
        if f["op"] == "assign" and len(f.get("targets", [])) == 1 and f.get("sub"):
            shown.append((f["sub"], f["targets"][0]["val"]))
        elif f["op"] == "assign" and f.get("pack") and f.get("sub") and not any(t["src"].startswith("*") for t in f["targets"]):
            shown.append((f["sub"], "(" + ",".join(str(t["val"]) for t in f["targets"]) + ",)"))
        elif f["op"] == "aug" and f.get("rhs") and f.get("old") and not f.get("box"):
            shown.append((f"({f['old']}) {f['sym']} ({f['rhs']})", f["val"]))
        elif f["op"] in ("if", "while"):
            shown += [(p["sub"], str(p["truth"])) for p in f.get("parts", []) if p.get("sub") and "truth" in p]
            if f.get("sub"):
                shown.append((f["sub"], str(f["truth"])))
        for expr, got in shown:
            try:
                a, b = value(expr), value(got)
            except Exception:
                continue  # names of functions or long values cut with …
            if f["op"] in ("if", "while"):
                a = bool(a)
            elif f.get("pack"):
                a = tuple(a)
            elif type(a).__name__ == "deque":
                a = list(a)
            if a != b:
                bad.append(f"line {s['line']}: {expr} is not {got}")
    return bad
res = []
for j in json.load(open(sys.argv[2], encoding="utf-8")):
    out, err = plain(j["code"], j["input"])
    trace = json.loads(__cgg_trace(j["code"], j["input"]))
    res.append({"at": j["at"], "plain": out, "error": err, "trace": trace, "wrong": wrong(trace["steps"])})
json.dump(res, open(sys.argv[3], "w", encoding="utf-8"))
`;

/** `5 is None` in a shown explanation is evaluated by the driver: Python warns about it, harmlessly. */
const PY = ["-X", "utf8", "-W", "ignore::SyntaxWarning"];

async function runAll(name: string, jobs: Job[]): Promise<Result[]> {
  const f = (x: string) => join(dir, `${name}-${x}`);
  writeFileSync(f("driver.py"), DRIVER);
  writeFileSync(f("jobs.json"), JSON.stringify(jobs));
  const res = await promisify(execFile)("python", [...PY, f("driver.py"), resolve("public/py-tracer.py"), f("jobs.json"), f("out.json")], { encoding: "utf8" });
  expect(res.stderr).toBe("");
  return JSON.parse(readFileSync(f("out.json"), "utf8")) as Result[];
}

/** The same, shared between four Python processes. */
async function runSplit(name: string, jobs: Job[]): Promise<Result[]> {
  const parts = await Promise.all([0, 1, 2, 3].map((k) => runAll(`${name}${k}`, jobs.filter((_, i) => i % 4 === k))));
  return jobs.map((_, i) => parts[i % 4][Math.floor(i / 4)]);
}

/** Code behind the buttons on the quiz screens. */
function quizJobs(id: string, steps: Step[]): Job[] {
  return steps.flatMap((s, i): Job[] => {
    const at = `${id} step ${i}`;
    if (s.kind === "info" && s.code && s.output !== undefined) return [{ at, code: s.code, input: s.input ?? "" }];
    if (s.kind === "choice" && s.code) return [{ at, code: s.code, input: s.input ?? "" }];
    if (s.kind === "bug") return [{ at: `${at} fixed`, code: fixedCode(s), input: s.input ?? "" }, { at: `${at} original`, code: s.code, input: s.input ?? "" }];
    if (s.kind === "fill") return [{ at, code: filledCode(s, s.answer), input: "" }];
    return [];
  });
}

function check(results: Result[], mayFail: (at: string) => boolean) {
  for (const r of results) {
    const steps = buildTrace(r.trace);
    const last = steps.at(-1)!;
    expect(r.wrong, r.at).toEqual([]);
    expect(steps.length, r.at).toBeGreaterThan(1);
    for (const s of steps) {
      expect(s.text.trim(), `${r.at} line ${s.line}`).not.toBe("");
      expect(`${s.text} ${s.tip ?? ""}`, `${r.at} line ${s.line}`).not.toMatch(/undefined|null|`\?`|``/);
    }
    if (r.trace.truncated) expect(r.plain.startsWith(r.trace.stdout), r.at).toBe(true);
    else {
      expect(r.trace.stdout, r.at).toBe(r.plain);
      expect(last.fact.op === "error" ? last.fact.type : null, r.at).toBe(r.error);
    }
    if (!mayFail(r.at)) expect(r.error, r.at).toBeNull();
  }
}

describe.skipIf(!hasPython)("step-by-step tracer", () => {
  it("level 1 stages and bosses", { timeout: 120_000 }, async () => {
    const jobs = [...CAMP_STAGES, ...CAMP_BOSSES].flatMap((l) => quizJobs(l.id, l.steps));
    expect(jobs.length).toBeGreaterThan(60);
    check(await runAll("camp", jobs), (at) => at.endsWith("original"));
  });
  it("other quizzes", { timeout: 120_000 }, async () => {
    const ids = [...ALL_LESSONS.map((l) => l.id), ...Object.keys(SYNTAX_QUIZ), ...PROBLEMS.map((p) => p.id)];
    check(await runAll("quiz", ids.flatMap((id) => quizJobs(id, buildQuiz(id)!))), (at) => at === "0-6 step 3"); // its point is the TypeError
  });
  it("several statements on one line are separate steps", async () => {
    const code = "a = 5 * 2; second = 2\nst = [2, 0]\nans = [0] * 3\nt = 0\nwhile st: t += st[-1]; ans[st.pop()] = 7\ni = 0\nans[i], i = 9, 2\nif i: x = 1\nelse: x = 3; y = 4\nprint(second, t, ans, x)\n";
    const [r] = await runAll("lines", [{ at: "one line", code, input: "" }]);
    check([r], () => false);
    const got = r.trace.steps.map((s) => [s.line, s.fact.targets?.map((t) => `${t.sub ?? t.src}=${t.val}`).join() ?? s.fact.op]);
    expect(got.slice(0, 2)).toEqual([[1, "a=10"], [1, "second=2"]]);
    expect(got.filter(([l]) => l === 5)).toEqual([[5, "while"], [5, "aug"], [5, "ans[0]=7"], [5, "while"], [5, "aug"], [5, "ans[2]=7"], [5, "while"]]);
    expect(got.find(([l]) => l === 7)).toEqual([7, "ans[0]=9,i=2"]);
    expect(got.find(([l]) => l === 9)).toBeUndefined();
  });
  it("answers called with their first example", { timeout: 120_000 }, async () => {
    const all = [...PROBLEMS, ...TRAIN_PROBLEMS, ...ALL_PRACTICES, ...DRILL_PROBLEMS, ...MOCK_PROBLEMS];
    const jobs = all.map((p) => {
      const spec = getFn(p.id);
      return { at: p.id, code: demoOf(spec, toCases(spec, p.examples[0])[0]), input: "" };
    });
    const results = await runSplit("answers", jobs);
    check(results, () => false);
    // Python prints the returned value: the same as the expected one, apart from quotes and tuples.
    const same = (x: string) => x.replace(/['"\s]/g, "").replace(/\(/g, "[").replace(/,?\)/g, "]");
    all.forEach((p, i) => expect(same(results[i].plain), p.id).toBe(same(toPython(toCases(getFn(p.id), p.examples[0])[0].expected))));
  });
  it("cheatsheet examples", { timeout: 120_000 }, async () => {
    check(await runAll("sheet", SHEET_TOPICS.flatMap((t) => t.codes.map((e) => ({ at: `${t.id} ${e.title}`, code: e.code, input: "" })))), () => false);
  });
});
