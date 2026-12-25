"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { XP } from "@/games/algo/gamify";
import { findMissed, type Question } from "@/games/algo/quiz";
import { awardXp, clearMisses, getAlgoProgress, getServerAlgoProgress, subscribeAlgo } from "@/lib/algoStorage";
import QuizGame from "./QuizGame";

const BATCH = 8;

/** 복수전: the questions answered wrong so far. Right at the first try here takes one off the list. */
export default function RematchView() {
  const p = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  if (!p) return <main className="flex-1" />;
  return <Rematch missed={p.missed} />;
}

function Rematch({ missed }: { missed: string[] }) {
  // Fixed for this visit: the stored list shrinks when the run ends.
  const [items] = useState(() =>
    missed
      .flatMap((key): { key: string; q: Question }[] => {
        const q = findMissed(key);
        return q ? [{ key, q }] : [];
      })
      .slice(0, BATCH),
  );
  const [cleared, setCleared] = useState(0);

  if (items.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 px-4 py-10 text-center">
        <p className="text-7xl">🕊️</p>
        <h1 className="text-2xl font-bold text-stone-100">다시 풀 문제가 없어요</h1>
        <p className="text-stone-400">퀴즈나 보스전에서 틀린 문제가 여기에 모여요.</p>
        <Link href="/dsa/path" className="w-full rounded-2xl border-b-4 border-amber-700 bg-amber-500 py-3 font-bold text-stone-950 hover:bg-amber-400">
          학습 경로로
        </Link>
      </main>
    );
  }

  return (
    <QuizGame
      id={`rematch:${items[0].key}`}
      title="복수전"
      steps={items.map((x) => x.q)}
      onMiss={() => {}}
      onFinish={(r) => {
        // Drop settled questions, and keys whose question was since rewritten.
        clearMisses([...r.clean.map((i) => items[i].key), ...missed.filter((k) => !findMissed(k))]);
        setCleared(r.clean.length);
        const xp = r.clean.length * XP.rematch;
        if (xp) awardXp(xp);
        return xp;
      }}
      next={() => ({ label: "학습 경로로", href: "/dsa/path" })}
      doneNote={
        <p className="text-sm text-stone-400">
          한 번에 맞힌 <span className="font-semibold tabular-nums text-emerald-300">{cleared}</span>문제를 목록에서 지웠어요. 남은 문제는 <span className="tabular-nums">{missed.length}</span>개예요.
        </p>
      }
    />
  );
}
