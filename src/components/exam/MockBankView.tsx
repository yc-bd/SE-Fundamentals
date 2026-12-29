"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import TopStats from "@/components/algo/TopStats";
import DialectToggle from "@/components/sql/DialectToggle";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { DIFFICULTY_TONE } from "@/components/algo/train/bits";
import { byDifficulty, difficultyOf } from "@/games/algo/difficulty";
import { drillsOfLevel, EXAM_MOCK_POOL } from "@/games/algo/bank";
import { LEVELS, stepLabel, stepOf } from "@/games/algo/levels";
import { MOCK_GROUP_LABEL, type MockGroup } from "@/games/algo/mockProblems";
import { SQL_MOCK_GROUP, SQL_MOCK_GROUP_LABEL, SQL_MOCK_PROBLEMS, type SqlMockGroup } from "@/games/sql/mockProblems";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo } from "@/lib/algoStorage";

interface Row {
  id: string;
  title: string;
  sub: string;
}

type Track = "algo" | "sql" | "drill";

const COPY: Record<Track, { kicker: string; title: string; body: string; back: string; backHref: string }> = {
  algo: {
    kicker: "⏱ 알고리즘-수련",
    title: "랜덤 모의고사 문제",
    body: "랜덤 모의고사에 나오는 문제 전체예요(쉬운 문제를 뺀 단계별 추가 문제 포함). 시험에서 틀렸거나 헷갈린 문제를 시간 제한 없이 다시 풀고, 힌트와 정답 코드로 복습하세요. ☆로 즐겨찾기할 수 있어요.",
    back: "알고리즘-수련",
    backHref: "/dsa",
  },
  sql: {
    kicker: "⏱ SQL",
    title: "랜덤 모의고사 문제",
    body: "랜덤 모의고사에 나오는 문제 전체예요. 시험에서 틀렸거나 헷갈린 문제를 시간 제한 없이 다시 풀고, 힌트와 정답 쿼리로 복습하세요. ☆로 즐겨찾기할 수 있어요.",
    back: "SQL 레벨",
    backHref: "/sql",
  },
  drill: {
    kicker: "📚 알고리즘-수련",
    title: "단계별 추가 문제",
    body: "단계마다 배운 도구를 다른 문제로 한 번 더 써 보는 연습이에요. 일부는 기초 레벨 경로에 들어 있고 나머지는 선택이에요. 백준 브론즈~플래티넘 수준이 경로 순서대로 있어요. 어려운 편인 문제는 랜덤 모의고사에도 나와요.",
    back: "알고리즘-수련",
    backHref: "/dsa",
  },
};

/** "랜덤 모의고사 문제" (every exam-bank problem by type) or "단계별 추가 문제" (drills by path step). */
export default function MockBankView({ track }: { track: Track }) {
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const prefix = track === "sql" ? "sqlMock" : "mock";
  const copy = COPY[track];
  const groups: { label: string; anchor?: string; rows: Row[] }[] =
    track === "algo"
      ? (Object.keys(MOCK_GROUP_LABEL) as MockGroup[]).map((g) => ({
          label: MOCK_GROUP_LABEL[g],
          rows: byDifficulty(EXAM_MOCK_POOL.filter((p) => p.group === g)).map((p) => ({ id: p.id, title: p.title, sub: `${p.kind} · ${p.tier}` })),
        }))
      : track === "drill"
        ? [...LEVELS].sort((a, b) => (stepOf(a.level) ?? 99) - (stepOf(b.level) ?? 99)).map((l) => ({
            label: `${stepLabel(l.level)} · ${l.name} (${l.difficulty})`,
            anchor: `lv-${l.level}`,
            rows: byDifficulty(drillsOfLevel(l.level)).map((p) => ({ id: p.id, title: p.title, sub: `${p.kind} · ${p.tier}` })),
          }))
        : (Object.keys(SQL_MOCK_GROUP_LABEL) as SqlMockGroup[]).map((g) => ({
            label: SQL_MOCK_GROUP_LABEL[g],
            rows: SQL_MOCK_PROBLEMS.filter((p) => SQL_MOCK_GROUP[p.id] === g).map((p) => ({ id: p.id, title: p.title, sub: p.tables.join(" · ") })),
          }));
  const total = groups.reduce((a, g) => a + g.rows.length, 0);
  const solved = progress ? groups.flatMap((g) => g.rows).filter((r) => progress.mockSolved.includes(`${prefix}:${r.id}`)).length : 0;
  const base = track === "sql" ? "/sql" : "/dsa";
  const page = track === "drill" ? "drill" : "mock";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <Link href={copy.backHref} className="whitespace-nowrap text-stone-400 hover:text-stone-200">
            ← {copy.back}
          </Link>
          <TopStats compact />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-amber-500">{copy.kicker}</p>
          <h1 className="text-2xl font-bold tracking-tight text-stone-100">{copy.title}</h1>
          <p className="text-sm leading-6 text-stone-400">{copy.body}</p>
        </div>
        {track === "sql" ? <DialectToggle note /> : null}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm tabular-nums text-stone-400">
            {solved} / {total} 해결
          </span>
          <Link href={`${base}/exam/${track === "sql" ? "sql-random" : "algo-random"}`} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400">
            🎲 랜덤 모의고사 보기 →
          </Link>
        </div>
      </header>
      {groups.map((g) => (
        <section key={g.label} id={g.anchor} className="scroll-mt-20 space-y-2">
          <h2 className="text-sm font-semibold text-stone-300">
            {g.label} <span className="font-normal tabular-nums text-stone-500">{g.rows.length}</span>
          </h2>
          <ul className="space-y-1.5">
            {g.rows.map((r) => {
              const ok = progress?.mockSolved.includes(`${prefix}:${r.id}`);
              return (
                <li key={r.id} className="flex items-center gap-2 rounded-lg border border-stone-800 bg-stone-900/60 px-3 py-2">
                  <Link href={`${base}/${page}/${r.id}`} className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 hover:text-amber-300">
                    <span className="w-10 shrink-0 text-xs tabular-nums text-amber-500">{r.id}</span>
                    {track === "sql" ? null : <span className={`text-xs font-semibold ${DIFFICULTY_TONE[difficultyOf(r.id)]}`}>{difficultyOf(r.id)}</span>}
                    <span className="text-sm text-stone-100">{r.title}</span>
                    <span className="text-xs text-stone-500">{r.sub}</span>
                  </Link>
                  {ok ? <span className="text-sm text-emerald-400" aria-label="해결">✓</span> : null}
                  <FavoriteButton
                    compact
                    fav={{ href: `${base}/${page}/${r.id}`, title: r.title, track: track === "sql" ? "sql" : "algo", label: `${track === "drill" ? "추가 문제" : "모의고사"} ${r.id}` }}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}
