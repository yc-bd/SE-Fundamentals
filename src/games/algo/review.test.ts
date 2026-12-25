import { describe, expect, it } from "vitest";
import { addDays, applyNote, reviewQueue, timeLeft } from "./review";

const lines = { trigger: "정렬됨", idea: "양 끝", mistakes: "l < r", complexity: "O(N) / O(1)" };

describe("review queue", () => {
  it("adds days across months and years", () => {
    expect(addDays("2026-12-25", 7)).toBe("2027-01-01");
    expect(addDays("2028-02-25", 7)).toBe("2028-03-03");
  });
  it("stuck comes back exactly 7 days later, solo leaves the queue", () => {
    const n = applyNote(undefined, lines, "stuck", "2026-12-25", 1)!;
    expect(n.due).toBe("2027-01-01");
    expect(reviewQueue({ a: n }, "2026-12-31").now).toEqual([]);
    expect(reviewQueue({ a: n }, "2026-12-31").later).toHaveLength(1);
    expect(reviewQueue({ a: n }, "2027-01-01").now.map((x) => x.id)).toEqual(["a"]);
    expect(reviewQueue({ a: n }, "2027-02-01").now).toHaveLength(1);
    const again = applyNote(n, lines, "stuck", "2027-01-02", 2)!;
    expect([again.due, again.rounds]).toEqual(["2027-01-09", 2]);
    expect(applyNote(again, lines, "solo", "2027-01-09", 3)!.due).toBeNull();
  });
  it("editing the text does not move the day; a first note needs a result", () => {
    const n = applyNote(undefined, lines, "stuck", "2026-12-25", 1)!;
    const edited = applyNote(n, { ...lines, idea: "새 생각" }, null, "2026-12-30", 2)!;
    expect([edited.due, edited.idea, edited.rounds]).toEqual(["2027-01-01", "새 생각", 1]);
    expect(applyNote(undefined, lines, null, "2026-12-25")).toBeNull();
  });
  it("timer", () => {
    expect(timeLeft({ leftMs: 5000, endsAt: null }, 1)).toBe(5000);
    expect(timeLeft({ leftMs: 5000, endsAt: 9000 }, 7000)).toBe(2000);
    expect(timeLeft({ leftMs: 5000, endsAt: 9000 }, 9999)).toBe(0);
  });
});
