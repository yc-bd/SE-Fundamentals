import { describe, expect, it } from "vitest";
import { ALL_PRACTICES } from "../chapters";
import { MAIN_TOPICS, TRAIN_PROBLEMS } from "../data/curriculum";
import { DRILL_PROBLEMS } from "../drillProblems";
import { PROBLEMS } from "../levels";
import { MOCK_PROBLEMS } from "../mockProblems";
import { PATH } from "../path";
import { PROBLEMS_BY_DIFFICULTY } from "../allProblems";
import { RATED_IDS, difficultyOf, rankOf } from "../difficulty";
import { NOTE_IDS, hasNote, rawNotes } from "./notes";
import { wordsOf } from "./words";
import { FN_SPECS, getFn, hintFor, pretty, starterOf, toCalls, toCases, toJson, toPython, toReturn, verdictOf, type CallOutput } from ".";

const P = (...names: string[]) => names.map((name) => ({ name, desc: "" }));
const out = (o: Partial<CallOutput>): CallOutput => ({ value: null, problem: null, stdout: "", error: null, timeMs: 1, timedOut: false, ...o });

describe("every Python problem has a solution() version", () => {
  const all = [...PROBLEMS, ...TRAIN_PROBLEMS, ...ALL_PRACTICES, ...DRILL_PROBLEMS, ...MOCK_PROBLEMS];
  it("one spec per problem, none left over", () => {
    expect(FN_SPECS.map((s) => s.id).sort()).toEqual(all.map((p) => p.id).sort());
  });
  it.each(all.map((p) => [p.id, p] as const))("%s", (id, p) => {
    const spec = getFn(id);
    const cases = p.examples.flatMap((e) => toCases(spec, e));
    expect(cases[0].args).toHaveLength(spec.params.length);
    for (const v of cases.flatMap((c) => [...c.args, c.expected])) expect(toJson(toPython(v))).toBe(v);
    expect(spec.answer).toContain(starterOf(spec).split("\n")[0]);
    expect(spec.steps.length).toBeGreaterThan(1);
    expect([spec.easy, ...spec.story, ...spec.steps, ...spec.examples].every((t) => t.trim())).toBe(true);
    expect([spec.answer, ...spec.story, ...spec.steps].join("\n")).not.toMatch(/input\(|stdin|print\(/);
  });
});

describe("line-by-line explanations", () => {
  it("every problem has them, none left over", () => {
    expect([...NOTE_IDS].sort()).toEqual(FN_SPECS.map((s) => s.id).sort());
  });
  it.each(FN_SPECS.map((s) => [s.id, s] as const))("%s", (id, s) => {
    const code = s.answer.split("\n").filter(hasNote);
    const notes = rawNotes(id);
    expect(notes.length, code.map((c, i) => `${c}  <<  ${notes[i]}`).join("\n")).toBe(code.length);
    for (const n of notes) expect(n.trim().length).toBeGreaterThan(1);
  });
  it("explains the Python words an answer uses", () => {
    expect(wordsOf("def solution(x):\n    return x[::-1]  # a % b\n").map((w) => w.word)).toEqual(["x[::-1]"]);
    expect(wordsOf(getFn("7-3").answer).map((w) => w.word)).toContain("len(x)");
  });
});

describe("difficulty", () => {
  it("rates every problem once and agrees with the roadmap", () => {
    expect([...RATED_IDS].sort()).toEqual(FN_SPECS.map((s) => s.id).sort());
    for (const p of TRAIN_PROBLEMS) expect(p.difficulty, p.id).toBe(difficultyOf(p.id));
  });
  it("lists go from easy to hard", () => {
    const rising = (ids: string[]) => ids.every((id, i) => i === 0 || rankOf(ids[i - 1]) <= rankOf(id));
    expect(PROBLEMS_BY_DIFFICULTY).toHaveLength(FN_SPECS.length);
    expect(rising(PROBLEMS_BY_DIFFICULTY.map((p) => p.id))).toBe(true);
    for (const t of MAIN_TOPICS) {
      expect(rising(t.problems.map((p) => p.id)), t.id).toBe(true);
      expect(rising(t.more.map((p) => p.id)), t.id).toBe(true);
      expect(difficultyOf(t.more[0].id), t.id).toBe("쉬움");
    }
    for (const u of PATH) {
      for (const kind of ["solve", "drill"]) if (u.level !== 1) expect(rising(u.nodes.filter((n) => n.kind === kind).map((n) => n.ref)), `${u.name} ${kind}`).toBe(true);
    }
  });
});

describe("stdin → arguments", () => {
  it("scalars, lists and rows", () => {
    expect(toCalls({ input: "n k; a[n]", params: P("a", "k") }, "3 2\n1 2 3\n")).toEqual([["[1, 2, 3]", "2"]]);
    expect(toCalls({ input: "n; g{n}", params: P("g") }, "2\n#.\n.#\n")).toEqual([['["#.", ".#"]']]);
  });
  it("one input with many questions becomes many calls", () => {
    expect(toCalls({ input: "-t; @t; s$", params: P("s") }, "2\nab\ncd\n")).toEqual([['"ab"'], ['"cd"']]);
  });
  it("rejects input it did not read completely", () => {
    expect(() => toCalls({ input: "n", params: P("n") }, "1\n2\n")).toThrow();
  });
  it("answers", () => {
    expect(toReturn("bool", "YES\n")).toBe("true");
    expect(toReturn("int[]", "1 2 3")).toBe("[1, 2, 3]");
    expect(toReturn("int", "100000000000000000001")).toBe("100000000000000000001");
  });
});

describe("values", () => {
  it("shows and reads Python literals", () => {
    expect(toPython('[true, "true"]')).toBe('[True, "true"]');
    expect(toJson("[1, 'a', (True, 2),]")).toBe('[1, "a", [true, 2]]');
    expect(toJson("[1, 2")).toBeNull();
    expect(toJson("hello")).toBeNull();
  });
  it("puts rows on their own line", () => {
    expect(pretty('["#..#...", ".......", "#######"]')).toBe('[\n  "#..#...",\n  ".......",\n  "#######"\n]');
    expect(pretty("[1, 2]")).toBe("[1, 2]");
  });
});

describe("feedback", () => {
  it("verdicts", () => {
    expect(verdictOf(out({ value: "3" }), "3")).toBe("pass");
    expect(verdictOf(out({ value: '"3"' }), "3")).toBe("wrong");
    expect(verdictOf(out({ timedOut: true }), "3")).toBe("time");
  });
  it.each([
    [out({ problem: "none", stdout: "3\n" }), "3", "print"],
    [out({ problem: "none" }), "3", "return 한 값이 없어요"],
    [out({ problem: "missing" }), "3", "찾지 못했어요"],
    [out({ problem: "type", value: "set" }), "[1]", "list"],
    [out({ value: '"3"' }), "3", "문자열"],
    [out({ value: "3.0" }), "3", "//"],
    [out({ value: "[2, 1]" }), "[1, 2]", "순서"],
    [out({ value: "[1]" }), "[1, 2]", "2개여야"],
    [out({ value: "4" }), "3", "1 차이"],
    [out({ value: "1" }), "true", "True"],
    [out({ error: "EOFError: EOF when reading a line" }), "3", "input()"],
  ])("hint %#", (o, expected, text) => expect(hintFor(o, expected)).toContain(text));
});
