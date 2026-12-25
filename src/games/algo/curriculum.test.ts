import { expect, it } from "vitest";
import { ALL_PRACTICES } from "./chapters";
import { PROBLEMS } from "./levels";
import { PATH, nextNode, unitOpen } from "./path";
import { PLAN_DURATIONS, datedPlan, planFor, planWeekOn, weekOf } from "./plan";
import { PRACTICE, programmersFor } from "./practice";
import { getSqlProblem } from "../sql/levels";
import { buildQuiz } from "./quiz";
import { reasoningQuestions } from "./reasoningQuiz";

it("includes the reasoning question in each advanced problem quiz", () => {
  for (const problem of PROBLEMS.filter(p => p.level >= 4)) {
    const question = reasoningQuestions[problem.id];
    expect(question, problem.id).toBeDefined();
    expect(buildQuiz(problem.id), problem.id).toContainEqual(question);
  }
});

it("unlocks every unit using only the required steps of the learning path", () => {
  const p = { solved: [] as string[], basics: [] as string[], lessons: [] as string[], start: 0 as const };
  for (const unit of PATH) {
    expect(unitOpen(unit.level, p), unit.name).toBe(true);
    for (const n of unit.nodes.filter(n => !n.section)) (n.kind === "solve" ? p.solved : n.kind === "practice" ? p.basics : p.lessons).push(n.ref);
  }
});

it("shows a Programmers problem next to every program written on the path, and an outside one next to every query", () => {
  const nodes = PATH.flatMap(u => u.nodes);
  for (const n of nodes.filter(n => ["solve", "practice", "drill"].includes(n.kind))) expect(programmersFor(n.ref).length, n.key).toBeGreaterThan(0);
  for (const n of nodes.filter(n => n.kind === "sql")) expect(getSqlProblem(n.ref)!.practice.length, n.key).toBeGreaterThan(0);
});

it("asks for more hand-written code than quizzes and lessons", () => {
  const nodes = PATH.flatMap(u => u.nodes);
  const written = nodes.filter(n => ["solve", "practice", "drill", "sql"].includes(n.kind)).length;
  expect(written).toBeGreaterThan(nodes.filter(n => ["learn", "quiz", "boss"].includes(n.kind)).length);
});

it("plans every unit exactly once, in path order, across all selectable durations", () => {
  const pathLevels = PATH.slice(1).map((u) => u.level);
  for (const duration of PLAN_DURATIONS) {
    const plan = planFor(duration);
    expect(plan.flatMap((w) => w.levels), `${duration}w levels`).toEqual(pathLevels);
    expect(plan.map((w) => w.week), `${duration}w week numbers`).toEqual(Array.from({ length: duration }, (_, i) => i + 1));

    const dated = datedPlan(duration, "2026-12-25");
    expect(dated).toHaveLength(duration);
    expect(dated[0].from).toBe("2026-12-25");
    for (let i = 0; i < dated.length; i++) {
      expect(Date.parse(dated[i].to) - Date.parse(dated[i].from), `${duration}w week ${i + 1} span`).toBe(6 * 86_400_000);
      if (i > 0) expect(Date.parse(dated[i].from) - Date.parse(dated[i - 1].to), `${duration}w gap ${i + 1}`).toBe(86_400_000);
    }

    expect(planWeekOn("2026-12-24", duration, "2026-12-25")).toBeNull();
    expect(planWeekOn("2026-12-25", duration, "2026-12-25")?.week).toBe(1);
    expect(planWeekOn(dated[0].to, duration, "2026-12-25")?.week).toBe(1);
    expect(planWeekOn(dated.at(-1)!.to, duration, "2026-12-25")?.week).toBe(duration);
    expect(planWeekOn("2027-06-01", duration, "2026-12-25")).toBeNull();

    for (const lvl of pathLevels) {
      const w = weekOf(lvl, duration);
      expect(w, `${duration}w level ${lvl}`).toBeGreaterThanOrEqual(1);
      expect(w, `${duration}w level ${lvl}`).toBeLessThanOrEqual(duration);
    }
  }
});

it("leads from level 0 to the first world of level 1", () => {
  const zero = PATH.find(unit => unit.level === 0)!;
  const lessons = zero.nodes.filter(n => n.kind === "learn").map(n => n.ref);
  const basics = zero.nodes.filter(n => n.kind === "practice").map(n => n.ref);
  expect(nextNode(zero.nodes.at(-1)!.key, { solved: [], basics, lessons, start: 0 })?.key).toBe("quiz:w1-1");
});

it("offers a similar problem outside for every mission and practice", () => {
  for (const p of ALL_PRACTICES) {
    const links = PRACTICE[p.id];
    expect(links?.length, p.id).toBeGreaterThan(0);
    expect(new Set(links.map(l => l.url)).size, p.id).toBe(links.length);
    if (p.level <= 1) expect(links.some(l => l.site === "프로그래머스"), p.id).toBe(true);
  }
});
