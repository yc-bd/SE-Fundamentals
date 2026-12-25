"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BadgeCard, RankCard } from "@/components/path/RewardCards";
import SyncPanel from "@/components/profile/SyncPanel";
import { streak } from "@/games/algo/gamify";
import { PATH_PROBLEMS } from "@/games/algo/levels";
import { DRILL_PROBLEMS } from "@/games/algo/drillProblems";
import { MOCK_PROBLEMS } from "@/games/algo/mockProblems";
import { EXAMS, PASS_LABEL, clock, passVerdict } from "@/games/exam/exams";
import { SQL_PROBLEMS } from "@/games/sql/levels";
import { SQL_MOCK_PROBLEMS } from "@/games/sql/mockProblems";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo, type AlgoProgress } from "@/lib/algoStorage";

const VERDICT_TONE = { safe: "text-emerald-400", border: "text-amber-300", short: "text-red-300" } as const;

/** 내 기록: coding progress, mock-exam bests and the gomoku dashboard (kept off the home screen). */
export default function ProfileView() {
  const p = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6">
      <header className="space-y-1">
        <Link href="/" className="text-sm text-stone-400 hover:text-stone-200">
          ← 홈
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-stone-100 sm:text-3xl">내 기록</h1>
        <p className="text-sm text-stone-500">기록은 이 브라우저에 저장돼요. 기기 동기화를 켜면 동기화 서버에도 저장돼 다른 기기와 맞춰져요.</p>
      </header>
      <SyncPanel />
      {p ? <Coding p={p} /> : <div className="h-40 animate-pulse rounded-2xl bg-stone-900/60" />}
    </main>
  );
}

function Stat({ label, value, sub, href }: { label: string; value: string; sub?: string; href?: string }) {
  const body = (
    <>
      <div className="text-xs text-stone-500">{label}</div>
      <div className="text-2xl font-bold tabular-nums text-stone-100">{value}</div>
      {sub ? <div className="text-xs tabular-nums text-stone-500">{sub}</div> : null}
    </>
  );
  const cls = "block rounded-xl border border-stone-800 bg-stone-900/60 p-4";
  return href ? (
    <Link href={href} className={`${cls} hover:border-amber-600`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Coding({ p }: { p: AlgoProgress }) {
  const s = streak(p.days);
  const algo = PATH_PROBLEMS.filter((x) => p.solved.includes(x.id)).length;
  const sql = SQL_PROBLEMS.filter((x) => p.sqlSolved.includes(x.id)).length;
  const mockTotal = MOCK_PROBLEMS.length + SQL_MOCK_PROBLEMS.length;
  const drillDone = DRILL_PROBLEMS.filter((x) => p.mockSolved.includes(`mock:${x.id}`)).length;
  const favAlgo = p.favorites.filter((f) => f.track === "algo").length;
  const favSql = p.favorites.length - favAlgo;
  const taken = EXAMS.filter((e) => p.examBest[e.id]);

  return (
    <section aria-labelledby="coding-heading" className="space-y-4">
      <h2 id="coding-heading" className="text-lg font-semibold text-stone-200">
        코딩
      </h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
        <Stat label="총 XP" value={String(p.xp)} />
        <Stat label="연속 학습" value={`🔥 ${s.count}일`} sub={s.today ? "오늘도 이어 감" : "오늘 아직"} />
        <Stat label="기초 레벨 문제" value={`${algo}`} sub={`/ ${PATH_PROBLEMS.length}`} href="/dsa/path" />
        <Stat label="SQL 문제" value={`${sql}`} sub={`/ ${SQL_PROBLEMS.length}`} href="/sql" />
        <Stat label="모의고사 문제" value={`${p.mockSolved.length - drillDone}`} sub={`/ ${mockTotal}`} href="/dsa/mock" />
        <Stat label="추가 문제" value={`${drillDone}`} sub={`/ ${DRILL_PROBLEMS.length}`} href="/dsa/drill" />
        <Stat label="즐겨찾기" value={`${p.favorites.length}`} sub={`알고리즘 ${favAlgo} · SQL ${favSql}`} />
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <RankCard xp={p.xp} />
        <BadgeCard progress={p} />
      </div>

      <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
        <h3 className="text-sm font-medium text-stone-300">모의고사 최고 기록</h3>
        {taken.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">
            아직 본 모의고사가 없어요.{" "}
            <Link href="/dsa/exam/algo-random" className="text-amber-400 hover:text-amber-300">
              랜덤 모의고사 보기 →
            </Link>
          </p>
        ) : (
          <table className="mt-2 w-full text-sm tabular-nums">
            <caption className="sr-only">모의고사 최고 기록</caption>
            <thead>
              <tr className="text-left text-xs text-stone-500">
                <th className="py-1 font-medium">시험</th>
                <th className="py-1 text-right font-medium">맞힘</th>
                <th className="hidden py-1 text-right font-medium sm:table-cell">시간</th>
                <th className="py-1 text-right font-medium">판정</th>
                <th className="hidden py-1 text-right font-medium sm:table-cell">응시</th>
              </tr>
            </thead>
            <tbody>
              {taken.map((e) => {
                const b = p.examBest[e.id];
                const v = passVerdict(e, b.solved);
                return (
                  <tr key={e.id} className="border-t border-stone-800">
                    <td className="py-2">
                      <Link href={`/${e.track === "algo" ? "dsa" : "sql"}/exam/${e.id}`} className="text-stone-200 hover:text-amber-300">
                        <span className="mr-1.5 text-xs text-stone-500">{e.track === "algo" ? "DSA" : "SQL"}</span>
                        {e.title}
                      </Link>
                    </td>
                    <td className="py-2 text-right text-stone-100">
                      {b.solved} / {b.total}
                    </td>
                    <td className="hidden py-2 text-right text-stone-400 sm:table-cell">{clock(b.timeMs)}</td>
                    <td className={`py-2 text-right font-medium ${VERDICT_TONE[v]}`}>{PASS_LABEL[v]}</td>
                    <td className="hidden py-2 text-right text-stone-400 sm:table-cell">{p.examCount[e.id] ?? 0}회</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
