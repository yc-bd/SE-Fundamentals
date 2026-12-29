"use client";

import { useMemo, useState } from "react";
import { getTopic, topicBoss, type Difficulty, type Problem } from "@/games/algo/data/curriculum";
import { XP as GAME_XP } from "@/games/algo/gamify";
import { recordTrainSolve, type TrainTimer } from "@/lib/algoStorage";
import SolvePanel from "../solve/SolvePanel";
import { taskOf, useSolve } from "../solve/useSolve";
import TimerBar from "./TimerBar";
import { NextButton } from "./bits";

const XP: Record<Difficulty, number> = { 쉬움: 15, 보통: 20, 어려움: 30 };

/** Step 3, writing side: timer, plan, editor and grading. */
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
  const task = useMemo(() => taskOf(problem), [problem]);
  const [gained, setGained] = useState(0);
  const isBoss = topicBoss(getTopic(problem.topic)!)?.id === problem.id;
  const solve = useSolve({
    task,
    code,
    onSubmit: (ok) => {
      if (!ok) return;
      setGained(recordTrainSolve(problem.id, isBoss ? GAME_XP.boss : XP[problem.difficulty]));
      onSolved();
    },
  });

  const notes = plan.trim();
  // The plan goes inside the function, as comments to fill in one by one.
  const comments = notes ? notes.split("\n").map((l) => `    # ${l}\n`).join("") : "";
  const addPlan = () => {
    const at = code.search(/^def solution\(.*\n/m);
    const body = at < 0 ? 0 : code.indexOf("\n", at) + 1;
    onCode(code.slice(0, body) + comments + code.slice(body));
  };

  return (
    <div className="space-y-3">
      <TimerBar id={problem.id} timer={timer} />
      {notes ? (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-stone-800 bg-stone-900/60 px-3 py-2">
          <pre className="min-w-0 overflow-x-auto font-mono text-[13px] leading-6 text-stone-300">{notes}</pre>
          {code.includes(comments) ? null : (
            <button type="button" onClick={addPlan} className="shrink-0 text-xs leading-6 text-amber-300 hover:text-amber-200">
              주석으로 넣기
            </button>
          )}
        </div>
      ) : null}
      <SolvePanel
        solve={solve}
        code={code}
        onCode={onCode}
        fill={false}
        reveal
        afterPass={
          <div className="space-y-3">
            {isBoss || gained ? (
              <p className="font-semibold text-amber-300 tabular-nums">
                {isBoss ? "👾 챕터 보스 격파! " : "🎉 "}
                {gained ? `+${gained} XP` : ""}
              </p>
            ) : null}
            <NextButton onClick={onNote}>4줄로 정리하기</NextButton>
          </div>
        }
      />
    </div>
  );
}
