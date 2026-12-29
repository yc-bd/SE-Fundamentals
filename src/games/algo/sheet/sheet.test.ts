import { describe, expect, it } from "vitest";
import { PROBLEMS_BY_DIFFICULTY } from "../allProblems";
import { CAMP_STAGES } from "../camp";
import { ALL_LESSONS } from "../chapters";
import { DSA_CHAPTER } from "../dsaPython";
import { rankOf } from "../difficulty";
import { SHEET_GROUPS, SHEET_TOPICS, getSheetTopic } from ".";

const textOf = (t: (typeof SHEET_TOPICS)[number]) => JSON.stringify(t);

describe("cheatsheet", () => {
  it("has unique topics and every part of each", () => {
    expect(new Set(SHEET_TOPICS.map((t) => t.id)).size).toBe(SHEET_TOPICS.length);
    expect(new Set(SHEET_TOPICS.map((t) => t.group)).size).toBe(SHEET_GROUPS.length);
    for (const t of SHEET_TOPICS) for (const part of [t.picture, t.clues, t.hand, t.codes, t.why, t.mixups, t.check, t.problems, t.learn]) expect(part.length, t.id).toBeGreaterThan(0);
  });
  it("is written as solution() functions with a note for every line", () => {
    for (const t of SHEET_TOPICS) {
      for (const c of t.codes) {
        expect(c.code, `${t.id} ${c.title}`).toMatch(/^def solution\(/m);
        expect(c.code, `${t.id} ${c.title}`).not.toMatch(/input\(|stdin/);
        c.code.split("\n").forEach((l, i) => expect(!l.trim() || c.notes[i].length > 0, `${t.id} ${c.title}: ${l}`).toBe(true));
      }
      expect(textOf(t), t.id).not.toMatch(/외워|외우세요|암기/);
    }
  });
  it("links to problems and lessons that exist, easy problems first", () => {
    const lessons = new Set([...CAMP_STAGES, ...ALL_LESSONS, ...DSA_CHAPTER].map((x) => x.id));
    for (const t of SHEET_TOPICS) {
      for (const id of t.problems) expect(PROBLEMS_BY_DIFFICULTY.some((p) => p.id === id), `${t.id} ${id}`).toBe(true);
      expect(t.problems.map(rankOf)).toEqual(t.problems.map(rankOf).sort());
      for (const id of t.learn) expect(lessons.has(id), `${t.id} ${id}`).toBe(true);
      for (const s of t.signals ?? []) expect(getSheetTopic(s.to), s.to).toBeTruthy();
    }
  });
  it("covers every stage, concept lesson and level 0 practice", () => {
    const linked = new Set(SHEET_TOPICS.flatMap((t) => t.learn));
    // c1-2 and c3-1 are off the path (path.ts).
    const all = [...CAMP_STAGES, ...ALL_LESSONS, ...DSA_CHAPTER].map((x) => x.id).filter((id) => !["c1-2", "c3-1"].includes(id));
    expect(all.filter((id) => !linked.has(id))).toEqual([]);
  });
});
