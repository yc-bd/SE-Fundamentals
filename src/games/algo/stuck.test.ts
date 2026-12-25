import { describe, expect, it } from "vitest";
import { analyzeShape, diagnoseSpeed, explainError } from "./diagnose";
import { GUIDES } from "./guides";
import { PROBLEMS, getProblem } from "./levels";
import { rng } from "./util";

describe("stuck guides", () => {
  it("every problem has a guide with valid thinking steps", () => {
    expect(Object.keys(GUIDES).sort()).toEqual(PROBLEMS.map((p) => p.id).sort());
    for (const p of PROBLEMS) {
      const g = GUIDES[p.id];
      expect(g.restate.length, p.id).toBeGreaterThan(10);
      expect(g.trace.length, p.id).toBeGreaterThan(0);
      expect(g.steps.length, p.id).toBeGreaterThanOrEqual(3);
      for (const s of g.steps) expect(s.answer, `${p.id} ${s.q}`).toBeLessThan(s.choices.length);
      expect(g.edges.length, p.id).toBeGreaterThan(0);
    }
  });

  it("small generators produce inputs the reference solver accepts", () => {
    for (const p of PROBLEMS) {
      const r = rng(7);
      for (let i = 0; i < 60; i++) {
        const input = GUIDES[p.id].small(r);
        expect(input.endsWith("\n"), p.id).toBe(true);
        expect(p.solve(input).trim().length, `${p.id}: ${JSON.stringify(input)}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("diagnose", () => {
  it("flags a per-query sum in the prefix-sum problem", () => {
    const p = getProblem("3-1")!;
    const naive = `n, q = map(int, input().split())\na = list(map(int, input().split()))\nfor _ in range(q):\n    l, r = map(int, input().split())\n    print(sum(a[l-1:r]))\n`;
    const titles = diagnoseSpeed(naive, p.solution.code, GUIDES["3-1"].scale).map((f) => f.title);
    expect(titles.some((t) => t.includes("sum"))).toBe(true);
    expect(titles.some((t) => t.includes("input()"))).toBe(true);
    expect(titles.some((t) => t.includes("print"))).toBe(true);
  });

  it("flags a double loop where one loop is enough", () => {
    const p = getProblem("5-2")!;
    const naive = `n, k = map(int, input().split())\na = list(map(int, input().split()))\nans = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        if a[i] + a[j] == k:\n            ans += 1\nprint(ans)\n`;
    const f = diagnoseSpeed(naive, p.solution.code, GUIDES["5-2"].scale);
    expect(f[0].title).toContain("2겹");
    expect(f[0].line).toBe(5);
  });

  it("does not flag the optimal solutions themselves or constant loops", () => {
    for (const p of PROBLEMS) expect(diagnoseSpeed(p.solution.code, p.solution.code, GUIDES[p.id].scale), p.id).toEqual([]);
    expect(analyzeShape("for d in range(4):\n    for x in (1, 2):\n        pass\n").depth).toBe(0);
    expect(analyzeShape("for v, w in adj[u]:\n    pass\n").depth).toBe(0);
  });

  it("detects recursion", () => {
    expect(analyzeShape("def f(n):\n    if n < 2:\n        return n\n    return f(n - 1) + f(n - 2)\n").recursive).toBe(true);
    expect(analyzeShape("def f(n):\n    return n + 1\nprint(f(3))\n").recursive).toBe(false);
  });

  it("explains a traceback", () => {
    const e = explainError('  File "solution.py", line 3, in <module>\nIndexError: list index out of range\n');
    expect(e.type).toBe("IndexError");
    expect(e.line).toBe(3);
    expect(e.advice.length).toBeGreaterThan(0);
  });
});
