"use client";

import Link from "next/link";
import { useState } from "react";
import { dayKey } from "@/games/algo/gamify";
import { stepLabel } from "@/games/algo/levels";
import { PATH, isDone } from "@/games/algo/path";
import { PLAN, UNIT_EXTRAS, planWeekOn, type PlanWeek } from "@/games/algo/plan";
import type { AlgoProgress } from "@/lib/algoStorage";

const day = (key: string) => key.slice(5).split("-").map(Number).join("/");

/** 9-week schedule on top of the path: this week's steps, and the whole table when unfolded. */
export default function PlanCard({ progress }: { progress: AlgoProgress }) {
  const [open, setOpen] = useState(false);
  const now = planWeekOn(dayKey());
  const units = (w: PlanWeek) => PATH.filter((u) => w.levels.includes(u.level));
  const count = (w: PlanWeek) => {
    const nodes = units(w).flatMap((u) => u.nodes);
    return `${nodes.filter((n) => isDone(n, progress)).length}/${nodes.length}`;
  };
  const steps = (w: PlanWeek) =>
    units(w)
      .map((u) => `${stepLabel(u.level)} ${u.name}`)
      .join(" · ");
  const sql = (w: PlanWeek) => w.levels.flatMap((l) => (UNIT_EXTRAS[l] ? [UNIT_EXTRAS[l].sql] : []));

  return (
    <section aria-labelledby="plan-title" className="space-y-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id="plan-title" className="font-semibold text-stone-100">
          🗓️ SW마에스트로 1·2차 9주 일정
        </h2>
        <button type="button" aria-expanded={open} aria-controls="plan-weeks" onClick={() => setOpen(!open)} className="text-sm text-amber-400 hover:text-amber-300">
          {open ? "일정 접기" : "전체 일정 보기"}
        </button>
      </div>
      {now ? (
        <div className="text-sm leading-6 text-stone-300">
          <p className="font-medium text-amber-300 tabular-nums">
            이번 주는 {now.week}주차 ({day(now.from)}~{day(now.to)}) · {count(now)}
          </p>
          <p>{steps(now)}</p>
          <p className="text-stone-400">{now.focus}</p>
        </div>
      ) : null}
      <div id="plan-weeks" hidden={!open} className="space-y-3">
        <ol className="divide-y divide-stone-800 text-sm">
          {PLAN.map((w) => (
            <li key={w.week} className="grid gap-x-4 py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto]">
              <p className={`tabular-nums ${w === now ? "font-semibold text-amber-300" : "text-stone-400"}`}>
                {w.week}주차
                <span className="ml-2 text-xs sm:ml-0 sm:block">
                  {day(w.from)}~{day(w.to)}
                </span>
              </p>
              <div className="min-w-0">
                <p className="text-stone-200">
                  {steps(w)}
                  {sql(w).length ? <span className="text-stone-400 tabular-nums"> · SQL 레벨 {sql(w).join(", ")}</span> : null}
                </p>
                <p className="text-xs leading-5 text-stone-500">{w.focus}</p>
              </div>
              <p className="text-xs text-stone-500 tabular-nums">{count(w)}</p>
            </li>
          ))}
        </ol>
        <p className="text-xs leading-5 text-stone-400">
          밀렸더라도 2월 12일부터는{" "}
          <Link href="/dsa/exam/real-1" className="text-amber-400 hover:text-amber-300">
            1차형 모의고사
          </Link>
          를 시작하세요. 1차를 본 뒤 2차까지 한 주는{" "}
          <Link href="/dsa/exam/real-2" className="text-amber-400 hover:text-amber-300">
            2차형
          </Link>
          과 틀린 문제 다시 쓰기로 채워요.
        </p>
      </div>
      <p className="text-xs leading-5 text-stone-500">작년(17기) 일정인 1차 2/28, 2차 3/7에 맞춘 계획이에요. 올해 날짜는 공고가 나오면 꼭 확인하세요.</p>
    </section>
  );
}
