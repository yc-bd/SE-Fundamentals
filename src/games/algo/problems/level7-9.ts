import type { Problem } from "../types";
import { lines, reader, rng } from "../util";

/* ------------------------------------------------------------------ */
/* Level 7 · 그리디와 투 포인터                                         */
/* ------------------------------------------------------------------ */

const meetings: Problem = {
  id: "7-1",
  level: 7,
  title: "회의실 배정",
  tags: ["그리디", "정렬"],
  concept: {
    title: "그리디 (Greedy)",
    body: [
      "그리디는 '지금 가장 좋아 보이는 선택'을 계속하는 방법이에요. 빠르고 코드가 짧지만, 항상 정답인 건 아니라서 '왜 이 선택이 손해가 없는지'를 따져야 해요.",
      "회의를 최대한 많이 넣으려면 '가장 빨리 끝나는 회의'부터 고르는 게 안전해요. 빨리 끝날수록 뒤에 남는 시간이 많기 때문이에요.",
      "반례 감각: '가장 짧은 회의부터'나 '가장 빨리 시작하는 회의부터'는 틀릴 수 있어요. 직접 작은 예를 만들어 확인해 보세요.",
    ],
    code: `meetings.sort(key=lambda m: (m[1], m[0]))  # 끝나는 시간 → 시작 시간\nend = 0\nfor s, e in meetings:\n    if s >= end:      # 앞 회의가 끝난 뒤 시작\n        count += 1\n        end = e`,
  },
  statement: [
    "회의실 하나를 사용하려는 회의 N개의 시작 시각과 끝나는 시각이 주어집니다. 회의가 겹치지 않게 진행할 수 있는 회의의 최대 개수를 출력하세요.",
    "한 회의가 끝나는 시각에 다음 회의를 바로 시작할 수 있습니다. 시작 시각과 끝나는 시각이 같은 회의도 있을 수 있습니다.",
  ],
  input: ["첫째 줄에 N이 주어집니다.", "다음 N개의 줄에 시작 시각과 끝나는 시각이 주어집니다."],
  output: ["진행할 수 있는 회의의 최대 개수를 출력합니다."],
  constraints: ["1 ≤ N ≤ 100,000", "0 ≤ 시작 시각 ≤ 끝나는 시각 ≤ 1,000,000,000"],
  examples: [
    { input: "5\n1 4\n3 5\n0 6\n5 7\n8 9\n", output: "3\n", note: "(1,4) → (5,7) → (8,9)" },
    { input: "3\n2 2\n1 2\n2 3\n", output: "3\n", note: "(1,2) → (2,2) → (2,3)" },
  ],
  hints: [
    "어떤 회의를 먼저 고르면 '남은 시간'이 가장 많이 남을까요?",
    "끝나는 시각이 빠른 순서로 정렬하고, 끝나는 시각이 같으면 시작 시각이 빠른 순서로 정렬하세요. 그다음 앞에서부터 겹치지 않으면 고릅니다.",
    "ms.sort(key=lambda x: (x[1], x[0]))\nend = cnt = 0\nfor s, e in ms:\n    if s >= end:\n        cnt += 1; end = e\nprint(cnt)",
  ],
  solution: {
    explain: [
      "가장 빨리 끝나는 회의를 고르는 건 항상 안전해요. 최적해의 첫 회의를 그 회의로 바꿔도 뒤 회의와 겹치지 않으니까요(교환 논증).",
      "끝나는 시각이 같을 때 시작 시각 순으로 정렬해야 (2,2)처럼 시작=끝인 회의를 놓치지 않아요. 예제 2를 보세요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\nms = [tuple(map(int, input().split())) for _ in range(n)]\nms.sort(key=lambda x: (x[1], x[0]))\nend = cnt = 0\nfor s, e in ms:\n    if s >= end:\n        cnt += 1\n        end = e\nprint(cnt)`,
    complexity: "O(N log N)",
    pitfalls: ["끝나는 시각만으로 정렬하면 (2,3)이 (2,2)보다 먼저 와서 하나를 놓칠 수 있어요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\nms = [tuple(map(int, input().split())) for _ in range(n)]\n# 겹치지 않게 고를 수 있는 회의의 최대 개수를 출력하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(71);
    const make = (n: number, maxT: number, maxLen: number) => {
      const rows: string[] = [];
      for (let i = 0; i < n; i++) {
        const s = r.int(0, maxT);
        rows.push(`${s} ${Math.min(maxT, s + r.int(0, maxLen))}`);
      }
      return `${n}\n${rows.join("\n")}\n`;
    };
    return [make(1, 10, 3), make(10, 10, 2), make(100, 50, 0), make(1000, 1000, 50), make(100000, 1e9, 1e5), make(100000, 1000, 3)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const ms: [number, number][] = [];
    for (let i = 0; i < n; i++) ms.push([rd.int(), rd.int()]);
    ms.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    let end = 0;
    let cnt = 0;
    for (const [s, e] of ms)
      if (s >= end) {
        cnt++;
        end = e;
      }
    return `${cnt}\n`;
  },
};

const minWindow: Problem = {
  id: "7-2",
  level: 7,
  title: "합이 S 이상인 가장 짧은 구간",
  tags: ["투 포인터", "슬라이딩 윈도우"],
  concept: {
    title: "투 포인터 (Two Pointers)",
    body: [
      "구간 [l, r]을 두 포인터로 나타내고, 조건에 따라 오른쪽 끝을 늘리거나 왼쪽 끝을 줄이며 훑어요.",
      "모든 수가 양수라면, 구간을 늘리면 합이 커지고 줄이면 작아져요. 그래서 r을 하나씩 늘리면서 '합이 S 이상인 동안' l을 최대한 당기면 r마다 가장 짧은 구간을 얻어요.",
      "l과 r은 각각 최대 N번만 움직이므로 전체 O(N)이에요. 이중 반복문처럼 보여도 O(N²)이 아니에요.",
    ],
    code: `l = total = 0\nfor r in range(n):\n    total += a[r]\n    while total >= S:\n        best = min(best, r - l + 1)\n        total -= a[l]\n        l += 1`,
  },
  statement: ["양의 정수 N개로 이루어진 수열이 주어집니다. 연속한 구간의 합이 S 이상인 것 중 가장 짧은 구간의 길이를 출력하세요. 그런 구간이 없으면 0을 출력합니다."],
  input: ["첫째 줄에 N과 S가 주어집니다.", "둘째 줄에 N개의 양의 정수가 주어집니다."],
  output: ["가장 짧은 구간의 길이(없으면 0)를 출력합니다."],
  constraints: ["1 ≤ N ≤ 100,000", "1 ≤ S ≤ 1,000,000,000", "1 ≤ 각 수 ≤ 10,000"],
  examples: [
    { input: "10 15\n5 1 3 5 10 7 4 9 2 8\n", output: "2\n", note: "10 + 7 = 17이에요." },
    { input: "3 100\n1 2 3\n", output: "0\n" },
  ],
  hints: [
    "모든 구간을 보면 O(N²)이에요. 수가 모두 양수라는 점을 이용하세요.",
    "오른쪽 끝 r을 늘리며 합에 더하고, 합이 S 이상인 동안 길이를 기록하고 왼쪽 끝 l을 당기세요.",
    "best = n + 1\nl = total = 0\nfor r in range(n):\n    total += a[r]\n    while total >= S:\n        best = min(best, r - l + 1)\n        total -= a[l]; l += 1\nprint(best if best <= n else 0)",
  ],
  solution: {
    explain: [
      "r을 오른쪽으로 한 칸씩 늘리며 합을 키우고, 합이 S 이상이 되면 l을 당겨 가능한 한 짧게 만들어요.",
      "양수만 있기 때문에 l을 당기면 합이 반드시 줄어요. 이 단조성 덕분에 l을 되돌릴 필요가 없어요.",
      "best를 N+1로 시작하면 갱신이 한 번도 없을 때 0을 출력하도록 쉽게 처리할 수 있어요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nn, S = map(int, input().split())\na = list(map(int, input().split()))\nbest = n + 1\nl = total = 0\nfor r in range(n):\n    total += a[r]\n    while total >= S:\n        best = min(best, r - l + 1)\n        total -= a[l]\n        l += 1\nprint(best if best <= n else 0)`,
    complexity: "O(N)",
    pitfalls: ["음수가 섞이면 이 방법은 쓸 수 없어요. 문제의 '양의 정수' 조건이 핵심이에요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, S = map(int, input().split())\na = list(map(int, input().split()))\n# 합이 S 이상인 가장 짧은 구간의 길이를 출력하세요 (없으면 0)\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(72);
    const make = (n: number, maxV: number, s: number) =>
      `${n} ${s}\n${Array.from({ length: n }, () => r.int(1, maxV)).join(" ")}\n`;
    return [make(1, 5, 5), make(1, 5, 6), make(20, 10, 30), make(1000, 100, 2000), make(100000, 10000, 1e9), make(100000, 10000, 3e7), make(100000, 1, 50000)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const S = rd.int();
    const a = Array.from({ length: n }, () => rd.int());
    let best = n + 1;
    let l = 0;
    let total = 0;
    for (let r = 0; r < n; r++) {
      total += a[r];
      while (total >= S) {
        best = Math.min(best, r - l + 1);
        total -= a[l++];
      }
    }
    return `${best <= n ? best : 0}\n`;
  },
};

/* ------------------------------------------------------------------ */
/* Level 8 · 그래프 탐색 (BFS / DFS)                                    */
/* ------------------------------------------------------------------ */

function bfsMaze(grid: string[], R: number, C: number): number {
  const dist = new Int32Array(R * C).fill(-1);
  if (grid[0][0] !== "1") return -1;
  const q = new Int32Array(R * C);
  let head = 0;
  let tail = 0;
  q[tail++] = 0;
  dist[0] = 1;
  while (head < tail) {
    const cur = q[head++];
    const r = Math.floor(cur / C);
    const c = cur % C;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
      const ni = nr * C + nc;
      if (grid[nr][nc] !== "1" || dist[ni] !== -1) continue;
      dist[ni] = dist[cur] + 1;
      q[tail++] = ni;
    }
  }
  return dist[R * C - 1];
}

function randomGrid(r: ReturnType<typeof rng>, R: number, C: number, wall: number): string[] {
  const g: string[] = [];
  for (let i = 0; i < R; i++) {
    let row = "";
    for (let j = 0; j < C; j++) row += r.next() < wall ? "0" : "1";
    g.push(row);
  }
  return g;
}

const maze: Problem = {
  id: "8-1",
  level: 8,
  title: "미로 최단 거리",
  tags: ["BFS", "격자 그래프"],
  concept: {
    title: "너비 우선 탐색 (BFS)",
    body: [
      "격자 미로는 '칸 = 정점, 상하좌우로 이어진 칸 = 간선'인 그래프예요.",
      "BFS는 시작점에서 가까운 칸부터 차례대로 방문해요. 큐에 넣은 순서대로 꺼내기 때문에, 어떤 칸에 처음 도착했을 때의 거리가 곧 최단 거리예요(간선 길이가 모두 1일 때).",
      "파이썬에서는 collections.deque를 큐로 써요. list.pop(0)은 O(N)이라 느려요.",
      "칸을 큐에 '넣을 때' 방문 표시를 해야 같은 칸이 여러 번 들어가지 않아요.",
    ],
    code: `from collections import deque\nq = deque([(0, 0)])\ndist[0][0] = 1\nwhile q:\n    r, c = q.popleft()\n    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n        nr, nc = r + dr, c + dc\n        if 범위 안 and 길 and dist[nr][nc] == -1:\n            dist[nr][nc] = dist[r][c] + 1\n            q.append((nr, nc))`,
  },
  statement: [
    "R×C 미로가 주어집니다. 1은 지나갈 수 있는 칸, 0은 벽입니다. 왼쪽 위 (1, 1)에서 출발해 오른쪽 아래 (R, C)로 가려고 합니다. 상하좌우로만 움직일 수 있습니다.",
    "지나야 하는 최소 칸 수(시작과 도착 칸 포함)를 출력하세요. 도착할 수 없으면 −1을 출력합니다.",
  ],
  input: ["첫째 줄에 R과 C가 주어집니다.", "다음 R개의 줄에 0과 1로 이루어진 길이 C의 문자열이 주어집니다."],
  output: ["최소 칸 수 또는 −1을 출력합니다."],
  constraints: ["1 ≤ R, C ≤ 300"],
  examples: [
    { input: "4 6\n101111\n101010\n101011\n111011\n", output: "15\n" },
    { input: "2 2\n10\n01\n", output: "-1\n" },
  ],
  hints: [
    "'최소 이동 횟수'이고 모든 이동의 비용이 같다면 BFS예요.",
    "dist 배열을 −1로 채우고 시작 칸을 1로 둔 뒤, 큐에서 꺼낸 칸의 이웃 중 길이면서 아직 dist가 −1인 칸에 dist+1을 기록하고 큐에 넣으세요.",
    "from collections import deque\ndist = [[-1]*C for _ in range(R)]\nif g[0][0] == '1':\n    dist[0][0] = 1\n    q = deque([(0, 0)])\n    while q:\n        r, c = q.popleft()\n        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n            nr, nc = r+dr, c+dc\n            if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == '1' and dist[nr][nc] == -1:\n                dist[nr][nc] = dist[r][c] + 1\n                q.append((nr, nc))\nprint(dist[R-1][C-1])",
  ],
  solution: {
    explain: [
      "BFS는 거리 1인 칸들, 거리 2인 칸들… 순서로 방문하므로 처음 도착한 순간의 거리가 최단 거리예요.",
      "도착 칸에 끝까지 도달하지 못하면 dist가 −1 그대로라서 그대로 출력하면 돼요.",
      "시작 칸이 벽이면 출발조차 못 하니 −1이에요.",
    ],
    code: `import sys\nfrom collections import deque\ninput = sys.stdin.readline\n\nR, C = map(int, input().split())\ng = [input().strip() for _ in range(R)]\ndist = [[-1] * C for _ in range(R)]\nif g[0][0] == "1":\n    dist[0][0] = 1\n    q = deque([(0, 0)])\n    while q:\n        r, c = q.popleft()\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == "1" and dist[nr][nc] == -1:\n                dist[nr][nc] = dist[r][c] + 1\n                q.append((nr, nc))\nprint(dist[R - 1][C - 1])`,
    complexity: "O(R × C)",
    pitfalls: ["큐에서 꺼낼 때 방문 표시를 하면 같은 칸이 큐에 여러 번 들어가 느려져요.", "DFS로는 최단 거리를 보장할 수 없어요."],
  },
  starter: `import sys\nfrom collections import deque\ninput = sys.stdin.readline\n\nR, C = map(int, input().split())\ng = [input().strip() for _ in range(R)]\n# BFS로 (0,0)에서 (R-1,C-1)까지 최소 칸 수를 출력하세요 (불가능하면 -1)\n`,
  timeLimitMs: 5000,
  tests: () => {
    const r = rng(81);
    const make = (R: number, C: number, wall: number) => {
      const g = randomGrid(r, R, C, wall);
      g[0] = "1" + g[0].slice(1);
      g[R - 1] = g[R - 1].slice(0, -1) + "1";
      return `${R} ${C}\n${g.join("\n")}\n`;
    };
    const snake = () => {
      const R = 299;
      const C = 300;
      const g: string[] = [];
      for (let i = 0; i < R; i++) {
        if (i % 2 === 0) g.push("1".repeat(C));
        else if (i % 4 === 1) g.push("0".repeat(C - 1) + "1");
        else g.push("1" + "0".repeat(C - 1));
      }
      return `${R} ${C}\n${g.join("\n")}\n`;
    };
    return [make(1, 1, 0), "1 1\n0\n", make(5, 5, 0.3), make(50, 50, 0.3), make(300, 300, 0.2), make(300, 300, 0.45), make(300, 300, 0), snake()];
  },
  solve: (input) => {
    const ls = lines(input);
    const [R, C] = ls[0].split(" ").map(Number);
    const g = ls.slice(1, R + 1).map((l) => l.trim());
    return `${bfsMaze(g, R, C)}\n`;
  },
};

const islands: Problem = {
  id: "8-2",
  level: 8,
  title: "섬의 개수와 가장 큰 섬",
  tags: ["DFS", "연결 요소"],
  concept: {
    title: "깊이 우선 탐색 (DFS)과 연결 요소",
    body: [
      "서로 이어진 칸들의 묶음을 '연결 요소'라고 해요. 섬 개수 = 땅 칸들의 연결 요소 개수예요.",
      "모든 칸을 차례로 보다가 아직 방문하지 않은 땅을 만나면, 거기서 탐색을 시작해 이어진 땅을 모두 방문 표시해요. 탐색을 시작한 횟수가 섬의 개수예요.",
      "DFS를 재귀로 짜면 파이썬은 깊이 1000에서 멈춰요(RecursionError). 격자가 크면 스택(리스트)으로 직접 DFS를 돌리는 게 안전해요. BFS로 해도 똑같이 정답이에요.",
    ],
    code: `stack = [(sr, sc)]\nseen[sr][sc] = True\nsize = 0\nwhile stack:\n    r, c = stack.pop()\n    size += 1\n    for 이웃 (nr, nc):\n        if 땅이고 not seen[nr][nc]:\n            seen[nr][nc] = True\n            stack.append((nr, nc))`,
  },
  statement: [
    "R×C 지도가 주어집니다. 1은 땅, 0은 바다입니다. 상하좌우로 이어진 땅들은 하나의 섬입니다.",
    "섬의 개수와 가장 큰 섬의 칸 수를 출력하세요. 섬이 없으면 0 0을 출력합니다.",
  ],
  input: ["첫째 줄에 R과 C가 주어집니다.", "다음 R개의 줄에 0과 1로 이루어진 길이 C의 문자열이 주어집니다."],
  output: ["섬의 개수와 가장 큰 섬의 칸 수를 공백으로 구분해 출력합니다."],
  constraints: ["1 ≤ R, C ≤ 300"],
  examples: [
    { input: "4 5\n11000\n11011\n00010\n10000\n", output: "3 4\n" },
    { input: "2 2\n00\n00\n", output: "0 0\n" },
  ],
  hints: [
    "모든 칸을 훑다가 '방문하지 않은 땅'을 만나면 새 섬을 찾은 거예요.",
    "새 섬을 찾으면 DFS/BFS로 이어진 땅을 모두 방문 표시하면서 칸 수를 세세요. 재귀 대신 스택을 쓰면 깊이 제한 걱정이 없어요.",
    "for i in range(R):\n    for j in range(C):\n        if g[i][j] == '1' and not seen[i][j]:\n            cnt += 1\n            seen[i][j] = True\n            st = [(i, j)]; size = 0\n            while st:\n                r, c = st.pop(); size += 1\n                for nr, nc in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):\n                    if 0<=nr<R and 0<=nc<C and g[nr][nc]=='1' and not seen[nr][nc]:\n                        seen[nr][nc] = True; st.append((nr, nc))\n            best = max(best, size)",
  ],
  solution: {
    explain: [
      "격자를 한 번 훑으며 새 땅을 만날 때마다 섬 개수를 1 늘리고, 스택 DFS로 그 섬 전체를 방문해 크기를 셉니다.",
      "모든 칸은 딱 한 번 스택에 들어가므로 전체 O(R × C)예요.",
      "300×300 전부 땅이면 재귀 깊이가 9만까지 갈 수 있어요. 그래서 반복문 스택을 써요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nR, C = map(int, input().split())\ng = [input().strip() for _ in range(R)]\nseen = [[False] * C for _ in range(R)]\ncnt = best = 0\nfor i in range(R):\n    for j in range(C):\n        if g[i][j] == "1" and not seen[i][j]:\n            cnt += 1\n            seen[i][j] = True\n            st = [(i, j)]\n            size = 0\n            while st:\n                r, c = st.pop()\n                size += 1\n                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):\n                    if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == "1" and not seen[nr][nc]:\n                        seen[nr][nc] = True\n                        st.append((nr, nc))\n            best = max(best, size)\nprint(cnt, best)`,
    complexity: "O(R × C)",
    pitfalls: ["재귀 DFS는 큰 섬에서 RecursionError가 나요. setrecursionlimit을 올려도 브라우저 환경에서는 스택이 터질 수 있어요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nR, C = map(int, input().split())\ng = [input().strip() for _ in range(R)]\n# 섬의 개수와 가장 큰 섬의 크기를 출력하세요\n`,
  timeLimitMs: 5000,
  tests: () => {
    const r = rng(82);
    const make = (R: number, C: number, sea: number) => `${R} ${C}\n${randomGrid(r, R, C, sea).join("\n")}\n`;
    return [make(1, 1, 0), make(1, 1, 1), make(5, 7, 0.5), make(50, 50, 0.45), make(300, 300, 0.4), make(300, 300, 0), make(300, 300, 0.6)];
  },
  solve: (input) => {
    const ls = lines(input);
    const [R, C] = ls[0].split(" ").map(Number);
    const g = ls.slice(1, R + 1).map((l) => l.trim());
    const seen = new Uint8Array(R * C);
    let cnt = 0;
    let best = 0;
    const st: number[] = [];
    for (let i = 0; i < R; i++)
      for (let j = 0; j < C; j++) {
        if (g[i][j] !== "1" || seen[i * C + j]) continue;
        cnt++;
        seen[i * C + j] = 1;
        st.push(i * C + j);
        let size = 0;
        while (st.length) {
          const cur = st.pop()!;
          size++;
          const r = Math.floor(cur / C);
          const c = cur % C;
          for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
            if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] !== "1" || seen[nr * C + nc]) continue;
            seen[nr * C + nc] = 1;
            st.push(nr * C + nc);
          }
        }
        best = Math.max(best, size);
      }
    return `${cnt} ${best}\n`;
  },
};

/* ------------------------------------------------------------------ */
/* Level 9 · 다이나믹 프로그래밍                                        */
/* ------------------------------------------------------------------ */

const stairs: Problem = {
  id: "9-1",
  level: 9,
  title: "최소 비용 계단 오르기",
  tags: ["DP", "점화식"],
  concept: {
    title: "다이나믹 프로그래밍 (DP)",
    body: [
      "큰 문제의 답을 '작은 문제의 답'으로 만들 수 있고, 같은 작은 문제가 여러 번 나온다면 DP를 써요. 작은 문제의 답을 표(dp 배열)에 저장해 두고 다시 계산하지 않아요.",
      "DP를 세우는 3단계: ① dp[i]가 무엇인지 말로 정의 ② dp[i]를 앞의 값으로 쓰는 점화식 ③ 시작값(초기 조건).",
      "이 문제에서 dp[i] = 'i번 계단을 밟을 때까지의 최소 비용'. i번 계단에는 i−1번이나 i−2번에서만 올 수 있으니 dp[i] = cost[i] + min(dp[i−1], dp[i−2])예요.",
      "모든 경우를 다 보면 2^N이지만, DP는 각 칸을 한 번씩만 계산해서 O(N)이에요.",
    ],
    code: `dp[0] = 0                 # 바닥\ndp[1] = cost[1]\nfor i in range(2, n + 1):\n    dp[i] = cost[i] + min(dp[i - 1], dp[i - 2])`,
  },
  statement: [
    "계단이 N개 있고, i번 계단을 밟으면 비용 cost[i]가 듭니다. 바닥(0번)에서 출발해 한 번에 1칸 또는 2칸씩 올라 꼭대기인 N번 계단을 밟아야 합니다.",
    "N번 계단까지 오르는 데 드는 최소 비용을 출력하세요. 밟은 계단의 비용만 더합니다.",
  ],
  input: ["첫째 줄에 N이 주어집니다.", "둘째 줄에 cost[1], cost[2], …, cost[N]이 주어집니다."],
  output: ["최소 비용을 출력합니다."],
  constraints: ["1 ≤ N ≤ 100,000", "0 ≤ cost[i] ≤ 10,000"],
  examples: [
    { input: "5\n3 9 2 8 1\n", output: "6\n", note: "1번(3) → 3번(2) → 5번(1) = 6" },
    { input: "1\n7\n", output: "7\n" },
  ],
  hints: [
    "N번 계단을 밟기 직전에는 어디에 있었을까요? 두 가지 경우뿐이에요.",
    "dp[i] = i번 계단을 밟을 때까지의 최소 비용. dp[0] = 0으로 두면 dp[i] = cost[i] + min(dp[i−1], dp[i−2])이 i = 1부터 성립해요(dp[−1]은 무한대로 생각).",
    "dp = [0] * (n + 1)\ndp[1] = c[1]\nfor i in range(2, n + 1):\n    dp[i] = c[i] + min(dp[i-1], dp[i-2])\nprint(dp[n])",
  ],
  solution: {
    explain: [
      "dp[i] = i번 계단까지의 최소 비용. 마지막 한 걸음이 1칸이었는지 2칸이었는지로 나누면 점화식이 나와요.",
      "dp[0] = 0(바닥은 비용 없음), dp[1] = cost[1](바닥에서 1칸)로 시작해요.",
      "재귀로 짜면서 메모하지 않으면 같은 계단을 수없이 다시 계산해 2^N이 돼요. 그래서 표를 채우는 반복문이 좋아요.",
    ],
    code: `n = int(input())\nc = [0] + list(map(int, input().split()))\ndp = [0] * (n + 1)\ndp[1] = c[1]\nfor i in range(2, n + 1):\n    dp[i] = c[i] + min(dp[i - 1], dp[i - 2])\nprint(dp[n])`,
    complexity: "O(N)",
    pitfalls: ["N = 1일 때 dp[2]를 건드리면 IndexError가 나요. 범위를 확인하세요."],
  },
  starter: `n = int(input())\nc = [0] + list(map(int, input().split()))   # c[1..n]\n# dp[i] = i번 계단까지의 최소 비용\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(91);
    const make = (n: number, maxC: number) => `${n}\n${Array.from({ length: n }, () => r.int(0, maxC)).join(" ")}\n`;
    return [make(1, 0), make(2, 10), make(10, 10), make(1000, 10000), make(100000, 10000), make(100000, 1)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const dp = new Float64Array(n + 1);
    dp[1] = rd.int();
    for (let i = 2; i <= n; i++) dp[i] = rd.int() + Math.min(dp[i - 1], dp[i - 2]);
    return `${dp[n]}\n`;
  },
};

const knapsack: Problem = {
  id: "9-2",
  level: 9,
  title: "0/1 배낭",
  tags: ["DP", "배낭 문제"],
  concept: {
    title: "배낭 DP (0/1 Knapsack)",
    body: [
      "물건마다 '넣는다/안 넣는다'를 고르는 문제예요. 완전 탐색은 2^N이지만, '지금까지 쓴 무게'를 상태로 잡으면 DP가 돼요.",
      "dp[w] = 무게 합이 w 이하일 때 얻을 수 있는 최대 가치. 물건 (무게 wt, 가치 v)을 하나씩 보면서 dp[w] = max(dp[w], dp[w − wt] + v)로 갱신해요.",
      "1차원 배열을 쓸 때는 w를 '큰 쪽에서 작은 쪽으로' 돌아야 해요. 작은 쪽부터 돌면 이번에 갱신한 값을 다시 써서 같은 물건을 여러 번 넣게 돼요.",
      "시간은 O(N × W). N = 100, W = 5,000이면 50만 번이에요.",
    ],
    code: `dp = [0] * (W + 1)\nfor wt, v in items:\n    for w in range(W, wt - 1, -1):   # 거꾸로!\n        dp[w] = max(dp[w], dp[w - wt] + v)`,
  },
  statement: ["물건 N개의 무게와 가치가 주어집니다. 무게 합이 W를 넘지 않도록 물건을 골라 담을 때(각 물건은 최대 한 번) 가치 합의 최댓값을 출력하세요."],
  input: ["첫째 줄에 N과 W가 주어집니다.", "다음 N개의 줄에 각 물건의 무게와 가치가 주어집니다."],
  output: ["가치 합의 최댓값을 출력합니다."],
  constraints: ["1 ≤ N ≤ 100", "1 ≤ W ≤ 5,000", "1 ≤ 무게 ≤ 5,000", "0 ≤ 가치 ≤ 1,000"],
  examples: [{ input: "4 7\n6 13\n4 8\n3 6\n5 12\n", output: "14\n", note: "무게 4 + 3 = 7, 가치 8 + 6 = 14" }],
  hints: [
    "물건을 하나씩 보면서 '무게 w까지 쓸 때의 최대 가치'를 갱신해 나가세요.",
    "dp[w] = max(dp[w], dp[w − 무게] + 가치). 같은 물건을 두 번 넣지 않으려면 w를 큰 값부터 내려가며 갱신해야 해요.",
    "dp = [0] * (W + 1)\nfor _ in range(n):\n    wt, v = map(int, input().split())\n    for w in range(W, wt - 1, -1):\n        if dp[w - wt] + v > dp[w]:\n            dp[w] = dp[w - wt] + v\nprint(dp[W])",
  ],
  solution: {
    explain: [
      "dp[w]는 '지금까지 본 물건들로 무게 w 이하를 채울 때의 최대 가치'예요.",
      "새 물건을 넣는 경우는 '그 물건 무게만큼 덜 쓴 상태(dp[w − wt])에 가치를 더한 것'이에요.",
      "w를 내림차순으로 돌면 dp[w − wt]는 아직 이번 물건이 반영되지 않은 값이라 물건을 한 번만 쓰게 돼요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nn, W = map(int, input().split())\ndp = [0] * (W + 1)\nfor _ in range(n):\n    wt, v = map(int, input().split())\n    for w in range(W, wt - 1, -1):\n        if dp[w - wt] + v > dp[w]:\n            dp[w] = dp[w - wt] + v\nprint(dp[W])`,
    complexity: "O(N × W)",
    pitfalls: ["w를 오름차순으로 돌면 같은 물건을 여러 번 넣는 '무한 배낭'이 돼요.", "무게가 W보다 큰 물건은 range가 비어서 자동으로 건너뛰어요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, W = map(int, input().split())\nitems = [tuple(map(int, input().split())) for _ in range(n)]\n# 무게 W 이하로 담을 수 있는 최대 가치를 출력하세요\n`,
  timeLimitMs: 5000,
  tests: () => {
    const r = rng(92);
    const make = (n: number, W: number, maxW: number) => {
      const rows = Array.from({ length: n }, () => `${r.int(1, maxW)} ${r.int(0, 1000)}`);
      return `${n} ${W}\n${rows.join("\n")}\n`;
    };
    return [make(1, 1, 2), make(1, 5, 5), make(10, 20, 10), make(50, 1000, 200), make(100, 5000, 5000), make(100, 5000, 60)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const W = rd.int();
    const dp = new Float64Array(W + 1);
    for (let i = 0; i < n; i++) {
      const wt = rd.int();
      const v = rd.int();
      for (let w = W; w >= wt; w--) if (dp[w - wt] + v > dp[w]) dp[w] = dp[w - wt] + v;
    }
    return `${dp[W]}\n`;
  },
};

export const LEVEL_7_9: Problem[] = [meetings, minWindow, maze, islands, stairs, knapsack];
