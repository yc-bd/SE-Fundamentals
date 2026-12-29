"use client";

import type { ReactNode } from "react";

/** Two columns like a real coding test: the problem on the left, the editor on the right. Stacked on a phone. */
export default function SolveLayout<T extends string>({ tabs, tab, onTab, left, right, height = "lg:h-[calc(100dvh-9.5rem)]" }: { tabs: { id: T; label: string; dot?: boolean }[]; tab: T; onTab: (t: T) => void; left: ReactNode; right: ReactNode; /** What is left under the page header on a wide screen. */ height?: string }) {
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${height} lg:min-h-[34rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]`}>
      <section className="flex min-h-0 min-w-0 flex-col rounded-2xl border border-stone-700 bg-stone-900/60">
        {tabs.length > 1 ? (
          <nav className="flex gap-1 overflow-x-auto border-b border-stone-700 px-2" aria-label="문제와 도움말">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() => onTab(t.id)}
                className={`border-b-2 px-2.5 py-2.5 text-sm font-medium whitespace-nowrap sm:px-3 ${tab === t.id ? "border-amber-500 text-amber-300" : "border-transparent text-stone-400 hover:text-stone-200"}`}
              >
                {t.label}
                {t.dot && tab !== t.id ? <span className="ml-1 inline-block size-1.5 rounded-full bg-amber-400 align-middle" /> : null}
              </button>
            ))}
          </nav>
        ) : null}
        <div key={tab} className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 text-[15px] leading-7 text-stone-300 sm:p-5">
          {left}
        </div>
      </section>
      {right}
    </div>
  );
}
