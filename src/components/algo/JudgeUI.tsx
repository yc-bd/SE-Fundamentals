"use client";

/** Parts shared by the pages that run and grade Python: runner console, code box, verdicts. */
import type { RefObject } from "react";
import { explainError } from "@/games/algo/diagnose";
import type { Problem, TestResult } from "@/games/algo/types";
import { VERDICT_LABEL } from "./judge";
import type { RunOutput } from "./pyRunner";

/** Always-visible Python runner: stdin on the left, stdout/stderr on the right. */
export function Console({
  problem,
  input,
  onInput,
  output,
  running,
  onRun,
  onErrorHelp,
  inputRef,
}: {
  problem: Pick<Problem, "examples" | "timeLimitMs">;
  input: string;
  onInput: (v: string) => void;
  output: RunOutput | null;
  running: boolean;
  onRun: () => void;
  /** Adds a button to the error help. */
  onErrorHelp?: () => void;
  inputRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const help = output?.error ? explainError(output.error) : null;
  return (
    <div className="rounded-xl border border-stone-800 bg-stone-900/50 p-3 text-sm">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-medium text-stone-300">실행기</span>
        <span className="mr-auto text-xs text-stone-500">입력을 넣고 ▶ 실행하면 print 결과가 바로 보여요</span>
        {problem.examples.map((ex, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onInput(ex.input)}
            className="rounded-md border border-stone-700 px-2 py-0.5 text-xs text-stone-400 hover:border-stone-500 hover:text-stone-200"
          >
            예제 {i + 1}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onInput("")}
          className="rounded-md px-2 py-0.5 text-xs text-stone-500 hover:text-stone-300"
        >
          비우기
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-stone-500">입력 (stdin)</span>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => onInput(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                onRun();
              }
            }}
            spellCheck={false}
            rows={6}
            aria-label="직접 입력"
            className="min-h-[8rem] flex-1 resize-y rounded-lg border border-stone-700 bg-stone-950 p-2 font-mono text-[13px] text-stone-100 outline-none focus:border-stone-500"
          />
        </label>
        <div className="flex flex-col gap-1">
          <span className="flex justify-between text-xs text-stone-500">
            <span>출력</span>
            {output ? (
              <span className={`tabular-nums ${output.timedOut ? "text-rose-400" : output.error ? "text-rose-400" : "text-emerald-400"}`}>
                {output.timedOut ? `시간 초과 (${problem.timeLimitMs / 1000}초)` : `${output.error ? "에러" : "완료"} · ${output.timeMs}ms`}
              </span>
            ) : null}
          </span>
          <pre
            aria-label="실행 결과"
            aria-live="polite"
            className="min-h-[8rem] flex-1 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-stone-800 bg-stone-950 p-2 font-mono text-[13px] text-stone-100"
          >
            {running ? <span className="text-stone-500">실행 중…</span> : output ? (
              <>
                {output.stdout}
                {output.error ? <span className="text-rose-300">{(output.stdout ? "\n" : "") + output.error}</span> : null}
                {!output.stdout && !output.error && !output.timedOut ? <span className="text-stone-500">(출력 없음)</span> : null}
              </>
            ) : (
              <span className="text-stone-600">여기에 결과가 나와요</span>
            )}
          </pre>
        </div>
      </div>
      {help ? (
        <div className="mt-2 flex flex-wrap items-start gap-2 rounded-lg border border-rose-900/60 bg-rose-950/30 p-2 text-xs text-rose-200">
          <p className="flex-1">
            <span className="font-semibold">{help.type}</span>
            {help.line ? <span className="tabular-nums"> · {help.line}번 줄</span> : null} — {help.advice[0] ?? help.message}
          </p>
          {onErrorHelp ? (
            <button type="button" onClick={onErrorHelp} className="shrink-0 text-sky-300 hover:text-sky-200">
              에러 도움 받기 →
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function Pre({ children, label, tone }: { children: string; label?: string; tone?: "error" }) {
  return (
    <div>
      {label ? <div className="mb-1 text-xs font-medium text-stone-500">{label}</div> : null}
      <pre
        className={`max-h-64 overflow-auto rounded-lg border p-3 font-mono text-[13px] leading-5 whitespace-pre ${
          tone === "error" ? "border-rose-900/60 bg-rose-950/30 text-rose-200" : "border-stone-800 bg-stone-950 text-stone-200"
        }`}
      >
        {children}
      </pre>
    </div>
  );
}

export function VerdictBadge({ verdict }: { verdict: TestResult["verdict"] }) {
  const tone =
    verdict === "AC" ? "bg-emerald-500/15 text-emerald-300" : verdict === "PENDING" ? "bg-stone-700 text-stone-300" : "bg-rose-500/15 text-rose-300";
  return <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${tone}`}>{VERDICT_LABEL[verdict]}</span>;
}

export function ExampleResults({ results }: { results: TestResult[] }) {
  return (
    <div className="space-y-2">
      {results.map((r) => (
        <div key={r.index} className="rounded-xl border border-stone-800 bg-stone-900/60 p-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-stone-300">예제 {r.index + 1}</span>
            <VerdictBadge verdict={r.verdict} />
            <span className="ml-auto text-xs text-stone-500 tabular-nums">{r.timeMs}ms</span>
          </div>
          {r.verdict !== "AC" ? (
            <div className="mt-2 space-y-2">
              {r.verdict === "WA" ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Pre label="기대 출력">{r.expected ?? ""}</Pre>
                  <Pre label="내 출력">{r.actual || "(출력 없음)"}</Pre>
                </div>
              ) : null}
              {r.error ? <Pre label="에러" tone="error">{r.error}</Pre> : null}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
