import { describe, expect, it } from "vitest";
import { LEVELS, LEVEL_ORDER, PATH_PROBLEMS, PROBLEMS, isLevelUnlocked, problemsOfLevel } from "./levels";
import { sameOutput } from "./util";

describe("algo problem set", () => {
  it("has unique ids and every level has problems", () => {
    const ids = PROBLEMS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LEVELS) expect(problemsOfLevel(l.level).length).toBeGreaterThan(0);
  });

  for (const p of PROBLEMS) {
    it(`${p.id} reference solver matches examples`, () => {
      for (const ex of p.examples) expect(sameOutput(p.solve(ex.input), ex.output)).toBe(true);
    });
    it(`${p.id} hidden tests are deterministic`, () => {
      const a = p.tests();
      expect(a.length).toBeGreaterThanOrEqual(4);
      expect(p.tests()).toEqual(a);
    });
    it(`${p.id} has three hints and a solution`, () => {
      expect(p.hints).toHaveLength(3);
      expect(p.solution.code.length).toBeGreaterThan(20);
    });
  }

  it("unlocks a level once only one problem of the previous level is left", () => {
    expect(isLevelUnlocked(1, [])).toBe(true);
    expect(isLevelUnlocked(2, [])).toBe(true);
    expect(isLevelUnlocked(LEVEL_ORDER[2], ["2-1"])).toBe(false);
    for (let i = 2; i < LEVEL_ORDER.length; i++) {
      const ids = PATH_PROBLEMS.filter((p) => p.level === LEVEL_ORDER[i - 1]).map((p) => p.id);
      expect(ids.length, `level ${LEVEL_ORDER[i - 1]}`).toBeGreaterThan(1);
      expect(isLevelUnlocked(LEVEL_ORDER[i], ids.slice(0, -1))).toBe(true);
      expect(isLevelUnlocked(LEVEL_ORDER[i], ids.slice(0, -2))).toBe(false);
    }
  });
});

describe("optimal answers", () => {
  it("every problem has a naive vs optimal comparison", async () => {
    const { OPTIMAL } = await import("./optimal");
    for (const p of PROBLEMS) {
      const o = OPTIMAL[p.id];
      expect(o, p.id).toBeDefined();
      expect(o.best.complexity.length).toBeGreaterThan(0);
      expect(o.why.length).toBeGreaterThan(10);
    }
    expect(Object.keys(OPTIMAL).sort()).toEqual(PROBLEMS.map((p) => p.id).sort());
  });
});

describe("answer anatomy", () => {
  it("every problem explains structures, methods and complexity", async () => {
    const { ANATOMY } = await import("./anatomy");
    expect(Object.keys(ANATOMY).sort()).toEqual(PROBLEMS.map((p) => p.id).sort());
    for (const p of PROBLEMS) {
      const a = ANATOMY[p.id];
      expect(a.structures.length, p.id).toBeGreaterThan(0);
      for (const s of a.structures) expect(s.methods.length, `${p.id} ${s.name}`).toBeGreaterThan(0);
      expect(a.steps.length, p.id).toBeGreaterThan(0);
      expect(a.sum.length, p.id).toBeGreaterThan(10);
    }
  });
});

describe("level 0 syntax", async () => {
  const { SYNTAX_LESSONS, CHEAT_GROUPS, CHEAT_TEMPLATES, LEVEL_ZERO_PAGES, CHEATSHEET_ID } = await import("./syntax");
  it("has lessons with examples, pitfalls and a drill, then the cheatsheet last", () => {
    expect(SYNTAX_LESSONS.length).toBeGreaterThanOrEqual(6);
    expect(LEVEL_ZERO_PAGES.at(-1)).toBe(CHEATSHEET_ID);
    expect(new Set(LEVEL_ZERO_PAGES).size).toBe(LEVEL_ZERO_PAGES.length);
    for (const l of SYNTAX_LESSONS) {
      expect(l.id).toMatch(/^(0|py)-\d+$/);
      expect(l.examples.length).toBeGreaterThan(0);
      expect(l.pitfalls.length).toBeGreaterThan(0);
      expect(l.drill.expected.endsWith("\n")).toBe(true);
      for (const ex of l.examples) expect(ex.output.endsWith("\n")).toBe(true);
    }
  });
  it("cheatsheet groups and templates are filled", () => {
    expect(CHEAT_GROUPS.every((g) => g.rows.length > 0)).toBe(true);
    expect(CHEAT_TEMPLATES.every((t) => t.code && t.output)).toBe(true);
  });
});
