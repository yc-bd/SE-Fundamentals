"use client";

import { useState } from "react";
import { demoOf, notesOf, wordsOf, type FnCase, type FnSpec } from "@/games/algo/fn";
import { TraceButton } from "../TraceDialog";
import LineByLineCode from "../train/LineByLineCode";
import { Part, Rich } from "./FnStatement";

/** The solution as small steps, opened one at a time so the learner can try after each. */
export function StepHints({ spec, opened, onOpen }: { spec: FnSpec; opened: number; onOpen: (n: number) => void }) {
  const total = spec.steps.length;
  const shown = Math.min(opened, total);
  return (
    <Part title="풀이 순서 한 단계씩">
      <p className="text-sm text-stone-400">한 단계를 열었으면 먼저 코드로 옮겨 보세요. 그래도 막히면 다음 단계를 열어요.</p>
      <ol className="space-y-2">
        {spec.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="flex gap-3 rounded-xl border border-stone-800 bg-stone-950/40 px-3 py-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-amber-500 text-xs font-bold text-stone-950 tabular-nums">{i + 1}</span>
            <span className="min-w-0">
              <Rich>{s}</Rich>
            </span>
          </li>
        ))}
      </ol>
      {shown < total ? (
        <button type="button" onClick={() => onOpen(shown + 1)} className="w-full rounded-xl border border-amber-700/70 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-950/40">
          {shown + 1}단계 열기 <span className="font-normal text-stone-500 tabular-nums">({shown} / {total})</span>
        </button>
      ) : (
        <p className="text-sm text-stone-400">모든 단계를 봤어요. 이 순서대로 코드를 써 보고, 막히면 해설에서 정답 코드를 확인하세요.</p>
      )}
    </Part>
  );
}

/** 해설: the idea in plain words, the steps, the words used, every line of code, a run with real values and common mistakes. */
export function Solution({ spec, example, complexity }: { spec: FnSpec; example?: FnCase; complexity?: string }) {
  const words = wordsOf(spec.answer);
  const call = example ? demoOf(spec, example) : null;
  return (
    <div className="space-y-5 text-[15px] leading-7 text-stone-300">
      <Part title="쉽게 말하면">
        <p className="rounded-xl bg-amber-950/30 px-3 py-2.5 text-stone-100">
          <Rich>{spec.easy}</Rich>
        </p>
      </Part>
      <Part title="풀이 순서">
        <ol className="list-decimal space-y-1.5 pl-5">
          {spec.steps.map((s, i) => (
            <li key={i}>
              <Rich>{s}</Rich>
            </li>
          ))}
        </ol>
      </Part>
      {words.length ? (
        <Part title="코드에 나온 말">
          <details className="group rounded-xl border border-stone-800 bg-stone-950/40 px-3 py-2.5">
            <summary className="cursor-pointer text-sm font-semibold text-amber-300">처음 보는 말이 있으면 열어 보세요 ({words.length}개)</summary>
            <dl className="mt-3 space-y-2.5 text-sm leading-6">
              {words.map((w) => (
                <div key={w.word}>
                  <dt className="font-mono text-amber-200">{w.word}</dt>
                  <dd className="text-stone-300">{w.means}</dd>
                </div>
              ))}
            </dl>
          </details>
        </Part>
      ) : null}
      <Part title="정답 코드 한 줄씩">
        <p className="text-sm text-stone-400">코드 아래의 노란 글이 그 줄이 하는 일과 필요한 이유예요. 위에서부터 한 줄씩 읽어 보세요.</p>
        <LineByLineCode code={spec.answer} notes={notesOf(spec)} defaultOpen />
        {call ? (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-800 bg-stone-950/40 px-3 py-2.5">
            <TraceButton code={call} input="" label="👣 입출력 예 1로 따라가기" title="입출력 예 1을 넣고 한 줄씩 실행하기" />
            <span className="min-w-0 flex-1 basis-56 text-sm leading-6 text-stone-400">한 줄 실행될 때마다 변수에 어떤 값이 들어가는지 그림으로 볼 수 있어요.</span>
          </div>
        ) : null}
        {complexity ? (
          <p className="text-sm text-stone-400">
            걸리는 시간 <span className="font-mono text-amber-300">{complexity}</span>
          </p>
        ) : null}
      </Part>
      {spec.mistakes.length ? (
        <Part title="자주 하는 실수">
          <ul className="list-disc space-y-1 pl-5">
            {spec.mistakes.map((m, i) => (
              <li key={i}>
                <Rich>{m}</Rich>
              </li>
            ))}
          </ul>
        </Part>
      ) : null}
    </div>
  );
}

/** The solution behind a button, so it is not seen by accident. */
export function LockedSolution({ spec, example, open, complexity }: { spec: FnSpec; example?: FnCase; open: boolean; complexity?: string }) {
  const [shown, setShown] = useState(open);
  if (shown) return <Solution spec={spec} example={example} complexity={complexity} />;
  return (
    <div className="space-y-3 rounded-xl border border-stone-800 bg-stone-950/40 p-4 text-sm leading-6">
      <p>해설에는 정답 코드가 들어 있어요. 힌트를 한두 단계 열어 보고 와도 늦지 않아요. 봐도 괜찮아요. 읽은 뒤에 보지 않고 다시 써 보면 돼요.</p>
      <button type="button" onClick={() => setShown(true)} className="rounded-lg border border-amber-600 px-4 py-2 font-semibold text-amber-300 hover:bg-amber-950">
        해설과 정답 코드 열기
      </button>
    </div>
  );
}
