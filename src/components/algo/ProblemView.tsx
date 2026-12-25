"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LEVELS, LEVEL_ORDER, PATH_PROBLEMS, getProblem, nextProblem, stepLabel } from "@/games/algo/levels";
import { ANATOMY } from "@/games/algo/anatomy";
import { OPTIMAL } from "@/games/algo/optimal";
import type { Problem, TestResult } from "@/games/algo/types";
import {
  getAlgoProgress,
  getServerAlgoProgress,
  recordSubmission,
  revealUpTo,
  saveDraft,
  subscribeAlgo,
  type AlgoProgress,
} from "@/lib/algoStorage";
import CodeEditor from "./CodeEditor";
import { Visualizer } from "./Visualizer";
import { getViz } from "@/games/algo/viz";
import { isOffPath, nextNode, unitOpen } from "@/games/algo/path";
import PracticeLinks from "./PracticeLinks";
import RunnerChip from "./RunnerChip";
import TopStats from "./TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { XP, streak } from "@/games/algo/gamify";
import { Console, ExampleResults, Pre, VerdictBadge } from "./JudgeUI";
import StuckHelper, { type StuckMode } from "./StuckHelper";
import { judge, VERDICT_TIP, type JudgeMode, type JudgeReport } from "./judge";
import {
  bootRunner,
  runPython,
  type RunOutput,
} from "./pyRunner";

type Tab = "concept" | "problem" | "hints" | "solution" | "stuck";
const TABS: { id: Tab; label: string }[] = [
  { id: "concept", label: "① 개념" },
  { id: "problem", label: "② 문제" },
  { id: "hints", label: "③ 힌트" },
  { id: "solution", label: "④ 해설" },
  { id: "stuck", label: "막혔어요" },
];

const VERDICT_MODE: Partial<Record<TestResult["verdict"], StuckMode>> = { WA: "wrong", TLE: "slow", RE: "error" };

export default function ProblemView({ id }: { id: string }) {
  const problem = getProblem(id)!;
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);

  useEffect(() => {
    bootRunner().catch(() => {});
  }, []);

  const offPath = isOffPath("solve", id);
  const level = LEVELS.find((l) => l.level === problem.level)!;
  const header = (
    <header className="space-y-1">
      <div className="flex justify-between gap-3 text-sm">
        <Link href="/dsa/path" className="text-stone-400 hover:text-stone-200">
          ← 학습 경로
        </Link>
        <TopStats compact />
        <a href="/dsa/cheatsheet" target="_blank" rel="noopener" className="text-amber-400 hover:text-amber-300">
          파이썬 Cheatsheet ↗
        </a>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-xl font-bold tracking-tight text-stone-100 sm:text-2xl">
          <span className="mr-2 tabular-nums text-amber-500">{problem.id}</span>
          {problem.title}
        </h1>
        <span className="text-sm text-stone-500">
          {offPath ? "경로 밖" : stepLabel(level.level)} · {level.name} · {level.difficulty}
        </span>
        {progress?.solved.includes(id) ? <span className="text-sm font-medium text-emerald-400">✓ 해결</span> : null}
        <span className="ml-auto self-center">
          <FavoriteButton fav={{ href: `/dsa/${problem.id}`, title: problem.title, track: "algo", label: `문제 ${problem.id}` }} />
        </span>
      </div>
    </header>
  );

  if (!progress) {
    return <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">{header}</main>;
  }

  if (!offPath && !unitOpen(problem.level, progress)) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">
        {header}
        <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 text-stone-300">
          <p className="font-medium text-stone-100">아직 잠긴 문제예요.</p>
          <p className="mt-1 text-sm text-stone-400">{problem.level === 2 ? "1단계의 네 구역이 한 단계만 남으면 열려요. 학습 경로에서 2단계부터 시작할 수도 있어요." : "학습 경로에서 바로 앞 단계의 문제가 하나만 남으면 열려요."}</p>
          <Link href="/dsa/path" className="mt-4 inline-block text-sm font-medium text-amber-400 hover:text-amber-300">
            학습 경로로 →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">
      {header}
      <Workspace key={id} problem={problem} progress={progress} />
    </main>
  );
}

function Workspace({ problem, progress }: { problem: Problem; progress: AlgoProgress }) {
  const id = problem.id;
  const solved = progress.solved.includes(id);
  const revealed = progress.revealed[id] ?? 0;
  const [tab, setTab] = useState<Tab>(solved || progress.lessons.includes(id) ? "problem" : "concept");
  const [celebrate, setCelebrate] = useState<number | null>(null);
  const [code, setCode] = useState(progress.drafts[id] ?? problem.starter);
  const [running, setRunning] = useState<{ mode: JudgeMode | "custom"; done: number; total: number } | null>(null);
  const [live, setLive] = useState<TestResult[]>([]);
  const [report, setReport] = useState<JudgeReport | null>(null);
  const [customInput, setCustomInput] = useState(problem.examples[0]?.input ?? "");
  const [customOut, setCustomOut] = useState<RunOutput | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const resultsRef = useRef<HTMLDivElement>(null);
  const customRef = useRef<HTMLTextAreaElement>(null);
  const [stuckMode, setStuckMode] = useState<StuckMode | null>(null);

  const recommended = report && report.verdict !== "AC" ? (VERDICT_MODE[report.verdict] ?? null) : customOut?.error ? "error" : null;
  const lastError = report?.results.find((r) => r.error)?.error ?? customOut?.error ?? null;

  const openStuck = (mode: StuckMode | null) => {
    setStuckMode(mode);
    setTab("stuck");
  };

  const applyInput = (input: string) => {
    setCustomInput(input);
    setCustomOut(null);
    customRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    customRef.current?.focus({ preventScroll: true });
  };

  const onCode = (next: string) => {
    setCode(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveDraft(id, next), 400);
  };

  const start = async (mode: JudgeMode) => {
    if (running) return;
    saveDraft(id, code);
    setReport(null);
    setCustomOut(null);
    setLive([]);
    setRunning({ mode, done: 0, total: 0 });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    try {
      const rep = await judge(problem, code, mode, (done, total, results) => {
        setRunning({ mode, done, total });
        setLive(results);
      });
      if (mode === "submit") {
        const gained = recordSubmission(id, rep.verdict === "AC", XP.solve(problem.level));
        if (gained > 0) setCelebrate(gained);
      }
      setReport(rep);
    } catch {
      // Load error: shown by the runner status chip.
    } finally {
      setRunning(null);
    }
  };

  const runCustom = async () => {
    if (running) return;
    setReport(null);
    setLive([]);
    setCustomOut(null);
    setRunning({ mode: "custom", done: 0, total: 1 });
    try {
      setCustomOut(await runPython(code, customInput.endsWith("\n") ? customInput : customInput + "\n", problem.timeLimitMs));
    } catch {
      // Shown by the runner status chip.
    } finally {
      setRunning(null);
    }
  };

  const resetCode = () => {
    if (code !== problem.starter && !window.confirm("작성한 코드를 지우고 시작 코드로 되돌릴까요?")) return;
    onCode(problem.starter);
  };

  return (
    <div className="grid flex-1 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {celebrate !== null ? <Celebration problem={problem} xp={celebrate} progress={progress} onClose={() => setCelebrate(null)} /> : null}
      {/* Left: learning panel */}
      <section className="flex min-h-0 min-w-0 flex-col rounded-2xl border border-stone-800 bg-stone-900/60">
        <nav className="flex gap-1 overflow-x-auto border-b border-stone-800 p-2" aria-label="학습 단계">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`flex-1 whitespace-nowrap rounded-lg px-1.5 py-1.5 text-[13px] font-medium transition-colors sm:px-2 sm:text-sm ${
                tab === t.id
                  ? t.id === "stuck"
                    ? "bg-sky-500 text-stone-950"
                    : "bg-amber-500 text-stone-950"
                  : t.id === "stuck"
                    ? "text-sky-300 hover:bg-stone-800"
                    : "text-stone-400 hover:bg-stone-800 hover:text-stone-200"
              }`}
            >
              {t.label}
              {t.id === "stuck" && recommended && tab !== "stuck" ? <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-sky-400 align-middle" /> : null}
            </button>
          ))}
        </nav>
        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-[15px] sm:p-5 leading-7 text-stone-300 lg:max-h-[calc(100vh-11rem)]">
          {tab === "concept" ? <ConceptTab problem={problem} onNext={() => setTab("problem")} /> : null}
          {tab === "problem" ? <ProblemTab problem={problem} /> : null}
          {tab === "hints" ? <HintsTab problem={problem} revealed={revealed} onSolution={() => setTab("solution")} /> : null}
          {tab === "stuck" ? (
            <StuckHelper
              problem={problem}
              code={code}
              mode={stuckMode ?? recommended}
              recommended={recommended}
              lastError={lastError}
              onMode={setStuckMode}
              onUseInput={applyInput}
            />
          ) : null}
          {tab !== "solution" && tab !== "stuck" ? <OptimalCard key={tab} problem={problem} /> : null}
          {tab === "solution" ? <SolutionTab problem={problem} /> : null}
        </div>
      </section>

      {/* Right: editor + judge */}
      <section className="flex min-h-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <RunnerChip />
          <span className="text-xs text-stone-500">
            Python 3 · 테스트당 <span className="tabular-nums">{problem.timeLimitMs / 1000}</span>초 · Ctrl+Enter 실행 · Ctrl+Shift+Enter 예제 채점
          </span>
        </div>
        <div className="h-[22rem] lg:h-[calc(100vh-30rem)] lg:min-h-[18rem]">
          <CodeEditor value={code} onChange={onCode} onRun={runCustom} onRunAlt={() => start("examples")} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runCustom}
            disabled={!!running}
            title="Ctrl+Enter"
            className="rounded-lg border border-amber-600/70 bg-stone-800 px-4 py-2 text-sm font-semibold text-amber-300 hover:border-amber-400 disabled:opacity-50"
          >
            {running?.mode === "custom" ? "실행 중…" : "▶ 실행"}
          </button>
          <button
            type="button"
            onClick={() => start("examples")}
            disabled={!!running}
            title="Ctrl+Shift+Enter"
            className="rounded-lg border border-stone-600 bg-stone-800 px-4 py-2 text-sm font-medium text-stone-100 hover:border-stone-400 disabled:opacity-50"
          >
            예제 채점
          </button>
          <button
            type="button"
            onClick={() => start("submit")}
            disabled={!!running}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
          >
            제출 · 채점
          </button>
          <button
            type="button"
            onClick={resetCode}
            disabled={!!running}
            className="ml-auto rounded-lg px-3 py-2 text-sm text-stone-500 hover:text-stone-300 disabled:opacity-50"
          >
            시작 코드로
          </button>
        </div>

        <Console
          problem={problem}
          input={customInput}
          onInput={setCustomInput}
          output={customOut}
          running={running?.mode === "custom"}
          onRun={runCustom}
          onErrorHelp={() => openStuck("error")}
          inputRef={customRef}
        />

        <div ref={resultsRef} className="space-y-3">
          {running && running.mode !== "custom" ? (
            <div className="rounded-xl border border-stone-700 bg-stone-900/70 p-3 text-sm text-stone-300">
              {running.total === 0 ? "준비 중…" : (
                <>
                  {running.mode === "submit" ? "채점 중" : "예제 채점 중"}{" "}
                  <span className="tabular-nums">
                    {running.done} / {running.total}
                  </span>
                </>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-800">
                <div
                  className="h-full bg-amber-500 transition-[width]"
                  style={{ width: `${running.total ? (running.done / running.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ) : null}
          {report ? <ReportView problem={problem} report={report} solvedIds={progress.solved} onStuck={openStuck} /> : null}
          {!report && live.length > 0 ? <ExampleResults results={live.filter((r) => r.input !== undefined)} /> : null}
        </div>
      </section>
    </div>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((t, i) => (
        <p key={i}>{t}</p>
      ))}
    </>
  );
}

function ConceptTab({ problem, onNext }: { problem: Problem; onNext: () => void }) {
  const anim = getViz(problem.id);
  return (
    <>
      <h2 className="text-lg font-semibold text-amber-400">{problem.concept.title}</h2>
      {anim ? <Visualizer key={problem.id} anim={anim} /> : null}
      <Paragraphs items={problem.concept.body} />
      {problem.concept.code ? <Pre label="예시 코드">{problem.concept.code}</Pre> : null}
      <button type="button" onClick={onNext} className="text-sm font-medium text-amber-400 hover:text-amber-300">
        이해했어요, 문제 보기 →
      </button>
    </>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-stone-100">{title}</h3>
      <div className="space-y-1">
        <Paragraphs items={items} />
      </div>
    </div>
  );
}

function ProblemTab({ problem }: { problem: Problem }) {
  return (
    <>
      <Section title="문제" items={problem.statement} />
      <Section title="입력" items={problem.input} />
      <Section title="출력" items={problem.output} />
      <div>
        <h3 className="mb-1 text-sm font-semibold text-stone-100">제약</h3>
        <ul className="list-disc space-y-0.5 pl-5 tabular-nums">
          {problem.constraints.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
      {problem.examples.map((ex, i) => (
        <div key={i} className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <Pre label={`예제 입력 ${i + 1}`}>{ex.input}</Pre>
            <Pre label={`예제 출력 ${i + 1}`}>{ex.output}</Pre>
          </div>
          {ex.note ? <p className="text-sm text-stone-400">{ex.note}</p> : null}
        </div>
      ))}
      <PracticeLinks id={problem.id} />
    </>
  );
}

const HINT_LABEL = ["방향", "핵심 아이디어", "구현"];

function HintsTab({ problem, revealed, onSolution }: { problem: Problem; revealed: number; onSolution: () => void }) {
  return (
    <>
      <p className="text-sm text-stone-400">
        막혔다면 힌트를 하나씩 열어 보세요. 하나 열 때마다 다시 스스로 풀어 보는 게 실력을 가장 빨리 늘려요.
      </p>
      <ol className="space-y-3">
        {problem.hints.map((h, i) => {
          const open = i < revealed;
          return (
            <li key={i} className="rounded-xl border border-stone-800 bg-stone-950/40 p-3">
              <div className="mb-1 text-xs font-semibold text-amber-500">
                힌트 {i + 1} · {HINT_LABEL[i]}
              </div>
              {open ? (
                h.includes("\n") ? (
                  <pre className="overflow-x-auto font-mono text-[13px] leading-5 whitespace-pre text-stone-200">{h}</pre>
                ) : (
                  <p>{h}</p>
                )
              ) : i === revealed ? (
                <button
                  type="button"
                  onClick={() => revealUpTo(problem.id, i + 1)}
                  className="text-sm font-medium text-amber-400 hover:text-amber-300"
                >
                  힌트 {i + 1} 열기
                </button>
              ) : (
                <p className="text-sm text-stone-600">앞 힌트를 먼저 열어 주세요.</p>
              )}
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={onSolution} className="text-sm font-medium text-amber-400 hover:text-amber-300">
        해설 보기 →
      </button>
    </>
  );
}

function SolutionTab({ problem }: { problem: Problem }) {
  return (
    <>
      <OptimalCard problem={problem} defaultOpen />
      <Section title="풀이 과정" items={problem.solution.explain} />
      {problem.solution.pitfalls?.length ? <Section title="자주 하는 실수" items={problem.solution.pitfalls} /> : null}
    </>
  );
}

/** Naive vs optimal comparison + the optimal answer code. */
function OptimalCard({ problem, defaultOpen = false }: { problem: Problem; defaultOpen?: boolean }) {
  const o = OPTIMAL[problem.id];
  return (
    <details open={defaultOpen} className="group rounded-xl border border-amber-700/50 bg-amber-950/20 p-4">
      <summary className="cursor-pointer list-none text-sm font-semibold text-amber-300 select-none">
        <span className="mr-1 inline-block transition-transform group-open:rotate-90">▸</span>
        최적해 정답 {defaultOpen ? "" : "보기"}
        <span className="ml-2 font-mono font-normal text-amber-400/80">{problem.solution.complexity}</span>
        {defaultOpen ? null : <span className="ml-2 text-xs font-normal text-stone-500">(펼치면 답이 보여요)</span>}
      </summary>
      <div className="mt-3 space-y-3">
        {o ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs text-stone-500">
                    <th className="w-24 py-1 pr-2 font-medium" />
                    <th className="py-1 pr-2 font-medium">방법</th>
                    <th className="py-1 pr-2 font-medium">시간 복잡도</th>
                    <th className="py-1 font-medium">최대 입력에서</th>
                  </tr>
                </thead>
                <tbody className="align-top">
                  <tr className="border-t border-stone-800 text-stone-400">
                    <td className="py-2 pr-2 text-rose-300">단순 풀이</td>
                    <td className="py-2 pr-2">{o.naive.idea}</td>
                    <td className="py-2 pr-2 font-mono whitespace-nowrap">{o.naive.complexity}</td>
                    <td className="py-2 tabular-nums">{o.naive.ops}</td>
                  </tr>
                  <tr className="border-t border-stone-800 text-stone-200">
                    <td className="py-2 pr-2 font-semibold text-emerald-300">최적해</td>
                    <td className="py-2 pr-2">{o.best.idea}</td>
                    <td className="py-2 pr-2 font-mono whitespace-nowrap text-amber-300">{o.best.complexity}</td>
                    <td className="py-2 tabular-nums">{o.best.ops}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              <span className="font-semibold text-stone-100">왜 이게 최적일까?</span> {o.why}
            </p>
          </>
        ) : null}
        <Pre label="최적해 정답 코드 (Python)">{problem.solution.code}</Pre>
        <AnatomyView id={problem.id} />
        <p className="text-xs text-stone-500">
          브라우저 파이썬은 1초에 대략 수백만~천만 번 연산해요. &lsquo;최대 입력에서&rsquo; 연산 수가 1억을 넘으면 시간 초과를 의심하세요.
        </p>
      </div>
    </details>
  );
}

/** Data structures, methods and the step-by-step complexity of the answer. */
function AnatomyView({ id }: { id: string }) {
  const a = ANATOMY[id];
  if (!a) return null;
  return (
    <div className="space-y-4 border-t border-amber-800/40 pt-4">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-stone-100">이 해답이 쓰는 자료구조와 메서드</h3>
        <div className="space-y-3">
          {a.structures.map((st) => (
            <div key={st.name} className="rounded-lg border border-stone-800 bg-stone-950/50 p-3">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold text-amber-300">{st.name}</span>
                <span className="font-mono text-xs text-stone-500">{st.python}</span>
              </div>
              <p className="mt-1 text-sm text-stone-400">{st.role}</p>
              <ul className="mt-2 space-y-2">
                {st.methods.map((m) => (
                  <li key={m.call} className="text-sm">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <code className="rounded bg-stone-900 px-1.5 py-0.5 font-mono text-[12.5px] text-stone-100">{m.call}</code>
                      <span className="font-mono text-xs text-emerald-300">{m.cost}</span>
                    </div>
                    <p className="mt-0.5 text-stone-400">{m.how}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-stone-100">
          시간 복잡도가 <span className="font-mono text-amber-300">{a.total}</span>인 이유
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[26rem] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-stone-500">
                <th className="py-1 pr-2 font-medium">단계</th>
                <th className="py-1 pr-2 font-medium">비용</th>
                <th className="py-1 font-medium">왜</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {a.steps.map((st) => (
                <tr key={st.step} className="border-t border-stone-800">
                  <td className="py-2 pr-2 text-stone-200">{st.step}</td>
                  <td className="py-2 pr-2 font-mono whitespace-nowrap text-amber-300">{st.cost}</td>
                  <td className="py-2 text-stone-400">{st.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 rounded-lg bg-stone-950/60 p-3 text-sm">
          <span className="font-semibold text-stone-100">합치면</span> {a.sum}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          공간 복잡도: <span className="font-mono">{a.space}</span>
        </p>
      </div>
    </div>
  );
}

function ReportView({
  problem,
  report,
  solvedIds,
  onStuck,
}: {
  problem: Problem;
  report: JudgeReport;
  solvedIds: string[];
  onStuck: (mode: StuckMode | null) => void;
}) {
  const stuckButton = (
    <button
      type="button"
      onClick={() => onStuck(report.verdict === "AC" ? null : (VERDICT_MODE[report.verdict] ?? null))}
      className="rounded-lg border border-sky-700/70 bg-sky-950/30 px-3 py-1.5 text-sm font-medium text-sky-200 hover:border-sky-500"
    >
      막힌 원인 찾기 →
    </button>
  );
  const examples = report.results.filter((r) => r.input !== undefined);
  const failed = report.results.find((r) => r.verdict !== "AC");
  const next = nextProblem(problem.id);
  const nextOpen = next ? next.level === problem.level || unitOpen(next.level, getAlgoProgress()) : false;
  // The last problem may wait: say so when only that one is left.
  const left = PATH_PROBLEMS.filter((p) => p.level === problem.level && !solvedIds.includes(p.id)).length;
  const upper = left === 1 ? LEVELS.find((l) => l.level === LEVEL_ORDER[LEVEL_ORDER.indexOf(problem.level) + 1]) : undefined;
  const maxTime = Math.max(0, ...report.results.map((r) => r.timeMs ?? 0));

  if (report.mode === "examples") {
    return (
      <div className="space-y-2">
        <p className="text-sm text-stone-300">
          {report.verdict === "AC" ? "예제를 모두 통과했어요. 이제 제출해서 숨겨진 테스트로 채점받아 보세요." : "예제에서 다른 결과가 나왔어요."}
        </p>
        <ExampleResults results={examples} />
        {report.verdict !== "AC" ? stuckButton : null}
      </div>
    );
  }

  if (report.verdict === "AC") {
    return (
      <div className="space-y-3 rounded-xl border border-emerald-700/60 bg-emerald-950/30 p-4">
        <p className="text-lg font-semibold text-emerald-300">맞았습니다! 🎉</p>
        <p className="text-sm text-stone-300">
          테스트 <span className="tabular-nums">{report.total}</span>개 모두 통과 · 가장 오래 걸린 테스트{" "}
          <span className="tabular-nums">{maxTime}ms</span>
        </p>
        <p className="text-sm text-stone-400">
          해설 탭에서 다른 풀이와 시간 복잡도(<span className="font-mono text-amber-300">{problem.solution.complexity}</span>)를 비교해 보세요.
        </p>
        {upper ? (
          <p className="text-sm text-amber-200">
            🔓 <span className="tabular-nums">{stepLabel(upper.level)}</span> &apos;{upper.name}&apos;도 열렸어요. 이 단계의 남은 한 문제는 나중에 풀어도 돼요.
          </p>
        ) : null}
        {next ? (
          nextOpen ? (
            <Link href={`/dsa/${next.id}`} className="inline-block text-sm font-semibold text-amber-400 hover:text-amber-300">
              다음 문제 · {next.id} {next.title} →
            </Link>
          ) : (
            <Link href="/dsa/path" className="inline-block text-sm font-semibold text-amber-400 hover:text-amber-300">
              {problem.level === 1 ? "학습 경로에서 이어 가기 →" : "이 단계의 남은 문제를 풀면 다음 단계가 열려요 →"}
            </Link>
          )
        ) : (
          <p className="text-sm font-semibold text-amber-300">{PATH_PROBLEMS.every((p) => solvedIds.includes(p.id)) ? "코테 문제를 모두 해결했어요. 이제 학습 경로의 실전 마무리로 가요!" : "학습 경로에 남겨 둔 문제가 있어요."}</p>
        )}
      </div>
    );
  }

  const hiddenIndex = failed && failed.input === undefined ? failed.index - problem.examples.length + 1 : null;
  return (
    <div className="space-y-3 rounded-xl border border-rose-800/60 bg-rose-950/20 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <VerdictBadge verdict={report.verdict} />
        <span className="text-sm text-stone-300">
          {hiddenIndex ? (
            <>
              숨겨진 테스트 <span className="tabular-nums">#{hiddenIndex}</span>에서 멈췄어요
            </>
          ) : (
            <>예제 {failed!.index + 1}에서 멈췄어요</>
          )}{" "}
          <span className="text-stone-500 tabular-nums">
            ({report.results.length - 1} / {report.total} 통과)
          </span>
        </span>
      </div>
      {report.verdict !== "PENDING" ? (
        <p className="text-sm text-stone-400">{VERDICT_TIP[report.verdict]}</p>
      ) : null}
      {failed?.input !== undefined ? <ExampleResults results={[failed!]} /> : failed?.error ? <Pre label="에러" tone="error">{failed.error}</Pre> : null}
      {hiddenIndex ? (
        <p className="text-xs text-stone-500">숨겨진 테스트의 입력은 공개하지 않아요. 대신 막힘 도우미가 작은 반례를 찾아 줄 수 있어요.</p>
      ) : null}
      {stuckButton}
    </div>
  );
}

function Celebration({ problem, xp, progress, onClose }: { problem: Problem; xp: number; progress: AlgoProgress; onClose: () => void }) {
  const next = nextNode(`solve:${problem.id}`, progress);
  const s = streak(progress.days);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-stone-950/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="문제 해결">
      <div className="w-full max-w-sm space-y-5 rounded-3xl border border-amber-700/60 bg-stone-900 p-6 text-center shadow-2xl">
        <p className="text-6xl">🎉</p>
        <div>
          <h2 className="text-2xl font-bold text-amber-300">문제 해결!</h2>
          <p className="mt-1 text-stone-400">
            {problem.id} {problem.title}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-stone-800 bg-stone-950 py-3">
            <div className="text-xs text-stone-500">얻은 XP</div>
            <div className="text-xl font-bold tabular-nums text-amber-300">+{xp}</div>
          </div>
          <div className="rounded-2xl border border-stone-800 bg-stone-950 py-3">
            <div className="text-xs text-stone-500">연속</div>
            <div className="text-xl font-bold tabular-nums text-orange-400">🔥 {s.count}</div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Link
            href={next?.href ?? "/dsa/path"}
            className="rounded-2xl border-b-4 border-amber-700 bg-amber-500 py-3 font-bold text-stone-950 hover:bg-amber-400"
          >
            {next ? `계속: ${next.kind === "quiz" ? `${next.ref} 퀴즈` : next.title}` : "학습 경로로"}
          </Link>
          <button type="button" onClick={onClose} className="py-2 text-sm text-stone-400 hover:text-stone-200">
            내 코드 다시 보기
          </button>
        </div>
      </div>
    </div>
  );
}
