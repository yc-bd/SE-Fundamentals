"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getPractice, type Practice } from "@/games/algo/chapters";
import { campWorldOf, draftKey } from "@/games/algo/camp";
import { fnDraftKey, starterOf } from "@/games/algo/fn";
import { XP } from "@/games/algo/gamify";
import { LEVELS, stepLabel } from "@/games/algo/levels";
import { isOffPath, nextNode } from "@/games/algo/path";
import { completeBasic, getAlgoProgress, getServerAlgoProgress, saveDraft, subscribeAlgo } from "@/lib/algoStorage";
import PracticeLinks from "./PracticeLinks";
import TopStats from "./TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { bootRunner } from "./pyRunner";
import FnStatement from "./solve/FnStatement";
import { LockedSolution, StepHints } from "./solve/Guide";
import SolveLayout from "./solve/SolveLayout";
import SolvePanel from "./solve/SolvePanel";
import { fileTaskOf, useSolve } from "./solve/useSolve";

const LIMIT_MS = 4000;

export default function PracticeView({ id }: { id: string }) {
  const practice = getPractice(id)!;
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const offPath = isOffPath("practice", id);
  const level = LEVELS.find((l) => l.level === practice.level);
  const mission = !!campWorldOf(id);
  const draft = fnDraftKey(draftKey(id));
  const xp = mission ? XP.mission : XP.practice;

  useEffect(() => {
    bootRunner().catch(() => {});
  }, []);

  const shell = "mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6";
  const header = (
    <header className="space-y-1">
      <div className="flex items-center justify-between gap-3 text-sm">
        <Link href="/dsa/path" className="whitespace-nowrap text-stone-400 hover:text-stone-200">
          ← 학습 경로
        </Link>
        <TopStats compact />
      </div>
      <p className="text-sm font-medium text-amber-500">
        {mission ? `🛠️ 실전 미션 · 1단계 ${campWorldOf(id)!.name}` : `🛠️ 연습 문제 · ${offPath ? "경로 밖" : stepLabel(practice.level)} ${level?.name ?? "DSA 파이썬 문법"}`}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-stone-100">{practice.title}</h1>
        <FavoriteButton fav={{ href: `/dsa/practice/${practice.id}`, title: practice.title, track: "algo", label: mission ? "실전 미션" : `연습 ${practice.id}` }} />
      </div>
    </header>
  );
  if (!progress) return <main className={shell}>{header}</main>;
  return (
    <main className={shell}>
      {header}
      <PracticeWorkspace
        key={id}
        practice={practice}
        passed={progress.basics.includes(id)}
        initialCode={progress.drafts[draft]}
        onDraft={(code) => saveDraft(draft, code)}
        onPass={() => completeBasic(id, xp)}
        nextLink={() => {
          const next = nextNode(`practice:${id}`, getAlgoProgress());
          return next
            ? { href: next.href, label: `다음: ${next.kind === "solve" ? "코딩테스트 문제 풀기" : next.kind === "quiz" ? `${next.title} 퀴즈` : next.kind === "boss" ? `보스전 · ${next.title}` : next.title} →` }
            : null;
        }}
        footnote={`통과하면 +${xp} XP`}
      />
    </main>
  );
}

/** What the workspace needs: chapter practices, extra problems and mock-exam problems all fit. */
export type PracticeLike = Pick<Practice, "id" | "examples">;

type Tab = "problem" | "hints" | "solution";
const TABS: { id: Tab; label: string }[] = [
  { id: "problem", label: "문제" },
  { id: "hints", label: "힌트" },
  { id: "solution", label: "해설" },
];

/** Problem on the left, editor and grading on the right. */
export function PracticeWorkspace({
  practice,
  passed,
  initialCode,
  onDraft,
  onPass,
  nextLink,
  footnote,
  limitMs = LIMIT_MS,
}: {
  practice: PracticeLike;
  passed: boolean;
  /** Saved draft, if any. */
  initialCode: string | undefined;
  onDraft: (code: string) => void;
  /** Called on a full pass; returns XP gained (0 for none). */
  onPass: () => number;
  /** Where to go after passing. */
  nextLink: () => { href: string; label: string } | null;
  footnote?: string;
  limitMs?: number;
}) {
  const task = useMemo(() => fileTaskOf(practice, limitMs), [practice, limitMs]);
  const [code, setCode] = useState(initialCode ?? starterOf(task.spec));
  const [tab, setTab] = useState<Tab>("problem");
  const [hints, setHints] = useState(0);
  const [gained, setGained] = useState(0);
  const saveTimer = useRef<number | undefined>(undefined);
  const solve = useSolve({
    task,
    code,
    onSubmit: (ok) => {
      if (ok) setGained(onPass());
    },
  });

  const onCode = (next: string) => {
    setCode(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => onDraft(next), 400);
  };
  const next = passed ? nextLink() : null;
  const nextButton = next ? (
    <Link href={next.href} className="block rounded-xl border-b-4 border-amber-700 bg-amber-500 py-2.5 text-center font-bold text-stone-950 hover:bg-amber-400">
      {next.label}
    </Link>
  ) : null;

  return (
    <SolveLayout
      tabs={TABS}
      tab={tab}
      onTab={setTab}
      left={
        tab === "problem" ? (
          <FnStatement spec={task.spec} examples={task.examples}>
            <PracticeLinks id={practice.id} />
            <p className="text-xs text-stone-500">
              {passed ? <span className="mr-2 text-emerald-400">✓ 통과함</span> : null}
              {footnote}
            </p>
            {solve.report ? null : nextButton}
          </FnStatement>
        ) : tab === "hints" ? (
          <StepHints spec={task.spec} opened={hints} onOpen={setHints} />
        ) : (
          <LockedSolution spec={task.spec} example={task.examples[0]} open={passed} />
        )
      }
      right={
        <SolvePanel
          solve={solve}
          code={code}
          onCode={onCode}
          reveal
          afterPass={
            <div className="space-y-2">
              {gained ? <p className="font-semibold text-amber-300 tabular-nums">🎉 +{gained} XP</p> : null}
              {nextButton}
            </div>
          }
          afterFail={
            <button type="button" onClick={() => setTab("hints")} className="text-sm font-medium text-sky-300 hover:text-sky-200">
              막혔나요? 풀이 순서를 한 단계씩 보기 →
            </button>
          }
        />
      }
    />
  );
}
