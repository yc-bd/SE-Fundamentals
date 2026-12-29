/** Shape of the Cheatsheet (/dsa/cheatsheet): pages to understand an idea, not lists to memorise. */
import { annotated } from "../easy/kit";

export interface QA {
  q: string;
  a: string;
}

/** Runnable code in the solution() form, with a note for every line. `output` is its real stdout (verify:algo). */
export interface SheetCode {
  title: string;
  code: string;
  notes: string[];
  output: string;
}

export interface SheetTopic {
  /** Anchor on the page. */
  id: string;
  group: SheetGroup;
  title: string;
  /** The whole idea in one sentence. */
  one: string;
  /** An everyday picture of it. */
  picture: string[];
  /** Words in a problem that point here. */
  clues: string[];
  /** The idea worked out by hand with small values, one row per step. */
  hand: string[];
  codes: SheetCode[];
  /** 왜 그럴까: the reasons behind the code, so it can be rebuilt instead of remembered. */
  why: QA[];
  /** Easy mistakes: what goes wrong, and how to think instead. */
  mixups: { wrong: string; right: string }[];
  /** Answered in the head first, then unfolded. */
  check: QA[];
  /** Problem ids; shown from easy to hard. */
  problems: string[];
  /** Lessons and stages that teach it. */
  learn: string[];
  /** Phrases of a problem and the topic to open. */
  signals?: { clue: string; think: string; to: string }[];
  table?: { heads: string[]; rows: string[][] };
}

export const SHEET_GROUPS = ["먼저 읽기", "파이썬 도구", "꺼내는 순서", "빠르게 훑고 찾기", "모든 길 가 보기", "가장 좋은 답 고르기", "조금 더 나아가기"] as const;
export type SheetGroup = (typeof SHEET_GROUPS)[number];

/** `src` is written as `code  ## note` per line. */
export const code = (title: string, src: string, output: string): SheetCode => ({ title, ...annotated(src), output });
