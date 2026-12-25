"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CAMP_WORLDS, getCampBoss } from "@/games/algo/camp";
import { MAIN_TOPICS, OPTIONAL_TOPICS, TRAIN_PROBLEMS, getTrainProblem, isTopicMastered, moreHref, nextTrain, topicBoss, topicHref, topicLearnKey, trainHref, type Difficulty, type Topic } from "@/games/algo/data/curriculum";
import { XP, dayKey } from "@/games/algo/gamify";
import { PATH, isDone } from "@/games/algo/path";
import { reviewQueue } from "@/games/algo/review";
import { unfoldedAtFirst } from "@/games/path/units";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo, type AlgoProgress } from "@/lib/algoStorage";
import ExamCards from "@/components/exam/ExamCards";
import FavoritesPanel from "@/components/favorites/FavoritesPanel";
import { LAYOUT_CLASS, NodeTrail, PathHeader, PathUnitSection, QuestCard, SIDEBAR_CLASS, StatCard, usePathSelection, useUnitFolds, type NodeState, type UiNode } from "@/components/path/PathUI";
import { BadgeCard, RankCard } from "@/components/path/RewardCards";
import { MoreProblems } from "./LessonCards";
import RoadmapTree from "./RoadmapTree";
import { Badges, dayLabel } from "./bits";

/** /algo: 0-stage Python warm-up dungeon, today's re-solves, roadmap, and gamified topics. */
export default function TrainHome() {
  const p = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col pb-10">
      <PathHeader title="알고리즘-수련">
        <Link href="/dsa/path" className="hidden text-sm whitespace-nowrap text-stone-400 hover:text-amber-300 sm:block">
          던전 지도
        </Link>
        <Link href="/dsa/cheatsheet" className="hidden text-sm whitespace-nowrap text-stone-400 hover:text-amber-300 sm:block">
          Cheatsheet
        </Link>
      </PathHeader>
      {!p ? (
        <div className="flex-1" />
      ) : (
        <div className={LAYOUT_CLASS}>
          <div className="space-y-8">
            <WarmupDungeon progress={p} />
            <Today progress={p} />
            <section aria-labelledby="roadmap" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="roadmap" className="text-lg font-bold text-stone-100">
                  SW마에스트로 핵심 11장 월드맵
                </h2>
                <span className="text-xs text-stone-500">👑 정복 · 🔥 현재 도전</span>
              </div>
              <RoadmapTree progress={p} current={nextTrain(p)?.topic} />
            </section>
            <Topics progress={p} />
          </div>
          <Sidebar progress={p} />
        </div>
      )}
      <ExamCards track="algo" progress={p ?? null} />
      <Link href="/rehearsal" className="m-4 rounded-xl border border-amber-700 px-4 py-3 text-amber-200 hover:bg-amber-950 sm:mx-6">
        2차 대비 혼합 보스전 · 120분 도전 →
      </Link>
    </main>
  );
}

const LEVEL0 = PATH.find((u) => u.level === 0)!;
const MAIN_WORLDS = CAMP_WORLDS.filter((w) => !w.optional);

/** Phase 0: bite-sized Python syntax & dungeon bosses to thaw out coding instincts before Chapter 1. */
function WarmupDungeon({ progress }: { progress: AlgoProgress }) {
  const l0Done = LEVEL0.nodes.filter((n) => isDone(n, progress)).length;
  const l0Total = LEVEL0.nodes.length;
  const bossesCleared = MAIN_WORLDS.filter((w) => progress.lessons.includes(w.boss)).length;
  const allCleared = l0Done === l0Total && bossesCleared === MAIN_WORLDS.length;
  const [open, setOpen] = useState(!allCleared);

  const nextL0 = LEVEL0.nodes.find((n) => !isDone(n, progress));
  const nextWorld = MAIN_WORLDS.find((w) => !progress.lessons.includes(w.boss));
  const nextStep = nextL0
    ? { href: nextL0.href, label: `문법 손 풀기: ${nextL0.title}` }
    : nextWorld
      ? { href: `/dsa/learn/${nextWorld.stages[0]}`, label: `${nextWorld.id}구역 들어가기: ${nextWorld.name}` }
      : null;

  return (
    <section aria-labelledby="warmup-dungeon" className="rounded-2xl border border-amber-700/50 bg-gradient-to-br from-amber-950/35 via-stone-900/70 to-stone-900/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-amber-400">0장 · 벼락치기 워밍업</p>
          <h2 id="warmup-dungeon" className="mt-0.5 flex items-center gap-2 text-lg font-bold text-stone-100">
            파이썬 손 풀기 던전
            {allCleared ? <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">정복 ✓</span> : null}
          </h2>
          <p className="mt-1 text-sm text-stone-400">파이썬이 처음이어도 OK! 사칙연산·조건·반복·함수만 알면 ‘5분 파이썬 번역 → 첫 손코딩’부터 바로 시작할 수 있어요.</p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="rounded-lg border border-stone-700 px-2.5 py-1 text-xs text-stone-300 hover:border-amber-500 hover:text-amber-300"
        >
          {open ? "접기" : "펼치기"}
        </button>
      </div>

      {open ? (
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-3">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-stone-200">📘 0단계 · DSA 파이썬 문법</span>
                <span className="tabular-nums text-amber-300">
                  {l0Done} / {l0Total}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-800">
                <div className="h-full rounded-full bg-amber-400 transition-[width]" style={{ width: `${Math.round((l0Done / l0Total) * 100)}%` }} />
              </div>
              <p className="mt-2 text-xs text-stone-500">타 언어 → 파이썬 5분 번역, 첫 손코딩, 입력·리스트·딕셔너리를 직접 짜며 익혀요.</p>
              <Link href="/dsa/practice/s0-0" className="mt-2 inline-block text-xs font-semibold text-amber-300 hover:text-amber-200">
                ✍️ 첫 파이썬 손코딩 바로 해보기 →
              </Link>
            </div>
            <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-3">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-stone-200">👾 1단계 · 파이썬 던전 보스</span>
                <span className="tabular-nums text-amber-300">
                  {bossesCleared} / {MAIN_WORLDS.length}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MAIN_WORLDS.map((w) => {
                  const boss = getCampBoss(w.boss)!;
                  const done = progress.lessons.includes(w.boss);
                  return (
                    <Link
                      key={w.id}
                      href={`/dsa/learn/${w.boss}`}
                      title={`${w.id}구역 보스: ${boss.name}`}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${
                        done
                          ? "border-emerald-700/60 bg-emerald-950/40 text-emerald-300"
                          : "border-stone-700 bg-stone-900 text-stone-200 hover:border-amber-500 hover:text-amber-300"
                      }`}
                    >
                      <span aria-hidden>{boss.icon}</span>
                      <span>{w.name}</span>
                      {done ? <span className="text-emerald-400">✓</span> : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {nextStep ? (
              <Link href={nextStep.href} className="inline-flex flex-1 items-center justify-between gap-3 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-400">
                <span>{nextStep.label}</span>
                <span aria-hidden>→</span>
              </Link>
            ) : null}
            <Link href="/dsa/path" className="rounded-xl border border-stone-700 px-3.5 py-2.5 text-sm font-medium text-stone-200 hover:border-amber-500 hover:text-amber-300">
              전체 던전 지도 보기 →
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Today({ progress }: { progress: AlgoProgress }) {
  const { now, later } = reviewQueue(progress.reviewNotes, dayKey());
  const next = nextTrain(progress);
  const started = progress.trainSolved.length > 0;
  const due = now.flatMap((x) => {
    const problem = getTrainProblem(x.id);
    return problem ? [{ ...x, problem }] : [];
  });
  return (
    <section aria-labelledby="today" className="space-y-3">
      <h2 id="today" className="text-lg font-bold text-stone-100">
        오늘의 재풀이 {due.length ? <span className="text-amber-300 tabular-nums">{due.length}</span> : null}
      </h2>
      {due.length ? (
        <ul className="space-y-2">
          {due.map(({ problem, note }) => (
            <li key={problem.id}>
              <Link href={trainHref(problem.id)} className="block rounded-xl border border-amber-600 bg-amber-950/40 px-4 py-3 hover:bg-amber-950/70">
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-stone-100">{problem.title}</span>
                  <Badges problem={problem} />
                </span>
                {note.trigger ? <span className="mt-0.5 block truncate text-sm text-stone-400">트리거: {note.trigger}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-6 text-stone-400">
          {later.length ? (
            <>
              오늘은 없어요. 다음은 {dayLabel(later[0].due)}, 기다리는 문제는 <span className="tabular-nums">{later.length}</span>개예요.
            </>
          ) : (
            "오늘은 없어요. 막혔거나 해설을 본 문제는 4줄 정리를 저장하면 7일 뒤 여기에 나와요."
          )}
        </p>
      )}
      {next ? (
        <Link
          href={started ? trainHref(next.id) : topicHref(next.topic)}
          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 font-semibold ${
            due.length ? "border border-stone-700 text-stone-200 hover:border-amber-500" : "border border-amber-600/70 bg-amber-950/30 text-amber-200 hover:bg-amber-950/60"
          }`}
        >
          <span>{started ? `실전 이어서 풀기: ${next.title}` : `1장 개념부터 보기: ${MAIN_TOPICS[0].ko}`}</span>
          <span aria-hidden>→</span>
        </Link>
      ) : null}
    </section>
  );
}

const PROBLEM_XP: Record<Difficulty, number> = { 쉬움: 15, 보통: 20, 어려움: 30 };

/** Builds Duolingo-style gamified dungeon nodes heavily weighted toward hands-on coding: 개념(1) → 핵심 퀴즈(1) → 손코딩(2) → 실전 코딩 → 👾 보스전. */
function buildTopicNodes(t: Topic, progress: AlgoProgress, isCurrentTopic: boolean): { nodes: UiNode[]; done: number; total: number } {
  const boss = topicBoss(t);
  const mastered = isTopicMastered(t, progress);
  const coreWarmup = (t.warmups ?? []).slice(0, 1);
  const trailDrills = t.more.slice(0, 2);
  const raw: { key: string; icon: string; title: string; kind: string; href: string; xp: number; done: boolean; boss?: boolean }[] = [
    {
      key: `topic:${t.id}`,
      icon: "📘",
      title: `${t.ko} 개념 & 한 줄 코드`,
      kind: "개념 · 강의",
      href: topicHref(t.id),
      xp: XP.quiz,
      done: progress.lessons.includes(topicLearnKey(t.id)) || mastered,
    },
    ...coreWarmup.map((w) => ({
      key: `warmup:${t.id}:${w.id}`,
      icon: "💡",
      title: w.title,
      kind: "핵심 퀴즈",
      href: `/dsa/learn/${w.id}`,
      xp: XP.quiz,
      done: progress.lessons.includes(w.id),
    })),
    ...trailDrills.map((m) => ({
      key: `drill:${t.id}:${m.id}`,
      icon: "✍️",
      title: m.title,
      kind: "손코딩 연습",
      href: moreHref(m.id),
      xp: XP.practice,
      done: progress.mockSolved.includes(`mock:${m.id}`),
    })),
    ...t.problems.map((p) => {
      const isBoss = boss?.id === p.id;
      const note = progress.reviewNotes[p.id];
      return {
        key: `train:${p.id}`,
        icon: isBoss ? "👾" : "⌨️",
        title: p.title,
        kind: isBoss ? `챕터 보스전 · ${p.difficulty}` : `실전 코딩 · ${p.difficulty}${note?.due ? ` · 재풀이 ${dayLabel(note.due)}` : ""}`,
        href: trainHref(p.id),
        xp: isBoss ? XP.boss : PROBLEM_XP[p.difficulty],
        done: progress.trainSolved.includes(p.id),
        boss: isBoss,
      };
    }),
  ];

  let markedCurrent = false;
  const nodes: UiNode[] = raw.map((item, i) => {
    let state: NodeState;
    if (item.done) {
      state = "done";
    } else if (isCurrentTopic && !markedCurrent) {
      state = "current";
      markedCurrent = true;
    } else if (i === 0 || item.boss || mastered || raw[i - 1].done) {
      state = "open";
    } else {
      state = "locked";
    }
    return {
      key: item.key,
      icon: item.icon,
      title: item.title,
      kind: item.kind,
      href: item.href,
      state,
      xp: item.xp,
      boss: item.boss,
    };
  });

  const done = raw.filter((x) => x.done).length;
  return { nodes, done, total: raw.length };
}

function Topics({ progress }: { progress: AlgoProgress }) {
  const [extra, setExtra] = useState(false);
  const selection = usePathSelection();
  const currentTopicId = nextTrain(progress)?.topic;
  const left = (t: Topic) => (isTopicMastered(t, progress) ? 0 : t.problems.filter((x) => !progress.trainSolved.includes(x.id)).length);
  const fold = useUnitFolds("train", unfoldedAtFirst(MAIN_TOPICS.filter((t) => t.problems.length).map((t) => ({ name: t.id, left: left(t) }))));

  const section = (t: Topic) => {
    const mastered = isTopicMastered(t, progress);
    const { nodes, done, total } = buildTopicNodes(t, progress, t.id === currentTopicId);
    return (
      <PathUnitSection
        key={t.id}
        id={`topic-${t.id}`}
        fold={fold(t.id)}
        kicker={t.order ? `${t.order}장 · ${t.name}${mastered ? " · 👑 정복" : ""}` : `보너스 · 중요도 낮음 · ${t.name}`}
        title={t.ko}
        goal={t.summary}
        open
        done={done}
        total={total}
      >
        <div className="space-y-6 px-1 pt-2">
          {t.optional ? (
            <p className="rounded-xl border border-stone-700/80 bg-stone-900/70 px-3.5 py-2 text-xs leading-5 text-stone-400">
              <span className="mr-1.5 rounded bg-stone-800 px-1.5 py-0.5 font-semibold text-stone-300">중요도 낮음</span>
              SW마에스트로 1~11장을 모두 정복한 뒤, 2차 고난도 1문제 대비로 여유 있을 때만 도전하세요.
            </p>
          ) : (
            <p className="text-center text-xs text-stone-500">
              📘 개념 → 💡 핵심 퀴즈 → ✍️ 손코딩 연습 → ⌨️ 실전 → 👾 보스전 (자신 있으면 보스부터 바로 도전!)
            </p>
          )}
          <NodeTrail nodes={nodes} selection={selection} />
          <MoreProblems topic={t} solved={progress.mockSolved} />
        </div>
      </PathUnitSection>
    );
  };

  return (
    <section aria-label="카테고리" className="space-y-3">
      {MAIN_TOPICS.map(section)}
      {OPTIONAL_TOPICS.length ? (
        <>
          <button
            type="button"
            aria-expanded={extra}
            onClick={() => setExtra(!extra)}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-dashed border-stone-700 px-4 py-3 text-sm text-stone-400 hover:border-stone-500 hover:text-stone-200"
          >
            <span>
              보너스 · 그래프 심화 <span className="ml-1.5 rounded bg-stone-800 px-1.5 py-0.5 text-xs font-medium text-stone-400">중요도 낮음</span>
            </span>
            <span className="text-xs">{extra ? "접기" : "여유 있을 때 펼치기"}</span>
          </button>
          {extra ? OPTIONAL_TOPICS.map(section) : null}
        </>
      ) : null}
    </section>
  );
}

const LINKS = [
  { href: "/dsa/path", title: "전체 던전 지도", desc: "0~11단계 9주 수련 · 짧은 퀴즈 · 보스전" },
  { href: "/dsa/cheatsheet", title: "Cheatsheet", desc: "파이썬 문법과 시간 복잡도 한눈에" },
  { href: "/dsa/drill", title: "단계별 추가 문제", desc: "유형별로 골라 풀기" },
  { href: "/dsa/mock", title: "모의고사 문제", desc: "모의고사에 나오는 문제 복습" },
];

function Sidebar({ progress }: { progress: AlgoProgress }) {
  return (
    <aside className={SIDEBAR_CLASS}>
      <RankCard xp={progress.xp} />
      {progress.missed.length ? (
        <Link href="/dsa/rematch" className="block rounded-2xl border border-rose-800/70 bg-rose-950/30 p-4 hover:border-rose-500">
          <span className="block font-semibold text-rose-200">
            ⚔️ 복수전 <span className="tabular-nums">{progress.missed.length}</span>문제
          </span>
          <span className="text-sm text-stone-400">틀렸던 문제를 한 번에 맞혀 지워요</span>
        </Link>
      ) : null}
      <StatCard
        rows={[
          { label: "대표 문제", value: `${TRAIN_PROBLEMS.filter((x) => progress.trainSolved.includes(x.id)).length} / ${TRAIN_PROBLEMS.length}`, accent: true },
          { label: "4줄 정리", value: `${Object.keys(progress.reviewNotes).length}` },
          { label: "총 XP", value: `${progress.xp}` },
        ]}
      />
      <QuestCard progress={progress} />
      <BadgeCard progress={progress} />
      <nav aria-label="다른 연습" className="divide-y divide-stone-800 rounded-2xl border border-stone-800 bg-stone-900/60">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="block px-4 py-3 hover:text-amber-300">
            <span className="block text-sm font-semibold">{l.title}</span>
            <span className="text-xs text-stone-500">{l.desc}</span>
          </Link>
        ))}
      </nav>
      <FavoritesPanel track="algo" progress={progress} />
    </aside>
  );
}
