"use client";

/**
 * Adapts every exam item kind (curriculum / mock, Python / SQL) to one shape
 * the exam screen can show and grade.
 */
import { fileTaskOf, taskOf, type FnTask } from "@/components/algo/solve/useSolve";
import { runSql } from "@/components/sql/sqlRunner";
import { starterOf } from "@/games/algo/fn";
import { PROBLEMS } from "@/games/algo/levels";
import { bankHref, EXAM_MOCK_POOL, findBankProblem } from "@/games/algo/bank";
import type { ExamItem, ExamPools } from "@/games/exam/exams";
import { tables } from "@/games/sql/dataset";
import { problemIn } from "@/games/sql/content";
import type { Dialect } from "@/games/sql/dialect";
import { compare } from "@/games/sql/judge";
import { SQL_PROBLEMS, type SqlProblem } from "@/games/sql/levels";
import { SQL_MOCK_GROUP, SQL_MOCK_GROUP_LABEL, SQL_MOCK_PROBLEMS } from "@/games/sql/mockProblems";

export const EXAM_POOLS: ExamPools = {
  algo: PROBLEMS,
  sql: SQL_PROBLEMS,
  mock: EXAM_MOCK_POOL,
  sqlMock: SQL_MOCK_PROBLEMS.map((p) => ({ id: p.id, group: SQL_MOCK_GROUP[p.id] })),
};

export interface ExamTask {
  item: ExamItem;
  lang: "python" | "sql";
  title: string;
  /** Short type label, shown only after the exam ("BFS", "JOIN" …). */
  kind: string;
  /** SQL only; a Python problem is shown from `fn`. */
  paragraphs: string[];
  /** Output columns and tables (SQL). */
  sections: { label: string; lines: string[] }[];
  /** The `solution()` problem (Python only). */
  fn: FnTask | null;
  starter: string;
  answer: string;
  /** Database the SQL runs on (unused for Python). */
  dialect: Dialect;
  /** Curriculum page to review the problem after the exam. */
  reviewHref: string | null;
}

const sqlTask = (item: ExamItem, p: SqlProblem, dialect: Dialect): ExamTask => {
  const schema = tables("sample").filter((t) => p.tables.includes(t.name));
  return {
    item,
    lang: "sql",
    title: p.title,
    kind: item.kind === "sql" ? `레벨 ${p.level}` : SQL_MOCK_GROUP_LABEL[SQL_MOCK_GROUP[p.id]],
    paragraphs: p.prompt,
    sections: [
      { label: "출력 열", lines: [p.columns.join(", ")] },
      ...schema.map((t) => ({ label: `${t.name} (${t.desc})`, lines: [t.columns.map((c) => c.name).join(", ")] })),
    ],
    fn: null,
    starter: "",
    answer: p.answer,
    dialect,
    reviewHref: item.kind === "sql" ? `/sql/${p.id}` : `/sql/mock/${p.id}`,
  };
};

export function resolveItem(item: ExamItem, dialect: Dialect): ExamTask | null {
  if (item.kind === "algo") {
    const p = PROBLEMS.find((x) => x.id === item.id);
    if (!p) return null;
    const fn = taskOf(p);
    return {
      item,
      lang: "python",
      title: p.title,
      kind: p.tags.join(" · "),
      paragraphs: [],
      sections: [],
      fn,
      starter: starterOf(fn.spec),
      answer: fn.spec.answer,
      dialect,
      reviewHref: `/dsa/${p.id}`,
    };
  }
  if (item.kind === "mock") {
    const p = findBankProblem(item.id);
    if (!p) return null;
    const fn = fileTaskOf(p, p.timeLimitMs);
    return {
      item,
      lang: "python",
      title: p.title,
      kind: `${p.kind} · ${p.tier}`,
      paragraphs: [],
      sections: [],
      fn,
      starter: starterOf(fn.spec),
      answer: fn.spec.answer,
      dialect,
      reviewHref: bankHref(p.id),
    };
  }
  const p = (item.kind === "sql" ? SQL_PROBLEMS : SQL_MOCK_PROBLEMS).find((x) => x.id === item.id);
  return p ? sqlTask(item, problemIn(p, dialect), dialect) : null;
}

export interface Graded {
  ok: boolean;
  message: string;
}

/** Grades an SQL answer on the sample and the hidden data. Python is graded by `useSolve`. */
export async function gradeSql(task: ExamTask, code: string, onProgress: (text: string) => void): Promise<Graded> {
  for (const stage of ["sample", "hidden"] as const) {
    onProgress(stage === "sample" ? "예시 데이터로 채점 중…" : "숨은 데이터로 채점 중…");
    const user = await runSql(task.dialect, stage, code);
    const expected = await runSql(task.dialect, stage, task.answer);
    const v = compare(user, expected, true);
    if (!v.ok) return { ok: false, message: `${stage === "sample" ? "예시" : "숨은"} 데이터에서 틀렸어요 — ${v.message}` };
  }
  return { ok: true, message: "맞았습니다! (예시 · 숨은 데이터 모두 일치)" };
}
