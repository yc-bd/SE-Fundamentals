/**
 * Static, heuristic analysis of a Python solution for the "막혔어요" helper.
 * Findings are relative to the reference (optimal) solution, so patterns the
 * optimal code also uses are not reported.
 */

export interface CodeShape {
  /** Deepest nesting of loops whose size depends on the input. */
  depth: number;
  /** 1-based line of the deepest loop body. */
  depthLine: number;
  recursive: boolean;
  usesFastInput: boolean;
  printInLoop: boolean;
  /** Pattern ids found inside loops, with the first line. */
  hot: Map<string, number>;
}

export interface Finding {
  level: "warn" | "info";
  line?: number;
  title: string;
  detail: string;
}

const HOT_PATTERNS: { id: string; re: RegExp; title: string; detail: string }[] = [
  { id: "pop0", re: /\.pop\(\s*0\s*\)|\.insert\(\s*0\s*,/, title: "list.pop(0) / insert(0, …)", detail: "맨 앞을 빼거나 넣으면 나머지를 전부 한 칸씩 옮겨서 O(N)이에요. collections.deque의 popleft()/appendleft()를 쓰세요." },
  { id: "count", re: /\.count\(/, title: "반복문 안의 .count()", detail: ".count()는 매번 전체를 훑어서 O(N)이에요. 반복문 밖에서 한 번 세어 두거나 딕셔너리/리스트로 개수를 관리하세요." },
  { id: "index", re: /\.index\(/, title: "반복문 안의 .index()", detail: ".index()는 처음부터 찾아서 O(N)이에요. 위치를 딕셔너리에 기록하거나 이분 탐색을 쓰세요." },
  { id: "remove", re: /\.remove\(|\bdel\s+\w+\[/, title: "반복문 안의 remove / del", detail: "리스트 중간 삭제는 O(N)이에요. 삭제 대신 표시(visited)를 쓰거나 다른 자료구조를 고려하세요." },
  { id: "sum", re: /\bsum\(\s*\w+\s*(\[[^\]]*:[^\]]*\])?\s*\)/, title: "반복문 안의 sum(리스트)", detail: "sum()은 원소를 전부 더해서 O(N)이에요. 질문마다 쓰면 O(N × Q)가 돼요. 누적 합처럼 미리 계산해 두세요." },
  { id: "minmax", re: /\b(min|max)\(\s*\w+\s*(\[[^\]]*:[^\]]*\])?\s*\)/, title: "반복문 안의 min()/max()(리스트 전체)", detail: "리스트 전체의 min/max는 O(N)이에요. 지금까지의 최솟값·최댓값을 변수로 들고 다니세요." },
  { id: "slice", re: /\w\[[^\]\[]*:[^\]\[]*\]/, title: "반복문 안의 슬라이싱", detail: "a[l:r]은 새 리스트를 복사해서 O(길이)예요. 반복문 안에서는 인덱스로만 다루세요." },
  { id: "sort", re: /\.sort\(|\bsorted\(/, title: "반복문 안의 정렬", detail: "정렬은 O(N log N)이에요. 반복마다 정렬하지 말고 한 번만 정렬하거나 힙(heapq)을 쓰세요." },
  { id: "inlist", re: /\bif\s+.+\s+(not\s+)?in\s+\w+\s*:/, title: "반복문 안의 'x in 리스트'", detail: "리스트에서 in은 O(N)이에요. 자주 확인한다면 set이나 dict를 쓰세요. (set/dict라면 괜찮아요.)" },
];

function stripLine(line: string): string {
  return line.replace(/#.*$/, "").replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""');
}

/** Is `for … in X` a loop whose length depends on the input? */
function heavyFor(head: string): boolean {
  const m = head.match(/\bfor\b.+?\bin\s+(.+?):?\s*$/);
  if (!m) return false;
  const it = m[1].trim();
  const range = it.match(/^range\((.*)\)$/);
  if (range) return /[A-Za-z_]/.test(range[1]);
  if (/^[\[(\{"']/.test(it)) return false; // literal
  if (/\[[^\]]*\]$/.test(it)) return false; // adj[u]: amortized over all edges
  return /^[A-Za-z_][\w.]*(\(\))?$/.test(it) || /^enumerate\(|^zip\(|^reversed\(/.test(it);
}

export function analyzeShape(code: string): CodeShape {
  const lines = code.replace(/\r/g, "").split("\n");
  const stack: { indent: number; heavy: boolean; loop: boolean; fn?: string }[] = [];
  let depth = 0;
  let depthLine = 0;
  let recursive = false;
  let printInLoop = false;
  const hot = new Map<string, number>();
  const usesFastInput = /sys\.stdin/.test(code);

  lines.forEach((raw, i) => {
    const line = stripLine(raw);
    if (!line.trim()) return;
    const indent = line.length - line.trimStart().length;
    while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
    const text = line.trim();
    const loops = stack.filter((s) => s.loop).length;
    const heavyHere = stack.filter((s) => s.heavy).length;
    const inlineFor = /\[[^\]]*\bfor\b|\(\s*\w[^()]*\bfor\b/.test(text) && !/^for\b/.test(text);
    const inlineHeavy = inlineFor && /\bin\s+(?!range\(\s*\d+\s*\)|\(|\[|")[\w.]+/.test(text) ? 1 : 0;
    const lineDepth = heavyHere + inlineHeavy;
    if (lineDepth > depth) {
      depth = lineDepth;
      depthLine = i + 1;
    }

    const fn = [...stack].reverse().find((s) => s.fn)?.fn;
    if (fn && new RegExp(`\\b${fn}\\(`).test(text) && !text.startsWith("def ")) recursive = true;

    if (loops > 0) {
      if (/^print\(/.test(text)) printInLoop = true;
      for (const p of HOT_PATTERNS) if (!hot.has(p.id) && p.re.test(text)) hot.set(p.id, i + 1);
    }

    if (/^for\b/.test(text)) {
      const heavy = heavyFor(text);
      stack.push({ indent, heavy, loop: true });
      if (heavyHere + (heavy ? 1 : 0) > depth) {
        depth = heavyHere + (heavy ? 1 : 0);
        depthLine = i + 1;
      }
    } else if (/^while\b/.test(text)) stack.push({ indent, heavy: false, loop: true });
    else if (/^def\s+(\w+)/.test(text)) stack.push({ indent, heavy: false, loop: false, fn: text.match(/^def\s+(\w+)/)![1] });
    else if (/:\s*$/.test(text)) stack.push({ indent, heavy: false, loop: false });
  });

  return { depth, depthLine, recursive, usesFastInput, printInLoop, hot };
}

const pow = (scale: number, d: number) => Math.pow(scale, d);

export function formatOps(n: number): string {
  if (n >= 1e12) return `약 ${(n / 1e12).toFixed(n >= 1e13 ? 0 : 1)}조 번`;
  if (n >= 1e8) return `약 ${Math.round(n / 1e8).toLocaleString("ko-KR")}억 번`;
  if (n >= 1e4) return `약 ${Math.round(n / 1e4).toLocaleString("ko-KR")}만 번`;
  return `약 ${Math.round(n).toLocaleString("ko-KR")}번`;
}

const bigO = (d: number) => (d === 0 ? "O(1)" : d === 1 ? "O(N)" : `O(N^${d})`);

/** Compares the user's code with the optimal one and lists likely slow spots. */
export function diagnoseSpeed(code: string, reference: string, scale: number): Finding[] {
  const mine = analyzeShape(code);
  const ref = analyzeShape(reference);
  const out: Finding[] = [];
  const LIMIT = 1e7;

  if (mine.depth > ref.depth && pow(scale, mine.depth) > LIMIT) {
    out.push({
      level: "warn",
      line: mine.depthLine,
      title: `입력 크기에 비례하는 반복이 ${mine.depth}겹이에요 (${bigO(mine.depth)})`,
      detail:
        `최댓값 N ≈ ${scale.toLocaleString("ko-KR")}이면 ${formatOps(pow(scale, mine.depth))}이에요. ` +
        (ref.depth === 0
          ? "최적해는 반복 없이 바로 계산해요. 반복으로 하던 일을 연산자나 공식 한 번으로 바꿀 수 있는지 보세요."
          : `최적해는 ${ref.depth}겹(${bigO(ref.depth)})으로 충분해요. 안쪽 반복이 '매번 다시 계산하는 일'이라면 미리 계산해 두거나 자료구조로 바꿀 수 있는지 보세요.`),
    });
  }
  for (const p of HOT_PATTERNS) {
    const line = mine.hot.get(p.id);
    if (line && !ref.hot.has(p.id)) out.push({ level: "warn", line, title: p.title, detail: p.detail });
  }
  if (mine.recursive && !ref.recursive) {
    out.push({
      level: "warn",
      title: "재귀 함수를 쓰고 있어요",
      detail: "최적해는 재귀 없이 풀어요. 메모 없는 재귀는 같은 계산을 반복해 지수 시간이 될 수 있고, 깊어지면 RecursionError가 나요. 반복문(표 채우기)이나 스택으로 바꿔 보세요.",
    });
  }
  if (!mine.usesFastInput && ref.usesFastInput) {
    out.push({
      level: "info",
      title: "input()으로 읽고 있어요",
      detail: "입력이 많은 문제예요. import sys 후 input = sys.stdin.readline 한 줄만 추가해도 크게 빨라져요.",
    });
  }
  if (mine.printInLoop && !ref.printInLoop) {
    out.push({
      level: "info",
      title: "반복문 안에서 print를 부르고 있어요",
      detail: "출력이 많으면 답을 리스트에 모았다가 print('\\n'.join(map(str, out)))으로 한 번에 출력하세요.",
    });
  }
  return out;
}

export interface ErrorExplanation {
  type: string;
  line?: number;
  message: string;
  advice: string[];
}

const ERROR_ADVICE: Record<string, string[]> = {
  IndexError: [
    "리스트 범위 밖을 읽었어요. 인덱스가 0부터인지 1부터인지 헷갈리지 않았는지 보세요.",
    "1번부터 쓰려면 리스트를 n + 1 크기로 만드세요.",
    "i + 1, i − 1을 쓸 때 맨 끝·맨 앞에서 범위를 넘지 않는지 확인하세요.",
  ],
  RecursionError: [
    "재귀가 너무 깊어졌어요. 종료 조건(base case)이 항상 도달하는지 확인하세요.",
    "깊이가 수천 이상이면 반복문 + 리스트 스택으로 바꾸는 게 안전해요.",
  ],
  ValueError: [
    "값을 변환하거나 나누어 담을 수 없어요.",
    "한 줄에 숫자가 여러 개인데 int(input())을 했다면 map(int, input().split())을 쓰세요.",
    "'not enough / too many values to unpack'이면 왼쪽 변수 개수와 그 줄의 값 개수가 다른 거예요.",
  ],
  EOFError: ["입력보다 input()을 더 많이 불렀어요. 반복 횟수(N, Q, T)와 읽는 줄 수가 맞는지 확인하세요."],
  ZeroDivisionError: ["0으로 나눴어요. 이분 탐색이라면 lo를 0이 아닌 1부터 시작하세요."],
  KeyError: ["딕셔너리에 없는 키를 읽었어요. d.get(key, 0)이나 collections.defaultdict를 쓰세요."],
  TypeError: [
    "자료형이 맞지 않아요. 문자열을 int로 바꾸지 않고 계산했는지 확인하세요.",
    "'NoneType'이 보이면 반환값이 없는 함수(예: list.sort())의 결과를 쓰고 있을 수 있어요.",
  ],
  NameError: ["정의되지 않은 이름을 썼어요. 오타나 대소문자, 변수를 만들기 전에 쓴 건 아닌지 확인하세요."],
  AttributeError: ["그 자료형에 없는 메서드를 불렀어요. 예: 문자열에는 append가 없어요."],
  SyntaxError: ["문법 오류예요. 괄호·따옴표 짝, 콜론(:) 빠짐을 확인하세요."],
  IndentationError: ["들여쓰기가 맞지 않아요. 같은 블록은 같은 칸 수(스페이스 4칸)로 맞추세요."],
  MemoryError: ["메모리를 너무 많이 썼어요. 2차원 리스트 크기나 끝없이 커지는 리스트를 확인하세요."],
};

export function explainError(traceback: string): ErrorExplanation {
  const lines = traceback.trim().split("\n");
  const last = lines[lines.length - 1] ?? "";
  const m = last.match(/^(\w+(?:Error|Exception)?):?\s*(.*)$/);
  const type = m?.[1] ?? "Error";
  const lineNos = [...traceback.matchAll(/line (\d+)/g)].map((x) => Number(x[1]));
  return {
    type,
    line: lineNos.length ? lineNos[lineNos.length - 1] : undefined,
    message: m?.[2] ?? last,
    advice: ERROR_ADVICE[type] ?? ["에러 메시지의 마지막 줄과 줄 번호를 보세요. 그 줄에서 쓰는 변수의 값을 print로 찍어 보면 원인이 보여요."],
  };
}
