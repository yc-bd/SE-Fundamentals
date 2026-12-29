import { fnDraftKey } from "@/games/algo/fn/key";
import { addDay, dayKey, DEFAULT_GOAL, XP, type DayStats } from "@/games/algo/gamify";
import { DEFAULT_PLAN_WEEKS, isPlanDuration, type PlanDuration } from "@/games/algo/plan";
import { examXp, type ExamItem } from "@/games/exam/exams";
import type { Dialect } from "@/games/sql/dialect";
import { applyNote, type NoteLines, type ReviewNote, type SolveResult } from "@/games/algo/review";
import type { StudyTrack, StudyWeeks } from "@/games/path/studyPlan";
import { MIGRATED_SEED } from "./migratedSeed";
import { firstOutsideSolved } from "./outsideSeed";

/** One sitting of a timed mock exam. */
export interface ExamRun {
  startedAt: number;
  minutes: number;
  items: ExamItem[];
  /** Editor contents per item key. */
  codes: Record<string, string>;
  /** Item keys accepted during this sitting. */
  solved: string[];
  /** Submissions per item key. */
  submits: Record<string, number>;
  /** null while the clock runs. */
  finishedAt: number | null;
  /** XP awarded when finished. */
  xp: number;
}

export interface ExamBest {
  solved: number;
  total: number;
  /** Time used for that score, ms. */
  timeMs: number;
  at: number;
}

/** The learner's own work on a roadmap problem besides the code: 3-line plan and hints opened (0-3, 4 = answer seen). */
export interface TrainWork {
  plan: string;
  hints: number;
}

/** The 20-minute timer. One runs at a time; `endsAt` is null while it is paused. */
export interface TrainTimer {
  id: string;
  leftMs: number;
  endsAt: number | null;
}

export interface SavedStudyPlan {
  weeks: StudyWeeks;
  currentWeek: number;
}

/** Progress of the algorithm game, plus site-wide XP and streak (localStorage only). */
export interface AlgoProgress {
  version: 1;
  /** Problem ids accepted at least once. */
  solved: string[];
  /** Submissions per problem id. */
  attempts: Record<string, number>;
  /** Editor drafts per problem id. */
  drafts: Record<string, string>;
  /** Hints opened per problem id (0–3). Solution counts as 4. */
  revealed: Record<string, number>;
  /** Level 0 syntax drills passed (lesson ids). */
  basics: string[];
  /** Quiz lessons finished (problem or syntax ids) and "cheatsheet" once visited. */
  lessons: string[];
  /** Total XP. */
  xp: number;
  /** XP and lessons per local day (YYYY-MM-DD). */
  days: Record<string, DayStats>;
  /** Daily XP goal. */
  goal: number;
  /** Chosen starting unit (onboarding). null = not chosen yet. */
  start: 0 | 1 | null;
  /** SQL game: problem ids accepted at least once. */
  sqlSolved: string[];
  /** SQL game: editor drafts per problem id. */
  sqlDrafts: Record<string, string>;
  /** SQL game: hints opened per problem id. Solution counts as hints + 1. */
  sqlRevealed: Record<string, number>;
  /** Mock exams: the latest sitting per exam id (running or finished). */
  examRuns: Record<string, ExamRun>;
  /** Mock exams: best score per exam id (more solved, then less time). */
  examBest: Record<string, ExamBest>;
  /** Mock exams: finished sittings per exam id. */
  examCount: Record<string, number>;
  /** Bookmarked pages ("헷갈리는 것"), newest first. */
  favorites: Favorite[];
  /** Mock-exam problems solved at least once, in an exam or on the review page ("mock:q01", "sqlMock:s1-1"). */
  mockSolved: string[];
  /** Quiz questions answered wrong and not yet settled in a rematch (missKey), newest first. */
  missed: string[];
  /** Outside problems (프로그래머스 · 백준 · LeetCode) ticked as solved, by URL. */
  outsideSolved: string[];
  /** Roadmap (알고리즘-수련): problem ids of data/curriculum.ts accepted at least once. */
  trainSolved: string[];
  trainWork: Record<string, TrainWork>;
  trainTimer: TrainTimer | null;
  /** 4-line notes per roadmap problem, with the day to solve it again. */
  reviewNotes: Record<string, ReviewNote>;
  /** Which SQL the learner studies on the SQL pages. */
  sqlDialect: Dialect;
  /** Selected study plan duration in weeks (4, 6, 8, or 12). */
  planWeeks: PlanDuration;
  /** Calendar day (YYYY-MM-DD) when the study plan started, or null if not set yet. */
  planStartedAt: string | null;
  /** Per-track study plan duration and current week. */
  studyPlans?: Partial<Record<StudyTrack, SavedStudyPlan>>;
}

/** A bookmarked page. Keyed by href; title and label are stored so the list needs no problem data. */
export interface Favorite {
  href: string;
  title: string;
  track: "algo" | "sql";
  /** Short label of what it is, e.g. "문제 4-2", "개념", "SQL 3-1". */
  label: string;
  /** Optional one-line memo: why it was confusing. */
  note: string;
  at: number;
}

/** Permanent storage key. Never change or wipe on site updates; migrate forward in `normalize`. */
const KEY = "se-fundamentals:progress:v1";
const LEGACY_KEY = "cgg:algo:v1";
const SEED_FLAG = "se-fundamentals:sql-seed:v1";
const EMPTY: AlgoProgress = { version: 1, solved: [], attempts: {}, drafts: {}, revealed: {}, basics: [], lessons: [], xp: 0, days: {}, goal: DEFAULT_GOAL, start: null, sqlSolved: [], sqlDrafts: {}, sqlRevealed: {}, examRuns: {}, examBest: {}, examCount: {}, favorites: [], mockSolved: [], missed: [], outsideSolved: [], trainSolved: [], trainWork: {}, trainTimer: null, reviewNotes: {}, sqlDialect: "mysql", planWeeks: DEFAULT_PLAN_WEEKS, planStartedAt: null };

let cachedRaw: string | null = null;
let cached: AlgoProgress = EMPTY;
const listeners = new Set<() => void>();

function normalizeStudyPlans(raw: unknown): Partial<Record<StudyTrack, SavedStudyPlan>> | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const record = raw as Record<string, unknown>;
  const out: Partial<Record<StudyTrack, SavedStudyPlan>> = {};
  for (const track of ["dsa", "sql"] as const) {
    const entry = record[track];
    if (!entry || typeof entry !== "object") continue;
    const { weeks, currentWeek } = entry as { weeks?: unknown; currentWeek?: unknown };
    if (!isPlanDuration(weeks)) continue;
    const cur = typeof currentWeek === "number" && Number.isFinite(currentWeek) ? currentWeek : 1;
    out[track] = {
      weeks,
      currentWeek: Math.max(1, Math.min(weeks, Math.floor(cur))),
    };
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/** Forward-compatible merge: preserves all saved fields across site updates and upgrades old /algo/ links to /dsa/. */
function normalize(parsed: Partial<AlgoProgress>): AlgoProgress {
  const studyPlans = normalizeStudyPlans(parsed.studyPlans);
  const merged: AlgoProgress = {
    ...EMPTY,
    ...parsed,
    version: 1,
    solved: Array.isArray(parsed.solved) ? parsed.solved : EMPTY.solved,
    basics: Array.isArray(parsed.basics) ? parsed.basics : EMPTY.basics,
    lessons: Array.isArray(parsed.lessons) ? parsed.lessons : EMPTY.lessons,
    sqlSolved: Array.isArray(parsed.sqlSolved) ? parsed.sqlSolved : EMPTY.sqlSolved,
    mockSolved: Array.isArray(parsed.mockSolved) ? parsed.mockSolved : EMPTY.mockSolved,
    missed: Array.isArray(parsed.missed) ? parsed.missed : EMPTY.missed,
    trainSolved: Array.isArray(parsed.trainSolved) ? parsed.trainSolved : EMPTY.trainSolved,
    outsideSolved: Array.isArray(parsed.outsideSolved) ? parsed.outsideSolved : firstOutsideSolved(parsed.sqlSolved),
    favorites: Array.isArray(parsed.favorites)
      ? parsed.favorites.map((f) => ({ ...f, href: typeof f.href === "string" ? f.href.replace(/^\/algo(?=\/|$)/, "/dsa") : f.href }))
      : EMPTY.favorites,
    planWeeks: isPlanDuration(parsed.planWeeks) ? parsed.planWeeks : EMPTY.planWeeks,
    planStartedAt: typeof parsed.planStartedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.planStartedAt) ? parsed.planStartedAt : EMPTY.planStartedAt,
  };
  if (studyPlans) {
    merged.studyPlans = studyPlans;
  } else {
    delete merged.studyPlans;
  }
  return merged;
}

/** One-time merge of recovered SQL Level 1-2 progress & favorites if the browser has no SQL solves yet. */
function applyRecoveredSqlSeed(p: AlgoProgress): AlgoProgress {
  if (p.sqlSolved.length > 0) return p;
  const favHrefs = new Set(p.favorites.map((f) => f.href));
  const mergedFavs = [...p.favorites, ...(MIGRATED_SEED.favorites ?? []).filter((f) => !favHrefs.has(f.href))];
  const mergedOutside = [...new Set([...p.outsideSolved, ...(MIGRATED_SEED.outsideSolved ?? [])])];
  return {
    ...p,
    sqlSolved: [...(MIGRATED_SEED.sqlSolved ?? [])],
    sqlDialect: MIGRATED_SEED.sqlDialect ?? p.sqlDialect,
    sqlDrafts: { ...(MIGRATED_SEED.sqlDrafts ?? {}), ...p.sqlDrafts },
    sqlRevealed: { ...(MIGRATED_SEED.sqlRevealed ?? {}), ...p.sqlRevealed },
    outsideSolved: mergedOutside,
    favorites: mergedFavs,
  };
}

function read(): AlgoProgress {
  if (typeof window === "undefined") return EMPTY;
  let raw = window.localStorage.getItem(KEY);
  const seedDone = window.localStorage.getItem(SEED_FLAG) === "1";

  if (raw === null) {
    raw = window.localStorage.getItem(LEGACY_KEY);
  }

  if (raw !== null && raw === cachedRaw && seedDone) return cached;

  let next: AlgoProgress;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<AlgoProgress>;
      next = parsed && typeof parsed === "object" ? normalize(parsed) : EMPTY;
    } catch {
      next = EMPTY;
    }
  } else {
    next = EMPTY;
  }

  if (!seedDone) {
    next = applyRecoveredSqlSeed(next);
    const serialized = JSON.stringify(next);
    try {
      window.localStorage.setItem(KEY, serialized);
      window.localStorage.setItem(SEED_FLAG, "1");
    } catch {
      // ignore quota errors
    }
    cachedRaw = serialized;
    cached = next;
    return cached;
  }

  cachedRaw = raw;
  cached = next;
  return cached;
}

function write(next: AlgoProgress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or disabled: progress just isn't kept.
  }
  listeners.forEach((l) => l());
}

export const getAlgoProgress = (): AlgoProgress => read();
export const getServerAlgoProgress = (): AlgoProgress | null => null;

function gain(p: AlgoProgress, xp: number, lesson = false, perfect = false): AlgoProgress {
  return { ...p, xp: p.xp + xp, days: addDay(p.days, dayKey(), xp, lesson, perfect) };
}

/** Returns the XP gained (only on the first accepted submission). */
export function recordSubmission(id: string, accepted: boolean, solveXp = 0): number {
  const p = read();
  const first = accepted && !p.solved.includes(id);
  const next: AlgoProgress = {
    ...p,
    solved: first ? [...p.solved, id] : p.solved,
    attempts: { ...p.attempts, [id]: (p.attempts[id] ?? 0) + 1 },
  };
  write(first ? gain(next, solveXp, true) : next);
  return first ? solveXp : 0;
}

export function saveDraft(id: string, code: string) {
  const p = read();
  if (p.drafts[id] === code) return;
  write({ ...p, drafts: { ...p.drafts, [id]: code } });
}

export function revealUpTo(id: string, n: number) {
  const p = read();
  if ((p.revealed[id] ?? 0) >= n) return;
  write({ ...p, revealed: { ...p.revealed, [id]: n } });
}

/** Practice, mission or syntax drill passed. Returns the XP gained. */
export function completeBasic(id: string, xp: number = XP.practice): number {
  const p = read();
  if (p.basics.includes(id)) return 0;
  write(gain({ ...p, basics: [...p.basics, id] }, xp, true));
  return xp;
}

/** Quiz lesson finished or boss beaten. Returns the XP gained; `base` and `bonus` count only the first time. */
export function completeLesson(id: string, perfect: boolean, base: number = XP.quiz, bonus = 0): number {
  const p = read();
  const first = !p.lessons.includes(id);
  const xp = first ? base + bonus + (perfect ? XP.perfectBonus : 0) : XP.repeat;
  write(gain({ ...p, lessons: first ? [...p.lessons, id] : p.lessons }, xp, true, perfect));
  return xp;
}

const MAX_MISSED = 100;

/** Remembers a wrong answer for the rematch (복수전). */
export function recordMiss(key: string) {
  const p = read();
  if (p.missed.includes(key)) return;
  write({ ...p, missed: [key, ...p.missed].slice(0, MAX_MISSED) });
}

/** Settles questions in a rematch: takes them off the list. */
export function clearMisses(keys: readonly string[]) {
  const p = read();
  const missed = p.missed.filter((k) => !keys.includes(k));
  if (missed.length !== p.missed.length) write({ ...p, missed });
}

export function visitCheatsheet() {
  const p = read();
  if (p.lessons.includes("cheatsheet")) return;
  write(gain({ ...p, lessons: [...p.lessons, "cheatsheet"] }, XP.sheet));
}

/** XP from elsewhere on the site (e.g. the gomoku course). */
export function awardXp(xp: number, lesson = true) {
  write(gain(read(), xp, lesson));
}

export function setGoal(goal: number) {
  write({ ...read(), goal });
}

export function setStart(start: 0 | 1) {
  write({ ...read(), start });
}

export function saveStudyPlan(track: StudyTrack, plan: SavedStudyPlan) {
  const p = read();
  const rawWeek = Number.isFinite(plan.currentWeek) ? plan.currentWeek : 1;
  const currentWeek = Math.max(1, Math.min(plan.weeks, Math.floor(rawWeek)));
  write({
    ...p,
    studyPlans: { ...p.studyPlans, [track]: { weeks: plan.weeks, currentWeek } },
    ...(track === "dsa" ? { planWeeks: plan.weeks, planStartedAt: p.planStartedAt ?? dayKey() } : {}),
  });
}

export function setPlanWeeks(planWeeks: PlanDuration) {
  const p = read();
  write({
    ...p,
    planWeeks,
    planStartedAt: p.planStartedAt ?? dayKey(),
    studyPlans: {
      ...p.studyPlans,
      dsa: {
        weeks: planWeeks,
        currentWeek: Math.min(p.studyPlans?.dsa?.currentWeek ?? 1, planWeeks),
      },
    },
  });
}

export function resetPlanStart(startDay: string = dayKey()) {
  write({ ...read(), planStartedAt: startDay });
}

/** SQL game: accepted submission. Returns the XP gained (first accept only). */
export function recordSqlSolve(id: string, xp: number): number {
  const p = read();
  if (p.sqlSolved.includes(id)) return 0;
  write(gain({ ...p, sqlSolved: [...p.sqlSolved, id] }, xp, true));
  return xp;
}

export function setSqlDialect(sqlDialect: Dialect) {
  const p = read();
  if (p.sqlDialect !== sqlDialect) write({ ...p, sqlDialect });
}

/** Where a problem's draft lives: MySQL keeps the plain id (older data), PostgreSQL has its own. */
export const sqlDraftKey = (id: string, dialect: Dialect) => (dialect === "postgres" ? `pg:${id}` : id);

export function saveSqlDraft(id: string, sql: string) {
  const p = read();
  if (p.sqlDrafts[id] === sql) return;
  write({ ...p, sqlDrafts: { ...p.sqlDrafts, [id]: sql } });
}

export function revealSqlUpTo(id: string, n: number) {
  const p = read();
  if ((p.sqlRevealed[id] ?? 0) >= n) return;
  write({ ...p, sqlRevealed: { ...p.sqlRevealed, [id]: n } });
}

/** Starts (or restarts) a sitting. */
export function startExam(examId: string, minutes: number, items: ExamItem[], codes: Record<string, string>) {
  const p = read();
  const run: ExamRun = { startedAt: Date.now(), minutes, items, codes, solved: [], submits: {}, finishedAt: null, xp: 0 };
  write({ ...p, examRuns: { ...p.examRuns, [examId]: run } });
}

function updateRun(examId: string, f: (r: ExamRun) => ExamRun) {
  const p = read();
  const run = p.examRuns[examId];
  if (!run || run.finishedAt !== null) return;
  write({ ...p, examRuns: { ...p.examRuns, [examId]: f(run) } });
}

export function saveExamCode(examId: string, key: string, code: string) {
  updateRun(examId, (r) => (r.codes[key] === code ? r : { ...r, codes: { ...r.codes, [key]: code } }));
}

export function recordExamSubmit(examId: string, key: string, accepted: boolean) {
  updateRun(examId, (r) => ({
    ...r,
    submits: { ...r.submits, [key]: (r.submits[key] ?? 0) + 1 },
    solved: accepted && !r.solved.includes(key) ? [...r.solved, key] : r.solved,
  }));
  if (accepted && (key.startsWith("mock:") || key.startsWith("sqlMock:"))) recordMockSolve(key);
}

/** Stops the clock, keeps the best score and awards XP. Returns the XP. */
export function finishExam(examId: string, at = Date.now()): number {
  const p = read();
  const run = p.examRuns[examId];
  if (!run || run.finishedAt !== null) return 0;
  const end = Math.min(at, run.startedAt + run.minutes * 60_000);
  const timeMs = end - run.startedAt;
  const total = run.items.length;
  const solved = run.solved.length;
  const prev = p.examBest[examId];
  const better = !prev || solved > prev.solved || (solved === prev.solved && timeMs < prev.timeMs);
  const xp = examXp(solved, total);
  const next: AlgoProgress = {
    ...p,
    examRuns: { ...p.examRuns, [examId]: { ...run, finishedAt: end, xp } },
    examBest: better ? { ...p.examBest, [examId]: { solved, total, timeMs, at: end } } : p.examBest,
    examCount: { ...p.examCount, [examId]: (p.examCount[examId] ?? 0) + 1 },
  };
  write(xp ? gain(next, xp, true) : next);
  return xp;
}

export function clearExamRun(examId: string) {
  const p = read();
  if (!p.examRuns[examId]) return;
  const rest = { ...p.examRuns };
  delete rest[examId];
  write({ ...p, examRuns: rest });
}

/** Marks a bank problem as solved. `xp` only for steps of the path: an exam gives its own XP. Returns the XP gained. */
export function recordMockSolve(key: string, xp = 0): number {
  const p = read();
  if (p.mockSolved.includes(key)) return 0;
  const next = { ...p, mockSolved: [...p.mockSolved, key] };
  write(xp ? gain(next, xp, true) : next);
  return xp;
}

/** Ticks an outside problem as solved, or unticks it. No XP: the site cannot check it. */
export function toggleOutside(url: string) {
  const p = read();
  write({ ...p, outsideSolved: p.outsideSolved.includes(url) ? p.outsideSolved.filter((u) => u !== url) : [...p.outsideSolved, url] });
}

/** Editor drafts of roadmap problems share `drafts` under this key. */
export const trainDraftKey = (id: string) => fnDraftKey(`train:${id}`);

const NO_WORK: TrainWork = { plan: "", hints: 0 };
export const trainWorkOf = (p: AlgoProgress, id: string): TrainWork => p.trainWork[id] ?? NO_WORK;

export function saveTrainWork(id: string, change: Partial<TrainWork>) {
  const p = read();
  write({ ...p, trainWork: { ...p.trainWork, [id]: { ...trainWorkOf(p, id), ...change } } });
}

/** Marks a roadmap topic's concept card as read and awards XP once. */
export function completeTopicLearn(topicId: string): number {
  const key = `topic:${topicId}`;
  const p = read();
  if (p.lessons.includes(key)) return 0;
  write(gain({ ...p, lessons: [...p.lessons, key] }, XP.quiz, true));
  return XP.quiz;
}

/** Roadmap problem accepted. Awards full XP on first clear, or +15 bonus XP when beating a 7-day re-solve. */
export function recordTrainSolve(id: string, xp: number): number {
  const p = read();
  if (!p.trainSolved.includes(id)) {
    write(gain({ ...p, trainSolved: [...p.trainSolved, id] }, xp, true));
    return xp;
  }
  const due = p.reviewNotes[id]?.due;
  if (due && due <= dayKey()) {
    const bonus = 15;
    write(gain(p, bonus, true));
    return bonus;
  }
  return 0;
}

export function setTrainTimer(trainTimer: TrainTimer | null) {
  write({ ...read(), trainTimer });
}

/** Saves the 4-line note. `result` null keeps the review day (only the text changed). */
export function saveReviewNote(id: string, lines: NoteLines, result: SolveResult | null) {
  const p = read();
  const note = applyNote(p.reviewNotes[id], lines, result, dayKey());
  if (note) write({ ...p, reviewNotes: { ...p.reviewNotes, [id]: note } });
}

/** Solve again from nothing: clears code, plan, hints and the timer. The note stays. */
export function restartTrain(id: string) {
  const p = read();
  const drafts = { ...p.drafts };
  const trainWork = { ...p.trainWork };
  delete drafts[trainDraftKey(id)];
  delete trainWork[id];
  write({ ...p, drafts, trainWork, trainTimer: p.trainTimer?.id === id ? null : p.trainTimer });
}

export const isFavorite = (p: AlgoProgress | null, href: string) => !!p?.favorites.some((f) => f.href === href);

/** Adds the page to favorites, or removes it if it is already there. Returns the new state. */
export function toggleFavorite(fav: Omit<Favorite, "at" | "note">): boolean {
  const p = read();
  if (p.favorites.some((f) => f.href === fav.href)) {
    write({ ...p, favorites: p.favorites.filter((f) => f.href !== fav.href) });
    return false;
  }
  write({ ...p, favorites: [{ ...fav, note: "", at: Date.now() }, ...p.favorites] });
  return true;
}

export function setFavoriteNote(href: string, note: string) {
  const p = read();
  write({ ...p, favorites: p.favorites.map((f) => (f.href === href ? { ...f, note: note.slice(0, 200) } : f)) });
}

/** Sync: the stored progress, or null when this browser has none yet. */
export function readAlgoStored(): AlgoProgress | null {
  if (typeof window === "undefined" || window.localStorage.getItem(KEY) === null) return null;
  return read();
}

/** Sync: replace the stored progress with a merged copy. */
export function replaceAlgoProgress(next: AlgoProgress) {
  write({ ...EMPTY, ...next });
}

export function resetAlgoProgress() {
  write(EMPTY);
}

/** For useSyncExternalStore. */
export function subscribeAlgo(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
