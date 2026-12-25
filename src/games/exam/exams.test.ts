import { describe, expect, it } from "vitest";
import { PROBLEMS } from "../algo/levels";
import { EXAM_MOCK_POOL, findBankProblem } from "../algo/bank";
import { DRILL_PROBLEMS } from "../algo/drillProblems";
import { LEVELS } from "../algo/levels";
import { MOCK_PROBLEMS } from "../algo/mockProblems";
import { ALL_NODES, PATH } from "../algo/path";
import { SQL_PROBLEMS } from "../sql/levels";
import { SQL_MOCK_GROUP, SQL_MOCK_PROBLEMS } from "../sql/mockProblems";
import { EXAMS, checkpointsAfter, clock, drawItems, examSize, examXp, examsOf, isSqlItem, itemKey, passLine, passVerdict, type ExamItem, type ExamPools } from "./exams";

const pools: ExamPools = {
  algo: PROBLEMS,
  sql: SQL_PROBLEMS,
  mock: EXAM_MOCK_POOL,
  sqlMock: SQL_MOCK_PROBLEMS.map((p) => ({ id: p.id, group: SQL_MOCK_GROUP[p.id] })),
};
const exists = (it: ExamItem) =>
  ({ algo: PROBLEMS, mock: EXAM_MOCK_POOL, sql: SQL_PROBLEMS, sqlMock: SQL_MOCK_PROBLEMS })[it.kind].some((p) => p.id === it.id);

describe("mock exams", () => {
  it("has unique ids and both tracks", () => {
    expect(new Set(EXAMS.map((e) => e.id)).size).toBe(EXAMS.length);
    expect(examsOf("algo").length).toBeGreaterThanOrEqual(5);
    expect(examsOf("sql").length).toBeGreaterThanOrEqual(5);
  });

  it("real exams are 4 Python problems + 1 SQL, algo sets 6 Python, SQL exams 4 SQL, all existing and distinct", () => {
    for (const exam of EXAMS) {
      expect(examSize(exam)).toBe(exam.real ? 5 : exam.track === "algo" ? 6 : 4);
      for (const seed of [1, 42, 99991]) {
        const items = drawItems(exam, seed, pools);
        expect(items, exam.id).toHaveLength(examSize(exam));
        expect(new Set(items.map(itemKey)).size).toBe(items.length);
        for (const it of items) {
          expect(exists(it), `${exam.id} ${itemKey(it)}`).toBe(true);
        }
        expect(items.filter(isSqlItem).length).toBe(exam.real ? 1 : exam.track === "sql" ? 4 : 0);
        if (!Array.isArray(exam.items)) for (const id of exam.items.skip ?? []) expect(items.map((it) => it.id)).not.toContain(id);
      }
      expect(exam.minutes.length).toBeGreaterThan(0);
    }
  });

  it("problem banks: unique ids, every problem typed, every type has several problems", () => {
    expect(new Set(MOCK_PROBLEMS.map((p) => p.id)).size).toBe(MOCK_PROBLEMS.length);
    expect(MOCK_PROBLEMS.length).toBeGreaterThanOrEqual(40);
    const groups = new Map<string, number>();
    for (const p of MOCK_PROBLEMS) groups.set(p.group, (groups.get(p.group) ?? 0) + 1);
    expect([...groups.keys()].sort()).toEqual(["dp", "ds", "graph", "impl", "opt", "search"]);
    for (const [g, n] of groups) expect(n, g).toBeGreaterThanOrEqual(5);
    for (const p of SQL_MOCK_PROBLEMS) expect(SQL_MOCK_GROUP[p.id], p.id).toBeDefined();
    expect(new Set(Object.values(SQL_MOCK_GROUP)).size).toBe(4);
  });

  it("level drills: unique ids, every level 1-11 covered, harder toward the end", () => {
    const ids = [...MOCK_PROBLEMS, ...DRILL_PROBLEMS].map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(DRILL_PROBLEMS.length).toBeGreaterThanOrEqual(60);
    for (const l of LEVELS) expect(DRILL_PROBLEMS.filter((p) => p.level === l.level).length, `level ${l.level}`).toBeGreaterThanOrEqual(3);
    for (const p of DRILL_PROBLEMS) {
      expect(p.id.startsWith(`d${p.level}-`), p.id).toBe(true);
      expect(p.testCount).toBeGreaterThanOrEqual(8);
      expect(p.hints).toHaveLength(3);
    }
    const avgBand = (lo: number, hi: number) => {
      const xs = DRILL_PROBLEMS.filter((p) => p.level >= lo && p.level <= hi);
      return xs.reduce((a, p) => a + p.band, 0) / xs.length;
    };
    expect(avgBand(8, 11)).toBeGreaterThan(avgBand(1, 4));
    expect(EXAM_MOCK_POOL.length).toBeGreaterThan(MOCK_PROBLEMS.length + 25);
  });

  it("every mock problem is used by a fixed exam or the random bank", () => {
    const fixedUse = new Set(EXAMS.flatMap((e) => (Array.isArray(e.items) ? e.items.map(itemKey) : [])));
    const sqlReach = new Set(Array.from({ length: 400 }, (_, s) => drawItems(EXAMS.find((e) => e.id === "sql-random")!, s + 1, pools).map((it) => it.id)).flat());
    for (const p of SQL_MOCK_PROBLEMS) expect(fixedUse.has(`sqlMock:${p.id}`) || sqlReach.has(p.id), p.id).toBe(true);
    // The random algorithm exam can reach every bank problem.
    const reach = new Set(Array.from({ length: 1500 }, (_, s) => drawItems(EXAMS.find((e) => e.id === "algo-random")!, s + 1, pools).map((it) => it.id)).flat());
    for (const p of EXAM_MOCK_POOL) expect(reach.has(p.id), p.id).toBe(true);
  });

  it("random exams are deterministic per seed, draw one problem per type, and vary", () => {
    for (const exam of EXAMS.filter((e) => !Array.isArray(e.items))) {
      expect(drawItems(exam, 7, pools)).toEqual(drawItems(exam, 7, pools));
      const parts = Array.isArray(exam.items) ? [] : exam.items.random;
      const items = drawItems(exam, 12345, pools);
      parts.forEach((part, i) => {
        if ("group" in part) {
          const group = part.kind === "mock" ? findBankProblem(items[i].id)!.group : SQL_MOCK_GROUP[items[i].id];
          expect(group).toBe(part.group);
        } else {
          const lvl = pools[part.kind].find((p) => p.id === items[i].id)!.level;
          expect(lvl).toBeGreaterThanOrEqual(part.levels[0]);
          expect(lvl).toBeLessThanOrEqual(part.levels[1]);
        }
      });
      const variety = new Set(Array.from({ length: 20 }, (_, s) => drawItems(exam, s + 1, pools).map(itemKey).join()));
      expect(variety.size).toBeGreaterThan(1);
    }
  });

  it("exams on the path all have the real shape and close their unit", () => {
    expect([6, 9, 12].map((lvl) => checkpointsAfter(lvl).length)).toEqual([1, 1, 4]);
    expect(EXAMS.filter((e) => e.after !== undefined).every((e) => e.real)).toBe(true);
    for (const lvl of [6, 9, 12]) {
      const unit = PATH.find((u) => u.level === lvl)!;
      expect(unit.nodes.slice(-checkpointsAfter(lvl).length).every((n) => n.kind === "exam")).toBe(true);
    }
    expect(ALL_NODES.filter((n) => n.kind === "exam")).toHaveLength(6);
  });
  it("fixed real exams use problems not seen on the path or in another real exam", () => {
    const ids = EXAMS.filter((e) => e.real && Array.isArray(e.items)).flatMap((e) => (e.items as ExamItem[]).map((it) => it.id));
    expect(new Set(ids).size).toBe(ids.length);
    const drills = new Set(ALL_NODES.filter((n) => n.kind === "drill").map((n) => n.ref));
    expect(ids.filter((id) => drills.has(id))).toEqual([]);
  });

  it("xp and clock", () => {
    expect(examXp(0, 6)).toBe(0);
    expect(examXp(3, 6)).toBe(15);
    expect(examXp(4, 4)).toBe(30);
    expect(clock(0)).toBe("0:00");
    expect(clock(65_000)).toBe("1:05");
    expect(clock(3_909_000)).toBe("1:05:09");
    expect(clock(-5)).toBe("0:00");
  });

  it("pass line: border = 50 %, safe = above the highest reported cutoff (3 / 5)", () => {
    expect(passVerdict({ track: "algo" }, 4)).toBe("safe");
    expect(passVerdict({ track: "algo" }, 3)).toBe("border");
    expect(passVerdict({ track: "algo" }, 2)).toBe("short");
    expect(passVerdict({ track: "algo", real: true }, 4)).toBe("safe");
    expect(passVerdict({ track: "algo", real: true }, 3)).toBe("border");
    expect(passVerdict({ track: "sql" }, 3)).toBe("safe");
    expect(passVerdict({ track: "sql" }, 2)).toBe("border");
    expect(passVerdict({ track: "sql" }, 1)).toBe("short");
    for (const exam of EXAMS) {
      const n = examSize(exam);
      const line = passLine(exam);
      expect(line.border / n).toBeGreaterThanOrEqual(0.5);
      expect(line.safe).toBeLessThan(n);
      expect(line.safe / n).toBeGreaterThan(0.6);
    }
  });
});
