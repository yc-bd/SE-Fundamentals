/**
 * "한 줄씩 실행해 보기": turns the raw trace of public/py-tracer.py into
 * plain-language steps. Each step is one line that has just finished, with
 * the variables and objects right after it. Pure: the UI is TraceDialog.tsx.
 * Text in `backticks` is shown as code.
 */

/** A value: short text, or a reference to an object in the heap. */
export type TraceValue = { r: string } | { o: number };

export interface TraceObject {
  /** Python type name: list, dict, set, deque, defaultdict, Counter, tuple… */
  t: string;
  size: number;
  items?: TraceValue[];
  /** Items are cut: this index is where the hidden part sits. */
  gap?: number;
  pairs?: [TraceValue, TraceValue][];
}

export interface TraceFrame {
  name: string;
  /** Unique per call. */
  key: number;
  vars: [string, TraceValue][];
  ret?: TraceValue;
}

interface Arg {
  src: string;
  val: string | null;
  box?: boolean;
}

/** What the line did. Which fields are set depends on `op`. */
export interface TraceFact {
  op: string;
  src?: string;
  /** `src` with the values written in: "(1 + 8) // 2". */
  sub?: string | null;
  /** Names whose values went into `sub`, in reading order: ["x", "2"]. */
  used?: [string, string][];
  got?: string[];
  gotn?: number;
  // assign
  targets?: { src: string; sub: string | null; val: string | null; old: string | null; lazy?: "iter" | "func" | null }[];
  /** Several names on one left side: x, y = … */
  pack?: boolean;
  /** Names on the left that the right side also reads. */
  reads?: string[];
  alias?: string;
  kind?: string;
  copy?: { of: string; kind: "flat" | "shallow" | "deep" };
  // aug
  target?: string;
  tsub?: string | null;
  sym?: string;
  rhs?: string | null;
  box?: boolean;
  old?: string | null;
  val?: string | null;
  // method call
  fn?: string;
  recv?: string;
  rsub?: string | null;
  now?: string | null;
  args?: Arg[];
  // for / if / while
  iter?: string;
  n?: number;
  done?: boolean;
  resized?: [number, number | null];
  truth?: boolean;
  els?: boolean;
  join?: "and" | "or";
  parts?: { src: string; sub: string | null; truth?: boolean }[];
  // the rest
  text?: string;
  name?: string;
  names?: string[];
  module?: string | null;
  depth?: number;
  type?: string;
  msg?: string;
}

export interface RawStep {
  line: number;
  fact: TraceFact;
  frames: TraceFrame[];
  heap: Record<string, TraceObject>;
  /** Length of stdout so far. */
  out: number;
  /** Input lines read so far. */
  read: number;
  /** Calls left out of `frames` because the stack is deep. */
  hidden?: number;
}

export interface RawTrace {
  steps: RawStep[];
  stdout: string;
  truncated: boolean;
}

export interface TraceStep extends RawStep {
  /** What this line did, with real values. */
  text: string;
  /** Why it matters; shown the first time the idea comes up. */
  tip?: string;
  /** Which name had which value in the expression, when there are two or more to tell apart. */
  used: [string, string][];
  /** Condition parts, checked one by one. */
  checks?: { text: string; ok: boolean }[];
  /** "frameKey:name" and "objectId:index" (or "objectId" as a whole) that changed in this step. */
  changed: Set<string>;
}

const BATCHIM: Record<string, boolean> = { "0": true, "1": true, "3": true, "6": true, "7": true, "8": true, l: true, m: true, n: true, r: true };

/** Whether the word, read aloud, ends in a final consonant ("n" = 엔, "3" = 삼, "stack" = 스택). */
function closed(word: string): boolean {
  if (word === "None" || (/([aeiou]|c)[kptbg]$/.test(word) && word !== "ok")) return true;
  const last = word.at(-1) ?? "";
  const c = last.charCodeAt(0);
  if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 > 0;
  if (/[a-z]/i.test(last)) return !!BATCHIM[last.toLowerCase()] && (word.length === 1 || /[^a-z]/i.test(word.at(-2)!) || /[lmn]/i.test(last));
  return !!BATCHIM[last];
}
const code = (s: string) => `\`${s}\``;
const eul = (s: string) => code(s) + (closed(s) ? "을" : "를");
const eun = (s: string) => code(s) + (closed(s) ? "은" : "는");
const ro = (s: string) => code(s) + (closed(s) && !/[178lr]$/i.test(s) ? "으로" : "로");
const wa = (s: string) => code(s) + (closed(s) ? "과" : "와");

const KIND: Record<string, string> = { list: "리스트", dict: "딕셔너리", set: "집합", deque: "덱", defaultdict: "딕셔너리", Counter: "Counter", tuple: "튜플", frozenset: "집합" };
export const kindName = (t: string) => KIND[t] ?? t;

const MODULES: Record<string, string> = {
  collections: "덱 · Counter · defaultdict가 든 상자",
  heapq: "리스트를 힙으로 쓰는 도구",
  itertools: "순열 · 조합을 만들어 주는 도구",
  bisect: "정렬된 리스트에서 자리를 빨리 찾는 도구",
  sys: "빠른 입력과 재귀 한도를 다루는 도구",
  functools: "함수를 돕는 도구",
  math: "수학 함수",
  copy: "복사 도구",
  re: "문자열 규칙 찾기 도구",
};

const ERRORS: Record<string, (msg: string) => string> = {
  IndexError: () => "없는 번호의 칸을 읽으려고 했어요. 지금 번호와 길이를 비교해 보세요.",
  KeyError: (m) => `딕셔너리에 ${code(m)} 키가 없어요.`,
  NameError: (m) => `${code(m.match(/'(.+?)'/)?.[1] ?? "이름")}라는 이름이 아직 만들어지지 않았어요.`,
  TypeError: () => "이 자료형으로는 할 수 없는 일을 시켰어요. 변수에 든 값의 종류를 확인해 보세요.",
  ValueError: () => "종류는 맞지만 쓸 수 없는 값이 들어왔어요.",
  ZeroDivisionError: () => "0으로 나누려고 했어요.",
  AttributeError: () => "이 값에는 그런 기능(메서드)이 없어요. 값이 None은 아닌지 확인해 보세요.",
  RecursionError: () => "함수가 자기 자신을 너무 깊이 불렀어요. 멈추는 조건을 확인해 보세요.",
  EOFError: () => "읽을 입력이 더 없어요.",
  SyntaxError: () => "문법이 맞지 않아서 시작도 못 했어요.",
  IndentationError: () => "들여쓰기가 맞지 않아서 시작도 못 했어요.",
  UnboundLocalError: () => "함수 안에서 값을 넣기 전에 읽으려고 했어요. 바깥 변수라면 global이 필요해요.",
};

interface Say {
  text: string;
  /** [key, text]: a tip is only shown the first time its key appears. */
  tip?: [string, string];
  checks?: TraceStep["checks"];
}

/** How each changing method reads. `a` is its first argument's value, `now` the receiver after. */
function mutation(f: TraceFact): string | null {
  const who = f.rsub ?? f.recv ?? "";
  const a = f.args?.[0]?.val ?? f.args?.[0]?.src ?? "";
  const b = f.args?.[1]?.val ?? f.args?.[1]?.src ?? "";
  switch (f.fn) {
    case "append":
      return `${code(who)}의 맨 뒤에 ${eul(a)} 넣어요.`;
    case "appendleft":
      return `${code(who)}의 맨 앞에 ${eul(a)} 넣어요.`;
    case "extend":
      return `${code(a)}의 값들을 ${code(who)} 뒤에 하나씩 이어 붙여요.`;
    case "insert":
      return `${code(who)}의 ${code(a)}번 자리에 ${eul(b)} 끼워 넣어요. 뒤의 값들은 한 칸씩 밀려요.`;
    case "add":
      return f.old === f.now ? `${code(a)}는 이미 ${code(who)}에 있어서 그대로예요.` : `${code(who)}에 ${eul(a)} 넣어요.`;
    case "remove":
      return `${code(who)}에서 처음 나오는 ${eul(a)} 지워요. 뒤의 값들은 한 칸씩 당겨져요.`;
    case "discard":
      return `${code(who)}에 ${code(a)}가 있으면 지워요.`;
    case "sort":
      return `${code(who)} 자체를 정렬해요. 새 리스트를 만들지 않아요.`;
    case "reverse":
      return `${code(who)}의 순서를 뒤집어요.`;
    case "clear":
      return `${code(who)}를 비워요.`;
    case "update":
      return `${code(who)}에 ${code(a)}의 내용을 합쳐요.`;
    case "heappush":
      return `힙 ${code(who)}에 ${eul(a)} 넣어요. 가장 작은 값이 맨 앞에 오도록 자리를 맞춰요.`;
    case "heapify":
      return `${code(who)}를 힙으로 바꿔요. 가장 작은 값이 맨 앞에 와요.`;
    default:
      return null;
  }
}

/** Methods that take something out, and where they take it from. */
function removal(f: TraceFact): string | null {
  if (f.old === null || f.old === undefined) return null;
  if (f.fn === "popleft") return "맨 앞에서";
  if (f.fn === "heappop") return "가장 작은";
  if (f.fn !== "pop") return null;
  if (!f.args?.length) return "맨 뒤에서";
  return f.args[0].val === "0" && f.kind !== "dict" ? "맨 앞에서" : `${code(f.args[0].val ?? f.args[0].src)} 자리에서`;
}

const ALIAS_TIP: [string, string] = ["alias", "이름은 둘이지만 실물은 하나예요. 한쪽 이름으로 고치면 다른 쪽에서도 바뀌어 보여요."];

function sayAssign(f: TraceFact): Say {
  const t = f.targets ?? [];
  const one = t[0];
  if (t.length === 1) {
    const name = one.sub ?? one.src;
    if (f.alias) return { text: `${eun(name)} 새로 만든 것이 아니라 ${wa(f.alias)} 같은 ${kindName(f.kind ?? "")}${closed(kindName(f.kind ?? "")) ? "이에요" : "예요"}.`, tip: ALIAS_TIP };
    if (f.copy) {
      const { of, kind } = f.copy;
      if (kind === "deep") return { text: `${code(of)}의 안쪽 리스트까지 하나하나 복사해서 ${code(name)}에 담아요.`, tip: ["deep", "안쪽까지 새것이라 서로 영향을 주지 않아요."] };
      if (kind === "shallow")
        return { text: `${code(of)}의 바깥 리스트만 새로 만들어 ${code(name)}에 담아요.`, tip: ["shallow", "안쪽 리스트는 새로 만들지 않고 함께 써요. 🔗 표시가 붙은 줄은 두 곳에 보여도 실제로는 하나예요."] };
      return { text: `${code(of)}의 값을 베껴 새 리스트를 만들고 ${code(name)}에 담아요.`, tip: ["flat", "따로 떨어진 복사본이라 한쪽을 고쳐도 다른 쪽은 그대로예요."] };
    }
    const from = removal(f);
    if (from) return { text: `${code(f.recv ?? "")}${from === "가장 작은" ? "에서 가장 작은" : `의 ${from}`} ${eul(one.val ?? "값")} 꺼내 ${code(name)}에 담아요.`, tip: removalTip(f) };
    if (one.val === "None" && f.fn && mutation(f))
      return { text: `${mutation(f)} 그런데 돌려주는 값이 없어서 ${code(name)}에는 ${code("None")}이 들어가요.`, tip: ["none", "sort, append, reverse처럼 원래 것을 고치는 메서드는 None을 돌려줘요."] };
    const work = f.sub && f.sub !== one.val && f.sub.length <= 44 ? `${code(f.src ?? "")} → ${code(f.sub)}${one.val ? ` = ${code(one.val)}` : ""}. ` : "";
    if (one.src.endsWith("]")) {
      const change = one.old !== null && one.old !== one.val ? `${code(one.old)}에서 ${ro(one.val ?? "새 값")} 바꿔요.` : one.old === null ? `${eul(one.val ?? "새 값")} 넣어요.` : `${eul(one.val ?? "값")} 넣어요. 원래와 같은 값이에요.`;
      return { text: `${work}${code(name)}${one.old !== null && one.old !== one.val ? " 칸을 " : " 칸에 "}${change}` };
    }
    if (one.lazy === "func") return { text: `함수를 ${code(name)}에 담아요. 이제 ${code(`${name}(…)`)}처럼 불러 쓸 수 있어요.` };
    if (one.lazy === "iter") return { text: `${eul(f.src ?? "값")} ${code(name)}에 담아요. 아직 값을 만들지 않고, 달라고 할 때 하나씩 만들어 줘요.` };
    return { text: one.val === null ? `${eul(f.src ?? "값")} 계산해 ${code(name)}에 담아요.` : `${work}${code(name)}에 ${eul(one.val)} 담아요.` };
  }
  const stored = `${t.map((x) => `${code(x.sub ?? x.src)}에 ${code(x.val ?? "값")}`).join(", ")}${closed(t.at(-1)?.val ?? "") ? "을" : "를"} 담아요.`;
  if (!f.pack || !f.sub) return { text: stored };
  // first, second = x, first: which value goes where is the confusing part.
  const old = f.reads?.[0];
  return {
    text: `오른쪽을 먼저 계산해요: ${code(f.src ?? "")} → ${code(f.sub)}. 그다음 ${stored}`,
    tip: old ? ["pack", `오른쪽은 왼쪽 변수가 바뀌기 전의 값으로 계산해요. 그래서 오른쪽의 ${eun(old)} 바뀌기 전 값이에요.`] : undefined,
  };
}

/** "5 + (-3)" */
const signed = (v: string) => (v.startsWith("-") ? `(${v})` : v);

const removalTip = (f: TraceFact): [string, string] | undefined =>
  f.fn === "popleft"
    ? ["popleft", "먼저 넣은 것이 먼저 나와요(큐)."]
    : f.fn === "heappop"
      ? ["heappop", "힙은 꺼낼 때마다 남은 것 중 가장 작은 값을 맨 앞으로 올려요."]
      : f.fn === "pop" && !f.args?.length && f.kind === "list"
        ? ["pop", "가장 나중에 넣은 것이 먼저 나와요(스택)."]
        : f.fn === "pop" && f.kind === "list"
          ? ["pop0", "앞에서 빼면 뒤의 값이 모두 한 칸씩 당겨져요. 길면 느려요."]
          : undefined;

function sayBranch(f: TraceFact): Say {
  const cond = code(f.src ?? "");
  const seen = f.sub && !f.parts ? ` → ${code(f.sub)}` : "";
  const checks = f.parts?.filter((p) => p.truth !== undefined).map((p) => ({ text: p.sub && p.sub !== p.src ? `${p.src}  →  ${p.sub}` : p.src, ok: p.truth! }));
  const verdict = f.truth ? "참이에요." : "거짓이에요.";
  const then =
    f.op === "while" ? (f.truth ? "안쪽을 한 번 돌아요." : "반복을 끝내요.") : f.truth ? "안쪽으로 들어가요." : f.els ? "다음 갈래(elif · else)로 가요." : "안쪽은 건너뛰어요.";
  const short = f.parts && f.parts.length > 0 && f.parts.at(-1)!.truth !== undefined && (f.join === "and") !== f.parts.at(-1)!.truth;
  return {
    text: `${cond}${seen}: ${verdict} ${then}`,
    checks,
    tip: /^(not )?\w+$/.test(f.src ?? "") && /^(not )?(\[|\{|set\()/.test(f.sub ?? "")
      ? ["truthy", "리스트 · 덱 · 딕셔너리는 비어 있으면 거짓, 하나라도 있으면 참이에요."]
      : f.parts?.length && !/\b(and|or)\b/.test(f.src ?? "")
        ? ["chain", "비교를 이어 쓰면 두 개씩 끊어서 확인해요. `a > b > c`는 `a > b and b > c`와 같은 뜻이에요."]
        : short ? [`short-${f.join}`, f.join === "and" ? "and는 하나라도 거짓이면 뒤를 보지 않고 바로 거짓이에요." : "or는 하나라도 참이면 뒤를 보지 않고 바로 참이에요."] : undefined,
  };
}

function sayStep(f: TraceFact): Say {
  switch (f.op) {
    case "start":
      return { text: "아직 아무 줄도 실행하지 않았어요. ‘다음’을 누르면 한 줄씩 실행해요." };
    case "assign":
      return sayAssign(f);
    case "aug": {
      const name = f.tsub ?? f.target ?? "";
      if (f.box) return { text: `${code(name)}에 ${eul(f.rhs ?? f.src ?? "")} 이어 붙여요. 같은 것을 그 자리에서 고쳐요.` };
      const bool: [string, string] | undefined = f.rhs === "True" || f.rhs === "False" ? ["bool-int", "더할 때 True는 1, False는 0으로 계산해요. 조건에 맞는 개수를 셀 때 써요."] : undefined;
      if (f.old === null || f.old === undefined) return { text: `${code(name)}에 ${eul(f.rhs ?? f.src ?? "")} 더해요(${f.sym}). 이제 ${code(f.val ?? "값")}예요.`, tip: ["default", "defaultdict나 Counter는 없던 키를 기본값(0)에서 시작해 줘요."] };
      // The value taken in (e.g. from q.pop()) is not always known.
      const sum = f.rhs === null || f.rhs === undefined ? null : `${f.old} ${f.sym} ${signed(f.rhs)}`;
      if (f.old === f.val && sum) return { text: `${eun(name)} ${code(sum)}이라 그대로 ${code(f.val ?? "")}예요.`, tip: bool };
      return { tip: bool, text: `${eul(name)} ${code(f.old ?? "?")}에서 ${ro(f.val ?? "?")} 바꿔요.${sum ? ` (${code(sum)})` : ""}` };
    }
    case "call": {
      const from = removal(f);
      const who = f.rsub ?? f.recv ?? "";
      if (from) return { text: `${code(who)}${from === "가장 작은" ? "에서 가장 작은" : `의 ${from}`} 값을 하나 꺼내 버려요.${f.now ? ` 남은 것은 ${code(f.now)}예요.` : ""}`, tip: removalTip(f) };
      const text = mutation(f);
      if (!text) return { text: `${eul(f.src ?? "")} 실행해요.` };
      const arg = f.args?.[0];
      const copied = f.fn === "append" && arg?.src.endsWith("[:]");
      const boxed = f.fn === "append" && arg?.val?.startsWith("[") && /^\w+$/.test(arg.src);
      return {
        text,
        tip: copied
          ? ["snapshot", "[:]로 지금 모습을 베껴 넣어서, 나중에 원본이 바뀌어도 이것은 그대로예요."]
          : boxed
            ? ["stored-alias", "복사본이 아니라 그 리스트 자체를 넣었어요. 나중에 원본이 바뀌면 넣어 둔 것도 함께 바뀌어요."]
            : f.fn === "sort" && f.args?.length === 0 && f.old?.includes("'")
              ? ["str-sort", "문자열은 앞 글자부터 비교해요. 숫자 크기 순이 아니에요."]
              : undefined,
      };
    }
    case "for": {
      const shrunk: [string, string] | undefined = f.resized
        ? ["resized", `도는 중에 ${code(f.iter ?? "")}의 길이가 바뀌었어요(${f.resized[0]} → ${f.resized[1]}). for는 몇 번째 칸인지만 세기 때문에 값을 건너뛸 수 있어요.`]
        : undefined;
      if (f.done) return { text: f.n ? `${code(f.iter ?? "")}에서 더 꺼낼 값이 없어요. 반복을 끝내요.` : `${code(f.iter ?? "")}에 꺼낼 값이 하나도 없어요. 안쪽을 한 번도 돌지 않아요.`, tip: shrunk };
      return { text: `${f.n}번째 반복: ${code(f.iter ?? "")}에서 ${eul(f.val ?? "다음 값")} 꺼내 ${code(f.target ?? "")}에 담아요.`, tip: shrunk };
    }
    case "if":
    case "while":
      return sayBranch(f);
    case "enter": {
      const args = (f.args ?? []).map((a) => `${a.src}=${a.val}`).join(", ");
      const deep = (f.depth ?? 1) > 1;
      return {
        text: `${eul(`${f.fn}(${args})`)} 불러요. 이 호출만 쓰는 변수 칸이 새로 생겨요.${deep ? ` 지금 ${eun(f.fn ?? "")} ${f.depth}겹이에요.` : ""}`,
        tip: deep
          ? ["recursion", "같은 함수라도 부를 때마다 변수 칸이 따로 있어요. 안쪽 호출이 끝나야 바깥 호출이 이어서 움직여요."]
          : f.args?.some((a) => a.box)
            ? ["arg-alias", "리스트를 넘기면 복사본이 아니라 그 리스트를 그대로 써요. 함수 안에서 고치면 바깥도 바뀌어요."]
            : undefined,
      };
    }
    case "return":
      if (!f.fn) return { text: `${eul(f.src ?? "")} 돌려줘요.` };
      return {
        text: f.src
          ? `${f.sub && f.sub !== f.val ? `${code(f.src)} → ${code(f.sub)}. ` : ""}${eul(f.val ?? "값")} 돌려주고 ${eul(f.fn)} 부른 곳으로 돌아가요.`
          : `${eul(f.fn)} 여기서 끝내고 부른 곳으로 돌아가요.`,
      };
    case "leave":
      return { text: `${code(f.fn ?? "")}의 끝까지 왔어요. 부른 곳으로 돌아가요.`, tip: ["leave", "return이 없으면 None을 돌려줘요. 이 호출의 변수 칸은 사라져요."] };
    case "ucall":
      return { text: `${code(f.src ?? "")} 호출이 끝나서 이 줄로 돌아왔어요. 다음 줄로 이어 가요.` };
    case "print":
      return { text: f.text?.trim() ? `화면에 ${eul(f.text.replace(/\n$/, ""))} 출력해요.` : "화면에 빈 줄을 출력해요." };
    case "def":
      return { text: `함수 ${eul(f.name ?? "")} 기억해 둬요. 안쪽은 아직 실행하지 않아요.` };
    case "import": {
      const mod = f.module ?? f.names?.[0] ?? "";
      const what = f.module ? (f.names ?? []).join(", ") : mod;
      return { text: `${eul(what)} 쓸 수 있게 가져와요.${MODULES[mod] ? ` (${mod}: ${MODULES[mod]})` : ""}` };
    }
    case "global":
      return { text: `이 함수 안의 ${eun((f.names ?? []).join(", "))} 바깥에 있는 변수를 그대로 쓴다고 알려요.` };
    case "break":
      return { text: "반복을 여기서 바로 끝내고 밖으로 나가요." };
    case "continue":
      return { text: "이번 차례의 나머지는 건너뛰고 다음 반복으로 가요." };
    case "pass":
      return { text: "아무 일도 하지 않아요." };
    case "error":
      return { text: `${code(f.type ?? "Error")}가 나서 멈췄어요. ${ERRORS[f.type ?? ""]?.(f.msg ?? "") ?? ""}`.trim(), tip: f.msg ? [`error-${f.msg}`, `파이썬의 말: ${f.msg}`] : undefined };
    default:
      return { text: f.src ? `${eul(f.src)} 실행해요.` : "이 줄을 실행해요." };
  }
}

const same = (a: TraceValue | undefined, b: TraceValue) => a !== undefined && ("o" in a ? "o" in b && a.o === b.o : "r" in b && a.r === b.r);

/** Indexes of items that are new. Items that only moved over (after popleft, insert…) are not. */
function freshItems(old: TraceObject, now: TraceObject): number[] {
  const a = old.items ?? [];
  const b = now.items!;
  const all = b.map((_, k) => k);
  if (/set$/.test(now.t)) return all.filter((k) => !a.some((v) => same(v, b[k])));
  if (a.length === b.length || old.gap !== undefined || now.gap !== undefined) return all.filter((k) => !same(a[k], b[k]));
  const short = Math.min(a.length, b.length);
  let head = 0;
  while (head < short && same(a[head], b[head])) head++;
  let tail = 0;
  while (tail < short - head && same(a[a.length - 1 - tail], b[b.length - 1 - tail])) tail++;
  return all.slice(head, b.length - tail);
}

/** Which variables and cells differ from the step before. */
export function changes(prev: RawStep | undefined, now: RawStep): Set<string> {
  const out = new Set<string>();
  if (!prev) return out;
  const frames = new Map(prev.frames.map((f) => [f.key, new Map(f.vars)]));
  for (const f of now.frames) for (const [name, v] of f.vars) if (!same(frames.get(f.key)?.get(name), v)) out.add(`${f.key}:${name}`);
  for (const [id, obj] of Object.entries(now.heap)) {
    const old = prev.heap[id];
    if (!old) continue;
    let hit = false;
    const mark = (k: number) => {
      out.add(`${id}:${k}`);
      hit = true;
    };
    if (obj.items) freshItems(old, obj).forEach(mark);
    obj.pairs?.forEach(([key, v], k) => {
      const was = old.pairs?.find(([o]) => same(o, key));
      if (!was || !same(was[1], v)) mark(k);
    });
    if (hit || old.size !== obj.size) out.add(id);
  }
  return out;
}

/** Index in the real list of the k-th item kept in the trace. */
export const realIndex = (o: TraceObject, k: number) => (o.gap !== undefined && k >= o.gap ? o.size - (o.items?.length ?? 0) + k : k);

/** A value as Python would print it, for places too small to draw it. */
export function plain(v: TraceValue, step: RawStep, depth = 0): string {
  if ("r" in v) return v.r;
  const o = step.heap[v.o];
  if (!o || depth > 3) return "…";
  if (o.pairs) return `{${[...o.pairs.map(([k, x]) => `${plain(k, step, depth + 1)}: ${plain(x, step, depth + 1)}`), ...(o.size > o.pairs.length ? ["…"] : [])].join(", ")}}`;
  const items = (o.items ?? []).map((x) => plain(x, step, depth + 1));
  if (o.size > items.length) items.splice(o.gap ?? items.length, 0, "…");
  const [l, r] = o.t === "tuple" ? ["(", items.length === 1 ? ",)" : ")"] : /set$/.test(o.t) ? ["{", "}"] : ["[", "]"];
  return l + items.join(", ") + r;
}

/**
 * Lists and dicts that can be reached under two or more names: object id →
 * those names ("a", "g[0]"). The screen draws them in every place and marks
 * them as one. Waiting calls are left out; they mostly repeat the same names.
 */
export function shared(step: RawStep): Map<number, string[]> {
  const names = new Map<number, string[]>();
  const walk = (v: TraceValue, label: string, depth: number) => {
    if (!("o" in v)) return;
    const o = step.heap[v.o];
    if (!o) return;
    const at = names.get(v.o) ?? [];
    if (!at.includes(label)) names.set(v.o, [...at, label]);
    if (depth === 2) return;
    o.items?.forEach((x, k) => walk(x, `${label}[${realIndex(o, k)}]`, depth + 1));
    o.pairs?.forEach(([k, x]) => walk(x, `${label}[${plain(k, step)}]`, depth + 1));
  };
  const top = step.frames.at(-1);
  for (const f of step.frames.filter((x, k) => k === 0 || x === top))
    for (const [name, v] of f.vars) walk(v, f !== top && top!.vars.some(([n]) => n === name) ? `바깥 ${name}` : name, 0);
  return new Map([...names].filter(([id, at]) => at.length > 1 && !/^(tuple|frozenset)$/.test(step.heap[id].t)));
}

export interface Cursor {
  /** Position: [index] or [row, column]. For a dict, the index of the pair. */
  at: number[];
  /** Variables standing there. */
  names: string[];
}

/**
 * Where index variables stand now: `a[i]` or `g[r][c]` anywhere in the code
 * puts i, or r and c, on that cell. Keyed by "frameKey:name" of the list.
 */
export function cursors(code: string, step: RawStep): Map<string, Cursor[]> {
  const out = new Map<string, Cursor[]>();
  const top = step.frames.at(-1);
  if (!top) return out;
  const scopes = top === step.frames[0] ? [top] : [top, step.frames[0]];
  const find = (name: string) => {
    for (const f of scopes) for (const [n, v] of f.vars) if (n === name) return { key: `${f.key}:${name}`, v };
  };
  const put = (key: string, at: number[], name: string) => {
    const list = out.get(key) ?? [];
    const here = list.find((c) => c.at.join() === at.join());
    if (!here) out.set(key, [...list, { at, names: [name] }]);
    else if (!here.names.includes(name)) here.names.push(name);
  };
  /** Position of `index` in a value, or -1. */
  const locate = (v: TraceValue, index: TraceValue): number => {
    if (!("r" in index)) return "o" in v ? (step.heap[v.o]?.pairs?.findIndex(([k]) => plain(k, step) === plain(index, step)) ?? -1) : -1;
    const o = "o" in v ? step.heap[v.o] : undefined;
    if (o?.pairs) return o.pairs.findIndex(([k]) => "r" in k && k.r === index.r);
    const size = o ? (o.items && !/set$/.test(o.t) ? o.size : 0) : (letters(v)?.length ?? 0);
    if (!/^-?\d+$/.test(index.r)) return -1;
    const k = Number(index.r) < 0 ? Number(index.r) + size : Number(index.r);
    return k >= 0 && k < size ? k : -1;
  };
  for (const [, list, i, j] of code.matchAll(/\b([A-Za-z_]\w*)\[([A-Za-z_]\w*)\](?:\[([A-Za-z_]\w*)\])?/g)) {
    const box = find(list);
    const row = find(i);
    if (!box || !row) continue;
    const r = locate(box.v, row.v);
    if (r < 0) continue;
    const o = "o" in box.v ? step.heap[box.v.o] : undefined;
    const inner = o?.items?.find((_, k) => realIndex(o, k) === r);
    const col = j ? find(j) : undefined;
    const c = inner && col ? locate(inner, col.v) : -1;
    if (c >= 0) put(box.key, [r, c], `${i}, ${j}`);
    else put(box.key, [r], i);
  }
  const f = step.fact;
  if (f.op === "for" && !f.done && f.n && /^\w+$/.test(f.iter ?? "")) {
    const box = find(f.iter!);
    if (box && locate(box.v, { r: String(f.n - 1) }) >= 0 && !("o" in box.v && step.heap[box.v.o]?.pairs)) put(box.key, [f.n - 1], f.target ?? "");
  }
  return out;
}

/** Characters of a short string value, or null. */
export function letters(v: TraceValue): string[] | null {
  if (!("r" in v) || !/^(['"]).*\1$/.test(v.r) || /[\\…]/.test(v.r)) return null;
  return [...v.r.slice(1, -1)];
}

/** The trace as shown on screen: a "not started" step, then one step per executed line. */
export function buildTrace(raw: RawTrace): TraceStep[] {
  const steps: RawStep[] = raw.steps[0]?.frames.length ? [{ line: 0, fact: { op: "start" }, frames: [], heap: {}, out: 0, read: 0 }, ...raw.steps] : raw.steps;
  const told = new Set<string>();
  return steps.map((s, i) => {
    const say = sayStep(s.fact);
    const changed = changes(steps[i - 1], s);
    let tip = say.tip;
    // A change seen through more than one name is the classic aliasing surprise.
    const edits = /^(assign|aug|call)$/.test(s.fact.op) && s.fact.op !== "start";
    if (!tip && edits) {
      const twice = shared(s);
      const hit = [...changed].find((k) => !k.includes(":") && twice.has(Number(k)));
      if (hit) {
        const at = twice.get(Number(hit))!;
        tip = ["shared-edit", `${at.slice(0, 4).map(code).join(", ")}${at.length > 4 ? " 등" : ""}은 사실 같은 ${kindName(s.heap[hit].t)}예요. 한 번 고치면 모두 함께 바뀌어요.`];
      }
    }
    const fresh = tip && !told.has(tip[0]) ? tip : undefined;
    if (fresh) told.add(fresh[0]);
    const got = s.fact.got ? `입력에서 ${eul(s.fact.got.join(" / ") || "빈 줄")}${(s.fact.gotn ?? 1) > 3 ? ` 등 ${s.fact.gotn}줄을` : ""} 읽었어요. ` : "";
    const last = i === steps.length - 1 && s.fact.op !== "error" && !raw.truncated ? " 여기서 프로그램이 끝나요." : "";
    return { ...s, text: got + say.text + last, tip: fresh?.[1], used: (s.fact.used?.length ?? 0) > 1 ? s.fact.used! : [], checks: say.checks, changed };
  });
}
