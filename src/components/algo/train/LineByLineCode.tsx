"use client";

import { useState } from "react";
import { explainPythonLine } from "@/games/algo/lineExplain";
import { Pre } from "../JudgeUI";

/**
 * Code block with a toggleable line-by-line plain-Korean explanation
 * (middle-school level). Falls back to `explainPythonLine` when explicit
 * per-line notes are not supplied.
 */
export default function LineByLineCode({
  code,
  output,
  label,
  notes,
  defaultOpen = true,
}: {
  code: string;
  output?: string;
  label?: string;
  /** Optional hand-written explanation for each line of `code`. */
  notes?: readonly string[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const trimmed = code.trimEnd();
  const lines = trimmed.split("\n");
  const fullText = output ? `${trimmed}\n# 출력: ${output.trim()}` : trimmed;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        {label ? <span className="text-xs font-medium text-stone-400">{label}</span> : <span />}
        <button
          type="button"
          aria-pressed={open}
          onClick={() => setOpen(!open)}
          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
            open ? "border-amber-600/70 bg-amber-500/10 text-amber-300" : "border-stone-700 text-stone-400 hover:border-stone-500 hover:text-stone-200"
          }`}
        >
          {open ? "한 줄 설명 숨기기" : "한 줄씩 설명 보기"}
        </button>
      </div>
      {open ? (
        <div className="overflow-x-auto rounded-lg border border-stone-800 bg-stone-950 p-3">
          <ol className="space-y-2">
            {lines.map((line, i) => {
              const note = notes?.[i] ?? explainPythonLine(line);
              if (!line.trim()) {
                return <li key={i} className="h-1.5" aria-hidden />;
              }
              return (
                <li key={i} className="text-[13px]">
                  <div className="flex items-baseline gap-2.5 font-mono leading-5">
                    <span className="w-5 shrink-0 text-right text-[11px] text-stone-600 select-none tabular-nums">{i + 1}</span>
                    <code className="whitespace-pre text-stone-100">{line}</code>
                  </div>
                  {note ? (
                    <p className="mt-0.5 pl-[1.875rem] text-xs leading-5 text-amber-200/85">
                      <span className="mr-1 text-amber-500/80" aria-hidden>
                        ↳
                      </span>
                      {note}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
          {output ? (
            <div className="mt-3 border-t border-stone-800/80 pt-2 font-mono text-xs text-emerald-300/90 whitespace-pre">
              <span className="mr-1.5 font-sans text-[11px] font-semibold text-stone-500">실행 결과</span>
              {output.trim()}
            </div>
          ) : null}
        </div>
      ) : (
        <Pre>{fullText}</Pre>
      )}
    </div>
  );
}
