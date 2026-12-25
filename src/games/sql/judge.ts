/**
 * Compares a learner's query result with the reference result.
 * Pure TS, no DOM: the SQL itself runs in public/sql-runner.mjs.
 */
import type { Cell } from "./dataset";

export interface QueryResult {
  columns: string[];
  rows: Cell[][];
  /** Error message from the SQL engine, already readable. */
  error: string | null;
  /** True when the row list was cut for display. */
  truncated?: boolean;
  timeMs?: number;
}

export type Verdict =
  | { ok: true }
  | {
      ok: false;
      kind: "error" | "columns" | "count" | "values" | "order";
      message: string;
      /** First differing row (0-based) when known. */
      row?: number;
    };

/** Numbers compare with a small tolerance; 15000.0 equals 15000. */
export function normCell(v: Cell): string {
  if (v === null) return "∅NULL";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6);
  // DECIMAL results arrive as text ("22212.5000"); treat "15000.0" like 15000.
  if (/^-?\d+(\.\d+)?$/.test(v)) {
    const n = Number(v);
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 1e6) / 1e6);
  }
  return v;
}

const rowKey = (row: Cell[]) => row.map(normCell).join("\u0001");

export function compare(user: QueryResult, expected: QueryResult, ordered: boolean): Verdict {
  if (user.error) return { ok: false, kind: "error", message: user.error };
  if (user.columns.length !== expected.columns.length) {
    return {
      ok: false,
      kind: "columns",
      message: `열이 ${expected.columns.length}개여야 하는데 ${user.columns.length}개예요. 필요한 열: ${expected.columns.join(", ")}`,
    };
  }
  if (user.rows.length !== expected.rows.length) {
    const more = user.rows.length > expected.rows.length;
    return {
      ok: false,
      kind: "count",
      message: `결과가 ${expected.rows.length}행이어야 하는데 ${user.rows.length}행이에요. ${more ? "조건이 너무 느슨하거나 JOIN 으로 행이 불어났는지" : "조건이 너무 엄격하거나 빠진 행(NULL, 짝 없는 행)이 있는지"} 확인해 보세요.`,
    };
  }
  const a = user.rows.map(rowKey);
  const b = expected.rows.map(rowKey);
  if (ordered) {
    const i = a.findIndex((k, j) => k !== b[j]);
    if (i === -1) return { ok: true };
    const sameSet = [...a].sort().join("\n") === [...b].sort().join("\n");
    return sameSet
      ? { ok: false, kind: "order", row: i, message: `값은 모두 맞는데 순서가 달라요. ${i + 1}번째 행부터 어긋나요. ORDER BY 기준과 동점 처리 기준을 확인하세요.` }
      : { ok: false, kind: "values", row: i, message: `${i + 1}번째 행의 값이 달라요.` };
  }
  const sa = [...a].sort();
  const sb = [...b].sort();
  const i = sa.findIndex((k, j) => k !== sb[j]);
  return i === -1 ? { ok: true } : { ok: false, kind: "values", message: "행의 값이 정답과 달라요." };
}

/** Column names differ only in case/aliases: a gentle note, not a failure. */
export function columnNote(user: QueryResult, expected: string[]): string | null {
  if (user.error || user.columns.length !== expected.length) return null;
  const diff = user.columns.filter((c, i) => c.toUpperCase() !== expected[i].toUpperCase());
  return diff.length ? `채점은 값으로 하지만, 실제 시험은 열 이름도 봐요. 기대한 열 이름: ${expected.join(", ")} (AS 로 별칭을 붙여요)` : null;
}
