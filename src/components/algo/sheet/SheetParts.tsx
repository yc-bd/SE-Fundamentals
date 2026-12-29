"use client";

/** Pieces of a Cheatsheet topic, shared by /dsa/cheatsheet and the roadmap cards. */
import { useState } from "react";
import { wordsOf } from "@/games/algo/fn/words";
import { termsIn } from "@/games/algo/easy/terms";
import type { QA, SheetCode, SheetTopic } from "@/games/algo/sheet";
import { HandBlock, Words } from "../QuestionViews";
import { TraceButton } from "../TraceDialog";
import { bootRunner, runPython, type RunOutput } from "../pyRunner";
import LineByLineCode from "../train/LineByLineCode";

export function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-base font-semibold text-stone-100">{title}</h3>
      {children}
    </section>
  );
}

export function Picture({ topic }: { topic: SheetTopic }) {
  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-amber-800/50 bg-amber-950/30 px-4 py-3 text-base leading-7 font-medium text-amber-100">{topic.one}</p>
      <div className="space-y-2 text-[15px] leading-7 text-stone-300">
        {topic.picture.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <HandBlock rows={topic.hand} />
    </div>
  );
}

export function Codes({ topic }: { topic: SheetTopic }) {
  return (
    <div className="space-y-6">
      {topic.codes.map((c) => (
        <CodeCard key={c.title} item={c} />
      ))}
    </div>
  );
}

function CodeCard({ item }: { item: SheetCode }) {
  return (
    <div className="space-y-2">
      <LineByLineCode label={item.title} code={item.code} output={item.output} notes={item.notes} defaultOpen />
      <TraceButton code={item.code} input="" label="👣 값이 바뀌는 것을 한 줄씩 보기" title={item.title} />
      <TryIt item={item} />
    </div>
  );
}

/** 바꿔서 실행해 보기: the same code, editable. */
function TryIt({ item }: { item: SheetCode }) {
  const [code, setCode] = useState(item.code);
  const [out, setOut] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const run = async () => {
    setRunning(true);
    setOut(null);
    try {
      await bootRunner();
      setOut(await runPython(code, "", 3000));
    } catch (err) {
      setOut({ stdout: "", error: err instanceof Error ? err.message : String(err), timeMs: 0, timedOut: false });
    }
    setRunning(false);
  };
  const bad = out && (out.error || out.timedOut);
  return (
    <details className="rounded-xl border border-stone-800 bg-stone-950/40" onToggle={(e) => (e.currentTarget.open ? bootRunner().catch(() => {}) : null)}>
      <summary className="cursor-pointer px-3 py-2 text-sm text-stone-300">마지막 줄의 값을 바꿔서 실행해 보기</summary>
      <div className="space-y-3 border-t border-stone-800 p-3">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          rows={Math.min(code.split("\n").length + 1, 22)}
          aria-label={`${item.title} 코드`}
          className="w-full resize-y rounded-lg border border-stone-800 bg-stone-950 p-3 font-mono text-[13px] leading-6 text-stone-200 outline-none focus:border-amber-600"
        />
        <div className="flex flex-wrap gap-2 text-sm">
          <button type="button" onClick={run} disabled={running} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60">
            {running ? "실행 중…" : "실행"}
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(item.code);
              setOut(null);
            }}
            disabled={code === item.code && !out}
            className="rounded-lg border border-stone-700 px-3 py-1.5 text-stone-300 hover:border-amber-600 disabled:opacity-40"
          >
            처음으로
          </button>
        </div>
        {out ? (
          <div role="status">
            <p className={`mb-1 text-xs font-medium tabular-nums ${bad ? "text-rose-400" : "text-emerald-400"}`}>{out.timedOut ? "시간 초과: 끝나지 않는 반복이 있는지 봐요" : out.error ? "에러" : "실행 결과"}</p>
            <pre className={`overflow-x-auto rounded-lg border bg-stone-950 p-2.5 font-mono text-[13px] leading-5 ${bad ? "border-rose-900/60 text-rose-200" : "border-stone-800 text-stone-100"}`}>
              {(out.error ?? out.stdout).replace(/\n$/, "") || "(출력 없음)"}
            </pre>
          </div>
        ) : null}
      </div>
    </details>
  );
}

export function Why({ items }: { items: readonly QA[] }) {
  return (
    <dl className="space-y-3 text-[15px] leading-7">
      {items.map((x) => (
        <div key={x.q} className="rounded-xl border border-stone-800 bg-stone-950/40 px-4 py-3">
          <dt className="font-semibold text-stone-100">{x.q}</dt>
          <dd className="mt-1 text-stone-300">{x.a}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Mixups({ topic }: { topic: SheetTopic }) {
  return (
    <ul className="space-y-3 text-[15px] leading-7">
      {topic.mixups.map((m) => (
        <li key={m.wrong} className="rounded-xl border border-stone-800 bg-stone-950/40 px-4 py-3">
          <p className="text-rose-300">
            <span className="mr-2 text-xs font-semibold">실수</span>
            {m.wrong}
          </p>
          <p className="mt-1 text-stone-300">
            <span className="mr-2 text-xs font-semibold text-emerald-400">이렇게</span>
            {m.right}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Answered in the head first; the answer is folded. */
export function SelfCheck({ items }: { items: readonly QA[] }) {
  return (
    <div className="space-y-2">
      {items.map((x) => (
        <details key={x.q} className="rounded-xl border border-stone-800 bg-stone-950/40 px-4 py-3 text-[15px] leading-7">
          <summary className="cursor-pointer text-stone-100">{x.q}</summary>
          <p className="mt-2 text-stone-300">{x.a}</p>
        </details>
      ))}
    </div>
  );
}

export function TopicWords({ topic }: { topic: SheetTopic }) {
  const text = [topic.one, ...topic.picture, ...topic.clues, ...topic.hand, ...topic.codes.flatMap((c) => c.notes), ...[...topic.why, ...topic.check].flatMap((x) => [x.q, x.a]), ...topic.mixups.flatMap((m) => [m.wrong, m.right])].join("\n");
  return <Words words={[...termsIn(text), ...wordsOf(topic.codes.map((c) => c.code).join("\n"))]} />;
}
