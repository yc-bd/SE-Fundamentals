/** Short builders for hand-written lesson steps (camp.ts, dsaPython.ts). */
import type { BugQuestion, ChoiceQuestion, FillQuestion, InfoCard, MatchQuestion } from "./quiz";

export const card = (title: string, body: string[], code?: string, output?: string, input?: string): InfoCard => ({ kind: "info", title, body, code, output, input });

/** Choice question; the first choice is the right one (the screen shuffles them). */
export const ask = (prompt: string, choices: string[], why: string, code?: string): ChoiceQuestion => ({ kind: "choice", prompt, code, choices, answer: 0, why });

/** "What does it print?" The first choice is the real stdout. */
export const prints = (code: string, choices: string[], why: string, prompt = "출력은?"): ChoiceQuestion & { verify: true } => ({
  kind: "choice",
  prompt,
  code,
  choices,
  answer: 0,
  why,
  verify: true,
});

/** Tap the wrong line. `line` is its text without indentation, `fix` what it should be. */
export const bug = (prompt: string, code: string, line: string, fix: string, output: string, why: string, extra: Partial<BugQuestion> = {}): BugQuestion => ({
  kind: "bug",
  prompt,
  code,
  answer: code.split("\n").findIndex((l) => l.trim() === line),
  fix,
  output,
  why,
  ...extra,
});

/** Fill each ▢ in `code` from the bank. */
export const fill = (prompt: string, code: string, answer: string[], decoys: string[], output: string, why: string): FillQuestion => ({
  kind: "fill",
  prompt,
  code,
  answer,
  bank: [...answer, ...decoys],
  output,
  why,
});

export const match = (prompt: string, pairs: [string, string][], why: string): MatchQuestion => ({ kind: "match", prompt, pairs, why });
