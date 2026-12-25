"use client";

import Link from "next/link";
import { useState } from "react";
import { setFavoriteNote, toggleFavorite, type AlgoProgress, type Favorite } from "@/lib/algoStorage";

/** Outside practice sites (백준 · 프로그래머스) open in a new tab. */
const isExternal = (href: string) => href.startsWith("https://");

/** "⭐ 즐겨찾기" list for one track, with an optional memo per item. */
export default function FavoritesPanel({ track, progress, className = "" }: { track: Favorite["track"]; progress: AlgoProgress; className?: string }) {
  const items = progress.favorites.filter((f) => f.track === track);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const shown = query.trim() ? items.filter((f) => `${f.label} ${f.title} ${f.note}`.toLowerCase().includes(query.trim().toLowerCase())) : items;

  return (
    <section aria-labelledby={`fav-${track}`} className={`rounded-2xl border border-stone-800 bg-stone-900/60 p-4 ${className}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id={`fav-${track}`} className="scroll-mt-24 font-semibold text-stone-100">
          ⭐ 즐겨찾기 <span className="text-sm font-normal tabular-nums text-stone-500">{items.length}</span>
        </h2>
      </div>
      {items.length === 0 ? (
        <p className="text-sm leading-6 text-stone-500">
          헷갈리는 {track === "algo" ? "문제 · 개념" : "문제"} 화면에서 <span className="text-amber-300">☆ 즐겨찾기</span>를 누르면 여기 모여요. 시험 전에 몰아서 다시 보세요.
        </p>
      ) : (
        <>
          {items.length > 5 ? (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="제목 · 메모로 찾기"
              aria-label="즐겨찾기 검색"
              className="mb-2 w-full rounded-lg border border-stone-700 bg-stone-950 px-2 py-1.5 text-sm text-stone-200 placeholder:text-stone-600 focus:border-amber-600 focus:outline-none"
            />
          ) : null}
          <ul className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
            {shown.map((f) => (
              <li key={f.href} className="rounded-lg border border-stone-800 bg-stone-950/40 px-2.5 py-2">
                <div className="flex items-start gap-2">
                  {isExternal(f.href) ? (
                    <a href={f.href} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 text-sm text-stone-200 hover:text-amber-300">
                      <span className="mr-1.5 text-xs tabular-nums text-amber-500">{f.label}</span>
                      {f.title} <span className="text-xs text-stone-500">↗</span>
                    </a>
                  ) : (
                    <Link href={f.href} className="min-w-0 flex-1 text-sm text-stone-200 hover:text-amber-300">
                      <span className="mr-1.5 text-xs tabular-nums text-amber-500">{f.label}</span>
                      {f.title}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditing(editing === f.href ? null : f.href)}
                    className="shrink-0 text-xs text-stone-500 hover:text-stone-300"
                    aria-label={`${f.title} 메모 ${f.note ? "고치기" : "쓰기"}`}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(f)}
                    className="shrink-0 text-xs text-amber-400 hover:text-stone-400"
                    aria-label={`${f.title} 즐겨찾기에서 빼기`}
                  >
                    ★
                  </button>
                </div>
                {editing === f.href ? (
                  <input
                    autoFocus
                    defaultValue={f.note}
                    maxLength={200}
                    placeholder="왜 헷갈렸는지 한 줄 메모 (Enter로 저장)"
                    aria-label="메모"
                    onBlur={(e) => {
                      setFavoriteNote(f.href, e.target.value);
                      setEditing(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                      if (e.key === "Escape") setEditing(null);
                    }}
                    className="mt-1.5 w-full rounded border border-stone-700 bg-stone-950 px-2 py-1 text-xs text-stone-200 focus:border-amber-600 focus:outline-none"
                  />
                ) : f.note ? (
                  <p className="mt-1 text-xs leading-5 text-stone-400">📝 {f.note}</p>
                ) : null}
              </li>
            ))}
            {shown.length === 0 ? <li className="text-sm text-stone-500">찾는 항목이 없어요.</li> : null}
          </ul>
        </>
      )}
    </section>
  );
}
