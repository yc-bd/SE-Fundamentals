/**
 * The Cheatsheet of 알고리즘-수련 (/dsa/cheatsheet), in the solution() form of
 * 프로그래머스 · SW마에스트로. Each topic explains an idea (picture, by hand,
 * line by line, why) so that the code can be rebuilt; nothing here is meant to
 * be learnt by heart. The roadmap cards (data/lessons.ts) show the same topics.
 */
import { byDifficulty } from "../difficulty";
import { BASICS } from "./basics";
import { EXPLORE } from "./explore";
import { SCAN } from "./scan";
import { SHEET_GROUPS, type SheetTopic } from "./types";

export { SHEET_GROUPS } from "./types";
export type { QA, SheetCode, SheetGroup, SheetTopic } from "./types";

export const SHEET_TOPICS: SheetTopic[] = [...BASICS, ...SCAN, ...EXPLORE]
  .sort((a, b) => SHEET_GROUPS.indexOf(a.group) - SHEET_GROUPS.indexOf(b.group))
  .map((t) => ({ ...t, problems: byDifficulty(t.problems.map((id) => ({ id }))).map((p) => p.id) }));

export const getSheetTopic = (id: string) => SHEET_TOPICS.find((t) => t.id === id);
export const sheetHref = (id: string) => `/dsa/cheatsheet#${id}`;
