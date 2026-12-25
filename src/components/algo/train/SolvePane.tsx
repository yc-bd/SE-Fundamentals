"use client";

import { useRef, useState } from "react";
import { getTopic, topicBoss, type Difficulty, type Problem } from "@/games/algo/data/curriculum";
import { XP as GAME_XP } from "@/games/algo/gamify";
import { recordTrainSolve, type TrainTimer } from "@/lib/algoStorage";
import CodeEditor from "../CodeEditor";
import { Console, ExampleResults, Pre, VerdictBadge } from "../JudgeUI";
import RunnerChip from "../RunnerChip";
import { VERDICT_TIP, judge, type JudgeMode, type JudgeReport } from "../judge";
import { runPython, type RunOutput } from "../pyRunner";
import TimerBar from "./TimerBar";
import { NextButton } from "./bits";

const XP: Record<Difficulty, number> = { 쉬움: 15, 보통: 20, 어려움: 30 };

/** Step 3, writing side: timer, plan, editor, grading and a free runner. */
export default function SolvePane({
  problem,
  timer,
  plan,
  code,
  onCode,
  onSolved,
  onNote,
}: {
  problem: Problem;
  timer: TrainTimer | null;
  plan: string;
  code: string;
  onCode: (v: string) => void;
  onSolved: () => void;
  onNote: () => void;
}) {
  const [running, setRunning] = useState<{ mode: JudgeMode | "custom"; done: number; total: number } | null>(null);
  const [report, setReport] = useState<JudgeReport | null>(null);
  const [gained, setGained] = useState(0);
  const [input, setInput] = useState(problem.examples[0].input);
  const [output, setOutput] = useState<RunOutput | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const clear = () => {
    setReport(null);
    setOutput(null);
  };
  const run = async () => {
    if (running) return;
    clear();
    setRunning({ mode: "custom", done: 0, total: 1 });
    try {
      setOutput(await runPython(code, input.endsWith("\n") ? input : `${input}\n`, problem.timeLimitMs));
    } catch {
      // Load error: shown by the runner chip.
    } finally {
      setRunning(null);
    }
  };
  const isBoss = topicBoss(getTopic(problem.topic)!)?.id === problem.id;
  const rewardXp = isBoss ? GAME_XP.boss : XP[problem.difficulty];

  const start = async (mode: JudgeMode) => {
    if (running) return;
    clear();
    setRunning({ mode, done: 0, total: 0 });
    try {
      const rep = await judge(problem, code, mode, (done, total) => setRunning({ mode, done, total }));
      if (mode === "submit" && rep.verdict === "AC") {
        setGained(recordTrainSolve(problem.id, rewardXp));
        onSolved();
      }
      setReport(rep);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "nearest" }));
    } catch {
      // Load error: shown by the runner chip.
    } finally {
      setRunning(null);
    }
  };

  const notes = plan.trim();
  const comments = notes ? `${notes.split("\n").map((l) => `# ${l}`).join("\n")}\n` : "";
  const button = "rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50";
  const quiet = `${button} border border-stone-600 text-stone-100 hover:border-stone-400`;

  return (
    <div className="space-y-3">
      <TimerBar id={problem.id} timer={timer} />
      {notes ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-stone-800 bg-stone-900/60 px-3 py-2">
          <pre className="min-w-0 overflow-x-auto font-mono text-[13px] leading-6 text-stone-300">{notes}</pre>
          {code.includes(comments) ? null : (
            <button type="button" onClick={() => onCode(code === problem.starter ? code + comments : comments + code)} className="shrink-0 text-xs leading-6 text-amber-300 hover:text-amber-200">
              주석으로 넣기
            </button>
          )}
        </div>
      ) : null}
      <div className="h-[22rem]">
        <CodeEditor value={code} onChange={onCode} onRun={run} onRunAlt={() => start("examples")} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={run} disabled={!!running} title="Ctrl+Enter" className={quiet}>
          {running?.mode === "custom" ? "실행 중…" : "실행"}
        </button>
        <button type="button" onClick={() => start("examples")} disabled={!!running} title="Ctrl+Shift+Enter" className={quiet}>
          예제 채점
        </button>
        <button type="button" onClick={() => start("submit")} disabled={!!running} className={`${button} bg-amber-500 text-stone-950 hover:bg-amber-400`}>
          제출
        </button>
        <span className="ml-auto">
          <RunnerChip />
        </span>
      </div>
      <div ref={resultRef} className="space-y-3" aria-live="polite">
        {running && running.mode !== "custom" ? (
          <p className="text-sm text-stone-400 tabular-nums">{running.total ? `채점 중 ${running.done} / ${running.total}` : "준비 중"}</p>
        ) : null}
        {report ? <Report report={report} examples={problem.examples.length} gained={gained} isBoss={isBoss} onNote={onNote} /> : null}
      </div>
      <Console problem={problem} input={input} onInput={setInput} output={output} running={running?.mode === "custom"} onRun={run} inputRef={inputRef} />
    </div>
  );
}

function Report({ report, examples, gained, isBoss, onNote }: { report: JudgeReport; examples: number; gained: number; isBoss: boolean; onNote: () => void }) {
  const failed = report.results.find((r) => r.verdict !== "AC");
  if (report.mode === "examples") {
    return (
      <>
        <p className="text-sm text-stone-300">{failed ? "예제에서 다른 결과가 나왔어요." : "예제를 모두 통과했어요. 이제 제출해 보세요."}</p>
        <ExampleResults results={report.results} />
      </>
    );
  }
  if (!failed) {
    return (
      <div className="space-y-3 rounded-xl border border-emerald-700 bg-emerald-950/30 p-4">
        <p className="font-semibold text-emerald-300">
          {isBoss ? "👾 챕터 보스 격파! " : ""}맞았습니다! 테스트 <span className="tabular-nums">{report.total}</span>개를 모두 통과했어요.
          {gained ? <span className="ml-2 text-amber-300 tabular-nums">+{gained} XP</span> : null}
        </p>
        <NextButton onClick={onNote}>4줄로 정리하기</NextButton>
      </div>
    );
  }
  return (
    <div className="space-y-3 rounded-xl border border-rose-800 bg-rose-950/20 p-4 text-sm text-stone-300">
      <p className="flex flex-wrap items-center gap-2">
        <VerdictBadge verdict={failed.verdict} />
        <span className="tabular-nums">{failed.index < examples ? `예제 ${failed.index + 1}번에서 멈췄어요.` : `숨겨진 테스트 ${failed.index - examples + 1}번에서 멈췄어요.`}</span>
      </p>
      {failed.verdict === "PENDING" || failed.verdict === "AC" ? null : <p className="text-stone-400">{VERDICT_TIP[failed.verdict]}</p>}
      {failed.input !== undefined ? <ExampleResults results={[failed]} /> : failed.error ? <Pre label="에러" tone="error">{failed.error}</Pre> : null}
    </div>
  );
}
