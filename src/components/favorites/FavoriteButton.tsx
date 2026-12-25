"use client";

import { useSyncExternalStore } from "react";
import { getAlgoProgress, getServerAlgoProgress, isFavorite, subscribeAlgo, toggleFavorite, type Favorite } from "@/lib/algoStorage";

/** ☆ / ★ toggle for the current page. */
export default function FavoriteButton({ fav, compact = false }: { fav: Omit<Favorite, "at" | "note">; compact?: boolean }) {
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const on = isFavorite(progress, fav.href);
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(fav)}
      aria-pressed={on}
      aria-label={on ? "즐겨찾기에서 빼기" : "즐겨찾기에 추가"}
      title={on ? "즐겨찾기에서 빼기" : "헷갈리면 즐겨찾기해 두고 나중에 다시 보세요"}
      disabled={!progress}
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-sm transition-colors ${
        on ? "border-amber-500 bg-amber-500/15 text-amber-300" : "border-stone-700 text-stone-400 hover:border-amber-600 hover:text-amber-300"
      }`}
    >
      <span aria-hidden>{on ? "★" : "☆"}</span>
      {compact ? null : <span>{on ? "즐겨찾기됨" : "즐겨찾기"}</span>}
    </button>
  );
}
