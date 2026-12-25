import { describe, expect, it } from "vitest";
import { SQL_LEVELS, sqlLevelUnlocked, sqlCoreOf } from "../sql/levels";
import { opensNext, unfoldedAtFirst } from "./units";

const u = (name: string, left: number, almost?: boolean) => ({ name, left, almost });

describe("shared path rules", () => {
  it("unfolds the lowest unfinished unit, and the next one when only the last step is left", () => {
    expect(unfoldedAtFirst([u("a", 0), u("b", 3), u("c", 2)])).toEqual(["b"]);
    expect(unfoldedAtFirst([u("a", 0), u("b", 1), u("c", 2), u("d", 2)])).toEqual(["b", "c"]);
    expect(unfoldedAtFirst([u("a", 2, true), u("b", 2)])).toEqual(["a", "b"]);
    expect(unfoldedAtFirst([u("a", 1), u("b", 0), u("c", 2)])).toEqual(["a"]);
    expect(unfoldedAtFirst([u("a", 0), u("b", 1)])).toEqual(["b"]);
    expect(unfoldedAtFirst([u("a", 0)])).toEqual([]);
  });
  it("opens the next unit with one step left", () => {
    expect(opensNext([1, 2, 3], [1, 2])).toBe(true);
    expect(opensNext([1, 2, 3], [1])).toBe(false);
  });
  it("SQL levels follow it", () => {
    for (const { level } of SQL_LEVELS.slice(1)) {
      const ids = sqlCoreOf(level - 1).map((p) => p.id);
      expect(ids.length, `level ${level - 1}`).toBeGreaterThan(1);
      expect(sqlLevelUnlocked(level, ids.slice(0, -1))).toBe(true);
      expect(sqlLevelUnlocked(level, ids.slice(0, -2))).toBe(false);
    }
  });
});
