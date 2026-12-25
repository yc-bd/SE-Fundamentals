"use client";

/**
 * Adapts every exam item kind (curriculum / mock, Python / SQL) to one shape
 * the exam screen can show, run and grade.
 */
import { judge, VERDICT_LABEL } from "@/components/algo/judge";
import { runPython } from "@/components/algo/pyRunner";
import { runSql } from "@/components/sql/sqlRunner";
import type { PracticeTest } from "@/games/algo/chapters";
import { PROBLEMS } from "@/games/algo/levels";
import { bankHref, EXAM_MOCK_POOL, findBankProblem } from "@/games/algo/bank";
import { sameOutput } from "@/games/algo/util";
import type { ExamItem, ExamPools } from "@/games/exam/exams";
import { tables } from "@/games/sql/dataset";
import { problemIn } from "@/games/sql/content";
import type { Dialect } from "@/games/sql/dialect";
import { compare, type QueryResult } from "@/games/sql/judge";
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
  paragraphs: string[];
  /** Input / output format (Python) or output columns + tables (SQL). */
  sections: { label: string; lines: string[] }[];
  examples: PracticeTest[];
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
    examples: [],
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
    return {
      item,
      lang: "python",
      title: p.title,
      kind: p.tags.join(" · "),
      paragraphs: p.statement,
      sections: [
        { label: "입력", lines: p.input },
        { label: "출력", lines: p.output },
        { label: "제한", lines: p.constraints },
      ],
      examples: p.examples.map((e) => ({ input: e.input, output: e.output })),
      starter: p.starter,
      answer: p.solution.code,
      dialect,
      reviewHref: `/dsa/${p.id}`,
    };
  }
  if (item.kind === "mock") {
    const p = findBankProblem(item.id);
    if (!p) return null;
    return {
      item,
      lang: "python",
      title: p.title,
      kind: `${p.kind} · ${p.tier}`,
      paragraphs: [p.task],
      sections: [
        { label: "입력", lines: [p.fmtIn] },
        { label: "출력", lines: [p.fmtOut] },
      ],
      examples: p.examples,
      starter: p.starter,
      answer: p.answer,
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

const withNewline = (s: string) => (s === "" || s.endsWith("\n") ? s : s + "\n");

/** Hidden-test grading. Failure messages never reveal hidden inputs. */
export async function gradeItem(task: ExamTask, code: string, onProgress: (text: string) => void): Promise<Graded> {
  const { item } = task;
  if (item.kind === "algo") {
    const p = PROBLEMS.find((x) => x.id === item.id)!;
    const rep = await judge(p, code, "submit", (done, total) => onProgress(`채점 중… ${done} / ${total}`));
    if (rep.verdict === "AC") return { ok: true, message: `맞았습니다! (${rep.total}개 테스트)` };
    const failed = rep.results.find((r) => r.verdict !== "AC")!;
    return { ok: false, message: `${VERDICT_LABEL[rep.verdict]} — ${failed.index + 1}번째 테스트${failed.input !== undefined ? " (예제)" : ""}` };
  }
  if (item.kind === "mock") {
    const p = findBankProblem(item.id)!;
    onProgress("테스트 불러오는 중…");
    const tests = ((await (await fetch(`/practice/${p.id}.json`)).json()) as { tests: PracticeTest[] }).tests;
    for (let i = 0; i < tests.length; i++) {
      onProgress(`채점 중… ${i + 1} / ${tests.length}`);
      const out = await runPython(code, withNewline(tests[i].input), p.timeLimitMs);
      const why = out.timedOut ? "시간 초과" : out.error ? "런타임 에러" : sameOutput(out.stdout, tests[i].output) ? null : "틀렸습니다";
      if (why) return { ok: false, message: `${why} — ${i + 1}번째 테스트${i < 2 ? " (예제)" : ""}` };
    }
    return { ok: true, message: `맞았습니다! (${tests.length}개 테스트)` };
  }
  for (const stage of ["sample", "hidden"] as const) {
    onProgress(stage === "sample" ? "예시 데이터로 채점 중…" : "숨은 데이터로 채점 중…");
    const user = await runSql(task.dialect, stage, code);
    const expected = await runSql(task.dialect, stage, task.answer);
    const v = compare(user, expected, true);
    if (!v.ok) return { ok: false, message: `${stage === "sample" ? "예시" : "숨은"} 데이터에서 틀렸어요 — ${v.message}` };
  }
  return { ok: true, message: "맞았습니다! (예시 · 숨은 데이터 모두 일치)" };
}

export type RunResult = { kind: "python"; stdout: string; error: string | null; expected: string; same: boolean } | { kind: "sql"; result: QueryResult };

/** Runs the code on the first example (Python) or the sample tables (SQL). */
export async function runExample(task: ExamTask, code: string): Promise<RunResult> {
  if (task.lang === "sql") return { kind: "sql", result: await runSql(task.dialect, "sample", code, 200) };
  const ex = task.examples[0] ?? { input: "", output: "" };
  const limit = task.item.kind === "algo" ? PROBLEMS.find((p) => p.id === task.item.id)!.timeLimitMs : findBankProblem(task.item.id)!.timeLimitMs;
  const out = await runPython(code, withNewline(ex.input), limit);
  const stdout = out.timedOut ? "(시간 초과)" : out.stdout;
  return { kind: "python", stdout, error: out.error, expected: ex.output, same: !out.error && !out.timedOut && sameOutput(out.stdout, ex.output) };
}
