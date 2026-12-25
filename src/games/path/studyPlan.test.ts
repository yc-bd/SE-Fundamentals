import { describe, expect, it } from "vitest";
import {
  planForWeeks,
  splitIntoWeeks,
  STUDY_PLANS,
  trackDailyHours,
  unitsForTrack,
  type StudyTrack,
  type StudyWeeks,
} from "./studyPlan";

const TRACKS: readonly StudyTrack[] = ["dsa", "sql"];
const DURATIONS: readonly StudyWeeks[] = [4, 6, 8, 12];

describe("studyPlan", () => {
  it("produces exact week counts, sequential numbers, and non-empty cells for both tracks", () => {
    for (const track of TRACKS) {
      const units = unitsForTrack(track);
      for (const weeks of DURATIONS) {
        const rows = splitIntoWeeks(units, weeks, track);
        expect(rows, `${track} ${weeks}w`).toHaveLength(weeks);
        expect(rows.map((r) => r.week)).toEqual(Array.from({ length: weeks }, (_, i) => i + 1));
        for (const row of rows) {
          expect(row.range.trim().length, `${track} ${weeks}w week ${row.week} range`).toBeGreaterThan(0);
          expect(row.check.trim().length, `${track} ${weeks}w week ${row.week} check`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("includes every unit at least once across all 4 durations for both tracks", () => {
    for (const track of TRACKS) {
      const units = unitsForTrack(track);
      for (const weeks of DURATIONS) {
        const rows = splitIntoWeeks(units, weeks, track);
        const combined = rows.map((r) => r.range).join("\n");
        for (const u of units) {
          expect(combined, `${track} ${weeks}w missing ${u.unit}`).toContain(u.unit);
        }
      }
    }
  });

  it("uses the dedicated SQL 6-week schedule with combined week 5 and final review week 6", () => {
    const rows = splitIntoWeeks(unitsForTrack("sql"), 6, "sql");
    expect(rows[0].range).toContain("Lv.1~2");
    expect(rows[4].range).toContain("Lv.8");
    expect(rows[4].range).toContain("Lv.9~10");
    expect(rows[5].range).toContain("복습");
    expect(rows[5].check).toBe("최종 복습");
  });

  it("looks up plan options and per-track daily hours with 8-week fallback", () => {
    expect(planForWeeks(4)).toBe(STUDY_PLANS[0]);
    expect(planForWeeks(8)).toBe(STUDY_PLANS[2]);
    expect(planForWeeks(99 as StudyWeeks)).toBe(STUDY_PLANS[2]);
    expect(trackDailyHours(STUDY_PLANS[1], "dsa")).toBe("3h");
    expect(trackDailyHours(STUDY_PLANS[1], "sql")).toBe("1h");
  });
});
