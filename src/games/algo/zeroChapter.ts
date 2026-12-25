/** Unified Chapter 0 ("파이썬 문법 · 던전"): unit 0 syntax/practice nodes plus the 4 main dungeon bosses. */
import type { AlgoProgress } from "@/lib/algoStorage";
import { CAMP_WORLDS, getCampBoss } from "./camp";
import { XP } from "./gamify";
import { PATH, isDone, type NodeState } from "./path";

export const ZERO_CHAPTER_ID = "python-basics";

export interface ZeroChapterNode {
  key: string;
  icon: string;
  title: string;
  kind: string;
  href: string;
  state: NodeState;
  xp: number;
  boss?: boolean;
  done: boolean;
}

export interface ZeroChapterState {
  nodes: ZeroChapterNode[];
  done: number;
  total: number;
  bossesCleared: number;
  bossTotal: number;
  mastered: boolean;
  nextNode: ZeroChapterNode | null;
}

interface RawZeroNode {
  key: string;
  icon: string;
  title: string;
  kind: string;
  href: string;
  xp: number;
  boss?: boolean;
  done: boolean;
}

export function buildZeroChapter(progress: AlgoProgress, isCurrentChapter: boolean): ZeroChapterState {
  const zeroNodes = PATH.find((u) => u.level === 0)!.nodes;
  const mainWorlds = CAMP_WORLDS.filter((w) => !w.optional);

  const raw: RawZeroNode[] = [
    ...zeroNodes.map((n) => ({
      key: n.key,
      icon: n.kind === "practice" ? "✍️" : "📘",
      title: n.title,
      kind: n.kind === "practice" ? "손코딩 연습" : "문법 개념",
      href: n.href,
      xp: n.xp,
      done: isDone(n, progress),
    })),
    ...mainWorlds.map((w) => {
      const boss = getCampBoss(w.boss)!;
      return {
        key: `quiz:${w.boss}`,
        icon: boss.icon,
        title: `${w.name} 보스 · ${boss.name}`,
        kind: "던전 보스전",
        href: `/dsa/learn/${w.boss}`,
        xp: XP.boss,
        done: progress.lessons.includes(w.boss),
        boss: true,
      };
    }),
  ];

  const done = raw.filter((x) => x.done).length;
  const total = raw.length;
  const bossesCleared = mainWorlds.filter((w) => progress.lessons.includes(w.boss)).length;
  const bossTotal = mainWorlds.length;
  const mastered = bossesCleared === bossTotal || done === total;

  let markedCurrent = false;
  const nodes: ZeroChapterNode[] = raw.map((item, i) => {
    let state: NodeState;
    if (item.done) {
      state = "done";
    } else if (isCurrentChapter && !markedCurrent) {
      state = "current";
      markedCurrent = true;
    } else if (i === 0 || item.boss || mastered || raw[i - 1].done) {
      state = "open";
    } else {
      state = "locked";
    }
    return { ...item, state };
  });

  const nextNode = nodes.find((x) => !x.done) ?? null;

  return { nodes, done, total, bossesCleared, bossTotal, mastered, nextNode };
}
