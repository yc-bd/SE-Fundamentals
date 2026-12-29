"use client";

/** The question screens of a quiz: cards, choices, line ordering, bug hunts, blanks and matching. */
import { BLANK, filledCode, fixedCode, type BugQuestion, type ChoiceQuestion, type FillQuestion, type InfoCard, type MatchQuestion, type OrderQuestion, type Step } from "@/games/algo/quiz";
import { helpWords } from "@/games/algo/easy/help";
import { getViz } from "@/games/algo/viz";
import { Visualizer } from "./Visualizer";
import LineByLineCode from "./train/LineByLineCode";
import { TraceButton } from "./TraceDialog";

function CodeBlock({ code, dim = false }: { code: string; dim?: boolean }) {
  return (
    <pre
      className={`overflow-x-auto rounded-xl border border-stone-800 bg-stone-950 p-3 font-mono text-[13px] leading-5 whitespace-pre ${
        dim ? "text-stone-500" : "text-stone-100"
      }`}
    >
      {code}
    </pre>
  );
}

function InputBlock({ input }: { input: string }) {
  return (
    <div>
      <div className="mb-1 text-xs font-medium text-stone-500">입력 (프로그램이 input() · sys.stdin으로 읽는 값)</div>
      <pre className="overflow-x-auto rounded-xl border border-sky-900/60 bg-sky-950/20 p-3 font-mono text-[13px] leading-5 whitespace-pre text-sky-100">
        {input.replace(/\n$/, "")}
      </pre>
    </div>
  );
}

function OutputBlock({ label, output }: { label: string; output: string }) {
  return (
    <div>
      <div className="mb-1 text-xs font-medium text-stone-500">{label}</div>
      <pre className="overflow-x-auto rounded-xl border border-emerald-900/60 bg-emerald-950/20 p-3 font-mono text-[13px] leading-5 whitespace-pre text-emerald-100">
        {output.replace(/\n$/, "")}
      </pre>
    </div>
  );
}

/** The same idea worked out by hand, one row per step. */
export function HandBlock({ rows }: { rows: readonly string[] }) {
  return (
    <div className="rounded-xl border border-sky-900/50 bg-sky-950/20 p-3">
      <p className="mb-1.5 text-xs font-semibold text-sky-300">✋ 손으로 따라가 보기</p>
      <div className="overflow-x-auto">
        {rows.map((r, i) => (
          <p key={i} className="font-mono text-[13px] leading-6 whitespace-pre-wrap text-stone-200 tabular-nums">
            {r}
          </p>
        ))}
      </div>
    </div>
  );
}

/** 앞의 설명 다시 보기: the cards already seen, so a question never has to be answered from memory. */
export function ReviewCards({ steps, before }: { steps: readonly Step[]; before: number }) {
  if (steps[before]?.kind === "info") return null;
  const cards = steps.slice(0, before).filter((s) => s.kind === "info");
  if (!cards.length) return null;
  return (
    <details className="mt-5 rounded-xl border border-stone-800 bg-stone-950/40 px-3 py-2.5">
      <summary className="cursor-pointer text-sm font-semibold text-amber-300">
        막히면 앞의 설명 다시 보기 <span className="font-normal text-stone-500">(외우지 않아도 돼요)</span>
      </summary>
      <div className="mt-3 space-y-5">
        {cards.map((c) => (
          <section key={c.title} className="space-y-2 text-sm leading-6 text-stone-300">
            <h2 className="font-semibold text-stone-100">{c.title}</h2>
            {c.body.map((b, i) => (
              <p key={i}>{b}</p>
            ))}
            {c.hand ? <HandBlock rows={c.hand} /> : null}
            {c.code ? <CodeBlock code={c.code} /> : null}
          </section>
        ))}
      </div>
    </details>
  );
}

/** 처음 보는 말 풀이: only the words that are on this screen, folded. */
export const WordHelp = ({ step }: { step: Step }) => <Words words={helpWords(step)} />;

export function Words({ words }: { words: readonly { word: string; means: string }[] }) {
  if (!words.length) return null;
  return (
    <details className="group mt-5 rounded-xl border border-stone-800 bg-stone-950/40 px-3 py-2.5">
      <summary className="cursor-pointer text-sm font-semibold text-amber-300">
        처음 보는 말이 있나요? <span className="font-normal text-stone-500 tabular-nums">({words.length}개 풀이)</span>
      </summary>
      <dl className="mt-3 space-y-2.5 text-sm leading-6">
        {words.map((w) => (
          <div key={w.word}>
            <dt className="font-semibold text-amber-200">{w.word}</dt>
            <dd className="text-stone-300">{w.means}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function Kicker({ children }: { children: string }) {
  return <p className="text-sm font-semibold text-amber-400">{children}</p>;
}

export function InfoView({ step }: { step: InfoCard }) {
  return (
    <div className="space-y-4">
      <Kicker>{step.code ? "코드로 보기" : "이해하기"}</Kicker>
      <h1 className="text-2xl font-bold text-stone-100">{step.title}</h1>
      <div className="space-y-2 text-[15px] leading-7 text-stone-300">
        {step.body.map((b, i) => (
          <p key={i}>{b}</p>
        ))}
      </div>
      {step.hand ? <HandBlock rows={step.hand} /> : null}
      {step.code && step.output !== undefined ? (
        <div className="space-y-3">
          <LineByLineCode code={step.code} notes={step.notes} output={step.output} label="노란 글이 그 줄이 하는 일이에요" />
          <TraceButton key={step.code} code={step.code} input={step.input ?? ""} label="👣 한 줄씩 실행해 보기" />
        </div>
      ) : step.code ? (
        <CodeBlock code={step.code} />
      ) : null}
      {step.input ? <InputBlock input={step.input} /> : null}
      {step.viz && getViz(step.viz) ? <Visualizer key={step.viz} anim={getViz(step.viz)!} /> : null}
    </div>
  );
}

export function ChoiceView({
  step,
  order,
  picked,
  reveal,
  onPick,
}: {
  step: ChoiceQuestion;
  order: number[];
  picked: number | null;
  reveal: boolean;
  onPick: (c: number) => void;
}) {
  return (
    <div className="space-y-5">
      {step.hard ? <p className="inline-block rounded-lg border border-violet-800 bg-violet-950/40 px-2.5 py-1 text-xs font-semibold text-violet-200">도전 문제 · 틀려도 하트가 줄지 않아요</p> : null}
      <h1 className="text-xl font-bold leading-8 text-stone-100">{step.prompt.replace(/^출력은\?/, "실행하면 화면에 무엇이 나올까요?")}</h1>
      {step.code ? (
        <div className="space-y-2">
          <CodeBlock code={step.code} />
          {step.input ? (
            <InputBlock input={step.input} />
          ) : (
            <p className="text-xs text-stone-500">종이에 변수 이름을 적고, 위에서부터 한 줄씩 값을 바꿔 적어 보세요.</p>
          )}
          {reveal ? <TraceButton key={step.prompt + step.code} code={step.code} input={step.input ?? ""} label="👣 직접 실행해서 확인" /> : null}
        </div>
      ) : null}
      <div className="grid gap-2">
        {order.map((c, k) => {
          const isPicked = picked === c;
          const style = reveal
            ? c === step.answer
              ? "border-emerald-500 bg-emerald-500/10 text-emerald-200"
              : isPicked
                ? "border-rose-500 bg-rose-500/10 text-rose-200"
                : "border-stone-800 text-stone-500"
            : isPicked
              ? "border-amber-500 bg-amber-500/10 text-amber-100"
              : "border-stone-700 text-stone-200 hover:border-stone-500";
          return (
            <button
              key={c}
              type="button"
              onClick={() => onPick(c)}
              aria-pressed={isPicked}
              className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 bg-stone-900 px-4 py-3 text-left ${style}`}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-current text-xs tabular-nums opacity-70">{k + 1}</span>
              <span className="whitespace-pre-wrap">{step.choices[c]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function OrderView({
  step,
  bank,
  picked,
  locked,
  onChange,
}: {
  step: OrderQuestion;
  bank: number[];
  picked: number[];
  locked: boolean;
  onChange: (order: number[]) => void;
}) {
  const tile = "block w-full overflow-x-auto rounded-lg border border-b-[3px] px-3 py-1.5 text-left font-mono text-[13px] leading-5 whitespace-pre";
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold leading-8 text-stone-100">{step.prompt}</h1>
      <div className="space-y-1.5 rounded-xl border border-stone-800 bg-stone-950 p-3">
        {step.context.length ? <CodeBlock code={step.context.join("\n")} dim /> : null}
        {picked.map((i) => (
          <button
            key={i}
            type="button"
            disabled={locked}
            onClick={() => onChange(picked.filter((x) => x !== i))}
            className={`${tile} border-amber-700/70 bg-stone-900 text-amber-100 hover:border-amber-500`}
          >
            {step.lines[i]}
          </button>
        ))}
        {Array.from({ length: step.lines.length - picked.length }, (_, k) => (
          <div key={`e${k}`} className="h-[34px] rounded-lg border border-dashed border-stone-800" />
        ))}
      </div>
      <div className="space-y-1.5">
        <p className="text-xs text-stone-500">줄을 눌러 위에 차례로 놓아요. 놓은 줄을 누르면 돌아와요.</p>
        {bank
          .filter((i) => !picked.includes(i))
          .map((i) => (
            <button
              key={i}
              type="button"
              disabled={locked}
              onClick={() => onChange([...picked, i])}
              className={`${tile} border-stone-700 bg-stone-800 text-stone-100 hover:border-stone-500`}
            >
              {step.lines[i]}
            </button>
          ))}
      </div>
    </div>
  );
}

/** Puts `value` in the first empty slot. */
const place = (slots: number[], size: number, value: number): number[] => {
  const next = Array.from({ length: size }, (_, i) => slots[i] ?? -1);
  const i = next.indexOf(-1);
  if (i >= 0) next[i] = value;
  return next;
};
const clearSlot = (slots: number[], at: number) => slots.map((s, i) => (i === at ? -1 : s));
const firstEmpty = (slots: number[], size: number) => Array.from({ length: size }, (_, i) => slots[i] ?? -1).indexOf(-1);

const TILE = "rounded-xl border-2 border-b-4 border-stone-700 bg-stone-800 px-3 py-2 text-left text-sm text-stone-100 hover:border-stone-500 disabled:opacity-40";

export function BugView({ step, picked, reveal, onPick }: { step: BugQuestion; picked: number | null; reveal: boolean; onPick: (line: number) => void }) {
  const lines = step.code.split("\n");
  return (
    <div className="space-y-4">
      <Kicker>{step.slow ? "🐌 느린 줄 찾기" : "🔍 버그 사냥"}</Kicker>
      <h1 className="text-xl font-bold leading-8 text-stone-100">{step.prompt}</h1>
      <div className="overflow-x-auto rounded-xl border border-stone-800 bg-stone-950 py-2">
        <div className="min-w-max">
          {lines.map((line, i) => {
            if (!line.trim()) return <div key={i} className="h-3" aria-hidden />;
            const right = reveal && i === step.answer;
            const pad = line.slice(0, line.length - line.trimStart().length);
            const tone = right
              ? "bg-emerald-500/15 text-emerald-100"
              : picked === i
                ? reveal
                  ? "bg-rose-500/15 text-rose-200"
                  : "bg-amber-500/15 text-amber-100"
                : "text-stone-100";
            return (
              <div key={i}>
                <button
                  type="button"
                  disabled={reveal}
                  onClick={() => onPick(i)}
                  aria-pressed={picked === i}
                  aria-label={`${i + 1}번째 줄: ${line.trim()}`}
                  className={`flex w-full items-center font-mono text-[13px] leading-8 whitespace-pre ${tone} ${reveal ? "" : "hover:bg-stone-800"}`}
                >
                  <span className="w-10 shrink-0 pr-3 text-right tabular-nums text-stone-600">{i + 1}</span>
                  <span>{pad}</span>
                  <span className={`pr-4 ${right ? "line-through decoration-emerald-400/60" : ""}`}>{line.slice(pad.length)}</span>
                </button>
                {right ? (
                  <div className="anim-pop flex bg-emerald-500/25 font-mono text-[13px] leading-8 font-semibold whitespace-pre text-emerald-200">
                    <span className="w-10 shrink-0 pr-3 text-right">→</span>
                    <span className="pr-4">{pad + step.fix}</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      {step.input ? <InputBlock input={step.input} /> : null}
      {reveal ? (
        <div key={step.prompt} className="flex flex-wrap gap-2">
          <TraceButton code={step.code} input={step.input ?? ""} label={step.slow ? "👣 느린 코드 따라가기" : "👣 틀린 코드 따라가기"} title={step.slow ? "느린 코드 따라가기" : "틀린 코드 따라가기"} />
          <TraceButton code={fixedCode(step)} input={step.input ?? ""} label="👣 고친 코드 따라가기" title="고친 코드 따라가기" />
        </div>
      ) : (
        <p className="text-xs text-stone-500">의심되는 줄을 눌러 고르세요.</p>
      )}
    </div>
  );
}

export function FillView({ step, bank, slots, reveal, onChange }: { step: FillQuestion; bank: number[]; slots: number[]; reveal: boolean; onChange: (slots: number[]) => void }) {
  const parts = step.code.split(BLANK);
  const size = step.answer.length;
  const active = firstEmpty(slots, size);
  return (
    <div className="space-y-4">
      <Kicker>🧩 빈칸 채우기</Kicker>
      <h1 className="text-xl font-bold leading-8 text-stone-100">{step.prompt}</h1>
      <pre className="overflow-x-auto rounded-xl border border-stone-800 bg-stone-950 p-3 font-mono text-[13px] leading-8 whitespace-pre text-stone-100">
        {parts.map((part, i) => {
          if (i === size) return <span key={i}>{part}</span>;
          const s = slots[i] ?? -1;
          const ok = s >= 0 && step.bank[s] === step.answer[i];
          const tone = reveal
            ? ok
              ? "border-emerald-500 bg-emerald-500/20 text-emerald-200"
              : "border-rose-500 bg-rose-500/20 text-rose-200"
            : s >= 0
              ? "border-amber-500 bg-amber-500/15 text-amber-200"
              : i === active
                ? "border-dashed border-amber-500"
                : "border-dashed border-stone-600";
          return (
            <span key={i}>
              {part}
              <button
                type="button"
                disabled={reveal || s < 0}
                onClick={() => onChange(clearSlot(slots, i))}
                aria-label={s >= 0 ? `빈칸 ${i + 1}: ${step.bank[s]}, 눌러서 비우기` : `빈칸 ${i + 1}`}
                className={`rounded-md border px-2 leading-6 whitespace-pre ${tone}`}
              >
                {s >= 0 ? step.bank[s] : "    "}
              </button>
            </span>
          );
        })}
      </pre>
      <OutputBlock label="목표 출력" output={step.output} />
      {reveal ? (
        <TraceButton key={step.prompt} code={filledCode(step, step.answer)} input="" label="👣 완성된 코드 따라가기" title="완성된 코드 따라가기" />
      ) : (
        <div className="flex flex-wrap gap-2">
          {bank.map((b) => (
            <button key={b} type="button" disabled={slots.includes(b) || active < 0} onClick={() => onChange(place(slots, size, b))} className={`${TILE} font-mono`}>
              {step.bank[b]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MatchView({ step, bank, slots, reveal, onChange }: { step: MatchQuestion; bank: number[]; slots: number[]; reveal: boolean; onChange: (slots: number[]) => void }) {
  const size = step.pairs.length;
  const active = firstEmpty(slots, size);
  return (
    <div className="space-y-4">
      <Kicker>🔗 짝 맞추기</Kicker>
      <h1 className="text-xl font-bold leading-8 text-stone-100">{step.prompt}</h1>
      <ol className="space-y-2">
        {step.pairs.map(([left, right], i) => {
          const s = slots[i] ?? -1;
          const tone = reveal
            ? s === i
              ? "border-emerald-600 bg-emerald-500/10"
              : "border-rose-600 bg-rose-500/10"
            : i === active
              ? "border-amber-500 bg-amber-500/5"
              : "border-stone-800 bg-stone-900";
          return (
            <li key={left} className={`flex flex-col gap-2 rounded-2xl border-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between ${tone}`}>
              <span className="text-[15px] text-stone-200">{left}</span>
              {s >= 0 ? (
                <button
                  type="button"
                  disabled={reveal}
                  onClick={() => onChange(clearSlot(slots, i))}
                  aria-label={`${left}의 짝: ${step.pairs[s][1]}, 눌러서 빼기`}
                  className="rounded-lg bg-stone-800 px-3 py-1.5 text-left text-sm font-semibold text-amber-200"
                >
                  {step.pairs[s][1]}
                  {reveal && s !== i ? <span className="block text-emerald-300">→ {right}</span> : null}
                </button>
              ) : (
                <span className="rounded-lg border border-dashed border-stone-700 px-3 py-1.5 text-sm text-stone-500">{i === active ? "아래에서 고르기" : "비어 있음"}</span>
              )}
            </li>
          );
        })}
      </ol>
      {reveal ? null : (
        <div className="flex flex-wrap gap-2">
          {bank.map((b) => (
            <button key={b} type="button" disabled={slots.includes(b) || active < 0} onClick={() => onChange(place(slots, size, b))} className={TILE}>
              {step.pairs[b][1]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
