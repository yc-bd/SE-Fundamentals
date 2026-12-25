import { describe, expect, it } from "vitest";
import type { AlgoProgress } from "./algoStorage";
import { firstOutsideSolved } from "./outsideSeed";
import { count, idSet, sameSnapshot, mergeAlgo, mergeGomoku, mergeSnapshot, pick, type GomokuStore } from "./syncMerge";
import type { SavedGame } from "./storage";

const algo = (p: Partial<AlgoProgress> = {}): AlgoProgress => ({
  version: 1, solved: [], attempts: {}, drafts: {}, revealed: {}, basics: [], lessons: [], xp: 0, days: {}, goal: 30, start: null, sqlDialect: "mysql",
  sqlSolved: [], sqlDrafts: {}, sqlRevealed: {}, examRuns: {}, examBest: {}, examCount: {}, favorites: [], mockSolved: [], missed: [], outsideSolved: [], trainSolved: [], trainWork: {}, trainTimer: null, reviewNotes: {}, ...p,
});

const game = (id: string, playedAt: number): SavedGame =>
  ({ id, playedAt, mode: "ai", difficulty: "easy", humanPlayer: 1, result: "win", moves: [], durationSec: 1, accuracy: null }) as unknown as SavedGame;

describe("outside problems", () => {
  it("adds ticks of both devices, keeps unticks, and accepts a device without the field", () => {
    const m = (b: string[] | undefined, l: string[] | undefined, r: string[] | undefined) =>
      mergeAlgo(algo({ outsideSolved: b }), algo({ outsideSolved: l }), algo({ outsideSolved: r }))!.outsideSolved;
    expect(m([], ["a"], ["b"])).toEqual(["a", "b"]);
    expect(m(["a"], [], ["a"])).toEqual([]);
    expect(m(["a"], ["a", "b"], undefined)).toEqual(["a", "b"]);
    expect(m(undefined, undefined, undefined)).toBeUndefined();
  });
  it("starts with the links of levels 1 and 2 only for a record that has exactly those levels", () => {
    const eight = ["1-1", "1-2", "1-3", "1-4", "2-1", "2-2", "2-3", "2-4"];
    expect(firstOutsideSolved(eight)).toHaveLength(12);
    expect(firstOutsideSolved([...eight, "3-1"])).toEqual([]);
    expect(firstOutsideSolved(["1-1"])).toEqual([]);
    expect(firstOutsideSolved()).toEqual([]);
  });
});

describe("roadmap fields", () => {
  const note = (savedAt: number, due: string | null) => ({ trigger: "t", idea: "i", mistakes: "", complexity: "O(N)", result: due ? ("stuck" as const) : ("solo" as const), savedAt, due, rounds: 1 });
  it("keeps notes of both devices and takes the later one of the same problem", () => {
    const m = mergeAlgo(
      algo({ reviewNotes: { a: note(1, "2026-01-08") } }),
      algo({ reviewNotes: { a: note(5, "2026-01-12"), b: note(2, null) }, trainSolved: ["b"] }),
      algo({ reviewNotes: { a: note(9, null), c: note(3, null) }, trainSolved: ["c"] }),
    )!;
    expect(Object.keys(m.reviewNotes).sort()).toEqual(["a", "b", "c"]);
    expect(m.reviewNotes.a.due).toBeNull();
    expect(m.trainSolved).toEqual(["b", "c"]);
  });
  it("accepts a device that does not have the fields yet", () => {
    const old = algo() as Partial<AlgoProgress>;
    delete old.trainSolved;
    delete old.trainWork;
    delete old.trainTimer;
    delete old.reviewNotes;
    const now = algo({ trainSolved: ["a"], trainWork: { a: { plan: "x", hints: 1 } }, reviewNotes: { a: note(1, null) } });
    for (const base of [null, algo(), now]) {
      for (const m of [mergeAlgo(base, now, old as AlgoProgress)!, mergeAlgo(base, old as AlgoProgress, now)!]) {
        expect(m.trainSolved).toEqual(["a"]);
        expect(m.trainWork.a.plan).toBe("x");
        expect(m.reviewNotes.a.idea).toBe("i");
      }
    }
  });
});

describe("merge primitives", () => {
  it("pick: the side that changed wins, local wins a conflict", () => {
    expect(pick("a", "a", "b")).toBe("b");
    expect(pick("a", "c", "a")).toBe("c");
    expect(pick("a", "c", "b")).toBe("c");
    expect(pick(undefined, undefined, "r")).toBe("r");
  });
  it("sameSnapshot ignores key order", () => {
    expect(sameSnapshot({ a: 1, b: { c: [1, { d: 2, e: 3 }] } }, { b: { c: [1, { e: 3, d: 2 }] }, a: 1 })).toBe(true);
    expect(sameSnapshot({ a: [1, 2] }, { a: [2, 1] })).toBe(false);
  });
  it("count: both sides' gains add up", () => {
    expect(count(10, 15, 13)).toBe(18);
    expect(count(0, 5, 7)).toBe(12);
    expect(count(10, 0, 12)).toBe(2);
  });
  it("idSet: union of additions, removals on either side stick", () => {
    expect(idSet(["a"], ["a", "b"], ["a", "c"])).toEqual(["a", "b", "c"]);
    expect(idSet(["a", "b"], ["b"], ["a", "b", "c"])).toEqual(["b", "c"]);
    expect(idSet([], ["x"], ["x"])).toEqual(["x"]);
  });
});

describe("mergeAlgo", () => {
  it("first connect (no base): progress from both devices is combined", () => {
    const desktop = algo({ solved: ["1-1", "2-1"], xp: 120, days: { "2026-12-20": { xp: 120, lessons: 3, perfect: 1 } } });
    const phone = algo({ solved: ["1-1", "3-1"], xp: 50, days: { "2026-12-21": { xp: 50, lessons: 1, perfect: 0 } } });
    const m = mergeAlgo(null, phone, desktop)!;
    expect(m.solved.sort()).toEqual(["1-1", "2-1", "3-1"]);
    expect(m.xp).toBe(170);
    expect(Object.keys(m.days).sort()).toEqual(["2026-12-20", "2026-12-21"]);
  });

  it("study on both devices between syncs: nothing is lost", () => {
    const base = algo({ solved: ["1-1"], xp: 100, attempts: { "1-1": 2 }, days: { d: { xp: 100, lessons: 2, perfect: 0 } } });
    const local = algo({ ...base, solved: ["1-1", "1-2"], xp: 130, attempts: { "1-1": 2, "1-2": 1 }, days: { d: { xp: 130, lessons: 3, perfect: 0 } } });
    const remote = algo({ ...base, solved: ["1-1", "2-1"], xp: 150, attempts: { "1-1": 3 }, days: { d: { xp: 150, lessons: 4, perfect: 1 } } });
    const m = mergeAlgo(base, local, remote)!;
    expect(m.solved).toEqual(["1-1", "1-2", "2-1"]);
    expect(m.xp).toBe(180);
    expect(m.attempts).toEqual({ "1-1": 3, "1-2": 1 });
    expect(m.days.d).toEqual({ xp: 180, lessons: 5, perfect: 1 });
  });

  it("drafts: the device that edited wins; a draft edited elsewhere is not overwritten by a stale copy", () => {
    const base = algo({ drafts: { "1-1": "old", "1-2": "x" } });
    const local = algo({ drafts: { "1-1": "old", "1-2": "mine" } });
    const remote = algo({ drafts: { "1-1": "new from desktop", "1-2": "x" } });
    expect(mergeAlgo(base, local, remote)!.drafts).toEqual({ "1-1": "new from desktop", "1-2": "mine" });
  });

  it("favorites: star on one device, unstar on another, memo edits", () => {
    const f = (href: string, note = "", at = 1) => ({ href, title: href, track: "algo" as const, label: href, note, at });
    const base = algo({ favorites: [f("/a"), f("/b")] });
    const local = algo({ favorites: [f("/c", "", 5), f("/a", "헷갈림")] }); // added c, unstarred b, memo on a
    const remote = algo({ favorites: [f("/d", "", 4), f("/a"), f("/b")] }); // added d
    const m = mergeAlgo(base, local, remote)!;
    expect(m.favorites.map((x) => x.href)).toEqual(["/c", "/d", "/a"]);
    expect(m.favorites.find((x) => x.href === "/a")!.note).toBe("헷갈림");
  });

  it("hints opened: the larger count; exam best: the better record", () => {
    const local = algo({ revealed: { a: 2 }, examBest: { e: { solved: 3, total: 6, timeMs: 5000, at: 1 } } });
    const remote = algo({ revealed: { a: 3, b: 1 }, examBest: { e: { solved: 4, total: 6, timeMs: 9000, at: 2 } } });
    const m = mergeAlgo(null, local, remote)!;
    expect(m.revealed).toEqual({ a: 3, b: 1 });
    expect(m.examBest.e.solved).toBe(4);
  });

  it("missed questions: settled on one device stays settled, new misses from both are kept", () => {
    const m = mergeAlgo(algo({ missed: ["a", "b"] }), algo({ missed: ["c", "b"] }), algo({ missed: ["d", "a", "b"] }))!;
    expect(m.missed).toEqual(["c", "b", "d"]);
    const old = { ...algo(), missed: undefined } as unknown as AlgoProgress; // saved before the field existed
    expect(mergeAlgo(null, algo({ missed: ["a"] }), old)!.missed).toEqual(["a"]);
  });

  it("a missing side keeps the other", () => {
    const a = algo({ xp: 5 });
    expect(mergeAlgo(null, a, null)).toBe(a);
    expect(mergeAlgo(null, null, a)).toBe(a);
  });

  it("is idempotent: merging a synced state with itself changes nothing", () => {
    const s = algo({ solved: ["1-1"], xp: 40, drafts: { x: "y" }, days: { d: { xp: 40, lessons: 1, perfect: 0 } } });
    expect(mergeAlgo(s, s, s)).toEqual(s);
  });
});

describe("mergeGomoku", () => {
  it("games from both devices, deletions kept, newest first, course merged", () => {
    const base: GomokuStore = { version: 1, games: [game("g1", 1)], course: { v: 2, cleared: [1], attempts: { 1: 2 } } };
    const local: GomokuStore = { version: 1, games: [game("g2", 3), game("g1", 1)], course: { v: 2, cleared: [1, 2], attempts: { 1: 2, 2: 1 } } };
    const remote: GomokuStore = { version: 1, games: [game("g3", 2)], course: { v: 2, cleared: [1, 3], attempts: { 1: 3, 3: 1 } } };
    const m = mergeGomoku(base, local, remote)!;
    expect(m.games.map((g) => g.id)).toEqual(["g2", "g3"]);
    expect(m.course).toEqual({ v: 2, cleared: [1, 2, 3], attempts: { 1: 3, 2: 1, 3: 1 } });
  });
});

describe("mergeSnapshot", () => {
  it("no remote yet: local is uploaded as is", () => {
    const local = { algo: algo({ xp: 3 }), gomoku: null };
    expect(mergeSnapshot(null, local, null)).toBe(local);
  });
});
