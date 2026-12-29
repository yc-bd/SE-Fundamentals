"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { TrackId } from "@/games/learning/types";

const storageKey = "se-fundamentals:learning:v1";
const changeEvent = "se-fundamentals:learning-change";

export type TrackProgress = {
  cleared: string[];
  streak: number;
  bestStreak: number;
  mistakes: Record<string, { count: number; reviewed: boolean }>;
};

export type LearningProgress = { version: 1; tracks: Partial<Record<TrackId, TrackProgress>> };

const emptyTrack: TrackProgress = { cleared: [], streak: 0, bestStreak: 0, mistakes: {} };
let unsaved: string | null = null;

export function subscribeLearning(callback: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) callback();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, callback);
  };
}

function readSnapshot() {
  if (unsaved !== null) return unsaved;
  try {
    return window.localStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

function serverSnapshot() {
  return null;
}

function nonnegative(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function parseProgress(raw: string | null): LearningProgress {
  const empty: LearningProgress = { version: 1, tracks: {} };
  if (!raw) return empty;
  try {
    const data = JSON.parse(raw);
    if (data?.version !== 1) return empty;
    for (const id of ["network", "architecture"] as const) {
      const track = data.tracks?.[id];
      if (!track) continue;
      const mistakes: TrackProgress["mistakes"] = {};
      for (const [key, record] of Object.entries(track.mistakes ?? {})) {
        const mistake = record as Partial<TrackProgress["mistakes"][string]> | null;
        if (key.includes("/") && nonnegative(mistake?.count) && mistake.count > 0) {
          mistakes[key] = { count: mistake.count, reviewed: mistake.reviewed === true };
        }
      }
      const streak = nonnegative(track.streak) ? track.streak : 0;
      empty.tracks[id] = {
        cleared: Array.isArray(track.cleared) ? track.cleared.filter((id: unknown) => typeof id === "string") : [],
        streak,
        bestStreak: nonnegative(track.bestStreak) ? Math.max(streak, track.bestStreak) : streak,
        mistakes,
      };
    }
    return empty;
  } catch {
    return empty;
  }
}

function updateTrack(id: TrackId, change: (progress: TrackProgress) => TrackProgress) {
  const progress = parseProgress(readSnapshot());
  progress.tracks[id] = change(progress.tracks[id] ?? emptyTrack);
  replaceLearning(progress);
}

/** Sync: the stored progress, or null when nothing has been recorded yet. */
export function readLearningStored(): LearningProgress | null {
  const raw = readSnapshot();
  return raw ? parseProgress(raw) : null;
}

/** Saves the whole progress (also used by sync for the merged copy). */
export function replaceLearning(progress: LearningProgress) {
  const serialized = JSON.stringify(progress);
  try {
    window.localStorage.setItem(storageKey, serialized);
    unsaved = null;
  } catch {
    unsaved = serialized;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function useLearningProgress(id: TrackId) {
  const snapshot = useSyncExternalStore(subscribeLearning, readSnapshot, serverSnapshot);
  const progress = useMemo(() => parseProgress(snapshot).tracks[id] ?? emptyTrack, [snapshot, id]);
  return { progress, ready: snapshot !== null };
}

export function recordLearningAnswer(id: TrackId, stageId: string, questionId: string, correct: boolean) {
  updateTrack(id, (progress) => {
    const key = `${stageId}/${questionId}`;
    const previous = progress.mistakes[key];
    const streak = correct ? progress.streak + 1 : 0;
    const mistakes = { ...progress.mistakes };
    if (!correct) mistakes[key] = { count: (previous?.count ?? 0) + 1, reviewed: false };
    else if (previous && !previous.reviewed) mistakes[key] = { ...previous, reviewed: true };
    return { ...progress, streak, bestStreak: Math.max(progress.bestStreak, streak), mistakes };
  });
}

export function clearLearningStage(id: TrackId, stageId: string) {
  updateTrack(id, (progress) => ({
    ...progress,
    cleared: progress.cleared.includes(stageId) ? progress.cleared : [...progress.cleared, stageId],
  }));
}
