import type { ReactNode } from "react";
import type { Badge, Difficulty, Problem } from "@/games/algo/data/curriculum";
import OutsideCheck from "@/components/favorites/OutsideCheck";

const BADGE: Record<Badge, { short: string; tone: string }> = {
  "Blind 75": { short: "Blind 75", tone: "border-sky-800 text-sky-300" },
  "NeetCode 150": { short: "NeetCode 150", tone: "border-violet-800 text-violet-300" },
  "프로그래머스 고득점 Kit": { short: "고득점 Kit", tone: "border-emerald-800 text-emerald-300" },
  백준: { short: "백준", tone: "border-blue-800 text-blue-300" },
};

export const DIFFICULTY_TONE: Record<Difficulty, string> = { 쉬움: "text-emerald-400", 보통: "text-amber-300", 어려움: "text-rose-400" };

export function Badges({ problem }: { problem: Pick<Problem, "badges" | "difficulty"> }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5 text-[11px]">
      <span className={`font-semibold ${DIFFICULTY_TONE[problem.difficulty]}`}>{problem.difficulty}</span>
      {problem.badges.map((b) => (
        <span key={b} title={b} className={`rounded border px-1.5 whitespace-nowrap ${BADGE[b].tone}`}>
          {BADGE[b].short}
        </span>
      ))}
    </span>
  );
}

export function OriginalLinks({ problem }: { problem: Problem }) {
  return (
    <section>
      <h3 className="mb-1.5 text-sm font-semibold text-stone-100">원문 · 비슷한 문제</h3>
      <ul className="space-y-1.5">
        {problem.links.map((l) => (
          <li key={l.url} className="flex items-center gap-2">
            <a href={l.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate rounded-lg border border-stone-700 px-2.5 py-1.5 text-sm text-stone-200 hover:border-amber-500 hover:text-amber-300">
              <span className={`mr-2 text-xs ${l.kind === "원문" ? "font-semibold text-amber-400" : "text-stone-500"}`}>
                {l.site} {l.kind}
              </span>
              {l.title} ↗
            </a>
            <OutsideCheck url={l.url} title={l.title} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "2027-01-01" → "1월 1일" */
export const dayLabel = (day: string) => `${Number(day.slice(5, 7))}월 ${Number(day.slice(8))}일`;

export const youtubeUrl = (words: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(words)}`;

/** The one main button of a step. */
export function NextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-between gap-3 rounded-xl bg-amber-500 px-4 py-3 text-left font-semibold text-stone-950 hover:bg-amber-400">
      <span>{children}</span>
      <span aria-hidden>→</span>
    </button>
  );
}
