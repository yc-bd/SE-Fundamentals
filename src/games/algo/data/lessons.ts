/** Lesson cards of topics 4-12. Topics 1-3 are in curriculum.ts. Every template is executed by verify:algo. */
import type { Lesson } from "./schema";

const code = (...l: string[]) => l.join("\n");

export const stack: Lesson = {
  points: [
    "스택은 나중에 넣은 것이 먼저 나와요. 파이썬에서는 리스트의 append와 pop이면 돼요. 둘 다 O(1)이에요.",
    "‘가장 최근 것’과 짝을 맞추는 문제에 써요. 괄호, 되돌리기, 방금 지운 글자의 앞 글자가 그래요.",
    "단조 스택은 ‘아직 답을 못 찾은 것’을 커지거나 작아지는 순서로 쌓아 둬요. 새 값이 답이 되는 것들을 맨 위부터 꺼내면 O(N)이에요.",
    "큐는 먼저 넣은 것이 먼저 나와요. 줄 서기, 차례로 처리하기, BFS에는 deque를 써요.",
  ],
  triggers: [
    { sign: "괄호, 짝이 되면 사라짐", use: "스택 맨 위와 비교하고 pop" },
    { sign: "오른쪽에서 처음 나오는 더 큰(작은) 값", use: "단조 스택에 위치 넣기" },
    { sign: "히스토그램, 양옆으로 어디까지 넓힐 수 있나", use: "단조 스택으로 막히는 위치 찾기" },
    { sign: "먼저 온 순서대로, 앞이 끝나야 뒤도", use: "deque로 만든 큐" },
  ],
  costs: [
    { what: "append · pop · a[-1]", time: "O(1)", space: "O(N)" },
    { what: "단조 스택으로 한 번 훑기", time: "O(N)", space: "O(N)" },
    { what: "deque의 popleft (list.pop(0)은 O(N))", time: "O(1)", space: "O(N)" },
  ],
  templates: [
    {
      title: "짝이 되면 없애기",
      code: code("s = 'baabaa'", "stack = []", "for c in s:", "    if stack and stack[-1] == c:", "        stack.pop()", "    else:", "        stack.append(c)", "print('모두 사라짐' if not stack else ''.join(stack))"),
      output: "모두 사라짐\n",
    },
    {
      title: "단조 스택: 오른쪽 첫 번째 큰 수",
      code: code("a = [3, 5, 2, 7]", "ans = [-1] * len(a)", "stack = []  # 답을 기다리는 위치", "for i, x in enumerate(a):", "    while stack and a[stack[-1]] < x:", "        ans[stack.pop()] = x", "    stack.append(i)", "print(ans)"),
      output: "[5, 7, 7, -1]\n",
    },
  ],
  pitfalls: [
    "빈 스택에서 stack[-1]이나 pop()을 하면 IndexError가 나요. while stack and … 순서로 써요.",
    "거리나 위치를 답해야 하면 값이 아니라 위치를 넣어요. 값은 a[위치]로 언제든 볼 수 있어요.",
    "<와 <= 중 무엇으로 꺼낼지는 ‘같은 값도 답이 되나?’로 정해요.",
    "끝나고 스택에 남은 것도 확인해요. 안 닫힌 괄호이거나 답이 없는 것들이에요.",
  ],
};

export const binary: Lesson = {
  points: [
    "가운데를 보고 답이 없는 절반을 버려요. 10억 개도 30번이면 하나로 줄어요.",
    "값 찾기: 배열이 정렬되어 있어야 해요. 있는지, 몇 개인지는 bisect로 충분할 때가 많아요.",
    "답 찾기(파라메트릭 서치): 답 X를 정해 놓고 ‘X로 되나?’를 물어요. 어느 값부터 계속 되거나 계속 안 되면 그 경계를 이분 탐색해요.",
    "파라메트릭 서치의 시간은 (범위를 반으로 줄이는 횟수) × (한 번 확인하는 시간)이에요.",
  ],
  triggers: [
    { sign: "정렬된 배열에서 찾기, 질문이 많음", use: "이분 탐색 또는 bisect" },
    { sign: "~할 수 있는 최솟값 · 최댓값", use: "답을 이분 탐색 + 되는지 확인하는 함수" },
    { sign: "가장 짧은 거리의 최댓값, 가장 큰 것의 최솟값", use: "파라메트릭 서치" },
    { sign: "답의 범위가 10억 이상", use: "하나씩 못 봐요. 이분 탐색을 먼저 의심" },
  ],
  costs: [
    { what: "이분 탐색 한 번", time: "O(log N)", space: "O(1)" },
    { what: "정렬한 뒤 질문 Q개", time: "O(N log N + Q log N)", space: "O(N)" },
    { what: "파라메트릭 서치 (확인이 O(N)일 때)", time: "O(N log 범위)", space: "O(1)" },
  ],
  templates: [
    {
      title: "값 찾기",
      code: code("a, x = [1, 3, 5, 8, 12], 8", "lo, hi = 0, len(a) - 1", "ans = -1", "while lo <= hi:", "    mid = (lo + hi) // 2", "    if a[mid] == x:", "        ans = mid", "        break", "    if a[mid] < x:", "        lo = mid + 1", "    else:", "        hi = mid - 1", "print(ans)"),
      output: "3\n",
    },
    {
      title: "되는 값 중 가장 큰 것 (랜선 자르기)",
      code: code("wires, need = [802, 743, 457, 539], 11", "lo, hi = 1, max(wires)", "ans = 0", "while lo <= hi:", "    mid = (lo + hi) // 2", "    if sum(w // mid for w in wires) >= need:  # mid로 되나?", "        ans = mid", "        lo = mid + 1  # 더 큰 값도 해 보기", "    else:", "        hi = mid - 1", "print(ans)"),
      output: "200\n",
    },
  ],
  pitfalls: [
    "lo = mid나 hi = mid로 쓰면 범위가 줄지 않아 끝나지 않을 수 있어요. 이 틀에서는 항상 mid + 1, mid - 1이에요.",
    "가장 큰 값을 찾으면 됐을 때 lo를, 가장 작은 값을 찾으면 됐을 때 hi를 움직여요. 반대로 쓰기 쉬워요.",
    "hi가 진짜 답보다 작으면 절대 못 찾아요. 답이 될 수 있는 가장 큰 값으로 넉넉히 잡아요.",
    "파라메트릭 서치에서 lo를 0으로 두면 0으로 나누는 에러가 날 수 있어요.",
  ],
};

export const heap: Lesson = {
  points: [
    "힙은 가장 작은 값을 바로 볼 수 있는 자료구조예요. h[0] 보기는 O(1), 넣고 빼기는 O(log N)이에요.",
    "값이 계속 들어오고 나가는데 매번 가장 작은(큰) 것이 필요할 때 써요. 한 번만 필요하면 정렬이나 min이 더 간단해요.",
    "가장 큰 K개는 크기 K인 최소 힙으로 관리해요. K개를 넘으면 가장 작은 것을 버려요.",
    "튜플을 넣으면 앞의 값부터 비교해요. (우선순위, 이름)처럼 넣어요.",
  ],
  triggers: [
    { sign: "가장 작은 것을 꺼내 바꾼 뒤 다시 넣기", use: "heapq 하나" },
    { sign: "K번째로 큰, 상위 K개", use: "크기 K인 최소 힙" },
    { sign: "들어올 때마다 가운데 값", use: "최대 힙 + 최소 힙" },
    { sign: "시작 시간순으로 보며 가장 빨리 끝나는 것", use: "정렬 + 끝나는 시간의 힙" },
  ],
  costs: [
    { what: "heappush · heappop", time: "O(log N)", space: "O(N)" },
    { what: "heapify (리스트를 힙으로)", time: "O(N)", space: "O(1)" },
    { what: "상위 K개 관리", time: "O(N log K)", space: "O(K)" },
  ],
  templates: [
    {
      title: "가장 큰 K개만 남기기",
      code: code("import heapq", "a, k = [4, 9, 1, 7, 8], 3", "h = []", "for x in a:", "    heapq.heappush(h, x)", "    if len(h) > k:", "        heapq.heappop(h)", "print(h[0], sorted(h))"),
      output: "7 [7, 8, 9]\n",
    },
    {
      title: "최대 힙: 부호 바꿔 넣기",
      code: code("import heapq", "h = [-x for x in [3, 10, 5]]", "heapq.heapify(h)", "print(-heapq.heappop(h))", "heapq.heappush(h, -7)", "print(-h[0])"),
      output: "10\n7\n",
    },
  ],
  pitfalls: [
    "힙 리스트는 정렬된 리스트가 아니에요. 순서가 보장되는 건 h[0]뿐이에요.",
    "최대 힙은 넣을 때와 꺼낼 때 둘 다 부호를 바꿔요. 하나를 빼먹기 쉬워요.",
    "빈 힙에서 heappop을 하면 IndexError가 나요.",
    "힙 가운데 있는 값을 지우는 기능은 없어요. ‘지웠음’을 따로 적어 두고 맨 위에 왔을 때 버려요.",
  ],
};

export const trees: Lesson = {
  points: [
    "트리는 부모와 자식으로 이어진, 고리가 없는 그래프예요. 노드가 N개면 선은 N - 1개예요.",
    "재귀는 이렇게 생각해요. ‘왼쪽 답과 오른쪽 답을 이미 안다면 내 답은?’ 그리고 노드가 없을 때의 답을 정해요.",
    "아래에서 올라오는 값은 return으로(깊이, 크기, 합), 위에서 내려가는 값은 인자로(범위, 지금까지의 경로) 전해요.",
    "층마다 보는 문제는 BFS예요. 층을 시작할 때 큐에 있는 개수만큼 꺼내요.",
  ],
  triggers: [
    { sign: "깊이, 노드 수, 지름", use: "자식의 답을 합쳐 return하는 DFS" },
    { sign: "층별로, 가장 가까운 잎", use: "deque로 BFS" },
    { sign: "이진 탐색 트리", use: "중위 순회가 정렬된 순서, 또는 범위를 들고 내려가기" },
    { sign: "부모가 안 정해진 트리 (선만 주어짐)", use: "인접 리스트 + 온 쪽으로 돌아가지 않기" },
  ],
  costs: [
    { what: "모든 노드 한 번씩 보기", time: "O(N)", space: "O(깊이)" },
    { what: "층별로 보기 (BFS)", time: "O(N)", space: "O(가장 넓은 층)" },
    { what: "이진 탐색 트리에서 찾기", time: "O(깊이)", space: "O(1)" },
  ],
  templates: [
    {
      title: "선만 주어진 트리: 아래에 달린 노드 수",
      code: code("from collections import defaultdict", "edges = [(1, 2), (1, 3), (3, 4), (3, 5)]", "g = defaultdict(list)", "for a, b in edges:", "    g[a].append(b)", "    g[b].append(a)", "", "def size(v, parent):", "    total = 1", "    for u in g[v]:", "        if u != parent:", "            total += size(u, v)", "    return total", "", "print(size(1, 0), size(3, 1))"),
      output: "5 3\n",
    },
    {
      title: "세 가지 순회",
      code: code("child = {1: (2, 3), 2: (4, 5), 3: (0, 6), 4: (0, 0), 5: (0, 0), 6: (0, 0)}", "pre, mid, post = [], [], []", "", "def go(v):", "    if v == 0:", "        return", "    left, right = child[v]", "    pre.append(v)", "    go(left)", "    mid.append(v)", "    go(right)", "    post.append(v)", "", "go(1)", "print(pre)", "print(mid)", "print(post)"),
      output: "[1, 2, 4, 5, 3, 6]\n[4, 2, 5, 1, 3, 6]\n[4, 5, 2, 6, 3, 1]\n",
    },
  ],
  pitfalls: [
    "재귀 깊이가 약 1,000을 넘으면 RecursionError가 나요. 한 줄로 긴 트리라면 sys.setrecursionlimit을 늘리거나 스택으로 바꿔요.",
    "한쪽 자식만 있는 노드에서 ‘가장 얕은 깊이’를 min으로 구하면 없는 쪽의 0이 뽑혀요.",
    "선만 주어진 트리에서 부모를 넘기지 않으면 왔던 길로 되돌아가 끝나지 않아요.",
    "이진 탐색 트리는 바로 아래 자식만이 아니라 왼쪽 아래 전부, 오른쪽 아래 전부가 조건이에요.",
  ],
};

export const graphs: Lesson = {
  points: [
    "BFS는 가까운 칸부터 봐요. 한 번 움직이는 비용이 모두 같으면 처음 닿은 거리가 최단 거리예요.",
    "이어진 덩어리를 세거나 갈 수 있는지만 보면 DFS와 BFS 둘 다 돼요. 파이썬에서는 재귀 제한이 없는 BFS가 안전해요.",
    "격자는 칸이 노드이고 옆 칸으로 가는 길이 선이에요. 범위 확인 → 갈 수 있는지 → 처음인지 순서로 봐요.",
    "여러 곳에서 동시에 퍼지면 시작점을 처음부터 전부 큐에 넣어요.",
  ],
  triggers: [
    { sign: "최단 거리, 최소 이동 횟수", use: "BFS + dist 배열" },
    { sign: "이어진 덩어리의 개수나 크기", use: "안 간 칸마다 탐색 시작" },
    { sign: "동시에 퍼진다, 며칠 뒤", use: "시작점이 여러 개인 BFS" },
    { sign: "칸이나 길마다 비용이 다르다", use: "BFS가 아니라 다익스트라 (심화)" },
  ],
  costs: [
    { what: "격자 BFS · DFS", time: "O(N × M)", space: "O(N × M)" },
    { what: "인접 리스트 (노드 V, 선 E)", time: "O(V + E)", space: "O(V + E)" },
    { what: "인접 행렬", time: "O(V²)", space: "O(V²)" },
  ],
  templates: [
    {
      title: "격자 BFS: 최단 거리",
      code: code("from collections import deque", "g = ['1011', '1110', '0111']", "n, m = len(g), len(g[0])", "dist = [[-1] * m for _ in range(n)]", "dist[0][0] = 0", "q = deque([(0, 0)])", "while q:", "    r, c = q.popleft()", "    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):", "        nr, nc = r + dr, c + dc", "        if 0 <= nr < n and 0 <= nc < m and g[nr][nc] == '1' and dist[nr][nc] == -1:", "            dist[nr][nc] = dist[r][c] + 1", "            q.append((nr, nc))", "print(dist[n - 1][m - 1])"),
      output: "5\n",
    },
    {
      title: "이어진 덩어리 세기 (스택 DFS)",
      code: code("from collections import defaultdict", "n, edges = 5, [(1, 2), (2, 3), (4, 5)]", "g = defaultdict(list)", "for a, b in edges:", "    g[a].append(b)", "    g[b].append(a)", "seen = set()", "count = 0", "for s in range(1, n + 1):", "    if s in seen:", "        continue", "    count += 1", "    seen.add(s)", "    stack = [s]", "    while stack:", "        v = stack.pop()", "        for u in g[v]:", "            if u not in seen:", "                seen.add(u)", "                stack.append(u)", "print(count)"),
      output: "2\n",
    },
  ],
  pitfalls: [
    "방문 표시는 큐에 넣을 때 해요. 꺼낼 때 하면 같은 칸이 여러 번 들어가 시간과 메모리가 터져요.",
    "격자를 [[0] * m] * n으로 만들면 모든 줄이 같은 리스트예요. [[0] * m for _ in range(n)]으로 만들어요.",
    "0 <= nr < n을 빼먹으면 -1이 맨 뒤 칸을 가리켜 에러 없이 틀려요.",
    "양방향 길인데 한쪽만 넣기 쉬워요. g[a]와 g[b]에 모두 넣어요.",
  ],
};

export const backtracking: Lesson = {
  points: [
    "모든 경우를 만들어 보되, 안 되는 길은 일찍 그만둬요. 고르기 → 들어가기 → 되돌리기가 한 묶음이에요.",
    "순서가 상관없으면(조합) start부터, 순서가 중요하면(순열) used로 표시하며 처음부터 골라요.",
    "N을 먼저 봐요. 순열은 N이 8~10, 묶음 고르기는 20 정도까지가 한계예요.",
    "가지치기는 ‘여기서 더 가도 답이 될 수 없다’를 빨리 아는 거예요. 정렬해 두면 한 번에 끊기 쉬워요.",
  ],
  triggers: [
    { sign: "모든 조합 · 경우를 출력", use: "백트래킹" },
    { sign: "N ≤ 8~10 + 순서 정하기", use: "순열: used 배열 또는 permutations" },
    { sign: "N ≤ 20 + 고를지 말지", use: "묶음: 2^N가지" },
    { sign: "조건을 지키며 하나씩 놓기 (N-Queen, 스도쿠)", use: "놓을 수 있는지 확인 + 되돌리기" },
  ],
  costs: [
    { what: "묶음 고르기", time: "O(2^N)", space: "O(N)" },
    { what: "순열", time: "O(N!)", space: "O(N)" },
    { what: "N개에서 K개 고르기", time: "O(nCk)", space: "O(K)" },
  ],
  templates: [
    {
      title: "조합: start부터 고르기",
      code: code("a, k = [1, 2, 3, 4], 2", "path = []", "", "def go(start):", "    if len(path) == k:", "        print(*path)", "        return", "    for i in range(start, len(a)):", "        path.append(a[i])", "        go(i + 1)", "        path.pop()", "", "go(0)"),
      output: "1 2\n1 3\n1 4\n2 3\n2 4\n3 4\n",
    },
    {
      title: "순열: used로 표시하기",
      code: code("a = [1, 2, 3]", "used = [False] * len(a)", "path = []", "", "def go():", "    if len(path) == len(a):", "        print(*path)", "        return", "    for i in range(len(a)):", "        if not used[i]:", "            used[i] = True", "            path.append(a[i])", "            go()", "            path.pop()", "            used[i] = False", "", "go()"),
      output: "1 2 3\n1 3 2\n2 1 3\n2 3 1\n3 1 2\n3 2 1\n",
    },
    {
      title: "라이브러리로 짧게",
      code: code("from itertools import combinations, permutations, product", "print(list(combinations([1, 2, 3], 2)))", "print(len(list(permutations([1, 2, 3]))))", "print(len(list(product('+-', repeat=3))))"),
      output: "[(1, 2), (1, 3), (2, 3)]\n6\n8\n",
    },
  ],
  pitfalls: [
    "되돌리기를 빼먹으면 다음 경우가 앞의 흔적을 안고 시작해요. 넣은 줄과 빼는 줄을 짝으로 먼저 적어요.",
    "답에 path를 그대로 넣으면 나중에 함께 바뀌어요. path[:]로 복사해요.",
    "조합에서 go(start + 1)로 쓰면 같은 것을 또 골라요. go(i + 1)이에요.",
    "함수 안에서 바깥의 숫자 변수를 바꾸려면 global이 필요해요. 리스트에 append하는 건 괜찮아요.",
  ],
};

export const dp: Lesson = {
  points: [
    "같은 작은 문제를 여러 번 푸는 재귀라면, 답을 적어 두고 다시 써요. 그게 DP예요.",
    "순서: ① dp[i]의 뜻을 한 문장으로 ② 마지막 선택으로 나눠 점화식 ③ 가장 작은 답(초기값) ④ 채우는 순서.",
    "‘마지막에 무엇을 했나?’를 물으면 점화식이 나와요. 마지막 집을 골랐나, 마지막 동전은 무엇인가, 어느 칸에서 왔나.",
    "상태가 하나면 1차원(위치, 금액), 둘이면 2차원(두 문자열, 격자, 물건과 무게)이에요.",
  ],
  triggers: [
    { sign: "경우의 수, 최솟값 · 최댓값 + 선택이 이어짐", use: "DP를 의심하고 dp의 뜻부터 적기" },
    { sign: "N개를 골라 합이나 무게 맞추기", use: "배낭: dp[무게]" },
    { sign: "격자에서 오른쪽 · 아래로만", use: "dp[r][c] = 위 + 왼쪽 (또는 min · max)" },
    { sign: "두 문자열 비교", use: "dp[i][j] = 앞 i글자와 앞 j글자의 답" },
    { sign: "답을 1,000,000,007로 나눈 나머지", use: "경우의 수 DP" },
  ],
  costs: [
    { what: "시간", time: "상태의 수 × 상태 하나를 구하는 시간", space: "상태의 수" },
    { what: "배낭 (물건 N개, 무게 W)", time: "O(N × W)", space: "O(W)" },
    { what: "두 문자열", time: "O(N × M)", space: "O(N × M)" },
  ],
  templates: [
    {
      title: "0/1 배낭: 하나씩만 쓸 때는 뒤에서부터",
      code: code("items = [(6, 13), (4, 8), (3, 6), (5, 12)]  # (무게, 값)", "W = 7", "dp = [0] * (W + 1)  # dp[w] = 무게 w 이하로 담을 때의 최대 값", "for weight, value in items:", "    for w in range(W, weight - 1, -1):", "        dp[w] = max(dp[w], dp[w - weight] + value)", "print(dp[W])"),
      output: "14\n",
    },
    {
      title: "재귀 + 메모",
      code: code("from functools import lru_cache", "", "@lru_cache(maxsize=None)", "def ways(n):  # 1칸이나 2칸씩 올라 n번째 계단에 가는 방법", "    if n <= 1:", "        return 1", "    return ways(n - 1) + ways(n - 2)", "", "print(ways(50))"),
      output: "20365011074\n",
    },
  ],
  pitfalls: [
    "코드부터 쓰지 말고 dp[i]의 뜻을 말로 적어요. 뜻이 흐리면 초기값과 답의 위치가 어긋나요.",
    "배낭에서 물건을 하나씩만 쓸 때 무게를 앞에서부터 돌면 같은 물건을 여러 번 써요.",
    "최솟값 DP는 0이 아니라 무한대로 시작해요. 만들 수 없는 경우도 따로 확인해요.",
    "lru_cache 재귀도 깊이가 약 1,000을 넘으면 멈춰요. N이 크면 반복문으로 채워요.",
  ],
};

export const greedy: Lesson = {
  points: [
    "지금 가장 좋아 보이는 것을 고르고 되돌아보지 않아요. 빠르지만, 맞는 이유가 있어야 해요.",
    "확인하는 법: ‘최적의 답에서 내 선택으로 바꿔도 손해가 없나?’ 바꿔도 괜찮으면 그리디예요.",
    "대개 정렬로 시작해요. 무엇을 기준으로 정렬할지가 풀이의 전부일 때가 많아요. 회의는 끝나는 시간, 마감은 마감일이에요.",
    "작은 반례를 두세 개 만들어 보고, 깨지면 DP나 완전 탐색으로 바꿔요.",
  ],
  triggers: [
    { sign: "겹치지 않게 가장 많이 고르기", use: "끝나는 시간으로 정렬" },
    { sign: "둘씩 짝지어 최소 개수", use: "정렬 + 양 끝 투 포인터" },
    { sign: "끝까지 갈 수 있나, 최소 몇 번", use: "갈 수 있는 가장 먼 곳 갱신" },
    { sign: "연속 구간의 최대 합", use: "모은 합이 음수면 버리기" },
    { sign: "지나온 것 중 가장 좋은 것을 나중에 쓰기", use: "그리디 + 힙" },
  ],
  costs: [
    { what: "정렬한 뒤 한 번 훑기", time: "O(N log N)", space: "O(N)" },
    { what: "정렬 없이 한 번 훑기", time: "O(N)", space: "O(1)" },
    { what: "힙과 함께", time: "O(N log N)", space: "O(N)" },
  ],
  templates: [
    {
      title: "겹치지 않게 회의 가장 많이 넣기",
      code: code("meetings = [(1, 4), (3, 5), (0, 6), (5, 7), (8, 11)]", "meetings.sort(key=lambda m: (m[1], m[0]))  # 끝나는 시간, 시작 시간", "end = count = 0", "for s, e in meetings:", "    if s >= end:", "        count += 1", "        end = e", "print(count)"),
      output: "3\n",
    },
    {
      title: "그리디 + 힙: 연료가 모자랄 때 지나온 곳 중 가장 큰 것 쓰기",
      code: code("import heapq", "stations = [(4, 4), (5, 2), (11, 5), (15, 10)]  # (위치, 연료)", "goal, fuel = 25, 10", "h = []", "stops = 0", "for pos, gas in stations + [(goal, 0)]:", "    while fuel < pos and h:", "        fuel += -heapq.heappop(h)", "        stops += 1", "    if fuel < pos:", "        stops = -1", "        break", "    heapq.heappush(h, -gas)", "print(stops)"),
      output: "3\n",
    },
  ],
  pitfalls: [
    "동전은 큰 것부터 쓰는 게 항상 맞지 않아요. 1, 3, 4로 6을 만들면 틀려요. 동전끼리 배수일 때만 돼요.",
    "회의를 시작 시간이나 길이로 정렬하면 반례가 있어요. 끝나는 시간이에요.",
    "예제가 맞았다고 그리디가 맞는 건 아니에요. 완전 탐색과 작은 입력으로 비교해 봐요.",
    "시작과 끝이 같은 회의가 있으면 정렬 기준에 시작 시간도 넣어요.",
  ],
};

export const korean: Lesson = {
  points: [
    "국내 코테의 첫 문제는 대개 구현이에요. 어려운 알고리즘보다 긴 지문을 빠뜨리지 않고 옮기는 게 중요해요.",
    "지문의 규칙에 번호를 붙이고, 그 순서대로 주석을 먼저 적은 뒤 한 줄씩 코드로 바꿔요.",
    "격자 이동은 방향 배열 dr, dc와 방향 번호로 써요. 오른쪽으로 돌기는 (d + 1) % 4예요.",
    "기능마다 함수로 나누면 예제를 하나씩 확인하기 쉬워요. 한 번에 다 짜고 고치는 것보다 빨라요.",
  ],
  triggers: [
    { sign: "1초마다, 명령대로 움직인다", use: "시뮬레이션: 지문 순서 그대로 반복문" },
    { sign: "격자를 돌거나 회전", use: "방향 배열, zip(*g[::-1])" },
    { sign: "로그 · 시각 · 태그 같은 글자", use: "split으로 자르고 분 단위 숫자로 바꾸기" },
    { sign: "~가 많은 순, 같으면 ~순", use: "sort(key=lambda x: (-x[1], x[0]))" },
  ],
  costs: [
    { what: "격자 한 번 훑기 · 회전", time: "O(N × M)", space: "O(N × M)" },
    { what: "T초 시뮬레이션", time: "O(T × 한 번의 일)", space: "O(상태)" },
    { what: "모으기 + 정렬", time: "O(N log N)", space: "O(N)" },
  ],
  templates: [
    {
      title: "명령대로 움직이는 로봇",
      code: code("n, cmds = 5, 'GGRGGLG'", "dr = [0, 1, 0, -1]  # 오른쪽, 아래, 왼쪽, 위", "dc = [1, 0, -1, 0]", "r = c = d = 0", "for x in cmds:", "    if x == 'R':", "        d = (d + 1) % 4", "    elif x == 'L':", "        d = (d - 1) % 4", "    else:", "        nr, nc = r + dr[d], c + dc[d]", "        if 0 <= nr < n and 0 <= nc < n:", "            r, c = nr, nc", "print(r, c)"),
      output: "2 3\n",
    },
    {
      title: "표를 오른쪽으로 90도 돌리기",
      code: code("g = [[1, 2, 3], [4, 5, 6]]", "print([list(x) for x in zip(*g[::-1])])"),
      output: "[[4, 1], [5, 2], [6, 3]]\n",
    },
    {
      title: "시각을 분으로 바꾸고 여러 기준으로 정렬",
      code: code("logs = ['10:05 mina 3', '09:50 jun 3', '10:00 sora 5']", "rows = []", "for line in logs:", "    clock, name, score = line.split()", "    h, m = map(int, clock.split(':'))", "    rows.append((h * 60 + m, name, int(score)))", "rows.sort(key=lambda x: (-x[2], x[0]))  # 점수 높은 순, 같으면 이른 순", "print([x[1] for x in rows])"),
      output: "['sora', 'jun', 'mina']\n",
    },
  ],
  pitfalls: [
    "지문의 처리 순서를 바꾸면 예제는 맞아도 숨은 테스트에서 틀려요. 이동과 확인 중 무엇이 먼저인지 표시해 둬요.",
    "번호가 0부터인지 1부터인지, (줄, 칸)인지 (가로, 세로)인지 먼저 확인해요.",
    "글자로 읽은 수를 그대로 비교하면 \"9\" > \"10\"이에요. int로 바꿔요.",
    "동시에 일어나는 일은 새 표에 적은 뒤 한꺼번에 바꿔요. 원래 표를 고치며 읽으면 뒤의 칸이 영향을 받아요.",
  ],
};
