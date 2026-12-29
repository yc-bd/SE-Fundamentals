"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { PROBLEMS_BY_DIFFICULTY, countByDifficulty, isProblemDone } from "@/games/algo/allProblems";
import type { Difficulty } from "@/games/algo/difficulty";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo } from "@/lib/algoStorage";
import TopStats from "./TopStats";
import { DIFFICULTY_TONE } from "./train/bits";

const ABOUT: Record<Difficulty, string> = {
  쉬움: "배운 도구 하나를 그대로 쓰면 풀려요. 처음 배우는 순서대로 있어요.",
  보통: "도구 두 개를 합치거나 생각을 하나 더 해야 해요. 쉬움을 절반쯤 풀고 와도 괜찮아요.",
  어려움: "여러 단계를 스스로 나눠야 해요. 못 풀어도 괜찮으니 힌트를 한 단계씩 열어 보세요.",
};

/** /dsa/problems: every Python problem, 쉬움 → 보통 → 어려움. */
export default function DifficultyListView() {
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const next = progress ? PROBLEMS_BY_DIFFICULTY.find((p) => !isProblemDone(p, progress)) : undefined;
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <Link href="/dsa" className="whitespace-nowrap text-stone-400 hover:text-stone-200">
            ← 알고리즘-수련
          </Link>
          <TopStats compact />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-100">난이도순 전체 문제</h1>
        <p className="text-sm leading-6 text-stone-400">쉬운 문제 → 중간 문제 → 어려운 문제 순서예요. 위에서부터 차례로 풀면 돼요. 잠긴 문제는 없어요.</p>
        {next ? (
          <Link href={next.href} className="flex items-center justify-between gap-3 rounded-xl bg-amber-500 px-4 py-3 font-semibold text-stone-950 hover:bg-amber-400">
            <span>다음 문제: {next.title}</span>
            <span aria-hidden>→</span>
          </Link>
        ) : null}
      </header>
      {progress
        ? countByDifficulty(progress).map(({ difficulty, done, total }) => (
            <section key={difficulty} id={difficulty} className="scroll-mt-20 space-y-2">
              <h2 className="flex items-baseline justify-between gap-3">
                <span className={`text-lg font-bold ${DIFFICULTY_TONE[difficulty]}`}>{difficulty}</span>
                <span className="text-sm text-stone-400 tabular-nums">
                  {done} / {total} 해결
                </span>
              </h2>
              <p className="text-sm leading-6 text-stone-400">{ABOUT[difficulty]}</p>
              <ol className="space-y-1.5">
                {PROBLEMS_BY_DIFFICULTY.filter((p) => p.difficulty === difficulty).map((p, i) => (
                  <li key={p.id}>
                    <Link href={p.href} className="flex items-center gap-3 rounded-lg border border-stone-800 bg-stone-900/60 px-3 py-2.5 hover:border-amber-500">
                      <span className="w-7 shrink-0 text-right text-xs text-stone-500 tabular-nums">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="text-sm text-stone-100">{p.title}</span> <span className="ml-1 text-xs text-stone-500">{p.topic}</span>
                      </span>
                      {isProblemDone(p, progress) ? <span className="text-sm text-emerald-400">✓ 해결</span> : null}
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ))
        : null}
    </main>
  );
}
