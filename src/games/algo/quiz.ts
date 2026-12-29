/**
 * Bite-sized quiz lessons. Problem quizzes are built from content that
 * already exists (concept, thinking steps, optimal comparison, answer
 * anatomy, answer code); syntax quizzes are hand-written (syntaxQuiz.ts).
 */
import { reasoningQuestions } from "./reasoningQuiz";
import { CORE } from "./fn/data/core";
import { notesOf } from "./fn/notes";
import { GUIDES } from "./guides";
import { getProblem } from "./levels";
import { OPTIMAL } from "./optimal";
import { getSyntaxLesson } from "./syntax";
import { SYNTAX_QUIZ } from "./syntaxQuiz";
import { CONCEPT_LESSONS, getConceptLesson } from "./chapters";
import { getCampBoss, getCampStage } from "./camp";
import { rng } from "./util";

export interface InfoCard {
  kind: "info";
  title: string;
  body: string[];
  code?: string;
  /** What each line of `code` does, in plain words; empty for blank lines. */
  notes?: string[];
  /** 손으로 따라가기: the same idea with small values, one row per step. */
  hand?: string[];
  /** Input for `code`, when it reads any. */
  input?: string;
  /** Real stdout of `code`; when set, the card shows it with a run button. */
  output?: string;
  /** Problem id whose animation is shown with this card. */
  viz?: string;
}

export interface ChoiceQuestion {
  kind: "choice";
  prompt: string;
  code?: string;
  /** Standard input the code reads; shown above the choices. */
  input?: string;
  choices: string[];
  answer: number;
  why: string;
  /** 도전 문제: comes last in a lesson and costs no heart. */
  hard?: true;
}

export interface OrderQuestion {
  kind: "order";
  prompt: string;
  /** Lines shown above, already in place. */
  context: string[];
  /** Lines in the correct order. */
  lines: string[];
  /** What each line does, shown after answering. */
  notes?: string[];
  why: string;
}

/** "버그 사냥": tap the line that is wrong (or, with `slow`, the line that is too slow). */
export interface BugQuestion {
  kind: "bug";
  prompt: string;
  code: string;
  input?: string;
  /** Index of the wrong line. */
  answer: number;
  /** What that line should say (without indentation). */
  fix: string;
  /** Stdout once fixed. */
  output: string;
  /** The code already prints the right answer, only too slowly. */
  slow?: boolean;
  why: string;
}

export const BLANK = "▢";

/** Fill every BLANK in `code` with a tile from the bank. */
export interface FillQuestion {
  kind: "fill";
  prompt: string;
  code: string;
  /** Tile texts for the blanks, in order. */
  answer: string[];
  /** Answer tiles plus decoys. */
  bank: string[];
  /** Stdout when filled correctly; shown as the goal. */
  output: string;
  why: string;
}

/** Connect each left item to its right item. */
export interface MatchQuestion {
  kind: "match";
  prompt: string;
  pairs: [string, string][];
  why: string;
}

/** Questions that may be marked 도전. */
export const isChallenge = (s: Step) => s.kind === "choice" && !!s.hard;

export type Question = ChoiceQuestion | OrderQuestion | BugQuestion | FillQuestion | MatchQuestion;
export type Step = InfoCard | Question;

const COMPLEXITIES = ["O(1)", "O(log N)", "O(N)", "O(N log N)", "O(N²)", "O(2ᴺ)", "O(N!)"];

export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const r = rng(seed);
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = r.int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const indent = (l: string) => l.length - l.trimStart().length;
const isHeader = (l: string) => /:\s*(#.*)?$/.test(l.trim()) && /^(for|while|def|if|elif|else|try|except|with)\b/.test(l.trim());
const isSetup = (l: string) => /^(import |from \S+ import )/.test(l.trim()) || /^input\s*=\s*sys\.stdin/.test(l.trim());

/** The core block of a solution as an ordering puzzle (at most 7 lines). */
export function orderFromCode(code: string): { context: string[]; lines: string[] } {
  const all = code
    .replace(/\s+$/, "")
    .split("\n")
    .filter((l) => l.trim() !== "" && !l.trim().startsWith("#"));
  const body = all.filter((l) => !isSetup(l));
  if (body.length <= 7) return { context: all.filter(isSetup), lines: body };
  // Largest block (header + deeper lines) that fits in 3..7 lines.
  let start = -1;
  let size = 0;
  for (let i = 0; i < body.length; i++) {
    if (!isHeader(body[i])) continue;
    let j = i + 1;
    while (j < body.length && indent(body[j]) > indent(body[i])) j++;
    const n = j - i;
    if (n >= 3 && n <= 7 && n > size) {
      start = i;
      size = n;
    }
  }
  let lines: string[];
  if (start >= 0) {
    lines = body.slice(start, start + size);
  } else {
    start = Math.max(0, body.length - 6);
    lines = body.slice(start);
  }
  // Never end on a header without its body.
  while (lines.length > 3 && isHeader(lines[lines.length - 1])) lines = lines.slice(0, -1);
  return { context: body.slice(Math.max(0, start - 2), start), lines };
}

const KEYWORDS = new Set(
  "and or not in is if else elif for while def return True False None lambda range len print int str list map min max sum abs global nonlocal continue break pass".split(" "),
);

function names(text: string): Set<string> {
  return new Set((text.match(/[A-Za-z_]\w*/g) ?? []).filter((w) => !KEYWORDS.has(w)));
}

/** Names a simple statement writes and reads; null for lines that fix the order (headers, return, global…). */
function effects(line: string): { writes: Set<string>; reads: Set<string> } | null {
  const t = line.trim();
  if (isHeader(line) || /^(return|continue|break|global|nonlocal|pass|raise|yield)\b/.test(t)) return null;
  const writes = new Set<string>();
  const reads = names(t);
  const m = t.match(/^([^=()]+?)\s*(?:[+\-*/%&|^]|\/\/|<<|>>)?=(?!=)/);
  if (m) {
    for (const part of m[1].split(",")) {
      const base = part.trim().match(/^[A-Za-z_]\w*/);
      if (base) writes.add(base[0]);
    }
  }
  for (const call of t.matchAll(/([A-Za-z_]\w*)\.\w+\(/g)) writes.add(call[1]);
  if (/\bprint\(/.test(t)) writes.add("$out");
  if (/\binput\(|\bdata\[/.test(t)) writes.add("$in");
  if (/\bheapq\.\w+\((\w+)/.test(t)) writes.add(t.match(/\bheapq\.\w+\((\w+)/)![1]);
  for (const w of writes) reads.add(w);
  return { writes, reads };
}

function dependent(a: string, b: string): boolean {
  if (indent(a) !== indent(b)) return true;
  const ea = effects(a);
  const eb = effects(b);
  if (!ea || !eb) return true;
  for (const w of ea.writes) if (eb.reads.has(w)) return true;
  for (const w of eb.writes) if (ea.reads.has(w)) return true;
  return false;
}

/**
 * Whether `order` (indices into the correct `lines`) is a valid arrangement:
 * identical text, or only swaps of independent simple statements in the
 * same block.
 */
export function orderAccepts(lines: readonly string[], order: readonly number[]): boolean {
  if (order.length !== lines.length) return false;
  if (order.every((i, k) => lines[i] === lines[k])) return true;
  const pos = new Map(order.map((i, k) => [i, k]));
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const sameBlock = lines.slice(i + 1, j).every((l) => indent(l) >= indent(lines[i]) && !(indent(l) === indent(lines[i]) && isHeader(l)));
      if ((!sameBlock || dependent(lines[i], lines[j])) && pos.get(i)! > pos.get(j)!) return false;
    }
  }
  return true;
}

/** Animations already shown in a concept lesson are not repeated in the problem quiz. */
const LESSON_VIZ = new Set(CONCEPT_LESSONS.flatMap((l) => l.steps.flatMap((s) => (s.kind === "info" && s.viz ? [s.viz] : []))));

function problemQuiz(id: string): Step[] {
  const p = getProblem(id)!;
  const guide = GUIDES[id];
  const opt = OPTIMAL[id];
  const spec = CORE.find((s) => s.id === id)!;
  const plain = (s: string) => s.replace(/`/g, "");
  const steps: Step[] = [
    { kind: "info", title: "무엇을 구하는 문제일까?", body: [...spec.story.map(plain), `쉽게 말하면: ${plain(spec.easy)}`], hand: spec.examples.map(plain) },
    { kind: "info", title: p.concept.title, body: p.concept.body, code: p.concept.code, viz: LESSON_VIZ.has(id) ? undefined : id },
  ];

  for (const s of guide.steps) {
    steps.push({ kind: "choice", prompt: s.q, choices: s.choices, answer: s.answer, why: s.why });
  }

  const answer = opt.best.complexity;
  const norm = (c: string) =>
    c
      .replace(/\^N/g, "ᴺ")
      .replace(/\s*\+\s*\d+/g, "")
      .replace(/\s*(평균|이하)/g, "")
      .replace(/\s/g, "");
  const taken = [norm(answer), norm(opt.naive.complexity)];
  const near = (c: string) => taken.some((t) => t === norm(c) || t.includes(norm(c).slice(2, -1)) && norm(c).length <= 4);
  const others = shuffle(
    COMPLEXITIES.filter((c) => !near(c)),
    hashSeed(id),
  ).slice(0, opt.naive.complexity === answer ? 3 : 2);
  const complexityChoices = [answer, ...(opt.naive.complexity === answer ? [] : [opt.naive.complexity]), ...others];
  const same = opt.naive.complexity === answer;
  const challenges: Step[] = [];
  challenges.push({
    kind: "choice",
    prompt: `가장 먼저 떠오르는 방법은 ‘${opt.naive.idea}’예요. 입력이 가장 클 때 ${opt.naive.ops} 일해서 ${opt.naive.complexity}이에요. ${same ? "더 나은 방법으로 바꾸면 가장 나쁜 경우의 시간은 어떻게 될까요? (줄지 않을 수도 있어요)" : "더 똑똑한 방법은 어디까지 빨라질까요?"}`,
    hard: true,
    choices: complexityChoices,
    answer: 0,
    why: `더 똑똑한 방법: ${opt.best.idea} → ${opt.best.complexity} (${opt.best.ops}). ${opt.why}`,
  });

  const reasoning = reasoningQuestions[id];
  if (reasoning) {
    challenges.push(reasoning);
  }

  const order = orderFromCode(spec.answer);
  const notes = notesOf(spec);
  const noteOf = new Map(spec.answer.trimEnd().split("\n").map((l, i) => [l.trim(), notes?.[i] ?? ""]));
  steps.push({
    kind: "order",
    prompt: "정답 코드의 핵심 부분이에요. 무엇을 먼저 해야 하는지 생각하며 순서대로 놓아 보세요.",
    context: order.context,
    lines: order.lines,
    why: p.solution.explain[0] ?? "",
    notes: order.lines.map((l) => noteOf.get(l.trim()) ?? ""),
  });
  return [...steps, ...challenges];
}

/** The code of a bug question with the wrong line replaced. */
export function fixedCode(q: BugQuestion): string {
  const lines = q.code.split("\n");
  const line = lines[q.answer];
  lines[q.answer] = line.slice(0, indent(line)) + q.fix;
  return lines.join("\n");
}

/** The code of a fill question with these tiles in the blanks. */
export function filledCode(q: FillQuestion, tiles: readonly string[]): string {
  let i = 0;
  return q.code.replaceAll(BLANK, () => tiles[i++] ?? BLANK);
}

/** What the player has entered for the current question. `slots` holds bank/line/right-side indices, -1 for empty. */
export interface Answer {
  choice: number | null;
  slots: number[];
}

export function isAnswered(q: Question, a: Answer): boolean {
  if (q.kind === "choice" || q.kind === "bug") return a.choice !== null;
  const need = q.kind === "order" ? q.lines.length : q.kind === "fill" ? q.answer.length : q.pairs.length;
  return a.slots.length === need && a.slots.every((s) => s >= 0);
}

export function isCorrect(q: Question, a: Answer): boolean {
  if (!isAnswered(q, a)) return false;
  switch (q.kind) {
    case "choice":
    case "bug":
      return a.choice === q.answer;
    case "order":
      return orderAccepts(q.lines, a.slots);
    case "fill":
      return a.slots.every((s, i) => q.bank[s] === q.answer[i]);
    case "match":
      return a.slots.every((s, i) => s === i);
  }
}

/** The right answer as text, for the feedback bar. */
export function answerText(q: Question): string {
  switch (q.kind) {
    case "choice":
      return q.choices[q.answer];
    case "bug":
      return `${q.answer + 1}번째 줄 → ${q.fix}`;
    case "order":
      return q.lines.join("\n");
    case "fill":
      return q.answer.join("  ·  ");
    case "match":
      return q.pairs.map(([l, r]) => `${l} → ${r}`).join("\n");
  }
}

/** Stable key of a question for the review list: survives reordering, not rewording. */
export const missKey = (quizId: string, q: Question) => `${quizId}:${hashSeed(q.prompt + ("code" in q ? (q.code ?? "") : "")).toString(36)}`;

/** The question behind a stored key, or null when it no longer exists. */
export function findMissed(key: string): Question | null {
  const id = key.slice(0, key.lastIndexOf(":"));
  for (const s of buildQuiz(id) ?? []) if (s.kind !== "info" && missKey(id, s) === key) return s;
  return null;
}

/** Older syntax quizzes: reasoning questions only (no plain line-ordering of the drill answer). */
function syntaxQuiz(id: string): Step[] {
  return SYNTAX_QUIZ[id].map(({ kind, prompt, code, input, choices, answer, why }): ChoiceQuestion => ({ kind, prompt, code, input, choices, answer, why }));
}

export function buildQuiz(id: string): Step[] | null {
  const lesson = getConceptLesson(id);
  if (lesson) return lesson.steps;
  const camp = getCampStage(id) ?? getCampBoss(id);
  if (camp) return camp.steps;
  if (getSyntaxLesson(id)) return syntaxQuiz(id);
  if (getProblem(id)) return problemQuiz(id);
  return null;
}

export function quizTitle(id: string): string {
  return getCampStage(id)?.title ?? getCampBoss(id)?.name ?? getConceptLesson(id)?.title ?? getSyntaxLesson(id)?.title ?? getProblem(id)?.title ?? "";
}
