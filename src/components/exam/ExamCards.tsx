"use client";

import Link from "next/link";
import { clock, examsOf, PASS_LABEL, examSize, passLine, passVerdict, type ExamDef } from "@/games/exam/exams";
import { stepLabel } from "@/games/algo/levels";
import type { AlgoProgress } from "@/lib/algoStorage";

/** "실전 모의고사" section shown at the end of a learning path. */
export default function ExamCards({ track, progress }: { track: ExamDef["track"]; progress: AlgoProgress | null }) {
  const exams = examsOf(track);
  const base = track === "algo" ? "/dsa" : "/sql";
  return (
    <section aria-labelledby={`exam-${track}`} className="mx-4 mt-6 space-y-3 sm:mx-6">
      <div>
        <h2 id={`exam-${track}`} className="text-lg font-bold text-stone-100">
          ⏱ 실전 모의고사 · 타임어택
        </h2>
        <p className="text-sm text-stone-400">
          {track === "algo" ? "알고리즘 4문제 + SQL 1문제가 실제 시험의 구성이에요. 유형별로 더 풀고 싶으면 6문제 세트를 골라요." : "4문제 묶음을 제한 시간 안에."} 힌트 없이 실전처럼 풀고, 끝나면 정답 코드로 복기해요. 합격 안전선{" "}
          <span className="tabular-nums text-emerald-400">{passLine(exams[0]).safe}솔</span>(합격 후기 기반 추정).
        </p>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        <Link href={`${base}/mock`} className="inline-block text-sm text-amber-400 hover:text-amber-300">
          📚 랜덤 모의고사 문제 전체 보기 · 복습 · 즐겨찾기 →
        </Link>
        {track === "algo" ? (
          <Link href="/dsa/drill" className="inline-block text-sm text-amber-400 hover:text-amber-300">
            📚 단계별 추가 문제 →
          </Link>
        ) : null}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {exams.map((e) => {
          const random = !Array.isArray(e.items);
          const best = progress?.examBest[e.id];
          const run = progress?.examRuns[e.id];
          const live = run && run.finishedAt === null;
          return (
            <li key={e.id} className={random && !e.real ? "sm:col-span-2 lg:col-span-3" : undefined}>
              <Link
                href={`${base}/exam/${e.id}`}
                className={`flex h-full flex-col gap-1 rounded-xl border p-4 ${
                  random ? "border-amber-500 bg-amber-950/40 hover:bg-amber-950/70" : "border-amber-800/60 bg-stone-900/70 hover:border-amber-500"
                }`}
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className={`font-semibold ${random ? "text-lg text-amber-100" : "text-stone-100"}`}>{e.title}</span>
                  {random ? <span className="rounded bg-amber-600 px-1.5 py-0.5 text-[11px] font-bold text-stone-950">🎲 매번 새 문제</span> : null}
                  {e.real ? <span className="rounded bg-emerald-900 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-200">실전 구성 4+1</span> : null}
                  {e.after !== undefined ? (
                    <span className="rounded bg-stone-800 px-1.5 py-0.5 text-[11px] tabular-nums text-stone-300">{stepLabel(e.after)} 끝</span>
                  ) : null}
                </span>
                <span className="flex-1 text-xs text-stone-400">{e.desc}</span>
                <span className="mt-2 text-xs tabular-nums text-amber-300">
                  {live ? "▶ 진행 중 · 이어서 풀기" : best ? `최고 ${best.solved} / ${best.total} · ${clock(best.timeMs)} · ${PASS_LABEL[passVerdict(e, best.solved)]}` : `${examSize(e)}문제 · 기본 ${e.minutes[0]}분`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
