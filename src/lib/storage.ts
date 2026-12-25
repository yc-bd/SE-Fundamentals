type Concept = string;
type Difficulty = "easy" | "normal" | "hard";
type GameMode = "ai" | "local";
type Player = 1 | 2;
type Position = { row: number; col: number };
type Rule = "freestyle" | "renju";
const LEGACY_STAGE_MAP: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 7, 7: 9 };

export type GameResult = "win" | "loss" | "draw";

export interface SavedGame {
  id: string;
  playedAt: number;
  mode: GameMode;
  /** Missing in records saved before renju support (= freestyle). */
  rule?: Rule;
  difficulty: Difficulty | null;
  /** Colour the human played in AI mode. */
  humanPlayer: Player | null;
  /** From the human's point of view in AI mode; from black's in local mode. */
  result: GameResult;
  moves: Position[];
  durationSec: number;
  accuracy: number | null;
  /** Concept the coach found behind a loss (AI games). */
  concept?: Concept | null;
  /** Course stage this game was played for. */
  stage?: number;
}

export interface CourseProgress {
  /** Stage ids won at least once. */
  cleared: number[];
  /** Games played per stage id. */
  attempts: Record<number, number>;
  /** 2 = the 9-stage course (ids before that came from the 7-stage course). */
  v?: 2;
}

/** Saved progress from the 7-stage course, moved onto the current stage ids. */
export function migrateCourse(c: CourseProgress): CourseProgress {
  if (c.v === 2) return c;
  const map = (id: number) => LEGACY_STAGE_MAP[id] ?? id;
  const attempts: Record<number, number> = {};
  for (const [id, n] of Object.entries(c.attempts ?? {})) attempts[map(Number(id))] = n;
  return { cleared: [...new Set((c.cleared ?? []).map(map))].sort((a, b) => a - b), attempts, v: 2 };
}

export interface Store {
  version: 1;
  games: SavedGame[];
  course?: CourseProgress;
}

const EMPTY_COURSE: CourseProgress = { cleared: [], attempts: {}, v: 2 };

const KEY = "cgg:gomoku:v1";
const MAX_GAMES = 100;
const EMPTY_STORE: Store = { version: 1, games: [] };

let cachedRaw: string | null = null;
let cachedStore: Store = EMPTY_STORE;
const listeners = new Set<() => void>();

function read(): Store {
  if (typeof window === "undefined") return EMPTY_STORE;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedStore;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Store) : EMPTY_STORE;
    cachedStore = parsed?.version === 1 && Array.isArray(parsed.games) ? parsed : EMPTY_STORE;
    if (cachedStore.course && cachedStore.course.v !== 2) cachedStore = { ...cachedStore, course: migrateCourse(cachedStore.course) };
  } catch {
    cachedStore = EMPTY_STORE;
  }
  return cachedStore;
}

function write(store: Store) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // Storage full or disabled: the game still works, it just isn't saved.
  }
  listeners.forEach((l) => l());
}

/** Sync: the stored games and course, or null when this browser has none yet. */
export function readGomokuStored(): Store | null {
  if (typeof window === "undefined" || window.localStorage.getItem(KEY) === null) return null;
  return read();
}

/** Sync: replace the stored games and course with a merged copy. */
export function replaceGomokuStore(next: Store) {
  write(next);
}

export function getGames(): SavedGame[] {
  return read().games;
}

export function saveGame(game: Omit<SavedGame, "id" | "playedAt">): string {
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const store = read();
  const games = [{ ...game, id, playedAt: Date.now() }, ...store.games].slice(0, MAX_GAMES);
  write({ ...store, games });
  return id;
}

export function updateGame(id: string, patch: Partial<SavedGame>) {
  const store = read();
  const games = store.games.map((g) => (g.id === id ? { ...g, ...patch } : g));
  write({ ...store, games });
}

export function clearGames() {
  write({ ...read(), games: [] });
}

export function getCourse(): CourseProgress {
  return read().course ?? EMPTY_COURSE;
}

export const getServerCourse = (): CourseProgress | null => null;

export function recordCourseResult(stage: number, won: boolean) {
  const store = read();
  const prev = store.course ?? EMPTY_COURSE;
  const cleared = won && !prev.cleared.includes(stage) ? [...prev.cleared, stage].sort((a, b) => a - b) : prev.cleared;
  const attempts = { ...prev.attempts, [stage]: (prev.attempts[stage] ?? 0) + 1 };
  write({ ...store, course: { cleared, attempts, v: 2 } });
}

/** For useSyncExternalStore. */
export function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const getServerGames = (): SavedGame[] | null => null;

export interface DifficultyStats {
  played: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface Dashboard {
  total: number;
  byDifficulty: Record<Difficulty, DifficultyStats>;
  /** Accuracy of reviewed AI games, oldest → newest (last 10). */
  accuracyTrend: number[];
  avgAccuracy: number | null;
  /** Concepts behind losses, most frequent first. */
  missedConcepts: { concept: Concept; count: number }[];
}

export function summarize(games: SavedGame[]): Dashboard {
  const blank = (): DifficultyStats => ({ played: 0, wins: 0, losses: 0, draws: 0 });
  const byDifficulty: Record<Difficulty, DifficultyStats> = { easy: blank(), normal: blank(), hard: blank() };
  for (const g of games) {
    if (g.mode !== "ai" || !g.difficulty) continue;
    const s = byDifficulty[g.difficulty];
    s.played++;
    if (g.result === "win") s.wins++;
    else if (g.result === "loss") s.losses++;
    else s.draws++;
  }
  const accuracyTrend = games
    .filter((g) => g.mode === "ai" && g.accuracy !== null)
    .slice(0, 10)
    .map((g) => g.accuracy as number)
    .reverse();
  const avgAccuracy = accuracyTrend.length
    ? Math.round(accuracyTrend.reduce((a, b) => a + b, 0) / accuracyTrend.length)
    : null;
  const counts = new Map<Concept, number>();
  for (const g of games) if (g.concept) counts.set(g.concept, (counts.get(g.concept) ?? 0) + 1);
  const missedConcepts = [...counts].map(([concept, count]) => ({ concept, count })).sort((a, b) => b.count - a.count);
  return { total: games.length, byDifficulty, accuracyTrend, avgAccuracy, missedConcepts };
}
