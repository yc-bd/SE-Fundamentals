"use client";

import { useMemo } from "react";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { getCampBoss, getCampStage } from "@/games/algo/camp";
import { XP, comboBonus } from "@/games/algo/gamify";
import { nextNode } from "@/games/algo/path";
import { buildQuiz, missKey, quizTitle } from "@/games/algo/quiz";
import { completeLesson, getAlgoProgress, recordMiss } from "@/lib/algoStorage";
import QuizGame from "./QuizGame";

const label = (id: string) => (getCampBoss(id) ? "보스전" : getCampStage(id) ? "1단계" : id.startsWith("c") ? `개념 ${id.slice(1)}` : `퀴즈 ${id}`);

/** A quiz page of the learning path: lesson, problem quiz, level 1 stage or boss. */
export default function LessonQuiz({ id }: { id: string }) {
  const steps = useMemo(() => buildQuiz(id) ?? [], [id]);
  const title = quizTitle(id);
  const boss = getCampBoss(id);
  return (
    <QuizGame
      key={id}
      id={id}
      title={title}
      steps={steps}
      boss={boss}
      headerExtra={<FavoriteButton compact fav={{ href: `/dsa/learn/${id}`, title, track: "algo", label: label(id) }} />}
      onMiss={(q) => recordMiss(missKey(id, q))}
      onFinish={(r) => completeLesson(id, r.mistakes === 0, boss ? XP.boss : XP.quiz, comboBonus(r.bestCombo))}
      next={() => {
        const n = nextNode(`quiz:${id}`, getAlgoProgress());
        if (!n) return { label: "계속", href: "/dsa/path" };
        const what = n.kind === "solve" ? "문제 풀기" : n.kind === "boss" ? `보스전 · ${n.title}` : n.world && n.kind === "practice" ? `실전 미션 · ${n.title}` : n.title;
        return { label: `계속: ${what}`, href: n.href };
      }}
    />
  );
}
