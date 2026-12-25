"use client";

import { useSyncExternalStore } from "react";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo, toggleOutside } from "@/lib/algoStorage";

/** "I solved it" tick for a problem on another site, next to its link. */
export default function OutsideCheck({ url, title }: { url: string; title: string }) {
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const on = !!progress?.outsideSolved.includes(url);
  return (
    <button
      type="button"
      onClick={() => toggleOutside(url)}
      aria-pressed={on}
      aria-label={`${title} 풀었어요`}
      title={on ? "푼 문제예요. 다시 누르면 표시를 지워요" : "풀었으면 눌러서 표시해 두세요"}
      disabled={!progress}
      className={`inline-flex shrink-0 items-center rounded-lg border px-2 py-1 text-sm transition-colors ${
        on ? "border-emerald-700 bg-emerald-950/50 text-emerald-300" : "border-stone-700 text-stone-500 hover:border-emerald-700 hover:text-emerald-300"
      }`}
    >
      <span aria-hidden>✓</span>
      {on ? <span className="ml-1 text-xs">풀었어요</span> : null}
    </button>
  );
}
