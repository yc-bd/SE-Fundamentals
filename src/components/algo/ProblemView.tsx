"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LEVELS, LEVEL_ORDER, PATH_PROBLEMS, getProblem, nextProblem, stepLabel } from "@/games/algo/levels";
import { ANATOMY } from "@/games/algo/anatomy";
import { OPTIMAL } from "@/games/algo/optimal";
import { fnDraftKey, starterOf, type CaseVerdict } from "@/games/algo/fn";
import type { Problem } from "@/games/algo/types";
import {
  getAlgoProgress,
  getServerAlgoProgress,
  recordSubmission,
  revealUpTo,
  saveDraft,
  subscribeAlgo,
  type AlgoProgress,
} from "@/lib/algoStorage";
import { Visualizer } from "./Visualizer";
import { getViz } from "@/games/algo/viz";
import { isOffPath, nextNode } from "@/games/algo/path";
import PracticeLinks from "./PracticeLinks";
import TopStats from "./TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { XP, streak } from "@/games/algo/gamify";
import { Pre } from "./JudgeUI";
import StuckHelper, { type StuckMode } from "./StuckHelper";
import { bootRunner } from "./pyRunner";
import FnStatement from "./solve/FnStatement";
import { LockedSolution, StepHints } from "./solve/Guide";
import SolveLayout from "./solve/SolveLayout";
import SolvePanel from "./solve/SolvePanel";
import { firstFailure, taskOf, useSolve } from "./solve/useSolve";

type Tab = "concept" | "problem" | "hints" | "solution" | "stuck";
const TABS: { id: Tab; label: string }[] = [
  { id: "concept", label: "① 개념" },
  { id: "problem", label: "② 문제" },
  { id: "hints", label: "③ 힌트" },
  { id: "solution", label: "④ 해설" },
  { id: "stuck", label: "막혔어요" },
];

const STUCK_MODE: Partial<Record<CaseVerdict, StuckMode>> = { wrong: "wrong", time: "slow", error: "error" };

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
    return <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6">{header}</main>;
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6">
      {header}
      <Workspace key={id} problem={problem} progress={progress} />
    </main>
  );
}

function Workspace({ problem, progress }: { problem: Problem; progress: AlgoProgress }) {
  const id = problem.id;
  const draft = fnDraftKey(id);
  const solved = progress.solved.includes(id);
  const task = useMemo(() => taskOf(problem), [problem]);
  const [tab, setTab] = useState<Tab>(solved || progress.lessons.includes(id) ? "problem" : "concept");
  const [celebrate, setCelebrate] = useState<number | null>(null);
  const [code, setCode] = useState(progress.drafts[draft] ?? starterOf(task.spec));
  const saveTimer = useRef<number | undefined>(undefined);
  const [stuckMode, setStuckMode] = useState<StuckMode | null>(null);
  const solve = useSolve({
    task,
    code,
    onSubmit: (ok) => {
      saveDraft(draft, code);
      const gained = recordSubmission(id, ok, XP.solve(problem.level));
      if (gained > 0) setCelebrate(gained);
    },
  });

  const bad = firstFailure(solve.report);
  const recommended = bad?.verdict ? (STUCK_MODE[bad.verdict] ?? null) : null;
  const lastError = solve.report?.results.find((r) => r.out.error)?.out.error ?? null;

  const onCode = (next: string) => {
    setCode(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveDraft(draft, next), 400);
  };
  const openStuck = () => {
    setStuckMode(recommended);
    setTab("stuck");
  };

  return (
    <>
      {celebrate !== null ? <Celebration problem={problem} xp={celebrate} progress={progress} onClose={() => setCelebrate(null)} /> : null}
      <SolveLayout
        tabs={TABS.map((t) => ({ ...t, dot: t.id === "stuck" && !!recommended }))}
        tab={tab}
        onTab={setTab}
        left={
          <>
            {tab === "concept" ? <ConceptTab problem={problem} onNext={() => setTab("problem")} /> : null}
            {tab === "problem" ? (
              <FnStatement spec={task.spec} examples={task.examples}>
                <PracticeLinks id={id} />
              </FnStatement>
            ) : null}
            {tab === "hints" ? (
              <>
                <StepHints spec={task.spec} opened={progress.revealed[id] ?? 0} onOpen={(n) => revealUpTo(id, n)} />
                <button type="button" onClick={() => setTab("solution")} className="text-sm font-medium text-amber-400 hover:text-amber-300">
                  해설 보기 →
                </button>
              </>
            ) : null}
            {tab === "stuck" ? (
              <StuckHelper
                problem={problem}
                example={task.examples[0]}
                code={code}
                mode={stuckMode ?? recommended}
                recommended={recommended}
                lastError={lastError}
                onMode={setStuckMode}
                onUseInput={solve.addCase}
              />
            ) : null}
            {tab === "solution" ? (
              <>
                <LockedSolution spec={task.spec} example={task.examples[0]} open={solved} complexity={problem.solution.complexity} />
                <DeepDive problem={problem} />
              </>
            ) : null}
          </>
        }
        right={
          <SolvePanel
            solve={solve}
            code={code}
            onCode={onCode}
            afterPass={<Passed problem={problem} solvedIds={progress.solved} />}
            afterFail={
              <button type="button" onClick={openStuck} className="rounded-lg border border-sky-700/70 bg-sky-950/30 px-3 py-1.5 text-sm font-medium text-sky-200 hover:border-sky-500">
                막힌 원인 찾기 →
              </button>
            }
          />
        }
      />
    </>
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

/** For a second reading: naive vs optimal, and where the time complexity comes from. */
function DeepDive({ problem }: { problem: Problem }) {
  const o = OPTIMAL[problem.id];
  return (
    <details className="group rounded-xl border border-stone-700 bg-stone-950/40 p-4">
      <summary className="cursor-pointer list-none text-sm font-semibold text-stone-200 select-none">
        <span className="mr-1 inline-block transition-transform group-open:rotate-90">▸</span>
        더 깊이 보기: 느린 풀이와 빠른 풀이
        <span className="ml-2 text-xs font-normal text-stone-500">(시간 복잡도까지, 익숙해진 뒤에 봐도 돼요)</span>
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

/** Under a full score: what opened and where to go. */
function Passed({ problem, solvedIds }: { problem: Problem; solvedIds: string[] }) {
  const next = nextProblem(problem.id);
  const nextOpen = !!next;
  // The last problem may wait: say so when only that one is left.
  const left = PATH_PROBLEMS.filter((p) => p.level === problem.level && !solvedIds.includes(p.id)).length;
  const upper = left === 1 ? LEVELS.find((l) => l.level === LEVEL_ORDER[LEVEL_ORDER.indexOf(problem.level) + 1]) : undefined;
  const link = "inline-block text-sm font-semibold text-amber-400 hover:text-amber-300";
  return (
    <div className="space-y-2">
      <p className="text-stone-400">해설 탭의 정답 코드와 내 코드를 비교해 보세요.</p>
      {upper ? (
        <p className="text-amber-200">
          🔓 <span className="tabular-nums">{stepLabel(upper.level)}</span> &apos;{upper.name}&apos;도 열렸어요. 이 단계의 남은 한 문제는 나중에 풀어도 돼요.
        </p>
      ) : null}
      {next ? (
        nextOpen ? (
          <Link href={`/dsa/${next.id}`} className={link}>
            다음 문제 · {next.id} {next.title} →
          </Link>
        ) : (
          <Link href="/dsa/path" className={link}>
            {problem.level === 1 ? "학습 경로에서 이어 가기 →" : "이 단계의 남은 문제를 풀면 다음 단계가 열려요 →"}
          </Link>
        )
      ) : (
        <p className="font-semibold text-amber-300">{PATH_PROBLEMS.every((p) => solvedIds.includes(p.id)) ? "코테 문제를 모두 해결했어요. 이제 학습 경로의 실전 마무리로 가요!" : "학습 경로에 남겨 둔 문제가 있어요."}</p>
      )}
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
