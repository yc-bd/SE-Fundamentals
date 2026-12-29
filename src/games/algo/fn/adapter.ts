import type { FnCase, FnSpec } from "./types";
import { toPython } from "./value";

type Column = "i" | "s";
type Element =
  | { kind: "scalars"; items: { name: string; type: "int" | "word" | "line"; pass: boolean }[] }
  | { kind: "list"; name: string; count: string; word: boolean }
  | { kind: "rows"; name: string; count: string; row: "text" | "int" | "ints" | Column[] }
  | { kind: "columns"; count: string; items: { name: string; word: boolean }[] };

interface Layout {
  once: Element[];
  /** Count variable and elements of the part that repeats. */
  repeat: { count: string; elements: Element[] } | null;
}

/** `read:pass` → the name used for counting and the parameter name. */
const names = (s: string) => {
  const [read, pass = read] = s.split(":");
  return { read, pass };
};

function parseElement(text: string, alias: Map<string, string>): Element {
  const columns = /^\{([^}]+)\}<(.+)>$/.exec(text);
  if (columns) {
    return { kind: "columns", count: columns[1], items: columns[2].split(" ").map((c) => ({ name: c.replace("/s", ""), word: c.endsWith("/s") })) };
  }
  const group = /^(\w+(?::\w+)?)(?:\[([^\]]+)\]|\{([^}]+)\})(\/s|\/i|\(.+\))?$/.exec(text);
  if (group) {
    const { pass } = names(group[1]);
    if (group[2]) return { kind: "list", name: pass, count: group[2], word: group[4] === "/s" };
    const tail = group[4];
    const row = !tail ? "text" : tail === "/i" ? "int" : tail === "(*)" ? "ints" : ([...tail.slice(1, -1)] as Column[]);
    return { kind: "rows", name: pass, count: group[3].split(",")[0], row };
  }
  return {
    kind: "scalars",
    items: text.split(" ").map((t) => {
      const m = /^(-?)(\w+(?::\w+)?)(\$|\/s)?$/.exec(t);
      if (!m) throw new Error(`bad input element: ${text}`);
      const { read, pass } = names(m[2]);
      alias.set(pass, read);
      return { name: pass, type: m[3] === "$" ? "line" : m[3] ? "word" : "int", pass: !m[1] };
    }),
  };
}

export function parseLayout(input: string): Layout & { alias: Map<string, string> } {
  const alias = new Map<string, string>();
  const once: Element[] = [];
  let repeat: Layout["repeat"] = null;
  for (let text of input.split(";").map((e) => e.trim())) {
    const at = /^@(\w+)\s*(.*)$/.exec(text);
    if (at) {
      repeat = { count: at[1], elements: [] };
      text = at[2];
    }
    if (text) (repeat ? repeat.elements : once).push(parseElement(text, alias));
  }
  return { once, repeat, alias };
}

const intText = (token: string | undefined) => {
  if (token === undefined || !/^-?\d+$/.test(token)) throw new Error(`not an integer: ${token}`);
  return /^(0|-?[1-9]\d*)$/.test(token) ? token : String(BigInt(token));
};
const list = (items: string[]) => `[${items.join(", ")}]`;
const words = (line: string) => line.split(/\s+/).filter(Boolean);
const toLines = (text: string) => text.replace(/\r/g, "").replace(/\n+$/, "").split("\n");
const typed = (tokens: string[], columns: Column[]) => columns.map((c, i) => (c === "i" ? intText(tokens[i]) : JSON.stringify(tokens[i])));

/** Arguments (JSON text, in parameter order) of every call that one stdin input stands for. */
export function toCalls(spec: Pick<FnSpec, "input" | "params">, stdin: string): string[][] {
  const { once, repeat, alias } = parseLayout(spec.input);
  const lines = stdin.replace(/\r/g, "").split("\n");
  let at = 0;
  const line = () => lines[at++] ?? "";
  const vars = new Map<string, number>();

  const count = (expr: string): number => {
    const m = /^(\w+)([-*])(\w+)$/.exec(expr);
    if (m) return m[2] === "-" ? count(m[1]) - count(m[3]) : count(m[1]) * count(m[3]);
    const v = /^\d+$/.test(expr) ? Number(expr) : vars.get(expr);
    if (v === undefined) throw new Error(`unknown count: ${expr}`);
    return v;
  };

  const read = (elements: Element[], out: Map<string, string>) => {
    for (const el of elements) {
      if (el.kind === "scalars") {
        const text = line();
        const tokens = words(text);
        el.items.forEach((it, i) => {
          const value = it.type === "line" ? JSON.stringify(text) : it.type === "word" ? JSON.stringify(tokens[i] ?? "") : intText(tokens[i]);
          if (it.type === "int") vars.set(alias.get(it.name) ?? it.name, Number(value));
          if (it.pass) out.set(it.name, value);
        });
      } else if (el.kind === "list") {
        const tokens = words(line());
        if (tokens.length !== count(el.count)) throw new Error(`${el.name}: ${tokens.length} values, expected ${el.count}`);
        out.set(el.name, list(tokens.map((t) => (el.word ? JSON.stringify(t) : intText(t)))));
      } else {
        const rows = Array.from({ length: count(el.count) }, line);
        if (el.kind === "columns") {
          const table = rows.map(words);
          el.items.forEach((it, c) => out.set(it.name, list(table.map((r) => (it.word ? JSON.stringify(r[c]) : intText(r[c]))))));
        } else {
          const row = el.row;
          out.set(
            el.name,
            list(
              rows.map((r) =>
                row === "text" ? JSON.stringify(r) : row === "int" ? intText(r.trim()) : row === "ints" ? list(words(r).map(intText)) : list(typed(words(r), row)),
              ),
            ),
          );
        }
      }
    }
  };

  const shared = new Map<string, string>();
  read(once, shared);
  const calls: Map<string, string>[] = [];
  if (repeat) {
    for (let i = count(repeat.count); i > 0; i--) {
      const own = new Map(shared);
      read(repeat.elements, own);
      calls.push(own);
    }
  } else calls.push(shared);
  if (lines.slice(at).some((l) => l.trim())) throw new Error("input left over");
  return calls.map((c) =>
    spec.params.map((p) => {
      const v = c.get(p.name);
      if (v === undefined) throw new Error(`no value for ${p.name}`);
      return v;
    }),
  );
}

/** The return value (JSON text) that a stdout answer stands for. */
export function toReturn(returns: string, stdout: string): string {
  const [type, skip = "0"] = returns.split("+");
  const lines = toLines(stdout).slice(Number(skip));
  const text = lines.join("\n");
  const any = (t: string) => (/^-?\d+$/.test(t) ? intText(t) : JSON.stringify(t));
  switch (type) {
    case "int":
      return intText(text.trim());
    case "str":
      return JSON.stringify(text);
    case "bool": {
      const t = text.trim().toUpperCase();
      if (t !== "YES" && t !== "NO") throw new Error(`not a yes/no answer: ${text}`);
      return t === "YES" ? "true" : "false";
    }
    case "int[]":
      return list(words(text).map(intText));
    case "str[]":
      return list(lines.length === 1 && lines[0] === "" ? [] : lines.map((l) => JSON.stringify(l)));
    case "any[]":
      return list(words(text).map(any));
    case "int[][]":
      return list(lines.map((l) => list(words(l).map(intText))));
    case "any[][]":
      return list(text.trim() ? lines.map((l) => list(words(l).map(any))) : []);
  }
  throw new Error(`unknown return type: ${returns}`);
}

/** Every call one stdin test stands for, with its expected return value. */
export function toCases(spec: Pick<FnSpec, "input" | "params" | "returns">, test: { input: string; output: string }): FnCase[] {
  const calls = toCalls(spec, test.input);
  if (!spec.input.includes("@")) return [{ args: calls[0], expected: toReturn(spec.returns, test.output) }];
  const answers = toLines(test.output);
  if (answers.length !== calls.length) throw new Error(`${calls.length} calls but ${answers.length} answers`);
  return calls.map((args, i) => ({ args, expected: toReturn(spec.returns, answers[i]) }));
}

/** The answer called once with an example, for "한 줄씩 실행해 보기". */
export const demoOf = (spec: Pick<FnSpec, "answer">, example: FnCase): string =>
  `${spec.answer.trimEnd()}\n\n# 입출력 예 1을 넣어 불러 봐요\nprint(solution(${example.args.map(toPython).join(", ")}))\n`;

/** The code the editor starts with. */
export function starterOf(spec: Pick<FnSpec, "params" | "returns">): string {
  const type = spec.returns.split("+")[0];
  const empty = type.endsWith("[]") ? "[]" : type === "str" ? "''" : type === "bool" ? "True" : "0";
  return `def solution(${spec.params.map((p) => p.name).join(", ")}):\n    answer = ${empty}\n    return answer\n`;
}
