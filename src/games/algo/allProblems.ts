/** Every Python problem of the site in one list, from the easiest to the hardest. */
import type { AlgoProgress } from "@/lib/algoStorage";
import { bankHref } from "./bank";
import { ALL_PRACTICES } from "./chapters";
import { TRAIN_PROBLEMS, getTopic, trainHref } from "./data/curriculum";
import { DIFFICULTIES, RATED_IDS, difficultyOf, type Difficulty } from "./difficulty";
import { DRILL_PROBLEMS } from "./drillProblems";
import { LEVELS, PROBLEMS } from "./levels";
import { MOCK_PROBLEMS } from "./mockProblems";

type Done = Pick<AlgoProgress, "solved" | "basics" | "trainSolved" | "mockSolved">;

export interface AnyProblem {
  id: string;
  title: string;
  /** What it is about: "스택과 해시". */
  topic: string;
  href: string;
  difficulty: Difficulty;
  record: { list: keyof Done; key: string };
}

const levelName = (level: number) => LEVELS.find((l) => l.level === level)?.name ?? "파이썬 문법";
const make = (id: string, title: string, topic: string, href: string, list: keyof Done, key = id): AnyProblem => ({
  id, title, topic, href, difficulty: difficultyOf(id), record: { list, key },
});

const PLACE = new Map(RATED_IDS.map((id, i) => [id, i]));

/** 쉬움 → 보통 → 어려움; inside one difficulty in the teaching order of difficulty.ts. */
export const PROBLEMS_BY_DIFFICULTY: AnyProblem[] = [
  ...ALL_PRACTICES.map((p) => make(p.id, p.title, levelName(p.level), `/dsa/practice/${p.id}`, "basics")),
  ...PROBLEMS.map((p) => make(p.id, p.title, levelName(p.level), `/dsa/${p.id}`, "solved")),
  ...TRAIN_PROBLEMS.map((p) => make(p.id, p.title, getTopic(p.topic)!.ko, trainHref(p.id), "trainSolved")),
  ...DRILL_PROBLEMS.map((p) => make(p.id, p.title, levelName(p.level), bankHref(p.id), "mockSolved", `mock:${p.id}`)),
  ...MOCK_PROBLEMS.map((p) => make(p.id, p.title, p.kind, bankHref(p.id), "mockSolved", `mock:${p.id}`)),
].sort((a, b) => PLACE.get(a.id)! - PLACE.get(b.id)!);

export const isProblemDone = (p: AnyProblem, progress: Done) => progress[p.record.list].includes(p.record.key);

export const countByDifficulty = (progress: Done) =>
  DIFFICULTIES.map((difficulty) => {
    const all = PROBLEMS_BY_DIFFICULTY.filter((p) => p.difficulty === difficulty);
    return { difficulty, total: all.length, done: all.filter((p) => isProblemDone(p, progress)).length };
  });
