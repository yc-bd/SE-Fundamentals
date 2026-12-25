/** Core problems of topics 7-9: trees, graphs, backtracking. */
import { lines, reader, rng } from "../util";
import { FAST, boj, lc, nums, pg, times } from "./kit";
import type { Problem } from "./schema";

type Rng = ReturnType<typeof rng>;
/** [left, right] of node i at index i, 0 for none. Node 1 is the root, index 0 is unused. */
type Tree = [number, number][];

/** A random tree of n nodes: a zigzag of `chain` nodes, then the rest on random free places. */
function randomTree(r: Rng, n: number, chain = 1): Tree {
  const label = [0, 1, ...times(n - 1, (i) => [r.next(), i + 2] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1])];
  const tree: Tree = times(n + 1, () => [0, 0]);
  const free: [number, 0 | 1][] = [[1, 0], [1, 1]];
  for (let i = 2; i <= n; i++) {
    const at = i <= chain ? free.length - r.int(1, 2) : r.int(0, free.length - 1);
    const [parent, side] = free[at];
    free[at] = free[free.length - 1];
    free.pop();
    tree[parent][side] = label[i];
    free.push([label[i], 0], [label[i], 1]);
  }
  return tree;
}
const treeText = (t: Tree, value?: number[]) => `${t.length - 1}\n${t.slice(1).map(([a, b], i) => (value ? `${value[i + 1]} ${a} ${b}` : `${a} ${b}`)).join("\n")}\n`;
/** Nodes from left to right (중위 순서). */
function inorder(t: Tree) {
  const out: number[] = [];
  const stack: number[] = [];
  for (let v = 1; v || stack.length; ) {
    if (v) {
      stack.push(v);
      v = t[v][0];
    } else {
      const u = stack.pop()!;
      out.push(u);
      v = t[u][1];
    }
  }
  return out;
}
function readTree(input: string): Tree {
  const [, ...rows] = lines(input);
  return [[0, 0], ...rows.map((l) => nums(l) as [number, number])];
}
/** Nodes by depth, left to right. */
function levels(t: Tree) {
  const out: number[][] = [];
  for (let now = [1]; now.length; now = now.flatMap((v) => t[v].filter(Boolean))) out.push(now);
  return out;
}

export const TREES: Problem[] = [
  {
    id: "max-depth",
    topic: "trees",
    title: "트리의 깊이",
    original: "Maximum Depth of Binary Tree",
    difficulty: "쉬움",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("maximum-depth-of-binary-tree", "104. Maximum Depth of Binary Tree"), boj(1991, "1991 트리 순회")],
    statement: ["노드 N개로 된 이진 트리가 있어요. 1번이 루트예요. 루트에서 가장 깊은 노드까지 내려갈 때 지나는 노드의 수(양 끝 포함)를 구하세요."],
    input: ["첫째 줄에 N", "다음 N줄에 1번 노드부터 차례로 왼쪽 자식과 오른쪽 자식의 번호 (없으면 0)"],
    output: ["트리의 깊이"],
    constraints: ["1 ≤ N ≤ 50,000", "트리의 깊이는 500 이하"],
    examples: [
      { input: "5\n2 3\n0 0\n4 5\n0 0\n0 0\n", output: "3", note: "1 → 3 → 4" },
      { input: "1\n0 0\n", output: "1" },
    ],
    trigger: "‘왼쪽 깊이와 오른쪽 깊이를 이미 안다면?’ 내 답은 둘 중 큰 것 + 1. 자식의 답으로 내 답을 만드는 재귀예요.",
    pseudocode: "depth(v): v가 0이면 0\n아니면 1 + max(depth(왼쪽), depth(오른쪽))\ndepth(1) 출력",
    video: "NeetCode Maximum Depth of Binary Tree python",
    starter: FAST,
    answer: `${FAST}n = int(input())
child = [(0, 0)] + [tuple(map(int, input().split())) for _ in range(n)]

def depth(v):
    if v == 0:
        return 0
    left, right = child[v]
    return 1 + max(depth(left), depth(right))

print(depth(1))
`,
    explain: [
      "재귀 함수를 짤 때는 ‘이 함수가 무엇을 돌려주나’를 한 문장으로 정해요. 여기서는 ‘v를 루트로 하는 트리의 깊이’예요.",
      "자식 함수가 그 답을 제대로 준다고 믿고, 두 답을 합치는 일만 해요. 멈추는 조건은 노드가 없을 때 0이에요.",
      "노드마다 한 번씩만 부르니 O(N)이에요. BFS로 층을 세어도 돼요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["파이썬은 재귀 깊이가 약 1,000을 넘으면 RecursionError가 나요. 깊이 제한이 없는 문제라면 sys.setrecursionlimit으로 늘리거나 스택 · BFS로 바꿔요.", "없는 노드(0)에서 1을 돌려주면 답이 하나 커져요.", "번호가 큰 노드가 더 깊다는 보장은 없어요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1201);
      return ["2\n0 2\n0 0\n", "3\n2 0\n3 0\n0 0\n", ...times(8, () => treeText(randomTree(r, r.int(2, 9)))), treeText(randomTree(r, 50_000)), treeText(randomTree(r, 50_000, 400))];
    },
    solve: (input) => String(levels(readTree(input)).length),
  },
  {
    id: "level-order",
    topic: "trees",
    title: "층마다 한 줄씩",
    original: "Binary Tree Level Order Traversal",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("binary-tree-level-order-traversal", "102. Binary Tree Level Order Traversal"), lc("binary-tree-right-side-view", "199. Binary Tree Right Side View", "비슷한 문제")],
    statement: ["노드 N개로 된 이진 트리가 있어요. 1번이 루트예요. 위층부터 한 줄에 한 층씩, 왼쪽에서 오른쪽 순서로 노드 번호를 출력하세요."],
    input: ["첫째 줄에 N", "다음 N줄에 1번 노드부터 차례로 왼쪽 자식과 오른쪽 자식의 번호 (없으면 0)"],
    output: ["층마다 노드 번호를 공백으로 구분해 한 줄씩"],
    constraints: ["1 ≤ N ≤ 50,000", "트리의 깊이는 500 이하"],
    examples: [
      { input: "5\n3 2\n0 0\n4 5\n0 0\n0 0\n", output: "1\n3 2\n4 5" },
      { input: "3\n0 3\n0 0\n2 0\n", output: "1\n3\n2" },
    ],
    trigger: "‘층마다’, ‘가까운 것부터’ = BFS. 큐에 지금 몇 개 있는지 세면 그만큼이 한 층이에요.",
    pseudocode: "q = deque([1])\nq가 빌 때까지: 지금 len(q)개를 꺼내면 한 층\n꺼낸 노드의 왼쪽, 오른쪽 자식을 차례로 넣기",
    video: "NeetCode Binary Tree Level Order Traversal python",
    starter: FAST,
    answer: `import sys
from collections import deque
input = sys.stdin.readline

n = int(input())
child = [(0, 0)] + [tuple(map(int, input().split())) for _ in range(n)]
q = deque([1])
while q:
    level = []
    for _ in range(len(q)):
        v = q.popleft()
        level.append(v)
        for c in child[v]:
            if c:
                q.append(c)
    print(*level)
`,
    explain: [
      "큐는 먼저 들어온 것이 먼저 나가요. 한 층을 다 꺼내기 전에는 다음 층 노드가 나오지 않아요.",
      "층을 시작할 때 큐에는 정확히 그 층의 노드만 있어요. 그래서 그때의 len(q)만큼 꺼내면 한 층이 끝나요.",
      "DFS로도 돼요. 깊이를 들고 내려가며 levels[깊이]에 번호를 붙이면 같은 결과예요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["while q만 쓰고 층을 나누지 않으면 어디서 줄을 바꿔야 할지 알 수 없어요.", "자식을 왼쪽부터 넣어야 층 안의 순서가 맞아요.", "list.pop(0)은 O(N)이에요. deque를 써요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1202);
      return ["1\n0 0\n", ...times(9, () => treeText(randomTree(r, r.int(2, 10)))), treeText(randomTree(r, 50_000)), treeText(randomTree(r, 50_000, 400))];
    },
    solve: (input) => levels(readTree(input)).map((l) => l.join(" ")).join("\n"),
  },
  {
    id: "validate-bst",
    topic: "trees",
    title: "이진 탐색 트리가 맞나요?",
    original: "Validate Binary Search Tree",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("validate-binary-search-tree", "98. Validate Binary Search Tree"), boj(5639, "5639 이진 검색 트리")],
    statement: ["노드마다 값이 있는 이진 트리가 있어요. 1번이 루트예요. 이 트리가 이진 탐색 트리면 YES, 아니면 NO를 출력하세요.", "이진 탐색 트리는 모든 노드에서 왼쪽 아래에 있는 값이 전부 자기보다 작고, 오른쪽 아래에 있는 값이 전부 자기보다 큰 트리예요."],
    input: ["첫째 줄에 N", "다음 N줄에 1번 노드부터 차례로 값, 왼쪽 자식 번호, 오른쪽 자식 번호 (자식이 없으면 0)"],
    output: ["YES 또는 NO"],
    constraints: ["1 ≤ N ≤ 50,000", "값의 절댓값은 10억 이하", "트리의 깊이는 500 이하"],
    examples: [
      { input: "3\n2 2 3\n1 0 0\n3 0 0\n", output: "YES" },
      { input: "5\n5 2 3\n1 0 0\n8 4 5\n4 0 0\n9 0 0\n", output: "NO", note: "4는 부모 8보다 작지만, 루트 5의 오른쪽에 있는데 5보다 작아요." },
    ],
    trigger: "‘왼쪽 아래 전부’가 핵심이에요. 부모하고만 비교하지 말고, 지금 자리에 올 수 있는 값의 범위를 들고 내려가요.",
    pseudocode: "ok(v, lo, hi): v가 0이면 참\nlo < 값 < hi가 아니면 거짓\nok(왼쪽, lo, 값) 그리고 ok(오른쪽, 값, hi)",
    video: "NeetCode Validate Binary Search Tree python",
    starter: FAST,
    answer: `${FAST}n = int(input())
node = [(0, 0, 0)] + [tuple(map(int, input().split())) for _ in range(n)]

def ok(v, lo, hi):
    if v == 0:
        return True
    value, left, right = node[v]
    if not lo < value < hi:
        return False
    return ok(left, lo, value) and ok(right, value, hi)

print("YES" if ok(1, float("-inf"), float("inf")) else "NO")
`,
    explain: [
      "왼쪽으로 내려가면 위쪽 한계가 내 값으로, 오른쪽으로 내려가면 아래쪽 한계가 내 값으로 좁아져요. 조상들의 조건이 lo와 hi 두 수에 다 담겨요.",
      "루트에는 한계가 없으니 -무한대와 무한대로 시작해요.",
      "중위 순회(왼쪽 → 나 → 오른쪽)로 값을 뽑아 계속 커지는지 봐도 돼요. 이진 탐색 트리의 중위 순회는 정렬된 순서예요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["부모와 바로 아래 자식만 비교하면 두 번째 예제를 YES로 답해요.", "같은 값도 안 돼요. <=가 아니라 <예요.", "한계를 0이나 10억 같은 수로 시작하면 음수나 끝 값에서 틀려요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1203);
      const make = (n: number, gap: number, chain: number, swaps: number) => {
        const t = randomTree(r, n, chain);
        const value = [0];
        let x = -n;
        const order = inorder(t);
        for (const v of order) value[v] = x += r.int(1, gap);
        for (let i = 0; i < swaps; i++) {
          const a = r.int(0, n - 2);
          const [p, q] = [order[a], order[a + 1]];
          [value[p], value[q]] = [value[q], value[p]];
        }
        return treeText(t, value);
      };
      return [
        "1\n7 0 0\n", "2\n1 2 0\n1 0 0\n", "2\n1 0 2\n1 0 0\n", "3\n5 2 0\n3 0 3\n6 0 0\n",
        ...times(4, () => make(r.int(3, 7), 3, 1, 0)),
        ...times(5, () => make(r.int(3, 7), 3, 1, 1)),
        make(50_000, 9, 400, 0), make(50_000, 9, 1, 0), make(50_000, 9, 1, 1),
      ];
    },
    solve: (input) => {
      const rows = lines(input).slice(1).map(nums);
      const t: Tree = [[0, 0], ...rows.map(([, a, b]) => [a, b] as [number, number])];
      const v = inorder(t).map((i) => rows[i - 1][0]);
      return v.every((x, i) => i === 0 || v[i - 1] < x) ? "YES" : "NO";
    },
  },
];

const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
/** Grid of digits without spaces, after a line with its size. */
const gridText = (g: (string | number)[][], sep = "") => `${g.length} ${g[0].length}\n${g.map((row) => row.join(sep)).join("\n")}\n`;

export const GRAPHS: Problem[] = [
  {
    id: "number-of-islands",
    topic: "graphs",
    title: "섬의 개수 세기",
    original: "Number of Islands",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("number-of-islands", "200. Number of Islands"), pg(43162, "네트워크"), boj(4963, "4963 섬의 개수")],
    statement: ["땅(1)과 물(0)로 된 지도가 있어요. 위아래나 양옆으로 이어진 땅은 한 섬이에요. 대각선으로만 닿은 땅은 다른 섬이에요. 섬이 몇 개인지 구하세요."],
    input: ["첫째 줄에 세로 N과 가로 M", "다음 N줄에 지도 (0과 1을 붙여서)"],
    output: ["섬의 개수"],
    constraints: ["1 ≤ N, M ≤ 400"],
    examples: [
      { input: "4 5\n11000\n11000\n00100\n00011\n", output: "3" },
      { input: "2 2\n10\n01\n", output: "2", note: "대각선은 이어진 게 아니에요." },
    ],
    trigger: "‘이어진 덩어리의 개수’ = 아직 안 간 땅에서 탐색을 시작한 횟수예요.",
    pseudocode: "모든 칸을 차례로 보기\n아직 안 간 땅이면 섬 + 1, 거기서 BFS\nBFS로 이어진 땅을 모두 방문 표시",
    video: "NeetCode Number of Islands python",
    starter: FAST,
    answer: `import sys
from collections import deque
input = sys.stdin.readline

n, m = map(int, input().split())
g = [list(input().strip()) for _ in range(n)]
count = 0
for i in range(n):
    for j in range(m):
        if g[i][j] != "1":
            continue
        count += 1
        g[i][j] = "0"
        q = deque([(i, j)])
        while q:
            r, c = q.popleft()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < n and 0 <= nc < m and g[nr][nc] == "1":
                    g[nr][nc] = "0"
                    q.append((nr, nc))
print(count)
`,
    explain: [
      "땅 하나에서 시작해 이어진 땅을 전부 방문하면 섬 하나를 다 본 거예요. 그다음에 만나는 안 간 땅은 새로운 섬이에요.",
      "방문한 땅을 0으로 바꾸면 방문 표시를 따로 두지 않아도 돼요. 지도를 다시 써야 하면 visited를 만들어요.",
      "칸마다 큐에 많아야 한 번 들어가고 네 방향만 보니 O(N × M)이에요.",
    ],
    complexity: { time: "O(N × M)", space: "O(N × M)" },
    pitfalls: ["방문 표시는 큐에서 꺼낼 때가 아니라 넣을 때 해요. 늦게 하면 같은 칸이 여러 번 들어가요.", "재귀 DFS는 큰 섬에서 RecursionError가 나요. 격자에서는 BFS나 스택이 안전해요.", "입력이 붙어 있으면 split()이 아니라 list(input().strip())으로 읽어요. 글자라서 1이 아니라 \"1\"과 비교해요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1204);
      const make = (n: number, m: number, land: number) => gridText(times(n, () => times(m, () => (r.next() < land ? 1 : 0))));
      return ["1 1\n0\n", "1 1\n1\n", "3 3\n111\n101\n111\n", ...times(8, () => make(r.int(1, 6), r.int(2, 6), 0.5)), make(400, 400, 0.55), make(400, 400, 1), gridText(times(400, (i) => times(400, (j) => (i + j + 1) % 2)))];
    },
    solve: (input) => {
      const [, ...g] = lines(input);
      const m = g[0].length;
      // Union-find on the cells.
      const up = times(g.length * m, (i) => i);
      const find = (x: number) => {
        while (up[x] !== x) x = up[x] = up[up[x]];
        return x;
      };
      let count = 0;
      g.forEach((row, i) => {
        for (let j = 0; j < m; j++) {
          if (row[j] !== "1") continue;
          count++;
          for (const [ok, k] of [[j > 0 && row[j - 1] === "1", i * m + j - 1], [i > 0 && g[i - 1][j] === "1", (i - 1) * m + j]] as const) {
            if (!ok) continue;
            const [a, b] = [find(k), find(i * m + j)];
            if (a !== b) {
              up[a] = b;
              count--;
            }
          }
        }
      });
      return String(count);
    },
  },
  {
    id: "maze-shortest",
    topic: "graphs",
    title: "맵 끝까지 가장 빨리",
    original: "게임 맵 최단거리",
    difficulty: "보통",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(1844, "게임 맵 최단거리", "원문"), boj(2178, "2178 미로 탐색")],
    statement: ["갈 수 있는 칸(1)과 벽(0)으로 된 맵이 있어요. 맨 왼쪽 위 칸에서 맨 오른쪽 아래 칸까지, 위아래와 양옆으로 한 칸씩 움직여요.", "지나는 칸 수의 최솟값을 구하세요. 시작 칸과 도착 칸도 세요. 갈 수 없으면 -1이에요."],
    input: ["첫째 줄에 세로 N과 가로 M", "다음 N줄에 맵 (0과 1을 붙여서)"],
    output: ["지나는 칸 수의 최솟값 또는 -1"],
    constraints: ["1 ≤ N, M ≤ 400", "시작 칸과 도착 칸은 항상 1"],
    examples: [
      { input: "3 4\n1011\n1110\n0111\n", output: "6" },
      { input: "2 2\n10\n01\n", output: "-1" },
    ],
    trigger: "‘최단 거리’ + 한 칸 움직이는 비용이 모두 같아요 = BFS. 처음 도착했을 때가 가장 빨라요.",
    pseudocode: "dist[시작] = 1, 큐에 시작 넣기\n꺼낸 칸의 네 방향 중 갈 수 있고 처음 가는 칸에 dist + 1\ndist[도착] 출력, 못 갔으면 -1",
    video: "프로그래머스 게임 맵 최단거리 BFS 파이썬 풀이",
    starter: FAST,
    answer: `import sys
from collections import deque
input = sys.stdin.readline

n, m = map(int, input().split())
g = [input().strip() for _ in range(n)]
dist = [[-1] * m for _ in range(n)]
dist[0][0] = 1
q = deque([(0, 0)])
while q:
    r, c = q.popleft()
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= nr < n and 0 <= nc < m and g[nr][nc] == "1" and dist[nr][nc] == -1:
            dist[nr][nc] = dist[r][c] + 1
            q.append((nr, nc))
print(dist[n - 1][m - 1])
`,
    explain: [
      "BFS는 거리 1인 칸을 모두 본 뒤 거리 2인 칸을 봐요. 그래서 어떤 칸에 처음 닿은 순간의 거리가 가장 짧은 거리예요.",
      "DFS로 먼저 닿은 길은 돌아온 길일 수 있어요. 모든 길을 다 보면 시간 초과예요.",
      "dist 하나로 거리와 방문 표시를 함께 해요. -1이면 아직 안 간 칸이라, 못 가는 경우의 답도 저절로 -1이에요.",
    ],
    complexity: { time: "O(N × M)", space: "O(N × M)" },
    pitfalls: ["시작 칸을 0으로 두면 답이 1 작아요. 칸 수인지 움직인 횟수인지 확인해요.", "[[-1] * m] * n으로 만들면 모든 줄이 같은 리스트라 함께 바뀌어요.", "칸마다 비용이 다르면 BFS가 아니라 다익스트라예요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1205);
      const make = (n: number, m: number, open: number) => {
        const g = times(n, () => times(m, () => (r.next() < open ? 1 : 0)));
        g[0][0] = g[n - 1][m - 1] = 1;
        return gridText(g);
      };
      const snake = times(399, (i) => times(400, (j) => (i % 2 === 0 || j === (i % 4 === 1 ? 399 : 0) ? 1 : 0)));
      snake[398][399] = 1;
      return ["1 1\n1\n", ...times(6, () => make(r.int(2, 6), r.int(2, 6), 0.7)), ...times(3, () => make(r.int(2, 5), r.int(2, 5), 0.5)), make(400, 400, 0.8), make(400, 400, 1), gridText(snake)];
    },
    solve: (input) => {
      const [, ...g] = lines(input);
      const m = g[0].length;
      const seen = new Uint8Array(g.length * m);
      seen[0] = 1;
      let now = [0];
      for (let d = 1; now.length; d++) {
        const next: number[] = [];
        for (const x of now) {
          if (x === g.length * m - 1) return String(d);
          for (const [dr, dc] of STEPS) {
            const r = Math.floor(x / m) + dr;
            const c = (x % m) + dc;
            if (g[r]?.[c] === "1" && !seen[r * m + c]) {
              seen[r * m + c] = 1;
              next.push(r * m + c);
            }
          }
        }
        now = next;
      }
      return "-1";
    },
  },
  {
    id: "rotting-oranges",
    topic: "graphs",
    title: "썩어 가는 오렌지",
    original: "Rotting Oranges",
    difficulty: "보통",
    badges: ["NeetCode 150"],
    links: [lc("rotting-oranges", "994. Rotting Oranges"), boj(7576, "7576 토마토")],
    statement: ["상자 칸마다 빈칸(0), 싱싱한 오렌지(1), 썩은 오렌지(2)가 있어요. 1분마다 썩은 오렌지의 위아래와 양옆에 있는 싱싱한 오렌지가 썩어요.", "싱싱한 오렌지가 하나도 남지 않을 때까지 몇 분 걸리는지 구하세요. 끝까지 남는 오렌지가 있으면 -1이에요."],
    input: ["첫째 줄에 세로 N과 가로 M", "다음 N줄에 칸의 상태 M개를 공백으로 구분해"],
    output: ["걸리는 시간(분) 또는 -1"],
    constraints: ["1 ≤ N, M ≤ 400"],
    examples: [
      { input: "3 3\n2 1 1\n1 1 0\n0 1 1\n", output: "4" },
      { input: "1 2\n0 2\n", output: "0", note: "처음부터 싱싱한 오렌지가 없어요." },
    ],
    trigger: "‘여러 곳에서 동시에 퍼진다’ + 걸리는 시간 = 시작점이 여러 개인 BFS. 처음부터 전부 큐에 넣어요.",
    pseudocode: "썩은 오렌지를 모두 큐에 넣고 싱싱한 수 세기\nBFS로 옆 칸을 썩히며 시간 = 이전 칸 + 1, 싱싱한 수 - 1\n싱싱한 수가 0이면 마지막 시간, 아니면 -1",
    video: "NeetCode Rotting Oranges python",
    starter: FAST,
    answer: `import sys
from collections import deque
input = sys.stdin.readline

n, m = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
q = deque()
fresh = 0
for i in range(n):
    for j in range(m):
        if g[i][j] == 2:
            q.append((i, j, 0))
        elif g[i][j] == 1:
            fresh += 1
time = 0
while q:
    r, c, time = q.popleft()
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= nr < n and 0 <= nc < m and g[nr][nc] == 1:
            g[nr][nc] = 2
            fresh -= 1
            q.append((nr, nc, time + 1))
print(time if fresh == 0 else -1)
`,
    explain: [
      "썩은 오렌지마다 BFS를 따로 하면 칸을 여러 번 봐요. 처음부터 모두 큐에 넣으면 0분인 칸이 여러 개인 BFS 한 번으로 끝나요.",
      "큐에서는 시간이 작은 칸부터 나오니, 마지막에 꺼낸 칸의 시간이 전체가 끝나는 시간이에요.",
      "싱싱한 수를 세어 두면 끝나고 격자를 다시 훑지 않아도 남은 게 있는지 알 수 있어요.",
    ],
    complexity: { time: "O(N × M)", space: "O(N × M)" },
    pitfalls: ["썩은 오렌지 하나에서 BFS를 끝내고 다음으로 넘어가면 ‘동시에’가 아니에요.", "싱싱한 오렌지가 처음부터 없으면 0, 썩은 오렌지가 없는데 싱싱한 게 있으면 -1이에요.", "매분 격자 전체를 훑으면 O((N × M)²)까지 느려져요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1206);
      const make = (n: number, m: number, empty: number, rotten: number) => gridText(times(n, () => times(m, () => (r.next() < empty ? 0 : r.next() < rotten ? 2 : 1))), " ");
      const corner = times(400, (i) => times(400, (j) => (i + j ? 1 : 2)));
      return ["1 1\n0\n", "1 1\n1\n", "1 3\n2 0 1\n", "1 5\n2 1 1 1 2\n", ...times(5, () => make(r.int(2, 5), r.int(2, 5), 0.15, 0.2)), ...times(3, () => make(r.int(2, 5), r.int(2, 5), 0.4, 0.2)), make(400, 400, 0, 0.0005), make(400, 400, 0.3, 0.001), gridText(corner, " ")];
    },
    solve: (input) => {
      const [, ...rows] = lines(input);
      const g = rows.map(nums);
      let now = g.flatMap((row, i) => row.flatMap((x, j) => (x === 2 ? [[i, j]] : [])));
      let t = 0;
      for (; ; t++) {
        const next: number[][] = [];
        for (const [i, j] of now)
          for (const [di, dj] of STEPS)
            if (g[i + di]?.[j + dj] === 1) {
              g[i + di][j + dj] = 2;
              next.push([i + di, j + dj]);
            }
        if (!next.length) break;
        now = next;
      }
      return g.some((row) => row.includes(1)) ? "-1" : String(t);
    },
  },
];

export const BACKTRACKING: Problem[] = [
  {
    id: "subsets",
    topic: "backtracking",
    title: "고를 수 있는 모든 묶음",
    original: "Subsets",
    difficulty: "보통",
    badges: ["NeetCode 150"],
    links: [lc("subsets", "78. Subsets"), boj(15649, "15649 N과 M (1)"), boj(1182, "1182 부분수열의 합")],
    statement: ["작은 것부터 정렬된 서로 다른 수 N개가 있어요. 하나 이상 고르는 모든 묶음을 출력하세요.", "묶음 안의 수는 작은 것부터 쓰고, 묶음끼리는 앞의 수가 작은 것부터 써요. 앞부분이 같으면 짧은 묶음이 먼저예요. (원문은 빈 묶음도 답에 넣어요.)"],
    input: ["첫째 줄에 N", "둘째 줄에 오름차순으로 정렬된 수 N개"],
    output: ["묶음마다 한 줄씩, 수를 공백으로 구분해 출력"],
    constraints: ["1 ≤ N ≤ 15", "수의 절댓값은 1,000 이하"],
    examples: [
      { input: "3\n1 2 3\n", output: "1\n1 2\n1 2 3\n1 3\n2\n2 3\n3" },
      { input: "1\n0\n", output: "0" },
    ],
    trigger: "‘모든 묶음’ + N이 15 이하 = 답이 2^N개라 전부 만들어 볼 수 있어요. 고르고, 들어가고, 되돌려요.",
    pseudocode: "go(start): start부터 끝까지 i를 하나씩\na[i]를 path에 넣고 출력, go(i + 1)\npath에서 a[i] 빼기",
    video: "NeetCode Subsets backtracking python",
    starter: FAST,
    answer: `${FAST}n = int(input())
a = list(map(int, input().split()))
path = []
out = []

def go(start):
    for i in range(start, n):
        path.append(a[i])
        out.append(" ".join(map(str, path)))
        go(i + 1)
        path.pop()

go(0)
print("\\n".join(out))
`,
    explain: [
      "go(start)는 ‘지금 path 뒤에 start번째부터의 수를 붙여 만들 수 있는 묶음을 모두 적는다’예요.",
      "i 다음에는 i + 1부터만 고르니 1 2와 2 1을 따로 만들지 않아요. 순서가 상관없는 조합의 기본 틀이에요.",
      "돌아온 뒤 path.pop()으로 되돌려야 다음 i가 깨끗한 상태에서 시작해요.",
    ],
    complexity: { time: "O(N × 2^N)", space: "O(N) (출력 제외)" },
    pitfalls: ["답을 모을 때 out.append(path)로 넣으면 같은 리스트가 들어가 나중에 전부 빈 리스트가 돼요. path[:]로 복사하거나 문자열로 바꿔요.", "go(start + 1)로 쓰면 같은 수를 다시 골라요. go(i + 1)이에요.", "path.pop()을 빼먹으면 앞에서 고른 수가 계속 남아요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1207);
      const make = (n: number, gap: number) => {
        let x = r.int(-9, 0);
        return `${n}\n${times(n, () => (x += r.int(1, gap))).join(" ")}\n`;
      };
      return ["2\n-1 1\n", ...times(7, () => make(r.int(1, 6), 4)), make(12, 9), make(15, 60), make(15, 1)];
    },
    solve: (input) => {
      const a = nums(lines(input)[1]);
      // All subsets starting at i: a[i] alone, then a[i] before each subset that starts later.
      const from: string[][] = [];
      for (let i = a.length - 1; i >= 0; i--) from[i] = [`${a[i]}`, ...from.slice(i + 1).flatMap((s) => s.map((x) => `${a[i]} ${x}`))];
      return from.flat().join("\n");
    },
  },
  {
    id: "combination-sum",
    topic: "backtracking",
    title: "여러 번 써서 합 맞추기",
    original: "Combination Sum",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("combination-sum", "39. Combination Sum"), pg(43165, "타겟 넘버")],
    statement: ["작은 것부터 정렬된 서로 다른 수 N개와 목표 T가 있어요. 같은 수를 몇 번이든 써서 합이 T가 되는 모든 조합을 출력하세요. 순서만 다른 것은 같은 조합이에요.", "조합 안의 수는 작은 것부터 쓰고, 조합끼리는 앞의 수가 작은 것부터 써요. 하나도 없으면 -1을 출력하세요."],
    input: ["첫째 줄에 N과 T", "둘째 줄에 오름차순으로 정렬된 수 N개"],
    output: ["조합마다 한 줄씩, 수를 공백으로 구분해 출력. 없으면 -1"],
    constraints: ["1 ≤ N ≤ 10", "1 ≤ T ≤ 40", "2 ≤ 수 ≤ 40"],
    examples: [
      { input: "4 7\n2 3 6 7\n", output: "2 2 3\n7" },
      { input: "1 3\n2\n", output: "-1" },
    ],
    trigger: "‘합이 T가 되는 모든 조합’ = 백트래킹. 다시 쓸 수 있으니 다음에도 i부터 고르고, 합이 넘으면 그만둬요.",
    pseudocode: "go(start, 남은 합): 0이면 path 기록\nstart부터 a[i]가 남은 합보다 크면 중단\na[i]를 넣고 go(i, 남은 합 - a[i]), 빼기",
    video: "NeetCode Combination Sum python",
    starter: FAST,
    answer: `${FAST}n, t = map(int, input().split())
a = list(map(int, input().split()))
path = []
out = []

def go(start, left):
    if left == 0:
        out.append(" ".join(map(str, path)))
        return
    for i in range(start, n):
        if a[i] > left:
            break
        path.append(a[i])
        go(i, left - a[i])
        path.pop()

go(0, t)
print("\\n".join(out) if out else -1)
`,
    explain: [
      "묶음 만들기와 틀은 같고 다음 시작만 달라요. 같은 수를 또 쓸 수 있으니 i + 1이 아니라 i부터예요.",
      "start보다 앞의 수로는 돌아가지 않아요. 그래서 2 3 2처럼 순서만 다른 조합이 생기지 않아요.",
      "정렬되어 있으니 a[i]가 남은 합보다 크면 뒤의 수도 다 커요. continue가 아니라 break로 한 번에 그만두는 게 가지치기예요.",
    ],
    complexity: { time: "O(만드는 조합의 수)에 비례. 최악은 지수 시간", space: "O(T / 가장 작은 수)" },
    pitfalls: ["go(i + 1, …)로 쓰면 같은 수를 한 번만 쓰게 돼요.", "range(n)으로 처음부터 고르면 순서만 다른 조합이 여러 번 나와요.", "break는 입력이 정렬되어 있을 때만 돼요. 아니면 먼저 정렬해요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1208);
      const make = (n: number, hi: number, t: number) => {
        const s = new Set<number>();
        while (s.size < n) s.add(r.int(2, hi));
        return `${n} ${t}\n${[...s].sort((a, b) => a - b).join(" ")}\n`;
      };
      return ["1 1\n2\n", "2 5\n4 6\n", "1 8\n2\n", ...times(8, () => make(r.int(1, 4), 9, r.int(4, 14))), make(10, 11, 40), make(10, 40, 40)];
    },
    solve: (input) => {
      const [[, t], a] = lines(input).map(nums);
      const out: string[] = [];
      const stack: { path: number[]; from: number; left: number }[] = [{ path: [], from: 0, left: t }];
      while (stack.length) {
        const { path, from, left } = stack.pop()!;
        if (left === 0) out.push(path.join(" "));
        // Largest first, so the smallest is popped first.
        else for (let i = a.length - 1; i >= from; i--) if (a[i] <= left) stack.push({ path: [...path, a[i]], from: i, left: left - a[i] });
      }
      return out.length ? out.join("\n") : "-1";
    },
  },
  {
    id: "dungeon-fatigue",
    topic: "backtracking",
    title: "피로도로 던전 돌기",
    original: "피로도",
    difficulty: "보통",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(87946, "피로도", "원문"), pg(42839, "소수 찾기")],
    statement: ["지금 피로도가 K예요. 던전마다 들어가는 데 필요한 최소 피로도와, 끝내면 줄어드는 피로도가 있어요. 던전은 하루에 한 번씩만 갈 수 있어요.", "순서를 잘 정했을 때 갈 수 있는 던전 수의 최댓값을 구하세요."],
    input: ["첫째 줄에 K와 던전 수 N", "다음 N줄에 필요한 최소 피로도와 줄어드는 피로도"],
    output: ["갈 수 있는 던전 수의 최댓값"],
    constraints: ["1 ≤ N ≤ 8", "1 ≤ K ≤ 5,000", "1 ≤ 줄어드는 피로도 ≤ 필요한 최소 피로도 ≤ 1,000"],
    examples: [
      { input: "80 3\n80 20\n50 40\n30 10\n", output: "3", note: "첫째 → 셋째 → 둘째 순서로 가면 80 → 60 → 50 → 10이에요." },
      { input: "10 2\n20 5\n11 1\n", output: "0" },
    ],
    trigger: "‘순서를 정한다’ + N이 8 이하. 8! = 40,320가지라 모든 순서를 해 볼 수 있어요.",
    pseudocode: "go(피로도, 간 수): best 갱신\n아직 안 갔고 피로도가 충분한 던전마다\n방문 표시 → go(피로도 - 줄어드는 양, 간 수 + 1) → 표시 지우기",
    video: "프로그래머스 피로도 백트래킹 파이썬 풀이",
    starter: FAST,
    answer: `${FAST}k, n = map(int, input().split())
dungeons = [tuple(map(int, input().split())) for _ in range(n)]
used = [False] * n
best = 0

def go(energy, count):
    global best
    best = max(best, count)
    for i in range(n):
        need, cost = dungeons[i]
        if not used[i] and energy >= need:
            used[i] = True
            go(energy - cost, count + 1)
            used[i] = False

go(k, 0)
print(best)
`,
    explain: [
      "이번에는 순서가 중요한 순열이에요. 매번 처음부터 훑되, 이미 간 던전은 used로 건너뛰어요.",
      "들어갈 수 없는 던전은 그 뒤를 볼 필요가 없어요. 그래서 순열을 전부 만든 뒤 확인하는 것보다 빨라요.",
      "itertools.permutations(dungeons)로 모든 순서를 만들어 하나씩 해 봐도 통과해요. 코드가 짧아서 실전에서 자주 써요.",
    ],
    complexity: { time: "O(N × N!)", space: "O(N)" },
    pitfalls: ["돌아온 뒤 used[i] = False로 되돌리지 않으면 다른 순서를 볼 수 없어요.", "필요한 피로도와 줄어드는 피로도를 바꿔 쓰기 쉬워요. 들어갈 때는 필요한 양, 뺄 때는 줄어드는 양이에요.", "best는 더 갈 곳이 없을 때만이 아니라 들어올 때마다 갱신하면 빠뜨릴 일이 없어요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1209);
      const make = (n: number, k: number, hi: number) =>
        `${k} ${n}\n${times(n, () => { const need = r.int(1, hi); return `${need} ${r.int(1, need)}`; }).join("\n")}\n`;
      return ["1 1\n1 1\n", "5 2\n5 5\n5 5\n", ...times(9, () => make(r.int(2, 7), r.int(20, 60), 40)), make(8, 1500, 1000), make(8, 5000, 600)];
    },
    solve: (input) => {
      const t = reader(input);
      const k = t.int();
      const n = t.int();
      const d = times(n, () => [t.int(), t.int()]);
      // Energy left depends only on which dungeons were done.
      const can = [true];
      let best = 0;
      for (let set = 0; set < 1 << n; set++) {
        if (!can[set]) continue;
        const done = d.filter((_, i) => set & (1 << i));
        const left = k - done.reduce((s, x) => s + x[1], 0);
        best = Math.max(best, done.length);
        d.forEach(([need], i) => {
          if (!(set & (1 << i)) && left >= need) can[set | (1 << i)] = true;
        });
      }
      return String(best);
    },
  },
];
