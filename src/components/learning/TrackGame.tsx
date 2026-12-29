"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { difficultyLabels, type Track } from "@/games/learning/types";
import { useLearningProgress } from "@/lib/learningStorage";
import StageSession, { ProgressBar } from "./StageSession";

export default function TrackGame({ track }: { track: Track }) {
  const { progress, ready } = useLearningProgress(track.id);
  const [selected, setSelected] = useState<string | null>(null);
  const stages = track.sections.flatMap((section) => section.stages);
  const cleared = new Set(progress.cleared);
  const activeIndex = stages.findIndex((stage) => stage.id === selected);
  const active = stages[activeIndex];
  const completed = stages.filter((stage) => cleared.has(stage.id)).length;
  const returningFromStage = useRef(false);
  const otherTrack = track.id === "network"
    ? { path: "/architecture", title: "시스템 아키텍처 기본" }
    : { path: "/network", title: "네트워크 기본" };

  function openStage(id: string) {
    setSelected(id);
    window.scrollTo({ top: 0 });
  }

  function exitStage() {
    returningFromStage.current = true;
    setSelected(null);
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-5 sm:gap-7 sm:px-6 sm:py-8">
      <nav aria-label="학습 트랙 이동" className="flex flex-wrap items-center justify-between gap-x-4 text-sm font-semibold text-stone-300">
        <Link href="/" className="flex min-h-11 items-center rounded-md hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400">← 홈</Link>
        <Link href={otherTrack.path} className="flex min-h-11 items-center rounded-md hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400">{otherTrack.title} →</Link>
      </nav>

      {active ? (
        <>
          <h1 className="sr-only">{track.title}</h1>
          <StageSession key={active.id} trackId={track.id} stage={active} next={stages[activeIndex + 1]}
            streak={progress.streak} onNext={openStage} onExit={exitStage} />
        </>
      ) : (
        <>
          <header className="space-y-5 rounded-2xl border border-amber-800/55 bg-gradient-to-br from-amber-950/35 to-stone-900 px-5 py-6 sm:px-7">
            <div className="space-y-2">
              <h1 ref={(node) => {
                if (node && returningFromStage.current) {
                  returningFromStage.current = false;
                  node.focus();
                }
              }} tabIndex={-1} className="text-3xl font-bold tracking-tight text-stone-100 outline-none sm:text-4xl">{track.title}</h1>
              <p className="max-w-2xl text-sm leading-relaxed text-stone-300 sm:text-base">{track.description}</p>
            </div>
            <div className="space-y-2" aria-busy={!ready}>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
                <span className="font-semibold text-amber-200">클리어 {completed}/{stages.length}</span>
                <span className="text-stone-300">연속 정답 {progress.streak} · 최고 {progress.bestStreak}</span>
              </div>
              <ProgressBar value={completed} max={stages.length} label="트랙 진행률" />
            </div>
          </header>

          <div className="space-y-6">
            {track.sections.map((section) => (
              <section key={section.title} className="space-y-2.5">
                <h2 className="pl-1 text-base font-bold text-stone-200">{section.title}</h2>
                <ol start={stages.indexOf(section.stages[0]) + 1} className="space-y-2">
                  {section.stages.map((stage) => {
                    const index = stages.indexOf(stage);
                    const isCleared = cleared.has(stage.id);
                    const locked = index > 0 && !cleared.has(stages[index - 1].id) && !isCleared;
                    const review = Object.entries(progress.mistakes)
                      .filter(([key, entry]) => key.startsWith(`${stage.id}/`) && !entry.reviewed).length;

                    return (
                      <li key={stage.id}>
                        <button type="button" disabled={!ready || locked} onClick={() => openStage(stage.id)}
                          className={`flex min-h-16 w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors
                            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:gap-4 sm:px-4
                            ${locked ? "border-stone-800 bg-stone-900/35 text-stone-400"
                              : isCleared ? "border-emerald-800/70 bg-emerald-950/20 text-stone-100 enabled:hover:border-emerald-500"
                              : "border-amber-600/75 bg-amber-950/30 text-stone-100 enabled:hover:border-amber-300"}`}>
                          <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-lg font-mono text-sm font-semibold
                            ${isCleared ? "bg-emerald-500/20 text-emerald-200" : locked ? "bg-stone-800 text-stone-400" : "bg-amber-400 text-stone-950"}`}>
                            {isCleared ? "✓" : index + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold">{stage.title}</span>
                            <span className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-stone-400">
                              <span>{difficultyLabels[stage.difficulty]}</span>
                              {review > 0 && <span className="text-rose-300">미복습 오답 {review}개</span>}
                            </span>
                          </span>
                          <span className="shrink-0 text-xs font-semibold sm:text-sm">
                            {locked ? "잠김" : isCleared ? "복습 ↗" : "학습 →"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
