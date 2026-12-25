"use client";

import { useEffect, useState } from "react";
import { TRAIN_MINUTES, timeLeft } from "@/games/algo/review";
import { setTrainTimer, type TrainTimer } from "@/lib/algoStorage";

const FULL = TRAIN_MINUTES * 60_000;

export const startTimer = (id: string, leftMs = FULL) => setTrainTimer({ id, leftMs, endsAt: Date.now() + leftMs });

/** Stops the clock where it is (solved, or giving up). */
export function pauseTimer(t: TrainTimer | null, id: string) {
  if (t?.id === id && t.endsAt !== null) setTrainTimer({ id, leftMs: timeLeft(t, Date.now()), endsAt: null });
}

/** 20-minute timer of one problem. It keeps running across pages and reloads. */
export default function TimerBar({ id, timer }: { id: string; timer: TrainTimer | null }) {
  const mine = timer?.id === id ? timer : null;
  const running = !!mine && mine.endsAt !== null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [running]);

  const left = mine ? Math.min(FULL, timeLeft(mine, now)) : FULL;
  const s = Math.ceil(left / 1000);
  const over = !!mine && left === 0;
  return (
    <div className={`rounded-xl border px-3 py-2 lg:sticky lg:top-0 lg:z-10 ${over ? "border-rose-700 bg-rose-950" : "border-stone-800 bg-stone-900"}`}>
      <div className="flex items-center gap-3">
        <span role="timer" aria-label="남은 시간" className={`font-mono text-lg font-semibold tabular-nums ${over ? "text-rose-300" : left < 5 * 60_000 ? "text-amber-300" : "text-stone-100"}`}>
          {String(Math.floor(s / 60)).padStart(2, "0")}:{String(s % 60).padStart(2, "0")}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-800">
          <div className="h-full bg-amber-500" style={{ width: `${(left / FULL) * 100}%` }} />
        </div>
        {over ? null : (
          <button
            type="button"
            onClick={() => {
              setNow(Date.now());
              if (running) pauseTimer(mine, id);
              else startTimer(id, mine?.leftMs);
            }}
            className="rounded-lg border border-stone-700 px-2.5 py-1 text-xs text-stone-200 hover:border-amber-500"
          >
            {running ? "멈춤" : mine && left < FULL ? "이어서" : "시작"}
          </button>
        )}
        {mine ? (
          <button type="button" onClick={() => setTrainTimer(null)} className="text-xs text-stone-500 hover:text-stone-300">
            처음부터
          </button>
        ) : null}
      </div>
      {over ? <p className="mt-1 text-sm text-rose-200">20분이 지났어요. 더 붙잡지 말고 힌트를 하나씩 열어 보세요.</p> : null}
    </div>
  );
}
