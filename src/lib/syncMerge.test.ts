import { describe, expect, it } from "vitest";
import type { AlgoProgress, Favorite } from "./algoStorage";
import type { LearningProgress, TrackProgress } from "./learningStorage";
import { count, idSet, mergeAlgo, mergeLearning, mergeSnapshot, pick, sameSnapshot, type Snapshot } from "./syncMerge";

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

const learning = (network: Partial<TrackProgress>): LearningProgress => ({
  version: 1,
  tracks: { network: { cleared: [], streak: 0, bestStreak: 0, mistakes: {}, ...network } },
});

describe("mergeLearning", () => {
  it("keeps stages cleared on either device, the best streak and the changed streak", () => {
    const base = learning({ cleared: ["a"], streak: 2, bestStreak: 4 });
    const local = learning({ cleared: ["a", "b"], streak: 2, bestStreak: 4 });
    const remote = learning({ cleared: ["a", "c"], streak: 6, bestStreak: 6 });
    expect(mergeLearning(base, local, remote)).toEqual(learning({ cleared: ["a", "b", "c"], streak: 6, bestStreak: 6 }));
  });

  it("adds new mistakes and stays unreviewed when one device missed it again", () => {
    const base = learning({ mistakes: { "a/q": { count: 1, reviewed: false }, "a/r": { count: 1, reviewed: false } } });
    const local = learning({ mistakes: { "a/q": { count: 2, reviewed: false }, "a/r": { count: 1, reviewed: true } } });
    const remote = learning({ mistakes: { "a/q": { count: 1, reviewed: true }, "a/r": { count: 1, reviewed: false } } });
    expect(mergeLearning(base, local, remote)!.tracks.network!.mistakes).toEqual({
      "a/q": { count: 2, reviewed: false },
      "a/r": { count: 1, reviewed: true },
    });
  });

  it("does not double counts when a device reconnects without a base", () => {
    const same = learning({ mistakes: { "a/q": { count: 3, reviewed: false } } });
    expect(mergeLearning(undefined, same, same)).toEqual(same);
  });

  it("keeps both tracks when each device studied a different one", () => {
    const arch: LearningProgress = { version: 1, tracks: { architecture: { cleared: ["x"], streak: 1, bestStreak: 1, mistakes: {} } } };
    expect(mergeLearning(undefined, learning({ cleared: ["a"] }), arch)).toEqual({
      version: 1,
      tracks: { ...learning({ cleared: ["a"] }).tracks, ...arch.tracks },
    });
  });

  it("does not lose progress to a snapshot from an older version of the site", () => {
    const mine = learning({ cleared: ["a"] });
    expect(mergeSnapshot({ algo: null, learning: mine }, { algo: null, learning: mine }, { algo: null })).toEqual({ algo: null, learning: mine });
    expect(mergeSnapshot(null, { algo: null }, { algo: null })).toEqual({ algo: null });
  });
});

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
