import { explainError } from "../diagnose";

/** What one call of `solution` gave back (public/py-runner.mjs, message "called"). */
export interface CallOutput {
  /** Return value as JSON text. */
  value: string | null;
  /** "missing": no solution function, "none": returned nothing, "type": a value the grader cannot read (its type is in `value`). */
  problem: "missing" | "none" | "type" | null;
  stdout: string;
  error: string | null;
  timeMs: number;
  timedOut: boolean;
}

export type CaseVerdict = "pass" | "wrong" | "error" | "time";

export function verdictOf(out: CallOutput, expected: string): CaseVerdict {
  if (out.timedOut) return "time";
  if (out.error) return "error";
  return !out.problem && out.value === expected ? "pass" : "wrong";
}

const parse = (json: string): unknown => {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
};
const asText = (v: unknown): unknown => (Array.isArray(v) ? v.map(asText) : String(v));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (v: unknown[]) => v.map((x) => JSON.stringify(x)).sort();

/** One friendly sentence about why a case failed, for someone new to coding tests. */
export function hintFor(out: CallOutput, expected: string): string | null {
  if (out.timedOut) return "제한 시간 안에 끝나지 않았어요. while 조건이 언젠가 거짓이 되는지, 같은 일을 여러 번 반복하지 않는지 보세요.";
  if (out.error) {
    const e = explainError(out.error);
    if (e.type === "EOFError") return "여기서는 input()을 쓰지 않아요. 입력값은 solution의 괄호 안 매개변수에 이미 들어 있어요.";
    if (e.type === "TypeError" && /solution\(\) (takes|missing)/.test(e.message)) return "solution의 매개변수 개수가 바뀌었어요. ‘초기화’를 누르면 처음 모양을 볼 수 있어요.";
    return e.advice[0] ?? null;
  }
  if (out.problem === "missing") return "solution 함수를 찾지 못했어요. 코드가 def solution(...): 안에 있어야 해요. ‘초기화’를 누르면 처음 모양으로 돌아가요.";
  if (out.problem === "none")
    return out.stdout.trim()
      ? "print로 출력만 하고 return은 하지 않았어요. 채점은 return 한 값으로 해요. print(답)을 return 답으로 바꿔 보세요."
      : "return 한 값이 없어요. 마지막에 return 답을 썼는지, return의 들여쓰기가 맞는지 보세요.";
  if (out.problem === "type") return `${out.value} 자료형은 그대로 return 할 수 없어요. list(...)로 바꿔서 return 하세요.`;
  const mine = parse(out.value ?? "");
  const want = parse(expected);
  if (mine === undefined || same(mine, want)) return out.value === expected ? null : "답은 같지만 정수가 아니라 소수예요. / 대신 //를 쓰거나 int(...)로 바꾸세요.";
  if (typeof want === "boolean" && typeof mine !== "boolean") return "True나 False를 따옴표 없이 return 해야 해요.";
  if (same(asText(mine), asText(want))) return typeof (Array.isArray(want) ? want.flat()[0] : want) === "number" ? "값은 같은데 문자열이에요. 따옴표가 없는 숫자로 return 하세요." : "값은 같은데 자료형이 달라요. 문자열인지 숫자인지 확인하세요.";
  if (Array.isArray(want)) {
    if (!Array.isArray(mine)) return "답을 리스트에 담아서 return 해야 해요.";
    if (same(sorted(mine), sorted(want))) return "들어 있는 값은 맞고 순서만 달라요. 문제에서 말한 순서로 정렬했는지 보세요.";
    if (mine.length !== want.length) return `리스트 길이가 달라요. ${want.length}개여야 하는데 ${mine.length}개예요.`;
    const at = want.findIndex((v, i) => !same(v, mine[i]));
    return `앞에서부터 비교하면 ${at}번 인덱스에서 처음 달라져요.`;
  }
  if (Array.isArray(mine)) return "리스트가 아니라 값 하나만 return 해야 해요.";
  if (typeof want === "number" && typeof mine === "number" && Math.abs(want - mine) === 1) return "딱 1 차이예요. range의 끝, 0번과 1번 중 어디서 시작하는지, <와 <=를 확인하세요.";
  return null;
}
