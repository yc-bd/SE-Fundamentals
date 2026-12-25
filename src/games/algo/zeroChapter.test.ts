import { describe, expect, it } from "vitest";
import type { AlgoProgress } from "@/lib/algoStorage";
import { DEFAULT_GOAL } from "./gamify";
import { DEFAULT_PLAN_WEEKS } from "./plan";
import { buildZeroChapter } from "./zeroChapter";

function emptyProgress(overrides: Partial<AlgoProgress> = {}): AlgoProgress {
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
    goal: DEFAULT_GOAL,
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
    planWeeks: DEFAULT_PLAN_WEEKS,
    planStartedAt: null,
    ...overrides,
  };
}

describe("buildZeroChapter", () => {
  it("marks first node current only when active, locks second, and leaves all 4 bosses open", () => {
    const active = buildZeroChapter(emptyProgress(), true);
    expect(active.nodes[0].key).toBe("quiz:c0-0a");
    expect(active.nodes[0].state).toBe("current");
    expect(active.nodes[1].state).toBe("locked");

    for (const id of ["quiz:b1", "quiz:b2", "quiz:b3", "quiz:b4"]) {
      const boss = active.nodes.find((n) => n.key === id);
      expect(boss?.boss).toBe(true);
      expect(boss?.state).toBe("open");
    }

    expect(active.mastered).toBe(false);
    expect(active.bossesCleared).toBe(0);
    expect(active.bossTotal).toBe(4);

    const inactive = buildZeroChapter(emptyProgress(), false);
    expect(inactive.nodes[0].key).toBe("quiz:c0-0a");
    expect(inactive.nodes[0].state).toBe("open");
  });

  it("unlocks the next node sequentially when the first lesson is done", () => {
    const state = buildZeroChapter(emptyProgress({ lessons: ["c0-0a"] }), true);
    expect(state.nodes[0].key).toBe("quiz:c0-0a");
    expect(state.nodes[0].state).toBe("done");
    expect(state.nodes[1].key).toBe("quiz:c0-0b");
    expect(state.nodes[1].state).toBe("current");
    expect(state.nextNode?.key).toBe("quiz:c0-0b");
  });

  it("marks chapter mastered and unlocks every node once all 4 bosses are cleared", () => {
    const state = buildZeroChapter(emptyProgress({ lessons: ["b1", "b2", "b3", "b4"] }), true);
    expect(state.mastered).toBe(true);
    expect(state.bossesCleared).toBe(4);
    expect(state.nodes.every((n) => n.state !== "locked")).toBe(true);
    expect(state.nodes.every((n) => n.state === "done" || n.state === "open" || n.state === "current")).toBe(true);
    for (const id of ["quiz:b1", "quiz:b2", "quiz:b3", "quiz:b4"]) {
      expect(state.nodes.find((n) => n.key === id)?.state).toBe("done");
    }
  });
});
