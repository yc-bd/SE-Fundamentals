import { CORE_NOTES } from "./data/notes/core";
import { DRILL_NOTES } from "./data/notes/drill";
import { MOCK_NOTES } from "./data/notes/mock";
import { PRACTICE_NOTES } from "./data/notes/practice";
import { TRAIN_NOTES } from "./data/notes/train";
import type { FnSpec } from "./types";

/**
 * Hand-written explanation of every line of an answer: what it does and why it is there.
 * Text format: `## <problem id>`, then one line per code line, in order. Blank lines,
 * comment-only lines and `def solution(...)` have no note of their own.
 */
const BY_ID = new Map<string, string[]>();
for (const text of [CORE_NOTES, TRAIN_NOTES, PRACTICE_NOTES, DRILL_NOTES, MOCK_NOTES]) {
  for (const block of text.split(/^## /m).slice(1)) {
    const [id, ...lines] = block.trim().split("\n");
    BY_ID.set(id.trim(), lines);
  }
}

export const NOTE_IDS = [...BY_ID.keys()];

const isEntry = (line: string) => line.startsWith("def solution(");
/** Lines of code that need a note. */
export const hasNote = (line: string) => !!line.trim() && !line.trim().startsWith("#") && !isEntry(line);

export const rawNotes = (id: string): string[] => BY_ID.get(id) ?? [];

/** One entry per line of `spec.answer`; empty where the line needs no explanation. */
export function notesOf(spec: Pick<FnSpec, "id" | "params" | "answer">): string[] {
  const notes = rawNotes(spec.id);
  let at = 0;
  return spec.answer
    .trimEnd()
    .split("\n")
    .map((line) => {
      if (isEntry(line)) {
        const names = spec.params.map((p) => p.name).join(", ");
        return `문제를 푸는 함수예요. 채점기가 ${names}에 입력값을 담아서 불러 줘요. 아래 들여 쓴 줄이 모두 이 함수 안이에요.`;
      }
      return hasNote(line) ? (notes[at++] ?? "") : "";
    });
}
