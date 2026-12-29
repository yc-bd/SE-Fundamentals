/**
 * Pure 3-way merge for syncing progress snapshots across devices.
 * No browser APIs or React dependencies.
 */
import type { DayStats } from "../games/algo/gamify";
import { DEFAULT_PLAN_WEEKS } from "../games/algo/plan";
import type { ReviewNote } from "../games/algo/review";
import type { AlgoProgress, ExamBest, Favorite } from "./algoStorage";
import type { LearningProgress, TrackProgress } from "./learningStorage";

export interface Snapshot {
  algo: AlgoProgress | null;
  /** Network and architecture tracks. Missing in snapshots uploaded by older versions of the site. */
  learning?: LearningProgress;
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as Record<string, unknown>).sort()) {
      const v = (value as Record<string, unknown>)[k];
      if (v !== undefined) out[k] = canonical(v);
    }
    return out;
  }
  return value;
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

/** Keeps remote if local matches base; otherwise prefers local. */
export function pick<T>(base: T | undefined, local: T | undefined, remote: T | undefined): T | undefined {
  return same(local, base) ? remote : local;
}

/** Combines increments from both sides relative to base. */
export function count(base = 0, local = 0, remote = 0): number {
  return Math.max(0, local + remote - base);
}

/** Union of local and remote ids (local order first), dropping items removed since base. */
export function idSet(
  base: readonly string[] | undefined,
  local: readonly string[] | undefined,
  remote: readonly string[] | undefined,
): string[] {
  const b = new Set(base ?? []);
  const l = new Set(local ?? []);
  const r = new Set(remote ?? []);
  const out: string[] = [];
  const seen = new Set<string>();
  for (const id of [...(local ?? []), ...(remote ?? [])]) {
    if (seen.has(id)) continue;
    if (b.has(id) && (!l.has(id) || !r.has(id))) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function byKey<T>(
  base: Readonly<Record<string, T>> | undefined,
  local: Readonly<Record<string, T>> | undefined,
  remote: Readonly<Record<string, T>> | undefined,
  merge: (b: T | undefined, l: T | undefined, r: T | undefined) => T | undefined,
): Record<string, T> {
  const out: Record<string, T> = {};
  const keys = new Set([...Object.keys(base ?? {}), ...Object.keys(local ?? {}), ...Object.keys(remote ?? {})]);
  for (const k of keys) {
    const v = merge(base?.[k], local?.[k], remote?.[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

const mergeCount = (b: number | undefined, l: number | undefined, r: number | undefined): number | undefined =>
  l === undefined && r === undefined ? undefined : count(b, l, r);

const maxNum = (_b: number | undefined, l: number | undefined, r: number | undefined): number | undefined =>
  l === undefined && r === undefined ? undefined : Math.max(l ?? 0, r ?? 0);

const mergeDay = (
  b: DayStats | undefined,
  l: DayStats | undefined,
  r: DayStats | undefined,
): DayStats | undefined => {
  if (!l && !r) return undefined;
  return {
    xp: count(b?.xp, l?.xp, r?.xp),
    lessons: count(b?.lessons, l?.lessons, r?.lessons),
    perfect: count(b?.perfect, l?.perfect, r?.perfect),
  };
};

const laterNote = (
  b: ReviewNote | undefined,
  l: ReviewNote | undefined,
  r: ReviewNote | undefined,
): ReviewNote | undefined => {
  if (same(l, b)) return r;
  if (same(r, b)) return l;
  if (!l || !r) return l ?? r;
  return r.savedAt > l.savedAt ? r : l;
};

const better = (
  _b: ExamBest | undefined,
  l: ExamBest | undefined,
  r: ExamBest | undefined,
): ExamBest | undefined => {
  if (!l) return r;
  if (!r) return l;
  if (r.solved > l.solved) return r;
  if (r.solved === l.solved && r.timeMs < l.timeMs) return r;
  return l;
};

function keyedList(
  base: readonly Favorite[] | undefined,
  local: readonly Favorite[] | undefined,
  remote: readonly Favorite[] | undefined,
): Favorite[] {
  const b = new Map((base ?? []).map((f) => [f.href, f]));
  const l = new Map((local ?? []).map((f) => [f.href, f]));
  const r = new Map((remote ?? []).map((f) => [f.href, f]));
  const keys = new Set([...b.keys(), ...l.keys(), ...r.keys()]);
  const out: Favorite[] = [];
  for (const k of keys) {
    const bf = b.get(k);
    const lf = l.get(k);
    const rf = r.get(k);
    if (lf && rf) {
      out.push({
        ...lf,
        note: pick(bf?.note, lf.note, rf.note) ?? "",
        at: Math.min(lf.at, rf.at),
      });
    } else if (lf) {
      if (!bf || !same(lf, bf)) out.push(lf);
    } else if (rf) {
      if (!bf || !same(rf, bf)) out.push(rf);
    }
  }
  return out.sort((p, q) => q.at - p.at);
}

/** 3-way merge for AlgoProgress. */
export function mergeAlgo(
  base: AlgoProgress | null,
  local: AlgoProgress | null,
  remote: AlgoProgress | null,
): AlgoProgress | null {
  if (!local) return remote;
  if (!remote) return local;
  const b: Partial<AlgoProgress> = base ?? {};
  return {
    version: 1,
    solved: idSet(b.solved, local.solved, remote.solved),
    basics: idSet(b.basics, local.basics, remote.basics),
    lessons: idSet(b.lessons, local.lessons, remote.lessons),
    sqlSolved: idSet(b.sqlSolved, local.sqlSolved, remote.sqlSolved),
    mockSolved: idSet(b.mockSolved, local.mockSolved, remote.mockSolved),
    missed: idSet(b.missed, local.missed, remote.missed),
    outsideSolved: idSet(b.outsideSolved, local.outsideSolved, remote.outsideSolved),
    trainSolved: idSet(b.trainSolved, local.trainSolved, remote.trainSolved),
    trainWork: byKey(b.trainWork, local.trainWork, remote.trainWork, pick),
    trainTimer: pick(b.trainTimer, local.trainTimer, remote.trainTimer) ?? null,
    reviewNotes: byKey(b.reviewNotes, local.reviewNotes, remote.reviewNotes, laterNote),
    attempts: byKey(b.attempts, local.attempts, remote.attempts, mergeCount),
    examCount: byKey(b.examCount, local.examCount, remote.examCount, mergeCount),
    revealed: byKey(b.revealed, local.revealed, remote.revealed, maxNum),
    sqlRevealed: byKey(b.sqlRevealed, local.sqlRevealed, remote.sqlRevealed, maxNum),
    drafts: byKey(b.drafts, local.drafts, remote.drafts, pick),
    sqlDrafts: byKey(b.sqlDrafts, local.sqlDrafts, remote.sqlDrafts, pick),
    examRuns: byKey(b.examRuns, local.examRuns, remote.examRuns, pick),
    examBest: byKey(b.examBest, local.examBest, remote.examBest, better),
    xp: count(b.xp, local.xp, remote.xp),
    days: byKey(b.days, local.days, remote.days, mergeDay),
    goal: pick(b.goal, local.goal, remote.goal) ?? local.goal,
    sqlDialect: pick(b.sqlDialect, local.sqlDialect, remote.sqlDialect) ?? local.sqlDialect,
    start: pick(b.start, local.start, remote.start) ?? null,
    planWeeks: pick(b.planWeeks, local.planWeeks, remote.planWeeks) ?? local.planWeeks ?? DEFAULT_PLAN_WEEKS,
    planStartedAt: pick(b.planStartedAt, local.planStartedAt, remote.planStartedAt) ?? null,
    ...(local.studyPlans || remote.studyPlans || b.studyPlans
      ? { studyPlans: byKey(b.studyPlans, local.studyPlans, remote.studyPlans, pick) }
      : null),
    favorites: keyedList(b.favorites, local.favorites, remote.favorites),
  };
}

type Mistake = TrackProgress["mistakes"][string];

const mergeMistake = (b: Mistake | undefined, l: Mistake | undefined, r: Mistake | undefined): Mistake | undefined => {
  if (!l || !r) return l ?? r;
  return {
    // Without a common base the same record may be on both sides, so do not add the counts up.
    count: b ? count(b.count, l.count, r.count) : Math.max(l.count, r.count),
    reviewed: same(l, b) ? r.reviewed : same(r, b) ? l.reviewed : l.reviewed && r.reviewed,
  };
};

const mergeTrack = (
  b: TrackProgress | undefined,
  l: TrackProgress | undefined,
  r: TrackProgress | undefined,
): TrackProgress | undefined => {
  if (!l || !r) return l ?? r;
  const streak = pick(b?.streak, l.streak, r.streak) ?? 0;
  return {
    // Stages are never un-cleared, so a stage cleared on either device stays cleared.
    cleared: [...new Set([...l.cleared, ...r.cleared])],
    streak,
    bestStreak: Math.max(streak, l.bestStreak, r.bestStreak),
    mistakes: byKey(b?.mistakes, l.mistakes, r.mistakes, mergeMistake),
  };
};

/** 3-way merge for the network and architecture tracks. A missing side never deletes the other one. */
export function mergeLearning(
  base: LearningProgress | undefined,
  local: LearningProgress | undefined,
  remote: LearningProgress | undefined,
): LearningProgress | undefined {
  if (!local || !remote) return local ?? remote;
  return { version: 1, tracks: byKey(base?.tracks, local.tracks, remote.tracks, mergeTrack) };
}

/** 3-way merge for the synced snapshot. */
export function mergeSnapshot(base: Snapshot | null, local: Snapshot, remote: Snapshot | null): Snapshot {
  if (!remote) return local;
  const learning = mergeLearning(base?.learning, local.learning, remote.learning);
  return {
    algo: mergeAlgo(base?.algo ?? null, local.algo, remote.algo),
    ...(learning ? { learning } : null),
  };
}

/** Deep equality check ignoring object key order. */
export function sameSnapshot(a: Snapshot | null, b: Snapshot | null): boolean {
  return same(a, b);
}
