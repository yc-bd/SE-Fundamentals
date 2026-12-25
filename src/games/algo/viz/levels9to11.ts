/**
 * Animations for levels 9–11: DP, graphs (Dijkstra, topological sort,
 * Kruskal, Floyd–Warshall), segment tree, bitmask DP, LIS.
 */
import { type Animation, type ArrayView, type GraphView, type Tone, type View, Rec, key, tones } from "./types";

// ---------------------------------------------------------------- 9-1
export function stairsDp(): Animation {
  const cost = [0, 10, 15, 20, 5, 10, 25];
  const n = cost.length - 1;
  const dp: (number | string)[] = Array(n + 1).fill("");
  const r = new Rec();
  const v = (t: Record<number, Tone> = {}) => [
    { kind: "array" as const, label: "계단 비용 (0번은 땅)", items: cost, tones: t },
    { kind: "array" as const, label: "dp[i] = i번 계단까지 오는 최소 비용", items: dp.slice(), tones: t },
  ];
  dp[0] = 0;
  dp[1] = cost[1];
  r.add("dp[i]는 'i번 계단에 서기까지 드는 최소 비용'이에요. 땅(0번)은 0, 1번은 바로 올라와서 10.", 0, v({ 0: "done", 1: "done" }), { i: 1 });
  for (let i = 2; i <= n; i++) {
    const a = dp[i - 1] as number;
    const b = dp[i - 2] as number;
    dp[i] = Math.min(a, b) + cost[i];
    r.add(`${i}번 계단에는 한 칸 아래(${i - 1}번, ${a}) 또는 두 칸 아래(${i - 2}번, ${b})에서 와요. 더 싼 ${Math.min(a, b)}에 이 계단 비용 ${cost[i]}를 더해 ${dp[i]}.`, 2, v({ [i - 1]: a <= b ? "path" : "cmp", [i - 2]: b < a ? "path" : "cmp", [i]: "cur" }), { i, "dp[i]": dp[i] });
  }
  r.add(`꼭대기 dp[${n}] = ${dp[n]}. 작은 문제(아래 계단)의 답을 표에 적어 두고 큰 문제에 다시 쓰는 게 DP예요. 칸마다 O(1), 전체 O(N).`, 3, v({ [n]: "done" }), { 답: dp[n] as number });
  return {
    id: "stairs",
    title: "DP: 표에 적어 두고 다시 쓰기",
    intro: [
      "꼭대기까지 가는 모든 길을 다 세면 경우가 2ᴺ 가까이 돼요. 그런데 i번 계단까지의 최소 비용은 i−1번, i−2번까지의 최소 비용만 알면 바로 나와요.",
      "작은 답부터 표에 적어 가면 같은 계산을 다시 하지 않아요. 이게 동적 계획법(DP)이에요.",
    ],
    code: ["dp[0] = 0; dp[1] = cost[1]", "for i in 2..N:", "    dp[i] = min(dp[i-1], dp[i-2]) + cost[i]", "print(dp[N])"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 9-2
export function knapsack(): Animation {
  const items = [
    { w: 2, v: 3 },
    { w: 3, v: 4 },
    { w: 4, v: 5 },
  ];
  const W = 5;
  const dp = Array.from({ length: items.length + 1 }, () => Array<number | string>(W + 1).fill(""));
  for (let c = 0; c <= W; c++) dp[0][c] = 0;
  const r = new Rec();
  const view = (t: Record<string, Tone>) => ({
    kind: "table" as const,
    label: "dp[i][c] = 앞의 i개 물건으로, 무게 c까지 담을 때 최대 가치",
    cols: Array.from({ length: W + 1 }, (_, c) => `c=${c}`),
    rows: dp.map((row, i) => ({ head: i === 0 ? "없음" : `${i}번 (w${items[i - 1].w}, v${items[i - 1].v})`, cells: row.slice() })),
    tones: t,
  });
  r.add("행은 '몇 번 물건까지 생각했나', 열은 '가방 용량'. 물건이 없으면 가치는 0이에요.", 0, [view({})]);
  let shown = 0;
  for (let i = 1; i <= items.length; i++)
    for (let c = 0; c <= W; c++) {
      const { w, v } = items[i - 1];
      const skip = dp[i - 1][c] as number;
      const take = c >= w ? (dp[i - 1][c - w] as number) + v : -1;
      dp[i][c] = Math.max(skip, take);
      if ((i >= 2 && c >= 3 && shown < 6) || (i === 1 && c === 2)) {
        shown++;
        const t: Record<string, Tone> = { [key(i, c)]: "cur", [key(i - 1, c)]: take > skip ? "cmp" : "path" };
        if (take >= 0) t[key(i - 1, c - w)] = take > skip ? "path" : "cmp";
        r.add(
          take >= 0
            ? `${i}번 물건(무게 ${w}, 가치 ${v}), 용량 ${c}: 안 넣으면 위 칸 ${skip}, 넣으면 용량 ${c - w} 칸 ${dp[i - 1][c - w]} + ${v} = ${take}. 더 큰 ${dp[i][c]}.`
            : `${i}번 물건(무게 ${w})은 용량 ${c}에 안 들어가요. 위 칸 그대로 ${skip}.`,
          2,
          [view(t)],
        );
      }
    }
  r.add(`표의 오른쪽 아래 dp[3][5] = ${dp[items.length][W]}이 답. 칸마다 '넣는다/안 넣는다' 두 개만 비교해서 O(N×W).`, 3, [view({ [key(items.length, W)]: "done" })], { 답: dp[items.length][W] as number });
  return {
    id: "knapsack",
    title: "0/1 배낭 DP 표",
    intro: [
      "가방에 무게 제한이 있어요. 물건마다 '넣는다/안 넣는다'를 정해 가치 합을 최대로 하고 싶어요.",
      "물건을 하나씩 추가하며 '용량이 c일 때 최선'을 모든 c에 대해 표로 적어 둬요. 새 물건은 안 넣으면 위 칸, 넣으면 '무게만큼 왼쪽의 위 칸 + 가치'예요.",
    ],
    code: ["dp[0][c] = 0", "for i in 1..N, c in 0..W:", "    dp[i][c] = max(dp[i-1][c], dp[i-1][c-w] + v)", "print(dp[N][W])"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 9-3
export function lcs(): Animation {
  const A = "ACAYKP";
  const B = "CAPCAK";
  const n = A.length;
  const m = B.length;
  const dp = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  const r = new Rec();
  const view = (t: Record<string, Tone>, upto: number) => ({
    kind: "table" as const,
    label: "dp[i][j] = A의 앞 i글자와 B의 앞 j글자의 LCS 길이",
    cols: ["", ...B],
    rows: dp.map((row, i) => ({ head: i === 0 ? "" : A[i - 1], cells: row.map((v, j) => (i === 0 || j === 0 || i * (m + 1) + j <= upto ? v : "")) })),
    tones: t,
  });
  r.add(`두 문자열 '${A}', '${B}'에서 순서를 지키며 공통으로 고를 수 있는 가장 긴 글자열을 찾아요. 빈 문자열과의 LCS는 0.`, 0, [view({}, 0)]);
  let shown = 0;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const same = A[i - 1] === B[j - 1];
      dp[i][j] = same ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      if (i <= 3 && shown < 9 && (same || j === 3)) {
        shown++;
        r.add(
          same
            ? `'${A[i - 1]}' = '${B[j - 1]}' 같아요! 두 글자를 짝짓고, 둘 다 뺀 왼쪽위 칸 ${dp[i - 1][j - 1]}에 1을 더해 ${dp[i][j]}.`
            : `'${A[i - 1]}' ≠ '${B[j - 1]}'. A 쪽 글자를 빼 본 위 칸(${dp[i - 1][j]})과 B 쪽을 빼 본 왼쪽 칸(${dp[i][j - 1]}) 중 큰 값 ${dp[i][j]}.`,
          same ? 2 : 3,
          [view(same ? { [key(i, j)]: "cur", [key(i - 1, j - 1)]: "path" } : { [key(i, j)]: "cur", [key(i - 1, j)]: "cmp", [key(i, j - 1)]: "cmp" }, i * (m + 1) + j)],
        );
      }
    }
  r.add(`표를 끝까지 채우면 오른쪽 아래가 답: ${dp[n][m]} (예: ACAK). 칸마다 O(1)이라 O(N×M).`, 4, [view({ [key(n, m)]: "done" }, 999)], { 답: dp[n][m] });
  return {
    id: "lcs",
    title: "최장 공통 부분 수열 (LCS)",
    intro: [
      "두 단어에서 글자를 몇 개 지워서 똑같이 만들 때, 남길 수 있는 가장 긴 길이를 구해요. 유전자 비교나 파일 차이(diff)에 쓰이는 방법이에요.",
      "두 단어의 '앞부분'끼리 답을 표에 적어 가요. 마지막 글자가 같으면 짝짓고(+1), 다르면 한쪽 글자를 빼 본 두 경우 중 좋은 쪽을 골라요.",
    ],
    code: ["dp = (N+1)×(M+1) 0 표", "for i, j:", "    같은 글자면 dp[i][j] = dp[i-1][j-1] + 1", "    다르면 dp[i][j] = max(dp[i-1][j], dp[i][j-1])", "print(dp[N][M])"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 9-4
export function gridMemo(): Animation {
  const g = [
    [14, 9, 12, 10],
    [1, 11, 5, 4],
    [7, 15, 2, 13],
    [6, 3, 16, 8],
  ];
  const n = 4;
  const memo = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const r = new Rec();
  const view = (t: Record<string, Tone>) => [
    { kind: "grid" as const, label: "대나무 양", cells: g, tones: t },
    { kind: "grid" as const, label: "memo = 여기서 출발하면 최대 며칠 (0 = 아직 모름)", cells: memo.map((row) => row.map((v) => v || "")), tones: t },
  ];
  r.add("판다는 지금보다 대나무가 많은 칸으로만 옮겨가요. 각 칸에서 출발했을 때 최대 며칠 살 수 있는지(memo)를 재귀로 구하고 적어 둬요.", 0, view({}));
  let shown = 0;
  const dfs = (a: number, b: number): number => {
    if (memo[a][b]) {
      if (shown < 16) {
        shown++;
        r.add(`(${a},${b}) 칸은 이미 계산했어요 → ${memo[a][b]}. 다시 계산하지 않고 바로 써요.`, 1, view({ [key(a, b)]: "done" }));
      }
      return memo[a][b];
    }
    let best = 1;
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const na = a + da;
      const nb = b + db;
      if (na >= 0 && na < n && nb >= 0 && nb < n && g[na][nb] > g[a][b]) best = Math.max(best, dfs(na, nb) + 1);
    }
    memo[a][b] = best;
    if (shown < 16) {
      shown++;
      r.add(`(${a},${b}) 칸 (대나무 ${g[a][b]}): 더 많은 이웃 중 가장 오래 사는 쪽 + 1 = ${best}일.`, 3, view({ [key(a, b)]: "cur" }));
    }
    return best;
  };
  let ans = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ans = Math.max(ans, dfs(i, j));
  const t: Record<string, Tone> = {};
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (memo[i][j] === ans) t[key(i, j)] = "done";
  r.add(`모든 칸의 memo 중 최댓값 ${ans}일이 답. 칸마다 한 번만 계산하니 O(N²). 메모가 없으면 같은 길을 수없이 다시 걸어요.`, 4, view(t), { 답: ans });
  return {
    id: "memo",
    title: "메모이제이션 DFS (욕심쟁이 판다)",
    intro: [
      "격자에서 '더 큰 칸으로만 이동'하는 가장 긴 경로를 찾아요. 모든 칸에서 모든 길을 따라가면 경우가 폭발해요.",
      "어떤 칸에서 출발한 답은 몇 번을 물어도 같아요. 한 번 계산하면 적어 두고(메모), 다음엔 바로 꺼내 써요. 재귀 + 메모 = 위에서부터 푸는 DP예요.",
    ],
    code: ["def dfs(r, c):", "    memo[r][c] 있으면 그대로 반환", "    best = 1", "    더 큰 이웃마다 best = max(best, dfs(이웃) + 1)", "답 = 모든 칸의 dfs 중 최댓값"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- graphs
const G5: GraphView["nodes"] = [
  { id: "1", x: 10, y: 30 },
  { id: "2", x: 35, y: 8 },
  { id: "3", x: 35, y: 52 },
  { id: "4", x: 65, y: 8 },
  { id: "5", x: 65, y: 52 },
  { id: "6", x: 90, y: 30 },
];

// ---------------------------------------------------------------- 10-1
export function dijkstra(): Animation {
  const edges = [
    { a: "1", b: "2", w: 7 },
    { a: "1", b: "3", w: 2 },
    { a: "3", b: "2", w: 3 },
    { a: "2", b: "4", w: 4 },
    { a: "3", b: "5", w: 8 },
    { a: "4", b: "6", w: 1 },
    { a: "5", b: "6", w: 2 },
    { a: "4", b: "5", w: 2 },
  ].map((e) => ({ ...e, directed: true }));
  const INF = Infinity;
  const dist: Record<string, number> = { 1: 0, 2: INF, 3: INF, 4: INF, 5: INF, 6: INF };
  const done = new Set<string>();
  const heap: [number, string][] = [[0, "1"]];
  const r = new Rec();
  const view = (cur?: string, et: Record<string, Tone> = {}): View[] => {
    const nt: Record<string, Tone> = {};
    for (const n of done) nt[n] = "done";
    if (cur) nt[cur] = "cur";
    return [
      { kind: "graph" as const, nodes: G5.map((n) => ({ ...n, sub: dist[n.id] === INF ? "∞" : String(dist[n.id]) })), edges, nodeTones: nt, edgeTones: et },
      { kind: "array" as const, label: "힙 (거리, 정점) — 가장 작은 것부터 꺼냄", items: heap.length ? [...heap].sort((x, y) => x[0] - y[0]).map(([d, v]) => `(${d}, ${v})`) : ["(비어 있음)"], index: false, tones: heap.length ? { 0: "cmp" as Tone } : {} },
    ];
  };
  r.add("1번에서 출발해요. 1번까지 거리는 0, 나머지는 아직 모르니 ∞(무한대). 정점 아래 숫자가 지금까지 찾은 최단 거리예요.", 0, view());
  while (heap.length) {
    heap.sort((x, y) => x[0] - y[0]);
    const [d, u] = heap.shift()!;
    if (done.has(u)) {
      r.add(`힙에서 (${d}, ${u}) 꺼냄. ${u}번은 이미 더 짧은 거리로 확정됐어요. 낡은 항목이라 버려요.`, 3, view());
      continue;
    }
    done.add(u);
    const et: Record<string, Tone> = {};
    const upd: string[] = [];
    for (const e of edges.filter((e) => e.a === u)) {
      if (d + e.w < dist[e.b]) {
        dist[e.b] = d + e.w;
        heap.push([dist[e.b], e.b]);
        et[`${e.a}-${e.b}`] = "path";
        upd.push(`${e.b}번 ${dist[e.b]}`);
      } else et[`${e.a}-${e.b}`] = "dim";
    }
    r.add(`힙에서 가장 가까운 ${u}번(거리 ${d})을 꺼내 확정해요. 여기서 나가는 길로 더 짧아지는 곳을 고쳐요${upd.length ? `: ${upd.join(", ")}` : " (고칠 곳 없음)"}.`, 4, view(u, et));
  }
  r.add("힙이 비면 끝. 가장 가까운 정점부터 확정하니까, 확정된 거리는 나중에 더 짧아질 수 없어요(가중치가 음수가 아닐 때). O((V + E) log V).", 6, view(), { "1→6": dist["6"] });
  return {
    id: "dijkstra",
    title: "다익스트라: 가까운 곳부터 확정",
    intro: [
      "지도 앱이 최단 경로를 찾는 방법이에요. 출발지에서 '지금 가장 가까운 곳'을 하나씩 확정하고, 그곳을 거쳐 가면 더 빨라지는 곳의 거리를 고쳐요.",
      "'가장 가까운 것 꺼내기'를 매번 빠르게 하려고 힙을 써요.",
    ],
    code: ["dist = [∞…]; dist[출발] = 0; heap = [(0, 출발)]", "while heap:", "    d, u = heappop(heap)", "    if d > dist[u]: continue  # 낡은 항목", "    for (v, w) in 이웃[u]:", "        d + w < dist[v]이면 고치고 heappush", "print(dist)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 10-2
export function topoSort(): Animation {
  const nodes = [
    { id: "1", x: 10, y: 15 },
    { id: "2", x: 10, y: 48 },
    { id: "3", x: 40, y: 30 },
    { id: "4", x: 65, y: 10 },
    { id: "5", x: 65, y: 50 },
    { id: "6", x: 92, y: 30 },
  ];
  const edges = [
    { a: "1", b: "3" },
    { a: "2", b: "3" },
    { a: "3", b: "4" },
    { a: "3", b: "5" },
    { a: "4", b: "6" },
    { a: "5", b: "6" },
    { a: "1", b: "4" },
  ].map((e) => ({ ...e, directed: true }));
  const indeg: Record<string, number> = {};
  for (const n of nodes) indeg[n.id] = 0;
  for (const e of edges) indeg[e.b]++;
  const q: string[] = nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id);
  const order: string[] = [];
  const r = new Rec();
  const removed = new Set<string>();
  const view = (cur?: string): View[] => {
    const nt: Record<string, Tone> = {};
    for (const n of order) nt[n] = "done";
    for (const n of q) nt[n] = "cmp";
    if (cur) nt[cur] = "cur";
    const et: Record<string, Tone> = {};
    for (const e of edges) if (removed.has(`${e.a}-${e.b}`)) et[`${e.a}-${e.b}`] = "dim";
    return [
      { kind: "graph" as const, label: "과목 (아래 숫자 = 아직 안 들은 선수 과목 수)", nodes: nodes.map((n) => ({ ...n, sub: String(indeg[n.id]) })), edges, nodeTones: nt, edgeTones: et },
      { kind: "array" as const, label: "들은 순서", items: order.length ? order.slice() : ["—"], index: false },
    ];
  };
  r.add(`화살표 a → b는 'a를 먼저 들어야 b를 들을 수 있다'. 선수 과목이 0개인 ${q.join(", ")}번부터 큐에 넣어요.`, 0, view());
  while (q.length) {
    const u = q.shift()!;
    order.push(u);
    const freed: string[] = [];
    for (const e of edges.filter((e) => e.a === u)) {
      removed.add(`${e.a}-${e.b}`);
      indeg[e.b]--;
      if (indeg[e.b] === 0) {
        q.push(e.b);
        freed.push(e.b);
      }
    }
    r.add(`${u}번을 들었어요. ${u}번에서 나가는 화살표를 지우면 다음 과목들의 남은 선수 과목 수가 줄어요${freed.length ? `. ${freed.join(", ")}번이 0이 되어 큐에 들어가요` : ""}.`, 3, view(u));
  }
  r.add(`순서: ${order.join(" → ")}. 정점과 화살표를 한 번씩만 보니 O(V + E). 끝까지 못 들은 과목이 남으면 순환(사이클)이 있다는 뜻이에요.`, 5, view());
  return {
    id: "topo",
    title: "위상 정렬: 선수 과목 순서 정하기",
    intro: [
      "수학Ⅰ을 들어야 수학Ⅱ를 들을 수 있듯, 순서가 정해진 일들을 어떤 순서로 하면 될까요?",
      "지금 바로 할 수 있는 일(남은 선수 조건 0개)부터 하고, 하나 끝낼 때마다 그 일을 기다리던 일들의 조건을 하나씩 지워요.",
    ],
    code: ["indeg[v] = 들어오는 화살표 수", "큐 = indeg 0인 정점들", "while 큐:", "    u = 큐.popleft(); 순서에 추가", "    u → v마다 indeg[v] -= 1, 0이 되면 큐에", "print(순서)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 10-3
export function kruskal(): Animation {
  const edges = [
    { a: "1", b: "2", w: 4 },
    { a: "1", b: "3", w: 1 },
    { a: "2", b: "3", w: 2 },
    { a: "2", b: "4", w: 5 },
    { a: "3", b: "5", w: 8 },
    { a: "4", b: "5", w: 3 },
    { a: "4", b: "6", w: 6 },
    { a: "5", b: "6", w: 7 },
  ];
  const parent: Record<string, string> = {};
  for (const n of G5) parent[n.id] = n.id;
  const find = (x: string): string => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const sorted = [...edges].sort((x, y) => x.w - y.w);
  const et: Record<string, Tone> = {};
  const r = new Rec();
  let total = 0;
  const groupTone = (): Record<string, Tone> => {
    const roots = [...new Set(G5.map((n) => find(n.id)))];
    const palette: Tone[] = ["path", "cmp", "cur", "done", "bad", "base"];
    const nt: Record<string, Tone> = {};
    for (const n of G5) nt[n.id] = palette[roots.indexOf(find(n.id)) % palette.length];
    return nt;
  };
  const view = (): View[] => [
    { kind: "graph" as const, label: "같은 색 = 이미 이어진 도시 묶음", nodes: G5, edges, nodeTones: groupTone(), edgeTones: { ...et } },
    { kind: "array" as const, label: "비용 순으로 정렬한 도로", items: sorted.map((e) => `${e.a}-${e.b}:${e.w}`), index: false, tones: Object.fromEntries(sorted.map((e, i) => [i, et[`${e.a}-${e.b}`] ?? "base"])) as Record<number, Tone> },
  ];
  r.add("모든 도시를 가장 싸게 잇고 싶어요. 도로를 싼 순으로 정렬하고, 싼 것부터 하나씩 깔아 봐요.", 0, view(), { 비용: 0 });
  let used = 0;
  for (const e of sorted) {
    if (used === G5.length - 1) break;
    const ra = find(e.a);
    const rb = find(e.b);
    if (ra === rb) {
      et[`${e.a}-${e.b}`] = "bad";
      r.add(`${e.a}-${e.b} (비용 ${e.w}): 두 도시는 이미 같은 묶음이에요. 깔면 고리(사이클)가 생기니 버려요.`, 3, view(), { 비용: total });
    } else {
      parent[rb] = ra;
      total += e.w;
      used++;
      et[`${e.a}-${e.b}`] = "path";
      r.add(`${e.a}-${e.b} (비용 ${e.w}): 서로 다른 묶음이라 깔아요. 두 묶음이 합쳐져요(union).`, 4, view(), { 비용: total });
    }
  }
  r.add(`도로 ${used}개(도시 수 − 1)를 깔면 끝. 총 비용 ${total}. 정렬 O(E log E) + 유니온 파인드로 '같은 묶음인지' 확인은 거의 O(1).`, 5, view(), { 답: total });
  return {
    id: "kruskal",
    title: "크루스칼: 싼 도로부터, 고리는 금지",
    intro: [
      "모든 도시를 연결하는 가장 싼 도로망(최소 스패닝 트리)을 찾아요.",
      "가장 싼 도로부터 깔되, 이미 연결된 두 도시 사이의 도로는 건너뛰어요. '이미 연결됐나?'는 유니온 파인드로 빠르게 확인해요.",
    ],
    code: ["도로를 비용 순 정렬", "parent = 자기 자신", "for (a, b, w) in 도로:", "    find(a) == find(b)면 건너뛰기", "    아니면 union(a, b); 비용 += w", "print(비용)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 10-4
export function floyd(): Animation {
  const n = 4;
  const INF = Infinity;
  const d = [
    [0, 4, INF, 10],
    [INF, 0, 3, INF],
    [INF, INF, 0, 2],
    [1, INF, INF, 0],
  ];
  const r = new Rec();
  const fmt = (x: number) => (x === INF ? "∞" : x);
  const view = (t: Record<string, Tone>, k?: number) => ({
    kind: "table" as const,
    label: k === undefined ? "dist[i][j] (출발 i → 도착 j)" : `거쳐 가는 정점 k = ${k + 1}`,
    cols: ["1", "2", "3", "4"].map((c) => `→${c}`),
    rows: d.map((row, i) => ({ head: `${i + 1}→`, cells: row.map(fmt) })),
    tones: t,
  });
  r.add("처음 표는 바로 가는 도로의 비용만 적혀 있어요. 길이 없으면 ∞.", 0, [view({})]);
  for (let k = 0; k < n; k++) {
    const changed: string[] = [];
    const t: Record<string, Tone> = {};
    for (let i = 0; i < n; i++) {
      t[key(i, k)] = "cmp";
      t[key(k, i)] = "cmp";
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j]) {
          d[i][j] = d[i][k] + d[k][j];
          t[key(i, j)] = "cur";
          changed.push(`${i + 1}→${j + 1} = ${d[i][j]}`);
        }
    r.add(`${k + 1}번 정점을 거쳐 가면 더 빠른 길이 있나 모든 (i, j)를 확인해요: dist[i][${k + 1}] + dist[${k + 1}][j] < dist[i][j]? ${changed.length ? `줄어든 곳: ${changed.join(", ")}` : "줄어든 곳 없음"}.`, 2, [view(t, k)]);
  }
  r.add("거쳐 갈 정점 4개를 모두 시도했어요. 이제 표 전체가 모든 쌍의 최단 거리예요. 삼중 반복이라 O(N³), N ≤ 400 정도까지.", 3, [view({})]);
  return {
    id: "floyd",
    title: "플로이드–워셜: 모든 쌍의 최단 거리",
    intro: [
      "모든 도시에서 모든 도시까지의 최단 거리를 한 번에 표로 구해요.",
      "'1번 도시를 거쳐 가면 빨라지나?'를 모든 출발·도착 쌍에 대해 확인하고, 다음엔 2번, 3번… 을 거쳐 가는 경우를 차례로 확인해요. 코드는 반복문 세 줄이에요.",
    ],
    code: ["dist = 바로 가는 비용 (없으면 ∞)", "for k in 1..N:   # 거쳐 갈 정점 (맨 바깥!)", "    for i, j: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])", "print(dist)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 11-1
export function segmentTree(): Animation {
  const a = [5, 3, 7, 9, 6, 4, 1, 2];
  const n = a.length;
  const tree = Array<number>(2 * n).fill(0);
  for (let i = 0; i < n; i++) tree[n + i] = a[i];
  for (let i = n - 1; i >= 1; i--) tree[i] = tree[2 * i] + tree[2 * i + 1];
  const r = new Rec();
  const levels = (): ArrayView[] => [
    { kind: "array" as const, label: "1층 (전체 합)", items: [tree[1]], index: false },
    { kind: "array" as const, label: "2층", items: tree.slice(2, 4), index: false },
    { kind: "array" as const, label: "3층", items: tree.slice(4, 8), index: false },
    { kind: "array" as const, label: "맨 아래 = 원래 배열", items: tree.slice(8, 16) },
  ];
  const hl = (views: ReturnType<typeof levels>, nodes: number[], t: Tone) => {
    for (const x of nodes) {
      const lv = x >= 8 ? 3 : x >= 4 ? 2 : x >= 2 ? 1 : 0;
      const start = [1, 2, 4, 8][lv];
      views[lv] = { ...views[lv], tones: { ...(views[lv].tones ?? {}), [x - start]: t } };
    }
    return views;
  };
  r.add("이웃한 두 칸의 합을 위층에 적고, 그 위층 두 칸의 합을 또 위에 적어요. 맨 위는 전체 합이에요.", 0, levels());
  // update a[2] = 7 -> 1
  let x = n + 2;
  const path: number[] = [];
  tree[x] = 1;
  path.push(x);
  r.add("2번 칸의 값을 7에서 1로 바꿔요. 이 칸을 포함하는 위층 칸들만 고치면 돼요.", 2, hl(levels(), path, "cur"));
  while (x > 1) {
    x >>= 1;
    tree[x] = tree[2 * x] + tree[2 * x + 1];
    path.push(x);
    r.add(`한 층 위로: 두 아래 칸을 다시 더해 ${tree[x]}. 층이 log N개라 고치는 데 O(log N).`, 3, hl(levels(), path, "cur"));
  }
  // query [1, 6)
  const q: number[] = [];
  let lo = 1 + n;
  let hi = 6 + n;
  while (lo < hi) {
    if (lo & 1) q.push(lo++);
    if (hi & 1) q.push(--hi);
    lo >>= 1;
    hi >>= 1;
  }
  const sum = q.reduce((s, i) => s + tree[i], 0);
  r.add(`1번~5번 칸의 합을 물으면? 구간을 딱 덮는 칸 ${q.length}개만 더해요: ${q.map((i) => tree[i]).join(" + ")} = ${sum}. 하나씩 더하는 O(N) 대신 O(log N).`, 5, hl(levels(), q, "path"), { 답: sum });
  return {
    id: "segtree",
    title: "세그먼트 트리: 값이 바뀌는 구간 합",
    intro: [
      "누적 합은 값이 하나 바뀌면 뒤쪽을 전부 다시 계산해야 해요(O(N)). 값 바꾸기와 구간 합 질문이 섞여 10만 번씩 오면 너무 느려요.",
      "토너먼트 대진표처럼 두 칸씩 묶은 합을 층층이 적어 두면, 값 하나를 바꿀 땐 위로 올라가는 한 줄만, 구간 합은 몇 개의 큰 칸만 더하면 돼요. 둘 다 O(log N).",
    ],
    code: ["tree[i] = tree[2i] + tree[2i+1]  (아래에서 위로)", "값 바꾸기 (pos, val):", "    맨 아래 칸 바꾸고", "    위로 올라가며 다시 더하기", "구간 합 (l, r):", "    구간을 덮는 큰 칸들만 더하기"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 11-2
export function bitmaskDp(): Animation {
  const w = [
    [0, 10, 15, 20],
    [5, 0, 9, 10],
    [6, 13, 0, 12],
    [8, 8, 9, 0],
  ];
  const n = 4;
  const FULL = 1 << n;
  const INF = Infinity;
  const dp = Array.from({ length: FULL }, () => Array<number>(n).fill(INF));
  dp[1][0] = 0;
  const masks = Array.from({ length: FULL }, (_, m) => m).filter((m) => m & 1);
  const r = new Rec();
  const fmt = (x: number) => (x === INF ? "" : x);
  const view = (t: Record<string, Tone>) => ({
    kind: "table" as const,
    label: "dp[방문한 도시 집합][지금 도시] = 최소 비용 (집합은 비트: 4321)",
    cols: ["도시1", "도시2", "도시3", "도시4"],
    rows: masks.map((m) => ({ head: m.toString(2).padStart(n, "0"), cells: dp[m].map(fmt) })),
    tones: t,
  });
  r.add("도시 1에서 출발해요. '어떤 도시들을 방문했는지'를 4자리 이진수로 표현해요. 0001 = 도시 1만 방문.", 0, [view({ [key(0, 0)]: "done" })]);
  let shown = 0;
  for (const m of masks)
    for (let v = 0; v < n; v++) {
      if (dp[m][v] === INF) continue;
      const t: Record<string, Tone> = { [key(masks.indexOf(m), v)]: "cur" };
      const notes: string[] = [];
      for (let u = 0; u < n; u++) {
        if (m & (1 << u)) continue;
        const nm = m | (1 << u);
        const c = dp[m][v] + w[v][u];
        if (c < dp[nm][u]) {
          dp[nm][u] = c;
          t[key(masks.indexOf(nm), u)] = "path";
          notes.push(`도시${u + 1}(${c})`);
        }
      }
      if (notes.length && shown < 7) {
        shown++;
        r.add(`집합 ${m.toString(2).padStart(n, "0")}, 지금 도시${v + 1}(${dp[m][v]})에서 아직 안 간 도시로 한 칸 더: ${notes.join(", ")}.`, 2, [view(t)]);
      }
    }
  let best = INF;
  for (let v = 1; v < n; v++) best = Math.min(best, dp[FULL - 1][v] + w[v][0]);
  r.add(`모두 방문(1111)한 뒤 도시 1로 돌아오는 비용 중 최소 = ${best}. 순열로 풀면 N!, 비트 DP는 2ᴺ × N² (N = 16이면 약 1,700만).`, 3, [view({ [key(masks.length - 1, 1)]: "done", [key(masks.length - 1, 2)]: "done", [key(masks.length - 1, 3)]: "done" })], { 답: best });
  return {
    id: "bitdp",
    title: "비트마스크 DP: 외판원 순회",
    intro: [
      "모든 도시를 한 번씩 들르고 돌아오는 가장 싼 길을 찾아요. 순서를 전부 시도하면 N!가지라 N = 16이면 20조 가지예요.",
      "중요한 건 '어떤 도시들을 이미 들렀고, 지금 어디 있나'뿐이에요. 들른 도시 집합을 비트로 표현하면 상태가 2ᴺ × N개로 줄어요.",
    ],
    code: ["dp[0001][1] = 0", "for mask, v (작은 mask부터):", "    안 간 도시 u마다 dp[mask | u][u] = min(…, dp[mask][v] + w[v][u])", "답 = min(dp[1111][v] + w[v][1])"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 11-3
export function lisBisect(): Animation {
  const a = [10, 20, 10, 30, 20, 50, 40, 60];
  const tails: number[] = [];
  const r = new Rec();
  const v = (i: number, pos?: number, t: Tone = "cur") => [
    { kind: "array" as const, label: "수열", items: a, tones: i >= 0 ? { ...tones([[...Array(i).keys()], "dim"]), [i]: "cur" as Tone } : {}, pointers: i >= 0 ? [{ at: i, label: "i" }] : [] },
    { kind: "array" as const, label: "tails[k] = 길이 k+1짜리 증가 수열의 '가장 작은 끝값'", items: tails.length ? tails.slice() : ["—"], tones: pos !== undefined ? { [pos]: t } : {} },
  ];
  r.add("길이별로 '끝값이 가장 작은 증가 수열'의 끝값만 기억해요. 끝값이 작을수록 뒤에 더 많은 수를 붙일 수 있으니까요.", 0, v(-1));
  a.forEach((x, i) => {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    if (lo === tails.length) {
      tails.push(x);
      r.add(`${x}는 모든 끝값보다 커요. 가장 긴 수열 뒤에 붙여 길이 ${tails.length}!`, 3, v(i, lo, "path"), { 길이: tails.length });
    } else {
      const old = tails[lo];
      tails[lo] = x;
      r.add(`이분 탐색으로 ${x} 이상인 첫 칸(${lo}번, ${old})을 찾아 ${x}로 바꿔요. 길이 ${lo + 1}짜리의 끝값이 같거나 작아져 더 유리해져요.`, 4, v(i, lo, "cmp"), { 길이: tails.length });
    }
  });
  r.add(`tails의 길이 ${tails.length}가 가장 긴 증가 부분 수열의 길이예요. 수마다 이분 탐색 한 번, O(N log N). (tails 자체가 답 수열은 아니에요)`, 5, v(-1), { 답: tails.length });
  return {
    id: "lis",
    title: "LIS: 끝값 배열 + 이분 탐색",
    intro: [
      "수열에서 몇 개를 골라 점점 커지게 만들 때 가장 긴 길이를 구해요. 모든 앞 원소와 비교하는 DP는 O(N²)이라 N = 10만이면 느려요.",
      "길이마다 '가장 작은 끝값'만 기억하면, 새 수가 들어갈 자리는 이분 탐색으로 찾을 수 있어요.",
    ],
    code: ["tails = []", "for x in a:", "    k = bisect_left(tails, x)", "    k == len(tails)면 tails.append(x)", "    아니면 tails[k] = x", "print(len(tails))"],
    frames: r.frames,
  };
}
