"use client";

import { useState } from "react";
import type { NoteLines, ReviewNote, SolveResult } from "@/games/algo/review";
import { saveReviewNote } from "@/lib/algoStorage";
import { dayLabel } from "./bits";

const FIELDS: { key: keyof NoteLines; label: string; hint: string }[] = [
  { key: "trigger", label: "트리거", hint: "어떤 말을 보고 이 패턴을 떠올려야 했나요?" },
  { key: "idea", label: "핵심 아이디어", hint: "풀이를 한 문장으로" },
  { key: "mistakes", label: "실수 · 엣지 케이스", hint: "틀린 이유, 빈 입력, 같은 값, 최댓값" },
  { key: "complexity", label: "시간 / 공간 복잡도", hint: "O(N) / O(1)" },
];

const EMPTY: NoteLines = { trigger: "", idea: "", mistakes: "", complexity: "" };

/** Step 4, writing side. The result decides whether the problem comes back in 7 days. */
export default function NoteForm({ id, note, suggested, onSaved }: { id: string; note: ReviewNote | undefined; suggested: SolveResult | null; onSaved?: () => void }) {
  const [lines, setLines] = useState<NoteLines>(note ? { trigger: note.trigger, idea: note.idea, mistakes: note.mistakes, complexity: note.complexity } : EMPTY);
  const [picked, setPicked] = useState<SolveResult | null>(null);
  const [saved, setSaved] = useState(false);
  const result = picked ?? suggested;

  const change = (key: keyof NoteLines, v: string) => {
    setLines({ ...lines, [key]: v });
    setSaved(false);
  };
  const choice = (r: SolveResult, title: string, desc: string) => (
    <button
      type="button"
      aria-pressed={result === r}
      onClick={() => {
        setPicked(r);
        setSaved(false);
      }}
      className={`flex-1 rounded-xl border px-3 py-2 text-left ${result === r ? "border-amber-500 bg-amber-500/10" : "border-stone-700 hover:border-stone-500"}`}
    >
      <span className="block text-sm font-semibold text-stone-100">{title}</span>
      <span className="text-xs text-stone-400">{desc}</span>
    </button>
  );

  return (
    <form
      className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900/60 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        saveReviewNote(id, lines, result);
        setPicked(null);
        setSaved(true);
        onSaved?.();
      }}
    >
      <h2 className="font-semibold text-stone-100">4줄 정리</h2>
      {FIELDS.map((f) => (
        <label key={f.key} className="block space-y-1">
          <span className="text-sm font-medium text-stone-300">{f.label}</span>
          <textarea
            value={lines[f.key]}
            onChange={(e) => change(f.key, e.target.value)}
            rows={f.key === "complexity" ? 1 : 2}
            maxLength={500}
            placeholder={f.hint}
            className="w-full resize-y rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 text-sm leading-6 text-stone-100 outline-none placeholder:text-stone-600 focus:border-amber-500"
          />
        </label>
      ))}
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-stone-300">이번에는 어떻게 풀었나요?</legend>
        <div className="flex gap-2">
          {choice("solo", "스스로 풀었어요", "재풀이 목록에서 빠져요")}
          {choice("stuck", "막혔거나 해설을 봤어요", "7일 뒤에 다시 풀어요")}
        </div>
      </fieldset>
      <button type="submit" disabled={!result && !note} className="w-full rounded-xl border-b-4 border-amber-700 bg-amber-500 py-2.5 font-bold text-stone-950 hover:bg-amber-400 disabled:opacity-40">
        저장
      </button>
      <p className="text-sm text-stone-400" role="status">
        {saved && note ? "저장했어요. " : null}
        {note?.due ? `${dayLabel(note.due)}에 ‘오늘의 재풀이’로 다시 나와요.` : note ? "재풀이 예정은 없어요." : null}
        {note && note.rounds > 1 ? <span className="tabular-nums"> 지금까지 {note.rounds}번 풀었어요.</span> : null}
      </p>
    </form>
  );
}
