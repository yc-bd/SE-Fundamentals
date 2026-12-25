/**
 * 4-line notes and the one-week review queue (pure).
 * A problem marked "막힘" comes back on the day exactly 7 days later, and every
 * 7 days after that until it is solved without help.
 */
import { dayKey } from "./gamify";

export const REVIEW_DAYS = 7;

/** solo: solved without help. stuck: got stuck or read the explanation. */
export type SolveResult = "solo" | "stuck";

export interface NoteLines {
  /** Words in the problem that give the pattern away. */
  trigger: string;
  idea: string;
  /** Mistakes and edge cases. */
  mistakes: string;
  /** Time / space. */
  complexity: string;
}

export interface ReviewNote extends NoteLines {
  result: SolveResult;
  savedAt: number;
  /** Local day (YYYY-MM-DD) to solve it again; null when it is not in the queue. */
  due: string | null;
  /** How many times a result was recorded. */
  rounds: number;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

/** The note after saving. `result` null: text only, the review day stays. A new note needs a result (else null comes back). */
export function applyNote(prev: ReviewNote | undefined, lines: NoteLines, result: SolveResult | null, today: string, now = Date.now()): ReviewNote | null {
  if (!result) return prev ? { ...prev, ...lines, savedAt: now } : null;
  return { ...lines, result, savedAt: now, due: result === "stuck" ? addDays(today, REVIEW_DAYS) : null, rounds: (prev?.rounds ?? 0) + 1 };
}

export interface QueueItem {
  id: string;
  note: ReviewNote;
  due: string;
}

/** Problems to solve again, oldest first: `now` for today (missed days included), `later` for the rest. */
export function reviewQueue(notes: Readonly<Record<string, ReviewNote>>, today: string): { now: QueueItem[]; later: QueueItem[] } {
  const all = Object.entries(notes)
    .flatMap(([id, note]) => (note.due ? [{ id, note, due: note.due }] : []))
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  return { now: all.filter((x) => x.due <= today), later: all.filter((x) => x.due > today) };
}

export const TRAIN_MINUTES = 20;

/** Time left on a timer that may be paused. */
export const timeLeft = (t: { leftMs: number; endsAt: number | null }, now: number) => Math.max(0, t.endsAt === null ? t.leftMs : t.endsAt - now);
