/** Shape of the roadmap content (알고리즘-수련). To add a topic or problem, fill these in curriculum.ts / problems.ts. */
import type { Problem as JudgeProblem } from "../types";

/** Lists the problem itself is in. "백준" marks a problem from 백준. */
export type Badge = "Blind 75" | "NeetCode 150" | "프로그래머스 고득점 Kit" | "백준";

export interface ProblemLink {
  site: "LeetCode" | "프로그래머스" | "백준";
  title: string;
  url: string;
  /** 원문: the same problem. 비슷한 문제: the same pattern. */
  kind: "원문" | "비슷한 문제";
}

import type { Difficulty } from "../difficulty";
export type { Difficulty };

/** A roadmap problem. Text is our own; `original` names the problem it practises. Graded in the browser like every other problem. */
export interface Problem extends Pick<JudgeProblem, "examples" | "tests" | "solve" | "timeLimitMs" | "starter"> {
  /** URL part: /algo/train/<id>. Never change it: progress and notes are stored under it. */
  id: string;
  topic: string;
  title: string;
  original: string;
  difficulty: Difficulty;
  badges: Badge[];
  links: ProblemLink[];
  statement: string[];
  input: string[];
  output: string[];
  constraints: string[];
  /** Hint 1: the words that give the pattern away. */
  trigger: string;
  /** Hint 2: at most three lines. */
  pseudocode: string;
  /** Hint 3: YouTube search words. */
  video: string;
  answer: string;
  explain: string[];
  complexity: { time: string; space: string };
  pitfalls: string[];
}

/** Which picture explains the topic: one of the interactive ones, or an animation from viz/ by problem id. */
export type TopicViz = { kind: "pair" } | { kind: "window" } | { kind: "grid" } | { kind: "anim"; id: string };

export type WeaponId = "deque" | "Counter" | "defaultdict" | "heapq" | "bisect";

/** A Python tool card. The example is executed by verify:algo. */
export interface Weapon {
  name: string;
  when: string;
  code: string;
  output: string;
  /** Optional plain-Korean explanation for each line of `code`. */
  notes?: string[];
}

export interface Lesson {
  /** Cheatsheet topics (sheet/) with the picture, the hand trace and the explained code. The first is shown open. */
  sheet: string[];
  /** Core idea, one short sentence each. */
  points: string[];
  /** "이런 조건이면 이 패턴". */
  triggers: { sign: string; use: string }[];
  costs: { what: string; time: string; space: string }[];
  pitfalls: string[];
}

export type LectureChannel = "NeetCode" | "Michael Sambol" | "Abdul Bari";

/** A YouTube lecture. Every id was found on the channel itself (2026-12-25); never add one from memory. */
export interface Lecture {
  channel: LectureChannel;
  /** Title as on YouTube, without the series number. */
  title: string;
  videoId: string;
  /** "8:26" */
  length: string;
  /** What to get out of it, in Korean. */
  note: string;
}

export interface Topic {
  /** URL part: /algo/topic/<id>. */
  id: string;
  /** 1-12 in study order; 0 for the optional ones. */
  order: number;
  name: string;
  ko: string;
  summary: string;
  /** Lines on the roadmap: topics to finish before. */
  parents: string[];
  /** Place on the roadmap: row from the top, centre in % of the width. */
  at?: { row: number; x: number };
  /** 심화 · 선택: folded, not on the roadmap. */
  optional?: true;
  /** null: not written yet, the page shows the cards it already can. */
  lesson: Lesson | null;
  weapons: WeaponId[];
  viz?: TopicViz;
  /** Text picture for topics without an animation. */
  ascii?: string;
  visualgo?: { label: string; url: string };
  /** 추천 해설강의: short overview first, then patterns, then depth. */
  lectures: Lecture[];
  /** Bite-sized warm-up quizzes from chapters.ts (/algo/learn/<id>) to ease in before blank-editor coding. */
  warmups?: { id: string; title: string }[];
  /** Core problems with the 4 steps. */
  problems: Problem[];
  /** Same-pattern problems already on this site: practices, drills or mock problems. */
  more: { id: string; title: string }[];
}
