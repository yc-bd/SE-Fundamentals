import { describe, expect, it } from "vitest";
import { architectureTrack } from "./architecture";
import { networkTrack } from "./network";
import { isCorrect } from "./quiz";

describe.each([[networkTrack, 12], [architectureTrack, 14]] as const)("$0.title", (track, count) => {
  it("has the approved stage count, with a single final boss", () => {
    const stages = track.sections.flatMap((section) => [...section.stages]);
    expect(stages).toHaveLength(count);
    expect(new Set(stages.map((stage) => stage.id)).size).toBe(count);
    expect(track.sections.filter((section) => "kind" in section)).toHaveLength(1);
    expect(track.sections.at(-1)).toMatchObject({ kind: "boss", stages: [stages.at(-1)] });
  });

  it("provides unique, playable questions and checks shuffled or incomplete builds", () => {
    const stages = track.sections.flatMap((section) => [...section.stages]);
    const types = new Set<string>();
    const levels = new Set<string>();
    for (const stage of stages) {
      expect(stage.summary.trim()).not.toBe("");
      expect(["easy", "normal"]).toContain(stage.difficulty);
      expect(stage.lesson.concepts.length).toBeGreaterThanOrEqual(2);
      for (const [term, description] of stage.lesson.concepts) {
        expect(term.trim()).not.toBe("");
        expect(description.trim()).not.toBe("");
      }
      expect(stage.lesson.example.title.trim()).not.toBe("");
      expect(stage.lesson.example.description.trim()).not.toBe("");
      expect(stage.questions.length).toBeGreaterThanOrEqual(3);
      expect(stage.questions.length).toBeLessThanOrEqual(5);
      expect(new Set(stage.questions.map((question) => question.id)).size).toBe(stage.questions.length);
      for (const question of stage.questions) {
        types.add(question.type);
        levels.add(question.difficulty);
        expect(question.prompt.trim()).not.toBe("");
        expect(question.explanation.trim()).not.toBe("");
        switch (question.type) {
          case "scenario":
            expect(question.options[question.correct]).toBeTruthy();
            expect(isCorrect(question, question.correct)).toBe(true);
            expect(isCorrect(question, (question.correct + 1) % question.options.length)).toBe(false);
            break;
          case "true-false":
            expect(isCorrect(question, question.correct)).toBe(true);
            expect(isCorrect(question, !question.correct)).toBe(false);
            break;
          case "order":
          case "match": {
            const labels = question.type === "order" ? question.steps : question.pairs.map(([label]) => label);
            expect(new Set(labels).size).toBe(labels.length);
            if (question.type === "match") {
              expect(new Set(question.pairs.map(([, value]) => value)).size).toBe(labels.length);
            }
            const solution = labels.map((_, index) => index);
            expect(isCorrect(question, solution)).toBe(true);
            expect(isCorrect(question, solution.slice(1))).toBe(false);
            expect(isCorrect(question, [...solution].reverse())).toBe(false);
            break;
          }
        }
      }
    }
    expect([...types].sort()).toEqual(["match", "order", "scenario", "true-false"]);
    expect([...levels].sort()).toEqual(["easy", "normal"]);
  });
});
