import { useEffect, useRef, useState } from "react";
import type { Answer, Question } from "@/games/learning/types";

const tile = "min-h-12 min-w-0 rounded-xl border px-3 py-2.5 text-left text-sm leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-default";
const neutral = "border-stone-700 bg-stone-900 text-stone-200 enabled:hover:border-amber-400";
const selected = "border-amber-500 bg-amber-950/60 text-amber-100";
const right = "border-emerald-600 bg-emerald-950/60 text-emerald-100";
const wrong = "border-rose-600 bg-rose-950/60 text-rose-100";

export const primaryButton = "inline-flex min-h-12 items-center justify-center rounded-xl border border-amber-400 bg-amber-400 px-5 py-2.5 font-bold text-stone-950 transition-colors enabled:hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 disabled:border-stone-700 disabled:bg-stone-800 disabled:text-stone-400";

// A stable permutation keeps the same board through feedback and avoids putting the solution in display order.
function scrambled(size: number, id: string) {
  const indices = Array.from({ length: size }, (_, index) => index);
  let seed = Array.from(id).reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619), 2166136261);
  for (let index = size - 1; index > 0; index--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const next = seed % (index + 1);
    [indices[index], indices[next]] = [indices[next], indices[index]];
  }
  if (indices.every((value, index) => value === index)) indices.push(...indices.splice(0, 1));
  return indices;
}

type Props = { question: Question; submitted: Answer | null; submit: (answer: Answer) => void };

export function QuestionControls({ question, submitted, submit }: Props) {
  switch (question.type) {
    case "scenario":
    case "true-false": {
      const isBinary = question.type === "true-false";
      const options = isBinary ? ["O · 맞아요", "X · 틀려요"] : question.options;
      return (
        <div className={isBinary ? "grid grid-cols-2 gap-2 sm:gap-3" : "grid gap-2"}>
          {options.map((label, index) => {
            const value = isBinary ? index === 0 : index;
            const style = submitted !== null && value === question.correct ? right
              : submitted === value ? wrong : neutral;
            return (
              <button key={label} type="button" className={`${tile} ${style}`}
                disabled={submitted !== null} onClick={() => submit(value)}>
                {label}
                {submitted !== null && value === question.correct && <span className="ml-2 text-xs">✓ 정답</span>}
                {submitted === value && value !== question.correct && <span className="ml-2 text-xs">✕ 내 답</span>}
              </button>
            );
          })}
        </div>
      );
    }
    case "order":
      return <OrderControls question={question} locked={submitted !== null} submit={submit} />;
    case "match":
      return <MatchControls question={question} locked={submitted !== null} submit={submit} />;
  }
}

type CompositeProps<T extends "order" | "match"> = {
  question: Extract<Question, { type: T }>;
  locked: boolean;
  submit: Props["submit"];
};

function OrderControls({ question, locked, submit }: CompositeProps<"order">) {
  const [placed, setPlaced] = useState<number[]>([]);
  const pool = useRef<HTMLDivElement>(null);
  const check = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const available = scrambled(question.steps.length, question.id);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (pool.current?.querySelector("button") ?? check.current)?.focus({ preventScroll: true });
  }, [placed]);

  function updateOrder(next: number[]) {
    moveFocus.current = true;
    setPlaced(next);
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-400">블록을 차례로 선택하세요. 배치한 블록을 다시 선택하면 뺄 수 있어요.</p>
      <ol aria-label="배치한 순서" className="grid gap-2 rounded-xl border border-dashed border-stone-700 bg-stone-950/60 p-2.5">
        {question.steps.map((_, position) => {
          const step = placed[position];
          return (
            <li key={position} className="flex min-h-9 items-center gap-2">
              <span aria-hidden className="w-7 shrink-0 text-center font-mono text-xs text-stone-400">{position + 1}</span>
              {step === undefined
                ? <span className="text-sm text-stone-500">{position + 1}번째 블록 선택</span>
                : <button type="button" className={`${tile} ${locked ? (step === position ? right : wrong) : selected} flex flex-1 items-center justify-between gap-2`}
                    disabled={locked} aria-label={locked ? undefined : `${question.steps[step]} 빼기`}
                    onClick={() => updateOrder(placed.filter((value) => value !== step))}>
                    <span>{question.steps[step]}</span><span aria-hidden>{locked ? (step === position ? "✓" : "✕") : "×"}</span>
                  </button>}
            </li>
          );
        })}
      </ol>
      {!locked && (
        <>
          <div ref={pool} aria-label="선택할 블록" className="flex flex-wrap gap-2">
            {available.filter((step) => !placed.includes(step)).map((step) => (
              <button key={step} type="button" className={`${tile} ${neutral}`}
                onClick={() => updateOrder([...placed, step])}>{question.steps[step]}</button>
            ))}
          </div>
          <button ref={check} type="button" className={`${primaryButton} w-full sm:w-auto`}
            disabled={placed.length !== question.steps.length} onClick={() => submit(placed)}>정답 확인</button>
        </>
      )}
    </div>
  );
}

function MatchControls({ question, locked, submit }: CompositeProps<"match">) {
  const [active, setActive] = useState(0);
  const [pairs, setPairs] = useState<(number | null)[]>(() => question.pairs.map(() => null));
  const available = scrambled(question.pairs.length, question.id);

  function pairWith(option: number) {
    const next = pairs.map((value, index) => index === active ? option : value === option ? null : value);
    setPairs(next);
    const open = next.indexOf(null);
    if (open >= 0) setActive(open);
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-400">왼쪽 항목을 고른 뒤 오른쪽에서 연결할 값을 선택하세요. 다시 선택해 바꿀 수 있어요.</p>
      <div className="grid grid-cols-2 items-start gap-2 sm:gap-3">
        <div className="grid min-w-0 gap-2" aria-label="연결할 항목">
          {question.pairs.map(([label], index) => {
            const value = pairs[index];
            const style = locked ? (value === index ? right : wrong) : active === index ? selected : neutral;
            return (
              <button key={label} type="button" className={`${tile} ${style} wrap-break-word`}
                aria-pressed={!locked ? active === index : undefined} disabled={locked}
                onClick={() => setActive(index)}>
                <span className="block">{label}</span>
                {value !== null && <span className="mt-1 block text-xs text-stone-300">
                  {locked ? (value === index ? "✓ " : "✕ ") : "↔ "}{question.pairs[value][1]}
                </span>}
              </button>
            );
          })}
        </div>
        <div className="grid min-w-0 gap-2" aria-label="연결할 값">
          {available.map((index) => (
            <button key={index} type="button" className={`${tile} ${neutral} wrap-break-word`}
              disabled={locked} onClick={() => pairWith(index)}>
              {question.pairs[index][1]}
              {pairs.includes(index) && <span className="mt-1 block text-xs text-stone-400">연결됨</span>}
            </button>
          ))}
        </div>
      </div>
      {!locked && <button type="button" className={`${primaryButton} w-full sm:w-auto`}
        disabled={pairs.includes(null)} onClick={() => submit(pairs)}>정답 확인</button>}
    </div>
  );
}
