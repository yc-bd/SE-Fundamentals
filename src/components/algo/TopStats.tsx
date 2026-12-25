"use client";

import { useSyncExternalStore } from "react";
import { dayKey, streak } from "@/games/algo/gamify";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo } from "@/lib/algoStorage";

/** 🔥 streak and today's XP toward the daily goal. */
export default function TopStats({ compact = false }: { compact?: boolean }) {
  const p = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  if (!p) return <span className="h-6" aria-hidden />;
  const s = streak(p.days);
  const today = p.days[dayKey()]?.xp ?? 0;
  const pct = Math.min(100, Math.round((today / p.goal) * 100));
  return (
    <div className="flex items-center gap-3 text-sm font-semibold tabular-nums">
      <span
        className={s.today ? "text-orange-400" : "text-stone-500"}
        title={s.today ? "오늘도 이어 갔어요" : "오늘 XP를 얻으면 연속 기록이 이어져요"}
      >
        <span className={s.today ? "" : "grayscale"}>🔥</span> {s.count}
      </span>
      <span className="flex items-center gap-1.5 text-amber-300" title="오늘 XP / 하루 목표">
        ⚡ {today}
        {compact ? null : (
          <>
            <span className="text-stone-500">/ {p.goal}</span>
            <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-stone-800 min-[400px]:block">
              <span className="block h-full rounded-full bg-amber-400 transition-[width]" style={{ width: `${pct}%` }} />
            </span>
          </>
        )}
      </span>
    </div>
  );
}
