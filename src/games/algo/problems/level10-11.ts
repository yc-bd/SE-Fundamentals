import type { Problem } from "../types";
import { MinHeap, lowerBound, reader, rng } from "../util";

type R = ReturnType<typeof rng>;

/** Random connected-ish weighted graph: a random tree plus extra edges. */
function randomEdges(r: R, n: number, m: number, maxW: number, connected: boolean): [number, number, number][] {
  const edges: [number, number, number][] = [];
  if (connected) for (let v = 2; v <= n && edges.length < m; v++) edges.push([r.int(1, v - 1), v, r.int(1, maxW)]);
  while (edges.length < m) edges.push([r.int(1, n), r.int(1, n), r.int(1, maxW)]);
  return edges;
}

/* ------------------------------------------------------------------ */
/* Level 10 · 그래프 심화                                               */
/* ------------------------------------------------------------------ */

const dijkstra: Problem = {
  id: "10-1",
  level: 10,
  title: "최단 경로 (다익스트라)",
  tags: ["다익스트라", "우선순위 큐", "힙"],
  concept: {
    title: "다익스트라 알고리즘",
    body: [
      "간선마다 길이가 다르면 BFS로는 최단 거리를 못 구해요. 간선 길이가 모두 0 이상이면 다익스트라를 써요.",
      "아이디어: '아직 확정되지 않은 정점 중 거리가 가장 짧은 정점'은 더 짧아질 수 없으니 확정해요. 그 정점에서 나가는 간선으로 이웃의 거리를 줄여요(완화).",
      "가장 짧은 정점을 빨리 꺼내려고 힙(heapq)을 써요. 힙에는 (거리, 정점)을 넣고, 꺼낸 거리가 기록된 거리보다 크면 '옛날 정보'라서 건너뛰어요.",
      "시간 O((V + E) log E). 음수 간선이 있으면 다익스트라는 틀려요(벨만-포드 필요).",
    ],
    code: `import heapq\ndist[s] = 0\npq = [(0, s)]\nwhile pq:\n    d, u = heapq.heappop(pq)\n    if d > dist[u]: continue      # 옛날 정보\n    for v, w in adj[u]:\n        if d + w < dist[v]:\n            dist[v] = d + w\n            heapq.heappush(pq, (dist[v], v))`,
  },
  statement: [
    "정점 N개, 방향 간선 M개인 그래프와 시작 정점 S가 주어집니다. S에서 각 정점까지의 최단 거리를 구하세요.",
    "1번 정점부터 N번 정점까지 차례대로 한 줄에 하나씩 출력하고, 갈 수 없는 정점은 −1을 출력합니다.",
  ],
  input: ["첫째 줄에 N, M, S가 주어집니다.", "다음 M개의 줄에 u, v, w가 주어집니다. u에서 v로 가는 길이 w의 간선입니다. 같은 두 정점 사이에 간선이 여러 개 있을 수 있습니다."],
  output: ["N개의 줄에 최단 거리(갈 수 없으면 −1)를 출력합니다."],
  constraints: ["1 ≤ N ≤ 20,000", "0 ≤ M ≤ 100,000", "1 ≤ w ≤ 10,000"],
  examples: [
    { input: "5 6 1\n1 2 2\n1 3 3\n2 3 4\n2 4 5\n3 4 6\n5 1 1\n", output: "0\n2\n3\n7\n-1\n" },
  ],
  hints: [
    "간선 길이가 제각각이니 BFS는 안 돼요. '지금 가장 가까운 정점부터 확정'하는 방법을 떠올리세요.",
    "heapq에 (거리, 정점)을 넣고 꺼내세요. 꺼낸 거리가 dist[정점]보다 크면 이미 더 짧은 길로 처리된 것이니 건너뛰세요.",
    "INF = float('inf')\ndist = [INF] * (n + 1)\ndist[s] = 0\npq = [(0, s)]\nwhile pq:\n    d, u = heapq.heappop(pq)\n    if d > dist[u]: continue\n    for v, w in adj[u]:\n        nd = d + w\n        if nd < dist[v]:\n            dist[v] = nd\n            heapq.heappush(pq, (nd, v))",
  ],
  solution: {
    explain: [
      "힙에서 꺼낸 정점 u의 거리 d는 확정된 최단 거리예요. 음수 간선이 없으니 다른 길로 돌아와도 더 짧아질 수 없어요.",
      "u의 이웃 v에 대해 d + w가 더 짧으면 갱신하고 힙에 넣어요. 같은 정점이 힙에 여러 번 들어갈 수 있지만, 'd > dist[u]'면 버리면 돼요.",
      "입력·출력이 많으니 sys.stdin으로 한 번에 읽고 '\\n'.join으로 출력하세요.",
    ],
    code: `import sys, heapq\ndata = sys.stdin.buffer.read().split()\nn, m, s = int(data[0]), int(data[1]), int(data[2])\nadj = [[] for _ in range(n + 1)]\nidx = 3\nfor _ in range(m):\n    u, v, w = int(data[idx]), int(data[idx + 1]), int(data[idx + 2])\n    idx += 3\n    adj[u].append((v, w))\n\nINF = float("inf")\ndist = [INF] * (n + 1)\ndist[s] = 0\npq = [(0, s)]\nwhile pq:\n    d, u = heapq.heappop(pq)\n    if d > dist[u]:\n        continue\n    for v, w in adj[u]:\n        nd = d + w\n        if nd < dist[v]:\n            dist[v] = nd\n            heapq.heappush(pq, (nd, v))\n\nprint("\\n".join(str(d) if d < INF else "-1" for d in dist[1:]))`,
    complexity: "O((N + M) log M)",
    pitfalls: ["'if d > dist[u]: continue'를 빼면 같은 정점을 여러 번 처리해 느려져요.", "방문 체크를 힙에 넣을 때 하면 더 짧은 경로를 놓쳐요."],
  },
  starter: `import sys, heapq\ninput = sys.stdin.readline\n\nn, m, s = map(int, input().split())\nadj = [[] for _ in range(n + 1)]\nfor _ in range(m):\n    u, v, w = map(int, input().split())\n    adj[u].append((v, w))\n# 다익스트라로 s에서 각 정점까지의 최단 거리를 출력하세요 (갈 수 없으면 -1)\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(101);
    const make = (n: number, m: number, maxW: number, connected: boolean) => {
      const es = randomEdges(r, n, m, maxW, connected);
      const s = r.int(1, n);
      return `${n} ${es.length} ${s}\n${es.map((e) => e.join(" ")).join("\n")}${es.length ? "\n" : ""}`;
    };
    return ["1 0 1\n", "3 1 2\n1 3 5\n", make(10, 20, 10, true), make(1000, 3000, 100, false), make(20000, 100000, 10000, true), make(20000, 100000, 3, true), make(20000, 30000, 10000, false)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const m = rd.int();
    const s = rd.int();
    const adj: [number, number][][] = Array.from({ length: n + 1 }, () => []);
    for (let i = 0; i < m; i++) {
      const u = rd.int();
      const v = rd.int();
      adj[u].push([v, rd.int()]);
    }
    const dist = new Float64Array(n + 1).fill(Infinity);
    dist[s] = 0;
    const pq = new MinHeap();
    pq.push([0, s]);
    while (pq.size) {
      const [d, u] = pq.pop()!;
      if (d > dist[u]) continue;
      for (const [v, w] of adj[u])
        if (d + w < dist[v]) {
          dist[v] = d + w;
          pq.push([dist[v], v]);
        }
    }
    const out: string[] = [];
    for (let i = 1; i <= n; i++) out.push(dist[i] === Infinity ? "-1" : String(dist[i]));
    return out.join("\n") + "\n";
  },
};

const topo: Problem = {
  id: "10-2",
  level: 10,
  title: "과목 수강 순서",
  tags: ["위상 정렬", "진입 차수", "우선순위 큐"],
  concept: {
    title: "위상 정렬 (Topological Sort)",
    body: [
      "'A를 들어야 B를 들을 수 있다' 같은 선후 관계는 방향 그래프 A → B로 나타내요. 위상 정렬은 모든 화살표가 앞에서 뒤로 향하도록 정점을 한 줄로 세우는 거예요.",
      "진입 차수(들어오는 화살표 수)가 0인 정점은 지금 바로 들을 수 있는 과목이에요. 하나 듣고 나면 그 과목에서 나가는 화살표를 지우고, 새로 0이 된 정점을 후보에 넣어요(칸 알고리즘).",
      "후보가 여러 개일 때 '번호가 가장 작은 것'을 고르려면 큐 대신 최소 힙을 써요.",
      "모든 정점을 꺼내지 못하고 후보가 바닥나면 사이클이 있는 거예요. 순환하는 선수 과목은 영원히 들을 수 없어요.",
    ],
    code: `heap = [v for v in range(1, n + 1) if indeg[v] == 0]\nheapq.heapify(heap)\nwhile heap:\n    u = heapq.heappop(heap)\n    order.append(u)\n    for v in adj[u]:\n        indeg[v] -= 1\n        if indeg[v] == 0:\n            heapq.heappush(heap, v)`,
  },
  statement: [
    "과목 N개와 선수 관계 M개가 주어집니다. 관계 (a, b)는 a를 들은 뒤에야 b를 들을 수 있다는 뜻입니다.",
    "모든 과목을 듣는 순서를 출력하세요. 가능한 순서가 여러 개라면, 들을 수 있는 과목 중 항상 번호가 가장 작은 과목부터 듣는 순서를 출력합니다. 모든 과목을 들을 수 없다면 −1을 출력합니다.",
  ],
  input: ["첫째 줄에 N과 M이 주어집니다.", "다음 M개의 줄에 a와 b가 주어집니다."],
  output: ["과목 번호를 공백으로 구분해 한 줄에 출력하거나, −1을 출력합니다."],
  constraints: ["1 ≤ N ≤ 50,000", "0 ≤ M ≤ 100,000", "a ≠ b"],
  examples: [
    { input: "4 3\n4 2\n3 1\n2 1\n", output: "3 4 2 1\n" },
    { input: "3 3\n1 2\n2 3\n3 1\n", output: "-1\n" },
  ],
  hints: [
    "지금 당장 들을 수 있는 과목은 '선수 과목이 하나도 남지 않은' 과목이에요. 들어오는 간선 수를 세어 두세요.",
    "진입 차수 0인 과목을 최소 힙에 넣고, 꺼낼 때마다 그 과목이 선수인 과목들의 차수를 1씩 줄이세요. 0이 되면 힙에 넣어요.",
    "if len(order) < n: print(-1)\nelse: print(' '.join(map(str, order)))",
  ],
  solution: {
    explain: [
      "칸 알고리즘: 진입 차수 0인 정점을 꺼내 결과에 붙이고, 그 정점이 가리키는 정점들의 진입 차수를 줄여요.",
      "'가장 작은 번호 먼저' 조건 때문에 일반 큐 대신 heapq를 써요. 그래도 O((N + M) log N)이라 충분히 빨라요.",
      "결과 길이가 N보다 짧으면 사이클 안의 정점들이 끝까지 진입 차수 0이 되지 못한 거예요.",
    ],
    code: `import sys, heapq\ninput = sys.stdin.readline\n\nn, m = map(int, input().split())\nadj = [[] for _ in range(n + 1)]\nindeg = [0] * (n + 1)\nfor _ in range(m):\n    a, b = map(int, input().split())\n    adj[a].append(b)\n    indeg[b] += 1\n\nheap = [v for v in range(1, n + 1) if indeg[v] == 0]\nheapq.heapify(heap)\norder = []\nwhile heap:\n    u = heapq.heappop(heap)\n    order.append(u)\n    for v in adj[u]:\n        indeg[v] -= 1\n        if indeg[v] == 0:\n            heapq.heappush(heap, v)\n\nprint(" ".join(map(str, order)) if len(order) == n else -1)`,
    complexity: "O((N + M) log N)",
    pitfalls: ["같은 관계가 두 번 주어지면 진입 차수도 두 번 세야 해요. 간선마다 그대로 더하면 자연스럽게 맞아요."],
  },
  starter: `import sys, heapq\ninput = sys.stdin.readline\n\nn, m = map(int, input().split())\nadj = [[] for _ in range(n + 1)]\nindeg = [0] * (n + 1)\nfor _ in range(m):\n    a, b = map(int, input().split())\n    adj[a].append(b)\n    indeg[b] += 1\n# 진입 차수 0인 과목부터, 작은 번호 우선으로 수강 순서를 출력하세요 (불가능하면 -1)\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(102);
    const dag = (n: number, m: number, cycle: boolean) => {
      const perm = Array.from({ length: n }, (_, i) => i + 1);
      for (let i = n - 1; i > 0; i--) {
        const j = r.int(0, i);
        [perm[i], perm[j]] = [perm[j], perm[i]];
      }
      const es: string[] = [];
      for (let k = 0; k < m; k++) {
        const i = r.int(0, n - 2);
        const j = r.int(i + 1, Math.min(n - 1, i + 50));
        es.push(`${perm[i]} ${perm[j]}`);
      }
      if (cycle && n >= 2) es.push(`${perm[n - 1]} ${perm[0]}`);
      return `${n} ${es.length}\n${es.join("\n")}${es.length ? "\n" : ""}`;
    };
    return ["1 0\n", "5 0\n", dag(10, 12, false), dag(10, 12, true), dag(1000, 3000, false), dag(50000, 100000, false), dag(50000, 99999, true)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const m = rd.int();
    const adj: number[][] = Array.from({ length: n + 1 }, () => []);
    const indeg = new Int32Array(n + 1);
    for (let i = 0; i < m; i++) {
      const a = rd.int();
      const b = rd.int();
      adj[a].push(b);
      indeg[b]++;
    }
    const heap = new MinHeap();
    for (let v = 1; v <= n; v++) if (indeg[v] === 0) heap.push([v, v]);
    const order: number[] = [];
    while (heap.size) {
      const [u] = heap.pop()!;
      order.push(u);
      for (const v of adj[u]) if (--indeg[v] === 0) heap.push([v, v]);
    }
    return order.length === n ? order.join(" ") + "\n" : "-1\n";
  },
};

const mst: Problem = {
  id: "10-3",
  level: 10,
  title: "도시 연결 비용 (최소 스패닝 트리)",
  tags: ["MST", "크루스칼", "유니온 파인드"],
  concept: {
    title: "크루스칼 + 유니온 파인드",
    body: [
      "모든 도시를 최소 비용으로 연결하는 간선 집합을 최소 스패닝 트리(MST)라고 해요. 정점이 N개면 간선은 정확히 N − 1개예요.",
      "크루스칼: 간선을 비용 순으로 정렬하고, 싼 간선부터 '사이클을 만들지 않으면' 고르는 그리디예요.",
      "사이클 판별은 유니온 파인드(Disjoint Set)로 해요. find(x)는 x가 속한 그룹의 대표, union(a, b)는 두 그룹 합치기. 두 끝점의 대표가 같으면 이미 연결돼 있으니 사이클이에요.",
      "경로 압축(find 중에 부모를 대표로 바로 연결)을 넣으면 거의 O(1)로 동작해요.",
    ],
    code: `parent = list(range(n + 1))\ndef find(x):\n    while parent[x] != x:\n        parent[x] = parent[parent[x]]   # 경로 압축\n        x = parent[x]\n    return x\n\nfor w, a, b in sorted(edges):\n    ra, rb = find(a), find(b)\n    if ra != rb:\n        parent[ra] = rb\n        total += w`,
  },
  statement: [
    "도시 N개와 도시 사이에 놓을 수 있는 도로 후보 M개(양방향, 비용 w)가 주어집니다. 모든 도시가 서로 오갈 수 있도록 도로를 골라 놓을 때 드는 최소 비용을 출력하세요.",
    "어떻게 골라도 모든 도시를 연결할 수 없다면 −1을 출력합니다.",
  ],
  input: ["첫째 줄에 N과 M이 주어집니다.", "다음 M개의 줄에 a, b, w가 주어집니다."],
  output: ["최소 비용 또는 −1을 출력합니다."],
  constraints: ["1 ≤ N ≤ 50,000", "0 ≤ M ≤ 100,000", "1 ≤ w ≤ 100,000"],
  examples: [
    { input: "4 5\n1 2 1\n2 3 4\n1 3 3\n3 4 2\n2 4 5\n", output: "6\n", note: "1-2(1) + 3-4(2) + 1-3(3) = 6" },
    { input: "3 1\n1 2 5\n", output: "-1\n" },
  ],
  hints: [
    "가장 싼 도로부터 놓되, 이미 연결된 두 도시를 다시 잇는 도로는 버리면 어떨까요?",
    "간선을 비용 순으로 정렬하고, 유니온 파인드로 두 도시가 같은 그룹인지 확인하세요. 다르면 합치고 비용을 더해요.",
    "고른 간선 수가 N − 1개가 되면 모두 연결된 거예요. 끝까지 N − 1개가 안 되면 −1.",
  ],
  solution: {
    explain: [
      "크루스칼은 '가장 싼 안전한 간선'을 계속 고르는 그리디예요. 사이클을 만들지 않는 가장 싼 간선은 항상 어떤 MST에 포함돼요.",
      "유니온 파인드로 두 정점이 이미 같은 그룹인지 거의 O(1)에 확인해요. 정렬이 O(M log M)으로 가장 큰 비용이에요.",
      "고른 간선이 N − 1개면 연결 성공, 아니면 연결되지 않은 도시가 있어요.",
    ],
    code: `import sys\ndata = sys.stdin.buffer.read().split()\nn, m = int(data[0]), int(data[1])\nedges = []\nfor i in range(m):\n    a, b, w = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])\n    edges.append((w, a, b))\nedges.sort()\n\nparent = list(range(n + 1))\ndef find(x):\n    while parent[x] != x:\n        parent[x] = parent[parent[x]]\n        x = parent[x]\n    return x\n\ntotal = used = 0\nfor w, a, b in edges:\n    ra, rb = find(a), find(b)\n    if ra != rb:\n        parent[ra] = rb\n        total += w\n        used += 1\n        if used == n - 1:\n            break\nprint(total if used == n - 1 else -1)`,
    complexity: "O(M log M)",
    pitfalls: ["경로 압축 없이 find를 하면 한쪽으로 긴 트리가 생겨 느려질 수 있어요.", "N = 1이면 간선 0개로 이미 연결돼 있어 답은 0이에요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, m = map(int, input().split())\nedges = []\nfor _ in range(m):\n    a, b, w = map(int, input().split())\n    edges.append((w, a, b))\n# 크루스칼로 최소 비용을 출력하세요 (연결 불가능하면 -1)\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(103);
    const make = (n: number, m: number, maxW: number, connected: boolean) => {
      const es = randomEdges(r, n, m, maxW, connected);
      return `${n} ${es.length}\n${es.map((e) => e.join(" ")).join("\n")}${es.length ? "\n" : ""}`;
    };
    return ["1 0\n", "2 0\n", make(10, 15, 10, true), make(1000, 2000, 100, true), make(1000, 600, 100, false), make(50000, 100000, 100000, true), make(50000, 100000, 2, true)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const m = rd.int();
    const edges: [number, number, number][] = [];
    for (let i = 0; i < m; i++) {
      const a = rd.int();
      const b = rd.int();
      edges.push([rd.int(), a, b]);
    }
    edges.sort((x, y) => x[0] - y[0]);
    const parent = Int32Array.from({ length: n + 1 }, (_, i) => i);
    const find = (x: number) => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }
      return x;
    };
    let total = 0;
    let used = 0;
    for (const [w, a, b] of edges) {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) {
        parent[ra] = rb;
        total += w;
        if (++used === n - 1) break;
      }
    }
    return `${used === n - 1 ? total : -1}\n`;
  },
};

/* ------------------------------------------------------------------ */
/* Level 11 · 최상급                                                    */
/* ------------------------------------------------------------------ */

const fenwick: Problem = {
  id: "11-1",
  level: 11,
  title: "값이 바뀌는 구간 합",
  tags: ["펜윅 트리", "세그먼트 트리"],
  concept: {
    title: "펜윅 트리 (Binary Indexed Tree)",
    body: [
      "누적 합(3단계)은 값이 바뀌면 배열 전체를 다시 만들어야 해서 O(N)이에요. 변경과 질문이 섞여 5만 번씩 오면 너무 느려요.",
      "펜윅 트리는 '변경'과 '앞에서부터의 합'을 둘 다 O(log N)에 해요. tree[i]는 i에서 i & −i(가장 낮은 1비트)만큼 앞까지의 합을 담아요.",
      "update(i, d): i에 d를 더하고 i += i & −i로 올라가며 반복. query(i): 합에 tree[i]를 더하고 i −= i & −i로 내려가며 반복. 구간 합은 query(r) − query(l − 1).",
      "세그먼트 트리로 풀어도 같아요. 세그먼트 트리는 최솟값·최댓값 같은 다른 연산에도 쓸 수 있어서 함께 알아 두면 좋아요.",
    ],
    code: `def update(i, d):\n    while i <= n:\n        tree[i] += d\n        i += i & -i\n\ndef query(i):          # a[1] + ... + a[i]\n    s = 0\n    while i > 0:\n        s += tree[i]\n        i -= i & -i\n    return s`,
  },
  statement: [
    "길이 N인 수열이 주어집니다. 다음 두 종류의 명령 Q개를 차례대로 처리하세요.",
    "1 i x: i번째 수를 x로 바꿉니다.",
    "2 l r: l번째부터 r번째 수까지의 합을 출력합니다.",
  ],
  input: ["첫째 줄에 N과 Q가 주어집니다.", "둘째 줄에 N개의 정수가 주어집니다.", "다음 Q개의 줄에 명령이 주어집니다."],
  output: ["2번 명령마다 답을 한 줄에 출력합니다."],
  constraints: ["1 ≤ N, Q ≤ 50,000", "−1,000,000 ≤ 각 수, x ≤ 1,000,000"],
  examples: [
    { input: "5 4\n1 2 3 4 5\n2 2 4\n1 3 10\n2 2 4\n2 1 5\n", output: "9\n16\n22\n" },
  ],
  hints: [
    "질문마다 구간을 더하면 O(NQ) = 25억이에요. 누적 합 배열은 값이 바뀔 때마다 다시 만들어야 하고요.",
    "펜윅 트리로 '한 칸에 d 더하기'와 '1~i 합'을 O(log N)에 처리하세요. 값을 x로 '바꾸는' 건 x − (현재 값)을 더하는 것과 같아요.",
    "a[i]를 따로 기억해 두세요:\nd = x - a[i]; a[i] = x; update(i, d)",
  ],
  solution: {
    explain: [
      "펜윅 트리는 인덱스의 이진수 끝자리 1(i & −i)을 이용해 구간을 log N개로 나눠 저장해요.",
      "변경 명령은 차이 d = x − a[i]를 update하고, a[i]를 x로 기록해요. 질문은 query(r) − query(l − 1).",
      "초기값을 update로 하나씩 넣어도 O(N log N)이라 충분해요.",
    ],
    code: `import sys\ndata = sys.stdin.buffer.read().split()\nn, q = int(data[0]), int(data[1])\na = [0] + [int(x) for x in data[2:2 + n]]\ntree = [0] * (n + 1)\n\ndef update(i, d):\n    while i <= n:\n        tree[i] += d\n        i += i & -i\n\ndef query(i):\n    s = 0\n    while i > 0:\n        s += tree[i]\n        i -= i & -i\n    return s\n\nfor i in range(1, n + 1):\n    update(i, a[i])\n\nout = []\np = 2 + n\nfor _ in range(q):\n    t, x, y = int(data[p]), int(data[p + 1]), int(data[p + 2])\n    p += 3\n    if t == 1:\n        update(x, y - a[x])\n        a[x] = y\n    else:\n        out.append(query(y) - query(x - 1))\nprint("\\n".join(map(str, out)))`,
    complexity: "O((N + Q) log N)",
    pitfalls: ["펜윅 트리는 1번 인덱스부터 써야 해요. 0에서는 i & −i가 0이라 무한 루프가 돼요.", "'x로 바꾸기'를 'x 더하기'로 처리하면 틀려요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, q = map(int, input().split())\na = [0] + list(map(int, input().split()))\n# 펜윅 트리(또는 세그먼트 트리)로 명령을 처리하세요\n`,
  timeLimitMs: 6000,
  tests: () => {
    const r = rng(111);
    const make = (n: number, q: number, v: number) => {
      const a = Array.from({ length: n }, () => r.int(-v, v));
      const cmds: string[] = [];
      for (let i = 0; i < q; i++) {
        if (r.next() < 0.5) cmds.push(`1 ${r.int(1, n)} ${r.int(-v, v)}`);
        else {
          const l = r.int(1, n);
          cmds.push(`2 ${l} ${r.int(l, n)}`);
        }
      }
      if (!cmds.some((c) => c.startsWith("2"))) cmds.push(`2 1 ${n}`);
      return `${n} ${cmds.length}\n${a.join(" ")}\n${cmds.join("\n")}\n`;
    };
    return [make(1, 3, 5), make(10, 20, 10), make(1000, 1000, 1e6), make(50000, 50000, 1e6), make(50000, 50000, 1)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const q = rd.int();
    const a = new Float64Array(n + 1);
    const tree = new Float64Array(n + 1);
    const update = (i: number, d: number) => {
      for (; i <= n; i += i & -i) tree[i] += d;
    };
    const query = (i: number) => {
      let s = 0;
      for (; i > 0; i -= i & -i) s += tree[i];
      return s;
    };
    for (let i = 1; i <= n; i++) {
      a[i] = rd.int();
      update(i, a[i]);
    }
    const out: number[] = [];
    for (let k = 0; k < q; k++) {
      const t = rd.int();
      const x = rd.int();
      const y = rd.int();
      if (t === 1) {
        update(x, y - a[x]);
        a[x] = y;
      } else out.push(query(y) - query(x - 1));
    }
    return out.join("\n") + "\n";
  },
};

const tsp: Problem = {
  id: "11-2",
  level: 11,
  title: "외판원 순회 (비트마스크 DP)",
  tags: ["비트마스크", "DP", "TSP"],
  concept: {
    title: "비트마스크 DP",
    body: [
      "도시 N개를 모두 한 번씩 방문하는 순서는 N!가지예요. N = 12면 4억 7천만 가지라 다 볼 수 없어요.",
      "하지만 '앞으로 최적으로 가려면' 필요한 정보는 '이미 방문한 도시 집합'과 '지금 있는 도시'뿐이에요. 방문 순서는 상관없어요.",
      "집합은 비트로 표현해요. 도시 i를 방문했으면 i번째 비트가 1. mask | (1 << i)는 i 추가, mask & (1 << i)는 i 포함 여부예요.",
      "dp[mask][i] = mask의 도시들을 방문하고 지금 i에 있을 때 최소 비용. 상태 2^N × N개, 전이 N개 → O(2^N × N²). N = 12면 약 59만 번이에요.",
    ],
    code: `dp[1][0] = 0                      # 0번 도시에서 출발\nfor mask in range(1 << n):\n    for i in range(n):\n        if dp[mask][i] == INF: continue\n        for j in range(n):\n            if mask & (1 << j) or w[i][j] == 0: continue\n            nm = mask | (1 << j)\n            dp[nm][j] = min(dp[nm][j], dp[mask][i] + w[i][j])`,
  },
  statement: [
    "도시 N개와 도시 사이의 이동 비용 W[i][j]가 주어집니다. 1번 도시에서 출발해 모든 도시를 정확히 한 번씩 방문하고 1번 도시로 돌아오는 순회 중 최소 비용을 출력하세요.",
    "W[i][j] = 0이면 i에서 j로 갈 수 없습니다. W[i][j]와 W[j][i]는 다를 수 있습니다. 순회가 불가능하면 −1을 출력합니다.",
  ],
  input: ["첫째 줄에 N이 주어집니다.", "다음 N개의 줄에 비용 행렬 W가 주어집니다."],
  output: ["최소 순회 비용 또는 −1을 출력합니다."],
  constraints: ["2 ≤ N ≤ 12", "0 ≤ W[i][j] ≤ 1,000,000", "W[i][i] = 0"],
  examples: [
    { input: "4\n0 10 15 20\n5 0 9 10\n6 13 0 12\n8 8 9 0\n", output: "35\n", note: "1 → 2 → 4 → 3 → 1 = 10 + 10 + 9 + 6" },
  ],
  hints: [
    "N!은 너무 커요. '어떤 도시들을 이미 방문했는지'와 '지금 어디 있는지'만 알면 남은 최적 경로는 똑같다는 점을 이용하세요.",
    "방문 집합을 비트마스크로 표현하고 dp[mask][i]를 채우세요. 출발 도시는 0번(입력의 1번)으로 고정하면 돼요.",
    "마지막에 full = (1 << n) − 1일 때 min(dp[full][i] + W[i][0]) (단, W[i][0] > 0)이 답이에요.",
  ],
  solution: {
    explain: [
      "순회는 원형이라 어디서 출발해도 같아요. 0번 도시 출발로 고정해 dp[1][0] = 0으로 시작해요.",
      "mask를 0부터 증가하는 순서로 돌면, 더 큰 mask로만 전이하므로 필요한 값이 항상 먼저 계산돼 있어요.",
      "모든 도시를 방문한 상태에서 0번으로 돌아가는 비용을 더해 최솟값을 구해요. 길이 없으면(0) 제외해요.",
      "파이썬은 루프가 느려서 dp[mask]가 INF인 i를 일찍 건너뛰는 게 중요해요.",
    ],
    code: `import sys\ndata = sys.stdin.read().split()\nn = int(data[0])\nw = [[int(data[1 + i * n + j]) for j in range(n)] for i in range(n)]\nINF = float("inf")\nfull = (1 << n) - 1\ndp = [[INF] * n for _ in range(1 << n)]\ndp[1][0] = 0\nfor mask in range(1, 1 << n):\n    if not mask & 1:\n        continue\n    row = dp[mask]\n    for i in range(n):\n        cur = row[i]\n        if cur == INF:\n            continue\n        wi = w[i]\n        for j in range(n):\n            if mask >> j & 1 or wi[j] == 0:\n                continue\n            nm = mask | (1 << j)\n            if cur + wi[j] < dp[nm][j]:\n                dp[nm][j] = cur + wi[j]\n\nans = INF\nfor i in range(1, n):\n    if w[i][0] and dp[full][i] + w[i][0] < ans:\n        ans = dp[full][i] + w[i][0]\nprint(ans if ans < INF else -1)`,
    complexity: "O(2^N × N²)",
    pitfalls: ["W[i][j] = 0을 '비용 0인 길'로 처리하면 틀려요.", "0번 비트가 없는 mask는 출발점을 거치지 않은 상태라 건너뛰어도 돼요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\nw = [list(map(int, input().split())) for _ in range(n)]\n# dp[mask][i]: mask를 방문하고 i에 있을 때 최소 비용\n`,
  timeLimitMs: 8000,
  tests: () => {
    const r = rng(112);
    const make = (n: number, maxW: number, blocked: number) => {
      const rows: string[] = [];
      for (let i = 0; i < n; i++) {
        const row: number[] = [];
        for (let j = 0; j < n; j++) row.push(i === j || r.next() < blocked ? 0 : r.int(1, maxW));
        rows.push(row.join(" "));
      }
      return `${n}\n${rows.join("\n")}\n`;
    };
    return ["2\n0 0\n5 0\n", "2\n0 3\n4 0\n", make(4, 10, 0), make(8, 100, 0.3), make(12, 1e6, 0), make(12, 1e6, 0.5), make(12, 10, 0.85)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const w = Array.from({ length: n }, () => Array.from({ length: n }, () => rd.int()));
    const full = (1 << n) - 1;
    const dp = Array.from({ length: 1 << n }, () => new Float64Array(n).fill(Infinity));
    dp[1][0] = 0;
    for (let mask = 1; mask <= full; mask += 2)
      for (let i = 0; i < n; i++) {
        const cur = dp[mask][i];
        if (cur === Infinity) continue;
        for (let j = 0; j < n; j++) {
          if ((mask >> j) & 1 || w[i][j] === 0) continue;
          const nm = mask | (1 << j);
          if (cur + w[i][j] < dp[nm][j]) dp[nm][j] = cur + w[i][j];
        }
      }
    let ans = Infinity;
    for (let i = 1; i < n; i++) if (w[i][0] && dp[full][i] + w[i][0] < ans) ans = dp[full][i] + w[i][0];
    return `${ans === Infinity ? -1 : ans}\n`;
  },
};

const lis: Problem = {
  id: "11-3",
  level: 11,
  title: "가장 긴 증가하는 부분 수열",
  tags: ["LIS", "이분 탐색", "DP 최적화"],
  concept: {
    title: "LIS를 O(N log N)에",
    body: [
      "기본 DP는 dp[i] = a[i]로 끝나는 LIS 길이 = 1 + max(dp[j]) (j < i, a[j] < a[i]). 이중 반복이라 O(N²)이고, N = 10만이면 너무 느려요.",
      "핵심 관찰: 길이가 k인 증가 수열들 중에서는 '마지막 값이 가장 작은 것'만 기억하면 충분해요. 끝이 작을수록 뒤에 이어 붙이기 쉬우니까요.",
      "tails[k] = 길이 k+1인 증가 수열의 가장 작은 끝 값. tails는 항상 정렬돼 있어서, 새 수 x가 들어갈 자리를 이분 탐색(bisect_left)으로 찾아 덮어쓰거나 끝에 붙여요.",
      "최종 tails의 길이가 LIS 길이예요. (tails 자체가 실제 LIS인 건 아니에요!)",
    ],
    code: `from bisect import bisect_left\ntails = []\nfor x in a:\n    k = bisect_left(tails, x)\n    if k == len(tails): tails.append(x)\n    else: tails[k] = x\nprint(len(tails))`,
  },
  statement: ["길이 N인 수열이 주어집니다. 순서를 유지한 채 몇 개를 골라 만들 수 있는, 순증가(앞보다 엄격하게 큰) 부분 수열의 최대 길이를 출력하세요."],
  input: ["첫째 줄에 N이 주어집니다.", "둘째 줄에 N개의 정수가 주어집니다."],
  output: ["가장 긴 증가하는 부분 수열의 길이를 출력합니다."],
  constraints: ["1 ≤ N ≤ 100,000", "−1,000,000,000 ≤ 각 수 ≤ 1,000,000,000"],
  examples: [
    { input: "8\n10 9 2 5 3 7 101 18\n", output: "4\n", note: "예: 2, 3, 7, 18" },
    { input: "4\n7 7 7 7\n", output: "1\n", note: "같은 값은 증가가 아니에요." },
  ],
  hints: [
    "O(N²) DP를 먼저 떠올려 보고, N이 10만이라 더 빨라야 한다는 걸 확인하세요.",
    "길이별로 '가장 작은 끝 값'만 저장한 배열 tails를 관리하세요. 이 배열은 항상 정렬돼 있어서 이분 탐색이 가능해요.",
    "순증가이므로 bisect_left를 써야 해요. bisect_right를 쓰면 같은 값이 이어 붙어서 '비감소' 수열의 길이가 나와요.",
  ],
  solution: {
    explain: [
      "x를 볼 때, x 이상인 첫 tails 원소를 x로 바꾸면 '같은 길이인데 끝이 더 작은' 수열로 개선돼요. x가 모두보다 크면 길이가 하나 늘어요.",
      "tails는 항상 순증가 상태를 유지하므로 bisect_left로 O(log N)에 위치를 찾을 수 있어요.",
      "SW마에스트로 같은 시험 후반부에서 'DP + 이분 탐색' 최적화는 자주 요구돼요.",
    ],
    code: `import sys\nfrom bisect import bisect_left\ninput = sys.stdin.readline\n\nn = int(input())\na = list(map(int, input().split()))\ntails = []\nfor x in a:\n    k = bisect_left(tails, x)\n    if k == len(tails):\n        tails.append(x)\n    else:\n        tails[k] = x\nprint(len(tails))`,
    complexity: "O(N log N)",
    pitfalls: ["bisect_right를 쓰면 7 7 7 7의 답이 4가 돼요.", "tails 배열을 LIS 자체로 출력하면 틀릴 수 있어요. 길이만 정확해요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\na = list(map(int, input().split()))\n# 가장 긴 (순)증가 부분 수열의 길이를 출력하세요\n`,
  timeLimitMs: 5000,
  tests: () => {
    const r = rng(113);
    const make = (n: number, lo: number, hi: number) => `${n}\n${Array.from({ length: n }, () => r.int(lo, hi)).join(" ")}\n`;
    const inc = (n: number) => `${n}\n${Array.from({ length: n }, (_, i) => i - 50000).join(" ")}\n`;
    return [make(1, 0, 0), make(10, 1, 5), make(1000, -1e9, 1e9), make(100000, -1e9, 1e9), make(100000, 0, 100), inc(100000)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const tails: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = rd.int();
      const k = lowerBound(tails, x);
      if (k === tails.length) tails.push(x);
      else tails[k] = x;
    }
    return `${tails.length}\n`;
  },
};

export const LEVEL_10_11: Problem[] = [dijkstra, topo, mst, fenwick, tsp, lis];
