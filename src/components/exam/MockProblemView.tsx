"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { PracticeWorkspace } from "@/components/algo/PracticeView";
import { bootRunner } from "@/components/algo/pyRunner";
import TopStats from "@/components/algo/TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { bankHref, findBankProblem, isDrill } from "@/games/algo/bank";
import PracticeLinks from "@/components/algo/PracticeLinks";
import { DRILL_PROBLEMS } from "@/games/algo/drillProblems";
import { LEVELS, stepLabel } from "@/games/algo/levels";
import { findNode, nextNode } from "@/games/algo/path";
import { MOCK_GROUP_LABEL, MOCK_PROBLEMS } from "@/games/algo/mockProblems";
import { XP } from "@/games/algo/gamify";
import { getAlgoProgress, getServerAlgoProgress, recordMockSolve, saveDraft, subscribeAlgo } from "@/lib/algoStorage";

/**
 * Page for one bank problem outside the path: a 랜덤 모의고사 problem
 * (/algo/mock/<id>) or a 단계별 추가 문제 (/algo/drill/<id>). No clock; XP only when it is a step of the path;
 * hints and the answer are available.
 */
export default function MockProblemView({ id }: { id: string }) {
  const p = findBankProblem(id)!;
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const key = `mock:${id}`;
  const drill = isDrill(id);
  const onPath = !!findNode(`drill:${id}`);
  const list = drill ? DRILL_PROBLEMS : MOCK_PROBLEMS;
  const next = list[list.findIndex((x) => x.id === id) + 1];
  const level = drill ? LEVELS.find((l) => l.level === (p as (typeof DRILL_PROBLEMS)[number]).level) : undefined;
  const listHref = drill ? `/dsa/drill#lv-${level?.level ?? 1}` : "/dsa/mock";
  const listLabel = drill ? "단계별 추가 문제" : "랜덤 모의고사 문제";

  useEffect(() => {
    bootRunner().catch(() => {});
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <header className="space-y-1">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex min-w-0 flex-wrap gap-x-4">
            {onPath ? (
              <Link href="/dsa/path" className="whitespace-nowrap text-stone-400 hover:text-stone-200">
                ← 학습 경로
              </Link>
            ) : null}
            <Link href={listHref} className="whitespace-nowrap text-stone-400 hover:text-stone-200">
              {onPath ? "" : "← "}
              {listLabel}
            </Link>
          </span>
          <TopStats compact />
        </div>
        <p className="text-sm font-medium text-amber-500">
          {level ? `📚 ${stepLabel(level.level)} 추가 문제 · ${level.name}` : `⏱ 랜덤 모의고사 문제 · ${MOCK_GROUP_LABEL[p.group]}`}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-stone-100">
            <span className="mr-2 tabular-nums text-amber-500">{p.id}</span>
            {p.title}
          </h1>
          <FavoriteButton fav={{ href: bankHref(p.id), title: p.title, track: "algo", label: `${drill ? "추가 문제" : "모의고사"} ${p.id}` }} />
        </div>
        <p className="text-sm text-stone-500">
          {p.kind} · {p.tier}
          {progress?.mockSolved.includes(key) ? <span className="ml-2 font-medium text-emerald-400">✓ 해결</span> : null}
        </p>
      </header>
      {progress ? (
        <PracticeWorkspace
          key={id}
          practice={p}
          passed={progress.mockSolved.includes(key)}
          initialCode={progress.drafts[key] ?? p.starter}
          onDraft={(code) => saveDraft(key, code)}
          onPass={() => {
            return recordMockSolve(key, onPath ? XP.drill : 0);
          }}
          nextLink={() => {
            const step = onPath ? nextNode(`drill:${id}`, getAlgoProgress()) : null;
            if (onPath) return step ? { href: step.href, label: `경로에서 다음: ${step.title} →` } : { href: "/dsa/path", label: "학습 경로로 →" };
            return next ? { href: bankHref(next.id), label: `다음 문제: ${next.title} →` } : { href: listHref, label: "문제 목록으로 →" };
          }}
          footnote={
            onPath
              ? `처음 통과하면 +${XP.drill} XP`
              : drill
              ? "XP가 없는 연습이에요. 어려운 편인 문제는 랜덤 모의고사에도 나와요."
              : "복습용이라 시간 제한과 XP가 없어요. 시간을 재고 싶으면 랜덤 모의고사로 보세요."
          }
          limitMs={p.timeLimitMs}
        />
      ) : null}
      <PracticeLinks id={id} />
    </main>
  );
}
