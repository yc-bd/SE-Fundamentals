"use client";

import { useRef, useState } from "react";
import { getFn, toCases, verdictOf, type CallOutput, type CaseVerdict, type FnCase, type FnSpec } from "@/games/algo/fn";
import type { Problem } from "@/games/algo/types";
import { callPython } from "../pyRunner";

type StdinTest = { input: string; output: string };

/** What the solving screen needs to run and grade one problem. */
export interface FnTask {
  spec: FnSpec;
  examples: FnCase[];
  loadTests: () => Promise<FnCase[]>;
  limitMs: number;
}

/** Problems whose tests are generated in the browser (stages and roadmap). */
export function taskOf(p: Pick<Problem, "id" | "examples" | "tests" | "solve" | "timeLimitMs">): FnTask {
  const spec = getFn(p.id);
  const examples = p.examples.flatMap((e) => toCases(spec, e));
  return {
    spec,
    examples,
    loadTests: async () => [...examples, ...p.tests().flatMap((input) => toCases(spec, { input, output: p.solve(input) }))],
    limitMs: p.timeLimitMs,
  };
}

/** Problems whose tests are a file (practice, extra and mock-exam problems; the file starts with the examples). */
export function fileTaskOf(p: { id: string; examples: StdinTest[] }, limitMs: number): FnTask {
  const spec = getFn(p.id);
  return {
    spec,
    examples: p.examples.flatMap((e) => toCases(spec, e)),
    loadTests: async () => {
      const res = await fetch(`/practice/${p.id}.json`);
      if (!res.ok) throw new Error("테스트를 불러오지 못했어요.");
      return ((await res.json()) as { tests: StdinTest[] }).tests.flatMap((t) => toCases(spec, t));
    },
    limitMs,
  };
}

export interface CaseResult {
  args: string[];
  /** null: the learner's own case during an exam, where the answer is not given away. */
  expected: string | null;
  out: CallOutput;
  verdict: CaseVerdict | null;
  own: boolean;
}

export interface SolveReport {
  mode: "run" | "submit";
  results: CaseResult[];
  total: number;
  done: boolean;
  /** Grading stopped early after repeated time-outs. */
  stopped: boolean;
}

const MAX_TIMEOUTS = 2;

/** Runs and grades `solution()`: 코드 실행 (examples + own cases) and 제출 후 채점하기 (every hidden test). */
export function useSolve({ task, code, exam = false, onSubmit }: { task: FnTask; code: string; exam?: boolean; onSubmit: (ok: boolean, report: SolveReport) => void }) {
  const [own, setOwn] = useState<string[][]>([]);
  const [report, setReport] = useState<SolveReport | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const busy = useRef(false);
  const [running, setRunning] = useState<SolveReport["mode"] | null>(null);

  const go = async (mode: SolveReport["mode"], extra: string[][]) => {
    if (busy.current) return;
    busy.current = true;
    setRunning(mode);
    setFailed(null);
    setReport({ mode, results: [], total: 0, done: false, stopped: false });
    try {
      const cases: { args: string[]; expected: string | null; own: boolean }[] =
        mode === "submit"
          ? (await task.loadTests()).map((c) => ({ ...c, own: false }))
          : [...task.examples.map((c) => ({ ...c, own: false })), ...extra.map((args) => ({ args, expected: null, own: true }))];
      const results: CaseResult[] = [];
      let timeouts = 0;
      for (const c of cases) {
        let expected = c.expected;
        if (c.own && !exam) expected = (await callPython(task.spec.answer, c.args, task.limitMs)).value;
        const out = await callPython(code, c.args, task.limitMs);
        const verdict = expected !== null ? verdictOf(out, expected) : out.timedOut ? "time" : out.error ? "error" : null;
        results.push({ args: c.args, expected, out, verdict, own: c.own });
        if (verdict === "time") timeouts++;
        const stopped = timeouts >= MAX_TIMEOUTS && results.length < cases.length;
        const done = stopped || results.length === cases.length;
        const next = { mode, results: [...results], total: cases.length, done, stopped };
        setReport(next);
        if (done && mode === "submit") onSubmit(!stopped && results.every((r) => r.verdict === "pass"), next);
        if (done) break;
      }
    } catch (e) {
      setReport(null);
      setFailed(e instanceof Error && e.message ? e.message : "실행하지 못했어요. 잠시 뒤 다시 해 보세요.");
    } finally {
      busy.current = false;
      setRunning(null);
    }
  };

  return {
    task,
    own,
    setOwn,
    report,
    failed,
    running,
    exam,
    run: () => go("run", own),
    submit: () => go("submit", []),
    /** Adds a case (for example a counterexample) and runs it right away. */
    addCase: (args: string[]) => {
      const next = [...own.filter((o) => o.join() !== args.join()), args];
      setOwn(next);
      void go("run", next);
    },
  };
}

export type Solve = ReturnType<typeof useSolve>;

export const firstFailure = (r: SolveReport | null) => r?.results.find((x) => x.verdict && x.verdict !== "pass") ?? null;
export const scoreOf = (r: SolveReport) => (r.total ? Math.floor((r.results.filter((x) => x.verdict === "pass").length / r.total) * 1000) / 10 : 0);
