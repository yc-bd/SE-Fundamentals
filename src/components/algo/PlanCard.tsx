"use client";

import Link from "next/link";
import { useState } from "react";
import { dayKey } from "@/games/algo/gamify";
import { stepLabel } from "@/games/algo/levels";
import { PATH, isDone } from "@/games/algo/path";
import { PLAN_DURATIONS, UNIT_EXTRAS, datedPlan, planWeekOn, type PlanWeek } from "@/games/algo/plan";
import { resetPlanStart, setPlanWeeks, type AlgoProgress } from "@/lib/algoStorage";

const day = (key: string) => key.slice(5).split("-").map(Number).join("/");

/** Selectable study schedule on top of the path: duration picker, active week, and the whole table when unfolded. */
export default function PlanCard({ progress }: { progress: AlgoProgress }) {
  const [open, setOpen] = useState(false);
  const weeks = progress.planWeeks;
  const today = dayKey();
  const startDay = progress.planStartedAt ?? today;
  const plan = datedPlan(weeks, startDay);
  const now = planWeekOn(today, weeks, startDay);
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
          🗓️ 학습 일정
        </h2>
        <button type="button" aria-expanded={open} aria-controls="plan-weeks" onClick={() => setOpen(!open)} className="text-sm text-amber-400 hover:text-amber-300">
          {open ? "일정 접기" : "전체 일정 보기"}
        </button>
      </div>
      <div role="group" aria-label="학습 기간 선택" className="flex flex-wrap gap-2">
        {PLAN_DURATIONS.map((w) => (
          <button
            key={w}
            type="button"
            aria-pressed={weeks === w}
            onClick={() => setPlanWeeks(w)}
            className={`rounded-lg border px-3 py-1 text-xs tabular-nums transition-colors ${
              weeks === w
                ? "border-amber-500 bg-amber-500/15 font-semibold text-amber-300"
                : "border-stone-700 bg-stone-900 text-stone-300 hover:border-stone-500"
            }`}
          >
            {w}주
          </button>
        ))}
      </div>
      {now ? (
        <div className="text-sm leading-6 text-stone-300">
          <p className="font-medium text-amber-300 tabular-nums">
            이번 주는 {now.week}주차 ({day(now.from)}~{day(now.to)}) · {count(now)}
          </p>
          <p>{steps(now)}</p>
          <p className="text-stone-400">{now.focus}</p>
        </div>
      ) : (
        <p className="text-sm leading-6 text-stone-300">
          선택한 <span className="tabular-nums">{weeks}</span>주 일정이 끝났어요. 기간을 바꾸거나 오늘부터 다시 시작할 수 있어요.
        </p>
      )}
      {progress.planStartedAt && progress.planStartedAt !== today ? (
        <button type="button" onClick={() => resetPlanStart()} className="text-xs text-stone-400 underline underline-offset-4 hover:text-amber-300">
          오늘부터 1주차로 다시 시작
        </button>
      ) : null}
      <div id="plan-weeks" hidden={!open} className="space-y-3">
        <ol className="divide-y divide-stone-800 text-sm">
          {plan.map((w) => (
            <li key={w.week} className="grid gap-x-4 py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto]">
              <p className={`tabular-nums ${now?.week === w.week ? "font-semibold text-amber-300" : "text-stone-400"}`}>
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
          일정이 밀렸더라도 후반 주차에는{" "}
          <Link href="/dsa/exam/real-1" className="text-amber-400 hover:text-amber-300">
            1차형 모의고사
          </Link>
          와{" "}
          <Link href="/dsa/exam/real-2" className="text-amber-400 hover:text-amber-300">
            2차형 모의고사
          </Link>
          로 실전 감각을 함께 챙겨 보세요.
        </p>
      </div>
    </section>
  );
}
