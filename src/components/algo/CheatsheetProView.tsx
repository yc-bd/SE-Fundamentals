"use client";

import { useState } from "react";
import {
  PRO_CHECKLIST,
  PRO_COMPLEXITY_PICK,
  PRO_CONFUSING_PAIRS,
  PRO_COPY_TRAPS,
  PRO_GREEDY_CHECK,
  PRO_HARD_TEMPLATES,
  PRO_HIDDEN_ON,
  PRO_MEMO_SNIPPETS,
  PRO_QUICK_TRAPS,
  PRO_SECTIONS,
  type ProSection,
  type ProSnippet,
  type ProTrapRow,
} from "@/games/algo/cheatsheetPro";

const TONE_BADGE: Record<ProSection["tone"], string> = {
  rose: "border-rose-800/60 bg-rose-950/60 text-rose-300",
  amber: "border-amber-800/60 bg-amber-950/60 text-amber-300",
  sky: "border-sky-800/60 bg-sky-950/60 text-sky-300",
};

const TONE_NUM: Record<ProSection["tone"], string> = {
  rose: "text-rose-400",
  amber: "text-amber-400",
  sky: "text-sky-400",
};

export default function CheatsheetProView() {
  return (
    <div id="pro-top" className="space-y-8">
      <nav aria-label="실전 목차" className="flex flex-wrap gap-2">
        {PRO_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-800 bg-stone-900/70 px-3 py-1.5 text-sm text-stone-300 transition-colors hover:border-amber-600 hover:text-amber-300"
          >
            <span className={TONE_NUM[s.tone]}>{s.num}</span>
            <span>{s.title}</span>
          </a>
        ))}
        <a
          href="#pro-check"
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-800 bg-stone-900/70 px-3 py-1.5 text-sm text-stone-300 transition-colors hover:border-emerald-600 hover:text-emerald-300"
        >
          <span className="text-emerald-400">✓</span>
          <span>제출 전 6초 체크</span>
        </a>
      </nav>

      {/* ① 대부분이 헷갈리는 것 */}
      <section id={PRO_SECTIONS[0].id} className="scroll-mt-4 space-y-4">
        <SectionHeader section={PRO_SECTIONS[0]} />

        <div className="space-y-3">
          <TrapTable title="복사 · 참조" rows={PRO_COPY_TRAPS} />

          <div className="grid gap-3 md:grid-cols-2">
            {PRO_QUICK_TRAPS.map((group) => (
              <div key={group.title} className="rounded-xl border border-stone-800 bg-stone-900/60 p-4">
                <h3 className="mb-2 text-sm font-semibold text-stone-200">{group.title}</h3>
                <ul className="space-y-1.5 text-[13.5px] leading-5 text-stone-300">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-rose-400">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <TrapTable title="숨은 O(N) · 자료구조 착각" rows={PRO_HIDDEN_ON} />

          <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/60">
            <div className="border-b border-stone-800 px-4 py-2 text-sm font-semibold text-stone-200">자주 헷갈리는 한 쌍</div>
            <ul className="divide-y divide-stone-800/80">
              {PRO_CONFUSING_PAIRS.map((p) => (
                <li key={p.left} className="grid gap-1 px-4 py-2 font-mono text-[12.5px] sm:grid-cols-2 sm:gap-4">
                  <span className="text-amber-200">{p.left}</span>
                  <span className="text-sky-200">{p.right}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ② 암기하면 훨씬 쉬워지는 것 */}
      <section id={PRO_SECTIONS[1].id} className="scroll-mt-4 space-y-4">
        <SectionHeader section={PRO_SECTIONS[1]} />
        <div className="grid gap-3 lg:grid-cols-2">
          {PRO_MEMO_SNIPPETS.map((s) => (
            <SnippetCard key={s.id} snippet={s} />
          ))}

          <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/60">
            <div className="border-b border-stone-800 px-4 py-2.5 text-sm font-semibold text-stone-200">N 크기로 알고리즘 고르기</div>
            <table className="w-full text-left text-[13px]">
              <thead className="bg-stone-950/50 text-xs text-stone-500">
                <tr>
                  <th className="px-4 py-1.5 font-medium">N</th>
                  <th className="px-3 py-1.5 font-medium">복잡도</th>
                  <th className="px-4 py-1.5 font-medium">대표 전략</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/80">
                {PRO_COMPLEXITY_PICK.map((row) => (
                  <tr key={row.n}>
                    <td className="px-4 py-2 font-mono text-xs whitespace-nowrap tabular-nums text-amber-200">{row.n}</td>
                    <td className="px-3 py-2 font-mono text-xs whitespace-nowrap text-sky-300">{row.cost}</td>
                    <td className="px-4 py-2 text-stone-300">{row.strategy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ③ 어려운 것 */}
      <section id={PRO_SECTIONS[2].id} className="scroll-mt-4 space-y-4">
        <SectionHeader section={PRO_SECTIONS[2]} />
        <div className="grid gap-3 lg:grid-cols-2">
          {PRO_HARD_TEMPLATES.map((s) => (
            <SnippetCard key={s.id} snippet={s} />
          ))}

          <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4">
            <h3 className="mb-2 text-sm font-semibold text-stone-100">8. 그리디 반례 체크</h3>
            <ul className="space-y-2 text-[13.5px] leading-5 text-stone-300">
              {PRO_GREEDY_CHECK.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-sky-400">▸</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 제출 전 6초 체크 */}
      <section id="pro-check" className="scroll-mt-4 rounded-xl border border-emerald-900/60 bg-emerald-950/15 p-4">
        <h2 className="mb-3 text-base font-semibold text-emerald-300">✓ 제출 전 6초 체크</h2>
        <ol className="grid gap-1.5 text-[13.5px] text-stone-200 sm:grid-cols-2">
          {PRO_CHECKLIST.map((item, i) => (
            <li key={item} className="flex gap-2 rounded-lg border border-stone-800/80 bg-stone-950/40 px-3 py-2">
              <span className="shrink-0 font-mono text-xs text-emerald-400 tabular-nums">{i + 1}.</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function SectionHeader({ section: s }: { section: ProSection }) {
  return (
    <div className="flex flex-wrap items-baseline gap-2.5 border-b border-stone-800 pb-2">
      <h2 className="text-xl font-bold text-stone-100">
        <span className={`mr-1.5 ${TONE_NUM[s.tone]}`}>{s.num}</span>
        {s.title}
      </h2>
      <span className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${TONE_BADGE[s.tone]}`}>{s.badge}</span>
      <span className="text-sm text-stone-400">{s.subtitle}</span>
    </div>
  );
}

function TrapTable({ title, rows }: { title: string; rows: ProTrapRow[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/60">
      <div className="border-b border-stone-800 px-4 py-2 text-sm font-semibold text-stone-200">{title}</div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px]">
          <tbody className="divide-y divide-stone-800/80">
            {rows.map((r) => (
              <tr key={r.code} className="align-top">
                <td className="w-[34%] px-4 py-2 font-mono text-[12.5px] whitespace-nowrap text-rose-200">{r.code}</td>
                <td className="px-3 py-2 text-stone-400">{r.what}</td>
                <td className="w-[32%] px-4 py-2 font-mono text-[12.5px] whitespace-nowrap text-emerald-300">{r.fix}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SnippetCard({ snippet: s }: { snippet: ProSnippet }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(s.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* ignore clipboard failures */
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-stone-800 bg-stone-900/60">
      <div className="flex items-start justify-between gap-2 border-b border-stone-800 px-4 py-2.5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-stone-100">{s.title}</h3>
          {s.note ? <p className="mt-0.5 text-xs text-amber-300/90">{s.note}</p> : null}
        </div>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-md border border-stone-700 px-2 py-0.5 text-[11px] font-medium text-stone-300 transition-colors hover:border-amber-500 hover:text-amber-300"
        >
          {copied ? "복사됨 ✓" : "복사"}
        </button>
      </div>
      <pre className="flex-1 overflow-x-auto bg-stone-950/80 px-4 py-3 font-mono text-[12.5px] leading-5 text-stone-100">
        <code>{s.code}</code>
      </pre>
    </div>
  );
}
