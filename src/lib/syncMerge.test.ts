import { describe, expect, it } from "vitest";
import type { AlgoProgress, Favorite } from "./algoStorage";
import { count, idSet, mergeAlgo, mergeSnapshot, pick, sameSnapshot, type Snapshot } from "./syncMerge";

function makeProgress(overrides: Partial<AlgoProgress> = {}): AlgoProgress {
  return {
    version: 1,
    solved: [],
    attempts: {},
    drafts: {},
    revealed: {},
    basics: [],
    lessons: [],
    xp: 0,
    days: {},
    goal: 30,
    start: null,
    sqlSolved: [],
    sqlDrafts: {},
    sqlRevealed: {},
    examRuns: {},
    examBest: {},
    examCount: {},
    favorites: [],
    mockSolved: [],
    missed: [],
    outsideSolved: [],
    trainSolved: [],
    trainWork: {},
    trainTimer: null,
    reviewNotes: {},
    sqlDialect: "mysql",
    planWeeks: 8,
    planStartedAt: null,
    ...overrides,
  };
}

describe("syncMerge", () => {
  it("merges solved and sqlSolved id sets keeping additions and dropping deletions since base", () => {
    const base = makeProgress({ solved: ["a", "b"], sqlSolved: ["s1", "s2"] });
    const local = makeProgress({ solved: ["a", "c"], sqlSolved: ["s1", "s2", "s3"] });
    const remote = makeProgress({ solved: ["a", "b", "d"], sqlSolved: ["s2", "s4"] });

    const merged = mergeAlgo(base, local, remote)!;
    expect(merged.solved).toEqual(["a", "c", "d"]);
    expect(merged.sqlSolved).toEqual(["s2", "s3", "s4"]);
    expect(idSet(["x"], ["x", "y"], ["z"])).toEqual(["y", "z"]);
  });

  it("adds xp, attempts, and daily stats deltas from both sides", () => {
    const base = makeProgress({
      xp: 100,
      attempts: { p1: 2 },
      days: { "2026-12-01": { xp: 20, lessons: 1, perfect: 0 } },
    });
    const local = makeProgress({
      xp: 130,
      attempts: { p1: 4, p2: 1 },
      days: { "2026-12-01": { xp: 50, lessons: 2, perfect: 1 } },
    });
    const remote = makeProgress({
      xp: 125,
      attempts: { p1: 3, p3: 2 },
      days: {
        "2026-12-01": { xp: 35, lessons: 2, perfect: 0 },
        "2026-12-02": { xp: 10, lessons: 1, perfect: 1 },
      },
    });

    const merged = mergeAlgo(base, local, remote)!;
    expect(merged.xp).toBe(155);
    expect(merged.attempts).toEqual({ p1: 5, p2: 1, p3: 2 });
    expect(merged.days).toEqual({
      "2026-12-01": { xp: 65, lessons: 3, perfect: 1 },
      "2026-12-02": { xp: 10, lessons: 1, perfect: 1 },
    });
    expect(count(10, 5, 2)).toBe(0);
  });

  it("preserves independent studyPlans edits across devices", () => {
    const base = makeProgress({
      studyPlans: {
        dsa: { weeks: 8, currentWeek: 1 },
        sql: { weeks: 6, currentWeek: 2 },
      },
    });
    const local = makeProgress({
      studyPlans: {
        dsa: { weeks: 4, currentWeek: 1 },
        sql: { weeks: 6, currentWeek: 2 },
      },
    });
    const remote = makeProgress({
      studyPlans: {
        dsa: { weeks: 8, currentWeek: 1 },
        sql: { weeks: 12, currentWeek: 3 },
      },
    });

    const merged = mergeAlgo(base, local, remote)!;
    expect(merged.studyPlans).toEqual({
      dsa: { weeks: 4, currentWeek: 1 },
      sql: { weeks: 12, currentWeek: 3 },
    });
  });

  it("applies pick rules to planWeeks and planStartedAt", () => {
    expect(pick(8, 8, 6)).toBe(6);
    expect(pick(8, 4, 6)).toBe(4);

    const base = makeProgress({ planWeeks: 8, planStartedAt: "2026-12-01" });
    const local = makeProgress({ planWeeks: 8, planStartedAt: "2026-12-10" });
    const remote = makeProgress({ planWeeks: 6, planStartedAt: "2026-12-01" });

    const merged = mergeAlgo(base, local, remote)!;
    expect(merged.planWeeks).toBe(6);
    expect(merged.planStartedAt).toBe("2026-12-10");
  });

  it("merges favorites with add, edit, and delete rules sorted newest first", () => {
    const kept: Favorite = { href: "/dsa/1", title: "A", track: "algo", label: "1-1", note: "old", at: 100 };
    const deletedOnRemote: Favorite = { href: "/dsa/2", title: "B", track: "algo", label: "1-2", note: "", at: 200 };
    const addedOnLocal: Favorite = { href: "/sql/1", title: "C", track: "sql", label: "SQL 1", note: "new", at: 300 };
    const addedOnRemote: Favorite = { href: "/sql/2", title: "D", track: "sql", label: "SQL 2", note: "hi", at: 250 };

    const base = makeProgress({ favorites: [kept, deletedOnRemote] });
    const local = makeProgress({ favorites: [addedOnLocal, deletedOnRemote, kept] });
    const remote = makeProgress({ favorites: [addedOnRemote, { ...kept, note: "remote edit", at: 150 }] });

    const merged = mergeAlgo(base, local, remote)!;
    expect(merged.favorites).toEqual([
      addedOnLocal,
      addedOnRemote,
      { ...kept, note: "remote edit", at: 100 },
    ]);
  });

  it("compares snapshots ignoring object key order", () => {
    const a: Snapshot = {
      algo: makeProgress({
        days: { "2026-12-01": { xp: 10, lessons: 1, perfect: 0 } },
        studyPlans: { dsa: { weeks: 8, currentWeek: 1 }, sql: { weeks: 6, currentWeek: 2 } },
      }),
    };
    const b: Snapshot = {
      algo: makeProgress({
        studyPlans: { sql: { currentWeek: 2, weeks: 6 }, dsa: { currentWeek: 1, weeks: 8 } },
        days: { "2026-12-01": { perfect: 0, lessons: 1, xp: 10 } },
      }),
    };
    expect(sameSnapshot(a, b)).toBe(true);
    expect(sameSnapshot(a, { algo: null })).toBe(false);
    expect(mergeSnapshot(null, a, null)).toBe(a);
  });
});
