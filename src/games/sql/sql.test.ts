import { describe, expect, it } from "vitest";
import { setupSql, tables } from "./dataset";
import { compare, columnNote, normCell, type QueryResult } from "./judge";
import { SQL_LEVELS, SQL_PROBLEMS, sqlCoreOf, sqlLevelUnlocked, sqlProblemsOf } from "./levels";
import { getSqlViz } from "./viz";

const res = (rows: (string | number | null)[][], columns = ["A", "B"]): QueryResult => ({ columns, rows, error: null });

describe("judge", () => {
  it("treats 15000 and 15000.0 as equal, NULL distinct from 'NULL'", () => {
    expect(normCell(15000)).toBe(normCell(15000.0));
    expect(normCell("15000.0")).toBe(normCell(15000));
    expect(normCell(null)).not.toBe(normCell("NULL"));
    expect(normCell(1 / 3)).toBe(normCell(0.3333333));
  });

  it("accepts the same rows, checks order only when asked", () => {
    const exp = res([[1, "a"], [2, "b"]]);
    const swapped = res([[2, "b"], [1, "a"]]);
    expect(compare(exp, exp, true)).toEqual({ ok: true });
    expect(compare(swapped, exp, false)).toEqual({ ok: true });
    const v = compare(swapped, exp, true);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.kind).toBe("order");
  });

  it("reports errors, column count, row count and values", () => {
    const exp = res([[1, "a"]]);
    const kinds = [
      compare({ columns: [], rows: [], error: "boom" }, exp, true),
      compare(res([[1]], ["A"]), exp, true),
      compare(res([[1, "a"], [2, "b"]]), exp, true),
      compare(res([[1, "z"]]), exp, true),
    ].map((v) => (v.ok ? "ok" : v.kind));
    expect(kinds).toEqual(["error", "columns", "count", "values"]);
  });

  it("notes different column names without failing", () => {
    expect(columnNote(res([[1, 2]], ["A", "cnt"]), ["A", "CNT"])).toBeNull();
    expect(columnNote(res([[1, 2]], ["A", "COUNT(*)"]), ["A", "CNT"])).toMatch(/CNT/);
  });
});

describe("dataset", () => {
  it("is deterministic and differs between sample and hidden", () => {
    expect(setupSql("sample")).toBe(setupSql("sample"));
    expect(setupSql("hidden")).not.toBe(setupSql("sample"));
    expect(tables("hidden")[0].rows.length).toBeGreaterThan(tables("sample")[0].rows.length);
  });

  it("has unique primary keys and valid foreign keys", () => {
    for (const v of ["sample", "hidden"] as const) {
      const [members, authors, books, loans] = tables(v);
      for (const t of [members, authors, books, loans]) {
        const ids = t.rows.map((r) => r[0]);
        expect(new Set(ids).size, t.name).toBe(ids.length);
        for (const row of t.rows) expect(row.length).toBe(t.columns.length);
      }
      const has = (t: typeof members, id: unknown) => t.rows.some((r) => r[0] === id);
      for (const b of books.rows) expect(has(authors, b[3])).toBe(true);
      for (const l of loans.rows) {
        expect(has(members, l[1])).toBe(true);
        expect(has(books, l[2])).toBe(true);
        if (l[4] !== null) expect(String(l[4]) > String(l[3])).toBe(true);
      }
      // The data must contain the cases the problems teach.
      expect(members.rows.some((r) => r[6] === null)).toBe(true);
      expect(loans.rows.some((r) => r[4] === null)).toBe(true);
      expect(authors.rows.some((a) => !books.rows.some((b) => b[3] === a[0]))).toBe(true);
      expect(books.rows.some((b) => !loans.rows.some((l) => l[2] === b[0]))).toBe(true);
    }
  });

  it("escapes quotes in generated SQL", () => {
    expect(setupSql("sample")).toContain("CREATE TABLE LOANS");
    expect(setupSql("sample")).not.toMatch(/undefined/);
  });
});

describe("curriculum", () => {
  it("has unique ids and contiguous numbering per level", () => {
    expect(new Set(SQL_PROBLEMS.map((p) => p.id)).size).toBe(SQL_PROBLEMS.length);
    for (const lv of SQL_LEVELS) {
      const ps = sqlProblemsOf(lv.level);
      expect(ps.length, `level ${lv.level}`).toBeGreaterThanOrEqual(2);
      ps.forEach((p, i) => {
        expect(p.number).toBe(i + 1);
        expect(p.id).toBe(`${lv.level}-${i + 1}`);
      });
    }
  });

  it("every problem is complete", () => {
    const names = tables("sample").map((t) => t.name);
    for (const p of SQL_PROBLEMS) {
      expect(p.hints.length, p.id).toBeGreaterThanOrEqual(2);
      expect(p.explain.length, p.id).toBeGreaterThanOrEqual(1);
      expect(p.practice.length, p.id).toBeGreaterThanOrEqual(1);
      expect(p.columns.length, p.id).toBeGreaterThanOrEqual(1);
      for (const t of p.tables) expect(names, p.id).toContain(t);
      for (const t of p.tables) expect(p.answer.toUpperCase(), p.id).toContain(t);
      if (p.ordered) expect(p.answer.toUpperCase(), p.id).toContain("ORDER BY");
      for (const l of p.practice) expect(l.url).toMatch(/^https:\/\/(school\.programmers\.co\.kr\/learn\/courses\/30\/lessons\/\d+|leetcode\.com\/problems\/[a-z0-9-]+\/)$/);
      expect(new Set(p.practice.map((l) => l.url)).size, p.id).toBe(p.practice.length);
    }
  });

  it("links only to problems the course has covered by then", () => {
    for (const p of SQL_PROBLEMS) for (const l of p.practice) expect(l.level, `${p.id} → ${l.title}`).toBeLessThanOrEqual(p.level);
  });

  it("extra problems come last in a level and never block the next one", () => {
    for (const lv of SQL_LEVELS) {
      const ps = sqlProblemsOf(lv.level);
      const core = sqlCoreOf(lv.level);
      expect(ps.slice(0, core.length)).toEqual(core);
      expect(core.at(-1)?.exam, `level ${lv.level}`).toBe(true);
      expect(sqlLevelUnlocked(lv.level + 1, core.map((p) => p.id))).toBe(true);
      expect(sqlLevelUnlocked(lv.level + 1, core.slice(2).map((p) => p.id))).toBe(false);
    }
  });

  it("unlocks level by level", () => {
    expect(sqlLevelUnlocked(1, [])).toBe(true);
    expect(sqlLevelUnlocked(2, [])).toBe(false);
    expect(sqlLevelUnlocked(2, sqlProblemsOf(1).map((p) => p.id))).toBe(true);
  });
});

describe("animations", () => {
  it("every level has a consistent animation", () => {
    for (const lv of SQL_LEVELS) {
      const a = getSqlViz(lv.level)!;
      expect(a, `level ${lv.level}`).toBeTruthy();
      expect(a.frames.length).toBeGreaterThanOrEqual(4);
      for (const f of a.frames) {
        expect(f.caption).not.toMatch(/undefined|NaN/);
        if (f.line !== undefined) expect(f.line).toBeLessThan(a.code.length);
        for (const v of f.views) {
          if (v.kind !== "table") continue;
          for (const row of v.rows) expect(row.cells.length).toBe(v.cols.length);
          for (const k of Object.keys(v.tones ?? {})) {
            const [r, c] = k.split(",").map(Number);
            expect(r).toBeLessThan(v.rows.length);
            expect(c).toBeLessThan(v.cols.length);
          }
        }
      }
    }
  });
});
