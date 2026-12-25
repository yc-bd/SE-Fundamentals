import { describe, expect, it } from "vitest";
import { CAMP_STAGES, getCampBoss, getCampStage } from "./camp";
import { ALL_LESSONS, getConceptLesson, getPractice } from "./chapters";
import { getPyChapter, PY_CHAPTERS, PY_CHEAT_ORDER } from "./cheatsheet";
import { DSA_CHAPTER } from "./dsaPython";
import { buildTrace, changes, cursors, plain, shared, type RawStep } from "./trace";

const step = (s: Partial<RawStep>): RawStep => ({ line: 1, fact: { op: "other", src: "x" }, frames: [], heap: {}, out: 0, read: 0, ...s });
const main = (vars: RawStep["frames"][0]["vars"]) => [{ name: "<module>", key: 1, vars }];
const list = (...xs: number[]) => ({ t: "list", size: xs.length, items: xs.map((x) => ({ r: String(x) })) });

describe("trace", () => {
  // a = [1]; b = a; b.append(2)
  const raw = {
    stdout: "",
    truncated: false,
    steps: [
      step({ line: 1, fact: { op: "assign", src: "[1]", targets: [{ src: "a", sub: null, val: "[1]", old: null }] }, frames: main([["a", { o: 1 }]]), heap: { 1: list(1) } }),
      step({ line: 2, fact: { op: "assign", src: "a", alias: "a", kind: "list", targets: [{ src: "b", sub: null, val: "[1]", old: null }] }, frames: main([["a", { o: 1 }], ["b", { o: 1 }]]), heap: { 1: list(1) } }),
      step({ line: 3, fact: { op: "call", fn: "append", recv: "b", old: "[1]", now: "[1, 2]", kind: "list", args: [{ src: "2", val: "2" }] }, frames: main([["a", { o: 1 }], ["b", { o: 1 }]]), heap: { 1: list(1, 2) } }),
    ],
  };
  it("starts before the first line and explains aliasing once", () => {
    const t = buildTrace(raw);
    expect(t.map((s) => s.fact.op)).toEqual(["start", "assign", "assign", "call"]);
    expect(t[2].text).toContain("같은 리스트예요");
    expect(t[2].tip).toBeTruthy();
    expect(t[3].tip).toContain("`a`, `b`");
    expect(t[3].text).toContain("여기서 프로그램이 끝나요");
  });
  it("marks what changed", () => {
    const t = buildTrace(raw);
    expect([...t[2].changed]).toEqual(["1:b"]);
    expect([...t[3].changed].sort()).toEqual(["1", "1:1"]);
  });
  it("names every place a shared row shows up in", () => {
    const g = (a: number, b: number) => step({ frames: main([["g", { o: 1 }]]), heap: { 1: { t: "list", size: 2, items: [{ o: a }, { o: b }] }, 2: list(0), 3: list(0) } });
    expect([...shared(g(2, 2))]).toEqual([[2, ["g[0]", "g[1]"]]]);
    expect(shared(g(2, 3)).size).toBe(0);
    expect(plain({ o: 1 }, g(2, 3))).toBe("[[0], [0]]");
  });
  it("tells a function's list from the same-named one outside", () => {
    const s = step({ frames: [...main([["a", { o: 1 }]]), { name: "f", key: 2, vars: [["a", { o: 1 }]] }], heap: { 1: list(1) } });
    expect(shared(s).get(1)).toEqual(["바깥 a", "a"]);
  });
  it("survives a list that contains itself", () => {
    const s = step({ frames: main([["a", { o: 1 }]]), heap: { 1: { t: "list", size: 1, items: [{ o: 1 }] } } });
    expect(shared(s).get(1)).toContain("a[0]");
    expect(plain({ o: 1 }, s)).toContain("…");
  });
  it("does not mark items that only moved over", () => {
    const at = (...xs: number[]) => step({ frames: main([["q", { o: 1 }]]), heap: { 1: { ...list(...xs), t: "deque" } } });
    expect([...changes(at(1, 2, 3), at(2, 3))]).toEqual(["1"]);
    expect([...changes(at(1, 2), at(1, 9, 2))]).toEqual(["1:1", "1"]);
    expect([...changes(at(1, 2), at(1, 5))]).toEqual(["1:1", "1"]);
  });
  it("puts index variables on their cells", () => {
    const s = step({
      frames: main([["g", { o: 1 }], ["a", { o: 2 }], ["w", { r: "'abc'" }], ["r", { r: "1" }], ["c", { r: "-1" }], ["far", { r: "9" }]]),
      heap: { 1: { t: "list", size: 2, items: [{ o: 2 }, { o: 3 }] }, 2: list(5, 6), 3: list(7, 8) },
    });
    const at = cursors("g[r][c] = a[r] + a[far]\nw[c]", s);
    expect(at.get("1:g")).toEqual([{ at: [1, 1], names: ["r, c"] }]);
    expect(at.get("1:a")).toEqual([{ at: [1], names: ["r"] }]);
    expect(at.get("1:w")).toEqual([{ at: [2], names: ["c"] }]);
  });
});

describe("explanations", () => {
  const say = (fact: RawStep["fact"]) => buildTrace({ stdout: "", truncated: false, steps: [step({ fact, frames: main([["x", { r: "2" }]]) })] })[1];
  it("says which number belongs to which name", () => {
    const s = say({ op: "if", src: "x > second", sub: "2 > 5", truth: false, used: [["x", "2"], ["second", "5"]] });
    expect(s.used).toEqual([["x", "2"], ["second", "5"]]);
    expect(say({ op: "if", src: "x > 5", sub: "2 > 5", truth: false, used: [["x", "2"]] }).used).toEqual([]);
  });
  it("computes the right side of a swap first", () => {
    const s = say({ op: "assign", src: "x, first", sub: "9, 5", pack: true, reads: ["first"], targets: [{ src: "first", sub: null, val: "9", old: null }, { src: "second", sub: null, val: "5", old: null }] });
    expect(s.text).toContain("`x, first` → `9, 5`. 그다음 `first`에 `9`, `second`에 `5`");
    expect(s.tip).toContain("바뀌기 전 값");
  });
  it("shows no sum it does not know", () => {
    expect(say({ op: "aug", target: "s", src: "q.pop()", sym: "+", rhs: null, old: "'a'", val: "'ab'" }).text).not.toContain("q.pop()");
    expect(say({ op: "aug", target: "s", src: "d", sym: "+", rhs: "-3", old: "5", val: "2" }).text).toContain("`5 + (-3)`");
  });
});

describe("cheatsheet order", () => {
  it("shows every chapter once and links only to things that exist", () => {
    expect(PY_CHAPTERS.length).toBe(26);
    expect(PY_CHAPTERS.every(Boolean)).toBe(true);
    expect(new Set(PY_CHAPTERS.map((c) => c.id)).size).toBe(PY_CHAPTERS.length);
    for (const [, learn] of PY_CHEAT_ORDER) for (const id of learn) expect(getCampStage(id) ?? getCampBoss(id) ?? getConceptLesson(id) ?? getPractice(id), id).toBeTruthy();
    for (const s of getPyChapter("signals").signals!) expect(getPyChapter(s.to), s.to).toBeTruthy();
  });
  it("covers every stage of level 1, every concept lesson and every level 0 practice", () => {
    const linked = new Set(PY_CHEAT_ORDER.flatMap(([, l]) => l));
    // c3-1 is off the path (path.ts).
    for (const s of [...CAMP_STAGES, ...ALL_LESSONS.filter((l) => l.id !== "c3-1"), ...DSA_CHAPTER]) expect(linked.has(s.id), s.id).toBe(true);
  });
  it("follows the lesson order of level 0", () => {
    const order = DSA_CHAPTER.map((x) => x.id);
    const firsts = PY_CHEAT_ORDER.filter(([id, l]) => id !== "complexity" && order.includes(l[0])).map(([, l]) => order.indexOf(l[0]));
    expect(firsts).toEqual([...firsts].sort((a, b) => a - b));
  });
});
