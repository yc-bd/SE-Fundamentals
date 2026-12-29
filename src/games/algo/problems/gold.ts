/**
 * Gold-level problems added inside existing levels (ids x-3, x-4) so that
 * levels 1–11 cover what SW마에스트로 2차 코딩테스트 후기에 나온 유형
 * (구현·시뮬레이션, 2차원 누적 합, 단조 스택, 분할 정복, 힙 그리디,
 * 다중 시작 BFS, 상태 BFS, LCS, 격자 DP, 플로이드–워셜).
 * Each one is modelled on a well-known 백준 problem (see `practice.ts`).
 */
import type { Problem } from "../types";
import { reader, rng } from "../util";

const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

// ---------------------------------------------------------------- 2-3
const robot: Problem = {
  id: "2-3",
  level: 2,
  title: "로봇 명령 시뮬레이션",
  tags: ["구현", "시뮬레이션"],
  concept: {
    title: "구현 · 시뮬레이션",
    body: [
      "코딩테스트 앞 번호 문제의 대부분은 '규칙을 그대로 코드로 옮기기'예요. 어려운 알고리즘은 없지만 방향·경계·순서 실수가 많아요.",
      "방향을 0 위, 1 오른쪽, 2 아래, 3 왼쪽처럼 번호로 두고 dr = [-1, 0, 1, 0], dc = [0, 1, 0, -1] 표를 만들면 회전은 (d + 1) % 4, 이동은 r + dr[d]로 끝나요.",
      "움직이기 전에 '갈 수 있는 칸인지'(격자 안, 벽 아님)를 먼저 확인하고, 안 되면 제자리에 있는 규칙을 그대로 지켜요.",
    ],
    code: `dr = [-1, 0, 1, 0]\ndc = [0, 1, 0, -1]\nd = (d + 1) % 4          # 오른쪽으로 돌기\nd = (d + 3) % 4          # 왼쪽으로 돌기\nnr, nc = r + dr[d], c + dc[d]`,
  },
  statement: [
    "N×M 격자에 로봇이 있어요. '.'은 빈칸, '#'은 벽이에요. 로봇은 (r, c) 칸에서 방향 d를 보고 있어요. 방향은 0 위, 1 오른쪽, 2 아래, 3 왼쪽이에요.",
    "명령 문자열이 주어져요. L은 왼쪽으로 90도, R은 오른쪽으로 90도 회전, F는 보는 방향으로 한 칸 앞으로, B는 보는 방향은 그대로 두고 한 칸 뒤로 이동해요.",
    "이동할 칸이 격자 밖이거나 벽이면 그 명령은 무시하고 제자리에 있어요. 모든 명령을 실행한 뒤 로봇의 위치와, 한 번이라도 머문 서로 다른 칸의 수(시작 칸 포함)를 출력하세요.",
  ],
  input: ["첫째 줄에 N, M", "둘째 줄에 r, c, d (행·열은 0부터, 시작 칸은 항상 빈칸)", "다음 N줄에 격자", "다음 줄에 명령 수 K, 마지막 줄에 명령 문자열"],
  output: ["첫째 줄에 마지막 위치 r c", "둘째 줄에 머문 칸의 수"],
  constraints: ["1 ≤ N, M ≤ 100", "1 ≤ K ≤ 100,000"],
  examples: [
    { input: "4 4\n3 1 0\n....\n.#..\n....\n#...\n9\nFFRFFLFRF\n", output: "1 3\n5\n", note: "애니메이션과 같은 격자예요." },
    { input: "2 3\n0 0 1\n...\n.#.\n5\nFFBRF\n", output: "0 1\n3\n", note: "B로 뒤로 가도 보는 방향은 그대로예요. 마지막 F는 벽이라 무시돼요." },
  ],
  hints: [
    "방향을 번호로, 이동을 (행 변화, 열 변화) 표로 바꿔 보세요. if문 네 개를 쓰지 않아도 돼요.",
    "L은 d = (d + 3) % 4, R은 d = (d + 1) % 4. B는 dr[d]·dc[d]에 −1을 곱해 움직여요. 머문 칸은 (r, c) 튜플을 set에 넣어 세요.",
    "s = 1 if ch == 'F' else -1\nnr, nc = r + dr[d] * s, c + dc[d] * s\nif 0 <= nr < n and 0 <= nc < m and g[nr][nc] == '.':\n    r, c = nr, nc; seen.add((r, c))",
  ],
  solution: {
    explain: [
      "문제의 규칙을 순서대로 옮기면 돼요. 방향 표(dr, dc)를 쓰면 네 방향을 한 줄로 처리할 수 있어요.",
      "격자 검사를 이동보다 먼저 해야 해요. 파이썬은 g[-1]이 에러가 아니라 마지막 행이라, 검사를 빼면 조용히 틀려요.",
      "명령 하나에 O(1)이고 set에 넣기도 O(1)이라 전체 O(K)예요.",
    ],
    code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
r, c, d = map(int, input().split())
g = [input().rstrip() for _ in range(n)]
k = int(input())
cmds = input().rstrip()
dr = [-1, 0, 1, 0]
dc = [0, 1, 0, -1]
seen = {(r, c)}
for ch in cmds:
    if ch == "L":
        d = (d + 3) % 4
    elif ch == "R":
        d = (d + 1) % 4
    else:
        s = 1 if ch == "F" else -1
        nr, nc = r + dr[d] * s, c + dc[d] * s
        if 0 <= nr < n and 0 <= nc < m and g[nr][nc] == ".":
            r, c = nr, nc
            seen.add((r, c))
print(r, c)
print(len(seen))`,
    complexity: "O(N × M + K)",
    pitfalls: ["왼쪽 회전을 (d − 1) % 4로 써도 파이썬에선 맞지만, 다른 언어에선 음수가 나와요. +3이 안전해요.", "B 명령 뒤에도 보는 방향은 바뀌지 않아요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, m = map(int, input().split())\nr, c, d = map(int, input().split())\ng = [input().rstrip() for _ in range(n)]\nk = int(input())\ncmds = input().rstrip()\n# 명령을 실행하고 마지막 위치와 머문 칸 수를 출력하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(23);
    const make = (n: number, m: number, k: number, wall: number) => {
      const g = Array.from({ length: n }, () => Array.from({ length: m }, () => (r.next() < wall ? "#" : ".")));
      const sr = r.int(0, n - 1);
      const sc = r.int(0, m - 1);
      g[sr][sc] = ".";
      const cmds = Array.from({ length: k }, () => r.pick(["F", "F", "F", "L", "R", "B"])).join("");
      return `${n} ${m}\n${sr} ${sc} ${r.int(0, 3)}\n${g.map((x) => x.join("")).join("\n")}\n${k}\n${cmds}\n`;
    };
    return [make(1, 1, 5, 0), make(3, 3, 20, 0.2), make(5, 8, 100, 0.3), make(30, 30, 5000, 0.2), make(100, 100, 100000, 0.15), make(100, 100, 100000, 0)];
  },
  solve: (input) => {
    const lines = input.split("\n");
    const [n, m] = lines[0].split(" ").map(Number);
    let [r, c, d] = lines[1].split(" ").map(Number);
    const g = lines.slice(2, 2 + n);
    const cmds = (lines[3 + n] ?? "").trim();
    const seen = new Set<number>([r * m + c]);
    for (const ch of cmds) {
      if (ch === "L") d = (d + 3) % 4;
      else if (ch === "R") d = (d + 1) % 4;
      else {
        const s = ch === "F" ? 1 : -1;
        const nr = r + DIRS[d][0] * s;
        const nc = c + DIRS[d][1] * s;
        if (nr >= 0 && nr < n && nc >= 0 && nc < m && g[nr][nc] === ".") {
          r = nr;
          c = nc;
          seen.add(r * m + c);
        }
      }
    }
    return `${r} ${c}\n${seen.size}\n`;
  },
};

// ---------------------------------------------------------------- 3-3
const prefix2d: Problem = {
  id: "3-3",
  level: 3,
  title: "2차원 구간 합",
  tags: ["누적 합", "포함-배제"],
  concept: {
    title: "2차원 누적 합",
    body: [
      "P[i][j]에 '(1, 1)부터 (i, j)까지 직사각형의 합'을 미리 적어 두면, 어떤 직사각형의 합도 덧셈·뺄셈 네 번으로 구해요.",
      "표 채우기: P[i][j] = a[i][j] + P[i−1][j] + P[i][j−1] − P[i−1][j−1]. 위 직사각형과 왼쪽 직사각형을 더하면 왼쪽 위가 두 번 들어가서 한 번 빼요.",
      "질문 (x1, y1) ~ (x2, y2): P[x2][y2] − P[x1−1][y2] − P[x2][y1−1] + P[x1−1][y1−1]. 0번 행·열을 0으로 깔아 두면 경계 검사가 필요 없어요.",
    ],
    code: `P = [[0] * (n + 1) for _ in range(n + 1)]\n# P[i][j] = a + 위 + 왼쪽 - 왼쪽위\nans = P[x2][y2] - P[x1-1][y2] - P[x2][y1-1] + P[x1-1][y1-1]`,
  },
  statement: [
    "N×N 표에 정수가 채워져 있어요. (x1, y1)부터 (x2, y2)까지 직사각형 안의 합을 묻는 질문 M개에 답하세요. (x는 행, y는 열, 1부터 시작)",
  ],
  input: ["첫째 줄에 N, M", "다음 N줄에 표", "다음 M줄에 x1 y1 x2 y2 (x1 ≤ x2, y1 ≤ y2)"],
  output: ["질문마다 합을 한 줄에 하나씩 출력합니다."],
  constraints: ["1 ≤ N ≤ 500", "1 ≤ M ≤ 100,000", "표의 수는 0 이상 1,000 이하"],
  examples: [
    { input: "4 3\n1 2 3 4\n2 3 4 5\n3 4 5 6\n4 5 6 7\n2 2 3 4\n3 4 3 4\n1 1 4 4\n", output: "27\n6\n64\n", note: "(2,2)~(3,4) 직사각형: 3+4+5 + 4+5+6 = 27" },
    { input: "2 4\n1 2\n3 4\n1 1 1 1\n1 2 1 2\n2 1 2 1\n2 2 2 2\n", output: "1\n2\n3\n4\n" },
  ],
  hints: [
    "질문마다 직사각형을 다 더하면 최대 25만 × 10만 번이에요. 1차원 누적 합을 2차원으로 넓힐 수 있을까요?",
    "P[i][j] = (1,1)~(i,j) 합. 직사각형 합 = 큰 것 − 위 띠 − 왼쪽 띠 + 두 번 뺀 모서리.",
    "P[i][j] = P[i-1][j] + (i행의 1~j열 합)\nans = P[x2][y2] - P[x1-1][y2] - P[x2][y1-1] + P[x1-1][y1-1]",
  ],
  solution: {
    explain: [
      "표를 한 번 채우는 데 O(N²), 질문마다 O(1)이라 전체 O(N² + M)이에요.",
      "행마다 '이번 행의 왼쪽부터 j열까지 합' s를 이어 더하면 P[i][j] = P[i−1][j] + s로 한 줄이 돼요. 식 네 개를 쓰는 것과 같은 값이에요.",
      "출력이 10만 줄이라 모았다가 '\\n'.join으로 한 번에 출력해요.",
    ],
    code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
P = [[0] * (n + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    row = list(map(int, input().split()))
    s = 0
    for j in range(1, n + 1):
        s += row[j - 1]
        P[i][j] = P[i - 1][j] + s
out = []
for _ in range(m):
    x1, y1, x2, y2 = map(int, input().split())
    out.append(P[x2][y2] - P[x1 - 1][y2] - P[x2][y1 - 1] + P[x1 - 1][y1 - 1])
print("\\n".join(map(str, out)))`,
    complexity: "O(N² + M)",
    pitfalls: ["x가 행, y가 열이에요. 반대로 쓰면 정사각형 예제는 통과하고 실제 채점에서 틀려요.", "+ P[x1−1][y1−1]을 빼먹으면 모서리가 두 번 빠져요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, m = map(int, input().split())\na = [list(map(int, input().split())) for _ in range(n)]\n# 질문마다 직사각형의 합을 출력하세요\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(33);
    const make = (n: number, m: number, maxV: number) => {
      const rows = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(0, maxV)).join(" "));
      const qs = Array.from({ length: m }, () => {
        const x1 = r.int(1, n);
        const x2 = r.int(x1, n);
        const y1 = r.int(1, n);
        const y2 = r.int(y1, n);
        return `${x1} ${y1} ${x2} ${y2}`;
      });
      return `${n} ${m}\n${rows.join("\n")}\n${qs.join("\n")}\n`;
    };
    return [make(1, 1, 5), make(3, 10, 9), make(10, 100, 1000), make(100, 1000, 1000), make(500, 100000, 1000), make(500, 100000, 0)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const m = rd.int();
    const P = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));
    for (let i = 1; i <= n; i++)
      for (let j = 1; j <= n; j++) P[i][j] = rd.int() + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
    const out: number[] = [];
    for (let q = 0; q < m; q++) {
      const x1 = rd.int();
      const y1 = rd.int();
      const x2 = rd.int();
      const y2 = rd.int();
      out.push(P[x2][y2] - P[x1 - 1][y2] - P[x2][y1 - 1] + P[x1 - 1][y1 - 1]);
    }
    return out.join("\n") + "\n";
  },
};

// ---------------------------------------------------------------- 5-3
const nextGreater: Problem = {
  id: "5-3",
  level: 5,
  title: "오른쪽의 첫 번째 큰 수",
  tags: ["스택", "단조 스택"],
  concept: {
    title: "단조 스택",
    body: [
      "각 원소마다 '오른쪽에서 처음 나오는 더 큰 수'를 찾으려면, 모두 오른쪽을 훑는 O(N²) 대신 '아직 답을 못 찾은 위치'를 스택에 쌓아 둬요.",
      "새 수 x가 오면, 스택 맨 위의 수가 x보다 작은 동안 꺼내면서 그 답을 x로 적어요. 그런 다음 x의 위치를 스택에 넣어요. 그래서 스택은 항상 위로 갈수록 작아져요(단조).",
      "모든 위치가 스택에 한 번 들어가고 한 번 나오니 전체 O(N)이에요. 주식 가격, 탑, 히스토그램 문제가 모두 이 패턴이에요.",
    ],
    code: `stack = []            # 답을 기다리는 위치들\nfor i, x in enumerate(a):\n    while stack and a[stack[-1]] < x:\n        ans[stack.pop()] = x\n    stack.append(i)`,
  },
  statement: [
    "길이 N인 수열 A가 있어요. 각 원소 A[i]의 오큰수는 오른쪽에 있으면서 A[i]보다 큰 수 중 가장 왼쪽에 있는 수예요. 없으면 −1이에요.",
    "모든 원소의 오큰수를 공백으로 구분해 출력하세요.",
  ],
  input: ["첫째 줄에 N", "둘째 줄에 A의 원소 N개"],
  output: ["오큰수 N개를 공백으로 구분해 출력합니다."],
  constraints: ["1 ≤ N ≤ 500,000", "1 ≤ A[i] ≤ 1,000,000"],
  examples: [
    { input: "4\n3 5 2 7\n", output: "5 7 7 -1\n" },
    { input: "4\n9 5 4 8\n", output: "-1 8 8 -1\n", note: "같은 값은 '큰 수'가 아니에요." },
  ],
  hints: [
    "i마다 오른쪽을 끝까지 보면 O(N²)이에요. 큰 수가 하나 나오면 앞에서 기다리던 작은 수들의 답이 한꺼번에 정해지지 않나요?",
    "답을 못 찾은 위치를 스택에 쌓아 두고, 새 수가 스택 맨 위보다 크면 꺼내면서 답을 적어요.",
    "while stack and a[stack[-1]] < x:\n    ans[stack.pop()] = x\nstack.append(i)",
  ],
  solution: {
    explain: [
      "스택에는 아직 더 큰 수를 못 만난 위치가 남아요. 새 수 x가 오면 x보다 작은 것들은 이제 답이 x로 정해지니 꺼내요.",
      "위치를 넣는 이유는 답을 ans[위치]에 적어야 해서예요. 값만 넣으면 어느 칸의 답인지 몰라요.",
      "각 위치는 한 번 들어가고 한 번 나와서 while이 안쪽에 있어도 전체 O(N)이에요.",
    ],
    code: `import sys
input = sys.stdin.readline

n = int(input())
a = list(map(int, input().split()))
ans = [-1] * n
stack = []
for i, x in enumerate(a):
    while stack and a[stack[-1]] < x:
        ans[stack.pop()] = x
    stack.append(i)
print(" ".join(map(str, ans)))`,
    complexity: "O(N)",
    pitfalls: ["비교를 <=로 쓰면 같은 값을 '큰 수'로 처리해서 틀려요.", "답 50만 개를 print로 하나씩 출력하면 느려요. join으로 한 번에."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\na = list(map(int, input().split()))\n# 각 원소의 오큰수를 출력하세요 (없으면 -1)\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(53);
    const make = (n: number, maxV: number, mode: "rand" | "inc" | "dec") => {
      const a = Array.from({ length: n }, (_, i) => (mode === "inc" ? i + 1 : mode === "dec" ? n - i : r.int(1, maxV)));
      return `${n}\n${a.join(" ")}\n`;
    };
    return [make(1, 5, "rand"), make(8, 3, "rand"), make(100, 50, "rand"), make(1000, 1000000, "rand"), make(500000, 1000000, "rand"), make(500000, 0, "dec"), make(500000, 0, "inc")];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const a = Array.from({ length: n }, () => rd.int());
    const ans = new Array<number>(n).fill(-1);
    const st: number[] = [];
    for (let i = 0; i < n; i++) {
      while (st.length && a[st[st.length - 1]] < a[i]) ans[st.pop()!] = a[i];
      st.push(i);
    }
    return ans.join(" ") + "\n";
  },
};

// ---------------------------------------------------------------- 6-3
const quadTree: Problem = {
  id: "6-3",
  level: 6,
  title: "쿼드트리 압축",
  tags: ["분할 정복", "재귀"],
  concept: {
    title: "분할 정복",
    body: [
      "큰 문제를 '똑같이 생긴 작은 문제'로 나눠 풀고 결과를 합치는 방법이에요. 재귀 함수 하나가 자기보다 작은 크기로 자기를 불러요.",
      "쿼드트리: 영역이 한 색이면 그 색 하나로 끝. 섞여 있으면 네 조각(왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래)으로 나눠 각각 같은 방법으로 처리하고 괄호로 묶어요.",
      "크기가 매번 반이 되니 깊이는 log N, 각 깊이에서 전체 칸을 한 번씩 보니 O(N² log N)이에요.",
    ],
    code: `def go(r, c, size):\n    if 영역이 한 색: 답에 그 색 붙이기; return\n    h = size // 2\n    답에 '(' 붙이기\n    go(r, c, h); go(r, c + h, h); go(r + h, c, h); go(r + h, c + h, h)\n    답에 ')' 붙이기`,
  },
  statement: [
    "N×N 흑백 이미지가 0과 1로 주어져요(N은 2의 거듭제곱). 영역 전체가 0이면 '0', 전체가 1이면 '1'로 압축해요.",
    "섞여 있으면 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래 네 조각으로 나눠 차례로 압축하고, 네 결과를 괄호 ( ) 안에 이어 써요. 전체 이미지의 압축 결과를 출력하세요.",
  ],
  input: ["첫째 줄에 N", "다음 N줄에 0과 1로 된 길이 N의 문자열"],
  output: ["압축 결과를 출력합니다."],
  constraints: ["N은 1, 2, 4, …, 64 중 하나"],
  examples: [
    { input: "8\n11110000\n11110000\n00011100\n00011100\n11110000\n11110000\n11110011\n11110011\n", output: "((110(0101))(0010)1(0001))\n" },
    { input: "2\n00\n00\n", output: "0\n", note: "전체가 한 색이면 괄호 없이 한 글자예요." },
  ],
  hints: [
    "크기 N 영역을 압축하는 함수가 있다면, 섞인 경우엔 크기 N/2 영역 네 개에 같은 함수를 부르면 되지 않을까요?",
    "go(r, c, size): 한 색이면 그 글자, 아니면 '(' + go(왼쪽 위) + go(오른쪽 위) + go(왼쪽 아래) + go(오른쪽 아래) + ')'.",
    "h = size // 2\nout.append('(')\ngo(r, c, h); go(r, c + h, h); go(r + h, c, h); go(r + h, c + h, h)\nout.append(')')",
  ],
  solution: {
    explain: [
      "재귀의 끝(기저 조건)은 '영역이 한 색'이에요. 크기 1이면 항상 한 색이니 반드시 끝나요.",
      "한 색인지 확인할 땐 행마다 문자열 조각 g[i][c:c+size]가 같은 글자 size개인지 비교하면 빨라요.",
      "결과 조각을 리스트에 모아 마지막에 join하면 문자열 이어 붙이기 비용이 안 들어요.",
    ],
    code: `import sys
input = sys.stdin.readline

n = int(input())
g = [input().rstrip() for _ in range(n)]
out = []

def go(r, c, size):
    first = g[r][c]
    if all(g[i][c:c + size] == first * size for i in range(r, r + size)):
        out.append(first)
        return
    h = size // 2
    out.append("(")
    go(r, c, h)
    go(r, c + h, h)
    go(r + h, c, h)
    go(r + h, c + h, h)
    out.append(")")

go(0, 0, n)
print("".join(out))`,
    complexity: "O(N² log N)",
    pitfalls: ["순서가 왼쪽 위 → 오른쪽 위 → 왼쪽 아래 → 오른쪽 아래예요. 행과 열을 헷갈리면 순서가 바뀌어요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\ng = [input().rstrip() for _ in range(n)]\n# 쿼드트리로 압축한 결과를 출력하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(63);
    const make = (n: number, mode: "rand" | "blocks" | "same") => {
      const g: string[] = [];
      const b = Math.max(1, n / 8);
      const blk = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => r.int(0, 1)));
      for (let i = 0; i < n; i++) {
        let row = "";
        for (let j = 0; j < n; j++) row += mode === "same" ? "1" : mode === "blocks" ? String(blk[Math.floor(i / b) % 8][Math.floor(j / b) % 8]) : String(r.int(0, 1));
        g.push(row);
      }
      return `${n}\n${g.join("\n")}\n`;
    };
    return [make(1, "rand"), make(2, "rand"), make(4, "rand"), make(16, "blocks"), make(64, "blocks"), make(64, "rand"), make(64, "same")];
  },
  solve: (input) => {
    const lines = input.split("\n");
    const n = Number(lines[0]);
    const g = lines.slice(1, 1 + n);
    const out: string[] = [];
    const go = (r: number, c: number, size: number) => {
      const first = g[r][c];
      let same = true;
      for (let i = r; i < r + size && same; i++) if (g[i].slice(c, c + size) !== first.repeat(size)) same = false;
      if (same) {
        out.push(first);
        return;
      }
      const h = size / 2;
      out.push("(");
      go(r, c, h);
      go(r, c + h, h);
      go(r + h, c, h);
      go(r + h, c + h, h);
      out.push(")");
    };
    go(0, 0, n);
    return out.join("") + "\n";
  },
};

// ---------------------------------------------------------------- 7-3
const classrooms: Problem = {
  id: "7-3",
  level: 7,
  title: "강의실 배정",
  tags: ["그리디", "우선순위 큐"],
  concept: {
    title: "우선순위 큐 + 그리디",
    body: [
      "강의를 시작 시각 순으로 보면서, 지금 쓰고 있는 강의실들 중 '가장 빨리 비는 방'만 확인해요.",
      "그 방이 이 강의 시작 전에 비면 이어서 쓰고, 아니면 다른 방은 더 늦게 비니까 새 방을 열어야 해요.",
      "가장 빨리 비는 시각을 매번 O(log N)에 꺼내려고 끝나는 시각들을 최소 힙에 넣어요. 힙에 남은 개수가 필요한 강의실 수예요.",
    ],
    code: `lec.sort()                     # 시작 시각 순\nfor s, t in lec:\n    if rooms and rooms[0] <= s:  # 가장 빨리 비는 방\n        heapq.heapreplace(rooms, t)\n    else:\n        heapq.heappush(rooms, t)\nlen(rooms)                     # 필요한 강의실 수`,
  },
  statement: [
    "강의 N개의 시작 시각 S와 끝나는 시각 T가 주어져요. 모든 강의를 겹치지 않게 진행하려면 강의실이 최소 몇 개 필요한지 출력하세요.",
    "한 강의가 끝나는 시각에 같은 강의실에서 다음 강의를 바로 시작할 수 있어요(T ≤ S면 이어서 사용 가능).",
  ],
  input: ["첫째 줄에 N", "다음 N줄에 S, T"],
  output: ["필요한 강의실 수를 출력합니다."],
  constraints: ["1 ≤ N ≤ 200,000", "0 ≤ S < T ≤ 1,000,000,000"],
  examples: [
    { input: "3\n1 3\n2 4\n3 5\n", output: "2\n", note: "(1,3) 방에서 3시에 (3,5)를 이어서 해요." },
    { input: "6\n1 3\n2 4\n3 5\n4 6\n2 7\n6 8\n", output: "3\n", note: "애니메이션과 같은 예예요." },
  ],
  hints: [
    "회의실 배정(7-1)과 달리 '모든' 강의를 넣어야 해요. 시작 순으로 보며 빈 방이 있는지 확인하면 어떨까요?",
    "확인할 방은 '가장 빨리 비는 방' 하나뿐이에요. 끝나는 시각들을 최소 힙에 두면 rooms[0]이 그 방이에요.",
    "if rooms and rooms[0] <= s:\n    heapq.heapreplace(rooms, t)\nelse:\n    heapq.heappush(rooms, t)",
  ],
  solution: {
    explain: [
      "시작 순으로 볼 때, 가장 빨리 비는 방도 안 비었다면 그 순간 모든 방이 사용 중이에요. 새 방이 꼭 필요하니 그리디가 최적이에요.",
      "heapreplace는 꺼내기와 넣기를 한 번에 해서 조금 더 빨라요.",
      "강의마다 힙 연산 O(log N), 정렬 O(N log N)이라 전체 O(N log N)이에요.",
    ],
    code: `import sys, heapq
input = sys.stdin.readline

n = int(input())
lec = sorted(tuple(map(int, input().split())) for _ in range(n))
rooms = []
for s, t in lec:
    if rooms and rooms[0] <= s:
        heapq.heapreplace(rooms, t)
    else:
        heapq.heappush(rooms, t)
print(len(rooms))`,
    complexity: "O(N log N)",
    pitfalls: ["끝나는 시각 순으로 정렬하면 틀려요(회의실 배정과 헷갈리기 쉬워요).", "rooms[0] < s로 쓰면 끝나자마자 시작하는 강의가 새 방을 써서 답이 커져요."],
  },
  starter: `import sys, heapq\ninput = sys.stdin.readline\n\nn = int(input())\nlec = [tuple(map(int, input().split())) for _ in range(n)]\n# 필요한 강의실 수를 출력하세요\n`,
  timeLimitMs: 5000,
  tests: () => {
    const r = rng(73);
    const make = (n: number, maxT: number, maxLen: number) => {
      const rows = Array.from({ length: n }, () => {
        const s = r.int(0, maxT);
        return `${s} ${s + r.int(1, maxLen)}`;
      });
      return `${n}\n${rows.join("\n")}\n`;
    };
    return [make(1, 10, 3), make(10, 10, 4), make(100, 100, 30), make(1000, 1000, 100), make(200000, 1e9 - 1e6, 1e6), make(200000, 1000, 50)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const lec: [number, number][] = [];
    for (let i = 0; i < n; i++) lec.push([rd.int(), rd.int()]);
    lec.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const h: number[] = [];
    const push = (x: number) => {
      h.push(x);
      let i = h.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (h[p] <= h[i]) break;
        [h[p], h[i]] = [h[i], h[p]];
        i = p;
      }
    };
    const replaceTop = (x: number) => {
      h[0] = x;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const rr = l + 1;
        let m = i;
        if (l < h.length && h[l] < h[m]) m = l;
        if (rr < h.length && h[rr] < h[m]) m = rr;
        if (m === i) break;
        [h[m], h[i]] = [h[i], h[m]];
        i = m;
      }
    };
    for (const [s, t] of lec) {
      if (h.length && h[0] <= s) replaceTop(t);
      else push(t);
    }
    return `${h.length}\n`;
  },
};

// ---------------------------------------------------------------- 8-3
const tomato: Problem = {
  id: "8-3",
  level: 8,
  title: "토마토 익히기",
  tags: ["BFS", "다중 시작점"],
  concept: {
    title: "여러 곳에서 동시에 BFS",
    body: [
      "시작점이 여러 개이고 동시에 퍼진다면, 시작점마다 BFS를 따로 돌리지 말고 시작점을 '전부' 큐에 넣고 BFS를 한 번만 돌려요.",
      "그러면 큐에는 0일째 칸들, 그다음 1일째 칸들, 2일째 칸들… 순서로 들어가서, 각 칸에 처음 닿은 날이 가장 빠른 날이 돼요.",
      "격자에 날짜를 바로 적으면 방문 배열이 따로 필요 없어요. 마지막에 0(안 익은 칸)이 남았는지 확인해요.",
    ],
    code: `q = deque((i, j) for i in range(n) for j in range(m) if g[i][j] == 1)\nwhile q:\n    r, c = q.popleft()\n    # 옆의 0인 칸: g = g[r][c] + 1, 큐에 넣기`,
  },
  statement: [
    "가로 M칸, 세로 N칸 창고에 토마토가 있어요. 1은 익은 토마토, 0은 안 익은 토마토, −1은 빈칸이에요.",
    "하루가 지나면 익은 토마토의 상하좌우에 있는 안 익은 토마토가 익어요. 모든 토마토가 익는 최소 날짜를 출력하세요. 처음부터 모두 익었으면 0, 끝까지 다 익지 못하면 −1이에요.",
  ],
  input: ["첫째 줄에 M(가로), N(세로)", "다음 N줄에 M개의 정수"],
  output: ["모두 익는 최소 날짜를 출력합니다."],
  constraints: ["2 ≤ M, N ≤ 500", "익은 토마토는 하나 이상 있어요."],
  examples: [
    { input: "6 4\n0 0 0 0 0 0\n0 0 0 0 0 0\n0 0 0 0 0 0\n0 0 0 0 0 1\n", output: "8\n" },
    { input: "6 4\n0 -1 0 0 0 0\n-1 0 0 0 0 0\n0 0 0 0 0 0\n0 0 0 0 0 1\n", output: "-1\n", note: "왼쪽 위 칸은 빈칸에 막혀 영영 익지 않아요." },
    { input: "5 3\n1 0 0 0 1\n0 -1 0 -1 0\n0 0 0 0 0\n", output: "4\n", note: "양쪽 끝에서 동시에 퍼져요." },
  ],
  hints: [
    "익은 토마토마다 BFS를 따로 하면 최대 25만 번 × 25만 칸이에요. 동시에 퍼지는 걸 한 번에 흉내 낼 수 있을까요?",
    "처음에 익은 토마토를 모두 큐에 넣고 BFS를 시작하세요. 익는 날은 g[nr][nc] = g[r][c] + 1로 격자에 바로 적어요.",
    "if any(0 in row for row in g):\n    print(-1)\nelse:\n    print(max(map(max, g)) - 1)",
  ],
  solution: {
    explain: [
      "시작점 여러 개를 한 큐에 넣는 건, 보이지 않는 '가상 출발점'에서 모든 익은 토마토로 0초 만에 가는 것과 같아요. 그래서 BFS의 최단 거리 성질이 그대로 성립해요.",
      "1부터 시작해 하루마다 +1을 적었으니 답은 최댓값 − 1이에요.",
      "칸마다 한 번 큐에 들어가니 O(N × M)이에요.",
    ],
    code: `import sys
from collections import deque
input = sys.stdin.readline

m, n = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
q = deque((i, j) for i in range(n) for j in range(m) if g[i][j] == 1)
while q:
    r, c = q.popleft()
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < n and 0 <= nc < m and g[nr][nc] == 0:
            g[nr][nc] = g[r][c] + 1
            q.append((nr, nc))
if any(0 in row for row in g):
    print(-1)
else:
    print(max(map(max, g)) - 1)`,
    complexity: "O(N × M)",
    pitfalls: ["입력이 '가로 M, 세로 N' 순서예요. 행 수와 열 수를 바꿔 읽기 쉬워요.", "list.pop(0)을 쓰면 25만 칸에서 시간 초과가 나요. deque를 쓰세요."],
  },
  starter: `import sys\nfrom collections import deque\ninput = sys.stdin.readline\n\nm, n = map(int, input().split())\ng = [list(map(int, input().split())) for _ in range(n)]\n# 모든 토마토가 익는 최소 날짜를 출력하세요\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(83);
    const make = (m: number, n: number, ripe: number, empty: number) => {
      const g = Array.from({ length: n }, () => Array.from({ length: m }, () => (r.next() < empty ? -1 : r.next() < ripe ? 1 : 0)));
      g[r.int(0, n - 1)][r.int(0, m - 1)] = 1;
      return `${m} ${n}\n${g.map((x) => x.join(" ")).join("\n")}\n`;
    };
    return [make(2, 2, 1, 0), make(4, 3, 0.1, 0.2), make(10, 10, 0.02, 0.3), make(50, 50, 0.01, 0.1), make(500, 500, 0, 0), make(500, 500, 0.001, 0.05), make(300, 400, 0.0005, 0.4)];
  },
  solve: (input) => {
    const rd = reader(input);
    const m = rd.int();
    const n = rd.int();
    const g = new Int32Array(n * m);
    const q = new Int32Array(n * m);
    let head = 0;
    let tail = 0;
    for (let i = 0; i < n * m; i++) {
      g[i] = rd.int();
      if (g[i] === 1) q[tail++] = i;
    }
    while (head < tail) {
      const v = q[head++];
      const r = Math.floor(v / m);
      const c = v % m;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
        const w = nr * m + nc;
        if (g[w] !== 0) continue;
        g[w] = g[v] + 1;
        q[tail++] = w;
      }
    }
    let best = 0;
    for (let i = 0; i < n * m; i++) {
      if (g[i] === 0) return "-1\n";
      best = Math.max(best, g[i]);
    }
    return `${best - 1}\n`;
  },
};

// ---------------------------------------------------------------- 8-4
const wallBreak: Problem = {
  id: "8-4",
  level: 8,
  title: "벽 하나 부수고 이동하기",
  tags: ["BFS", "상태 공간"],
  concept: {
    title: "상태를 넓힌 BFS",
    body: [
      "벽을 한 번 부술 수 있다면, 같은 칸이라도 '아직 부술 수 있는 나'와 '이미 부순 나'는 앞으로 갈 수 있는 곳이 달라요. 둘을 같은 방문으로 처리하면 틀려요.",
      "그래서 상태를 (행, 열, 부쉈나)로 넓히고 방문 배열도 dist[부쉈나][행][열] 두 겹으로 만들어요. 격자가 두 층인 것처럼 생각하면 돼요.",
      "빈칸으로는 같은 층에서, 벽으로는 아직 안 부쉈을 때만 1층으로 올라가며 이동해요. 나머지는 평범한 BFS예요. 열쇠·말 이동 횟수 같은 '추가 정보'가 붙는 골드 BFS 문제의 공통 패턴이에요.",
    ],
    code: `dist = [[[0] * m for _ in range(n)] for _ in range(2)]\n# 빈칸 → (nr, nc, b), 벽이고 b == 0 → (nr, nc, 1)`,
  },
  statement: [
    "N×M 지도에서 0은 이동할 수 있는 곳, 1은 벽이에요. (1, 1)에서 (N, M)까지 최단 경로로 이동하려 해요. 경로 길이는 시작 칸과 끝 칸을 포함한 칸 수예요.",
    "이동 중 벽을 최대 한 개 부수고 지나갈 수 있어요. 상하좌우로만 이동할 때 최단 경로 길이를 출력하세요. 갈 수 없으면 −1이에요.",
  ],
  input: ["첫째 줄에 N, M", "다음 N줄에 0과 1로 된 길이 M의 문자열 (시작과 끝 칸은 항상 0)"],
  output: ["최단 경로의 길이를 출력합니다."],
  constraints: ["1 ≤ N, M ≤ 300"],
  examples: [
    { input: "6 4\n0100\n1110\n1000\n0000\n0111\n0000\n", output: "15\n" },
    { input: "4 4\n0111\n1111\n1111\n1110\n", output: "-1\n", note: "벽을 두 개 이상 부숴야 해서 갈 수 없어요." },
  ],
  hints: [
    "visited를 칸마다 하나만 두면, 벽을 부수고 먼저 도착한 경로가 칸을 차지해서 나중에 오는 '안 부순' 경로를 막아 버려요.",
    "방문을 dist[부쉈나][r][c]로 두 겹 만드세요. 큐에는 (r, c, 부쉈나)를 넣어요.",
    "if g[nr][nc] == '0' and not dist[b][nr][nc]: 같은 층으로\nelif g[nr][nc] == '1' and b == 0 and not dist[1][nr][nc]: 1층으로",
  ],
  solution: {
    explain: [
      "상태 그래프 (r, c, b)에서 모든 이동 비용이 1이니 BFS가 최단 거리를 줘요. 큐에서 처음 도착 칸이 나오면 바로 답이에요.",
      "칸 수가 2배가 됐을 뿐이라 O(2 × N × M)이에요.",
      "모든 벽을 하나씩 부숴 보고 BFS를 돌리면 O((N × M)²)라 너무 느려요.",
    ],
    code: `import sys
from collections import deque
input = sys.stdin.readline

n, m = map(int, input().split())
g = [input().rstrip() for _ in range(n)]
dist = [[[0] * m for _ in range(n)] for _ in range(2)]
dist[0][0][0] = 1
q = deque([(0, 0, 0)])
ans = -1
while q:
    r, c, b = q.popleft()
    if r == n - 1 and c == m - 1:
        ans = dist[b][r][c]
        break
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < n and 0 <= nc < m:
            if g[nr][nc] == "0" and not dist[b][nr][nc]:
                dist[b][nr][nc] = dist[b][r][c] + 1
                q.append((nr, nc, b))
            elif g[nr][nc] == "1" and b == 0 and not dist[1][nr][nc]:
                dist[1][nr][nc] = dist[0][r][c] + 1
                q.append((nr, nc, 1))
print(ans)`,
    complexity: "O(N × M)",
    pitfalls: ["방문 배열을 한 겹만 쓰면 반례에서 틀려요. '막혔어요'의 반례 찾기로 확인해 보세요.", "N = M = 1이면 시작이 곧 도착이라 답은 1이에요."],
  },
  starter: `import sys\nfrom collections import deque\ninput = sys.stdin.readline\n\nn, m = map(int, input().split())\ng = [input().rstrip() for _ in range(n)]\n# 벽을 최대 한 번 부술 때 최단 경로 길이를 출력하세요 (불가능하면 -1)\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(84);
    const make = (n: number, m: number, wall: number) => {
      const g = Array.from({ length: n }, () => Array.from({ length: m }, () => (r.next() < wall ? "1" : "0")));
      g[0][0] = "0";
      g[n - 1][m - 1] = "0";
      return `${n} ${m}\n${g.map((x) => x.join("")).join("\n")}\n`;
    };
    return [make(1, 1, 0), make(2, 3, 0.5), make(5, 5, 0.4), make(20, 20, 0.35), make(100, 100, 0.4), make(300, 300, 0.3), make(300, 300, 0.45)];
  },
  solve: (input) => {
    const lines = input.split("\n");
    const [n, m] = lines[0].split(" ").map(Number);
    const g = lines.slice(1, 1 + n);
    const dist = [new Int32Array(n * m), new Int32Array(n * m)];
    const q = new Int32Array(2 * n * m);
    let head = 0;
    let tail = 0;
    dist[0][0] = 1;
    q[tail++] = 0;
    while (head < tail) {
      const s = q[head++];
      const b = s >= n * m ? 1 : 0;
      const v = s - b * n * m;
      const r = Math.floor(v / m);
      const c = v % m;
      if (r === n - 1 && c === m - 1) return `${dist[b][v]}\n`;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= m) continue;
        const w = nr * m + nc;
        if (g[nr][nc] === "0" && !dist[b][w]) {
          dist[b][w] = dist[b][v] + 1;
          q[tail++] = b * n * m + w;
        } else if (g[nr][nc] === "1" && b === 0 && !dist[1][w]) {
          dist[1][w] = dist[0][v] + 1;
          q[tail++] = n * m + w;
        }
      }
    }
    return "-1\n";
  },
};

// ---------------------------------------------------------------- 9-3
const lcs: Problem = {
  id: "9-3",
  level: 9,
  title: "최장 공통 부분 수열 (LCS)",
  tags: ["DP", "문자열"],
  concept: {
    title: "두 문자열의 DP 표",
    body: [
      "부분 수열은 글자를 몇 개 지우고 남은 순서 그대로의 글자열이에요. 두 문자열에 공통으로 있는 가장 긴 부분 수열의 길이를 구해요.",
      "dp[i][j] = A의 앞 i글자와 B의 앞 j글자의 LCS 길이. 마지막 글자가 같으면 둘 다 빼고 +1: dp[i−1][j−1] + 1. 다르면 한쪽 글자를 빼 본 두 경우 중 큰 값: max(dp[i−1][j], dp[i][j−1]).",
      "표의 칸이 (N+1) × (M+1)개이고 칸마다 O(1)이라 O(N × M)이에요. 한 줄 위만 쓰니 줄 두 개로 메모리를 줄일 수 있어요.",
    ],
    code: `if A[i-1] == B[j-1]:\n    dp[i][j] = dp[i-1][j-1] + 1\nelse:\n    dp[i][j] = max(dp[i-1][j], dp[i][j-1])`,
  },
  statement: ["알파벳 대문자로 된 두 문자열이 주어져요. 두 문자열의 최장 공통 부분 수열(LCS)의 길이를 출력하세요."],
  input: ["첫째 줄에 문자열 A", "둘째 줄에 문자열 B"],
  output: ["LCS의 길이를 출력합니다."],
  constraints: ["1 ≤ 각 문자열의 길이 ≤ 1,000"],
  examples: [
    { input: "ACAYKP\nCAPCAK\n", output: "4\n", note: "ACAK" },
    { input: "ABC\nDEF\n", output: "0\n" },
  ],
  hints: [
    "A의 부분 수열을 전부 만들면 2^1000개예요. '앞부분끼리의 답'을 표에 적어 가며 키울 수 있을까요?",
    "dp[i][j]를 A의 앞 i글자, B의 앞 j글자의 LCS로 두고, A[i−1]과 B[j−1]이 같은지로 나눠 보세요.",
    "if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1] + 1\nelse: dp[i][j] = max(dp[i-1][j], dp[i][j-1])",
  ],
  solution: {
    explain: [
      "마지막 글자가 같으면 그 글자를 짝짓는 게 손해가 없어요. 다르면 둘 중 하나는 답에 못 쓰이니 하나씩 빼 본 두 경우 중 좋은 쪽이에요.",
      "100만 칸이라 파이썬에선 리스트 두 줄(prev, cur)로 쓰고 max() 함수 대신 비교식을 쓰면 꽤 빨라져요.",
      "전체 O(N × M), 메모리 O(M)이에요.",
    ],
    code: `a = input().strip()
b = input().strip()
m = len(b)
prev = [0] * (m + 1)
for ch in a:
    cur = [0] * (m + 1)
    for j in range(1, m + 1):
        if ch == b[j - 1]:
            cur[j] = prev[j - 1] + 1
        else:
            cur[j] = cur[j - 1] if cur[j - 1] > prev[j] else prev[j]
    prev = cur
print(prev[m])`,
    complexity: "O(N × M)",
    pitfalls: ["dp를 (N+1)×(M+1)로 만들고 글자는 A[i−1]로 봐야 해요. 인덱스를 하나 밀리게 쓰는 게 핵심이에요.", "부분 '문자열'(연속)과 부분 '수열'(띄엄띄엄)은 달라요."],
  },
  starter: `a = input().strip()\nb = input().strip()\n# 최장 공통 부분 수열의 길이를 출력하세요\n`,
  timeLimitMs: 8000,
  tests: () => {
    const r = rng(93);
    const make = (n: number, m: number, alpha: string) => `${r.word(n, n, alpha)}\n${r.word(m, m, alpha)}\n`;
    return [make(1, 1, "AB"), make(5, 7, "ABC"), make(30, 40, "ACGT"), make(300, 300, "ABCDEFGHIJKLMNOPQRSTUVWXYZ"), make(1000, 1000, "ACGT"), make(1000, 1000, "AB")];
  },
  solve: (input) => {
    const [a, b] = input.split("\n").map((s) => s.trim());
    const m = b.length;
    let prev = new Int32Array(m + 1);
    for (const ch of a) {
      const cur = new Int32Array(m + 1);
      for (let j = 1; j <= m; j++) cur[j] = ch === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      prev = cur;
    }
    return `${prev[m]}\n`;
  },
};

// ---------------------------------------------------------------- 9-4
const panda: Problem = {
  id: "9-4",
  level: 9,
  title: "욕심쟁이 판다",
  tags: ["DP", "격자", "메모이제이션"],
  concept: {
    title: "격자 DP: 계산 순서 정하기",
    body: [
      "판다는 지금 칸보다 대나무가 많은 칸으로만 옮겨요. 각 칸에서 출발했을 때 최대 며칠 살 수 있는지를 dp에 적어요: dp[칸] = 1 + max(dp[더 큰 이웃]).",
      "더 큰 이웃의 답이 먼저 있어야 하니, 대나무가 많은 칸부터 계산하면 돼요(값 내림차순 정렬). 재귀 + 메모(@cache)로 써도 같은 DP지만 깊이가 25만까지 갈 수 있어 파이썬에선 위험해요.",
      "칸마다 한 번, 이웃 4개만 보니 정렬 O(N² log N)이 가장 커요.",
    ],
    code: `cells = sorted(((g[i][j], i, j) for i ... for j ...), reverse=True)\nfor v, r, c in cells:\n    dp[r][c] = 1 + max(dp[더 큰 이웃], default=0)`,
  },
  statement: [
    "N×N 대나무 숲의 각 칸에 대나무 양이 적혀 있어요. 판다는 어떤 칸에서 시작해 대나무를 먹고, 상하좌우 중 대나무가 지금 칸보다 '많은' 칸으로 옮겨요.",
    "옮길 칸이 없으면 멈춰요. 판다가 머물 수 있는 칸 수(날짜)의 최댓값을 출력하세요.",
  ],
  input: ["첫째 줄에 N", "다음 N줄에 대나무 양 N개"],
  output: ["판다가 살 수 있는 최대 날짜를 출력합니다."],
  constraints: ["1 ≤ N ≤ 300", "1 ≤ 대나무 양 ≤ 1,000,000"],
  examples: [
    { input: "4\n14 9 12 10\n1 11 5 4\n7 15 2 13\n6 3 16 8\n", output: "4\n", note: "예: 1 → 7 → 15는 3일, 가장 긴 길은 4일이에요." },
    { input: "2\n1 1\n1 1\n", output: "1\n", note: "같은 양으로는 옮기지 않아요." },
  ],
  hints: [
    "모든 칸에서 모든 길을 DFS로 따라가면 같은 칸을 수없이 다시 계산해요. 한 칸에서 출발한 답은 항상 같지 않나요?",
    "dp[칸] = 1 + max(dp[더 큰 이웃]). 더 큰 칸의 답이 먼저 필요하니 값이 큰 칸부터 계산하세요.",
    "for v, r, c in sorted(cells, reverse=True):\n    for 이웃 in 4방향:\n        if g[이웃] > v: best = max(best, dp[이웃] + 1)",
  ],
  solution: {
    explain: [
      "'더 큰 칸으로만 이동'이라 길에 고리가 생길 수 없어요(값이 계속 커지니까). 그래서 DP 순서를 값 내림차순으로 정할 수 있어요.",
      "재귀 메모 풀이도 정답이지만 깊이가 N²까지 갈 수 있어 setrecursionlimit만으로는 브라우저·채점 환경에서 터질 수 있어요. 정렬 순서 풀이는 재귀가 없어요.",
      "정렬 O(N² log N) + DP O(N²)이에요.",
    ],
    code: `import sys
input = sys.stdin.readline

n = int(input())
g = [list(map(int, input().split())) for _ in range(n)]
cells = sorted(((g[i][j], i, j) for i in range(n) for j in range(n)), reverse=True)
dp = [[1] * n for _ in range(n)]
for v, r, c in cells:
    best = 1
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < n and 0 <= nc < n and g[nr][nc] > v:
            best = max(best, dp[nr][nc] + 1)
    dp[r][c] = best
print(max(map(max, dp)))`,
    complexity: "O(N² log N)",
    pitfalls: ["'많은' 칸으로만 이동해요. 같은 양으로 이동하면 고리가 생겨 답이 무한대가 돼요.", "시작 칸을 하나로 고정하면 틀려요. 모든 칸이 시작점 후보예요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\ng = [list(map(int, input().split())) for _ in range(n)]\n# 판다가 살 수 있는 최대 날짜를 출력하세요\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(94);
    const make = (n: number, maxV: number, mode: "rand" | "spiral") => {
      const g = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (mode === "spiral" ? (i % 2 ? i * n + (n - j) : i * n + j + 1) : r.int(1, maxV))));
      return `${n}\n${g.map((x) => x.join(" ")).join("\n")}\n`;
    };
    return [make(1, 5, "rand"), make(3, 3, "rand"), make(10, 20, "rand"), make(50, 1000, "rand"), make(300, 1000000, "rand"), make(300, 0, "spiral")];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const g = Array.from({ length: n * n }, () => rd.int());
    const order = Array.from({ length: n * n }, (_, i) => i).sort((x, y) => g[y] - g[x]);
    const dp = new Int32Array(n * n);
    let ans = 0;
    for (const v of order) {
      const r = Math.floor(v / n);
      const c = v % n;
      let best = 1;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
        const w = nr * n + nc;
        if (g[w] > g[v]) best = Math.max(best, dp[w] + 1);
      }
      dp[v] = best;
      ans = Math.max(ans, best);
    }
    return `${ans}\n`;
  },
};

// ---------------------------------------------------------------- 10-4
const floyd: Problem = {
  id: "10-4",
  level: 10,
  title: "모든 도시 사이의 최단 거리 (플로이드)",
  tags: ["그래프", "플로이드–워셜", "DP"],
  concept: {
    title: "플로이드–워셜",
    body: [
      "모든 출발지에서 모든 도착지까지의 최단 거리를 한 번에 표로 구해요. 도시가 100개 정도로 적을 때 써요.",
      "'k번 도시를 거쳐 가면 더 빠른가?'를 모든 (i, j)에 대해 확인해요: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]). k를 1번부터 N번까지 차례로 늘려요.",
      "k가 맨 바깥 반복이어야 해요. k단계가 끝나면 '1~k번만 거쳐 가는 최단 거리'가 완성돼요. 전체 O(N³).",
    ],
    code: `for k in range(n):          # 거쳐 갈 도시가 맨 바깥!\n    for i in range(n):\n        for j in range(n):\n            d[i][j] = min(d[i][j], d[i][k] + d[k][j])`,
  },
  statement: [
    "도시 N개와 한 방향 버스 노선 M개가 있어요. 노선마다 출발 도시, 도착 도시, 비용이 주어져요. 같은 두 도시를 잇는 노선이 여러 개일 수 있어요.",
    "모든 도시 쌍 (A, B)에 대해 A에서 B로 가는 최소 비용을 N줄의 표로 출력하세요. 갈 수 없으면 0을 출력해요(자기 자신으로는 0).",
  ],
  input: ["첫째 줄에 N, 둘째 줄에 M", "다음 M줄에 a b c (a → b, 비용 c)"],
  output: ["N줄에 N개씩, i번째 줄 j번째 수는 i에서 j로 가는 최소 비용"],
  constraints: ["2 ≤ N ≤ 100", "1 ≤ M ≤ 100,000", "1 ≤ c ≤ 100,000"],
  examples: [
    { input: "4\n6\n1 2 4\n1 4 10\n2 3 3\n3 4 2\n4 1 1\n1 2 9\n", output: "0 4 7 9\n6 0 3 5\n3 7 0 2\n1 5 8 0\n", note: "1 → 2 노선이 두 개(4, 9)라 작은 쪽을 써요." },
    { input: "3\n2\n1 2 5\n1 2 3\n", output: "0 3 0\n0 0 0\n0 0 0\n", note: "갈 수 없는 쌍은 0이에요." },
  ],
  hints: [
    "출발점마다 다익스트라를 돌려도 되지만, N이 100이면 더 짧은 코드가 있어요. 중간에 거쳐 가는 도시를 하나씩 허용해 보면?",
    "d[i][j]를 직행 비용(노선이 여러 개면 최솟값)으로 채우고, k = 1..N마다 모든 (i, j)를 d[i][k] + d[k][j]로 줄여 보세요.",
    "for k in range(n):\n    for i in range(n):\n        for j in range(n):\n            d[i][j] = min(d[i][j], d[i][k] + d[k][j])",
  ],
  solution: {
    explain: [
      "k단계를 마치면 d[i][j]는 '중간에 1~k번 도시만 거치는 경로' 중 최솟값이에요. k = N이면 모든 경로를 본 거예요.",
      "삼중 반복 100만 번이라 파이썬에서도 충분하지만, d[k]와 d[i]를 변수로 빼 두고 d[i][k]가 ∞면 건너뛰면 몇 배 빨라져요.",
      "출력할 때 ∞를 0으로 바꾸는 걸 잊지 마세요.",
    ],
    code: `import sys
input = sys.stdin.readline

n = int(input())
m = int(input())
INF = float("inf")
d = [[INF] * n for _ in range(n)]
for i in range(n):
    d[i][i] = 0
for _ in range(m):
    a, b, c = map(int, input().split())
    d[a - 1][b - 1] = min(d[a - 1][b - 1], c)
for k in range(n):
    dk = d[k]
    for i in range(n):
        dik = d[i][k]
        if dik == INF:
            continue
        di = d[i]
        for j in range(n):
            if dik + dk[j] < di[j]:
                di[j] = dik + dk[j]
print("\\n".join(" ".join("0" if x == INF else str(x) for x in row) for row in d))`,
    complexity: "O(N³)",
    pitfalls: ["k를 안쪽 반복에 두면 틀려요. k가 맨 바깥이어야 해요.", "같은 노선이 여러 개면 가장 싼 것만 남겨야 해요(덮어쓰면 틀려요)."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\nm = int(input())\nbus = [tuple(map(int, input().split())) for _ in range(m)]\n# 모든 도시 쌍의 최소 비용 표를 출력하세요 (갈 수 없으면 0)\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(104);
    const make = (n: number, m: number, maxC: number) => {
      const rows = Array.from({ length: m }, () => {
        const a = r.int(1, n);
        let b = r.int(1, n);
        while (b === a) b = r.int(1, n);
        return `${a} ${b} ${r.int(1, maxC)}`;
      });
      return `${n}\n${m}\n${rows.join("\n")}\n`;
    };
    return [make(2, 1, 5), make(4, 5, 10), make(10, 30, 100), make(50, 200, 1000), make(100, 100000, 100000), make(100, 150, 100000)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const m = rd.int();
    const INF = Number.POSITIVE_INFINITY;
    const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
    for (let e = 0; e < m; e++) {
      const a = rd.int() - 1;
      const b = rd.int() - 1;
      const c = rd.int();
      if (c < d[a][b]) d[a][b] = c;
    }
    for (let k = 0; k < n; k++)
      for (let i = 0; i < n; i++) {
        const dik = d[i][k];
        if (dik === INF) continue;
        for (let j = 0; j < n; j++) if (dik + d[k][j] < d[i][j]) d[i][j] = dik + d[k][j];
      }
    return d.map((row) => row.map((x) => (x === INF ? 0 : x)).join(" ")).join("\n") + "\n";
  },
};

export const GOLD: Problem[] = [robot, prefix2d, nextGreater, quadTree, classrooms, tomato, wallBreak, lcs, panda, floyd];
