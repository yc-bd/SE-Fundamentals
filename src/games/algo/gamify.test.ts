import { describe, expect, it } from "vitest";
import { CAMP_BOSSES, CAMP_STAGES, CAMP_WORLDS } from "./camp";
import { CAMP_MISSIONS } from "./campMissions";
import { addDay, badges, bossDamage, dailyQuests, dayKey, longestStreak, rankOf, streak } from "./gamify";
import { ALL_NODES, PATH, defaultOpenUnits, nextNode, pathStates, shownUnits, startUnit, unitOpen, type PathProgress } from "./path";
import { PRACTICE_IDS, QUIZ_IDS } from "./path";
import { BLANK, buildQuiz, findMissed, isAnswered, isCorrect, missKey, orderAccepts, orderFromCode, type Question } from "./quiz";
import { LEVEL_ORDER, PATH_PROBLEMS, PROBLEMS, isLevelUnlocked, nextProblem } from "./levels";
import { sqlCoreOf } from "../sql/levels";
import { CONCEPT_LESSONS, PRACTICES } from "./chapters";

const empty: PathProgress = { solved: [], basics: [], lessons: [], start: null };

describe("streak and quests", () => {
  const d = (xp: number) => ({ xp, lessons: 0, perfect: 0 });
  it("counts consecutive days ending today or yesterday", () => {
    expect(streak({}, "2026-03-10")).toEqual({ count: 0, today: false });
    expect(streak({ "2026-03-10": d(5), "2026-03-09": d(3), "2026-03-07": d(9) }, "2026-03-10")).toEqual({ count: 2, today: true });
    expect(streak({ "2026-03-09": d(3), "2026-03-08": d(3) }, "2026-03-10")).toEqual({ count: 2, today: false });
    expect(streak({ "2026-03-01": d(3), "2026-02-28": d(3) }, "2026-03-01").count).toBe(2);
  });
  it("adds day stats and builds quests", () => {
    const days = addDay(addDay({}, "2026-03-10", 15, true, true), "2026-03-10", 10, true, false);
    expect(days["2026-03-10"]).toEqual({ xp: 25, lessons: 2, perfect: 1 });
    expect(dailyQuests(days["2026-03-10"], 30).map((q) => q.value >= q.target)).toEqual([false, true, true]);
  });
  it("formats local day keys", () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("learning path", () => {
  it("starts at the first syntax step with levels 0, 1 and 2 open, or jumps to level 2", () => {
    const s = pathStates(empty);
    expect(s["quiz:c0-0a"]).toBe("current");
    expect(s["quiz:w1-1"]).toBe("open");
    expect(s["quiz:c2-1"]).toBe("open");
    expect(s["practice:p2-1"]).toBe("locked");
    expect(Object.entries(pathStates({ ...empty, start: 1 })).find(([, st]) => st === "current")?.[0]).toBe("quiz:c2-1");
    const jumped = { ...empty, lessons: ["c2-1"] };
    expect(startUnit(jumped)).toBe(2);
    expect(pathStates(jumped)["practice:p2-1"]).toBe("current");
  });
  it("opens steps in order inside a unit and units after solving the previous one", () => {
    const s = pathStates({ ...empty, start: 1 });
    expect(s["quiz:w1-2"]).toBe("locked");
    expect(s["practice:p2-1"]).toBe("locked");
    expect(s["quiz:c2-1"]).toBe("current");
    const p = { ...empty, start: 1 as const, lessons: ["c2-1", "2-1"], basics: ["p2-1"], solved: ["2-1"] };
    const s2 = pathStates(p);
    expect(s2["solve:2-1"]).toBe("done");
    expect(s2["quiz:c2-2"]).toBe("current");
    expect(s2["practice:p2-2"]).toBe("locked");
    expect(nextNode("quiz:c2-1", p)?.key).toBe("practice:p2-1");
    expect(nextNode("quiz:2-1", p)?.key).toBe("solve:2-1");
  });
  it("puts every problem, concept lesson and practice into a chapter, except what levels 0 and 1 cover", () => {
    const keys = new Set(ALL_NODES.map((n) => n.key));
    expect(PROBLEMS.filter((pr) => !keys.has(`solve:${pr.id}`)).map((pr) => pr.id)).toEqual(["1-1", "1-2", "10-4", "11-1", "11-2", "11-3"]);
    expect(CONCEPT_LESSONS.filter((l) => !keys.has(`quiz:${l.id}`)).map((l) => l.id)).toEqual(["c1-1", "c1-2", "c1-3", "c3-1", "c10-4", "c10-5", "c11-1", "c11-2", "c11-3"]);
    expect(PRACTICES.filter((x) => !keys.has(`practice:${x.id}`)).map((x) => x.id)).toEqual(["p1-1", "p1-2", "p10-2", "p11-1"]);
    // Their pages still open from old favorites.
    for (const id of [...CONCEPT_LESSONS, ...CAMP_STAGES, ...CAMP_BOSSES, ...PROBLEMS].map((x) => x.id)) expect(QUIZ_IDS, id).toContain(id);
    for (const x of [...PRACTICES, ...CAMP_MISSIONS]) expect(PRACTICE_IDS, x.id).toContain(x.id);
  });
  it("keeps units open that were started before the order changed, and pages off the path", () => {
    expect(unitOpen(8, empty)).toBe(false);
    expect(unitOpen(8, { ...empty, solved: ["8-1"] })).toBe(true);
    expect(isLevelUnlocked(11, [])).toBe(true);
    expect(nextProblem("2-3")?.id).toBe("5-1");
    expect(PATH.map((u) => u.level)).toEqual([-1, 0, ...LEVEL_ORDER]);
  });
  it("never sends someone back for extras of a unit before the one they are in", () => {
    const current = (p: PathProgress) => Object.entries(pathStates(p)).find(([, s]) => s === "current")?.[0];
    const own = (level: number) => PATH.find((u) => u.level === level)!.nodes.filter((n) => !n.section);
    const refs = (kinds: string[]) => own(2).filter((n) => kinds.includes(n.kind)).map((n) => n.ref);
    const done2 = { ...empty, start: 1 as const, solved: refs(["solve"]), basics: refs(["practice"]), lessons: refs(["learn", "quiz"]) };
    expect(current(done2)).toBe("drill:d2-2");
    const in5 = { ...done2, lessons: [...done2.lessons, "c5-1"] };
    expect(current(in5)).toBe("practice:p5-1");
    expect(defaultOpenUnits(in5)).toEqual([PATH.find((u) => u.level === 5)!.name]);
  });
  it("lets drills, SQL and exams start with the unit, SQL levels in their own order", () => {
    const s = pathStates({ ...empty, start: 1 });
    expect([s["drill:d2-2"], s["drill:d2-3"], s["sql:1-1"], s["sql:1-2"], s["sql:2-1"]]).toEqual(["open", "locked", "open", "locked", "locked"]);
    const p = { ...empty, start: 1 as const, solved: ["2-1", "2-2", "2-3"], mockSolved: ["mock:d2-2"], sqlSolved: ["1-1"] };
    const s2 = pathStates(p);
    expect([s2["drill:d2-2"], s2["drill:d2-3"], s2["sql:1-1"], s2["sql:2-1"]]).toEqual(["done", "open", "done", "locked"]);
    expect(pathStates({ ...p, sqlSolved: sqlCoreOf(1).map((q) => q.id) })["sql:2-1"]).toBe("open");
  });
  it("has a quiz for every problem and syntax lesson, cheatsheet above unit 0", () => {
    expect(PATH[0].level).toBe(-1);
    expect(PATH[0].nodes.map((n) => n.kind)).toEqual(["sheet"]);
    expect(PATH[1].level).toBe(0);
    expect(ALL_NODES.filter((n) => n.kind === "solve")).toHaveLength(PATH_PROBLEMS.length);
    expect(new Set(ALL_NODES.map((n) => n.key)).size).toBe(ALL_NODES.length);
  });
});

describe("units unfolded at first", () => {
  const levels = (p: PathProgress) => defaultOpenUnits(p).map((name) => PATH.find((u) => u.name === name)!.level);
  /** Everything up to and including `level`, except the refs in `skip`. */
  const through = (level: number, skip: string[] = []): PathProgress => {
    const done = PATH.slice(0, PATH.findIndex((u) => u.level === level) + 1).flatMap((u) => u.nodes).filter((n) => !skip.includes(n.key));
    const refs = (...kinds: string[]) => done.filter((n) => kinds.includes(n.kind)).map((n) => n.ref);
    return { solved: refs("solve"), basics: refs("practice"), lessons: refs("learn", "quiz", "boss"), examBest: Object.fromEntries(refs("exam").map((r) => [r, {}])), sqlSolved: refs("sql"), mockSolved: refs("drill").map((r) => `mock:${r}`), start: 0 };
  };
  it("is the lowest unfinished level, and both 0 and 2 when fresh", () => {
    expect(levels(empty)).toEqual([0, 2]);
    expect(levels({ ...empty, lessons: ["c2-1"] })).toEqual([2]);
    expect(levels({ ...empty, start: 1 })).toEqual([2]);
    expect(levels(through(5))).toEqual([3]);
    expect(levels(through(12))).toEqual([]);
  });
  it("adds the next level when only the last problem is left", () => {
    const solves = PATH.find((u) => u.level === 5)!.nodes.filter((n) => n.kind === "solve").map((n) => n.key);
    expect(levels(through(5, solves.slice(-1)))).toEqual([5, 3]);
    expect(levels(through(5, solves.slice(-2)))).toEqual([5]);
    const zero = through(0);
    const with0 = (lessons: string[], basics: string[] = []) => levels({ ...zero, lessons: [...zero.lessons, ...lessons], basics: [...zero.basics, ...basics] });
    expect(with0(["b1", "b2", "b3"])).toEqual([1]);
    expect(with0(["b1", "b2", "b3", "w4-1", "w4-2", "w4-3"], ["p0-4"])).toEqual([1, 2]);
    expect(with0(["b1", "b2", "b3", "b4"])).toEqual([2]);
  });
});

describe("the page grows with the learner", () => {
  const shown = (p: PathProgress) => shownUnits(p).shown.map((u) => u.level);
  const camp = (n: number): PathProgress => ({ ...empty, start: 0, lessons: ["b1", "b2", "b3", "b4"].slice(0, n) });
  it("shows cheatsheet, level 0, level 1 and level 2 open from the start", () => {
    expect(unitOpen(2, empty)).toBe(true);
    expect(shown(empty)).toEqual([-1, 0, 1, 2]);
    expect(shownUnits(empty).next?.level).toBe(5);
  });
  it("keeps level 2 open regardless of camp progress", () => {
    expect(unitOpen(2, camp(3))).toBe(true);
    expect(shown(camp(4))).toEqual([-1, 0, 1, 2]);
    expect(shown({ ...empty, start: 1 })).toEqual([-1, 0, 1, 2]);
  });
  it("adds later levels one by one and ends without a next", () => {
    const solved = PROBLEMS.filter((p) => p.level === 2).map((p) => p.id);
    expect(shown({ ...empty, solved })).toEqual([-1, 0, 1, 2, 5]);
    expect(shownUnits({ ...empty, start: 1, solved: PROBLEMS.map((p) => p.id) })).toMatchObject({ next: null });
  });
  it("keeps people who started before level 0 existed where they were", () => {
    expect(startUnit({ ...empty, start: 0, lessons: ["w1-1"] })).toBe(1);
    expect(startUnit({ ...empty, start: 0, lessons: ["w1-1", "c0-1"] })).toBe(0);
    expect(startUnit({ ...empty, solved: ["2-1"] })).toBe(2);
    expect(startUnit({ ...empty, solved: ["1-1"] })).toBe(1);
    expect(unitOpen(2, { ...empty, start: 0, lessons: ["c2-1"] })).toBe(true);
  });
});

describe("level 1 camp", () => {
  const current = (p: PathProgress) => Object.entries(pathStates(p)).find(([, s]) => s === "current")?.[0];
  it("puts the stages, mission and boss of the four worlds on the path, and only those", () => {
    const nodes = PATH.find((u) => u.level === 1)!.nodes.filter((n) => n.world);
    expect(nodes.map((n) => n.ref)).toEqual(CAMP_WORLDS.filter((w) => !w.optional).flatMap((w) => [...w.stages, w.mission, w.boss]));
  });
  it("bosses can always be fought; beating one skips to the next world", () => {
    const s = pathStates(empty);
    for (const w of CAMP_WORLDS.filter((w) => !w.optional)) expect(s[`quiz:${w.boss}`]).toBe("open");
    expect(s["quiz:w2-1"]).toBe("locked");
    const p = { ...empty, lessons: ["b1"] };
    expect(current(p)).toBe("quiz:w2-1");
    expect(pathStates(p)["quiz:w1-1"]).toBe("open");
    expect(nextNode("quiz:b1", p)?.key).toBe("quiz:w2-1");
    expect(current({ ...empty, lessons: ["w1-1", "w1-2", "w1-3"] })).toBe("practice:p0-1");
    expect(current({ ...empty, lessons: ["b1", "b2", "b3", "b4"] })).toBe("quiz:c2-1");
  });
  it("sends steps that left the path back to the path page", () => {
    expect(nextNode("quiz:b5", { ...empty, lessons: ["b5"] })).toBeNull();
    expect(nextNode("quiz:b4", { ...empty, lessons: ["b1", "b2", "b3", "b4"] })?.key).toBe("quiz:c2-1");
  });
  it("a boss always falls once every question is answered, sooner with combos", () => {
    for (const b of CAMP_BOSSES) {
      const n = b.steps.length;
      expect(bossDamage(1, n) * n).toBeGreaterThanOrEqual(100);
      expect(bossDamage(3, n)).toBeGreaterThan(bossDamage(2, n));
    }
  });
});

describe("rank and badges", () => {
  it("rank follows total XP", () => {
    expect(rankOf(0)).toMatchObject({ level: 1, next: 60 });
    expect(rankOf(59).level).toBe(1);
    expect(rankOf(60).level).toBe(2);
    expect(rankOf(99999).next).toBeNull();
  });
  it("badges and longest streak come from stored progress", () => {
    const d = { xp: 5, lessons: 1, perfect: 2 };
    const days = { "2026-02-27": d, "2026-02-28": d, "2026-03-01": d, "2026-03-05": d };
    expect(longestStreak(days)).toBe(3);
    const earned = badges({ solved: [], basics: [], lessons: ["b2"], days }).filter((b) => b.earned).map((b) => b.name);
    expect(earned).toEqual(["골렘 격파", "무결점", "사흘의 불꽃"]);
  });
});

/** What a perfect player would enter. */
const solve = (q: Question) =>
  q.kind === "choice" || q.kind === "bug"
    ? { choice: q.answer, slots: [] }
    : { choice: null, slots: (q.kind === "order" ? q.lines : q.kind === "fill" ? q.answer : q.pairs).map((_: unknown, i: number) => i) };

describe("quizzes", () => {
  for (const id of QUIZ_IDS) {
    it(`${id} builds valid questions`, () => {
      const steps = buildQuiz(id)!;
      const qs = steps.filter((s) => s.kind !== "info");
      expect(qs.length).toBeGreaterThanOrEqual(4);
      for (const q of qs) {
        if (q.kind === "choice") {
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThan(q.choices.length);
          expect(new Set(q.choices).size, q.prompt).toBe(q.choices.length);
          expect(q.why.length).toBeGreaterThan(0);
          if (q.code && /input\(|stdin/.test(q.code)) expect(q.input, `${id}: code reads input but none is given: ${q.prompt}`).toBeTruthy();
        } else if (q.kind === "order") {
          expect(q.lines.length).toBeGreaterThanOrEqual(2);
          expect(q.lines.length).toBeLessThanOrEqual(7);
          expect(orderAccepts(q.lines, q.lines.map((_, i) => i))).toBe(true);
          expect(orderAccepts(q.lines, q.lines.map((_, i) => i).reverse())).toBe(false);
        } else if (q.kind === "bug") {
          expect(q.answer, q.prompt).toBeGreaterThanOrEqual(0);
          expect(q.code.split("\n")[q.answer].trim(), q.prompt).not.toBe(q.fix);
        } else if (q.kind === "fill") {
          expect(q.code.split(BLANK).length - 1, q.prompt).toBe(q.answer.length);
          expect(q.bank.length, q.prompt).toBeGreaterThan(q.answer.length);
        } else {
          for (const side of [0, 1]) expect(new Set(q.pairs.map((x) => x[side])).size, q.prompt).toBe(q.pairs.length);
        }
        expect(isAnswered(q, { choice: null, slots: [] }), q.prompt).toBe(false);
        expect(isCorrect(q, solve(q)), q.prompt).toBe(true);
        expect(findMissed(missKey(id, q)), q.prompt).toEqual(q);
      }
    });
  }
  it("wrong or half-filled answers do not pass", () => {
    const m: Question = { kind: "match", prompt: "", pairs: [["a", "1"], ["b", "2"]], why: "" };
    expect(isCorrect(m, { choice: null, slots: [1, 0] })).toBe(false);
    expect(isAnswered(m, { choice: null, slots: [0, -1] })).toBe(false);
    expect(findMissed("w1-1:gone")).toBeNull();
    expect(findMissed("nope:1")).toBeNull();
  });
  it("accepts swaps of independent lines only", () => {
    const lines = ["if ra != rb:", "    parent[ra] = rb", "    total += w", "    used += 1", "    if used == n - 1:", "        break"];
    expect(orderAccepts(lines, [0, 1, 3, 2, 4, 5])).toBe(true);
    expect(orderAccepts(lines, [0, 3, 2, 1, 4, 5])).toBe(true);
    expect(orderAccepts(lines, [0, 1, 2, 4, 3, 5])).toBe(false);
    const dep = ["for x in a:", "    ans += cnt.get(k - x, 0)", "    cnt[x] = cnt.get(x, 0) + 1"];
    expect(orderAccepts(dep, [0, 2, 1])).toBe(false);
    const io = ["print(a + b)", "print(a - b)"];
    expect(orderAccepts(io, [1, 0])).toBe(false);
  });
  it("keeps imports out of the puzzle", () => {
    expect(orderFromCode("import sys\ninput = sys.stdin.readline\nn = int(input())\nprint(n)").lines).toEqual(["n = int(input())", "print(n)"]);
  });
});
