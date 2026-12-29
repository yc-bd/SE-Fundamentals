import { describe, expect, it } from "vitest";
import { findBankProblem } from "../bank";
import { getConceptLesson, getPractice } from "../chapters";
import { explainPythonLine } from "../lineExplain";
import { getSheetTopic, SHEET_TOPICS } from "../sheet";
import { sameOutput } from "../util";
import { getViz } from "../viz";
import { GRID_COLS, GRID_ROWS, gridSearch, pairSum, parseNumbers, uniqueWindow } from "../viz/interactive";
import { MAIN_TOPICS, OPTIONAL_TOPICS, TOPICS, TRAIN_PROBLEMS, WEAPONS, getTrainProblem, nextTrain, topicProgress } from "./curriculum";

/** Slow but obvious answers, for the small tests. */
const BRUTE: Record<string, (input: string) => string> = {
  "two-sum": (s) => pairs(s, 0),
  "two-sum-sorted": (s) => pairs(s, 1),
  "longest-consecutive": (s) => {
    const a = s.split("\n")[1].split(" ").map(Number);
    return String(Math.max(...a.map((x) => { let n = 0; while (a.includes(x + n)) n++; return n; })));
  },
  "most-water": (s) => {
    const h = s.split("\n")[1].split(" ").map(Number);
    return String(Math.max(...h.flatMap((x, i) => h.map((y, j) => Math.abs(i - j) * Math.min(x, y)))));
  },
  "best-time-stock": (s) => {
    const p = s.split("\n")[1].split(" ").map(Number);
    return String(Math.max(0, ...p.flatMap((x, i) => p.slice(i + 1).map((y) => y - x))));
  },
  "longest-unique": (s) => String(longest(s.trim(), (t) => new Set(t).size === t.length)),
  "char-replacement": (s) => {
    const [k, t] = s.split("\n");
    return String(longest(t, (u) => u.length - Math.max(...[...u].map((c) => u.split(c).length - 1)) <= Number(k)));
  },
  "valid-parentheses": (s) => {
    let t = s.trim();
    for (let old = ""; old !== t; ) [old, t] = [t, t.replace(/\(\)|\[\]|\{\}/, "")];
    return t ? "NO" : "YES";
  },
  "daily-temperatures": (s) => {
    const [, t] = table(s);
    return t.map((x, i) => Math.max(0, t.findIndex((y, j) => j > i && y > x) - i)).join(" ");
  },
  "feature-release": (s) => {
    const [, p, v] = table(s);
    const out: number[] = [];
    for (let at = 0; at < p.length; ) {
      p.forEach((_, i) => (p[i] += v[i]));
      const from = at;
      while (at < p.length && p[at] >= 100) at++;
      if (at > from) out.push(at - from);
    }
    return out.join(" ");
  },
  "koko-bananas": (s) => {
    const [[, h], p] = table(s);
    // Large piles are for the other tests: counting K up from 1 needs small ones.
    if (Math.max(...p) > 1000) return getTrainProblem("koko-bananas")!.solve(s);
    let k = 1;
    while (p.reduce((t, x) => t + Math.ceil(x / k), 0) > h) k++;
    return String(k);
  },
  "stepping-stones": (s) => {
    const [[d, n, k], a] = table(s);
    a.sort((x, y) => x - y);
    return String(Math.max(...subsets(n).filter((m) => m.length === n - k).map((m) => {
      const at = [0, ...m.map((i) => a[i]), d];
      return Math.min(...at.slice(1).map((x, i) => x - at[i]));
    })));
  },
  "more-spicy": (s) => {
    const [[, k], a] = table(s);
    for (let count = 0; ; count++) {
      a.sort((x, y) => x - y);
      if (a[0] >= k) return String(count);
      if (a.length < 2) return "-1";
      a.push(a.shift()! + 2 * a.shift()!);
    }
  },
  "kth-largest-stream": (s) => {
    const [[n, k], a] = table(s);
    return Array.from({ length: n - k + 1 }, (_, i) => a.slice(0, k + i).sort((x, y) => y - x)[k - 1]).join("\n");
  },
  "running-median": (s) => {
    const [, a] = table(s);
    return a.map((_, i) => a.slice(0, i + 1).sort((x, y) => x - y)[i >> 1]).join("\n");
  },
  "validate-bst": (s) => {
    const [, ...node] = table(s);
    const under = (v: number): number[] => (v ? [node[v - 1][0], ...under(node[v - 1][1]), ...under(node[v - 1][2])] : []);
    return node.every(([x, l, r]) => under(l).every((y) => y < x) && under(r).every((y) => y > x)) ? "YES" : "NO";
  },
  "maze-shortest": (s) => {
    const g = s.trim().split("\n").slice(1);
    let best = Infinity;
    const go = (r: number, c: number, seen: string[]) => {
      if (g[r]?.[c] !== "1" || seen.includes(`${r},${c}`) || seen.length + 1 >= best) return;
      if (r === g.length - 1 && c === g[0].length - 1) best = seen.length + 1;
      else for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) go(r + dr, c + dc, [...seen, `${r},${c}`]);
    };
    go(0, 0, []);
    return String(best === Infinity ? -1 : best);
  },
  "rotting-oranges": (s) => {
    const [, ...g] = table(s);
    const bad = (r: number, c: number) => g[r]?.[c] === 2;
    for (let t = 0; ; t++) {
      const next = g.map((row, r) => row.map((x, c) => (x === 1 && (bad(r + 1, c) || bad(r - 1, c) || bad(r, c + 1) || bad(r, c - 1)) ? 2 : x)));
      if (String(next) === String(g)) return g.flat().includes(1) ? "-1" : String(t);
      g.splice(0, g.length, ...next);
    }
  },
  "subsets": (s) => {
    const [[n], a] = table(s);
    const order = (x: number[], y: number[]) => { const i = x.findIndex((v, j) => v !== y[j]); return i < 0 ? -1 : i >= y.length ? 1 : x[i] - y[i]; };
    return subsets(n).filter((m) => m.length).map((m) => m.map((i) => a[i])).sort(order).map((m) => m.join(" ")).join("\n");
  },
  "dungeon-fatigue": (s) => {
    const [[k], ...d] = table(s);
    const go = (left: number, rest: number[][]): number => Math.max(0, ...rest.flatMap((x, i) => (left >= x[0] ? [1 + go(left - x[1], rest.filter((_, j) => j !== i))] : [])));
    return String(go(k, d));
  },
  "house-robber": (s) => {
    const [[n], a] = table(s);
    return String(Math.max(...subsets(n).filter((m) => m.every((x, i) => !i || x - m[i - 1] > 1)).map((m) => m.reduce((t, i) => t + a[i], 0))));
  },
  "coin-change": (s) => {
    const [[, t], coins] = table(s);
    if (t > 100) return getTrainProblem("coin-change")!.solve(s);
    const go = (left: number, i: number): number => (left === 0 ? 0 : i === coins.length ? Infinity : Math.min(go(left, i + 1), left >= coins[i] ? 1 + go(left - coins[i], i) : Infinity));
    const best = go(t, 0);
    return String(best === Infinity ? -1 : best);
  },
  "school-road": (s) => {
    const [[n, m], ...water] = table(s);
    if (n * m > 100) return getTrainProblem("school-road")!.solve(s);
    const go = (r: number, c: number): number => (r > n || c > m || water.some((w) => w[0] === r && w[1] === c) ? 0 : r === n && c === m ? 1 : go(r + 1, c) + go(r, c + 1));
    return String(go(1, 1));
  },
  "lcs": (s) => {
    const [a, b] = s.split("\n");
    const inside = (t: string) => { let i = 0; for (const c of b) if (c === t[i]) i++; return i === t.length; };
    return String(Math.max(...subsets(a.length).map((m) => m.map((i) => a[i]).join("")).filter(inside).map((t) => t.length)));
  },
  "max-subarray": (s) => {
    const [, a] = table(s);
    return String(Math.max(...a.flatMap((_, i) => a.slice(i).map((_, j) => a.slice(i, i + j + 1).reduce((x, y) => x + y, 0)))));
  },
  "jump-game": (s) => {
    const [, a] = table(s);
    const go = (i: number): boolean => i >= a.length - 1 || Array.from({ length: a[i] }, (_, k) => i + k + 1).some(go);
    return go(0) ? "YES" : "NO";
  },
  "rescue-boats": (s) => {
    const [[, limit], a] = table(s);
    const go = (rest: number[]): number => (rest.length ? 1 + Math.min(go(rest.slice(1)), ...rest.slice(1).flatMap((x, i) => (rest[0] + x <= limit ? [go(rest.slice(1).filter((_, j) => j !== i))] : []))) : 0);
    return String(go(a));
  },
};
/** The input as rows of numbers. */
const table = (s: string) => s.trim().split("\n").map((l) => l.split(" ").map(Number));
/** Every choice out of 0..n-1, in ascending order inside. */
const subsets = (n: number) => Array.from({ length: 1 << n }, (_, m) => Array.from({ length: n }, (_, i) => i).filter((i) => m & (1 << i)));
function pairs(s: string, base: number) {
  const [h, l] = s.split("\n");
  const t = Number(h.split(" ")[1]);
  const a = l.split(" ").map(Number);
  const found = a.flatMap((x, i) => a.flatMap((y, j) => (i < j && x + y === t ? [`${i + base} ${j + base}`] : [])));
  expect(found, `exactly one pair: ${s}`).toHaveLength(1);
  return found[0];
}
function longest(s: string, ok: (t: string) => boolean) {
  let best = 0;
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (ok(s.slice(i, j))) best = Math.max(best, j - i);
  return best;
}

describe("roadmap", () => {
  it("has 11 SW Maestro topics in order, each after its parents, with free places on the map", () => {
    expect(MAIN_TOPICS.map((t) => t.order)).toEqual(Array.from({ length: 11 }, (_, i) => i + 1));
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of MAIN_TOPICS) {
      for (const id of t.parents) {
        const parent = MAIN_TOPICS.find((x) => x.id === id)!;
        expect(parent.order, `${t.id} after ${id}`).toBeLessThan(t.order);
        expect(parent.at!.row).toBeLessThan(t.at!.row);
      }
    }
    expect(new Set(MAIN_TOPICS.map((t) => `${t.at!.row}:${t.at!.x}`)).size).toBe(11);
    expect(OPTIONAL_TOPICS.every((t) => t.order === 0 && !t.at)).toBe(true);
  });
  it("the 11 core topics are complete", () => {
    for (const t of MAIN_TOPICS) {
      expect(t.lesson, t.id).not.toBeNull();
      expect(t.problems.length, t.id).toBeGreaterThanOrEqual(2);
      for (const p of t.problems) expect(p.topic, p.id).toBe(t.id);
    }
  });
  it("links to problems, warmups and animations that exist", () => {
    for (const t of TOPICS) {
      for (const m of t.more) expect((findBankProblem(m.id) ?? getPractice(m.id))?.title, `${t.id} ${m.id}`).toBe(m.title);
      for (const w of t.warmups ?? []) expect(getConceptLesson(w.id)?.title, `${t.id} warmup ${w.id}`).toBe(w.title);
      if (t.viz?.kind === "anim") expect(getViz(t.viz.id), t.id).toBeDefined();
      expect(t.viz || t.ascii || t.visualgo || t.optional, t.id).toBeTruthy();
    }
  });
  it("per-line notes match code line counts, topics name cheatsheet topics and the fallback explains every line", () => {
    for (const w of Object.values(WEAPONS)) {
      if (w.notes) expect(w.notes.length, `weapon ${w.name}`).toBe(w.code.split("\n").length);
    }
    for (const line of SHEET_TOPICS.flatMap((t) => t.codes.flatMap((c) => c.code.split("\n")))) {
      if (line.trim()) expect(explainPythonLine(line).length, line).toBeGreaterThan(0);
    }
    for (const t of TOPICS) {
      if (t.lesson) expect(t.lesson.sheet.length, t.id).toBeGreaterThan(0);
      for (const id of t.lesson?.sheet ?? []) expect(getSheetTopic(id), `${t.id} ${id}`).toBeTruthy();
    }
  });
  it("every topic has lectures with well-formed, unique videos", () => {
    const all = TOPICS.flatMap((t) => {
      expect(t.lectures.length, t.id).toBeGreaterThanOrEqual(2);
      return t.lectures;
    });
    expect(new Set(all.map((l) => l.videoId)).size).toBe(all.length);
    for (const l of all) {
      expect(l.videoId, l.title).toMatch(/^[\w-]{11}$/);
      expect(l.length, l.title).toMatch(/^\d+:\d\d$/);
    }
  });
  it("counts progress and finds the next problem", () => {
    const p = { trainSolved: ["two-sum"], basics: ["p2-1"], mockSolved: ["mock:n1-2"] };
    expect(topicProgress(TOPICS[0], p)).toEqual({ done: 3, total: 10 });
    expect(nextTrain(p)!.id).toBe("unfinished-runner");
    expect(nextTrain(p, "longest-unique")!.id).toBe("valid-parentheses");
    expect(nextTrain(p, TRAIN_PROBLEMS.at(-1)!.id)!.id).toBe("unfinished-runner");
    expect(nextTrain({ trainSolved: TRAIN_PROBLEMS.map((x) => x.id) })).toBeUndefined();
  });
});

describe("roadmap problems", () => {
  for (const p of TRAIN_PROBLEMS) {
    it(`${p.id} ${p.title}`, () => {
      expect(getTrainProblem(p.id)).toBe(p);
      expect(p.pseudocode.split("\n").length).toBeLessThanOrEqual(3);
      expect(p.links.some((l) => l.kind === "원문")).toBe(true);
      expect(p.badges.length).toBeGreaterThan(0);
      for (const e of p.examples) expect(sameOutput(p.solve(e.input), e.output), e.input).toBe(true);
      const tests = p.tests();
      expect(tests).toEqual(p.tests());
      expect(tests.length).toBeGreaterThanOrEqual(9);
      for (const input of tests) {
        const out = p.solve(input);
        expect(out.length).toBeGreaterThan(0);
        if (input.length < 100 && BRUTE[p.id]) expect(BRUTE[p.id](input), input).toBe(out);
      }
      // More than one answer among the tests, so a constant cannot pass.
      expect(new Set(tests.map(p.solve)).size).toBeGreaterThan(1);
    });
  }
});

describe("interactive animations", () => {
  it("reads numbers", () => {
    expect(parseNumbers("4, 1 3")).toEqual([1, 3, 4]);
    for (const bad of ["", "5", "1 a", "1.5 2", "1 2 3 4 5 6 7 8 9 10 11"]) expect(typeof parseNumbers(bad), bad).toBe("string");
  });
  it("pair and window say the right answer", () => {
    expect(pairSum([1, 3, 4, 6], 7).frames.at(-1)!.caption).toContain("1 + 6 = 7");
    expect(pairSum([1, 2], 9).frames.at(-1)!.caption).toContain("없어요");
    for (const [s, n] of [["abcabcbb", 3], ["pwwkew", 3], ["aaaa", 1], ["abba", 2], ["a", 1]] as const) expect(uniqueWindow(s).frames.at(-1)!.vars!.best, s).toBe(n);
  });
  it("grid: BFS finds the shortest way, both report a blocked goal", () => {
    const walls = new Set(["0,1", "1,1", "2,1", "3,1"]);
    expect(gridSearch(walls, "bfs").frames.at(-1)!.caption).toContain(`거리는 ${GRID_ROWS + GRID_COLS - 2}`);
    expect(gridSearch(walls, "dfs").frames.at(-1)!.caption).toContain("도착");
    const shut = new Set([`${GRID_ROWS - 2},${GRID_COLS - 1}`, `${GRID_ROWS - 1},${GRID_COLS - 2}`]);
    for (const m of ["bfs", "dfs"] as const) expect(gridSearch(shut, m).frames.at(-1)!.caption).toContain("닿지 못했어요");
  });
  it("frames stay inside their pictures", () => {
    for (const a of [pairSum([1, 1, 2, 9], 100), pairSum([5, 6, 7], 0), uniqueWindow("aabbaabbcc"), gridSearch(new Set(), "bfs"), gridSearch(new Set(), "dfs")]) {
      for (const f of a.frames) {
        expect(f.line!).toBeLessThan(a.code.length);
        expect(f.caption).not.toMatch(/undefined|NaN/);
        for (const v of f.views) if (v.kind === "array") for (const x of v.pointers ?? []) expect(x.at >= 0 && x.at < v.items.length, f.caption).toBe(true);
      }
    }
  });
});
