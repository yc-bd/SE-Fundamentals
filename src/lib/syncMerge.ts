/**
 * Three-way merge of synced progress (pure, no browser APIs).
 *
 * base   = the snapshot both devices last agreed on (what the server held
 *          after this device's last successful sync; null the first time),
 * local  = this device now, remote = the server now.
 *
 * Rules, per kind of field:
 * - id sets (solved, lessons, …): additions from either side are kept, an id
 *   removed on either side (it was in base) is removed.
 * - counters (xp, attempts, day stats): base + local change + remote change,
 *   so progress made on both devices adds up instead of one overwriting the other.
 * - "how far" numbers (hints opened): the larger one.
 * - single values (drafts, goal, memo, exam sittings): whichever side changed
 *   it since base; if both did, this device (local) wins.
 * - best exam scores: the better one.
 * Records keyed by id (drafts, favorites by href, games by id) merge per key;
 * a key deleted on one side and untouched on the other stays deleted.
 */
import type { AlgoProgress, ExamBest, Favorite } from "./algoStorage";
import type { ReviewNote } from "@/games/algo/review";
import type { CourseProgress, SavedGame } from "./storage";

export interface GomokuStore {
  version: 1;
  games: SavedGame[];
  course?: CourseProgress;
}

/** Everything that is synced: the two localStorage stores, as stored. */
export interface Snapshot {
  algo: AlgoProgress | null;
  gomoku: GomokuStore | null;
}

/** JSON with object keys sorted, so equal data compares equal whatever the key order. */
function canon(v: unknown): string {
  if (v === undefined) return "undefined";
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(canon).join(",")}]`;
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o)
    .filter((k) => o[k] !== undefined)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canon(o[k])}`)
    .join(",")}}`;
}

const same = (a: unknown, b: unknown) => a === b || canon(a) === canon(b);

/** Single value: take the side that changed since base; local wins a conflict. */
export function pick<T>(base: T | undefined, local: T | undefined, remote: T | undefined): T | undefined {
  if (same(local, base)) return remote;
  return local;
}

/** Counter: changes from both sides add up. Never below 0. */
export function count(base = 0, local = 0, remote = 0): number {
  return Math.max(0, local + remote - base);
}

/** Id set: keep additions from both sides, drop what either side removed. Order: local first. */
export function idSet<T extends string | number>(base: readonly T[] = [], local: readonly T[] = [], remote: readonly T[] = []): T[] {
  const b = new Set(base);
  const l = new Set(local);
  const r = new Set(remote);
  const out: T[] = [];
  for (const x of [...local, ...remote]) {
    if (out.includes(x)) continue;
    const removed = b.has(x) && (!l.has(x) || !r.has(x));
    if (!removed) out.push(x);
  }
  return out;
}

/** Record merged key by key with `fn`; a key is dropped when `fn` returns undefined. */
function byKey<V>(
  base: Readonly<Record<string, V>> = {},
  local: Readonly<Record<string, V>> = {},
  remote: Readonly<Record<string, V>> = {},
  fn: (b: V | undefined, l: V | undefined, r: V | undefined) => V | undefined,
): Record<string, V> {
  const out: Record<string, V> = {};
  for (const k of new Set([...Object.keys(local), ...Object.keys(remote), ...Object.keys(base)])) {
    const v = fn(base[k], local[k], remote[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

/** Keyed list (favorites by href, games by id): added on either side kept, deleted on either side dropped. */
function keyedList<T>(
  key: (x: T) => string,
  base: readonly T[] = [],
  local: readonly T[] = [],
  remote: readonly T[] = [],
  fn: (b: T | undefined, l: T, r: T) => T,
): T[] {
  const idx = (xs: readonly T[]) => new Map(xs.map((x) => [key(x), x]));
  const b = idx(base);
  const l = idx(local);
  const r = idx(remote);
  const out: T[] = [];
  const seen = new Set<string>();
  for (const x of [...local, ...remote]) {
    const k = key(x);
    if (seen.has(k)) continue;
    seen.add(k);
    const lv = l.get(k);
    const rv = r.get(k);
    if (lv && rv) out.push(fn(b.get(k), lv, rv));
    else if (!b.has(k)) out.push((lv ?? rv)!);
    else {
      // In base and present on one side only: deleted on the other side, unless the survivor was edited.
      const survivor = (lv ?? rv)!;
      if (!same(survivor, b.get(k))) out.push(survivor);
    }
  }
  return out;
}

const max = (_b: number | undefined, l: number | undefined, r: number | undefined) =>
  l === undefined && r === undefined ? undefined : Math.max(l ?? 0, r ?? 0);

/** 4-line notes: the side that changed; if both did, the one written later (it knows the latest review day). */
const laterNote = (b: ReviewNote | undefined, l: ReviewNote | undefined, r: ReviewNote | undefined) =>
  l && r && !same(l, b) && !same(r, b) ? (l.savedAt >= r.savedAt ? l : r) : pick(b, l, r);

const better = (a: ExamBest, b: ExamBest) => (a.solved !== b.solved ? (a.solved > b.solved ? a : b) : a.timeMs <= b.timeMs ? a : b);

export function mergeAlgo(base: AlgoProgress | null, local: AlgoProgress | null, remote: AlgoProgress | null): AlgoProgress | null {
  if (!local) return remote;
  if (!remote) return local;
  const b: Partial<AlgoProgress> = base ?? {};
  const counter = (x: number | undefined, y: number | undefined, z: number | undefined) =>
    x === undefined && y === undefined && z === undefined ? undefined : count(x, y, z);
  return {
    ...remote,
    ...local,
    version: 1,
    solved: idSet(b.solved, local.solved, remote.solved),
    basics: idSet(b.basics, local.basics, remote.basics),
    lessons: idSet(b.lessons, local.lessons, remote.lessons),
    sqlSolved: idSet(b.sqlSolved, local.sqlSolved, remote.sqlSolved),
    mockSolved: idSet(b.mockSolved, local.mockSolved, remote.mockSolved),
    missed: idSet(b.missed, local.missed, remote.missed),
    // Left out while neither side has it, so the start value (firstOutsideSolved) still applies.
    ...(local.outsideSolved || remote.outsideSolved ? { outsideSolved: idSet(b.outsideSolved, local.outsideSolved ?? b.outsideSolved, remote.outsideSolved ?? b.outsideSolved) } : null),
    trainSolved: idSet(b.trainSolved, local.trainSolved ?? b.trainSolved, remote.trainSolved ?? b.trainSolved),
    trainWork: byKey(b.trainWork, local.trainWork ?? b.trainWork, remote.trainWork ?? b.trainWork, pick),
    trainTimer: pick(b.trainTimer, local.trainTimer, remote.trainTimer ?? null) ?? null,
    reviewNotes: byKey(b.reviewNotes, local.reviewNotes ?? b.reviewNotes, remote.reviewNotes ?? b.reviewNotes, laterNote),
    attempts: byKey(b.attempts, local.attempts, remote.attempts, counter),
    examCount: byKey(b.examCount, local.examCount, remote.examCount, counter),
    revealed: byKey(b.revealed, local.revealed, remote.revealed, max),
    sqlRevealed: byKey(b.sqlRevealed, local.sqlRevealed, remote.sqlRevealed, max),
    drafts: byKey(b.drafts, local.drafts, remote.drafts, pick),
    sqlDrafts: byKey(b.sqlDrafts, local.sqlDrafts, remote.sqlDrafts, pick),
    examRuns: byKey(b.examRuns, local.examRuns, remote.examRuns, pick),
    examBest: byKey(b.examBest, local.examBest, remote.examBest, (_x, l, r) => (l && r ? better(l, r) : (l ?? r))),
    xp: count(b.xp, local.xp, remote.xp),
    days: byKey(b.days, local.days, remote.days, (x, l, r) => ({
      xp: count(x?.xp, l?.xp, r?.xp),
      lessons: count(x?.lessons, l?.lessons, r?.lessons),
      perfect: count(x?.perfect, l?.perfect, r?.perfect),
    })),
    goal: pick(b.goal, local.goal, remote.goal) ?? local.goal,
    sqlDialect: pick(b.sqlDialect, local.sqlDialect, remote.sqlDialect ?? b.sqlDialect) ?? local.sqlDialect ?? "mysql",
    start: pick(b.start, local.start, remote.start) ?? null,
    favorites: keyedList<Favorite>((f) => f.href, b.favorites, local.favorites, remote.favorites, (x, l, r) => ({
      ...l,
      note: pick(x?.note, l.note, r.note) ?? "",
      at: Math.min(l.at, r.at),
    })).sort((p, q) => q.at - p.at),
  };
}

const MAX_GAMES = 100;

export function mergeGomoku(base: GomokuStore | null, local: GomokuStore | null, remote: GomokuStore | null): GomokuStore | null {
  if (!local) return remote;
  if (!remote) return local;
  const b: Partial<GomokuStore> = base ?? {};
  const games = keyedList<SavedGame>((g) => g.id, b.games, local.games, remote.games, (x, l, r) => pick(x, l, r) ?? l)
    .sort((p, q) => q.playedAt - p.playedAt)
    .slice(0, MAX_GAMES);
  const course: CourseProgress | undefined =
    local.course || remote.course
      ? {
          v: 2,
          cleared: idSet(b.course?.cleared, local.course?.cleared, remote.course?.cleared).sort((p, q) => p - q),
          attempts: byKey<number>(b.course?.attempts, local.course?.attempts, remote.course?.attempts, (x, l, r) => count(x, l, r)),
        }
      : undefined;
  return { version: 1, games, ...(course ? { course } : {}) };
}

export function mergeSnapshot(base: Snapshot | null, local: Snapshot, remote: Snapshot | null): Snapshot {
  if (!remote) return local;
  return {
    algo: mergeAlgo(base?.algo ?? null, local.algo, remote.algo),
    gomoku: mergeGomoku(base?.gomoku ?? null, local.gomoku, remote.gomoku),
  };
}

export const sameSnapshot = same;
