/**
 * Cross-checks every reference Python solution against the TS solver on all
 * hidden tests, using the local `python`. Run with:
 *   npm run verify:algo
 * Skipped automatically when python is not installed.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES } from "../src/games/algo/guides";
import { PROBLEMS } from "../src/games/algo/levels";
import { CHEAT_TEMPLATES, SYNTAX_LESSONS } from "../src/games/algo/syntax";
import { SHEET_TOPICS } from "../src/games/algo/sheet";
import { SYNTAX_QUIZ } from "../src/games/algo/syntaxQuiz";
import { readFileSync } from "node:fs";
import { CAMP_BOSSES, CAMP_STAGES } from "../src/games/algo/camp";
import { filledCode, fixedCode } from "../src/games/algo/quiz";
import { ALL_LESSONS, ALL_PRACTICES, CONCEPT_LESSONS } from "../src/games/algo/chapters";
import { MOCK_PROBLEMS } from "../src/games/algo/mockProblems";
import { DRILL_PROBLEMS } from "../src/games/algo/drillProblems";
import { TRAIN_PROBLEMS, WEAPONS } from "../src/games/algo/data/curriculum";
import { rng, sameOutput } from "../src/games/algo/util";

const hasPython = spawnSync("python", ["--version"]).status === 0;
const dir = mkdtempSync(join(tmpdir(), "algo-"));

describe.skipIf(!hasPython)("python reference solutions", () => {
  for (const p of PROBLEMS) {
    it(`${p.id} ${p.title}`, { timeout: 120_000 }, () => {
      const file = join(dir, `${p.id}.py`);
      writeFileSync(file, p.solution.code);
      const r = rng(99);
      const small = Array.from({ length: 15 }, () => GUIDES[p.id].small(r));
      const inputs = [...p.examples.map((e) => e.input), ...p.tests(), ...small];
      let slowest = 0;
      inputs.forEach((input, i) => {
        const t0 = performance.now();
        const res = spawnSync("python", ["-I", "-X", "utf8", file], { input, encoding: "utf8", maxBuffer: 64 << 20 });
        const ms = performance.now() - t0;
        slowest = Math.max(slowest, ms);
        expect(res.stderr, `${p.id} test ${i} stderr`).toBe("");
        expect(sameOutput(res.stdout, p.solve(input)), `${p.id} test ${i} output`).toBe(true);
      });
      // Pyodide is ~3-5x slower than native CPython; keep a wide margin.
      expect(slowest, `${p.id} slowest native run`).toBeLessThan(p.timeLimitMs / 4);
    });
  }
});

function runPy(name: string, code: string, input = "") {
  const file = join(dir, `${name}.py`);
  writeFileSync(file, code);
  return spawnSync("python", ["-I", "-X", "utf8", file], { input, encoding: "utf8" });
}

describe.skipIf(!hasPython)("older syntax lessons", () => {
  for (const l of SYNTAX_LESSONS) {
    it(`${l.id} ${l.title}`, () => {
      l.examples.forEach((ex, i) => {
        const res = runPy(`${l.id}-ex${i}`, ex.code, ex.input);
        expect(res.stderr, `${l.id} example ${i} stderr`).toBe("");
        expect(res.stdout.replace(/\r\n/g, "\n"), `${l.id} example ${i} "${ex.title}"`).toBe(ex.output);
      });
      const ans = runPy(`${l.id}-drill`, l.drill.answer, l.drill.input);
      expect(ans.stderr).toBe("");
      expect(sameOutput(ans.stdout, l.drill.expected), `${l.id} drill answer`).toBe(true);
      const starter = runPy(`${l.id}-starter`, l.drill.starter, l.drill.input);
      expect(sameOutput(starter.stdout, l.drill.expected), `${l.id} starter must not already pass`).toBe(false);
    });
  }
  it("syntax quiz outputs", () => {
    for (const [id, qs] of Object.entries(SYNTAX_QUIZ)) {
      qs.forEach((q, i) => {
        if (!q.verify) return;
        const res = runPy(`quiz-${id}-${i}`, q.code ?? "", q.input);
        expect(res.stderr, `${id} quiz ${i}`).toBe("");
        expect(res.stdout.trim(), `${id} quiz ${i}: ${q.prompt}`).toBe(q.choices[q.answer]);
      });
    }
  });
  it("python cheatsheet examples", { timeout: 60_000 }, () => {
    for (const c of SHEET_TOPICS) {
      c.codes.forEach((e, i) => {
        const res = runPy(`sheet-${c.id}-${i}`, e.code);
        expect(res.stderr, `${c.id} ${e.title}`).toBe("");
        expect(res.stdout.replace(/\r\n/g, "\n"), `${c.id} ${e.title}`).toBe(e.output);
      });
    }
  });
  it("cheatsheet templates", () => {
    CHEAT_TEMPLATES.forEach((t, i) => {
      const res = runPy(`tpl${i}`, t.code, t.input);
      expect(res.stderr, t.title).toBe("");
      expect(res.stdout.replace(/\r\n/g, "\n"), t.title).toBe(t.output);
    });
  });
});

/** Every way to put `n` of the tiles into the blanks. */
function fillings(tiles: readonly string[], n: number): string[][] {
  if (n === 0) return [[]];
  return tiles.flatMap((t, i) => fillings(tiles.filter((_, j) => j !== i), n - 1).map((rest) => [t, ...rest]));
}

describe.skipIf(!hasPython)("level 0 lessons and level 1 camp", () => {
  // Every card and question of level 0; bug and fill questions of the later lessons.
  const dsa = ALL_LESSONS.filter((l) => l.level === 0);
  const concepts = CONCEPT_LESSONS.map((l) => ({ id: l.id, steps: l.steps.filter((s) => s.kind === "bug" || s.kind === "fill") })).filter((l) => l.steps.length);
  for (const l of [...dsa, ...CAMP_STAGES, ...CAMP_BOSSES, ...concepts]) {
    it(`camp ${l.id}`, { timeout: 120_000 }, () => {
      const out = (name: string, code: string, input?: string) => {
        const res = runPy(`camp-${l.id}-${name}`, code, input);
        return { err: res.stderr, text: res.stdout.replace(/\r\n/g, "\n") };
      };
      l.steps.forEach((s, i) => {
        const at = `${l.id} step ${i}`;
        if (s.kind === "info" && s.code) {
          expect(out(`${i}`, s.code, s.input), at).toEqual({ err: "", text: s.output });
        } else if (s.kind === "choice" && "verify" in s) {
          const r = out(`${i}`, s.code ?? "", s.input);
          expect(r.err, at).toBe("");
          expect(r.text.trim(), at).toBe(s.choices[s.answer]);
        } else if (s.kind === "bug") {
          expect(out(`${i}`, fixedCode(s), s.input), `${at} fixed`).toEqual({ err: "", text: s.output });
          const broken = out(`${i}b`, s.code, s.input);
          expect(broken.err === "" && broken.text === s.output, `${at}: unfixed code must be ${s.slow ? "right already" : "wrong"}`).toBe(!!s.slow);
        } else if (s.kind === "fill") {
          expect(out(`${i}`, filledCode(s, s.answer)), `${at} filled`).toEqual({ err: "", text: s.output });
          for (const tiles of fillings(s.bank, s.answer.length)) {
            if (tiles.every((t, k) => t === s.answer[k])) continue;
            const r = out(`${i}x`, filledCode(s, tiles));
            expect(r.err === "" && r.text === s.output, `${at}: ${tiles.join(" | ")} also works`).toBe(false);
          }
        }
      });
    });
  }
});

describe.skipIf(!hasPython)("chapter concept lessons and practices", () => {
  for (const l of CONCEPT_LESSONS) {
    it(`lesson ${l.id} ${l.title}`, () => {
      l.steps.forEach((s, i) => {
        if (s.kind === "info" && s.code && s.output !== undefined) {
          const card = runPy(`lesson-${l.id}-card${i}`, s.code, s.input);
          expect({ err: card.stderr, text: card.stdout.replace(/\r\n/g, "\n") }, `${l.id} card ${i}`).toEqual({ err: "", text: s.output });
        }
        if (s.kind !== "choice" || !("verify" in s) || !s.verify) return;
        const res = runPy(`lesson-${l.id}-${i}`, s.code ?? "", s.input);
        expect(res.stderr, `${l.id} step ${i}`).toBe("");
        expect(res.stdout.trim(), `${l.id} step ${i}: ${s.prompt}`).toBe(s.choices[s.answer]);
      });
    });
  }
  for (const p of [...ALL_PRACTICES, ...MOCK_PROBLEMS, ...DRILL_PROBLEMS]) {
    it(`practice ${p.id} ${p.title}`, { timeout: 120_000 }, () => {
      const { tests } = JSON.parse(readFileSync(join("public", "practice", `${p.id}.json`), "utf8")) as { tests: { input: string; output: string }[] };
      expect(tests.length).toBe(p.testCount);
      const file = join(dir, `practice-${p.id}.py`);
      writeFileSync(file, p.answer);
      tests.forEach((t, i) => {
        const res = spawnSync("python", ["-I", "-X", "utf8", file], { input: t.input, encoding: "utf8", maxBuffer: 64 << 20 });
        expect(res.stderr, `${p.id} test ${i}`).toBe("");
        expect(sameOutput(res.stdout, t.output), `${p.id} test ${i}`).toBe(true);
      });
      p.examples.forEach((e, i) => {
        const res = runPy(`practice-${p.id}-ex${i}`, p.answer, e.input);
        expect(sameOutput(res.stdout, e.output), `${p.id} example ${i}`).toBe(true);
      });
    });
  }
});

describe.skipIf(!hasPython)("roadmap", () => {
  for (const p of TRAIN_PROBLEMS) {
    it(`train ${p.id}`, { timeout: 120_000 }, () => {
      const file = join(dir, `train-${p.id}.py`);
      writeFileSync(file, p.answer);
      let slowest = 0;
      [...p.examples.map((e) => e.input), ...p.tests()].forEach((input, i) => {
        const t0 = performance.now();
        const res = spawnSync("python", ["-I", "-X", "utf8", file], { input, encoding: "utf8", maxBuffer: 64 << 20 });
        slowest = Math.max(slowest, performance.now() - t0);
        expect(res.stderr, `${p.id} test ${i}`).toBe("");
        expect(sameOutput(res.stdout, p.solve(input)), `${p.id} test ${i}`).toBe(true);
      });
      expect(slowest, "slowest native run").toBeLessThan(p.timeLimitMs / 4);
      expect(sameOutput(runPy(`train-${p.id}-starter`, p.starter, p.examples[0].input).stdout, p.examples[0].output)).toBe(false);
    });
  }
  it("weapon cards", () => {
    const codes = Object.values(WEAPONS).map((w) => ({ title: w.name, ...w }));
    codes.forEach((c, i) => {
      const res = runPy(`roadmap-${i}`, c.code);
      expect(res.stderr, c.title).toBe("");
      expect(res.stdout.replace(/\r\n/g, "\n"), c.title).toBe(c.output);
    });
  });
});
