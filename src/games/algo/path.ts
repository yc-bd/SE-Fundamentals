/**
 * The learning path: one ordered route of small steps.
 * Before unit 0: the cheatsheet (/algo/cheatsheet, optional reference).
 * Unit 0 (dsaPython.ts): the Python used in DSA problems, when and how.
 * Unit 1 (camp.ts): four worlds of stages → mission → boss. A boss can be
 * fought at any time; beating it opens the next world.
 * Then the chapters (chapters.ts) in the order of LEVEL_ORDER (levels.ts):
 * concept lessons and practice problems lead up to each coding-test problem
 * (quiz → solve). Every unit ends with more problems to write by hand, SQL
 * problems (plan.ts) and sometimes a mock exam shaped like the real test
 * (exams.ts `after`). The last unit is long implementation and mock exams.
 */
import { byDifficulty } from "./difficulty";
import { XP } from "./gamify";
import { FINAL_LEVEL, LEVELS, LEVEL_ORDER, isLevelUnlocked, isRetired, problemsOfLevel } from "./levels";
import { UNIT_EXTRAS } from "./plan";
import { bankHref, findBankProblem } from "./bank";
import { sqlCoreOf, sqlLevelUnlocked, sqlSolveXp } from "../sql/levels";
import { CHAPTERS, getConceptLesson, getPractice } from "./chapters";
import { CAMP_WORLDS, getCampBoss, getCampStage, type CampWorld } from "./camp";
import { CHEATSHEET_ID, CHEATSHEET_TITLE, SYNTAX_LESSONS } from "./syntax";
import { unfoldedAtFirst } from "../path/units";
import { checkpointsAfter, examSize, examXp } from "../exam/exams";

export type NodeKind = "learn" | "practice" | "quiz" | "solve" | "sheet" | "exam" | "boss" | "drill" | "sql";

/** Parts of a unit after its chapter. Each can be started as soon as the unit is open. */
export type Section = "drill" | "sql" | "exam";

export interface PathNode {
  key: string;
  kind: NodeKind;
  /** Problem id, stage or concept lesson id, practice id, boss id, bank problem id, SQL problem id or "cheatsheet". */
  ref: string;
  title: string;
  href: string;
  unit: number;
  xp: number;
  /** Level 1 only: camp world id. */
  world?: number;
  section?: Section;
}

export interface PathUnit {
  level: number;
  name: string;
  difficulty: string;
  goal: string;
  nodes: PathNode[];
}

export const KIND_LABEL: Record<NodeKind, string> = {
  learn: "개념",
  practice: "연습 문제",
  quiz: "퀴즈",
  solve: "문제 풀기",
  sheet: "Cheatsheet",
  exam: "타임어택 시험",
  boss: "보스전",
  drill: "손코딩",
  sql: "SQL 문제",
};

function campNodes(w: CampWorld): PathNode[] {
  const boss = getCampBoss(w.boss)!;
  const mission = getPractice(w.mission)!;
  const base = { unit: 1, world: w.id };
  return [
    ...w.stages.map((id): PathNode => ({ ...base, key: `quiz:${id}`, kind: "learn", ref: id, title: getCampStage(id)!.title, href: `/dsa/learn/${id}`, xp: XP.quiz })),
    { ...base, key: `practice:${mission.id}`, kind: "practice", ref: mission.id, title: mission.title, href: `/dsa/practice/${mission.id}`, xp: XP.mission },
    { ...base, key: `quiz:${boss.id}`, kind: "boss", ref: boss.id, title: boss.name, href: `/dsa/learn/${boss.id}`, xp: XP.boss },
  ];
}

const LEVEL_ZERO = {
  level: 0,
  name: "DSA 파이썬 문법",
  difficulty: "시작",
  goal: "코딩테스트에서 자주 쓰는 파이썬 문법을 언제, 어떻게 쓰는지. 카드로 읽고, 한 줄씩 실행해 보고, 바로 확인해요",
};

/** Shown above level 0: reference page, never blocks anything. */
const unitSheet: PathUnit = {
  level: -1,
  name: CHEATSHEET_TITLE,
  difficulty: "시작 전 · 참고",
  goal: "도구 고르기, 시간 복잡도, 파이썬 문법, 알고리즘을 번호 순서로. 입력과 함께 실행 (건너뛰어도 돼요)",
  nodes: [{ key: "sheet", kind: "sheet", ref: CHEATSHEET_ID, title: CHEATSHEET_TITLE, href: "/dsa/cheatsheet", unit: -1, xp: XP.sheet }],
};

function chapterNodes(level: number): PathNode[] {
  return CHAPTERS[level].flatMap((item): PathNode[] => {
    if (item.kind === "lesson") {
      const c = getConceptLesson(item.id)!;
      return [{ key: `quiz:${c.id}`, kind: "learn", ref: c.id, title: c.title, href: `/dsa/learn/${c.id}`, unit: level, xp: XP.quiz }];
    }
    if (item.kind === "practice") {
      const p = getPractice(item.id)!;
      return [{ key: `practice:${p.id}`, kind: "practice", ref: p.id, title: p.title, href: `/dsa/practice/${p.id}`, unit: level, xp: XP.practice }];
    }
    const p = problemsOfLevel(level).find((x) => x.id === item.id)!;
    return [
      { key: `quiz:${p.id}`, kind: "quiz", ref: p.id, title: p.title, href: `/dsa/learn/${p.id}`, unit: level, xp: XP.quiz },
      { key: `solve:${p.id}`, kind: "solve", ref: p.id, title: p.title, href: `/dsa/${p.id}`, unit: level, xp: XP.solve(level) },
    ];
  });
}

const examNodes = (level: number) =>
  checkpointsAfter(level).map((e): PathNode => ({
    key: `exam:${e.id}`,
    kind: "exam",
    ref: e.id,
    title: e.title,
    href: `/dsa/exam/${e.id}`,
    unit: level,
    xp: examXp(examSize(e), examSize(e)),
    section: "exam",
  }));

function extraNodes(level: number): PathNode[] {
  const extras = UNIT_EXTRAS[level];
  if (!extras) return [];
  return [
    ...byDifficulty(extras.drills.map((id) => ({ id }))).map(({ id }): PathNode => ({ key: `drill:${id}`, kind: "drill", ref: id, title: findBankProblem(id)!.title, href: bankHref(id), unit: level, xp: XP.drill, section: "drill" })),
    ...sqlCoreOf(extras.sql).map((q): PathNode => ({ key: `sql:${q.id}`, kind: "sql", ref: q.id, title: q.title, href: `/sql/${q.id}`, unit: level, xp: sqlSolveXp(q.level), section: "sql" })),
  ];
}

/** Chapter steps no longer on the path: 플로이드–워셜 and 0-1 BFS. */
const RETIRED_STEPS = new Set(["c10-4", "c10-5", "p10-2"]);
const onPath = (n: PathNode) => !RETIRED_STEPS.has(n.ref) && !((n.kind === "quiz" || n.kind === "solve") && isRetired(n.ref));

const FINAL_UNIT = {
  level: FINAL_LEVEL,
  name: "실전 마무리",
  difficulty: "실전",
  goal: "긴 구현 문제와 SQL을 정리하고, 알고리즘 4문제 + SQL 1문제를 120분 안에 풀어요",
};

export const PATH: PathUnit[] = [
  unitSheet,
  ...[LEVEL_ZERO, ...LEVEL_ORDER.map((n) => LEVELS.find((l) => l.level === n) ?? FINAL_UNIT)].map((l): PathUnit => ({
    level: l.level,
    name: l.name,
    difficulty: l.difficulty,
    goal: l.goal,
    nodes: [...(l.level === 1 ? CAMP_WORLDS.filter((w) => !w.optional).flatMap(campNodes) : chapterNodes(l.level).filter(onPath)), ...extraNodes(l.level), ...examNodes(l.level)],
  })),
];

export const ALL_NODES: PathNode[] = PATH.flatMap((u) => u.nodes);

/** Taken off the path because levels 0 and 1 cover them (c3-1: c0-13 and w4-1). Their pages stay, so old favorites and 복수전 keep working. */
const RETIRED_LESSONS = ["c1-2", "c3-1", ...SYNTAX_LESSONS.map((l) => l.id)];
const RETIRED_PRACTICES = ["p1-1"];
/** Whole parts taken off the path: level 1 warm-up and worlds 5 and 6, 플로이드–워셜, 0-1 BFS and level 11. */
const RETIRED_NODES = [...chapterNodes(1), ...CAMP_WORLDS.filter((w) => w.optional).flatMap(campNodes), ...chapterNodes(10).filter((n) => !onPath(n)), ...chapterNodes(11)];
const withPage = (...kinds: NodeKind[]) => [...ALL_NODES, ...RETIRED_NODES].filter((n) => kinds.includes(n.kind)).map((n) => n.ref);

/** Every quiz page. */
export const QUIZ_IDS = [...withPage("quiz", "learn", "boss"), ...RETIRED_LESSONS];
export const PRACTICE_IDS = [...withPage("practice"), ...RETIRED_PRACTICES];

/** Pages kept for old links and records. They are never locked. */
export const isOffPath = (kind: NodeKind, ref: string) => !ALL_NODES.some((n) => n.kind === kind && n.ref === ref);

export interface PathProgress {
  solved: readonly string[];
  basics: readonly string[];
  lessons: readonly string[];
  start: 0 | 1 | null;
  /** Finished mock exams (best record per exam id). */
  examBest?: Readonly<Record<string, unknown>>;
  sqlSolved?: readonly string[];
  /** Solved bank problems, as "mock:<id>". */
  mockSolved?: readonly string[];
}

export function isDone(node: PathNode, p: PathProgress): boolean {
  switch (node.kind) {
    case "practice":
      return p.basics.includes(node.ref);
    case "learn":
    case "boss":
    case "quiz":
      return p.lessons.includes(node.ref);
    case "solve":
      return p.solved.includes(node.ref);
    case "sheet":
      return p.lessons.includes(CHEATSHEET_ID);
    case "exam":
      return !!p.examBest?.[node.ref];
    case "sql":
      return !!p.sqlSolved?.includes(node.ref);
    case "drill":
      return !!p.mockSolved?.includes(`mock:${node.ref}`);
  }
}

/** Worlds whose boss is beaten: skipped stages stay playable but no longer count. */
const clearedWorlds = (p: PathProgress) => new Set(ALL_NODES.filter((n) => n.kind === "boss" && isDone(n, p)).map((n) => n.world));

/** Place of the last unit whose own chapter was started. */
const furthestUnit = (p: PathProgress) => PATH.reduce((last, u, i) => (u.nodes.some((n) => OWN_KINDS.includes(n.kind) && isDone(n, p)) ? i : last), 0);
/** Extra problems, SQL and exams wait for the learner only until a later unit is started: nobody is sent back for them. */
const mayWait = (n: PathNode, furthest: number) => !!n.section && PATH.findIndex((u) => u.level === n.unit) < furthest;

/** Steps of a unit that are still to do. */
function stepsLeft(u: PathUnit, p: PathProgress): number {
  const cleared = clearedWorlds(p);
  const furthest = furthestUnit(p);
  return u.nodes.filter((n) => !isDone(n, p) && !mayWait(n, furthest) && !(n.world && cleared.has(n.world))).length;
}

/** Kinds only reached through the path: drills, SQL and exams can also be done from their own pages. */
const OWN_KINDS: readonly NodeKind[] = ["learn", "quiz", "practice", "solve", "boss"];
const beyond = (level: number, p: PathProgress) => ALL_NODES.some((n) => n.unit >= level && OWN_KINDS.includes(n.kind) && isDone(n, p));
/** Something was done here before the units were reordered: never lock such a unit again. */
const startedUnit = (level: number, p: PathProgress) => ALL_NODES.some((n) => n.unit === level && OWN_KINDS.includes(n.kind) && isDone(n, p));

const hasOwnDone = (level: number, p: PathProgress) =>
  PATH.find((u) => u.level === level)!.nodes.some((n) => OWN_KINDS.includes(n.kind) && isDone(n, p));

/**
 * Levels 0, 1 and 2 are always open from the start. Later units follow the
 * problems of the unit before (or stay open once already started).
 */
export function unitOpen(level: number, p: PathProgress): boolean {
  return isLevelUnlocked(level, p.solved) || startedUnit(level, p);
}

/**
 * Units on the page, for a path that grows as you go: every open one. The
 * first locked one comes back as `next`, to announce what opens it.
 */
export function shownUnits(p: PathProgress): { shown: PathUnit[]; next: PathUnit | null } {
  const shown = PATH.filter((u) => unitOpen(u.level, p) || u.nodes.some((n) => OWN_KINDS.includes(n.kind) && isDone(n, p)));
  return { shown, next: PATH.find((u) => !shown.includes(u)) ?? null };
}

export type NodeState = "done" | "current" | "open" | "locked";

/**
 * Where "next" starts looking. Stored choice 1 means straight to the problems
 * (level 2). Someone who jumps straight into level 2 or was past level 0 before
 * it existed is not sent back.
 */
export function startUnit(p: PathProgress): 0 | 1 | 2 {
  if ((p.start ?? Number(p.solved.some((id) => !id.startsWith("1-")))) !== 0) return 2;
  if (p.start === null && beyond(2, p) && !hasOwnDone(0, p) && !hasOwnDone(1, p)) return 2;
  return (beyond(1, p) || p.solved.length > 0) && !hasOwnDone(0, p) ? 1 : 0;
}

export function pathStates(p: PathProgress): Record<string, NodeState> {
  const states: Record<string, NodeState> = {};
  for (const u of PATH) {
    const open = unitOpen(u.level, p);
    u.nodes.forEach((n, i) => {
      if (isDone(n, p)) states[n.key] = "done";
      else if (n.kind === "sql" && !sqlLevelUnlocked(Number(n.ref.split("-")[0]), p.sqlSolved ?? [])) states[n.key] = "locked";
      else if (open && (i === 0 || n.kind === "boss" || isDone(u.nodes[i - 1], p) || n.section !== u.nodes[i - 1].section)) states[n.key] = "open";
      else states[n.key] = "locked";
    });
  }
  const from = startUnit(p);
  const cleared = clearedWorlds(p);
  const furthest = furthestUnit(p);
  const current = ALL_NODES.find((n) => n.unit >= from && !mayWait(n, furthest) && states[n.key] === "open" && !(n.world && cleared.has(n.world)));
  if (current) states[current.key] = "current";
  return states;
}

/**
 * Names of the units unfolded at first: for a fresh learner, both level 0 and
 * level 2 start open so either entry point is immediately clickable. Otherwise
 * the lowest unfinished level, and the level after it once only the last
 * problem of the lowest one is left. The cheatsheet starts folded.
 */
export function defaultOpenUnits(p: PathProgress): string[] {
  if (p.start === null && !hasOwnDone(0, p) && !hasOwnDone(1, p) && !beyond(2, p)) {
    return [PATH.find((u) => u.level === 0)!.name, PATH.find((u) => u.level === 2)!.name];
  }
  const from = startUnit(p);
  // From level 2 on only the chapter problems count: extra problems, SQL and exams may wait too.
  return unfoldedAtFirst(
    PATH.filter((u) => u.level >= from).map((u) => ({ name: u.name, left: stepsLeft(u, p), almost: u.level < 2 ? undefined : unitOpen(PATH[PATH.indexOf(u) + 1]?.level ?? u.level, p) })),
  );
}

export const findNode = (key: string) => ALL_NODES.find((n) => n.key === key);

/** The step right after `key` if it is playable now, else null (path page). */
export function nextNode(key: string, p: PathProgress): PathNode | null {
  const i = ALL_NODES.findIndex((n) => n.key === key);
  if (i < 0) return null;
  const next = ALL_NODES[i + 1];
  if (!next) return null;
  const state = pathStates(p)[next.key];
  return state === "locked" ? null : next;
}
