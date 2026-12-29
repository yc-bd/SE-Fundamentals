"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { MAIN_TOPICS, OPTIONAL_TOPICS, TRAIN_PROBLEMS, getTrainProblem, isMoreDone, isTopicMastered, moreHref, nextTrain, topicBoss, topicHref, topicLearnKey, trainHref, type Difficulty, type Topic } from "@/games/algo/data/curriculum";
import { countByDifficulty } from "@/games/algo/allProblems";
import { byDifficulty, difficultyOf, rankOf } from "@/games/algo/difficulty";
import { XP, dayKey } from "@/games/algo/gamify";
import { reviewQueue } from "@/games/algo/review";
import { ZERO_CHAPTER_ID, buildZeroChapter } from "@/games/algo/zeroChapter";
import { unfoldedAtFirst } from "@/games/path/units";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo, type AlgoProgress } from "@/lib/algoStorage";
import ExamCards from "@/components/exam/ExamCards";
import FavoritesPanel from "@/components/favorites/FavoritesPanel";
import { LAYOUT_CLASS, NodeTrail, PathHeader, PathUnitSection, QuestCard, SIDEBAR_CLASS, StatCard, usePathSelection, useUnitFolds, type NodeState, type UiNode } from "@/components/path/PathUI";
import { BadgeCard, RankCard } from "@/components/path/RewardCards";
import StudyPlanCard from "@/components/path/StudyPlanCard";
import { MoreProblems } from "./LessonCards";
import { Badges, DIFFICULTY_TONE, dayLabel } from "./bits";

/** /algo: today's re-solves and gamified chapters 0–11. */
export default function TrainHome() {
  const p = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  return (
    <main className="flex w-full flex-1 flex-col pb-10">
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
            <DifficultyCard progress={p} />
            <StudyPlanCard track="dsa" />
            <Today progress={p} />
            <Topics progress={p} />
          </div>
          <Sidebar progress={p} />
        </div>
      )}
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:px-10">
        <ExamCards track="algo" progress={p ?? null} />
        <Link href="/rehearsal" className="rounded-xl border border-amber-700 px-4 py-3 text-amber-200 hover:bg-amber-950">
          2차 대비 혼합 보스전 · 120분 도전 →
        </Link>
      </div>
    </main>
  );
}

function Today({ progress }: { progress: AlgoProgress }) {
  const { now, later } = reviewQueue(progress.reviewNotes, dayKey());
  const next = nextTrain(progress);
  const started = progress.trainSolved.length > 0;
  const zero = buildZeroChapter(progress, false);
  const cta =
    started && next
      ? { href: trainHref(next.id), label: `실전 이어서 풀기: ${next.title}` }
      : !zero.mastered && zero.nextNode
        ? { href: zero.nextNode.href, label: `${zero.done > 0 ? "0장 이어서 하기" : "0장부터 시작하기"}: ${zero.nextNode.title}` }
        : next
          ? { href: topicHref(next.topic), label: `1장 개념부터 보기: ${MAIN_TOPICS[0].ko}` }
          : null;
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
      {cta ? (
        <Link
          href={cta.href}
          className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 font-semibold ${
            due.length ? "border border-stone-700 text-stone-200 hover:border-amber-500" : "border border-amber-600/70 bg-amber-950/30 text-amber-200 hover:bg-amber-950/60"
          }`}
        >
          <span>{cta.label}</span>
          <span aria-hidden>→</span>
        </Link>
      ) : null}
    </section>
  );
}

/** The whole site as one list from easy to hard, for someone who just wants the next easiest problem. */
function DifficultyCard({ progress }: { progress: AlgoProgress }) {
  return (
    <section aria-labelledby="by-difficulty" className="space-y-3">
      <div>
        <h2 id="by-difficulty" className="text-lg font-bold text-stone-100">
          쉬운 문제부터 풀기
        </h2>
        <p className="text-sm leading-6 text-stone-400">모든 문제를 쉬움 → 보통 → 어려움 순서로 모았어요. 어디서 시작할지 모르겠으면 쉬움 맨 위부터 풀어 보세요.</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-3">
        {countByDifficulty(progress).map((d) => (
          <li key={d.difficulty}>
            <Link href={`/dsa/problems#${d.difficulty}`} className="flex items-center justify-between gap-2 rounded-xl border border-stone-800 bg-stone-900/60 px-4 py-3 hover:border-amber-500">
              <span className={`font-semibold ${DIFFICULTY_TONE[d.difficulty]}`}>{d.difficulty}</span>
              <span className="text-sm text-stone-400 tabular-nums">
                {d.done} / {d.total}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const PROBLEM_XP: Record<Difficulty, number> = { 쉬움: 15, 보통: 20, 어려움: 30 };

/** 개념(1) → 핵심 퀴즈(1) → 손코딩과 실전 코딩을 쉬움 → 보통 → 어려움 순서로 → 👾 보스전(가장 어려운 대표 문제). */
function buildTopicNodes(t: Topic, progress: AlgoProgress, isCurrentTopic: boolean): { nodes: UiNode[]; done: number; total: number } {
  const boss = topicBoss(t);
  const mastered = isTopicMastered(t, progress);
  const coreWarmup = (t.warmups ?? []).slice(0, 1);
  const trailDrills = t.more.filter((m) => !boss || rankOf(m.id) <= rankOf(boss.id)).slice(0, 2);
  type RawNode = { key: string; icon: string; title: string; kind: string; href: string; xp: number; done: boolean; boss?: boolean };
  const coding: (RawNode & { id: string })[] = [
    ...trailDrills.map((m) => ({
      id: m.id,
      key: `drill:${t.id}:${m.id}`,
      icon: "✍️",
      title: m.title,
      kind: `손코딩 연습 · ${difficultyOf(m.id)}`,
      href: moreHref(m.id),
      xp: XP.practice,
      done: isMoreDone(m.id, progress),
    })),
    ...t.problems.map((p) => {
      const isBoss = boss?.id === p.id;
      const note = progress.reviewNotes[p.id];
      return {
        id: p.id,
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
  const raw: RawNode[] = [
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
    ...byDifficulty(coding.filter((n) => !n.boss)),
    ...coding.filter((n) => n.boss),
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
  const startedMain = progress.trainSolved.length > 0;
  const zeroPreview = buildZeroChapter(progress, false);
  const zeroIsCurrent = !startedMain && !zeroPreview.mastered;
  const zero = zeroIsCurrent ? buildZeroChapter(progress, true) : zeroPreview;
  const currentTopicId = zeroIsCurrent ? undefined : nextTrain(progress)?.topic;
  const left = (t: Topic) => (isTopicMastered(t, progress) ? 0 : t.problems.filter((x) => !progress.trainSolved.includes(x.id)).length);
  const fold = useUnitFolds(
    "train",
    unfoldedAtFirst([
      { name: ZERO_CHAPTER_ID, left: startedMain || zero.mastered ? 0 : zero.total - zero.done },
      ...MAIN_TOPICS.filter((t) => t.problems.length).map((t) => ({ name: t.id, left: left(t) })),
    ]),
  );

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
              📘 개념 → 💡 핵심 퀴즈 → 쉬운 문제 → 중간 문제 → 어려운 문제 → 👾 보스전 (자신 있으면 보스부터 바로 도전!)
            </p>
          )}
          <NodeTrail nodes={nodes} selection={selection} />
          <MoreProblems topic={t} progress={progress} />
        </div>
      </PathUnitSection>
    );
  };

  return (
    <section aria-label="카테고리" className="space-y-3">
      <PathUnitSection
        id="topic-python-basics"
        fold={fold(ZERO_CHAPTER_ID)}
        kicker={`0장 · Python Basics${zero.mastered ? " · 👑 정복" : ""}`}
        title="파이썬 문법 · 던전"
        goal="프로그래밍이 처음이어도 괜찮아요. 값 담기와 for부터 solution 함수까지 한 걸음씩 배우고 던전 보스에서 확인해요."
        open
        done={zero.done}
        total={zero.total}
      >
        <div className="space-y-6 px-1 pt-2">
          <p className="text-center text-xs text-stone-500">
            📘 문법 개념 → ✍️ 손코딩 연습 → 👾 던전 보스전 4종 (파이썬이 익숙하면 보스전이나 1장부터 바로 시작!)
          </p>
          <NodeTrail nodes={zero.nodes} selection={selection} />
        </div>
      </PathUnitSection>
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
  { href: "/dsa/problems", title: "난이도순 전체 문제", desc: "쉬움 → 보통 → 어려움" },
  { href: "/dsa/path", title: "전체 던전 지도", desc: "0~11단계 맞춤 수련 · 짧은 퀴즈 · 보스전" },
  { href: "/dsa/cheatsheet", title: "Cheatsheet", desc: "비유와 한 줄 풀이로 이해하는 정리" },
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
