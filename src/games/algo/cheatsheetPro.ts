/**
 * Practical / exam-ready Python coding-test cheatsheet ("실전" tab).
 * Strictly compact and memorization-focused, ordered by:
 *   1. 대부분이 헷갈리는 것 (silent bugs & traps)
 *   2. 암기하면 훨씬 쉬워지는 것 (high-leverage snippets)
 *   3. 어려운 것 (harder templates where hands freeze)
 */

export interface ProPair {
  left: string;
  right: string;
  note?: string;
}

export interface ProTrapRow {
  code: string;
  what: string;
  fix: string;
}

export interface ProSnippet {
  id: string;
  title: string;
  note?: string;
  code: string;
}

export interface ProSection {
  id: string;
  num: string;
  badge: string;
  title: string;
  subtitle: string;
  tone: "rose" | "amber" | "sky";
}

export const PRO_SECTIONS: ProSection[] = [
  {
    id: "pro-traps",
    num: "①",
    badge: "함정",
    title: "대부분이 헷갈리는 것",
    subtitle: "에러 없이 조용히 틀리는 코드만 모았습니다.",
    tone: "rose",
  },
  {
    id: "pro-memo",
    num: "②",
    badge: "암기",
    title: "암기하면 훨씬 쉬워지는 것",
    subtitle: "손이 먼저 나가도록 외워 두면 3초 컷.",
    tone: "amber",
  },
  {
    id: "pro-hard",
    num: "③",
    badge: "템플릿",
    title: "어려운 것",
    subtitle: "실전에서 한 줄 빼먹기 쉬운 핵심 뼈대.",
    tone: "sky",
  },
];

export const PRO_COPY_TRAPS: ProTrapRow[] = [
  { code: "b = a", what: "복사 아님 (같은 리스트 공유)", fix: "a[:] 또는 list(a)" },
  { code: "[[0] * m] * n", what: "같은 행 n개 참조 (한 칸 수정 → 전체 행 변경)", fix: "[[0] * m for _ in range(n)]" },
  { code: "res.append(path)", what: "나중에 pop() 하면 저장된 값도 비워짐", fix: "res.append(path[:])" },
  { code: "grid_copy = g[:]", what: "얕은 복사라 내부 행은 여전히 공유", fix: "[row[:] for row in g]" },
  { code: "def f(x, bag=[]):", what: "호출할 때마다 bag에 값이 계속 누적", fix: "bag=None; if bag is None: bag = []" },
];

export const PRO_QUICK_TRAPS: { title: string; items: string[] }[] = [
  {
    title: "음수 · 인덱스 · 경계",
    items: [
      "-7 // 2 == -4 (내림) vs int(-7 / 2) == -3 (0쪽 버림)",
      "len(a) / 2는 float → 인덱스는 항상 len(a) // 2",
      "range(l, r), a[l:r] 둘 다 r 미포함 (거꾸로 0까지: range(n-1, -1, -1))",
      "g[-1]은 에러가 아니라 마지막 행 → 반드시 0 <= nr < n and 0 <= nc < m",
      "격자에서 행(r)은 n, 열(c)은 m (비정사각형으로 꼭 확인)",
    ],
  },
  {
    title: "None 반환 · 타입 · 입력",
    items: [
      "a = a.sort() → a는 None (sort/reverse/append는 반환값 없음, 새 리스트는 sorted(a))",
      "문자열 숫자 비교: '9' > '10' → 받자마자 int() 변환",
      "sys.stdin.readline()은 '\\n' 포함 → 문자열은 .rstrip() 필수",
      "for x in a: 안에서 a.remove(x) 금지 → [x for x in a if keep(x)]",
      "백준은 print(), 프로그래머스는 return",
    ],
  },
];

export const PRO_HIDDEN_ON: ProTrapRow[] = [
  { code: "pop(0) / insert(0, x)", what: "뒤 원소 전부 밀기 O(N)", fix: "deque.popleft() / appendleft()" },
  { code: "반복문 안 x in list", what: "매번 처음부터 탐색 O(N)", fix: "set(a) 후 x in s (O(1))" },
  { code: "h[1], h[2] 조회", what: "힙은 h[0]만 최솟값 보장", fix: "heapq.heappop(h)로 꺼내기" },
  { code: "d[[1, 2]] = 3", what: "list는 해시 불가 (TypeError)", fix: "tuple (1, 2) 사용" },
  { code: "꺼낼 때 visited 표시", what: "같은 정점이 큐에 중복 폭발", fix: "큐에 넣는 순간 표시" },
];

export const PRO_CONFUSING_PAIRS: ProPair[] = [
  { left: "bisect_left(a, x): x 이상 첫 위치", right: "bisect_right(a, x): x 초과 첫 위치" },
  { left: "s.find(t): 없으면 -1", right: "s.index(t): 없으면 ValueError" },
  { left: "d.get(k, 0): 없으면 0", right: "d[k]: 없으면 KeyError" },
  { left: "any([]): False", right: "all([]): True" },
];

export const PRO_MEMO_SNIPPETS: ProSnippet[] = [
  {
    id: "memo-io",
    title: "빠른 입출력 & 필수 상수",
    code: `import sys
input = sys.stdin.readline
sys.setrecursionlimit(10**6)      # 재귀 깊이 1000 초과 대비

n = int(input())
a, b = map(int, input().split())
nums = list(map(int, input().split()))
s = input().rstrip()
data = sys.stdin.read().split()   # 줄 구조 상관없이 전체 토큰 (가장 빠름)
print("\\n".join(map(str, ans)))   # 다량 출력`,
  },
  {
    id: "memo-sort",
    title: "정렬 key & 2차원 조작",
    note: "두 원소를 붙여 비교해야 할 때만 from functools import cmp_to_key",
    code: `a.sort(key=lambda x: (-x[1], x[0]))       # 2번째 내림, 1번째 오름
min(range(n), key=lambda i: (s[i], i))    # 최소 인덱스 (동점 시 앞)
for i, x in enumerate(a, start=1): ...    # 1부터 번호
zip(*g)                                   # 열 단위 순회 / 전치
zip(a, a[1:])                             # 이웃한 쌍
[list(row) for row in zip(*g[::-1])]      # 시계 방향 90° 회전`,
  },
  {
    id: "memo-comp",
    title: "컴프리헨션 & 해시 집계",
    code: `[f(x) for x in a if cond(x)]              # 거르고 바꾸기
[x if x > 0 else 0 for x in a]            # 값만 치환 (else 필수)
[v for row in g for v in row]             # 2차원 → 1차원 (바깥→안쪽)
{w: i for i, w in enumerate(keys)}        # 값 → 인덱스 dict

from collections import Counter, defaultdict
cnt = Counter(a)                          # cnt.most_common(2), 없는 키는 0
g = defaultdict(list)                     # g[k].append(v) 바로 가능`,
  },
  {
    id: "memo-tools",
    title: "누적 합 · bisect · itertools · 문자",
    code: `from itertools import accumulate, permutations, combinations, product
p = [0, *accumulate(a)]                   # 구간 a[l:r] 합 = p[r] - p[l]

from bisect import bisect_left, bisect_right
bisect_right(a, R) - bisect_left(a, L)    # 정렬된 a에서 L <= x <= R 개수

chr((ord(ch) - ord('a') + k) % 26 + ord('a'))  # 소문자 k칸 밀기`,
  },
  {
    id: "memo-grid",
    title: "격자 · 그래프 · 최대 힙 뼈대",
    code: `dirs = [(-1, 0), (0, 1), (1, 0), (0, -1)] # 북 동 남 서 (시계 순서)
# 우회전 (d + 1) % 4 / 뒤돌기 (d + 2) % 4 / 좌회전 (d + 3) % 4

graph = [[] for _ in range(n + 1)]        # 정점 1~n 인접 리스트

import heapq
heapq.heappush(h, -x); mx = -heapq.heappop(h)  # 최대 힙 (- 부호 트릭)`,
  },
];

export const PRO_COMPLEXITY_PICK: { n: string; cost: string; strategy: string }[] = [
  { n: "≤ 10", cost: "O(N!)", strategy: "순열 · 완전 탐색" },
  { n: "≤ 20", cost: "O(2ᴺ)", strategy: "부분집합 · 비트마스크 · 백트래킹" },
  { n: "≤ 500", cost: "O(N³)", strategy: "플로이드–워셜 · 3중 반복" },
  { n: "≤ 5,000", cost: "O(N²)", strategy: "이중 반복 · 2차원 DP" },
  { n: "≤ 10⁵ ~ 10⁶", cost: "O(N log N) / O(N)", strategy: "정렬 · 이분 탐색 · 힙 · 투 포인터 · BFS/DFS" },
  { n: "≥ 10⁹", cost: "O(log N) / O(1)", strategy: "파라메트릭 서치 · 수학" },
];

export const PRO_HARD_TEMPLATES: ProSnippet[] = [
  {
    id: "hard-bs",
    title: "1. 파라메트릭 서치 (무한루프 방지)",
    note: "lo = mid면 (lo + hi + 1) // 2 올림, hi = mid면 그대로 내림",
    code: `# ok(mid)를 만족하는 최댓값
lo, hi = 0, max_val
while lo < hi:
    mid = (lo + hi + 1) // 2
    if ok(mid): lo = mid
    else: hi = mid - 1

# ok(mid)를 만족하는 최솟값
lo, hi = 0, max_val
while lo < hi:
    mid = (lo + hi) // 2
    if ok(mid): hi = mid
    else: lo = mid + 1`,
  },
  {
    id: "hard-tp",
    title: "2. 투 포인터 (양수 배열 전용)",
    note: "음수가 섞이면 '늘리면 합이 커진다'가 깨져 사용 불가",
    code: `l = total = 0
best = n + 1
for r in range(n):
    total += a[r]
    while total >= s:
        best = min(best, r - l + 1)
        total -= a[l]
        l += 1`,
  },
  {
    id: "hard-bfs",
    title: "3. BFS (최단 거리 · 상태 확장)",
    note: "가중치가 같을 때만 최단 거리. 추가 상태는 (r, c, used) 튜플로",
    code: `from collections import deque
dist = [-1] * (n + 1)
dist[start] = 0
q = deque([start])
while q:
    v = q.popleft()
    for w in graph[v]:
        if dist[w] == -1:
            dist[w] = dist[v] + 1
            q.append(w)`,
  },
  {
    id: "hard-dijkstra",
    title: "4. 다익스트라 (가중치 ≥ 0)",
    note: "★ if d > dist[v]: continue 빠지면 시간 초과",
    code: `import heapq
INF = float("inf")
dist = [INF] * (n + 1)
dist[start] = 0
h = [(0, start)]
while h:
    d, v = heapq.heappop(h)
    if d > dist[v]:
        continue
    for w, cost in graph[v]:
        nd = d + cost
        if nd < dist[w]:
            dist[w] = nd
            heapq.heappush(h, (nd, w))`,
  },
  {
    id: "hard-bt",
    title: "5. 백트래킹 (고르기 → 들어가기 → 되돌리기)",
    note: "★ 결과 저장 시 path[:] 복사 필수",
    code: `path, out = [], []
def go(start, total):
    if total == target:
        out.append(path[:])
        return
    for i in range(start, n):
        if total + a[i] > target: continue
        path.append(a[i])
        go(i + 1, total + a[i])
        path.pop()`,
  },
  {
    id: "hard-dp",
    title: "6. DP (1차원 0/1 배낭 · 탑다운 @cache)",
    note: "★ 1차원 배낭은 j를 역순으로 돌아야 같은 물건을 중복으로 안 넣음",
    code: `dp = [0] * (cap + 1)
for w, v in items:
    for j in range(cap, w - 1, -1):
        dp[j] = max(dp[j], dp[j - w] + v)

from functools import cache
@cache
def f(i): ...`,
  },
  {
    id: "hard-dsu-topo",
    title: "7. 유니온 파인드 & 위상 정렬",
    note: "위상 정렬 결과 길이 < n이면 사이클 존재",
    code: `# 유니온 파인드 (경로 압축)
parent = list(range(n + 1))
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def union(a, b):
    ra, rb = find(a), find(b)
    if ra != rb: parent[rb] = ra

# 위상 정렬 (진입 차수)
q = deque(v for v in range(1, n + 1) if indeg[v] == 0)
order = []
while q:
    v = q.popleft()
    order.append(v)
    for w in graph[v]:
        indeg[w] -= 1
        if indeg[w] == 0: q.append(w)`,
  },
];

export const PRO_GREEDY_CHECK: string[] = [
  "회의실 배정은 끝나는 시간 순 정렬: key=lambda x: (x[1], x[0])",
  "동전 단위가 배수 관계가 아니면(1, 3, 4원으로 6원) 그리디 실패 → DP",
  "확신 없으면 작은 입력에서 완전 탐색 결과와 직접 비교",
];

export const PRO_CHECKLIST: string[] = [
  "대량 입력: input = sys.stdin.readline, 문자열 .rstrip(), 숫자 int()",
  "저장하는 리스트는 복사본인가 (path[:], [row[:] for row in g])",
  "격자 경계 0 <= nr < n and 0 <= nc < m (비정사각형 확인)",
  "반복문 안 숨은 O(N) (pop(0), x in list, max(a)) 제거",
  "경계값: N = 1, 빈 결과, 모두 같은 값, 이상/초과 · 이하/미만",
  "출력 형식(공백 · 줄바꿈) / 프로그래머스는 return",
];
