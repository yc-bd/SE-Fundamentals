/**
 * Turns a single line of coding-test Python into a plain Korean explanation
 * understandable from middle-school level up. Used as a fallback when a code
 * block does not have hand-written per-line notes.
 */

export function explainPythonLine(raw: string): string {
  const line = raw.trim();
  if (!line) return "";
  if (line.startsWith("#")) return line.slice(1).trim();

  // Strip inline comment to preserve any author note while still explaining the code.
  const commentIdx = findComment(line);
  const code = (commentIdx >= 0 ? line.slice(0, commentIdx) : line).trim();
  const inlineNote = commentIdx >= 0 ? line.slice(commentIdx + 1).trim() : "";

  const base = matchLine(code);
  if (inlineNote && base) return `${base} (${inlineNote})`;
  return inlineNote || base;
}

function findComment(s: string): number {
  let quote: string | null = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === "\\" && i + 1 < s.length) i++;
      else if (c === quote) quote = null;
    } else if (c === "'" || c === '"') {
      quote = c;
    } else if (c === "#") {
      return i;
    }
  }
  return -1;
}

function matchLine(c: string): string {
  // Imports & fast I/O
  if (c === "import sys") return "파이썬 기본 도구(sys)를 불러와요. 빠른 입력을 쓰기 위해 맨 위에 적어요.";
  if (c === "input = sys.stdin.readline") return "기본 input() 대신 훨씬 빠른 입력 함수(readline)를 쓰도록 바꿔 끼워요.";
  if (c.startsWith("sys.setrecursionlimit(")) return "재귀 함수가 깊이 들어갈 때 에러가 나지 않게 최대 깊이를 넉넉히 늘려요.";
  if (c === "import heapq") return "가장 작은 값을 빠르게 꺼내는 힙(heapq) 도구를 불러와요.";
  if (c.startsWith("from collections import ")) {
    const names = c.replace("from collections import ", "");
    return `코딩테스트에 자주 쓰는 자료구조(${names})를 불러와요.`;
  }
  if (c.startsWith("from bisect import ")) return "정렬된 리스트에서 위치나 개수를 빠르게 찾는 이분 탐색 도구(bisect)를 불러와요.";
  if (c.startsWith("from itertools import ")) return "조합·순열 같은 경우의 수를 자동으로 만들어 주는 도구(itertools)를 불러와요.";
  if (c.startsWith("from functools import ")) return "함수의 계산 결과를 기억해 두는 메모 도구(lru_cache)를 불러와요.";
  if (c.startsWith("@lru_cache")) return "이 함수의 계산 결과를 자동 저장해서, 같은 값으로 다시 부르면 바로 꺼내 써요.";
  if (c.startsWith("import ")) return `${c.slice(7)} 도구를 불러와요.`;

  // Control keywords
  if (c === "break") return "원하는 답을 찾았거나 조건이 끝나서 반복문을 바로 빠져나가요.";
  if (c === "continue") return "이번 차례는 건너뛰고 바로 다음 차례로 넘어가요.";
  if (c === "return") return "이 함수의 일을 여기서 끝내고 부른 곳으로 돌아가요.";
  if (c.startsWith("return ")) return `${c.slice(7)} 값을 계산 결과로 돌려줘요.`;
  if (c === "else:") return "위의 if 조건이 거짓(해당 없음)일 때 이 아래를 실행해요.";

  // Print
  if (c.startsWith("print(") && c.endsWith(")")) {
    const inner = c.slice(6, -1).trim();
    if (inner.startsWith("*")) return `${inner.slice(1)} 안의 값들을 대괄호 없이 공백으로 띄워 한 줄에 출력해요.`;
    return `${inner}의 값을 화면에 출력해요.`;
  }

  // Input reading patterns
  if (/^[a-zA-Z_]\w*\s*=\s*int\(input\(\)\)$/.test(c)) {
    const v = c.split("=")[0].trim();
    return `한 줄을 입력받아 글자를 정수(숫자)로 바꿔서 ${v}에 저장해요.`;
  }
  if (/^[a-zA-Z_]\w*(?:\s*,\s*[a-zA-Z_]\w*)+\s*=\s*map\(int,\s*input\(\)\.split\(\)\)$/.test(c)) {
    const v = c.split("=")[0].trim();
    return `한 줄에 공백으로 들어온 여러 숫자를 잘라서 정수로 바꾼 뒤 ${v}에 나눠 담아요.`;
  }
  if (/=\s*list\(map\(int,\s*input\(\)\.split\(\)\)\)$/.test(c)) {
    const v = c.split("=")[0].trim();
    return `한 줄에 공백으로 들어온 숫자들을 모두 정수로 바꿔 리스트 ${v}에 담아요.`;
  }
  if (/=\s*input\(\)\.(?:strip|rstrip)\(.*\)$/.test(c)) {
    const v = c.split("=")[0].trim();
    return `한 줄을 문자열로 입력받고, 끝에 붙은 줄바꿈(\\n)을 깔끔하게 떼어내 ${v}에 저장해요.`;
  }

  // Common data structure initialization
  if (/=\s*\{\}$/.test(c)) return `빈 딕셔너리(${c.split("=")[0].trim()})를 만들어요. {키: 값} 형태로 빠르게 찾을 수 있어요.`;
  if (/=\s*set\(\)$/.test(c)) return `빈 집합(${c.split("=")[0].trim()})을 만들어요. 중복 없이 ‘있는지’ 바로 확인할 수 있어요.`;
  if (/=\s*set\(map\(int,\s*input\(\)\.split\(\)\)\)$/.test(c)) return `입력받은 숫자들을 중복 없는 집합(set)에 담아 O(1)로 빠르게 찾을 준비를 해요.`;
  if (/=\s*\[\]$/.test(c)) return `빈 리스트(${c.split("=")[0].trim()})를 만들어요.`;
  if (/=\s*deque\(/.test(c)) return `양쪽 끝에서 빠르게 넣고 뺄 수 있는 큐(deque) ${c.split("=")[0].trim()}를 만들어요.`;
  if (/=\s*defaultdict\(int\)$/.test(c)) return `처음 보는 키도 자동으로 0부터 시작하는 딕셔너리(${c.split("=")[0].trim()})를 만들어요.`;
  if (/=\s*defaultdict\(list\)$/.test(c)) return `처음 보는 키도 자동으로 빈 리스트([])가 생기는 딕셔너리(${c.split("=")[0].trim()})를 만들어요.`;
  if (/=\s*Counter\(/.test(c)) return `각 값이 몇 번 나왔는지 자동으로 세어 주는 Counter(${c.split("=")[0].trim()})를 만들어요.`;

  // Function definition
  if (c.startsWith("def solution(") && c.endsWith(":")) return `채점기가 부르는 함수예요. 괄호 안(${c.slice(13, -2)})에 문제의 입력값이 이미 들어 있어요.`;
  if (c.startsWith("def ") && c.endsWith(":")) {
    const sig = c.slice(4, -1);
    return `${sig}라는 이름의 함수를 만들어요. 필요할 때마다 불러서 재사용해요.`;
  }

  // Loops
  if (c.startsWith("for ") && c.includes(" in enumerate(")) {
    const m = c.match(/^for\s+(.+?)\s+in\s+enumerate\((.+)\):$/);
    if (m) return `${m[2]}에서 번호와 값을 한 쌍(${m[1]})씩 차례대로 꺼내며 반복해요.`;
  }
  if (c.startsWith("for _ in range(")) {
    const inner = c.slice("for _ in range(".length, -2);
    return `변수는 쓰지 않고, 아래 코드를 ${inner}번 반복해요.`;
  }
  if (c.startsWith("for ") && c.includes(" in range(")) {
    const m = c.match(/^for\s+(.+?)\s+in\s+range\((.+)\):$/);
    if (m) return `${m[1]}를 ${m[2]} 범위 안에서 하나씩 바꾸며 반복해요.`;
  }
  if (c.startsWith("for ") && c.endsWith(":")) {
    const m = c.match(/^for\s+(.+?)\s+in\s+(.+):$/);
    if (m) return `${m[2]} 안에 들어 있는 값을 하나씩 ${m[1]}에 담아 반복해요.`;
  }
  if (c.startsWith("while ") && c.endsWith(":")) {
    const cond = c.slice(6, -1);
    if (cond === "l < r") return "왼쪽 위치(l)가 오른쪽 위치(r)보다 왼쪽에 있는 동안 계속 반복해요.";
    if (cond === "lo <= hi") return "탐색 범위의 왼쪽 끝(lo)이 오른쪽 끝(hi)을 넘지 않는 동안 계속 반씩 줄여요.";
    if (cond === "q" || cond === "queue") return "큐에 아직 확인할 칸(노드)이 남아 있는 동안 계속 꺼내서 처리해요.";
    if (cond === "stack") return "스택에 아직 남아 있는 값이 있는 동안 계속 꺼내서 처리해요.";
    return `‘${cond}’ 조건이 참인 동안 계속 반복해요.`;
  }

  // Conditionals
  if (c.startsWith("if ") && c.endsWith(":")) return `만약 ‘${c.slice(3, -1)}’ 조건이 맞으면 아래 코드를 실행해요.`;
  if (c.startsWith("elif ") && c.endsWith(":")) return `앞의 조건은 틀렸지만 ‘${c.slice(5, -1)}’ 조건이 맞으면 아래 코드를 실행해요.`;

  // Heap / deque / list / set methods
  if (c.includes("heapq.heappush(")) return "힙에 새 값을 넣어요. 넣으면서 자동으로 작은 값이 맨 앞으로 정렬돼요.";
  if (c.includes("heapq.heappop(")) return "힙에서 가장 작은 값을 꺼내요.";
  if (c.includes("heapq.heapify(")) return "기존 리스트를 힙 구조로 한 번에 바꿔요.";
  if (c.includes(".popleft()")) return "큐의 맨 앞에서 값을 하나 꺼내요. (O(1)로 빨라요)";
  if (c.includes(".append(")) return `${c.split(".append(")[0]}의 맨 뒤에 새 값을 추가해요.`;
  if (c.includes(".pop()")) return `${c.split(".pop()")[0]}의 맨 마지막 값을 꺼내 없애요.`;
  if (c.includes(".add(")) return `집합 ${c.split(".add(")[0]}에 값을 넣어요.`;
  if (c.includes(".remove(")) return `집합 ${c.split(".remove(")[0]}에서 값을 빼요.`;
  if (c.includes(".sort(")) return "리스트를 정해진 기준에 따라 오름차순으로 정렬해요.";

  // Updates
  if (c.includes(" = max(")) return `${c.split("=")[0].trim()}을(를) 지금 값과 새 후보 중 더 큰 쪽으로 갱신해요.`;
  if (c.includes(" = min(")) return `${c.split("=")[0].trim()}을(를) 지금 값과 새 후보 중 더 작은 쪽으로 갱신해요.`;
  if (/^[a-zA-Z_]\w*\s*\+=\s*1$/.test(c)) return `${c.split("+=")[0].trim()}의 값을 1 늘려요.`;
  if (/^[a-zA-Z_]\w*\s*-=\s*1$/.test(c)) return `${c.split("-=")[0].trim()}의 값을 1 줄여요.`;
  if (c.includes(" += ")) {
    const [lhs, rhs] = c.split(" += ");
    return `${lhs.trim()}에 ${rhs.trim()}을(를) 더해서 누적해요.`;
  }
  if (c.includes(" -= ")) {
    const [lhs, rhs] = c.split(" -= ");
    return `${lhs.trim()}에서 ${rhs.trim()}을(를) 빼요.`;
  }
  if (c.startsWith("nonlocal ")) return `바깥 함수에 있는 ${c.slice(9)} 변수를 이 안에서도 고칠 수 있게 해요.`;
  if (c.includes(".appendleft(")) return `${c.split(".appendleft(")[0]}의 맨 앞에 값을 넣어요.`;
  if (c.includes(".extend(")) return `${c.split(".extend(")[0]}의 뒤에 여러 값을 한꺼번에 이어 붙여요.`;
  if (c.startsWith("del ")) return `${c.slice(4)}을(를) 지워요.`;
  const op = c.match(/^(.+?) (\*|\/\/|%|\||&|\^|>>|<<)= (.+)$/);
  if (op) return `${op[1]} ${op[2]} ${op[3]}을(를) 계산해서 ${op[1]}에 다시 저장해요.`;
  const call = c.match(/^([a-z_]\w*)\((.*)\)$/);
  if (call) return `${call[1]} 함수를 불러요.${call[2] ? ` 이번에는 ${call[2]} 값을 넘겨요.` : ""}`;
  const assigned = explainAssignment(c);
  if (assigned) return assigned;
  if (c.includes(" = ")) {
    const idx = c.indexOf(" = ");
    const lhs = c.slice(0, idx).trim();
    const rhs = c.slice(idx + 3).trim();
    return `${rhs}의 결과를 ${lhs}에 저장해요.`;
  }

  return "이 줄의 명령을 실행해요.";
}

/** The assignments that fill most answers, in words that say what the value is for. */
function explainAssignment(c: string): string | null {
  const m = c.match(/^([^=<>!]+?) = (.+)$/);
  if (!m || m[2].includes(" = ")) return null;
  const [, to, v] = m;
  let g: RegExpMatchArray | null;
  if ((g = v.match(/^\[\[(.+?)\] \* (.+?) for _ in range\((.+)\)\]$/))) return `모든 칸이 ${g[1]}인 표를 만들어요. ${g[3]}줄이고, 한 줄에 ${g[2].replace(/^\((.+)\)$/, "$1")}칸이에요.`;
  if ((g = v.match(/^\[\[\] for _ in range\((.+)\)\]$/))) return `빈 리스트를 ${g[1]}개 만들어요. 번호마다 이어진 것들을 따로 담아 둘 칸이에요.`;
  if ((g = v.match(/^\[([^[\],]+)\] \* (.+)$/))) return `${g[1]}이(가) ${g[2].replace(/^\((.+)\)$/, "$1")}개 들어 있는 리스트를 만들어요.`;
  if ((g = v.match(/^\[(.+) for (.+?) in (.+?)( if .+)?\]$/)) && !g[1].includes(" for ")) return `${g[3]}에서 ${g[2]}를 하나씩 꺼내${g[4] ? `, ‘${g[4].slice(4)}’인 것만 골라` : ""} ${g[1]}을(를) 모은 리스트를 만들어요.`;
  if (/^float\(["']inf["']\)$/.test(v)) return `${to}에 무한대를 넣어요. 어떤 수보다도 커서 ‘아직 답이 없음’을 나타내기 좋아요.`;
  if ((g = v.match(/^sorted\((\w+)\)$/))) return `${g[1]}을(를) 작은 것부터 줄 세운 새 리스트를 ${to}에 담아요.`;
  if ((g = v.match(/^sorted\((.+), key=/))) return `${g[1]}을(를) 정해진 기준대로 줄 세워 ${to}에 담아요.`;
  if (v === "(lo + hi) // 2" || v === "(lo + hi + 1) // 2") return "살펴볼 범위의 한가운데 값을 골라요.";
  if (v === "mid + 1" || v === "mid - 1") return `답은 가운데보다 ${v === "mid + 1" ? "큰" : "작은"} 쪽에 있으니 나머지 반은 버려요.`;
  if ((g = v.match(/^len\((\w+)\)$/))) return `${g[1]}의 길이(개수)를 세어 ${to}에 담아요.`;
  if ((g = v.match(/^len\((\w+)\), len\(\1\[0\]\)$/))) return `${g[1]}의 세로 줄 수와 가로 칸 수를 ${to}에 담아요.`;
  if (/^(True|False)$/.test(v)) return v === "True" ? `${to}에 True(그렇다)를 적어 표시해 둬요.` : `${to}에 False(아니다)를 적어 둬요.`;
  if (/^-?\d+$|^(["']).*\1$/.test(v)) return to.includes(" = ") ? `모두 ${v}로 맞춰요.` : `${to}에 ${v}을(를) 넣어요.`;
  if (/^[\w., -]+$/.test(v) && v.includes(", ") && to.includes(", ")) {
    const a = to.split(", ");
    const b = v.split(", ");
    if (a.length === 2 && a[0] === b[1] && a[1] === b[0]) return `${a[0]}와(과) ${a[1]}의 값을 서로 바꿔요.`;
    if (a.length === b.length) return `${a.map((x, i) => `${x}에 ${b[i]}`).join(", ")}을(를) 넣어요.`;
  }
  if (/^[\w.]+(\[[^\]]+\])*$/.test(v)) return `${v}의 값을 ${to}에 담아요.`;
  return `${v}을(를) 계산해서 ${to}에 담아요.`;
}
