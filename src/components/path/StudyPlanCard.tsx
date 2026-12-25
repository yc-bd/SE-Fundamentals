"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  STUDY_PLANS,
  planForWeeks,
  splitIntoWeeks,
  trackDailyHours,
  unitsForTrack,
  type StudyTrack,
  type StudyWeeks,
} from "@/games/path/studyPlan";
import {
  getAlgoProgress,
  getServerAlgoProgress,
  saveStudyPlan,
  subscribeAlgo,
  type AlgoProgress,
  type SavedStudyPlan,
} from "@/lib/algoStorage";
import { SyncTrigger } from "@/components/SyncModal";

function savedPlanFor(progress: AlgoProgress | null, track: StudyTrack): SavedStudyPlan {
  const existing = progress?.studyPlans?.[track];
  if (existing) return existing;
  return track === "dsa" ? { weeks: progress?.planWeeks ?? 8, currentWeek: 1 } : { weeks: 6, currentWeek: 1 };
}

export default function StudyPlanCard({ track }: { track: StudyTrack }) {
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const [tableOpen, setTableOpen] = useState(true);

  const saved = savedPlanFor(progress, track);
  const otherTrack: StudyTrack = track === "dsa" ? "sql" : "dsa";
  const otherSaved = savedPlanFor(progress, otherTrack);

  const plan = planForWeeks(saved.weeks);
  const trackHours = trackDailyHours(plan, track);
  const rows = splitIntoWeeks(unitsForTrack(track), saved.weeks, track);
  const nowRow = rows[Math.min(Math.max(saved.currentWeek, 1), rows.length) - 1] ?? rows[0];
  const nextRow = rows[nowRow.week] ?? null;

  function selectWeeks(weeks: StudyWeeks) {
    saveStudyPlan(track, {
      weeks,
      currentWeek: Math.min(saved.currentWeek, weeks),
    });
  }

  function setCurrentWeek(week: number) {
    saveStudyPlan(track, {
      weeks: saved.weeks,
      currentWeek: Math.max(1, Math.min(saved.weeks, week)),
    });
  }

  const pct = Math.min(100, Math.round((nowRow.week / saved.weeks) * 100));

  return (
    <section
      aria-label={`${track.toUpperCase()} 학습 일정`}
      className="space-y-5 rounded-2xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-amber-400">
            {track === "dsa" ? "DSA 학습 일정 (/dsa)" : "SQL 학습 일정 (/sql)"}
          </p>
          <h2 className="text-lg font-bold text-stone-100">
            목표 기간을 고르면 주차별 범위가 자동으로 나뉘어요
          </h2>
          <p className="text-xs text-stone-400">
            {otherTrack.toUpperCase()} 트랙과 독립적으로 저장돼요. 원하는 페이스로 자유롭게 조정하세요.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SyncTrigger />
          <span className="rounded-full border border-stone-700 bg-stone-950/70 px-3 py-1 text-xs font-medium text-stone-300 tabular-nums">
            합산 {plan.totalDaily} / 일 · {track.toUpperCase()} {trackHours}
          </span>
        </div>
      </div>

      <div role="group" aria-label="목표 기간 선택" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {STUDY_PLANS.map((p) => {
          const active = p.weeks === saved.weeks;
          return (
            <button
              key={p.weeks}
              type="button"
              aria-pressed={active}
              onClick={() => selectWeeks(p.weeks)}
              className={`rounded-xl border px-3.5 py-3 text-left transition-colors ${
                active
                  ? "border-amber-500 bg-amber-500/15 ring-1 ring-amber-500/30"
                  : "border-stone-800 bg-stone-950/50 hover:border-stone-600"
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className={`text-sm font-bold tabular-nums ${active ? "text-amber-300" : "text-stone-100"}`}>
                  {p.weeks}주 {p.totalDaily}/일
                </span>
                <span className="text-[11px] text-stone-400">{p.label}</span>
              </div>
              <p className="mt-1 text-xs text-stone-400 tabular-nums">
                DSA {p.dsaDaily} + SQL {p.sqlDaily}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-amber-700/50 bg-amber-500/10 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-300 tabular-nums">
              이번 주 목표 · {nowRow.week}주차
            </span>
            <span className="text-xs text-amber-200/80 tabular-nums">{nowRow.check}</span>
          </div>
          <p className="text-sm font-semibold leading-6 text-stone-100">{nowRow.range}</p>
          <div className="h-2 overflow-hidden rounded-full bg-stone-900/80">
            <div
              className="h-full rounded-full bg-amber-400 transition-[width]"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2 rounded-xl border border-stone-800 bg-stone-950/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-stone-400 tabular-nums">
              {nextRow ? `다음 주 예정 · ${nextRow.week}주차` : "다음 주 예정"}
            </span>
            {nextRow ? <span className="text-xs text-stone-500 tabular-nums">{nextRow.check}</span> : null}
          </div>
          <p className="text-sm leading-6 text-stone-300">
            {nextRow ? nextRow.range : "마지막 주차예요"}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          aria-expanded={tableOpen}
          onClick={() => setTableOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800/70 px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-amber-500 hover:text-amber-300"
        >
          <span>{tableOpen ? "주차 표 접기" : "전체 주차 표 보기"}</span>
          <span aria-hidden>{tableOpen ? "▴" : "▾"}</span>
        </button>

        {tableOpen ? (
          <div className="overflow-x-auto rounded-xl border border-stone-800">
            <table className="w-full min-w-[34rem] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-stone-800 bg-stone-950/70 text-xs text-stone-400">
                  <th className="w-28 px-3 py-2.5 font-medium">주차</th>
                  <th className="px-3 py-2.5 font-medium">학습 범위 (이 주차에 끝낼 목표)</th>
                  <th className="w-28 px-3 py-2.5 font-medium">일일 권장 시간</th>
                  <th className="w-28 px-3 py-2.5 font-medium">마무리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800/80">
                {rows.map((r) => {
                  const isCurrent = r.week === nowRow.week;
                  const isNext = nextRow?.week === r.week;
                  return (
                    <tr
                      key={r.week}
                      className={isCurrent ? "bg-amber-500/10" : isNext ? "bg-stone-900/40" : "bg-transparent"}
                    >
                      <td className="px-3 py-2.5 align-top">
                        <button
                          type="button"
                          onClick={() => setCurrentWeek(r.week)}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-semibold tabular-nums transition-colors ${
                            isCurrent
                              ? "bg-amber-500 text-stone-950"
                              : "text-stone-200 hover:bg-stone-800 hover:text-amber-300"
                          }`}
                        >
                          <span>{r.week}주차</span>
                        </button>
                        {isCurrent ? (
                          <span className="ml-1.5 inline-block rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            이번 주
                          </span>
                        ) : isNext ? (
                          <span className="ml-1.5 inline-block rounded bg-stone-800 px-1.5 py-0.5 text-[10px] font-medium text-stone-400">
                            다음 주
                          </span>
                        ) : null}
                      </td>
                      <td className={`px-3 py-2.5 align-top leading-5 ${isCurrent ? "font-medium text-stone-100" : "text-stone-300"}`}>
                        {r.range}
                      </td>
                      <td className="px-3 py-2.5 align-top text-stone-400 tabular-nums">{trackHours}/일</td>
                      <td className="px-3 py-2.5 align-top text-stone-400">{r.check}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 pt-3 text-xs">
        <Link
          href={otherTrack === "dsa" ? "/dsa" : "/sql"}
          className="text-stone-400 hover:text-amber-300"
        >
          {otherTrack.toUpperCase()} 학습 일정 보기 ({otherSaved.weeks}주) →
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={nowRow.week <= 1}
            onClick={() => setCurrentWeek(nowRow.week - 1)}
            className="rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 font-medium text-stone-200 hover:border-amber-500 hover:text-amber-300 disabled:opacity-40"
          >
            이전
          </button>
          <span className="min-w-[5.5rem] text-center font-semibold text-stone-200 tabular-nums">
            {nowRow.week}주차 / {saved.weeks}주
          </span>
          <button
            type="button"
            disabled={nowRow.week >= saved.weeks}
            onClick={() => setCurrentWeek(nowRow.week + 1)}
            className="rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 font-medium text-stone-200 hover:border-amber-500 hover:text-amber-300 disabled:opacity-40"
          >
            다음
          </button>
        </div>
      </div>
    </section>
  );
}
