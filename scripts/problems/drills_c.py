"""Level drills for levels 9-11 (DP · 그래프 심화 · 최상급)."""
from drills_a import IO, arr, lines, word

# ---------------------------------------------------------------- level 9

def g_stairs(r, big):
    n = r.randint(1, 100000 if big else 9)
    return lines(n, *arr(r, n, 1, 10000 if big else 9))


def g_tri(r, big):
    n = r.randint(1, 500 if big else 6)
    return lines(n, *[arr(r, i + 1, 0, 9999 if big else 9) for i in range(n)])


def g_coins(r, big):
    n = r.randint(1, 100 if big else 4)
    k = r.randint(1, 10000 if big else 15)
    coins = r.sample(range(1, max(n + 1, k // 3 + 2)), n)
    return lines([n, k], *coins)


def g_square(r, big):
    n, m = (r.randint(300, 500), r.randint(300, 500)) if big else (r.randint(1, 6), r.randint(1, 6))
    p = r.random() * 0.4 + 0.6
    return lines([n, m], *["".join("1" if r.random() < p else "0" for _ in range(m)) for _ in range(n)])


def g_palcut(r, big):
    n = r.randint(1, 1500 if big else 9)
    return word(r, n, "ab" if r.random() < 0.6 else "abc") + "\n"


def g_rgb(r, big):
    n = r.randint(2, 1000 if big else 6)
    return lines(n, *[arr(r, 3, 1, 1000 if big else 9) for _ in range(n)])


def g_delmax(r, big):
    n = r.randint(1, 100000 if big else 8)
    return lines(n, arr(r, n, -1000 if big else -6, 1000 if big else 6))


L9 = [
    dict(
        id="d9-1", level=9, title="계단 오르기 (세 칸 연속 금지)", kind="DP", tier="실버 3", group="dp", band=1,
        task="""
        계단 N칸마다 점수가 적혀 있어요. 한 번에 한 칸 또는 두 칸씩 오르고, 밟은 칸의 점수를 얻어요.
        연속한 세 칸을 모두 밟을 수는 없고(출발점은 칸이 아님), 마지막 칸은 반드시 밟아야 해요. 얻을 수 있는 점수의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 100,000), 다음 N줄에 점수 (1 ~ 10,000)",
        fmtOut="점수의 최댓값",
        answer=IO + """
        n = int(input())
        s = [0] + [int(input()) for _ in range(n)]
        # one[i]: i를 밟았고 i-1도 밟음, two[i]: i를 밟았고 i-1은 건너뜀
        one = [0] * (n + 1)
        two = [0] * (n + 1)
        for i in range(1, n + 1):
            one[i] = two[i - 1] + s[i]
            two[i] = (max(one[i - 2], two[i - 2]) if i >= 2 else 0) + s[i]
        print(max(one[n], two[n]))
        """,
        brute=IO + """
        n = int(input())
        s = [int(input()) for _ in range(n)]
        best = 0
        for m in range(1 << n):
            if not m >> (n - 1) & 1:
                continue
            steps = [i for i in range(n) if m >> i & 1]
            prev = -1
            ok = True
            for x in steps:
                if x - prev > 2:
                    ok = False
                prev = x
            if any(m >> i & 7 == 7 for i in range(n)):
                ok = False
            if ok:
                best = max(best, sum(s[i] for i in steps))
        print(best)
        """,
        gen=g_stairs,
        examples=["6\n10\n20\n15\n25\n10\n20\n", "1\n7\n"],
        hints=["'i번 칸을 밟았을 때'만으로는 부족해요. 바로 앞 칸을 밟았는지도 상태에 넣어요.", "one[i] = 앞 칸도 밟음 → 그 앞은 반드시 건너뜀: two[i-1] + s[i]. two[i] = 앞 칸 건너뜀: max(one[i-2], two[i-2]) + s[i].", "답은 마지막 칸의 두 상태 중 큰 값."],
    ),
    dict(
        id="d9-2", level=9, title="숫자 삼각형 내려가기", kind="DP", tier="실버 1", group="dp", band=1,
        task="""
        크기 N인 숫자 삼각형의 맨 위에서 출발해 한 줄씩 내려가요. 아래로 내려갈 때는 바로 아래 칸이나 그 오른쪽 칸으로만 갈 수 있어요.
        지난 수들의 합의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 500), 다음 N줄에 i번째 줄은 수 i개 (0 ~ 9,999)",
        fmtOut="합의 최댓값",
        answer=IO + """
        n = int(input())
        rows = [list(map(int, input().split())) for _ in range(n)]
        best = rows[-1][:]
        for i in range(n - 2, -1, -1):
            best = [rows[i][j] + max(best[j], best[j + 1]) for j in range(i + 1)]
        print(best[0])
        """,
        brute=IO + """
        n = int(input())
        t = [list(map(int, input().split())) for _ in range(n)]

        def go(i, j):
            if i == n:
                return 0
            return t[i][j] + max(go(i + 1, j), go(i + 1, j + 1))

        print(go(0, 0))
        """,
        gen=g_tri,
        examples=["5\n7\n3 8\n8 1 0\n2 7 4 4\n4 5 2 6 5\n", "1\n5\n"],
        hints=["위에서 내려가며 모든 경로를 보면 2^(N−1) 가지예요.", "아래에서 위로 올라오며 '이 칸에서 출발하면 얻는 최댓값'을 채우면 두 칸만 비교하면 돼요.", "best[j] = rows[i][j] + max(아래 best[j], best[j+1])."],
    ),
    dict(
        id="d9-3", level=9, title="동전으로 금액 만드는 방법 수", kind="DP (경우의 수 배낭)", tier="골드 5", group="dp", band=2,
        task="""
        서로 다른 동전 N종류를 각각 원하는 만큼 써서 K원을 만드는 방법의 수를 구하세요. 쓴 동전 구성이 같으면 순서가 달라도 같은 방법이에요.
        답이 크면 1,000,000,007로 나눈 나머지를 출력하세요.
        """,
        fmtIn="첫째 줄에 N K (1 ≤ N ≤ 100, 1 ≤ K ≤ 10,000), 다음 N줄에 동전 가치 (1 ~ 100,000)",
        fmtOut="방법의 수 (mod 1,000,000,007)",
        answer=IO + """
        n, k = map(int, input().split())
        MOD = 1_000_000_007
        dp = [1] + [0] * k
        for _ in range(n):
            c = int(input())
            for x in range(c, k + 1):
                dp[x] = (dp[x] + dp[x - c]) % MOD
        print(dp[k])
        """,
        brute=IO + """
        from functools import lru_cache
        n, k = map(int, input().split())
        cs = [int(input()) for _ in range(n)]

        @lru_cache(None)
        def f(i, left):
            if left == 0:
                return 1
            if i == n:
                return 0
            return sum(f(i + 1, left - t * cs[i]) for t in range(left // cs[i] + 1))

        print(f(0, k) % 1_000_000_007)
        """,
        gen=g_coins,
        timeLimitMs=8000,
        examples=["3 10\n1\n2\n5\n", "2 3\n2\n4\n"],
        hints=["dp[x] = x원을 만드는 방법 수, dp[0] = 1.", "동전을 바깥 반복문에 두면 같은 구성을 순서만 바꿔 다시 세지 않아요.", "dp[x] += dp[x − c] 를 x 오름차순으로 돌리면 같은 동전을 여러 번 쓸 수 있어요."],
    ),
    dict(
        id="d9-4", level=9, title="가장 큰 정사각형", kind="2차원 DP", tier="골드 4", group="dp", band=2,
        task="""
        0과 1로 된 N×M 표에서 1로만 이뤄진 가장 큰 정사각형의 넓이를 구하세요.
        """,
        fmtIn="첫째 줄에 N M (1 ≤ N, M ≤ 500), 다음 N줄에 0과 1로 된 길이 M 문자열",
        fmtOut="가장 큰 정사각형의 넓이",
        answer=IO + """
        n, m = map(int, input().split())
        prev = [0] * (m + 1)
        best = 0
        for _ in range(n):
            row = input().strip()
            cur = [0] * (m + 1)
            for j in range(1, m + 1):
                if row[j - 1] == "1":
                    v = min(prev[j], cur[j - 1], prev[j - 1]) + 1
                    cur[j] = v
                    if v > best:
                        best = v
            prev = cur
        print(best * best)
        """,
        brute=IO + """
        n, m = map(int, input().split())
        g = [input().strip() for _ in range(n)]
        best = 0
        for i in range(n):
            for j in range(m):
                k = 1
                while i + k <= n and j + k <= m and all(g[a][b] == "1" for a in range(i, i + k) for b in range(j, j + k)):
                    best = max(best, k)
                    k += 1
        print(best * best)
        """,
        gen=g_square,
        timeLimitMs=8000,
        examples=["4 4\n0100\n0111\n1110\n0010\n", "2 3\n000\n000\n"],
        hints=["dp[i][j] = (i, j)를 오른쪽 아래 꼭짓점으로 하는 가장 큰 정사각형의 한 변.", "1인 칸이면 dp = min(위, 왼쪽, 왼쪽 위) + 1. 셋 중 가장 짧은 쪽이 정사각형을 막아요.", "윗줄만 있으면 되니 리스트 두 개로 메모리를 줄일 수 있어요."],
    ),
    dict(
        id="d9-5", level=9, title="회문으로 자르기", kind="DP (구간)", tier="골드 1", group="dp", band=3,
        task="""
        문자열을 여러 조각으로 잘라 모든 조각이 회문(앞뒤로 읽어도 같은 문자열)이 되게 하려고 해요. 조각 개수의 최솟값을 구하세요.
        """,
        fmtIn="첫째 줄에 영어 소문자 문자열 (길이 1 ~ 1,500)",
        fmtOut="조각 개수의 최솟값",
        answer=IO + """
        s = input().strip()
        n = len(s)
        pal = [[False] * n for _ in range(n)]
        for i in range(n - 1, -1, -1):
            pi = pal[i]
            for j in range(i, n):
                if s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1]):
                    pi[j] = True
        cut = [0] * (n + 1)
        for j in range(1, n + 1):
            best = j
            for i in range(j):
                if pal[i][j - 1] and cut[i] + 1 < best:
                    best = cut[i] + 1
            cut[j] = best
        print(cut[n])
        """,
        brute=IO + """
        from functools import lru_cache
        s = input().strip()

        @lru_cache(None)
        def f(i):
            if i == len(s):
                return 0
            return min(1 + f(j) for j in range(i + 1, len(s) + 1) if s[i:j] == s[i:j][::-1])

        print(f(0))
        """,
        gen=g_palcut,
        timeLimitMs=8000,
        examples=["abaab\n", "abcde\n"],
        hints=["먼저 pal[i][j] = s[i..j] 가 회문인지 표로 구해요: 양 끝이 같고 안쪽이 회문이면 회문.", "cut[j] = 앞 j글자를 자르는 최소 조각 수. 마지막 조각 s[i..j−1] 이 회문인 i 마다 cut[i] + 1 후보.", "둘 다 O(N²)이에요. 표를 채우는 순서(i 는 뒤에서부터)에 주의해요."],
    ),
    dict(
        id="d9-6", level=9, title="둥근 마을 집 칠하기", kind="DP (원형)", tier="골드 4", group="dp", band=3,
        task="""
        집 N채가 원 모양으로 놓여 있어요(1번과 N번도 이웃). 집마다 빨강·초록·파랑으로 칠하는 비용이 달라요.
        이웃한 두 집은 서로 다른 색이어야 할 때, 모든 집을 칠하는 비용의 최솟값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (2 ≤ N ≤ 1,000), 다음 N줄에 빨강·초록·파랑 비용 (1 ~ 1,000)",
        fmtOut="비용의 최솟값",
        answer=IO + """
        n = int(input())
        c = [list(map(int, input().split())) for _ in range(n)]
        INF = float("inf")
        best = INF
        for first in range(3):
            dp = [c[0][k] if k == first else INF for k in range(3)]
            for i in range(1, n):
                dp = [c[i][k] + min(dp[(k + 1) % 3], dp[(k + 2) % 3]) for k in range(3)]
            best = min(best, min(dp[k] for k in range(3) if k != first))
        print(best)
        """,
        brute=IO + """
        from itertools import product
        n = int(input())
        c = [list(map(int, input().split())) for _ in range(n)]
        print(min(sum(c[i][p[i]] for i in range(n)) for p in product(range(3), repeat=n) if all(p[i] != p[(i + 1) % n] for i in range(n))))
        """,
        gen=g_rgb,
        examples=["3\n26 40 83\n49 60 57\n13 89 99\n", "4\n1 100 100\n100 1 100\n1 100 100\n100 1 100\n"],
        hints=["원형이라 첫 집과 마지막 집이 서로 영향을 줘요. 첫 집 색을 하나로 고정해 보면 일자 문제가 돼요.", "첫 집 색 3가지마다 보통의 집 칠하기 DP를 돌리고, 마지막 집은 첫 집과 다른 색만 답으로 인정해요.", "고정하지 않은 색은 INF로 시작하면 자연스럽게 막혀요."],
    ),
    dict(
        id="d9-7", level=9, title="하나 빼도 되는 최대 연속 합", kind="DP (상태 둘)", tier="골드 5", group="dp", band=2,
        task="""
        정수 수열에서 연속한 구간을 골라 합을 최대로 만들어요. 이때 구간에서 수를 하나 빼도 되고, 안 빼도 돼요. 구간에는 수가 하나 이상 남아야 해요.
        만들 수 있는 합의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 100,000), 둘째 줄에 정수 N개 (절댓값 1,000 이하)",
        fmtOut="합의 최댓값",
        answer=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        keep = a[0]          # i에서 끝나는 구간, 아직 안 뺌
        drop = -float("inf")  # i에서 끝나는 구간, 하나 뺌
        best = a[0]
        for x in a[1:]:
            drop = max(drop + x, keep)
            keep = max(keep + x, x)
            best = max(best, keep, drop)
        print(best)
        """,
        brute=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        best = max(a)
        for i in range(n):
            for j in range(i, n):
                seg = a[i:j + 1]
                s = sum(seg)
                best = max(best, s)
                if len(seg) > 1:
                    best = max(best, s - min(seg))
        print(best)
        """,
        gen=g_delmax,
        examples=["10\n10 -4 3 1 5 6 -35 12 21 -1\n", "3\n-5 -2 -9\n"],
        hints=["카데인 알고리즘(최대 연속 합)에 '이미 하나 뺐는가' 상태를 더해요.", "drop[i] = max(drop[i−1] + a[i], keep[i−1]) — 앞에서 이미 뺐거나, 지금 a[i] 를 빼거나.", "keep[i] = max(keep[i−1] + a[i], a[i]). 답은 모든 keep, drop 중 최댓값."],
    ),
]

# ---------------------------------------------------------------- level 10

def rand_graph(r, n, m, wlo, whi, directed=True, connected=False):
    es = set()
    if connected:
        for v in range(2, n + 1):
            es.add((r.randint(1, v - 1), v))
    while len(es) < m:
        a, b = r.randint(1, n), r.randint(1, n)
        if a != b:
            es.add((a, b) if directed or a < b else (b, a))
    out = []
    for a, b in es:
        if r.random() < 0.5 and not directed:
            a, b = b, a
        out.append((a, b, r.randint(wlo, whi)))
    r.shuffle(out)
    return out


def g_kdist(r, big):
    from collections import deque
    n = r.randint(2, 100000 if big else 7)
    m = r.randint(n - 1 if n < 8 else n, min(200000 if big else 10, n * (n - 1)))
    es = rand_graph(r, n, m, 1, 1)
    x = r.randint(1, n)
    adj = [[] for _ in range(n + 1)]
    for a, b, _ in es:
        adj[a].append(b)
    dist = {x: 0}
    q = deque([x])
    while q:
        v = q.popleft()
        for w in adj[v]:
            if w not in dist:
                dist[w] = dist[v] + 1
                q.append(w)
    reach = [d for d in dist.values() if d > 0]
    k = r.choice(reach) if reach and r.random() < 0.8 else r.randint(1, 5)
    return lines([n, m, k, x], *[(a, b) for a, b, _ in es])


def g_count(r, big):
    n = r.randint(2, 20000 if big else 6)
    m = r.randint(n - 1, min(60000 if big else 9, n * (n - 1) // 2))
    es = rand_graph(r, n, m, 1, 3 if not big else 10, directed=False, connected=True)
    return lines([n, m], *es)


def g_topo(r, big):
    n = r.randint(1, 30000 if big else 6)
    perm = list(range(1, n + 1))
    r.shuffle(perm)
    m = r.randint(0, min(100000 if big else 6, n * (n - 1) // 2))
    es = set()
    tries = 0
    while len(es) < m and tries < 4 * m + 10:
        tries += 1
        i, j = sorted(r.sample(range(n), 2)) if n > 1 else (0, 0)
        if i != j:
            es.add((perm[i], perm[j]))
    return lines([n, len(es)], *es)


def g_split_mst(r, big):
    n = r.randint(2, 50000 if big else 6)
    m = r.randint(n - 1, min(150000 if big else 9, n * (n - 1) // 2))
    es = rand_graph(r, n, m, 1, 1000 if big else 9, directed=False, connected=True)
    return lines([n, m], *es)


def g_worm(r, big):
    t = r.randint(1, 3)
    rows = [t]
    for _ in range(t):
        n = r.randint(1, 300 if big else 5)
        m = r.randint(1, 2000 if big else 6)
        w = r.randint(0, 20 if big else 3)
        roads = [(r.randint(1, n), r.randint(1, n), r.randint(1, 10000 if big else 9)) for _ in range(m)]
        worms = [(r.randint(1, n), r.randint(1, n), r.randint(1, 10000 if big else 9)) for _ in range(w)]
        rows += [[n, m, w], *roads, *worms]
    return lines(*rows)


L10 = [
    dict(
        id="d10-1", level=10, title="거리가 정확히 K인 도시", kind="BFS 최단 거리", tier="실버 2", group="graph", band=2,
        task="""
        도시 N개와 일방통행 도로 M개가 있고, 모든 도로의 길이는 1이에요. 출발 도시 X에서 최단 거리가 정확히 K인 도시를 모두 오름차순으로 출력하세요.
        그런 도시가 없으면 -1을 출력하세요.
        """,
        fmtIn="첫째 줄에 N M K X (2 ≤ N ≤ 100,000, 1 ≤ M ≤ 200,000, 1 ≤ K ≤ N, 1 ≤ X ≤ N), 다음 M줄에 도로 a b (a → b)",
        fmtOut="한 줄에 하나씩 도시 번호 또는 -1",
        answer=IO + """
        from collections import deque
        n, m, k, x = map(int, input().split())
        adj = [[] for _ in range(n + 1)]
        for _ in range(m):
            a, b = map(int, input().split())
            adj[a].append(b)
        dist = [-1] * (n + 1)
        dist[x] = 0
        q = deque([x])
        while q:
            v = q.popleft()
            for w in adj[v]:
                if dist[w] < 0:
                    dist[w] = dist[v] + 1
                    q.append(w)
        ans = [i for i in range(1, n + 1) if dist[i] == k]
        print("\\n".join(map(str, ans)) if ans else -1)
        """,
        gen=g_kdist,
        timeLimitMs=8000,
        examples=["4 4 2 1\n1 2\n1 3\n2 3\n2 4\n", "4 3 2 1\n1 2\n1 3\n1 4\n"],
        hints=["길이가 모두 1이면 다익스트라 대신 BFS로 충분해요.", "인접 리스트를 만들고 X에서 BFS 한 번.", "dist == K 인 도시를 번호 순으로 모아요."],
    ),
    dict(
        id="d10-2", level=10, title="최단 경로는 몇 가지", kind="다익스트라 + 경우의 수", tier="골드 2", group="graph", band=3,
        task="""
        양방향 도로로 이어진 도시 N개가 있어요. 1번 도시에서 N번 도시로 가는 최단 거리와, 그 최단 거리로 가는 서로 다른 경로의 수를 구하세요.
        경로 수는 1,000,000,007로 나눈 나머지를 출력해요.
        """,
        fmtIn="첫째 줄에 N M (2 ≤ N ≤ 20,000, N−1 ≤ M ≤ 60,000), 다음 M줄에 a b w (도로 길이 w, 1 ~ 10). 모든 도시는 이어져 있어요.",
        fmtOut="최단 거리와 경로 수를 공백으로 구분",
        answer=IO + """
        import heapq
        n, m = map(int, input().split())
        MOD = 1_000_000_007
        adj = [[] for _ in range(n + 1)]
        for _ in range(m):
            a, b, w = map(int, input().split())
            adj[a].append((b, w))
            adj[b].append((a, w))
        INF = float("inf")
        dist = [INF] * (n + 1)
        ways = [0] * (n + 1)
        dist[1], ways[1] = 0, 1
        pq = [(0, 1)]
        while pq:
            d, v = heapq.heappop(pq)
            if d > dist[v]:
                continue
            for w, c in adj[v]:
                nd = d + c
                if nd < dist[w]:
                    dist[w], ways[w] = nd, ways[v]
                    heapq.heappush(pq, (nd, w))
                elif nd == dist[w]:
                    ways[w] = (ways[w] + ways[v]) % MOD
        print(dist[n], ways[n])
        """,
        brute=IO + """
        n, m = map(int, input().split())
        adj = [[] for _ in range(n + 1)]
        for _ in range(m):
            a, b, w = map(int, input().split())
            adj[a].append((b, w))
            adj[b].append((a, w))
        lens = []

        def dfs(v, seen, d):
            if v == n:
                lens.append(d)
                return
            for w, c in adj[v]:
                if w not in seen:
                    seen.add(w)
                    dfs(w, seen, d + c)
                    seen.remove(w)

        dfs(1, {1}, 0)
        b = min(lens)
        print(b, lens.count(b))
        """,
        gen=g_count,
        timeLimitMs=8000,
        examples=["4 5\n1 2 1\n1 3 1\n2 4 1\n3 4 1\n1 4 3\n", "3 3\n1 2 1\n2 3 1\n1 3 1\n"],
        hints=["다익스트라를 돌리며 ways[v] = 'v까지 최단 거리로 오는 경로 수'를 같이 계산해요.", "더 짧은 길을 찾으면 ways[w] = ways[v] 로 덮어쓰고, 같은 길이면 ways[w] += ways[v].", "힙에서 꺼낸 값이 낡았으면(d > dist[v]) 건너뛰어야 경로를 두 번 세지 않아요."],
    ),
    dict(
        id="d10-3", level=10, title="사전 순으로 가장 빠른 작업 순서", kind="위상 정렬 + 힙", tier="골드 2", group="graph", band=3,
        task="""
        작업 N개와 'a는 b보다 먼저 해야 한다'는 조건 M개가 주어져요. 조건을 모두 지키는 작업 순서 중 사전 순으로 가장 앞서는 순서를 출력하세요(가능한 순서가 항상 있어요).
        """,
        fmtIn="첫째 줄에 N M (1 ≤ N ≤ 30,000, 0 ≤ M ≤ 100,000), 다음 M줄에 a b",
        fmtOut="작업 번호 N개를 공백으로 구분",
        answer=IO + """
        import heapq
        n, m = map(int, input().split())
        adj = [[] for _ in range(n + 1)]
        indeg = [0] * (n + 1)
        for _ in range(m):
            a, b = map(int, input().split())
            adj[a].append(b)
            indeg[b] += 1
        heap = [v for v in range(1, n + 1) if indeg[v] == 0]
        heapq.heapify(heap)
        order = []
        while heap:
            v = heapq.heappop(heap)
            order.append(v)
            for w in adj[v]:
                indeg[w] -= 1
                if indeg[w] == 0:
                    heapq.heappush(heap, w)
        print(*order)
        """,
        brute=IO + """
        from itertools import permutations
        n, m = map(int, input().split())
        es = [tuple(map(int, input().split())) for _ in range(m)]
        for p in permutations(range(1, n + 1)):
            pos = {v: i for i, v in enumerate(p)}
            if all(pos[a] < pos[b] for a, b in es):
                print(*p)
                break
        """,
        gen=g_topo,
        examples=["4 2\n4 2\n3 1\n", "5 3\n5 1\n2 1\n5 4\n"],
        hints=["진입 차수가 0인 작업만 지금 할 수 있어요(위상 정렬).", "할 수 있는 작업이 여러 개면 번호가 가장 작은 것을 먼저 해야 사전 순으로 앞서요.", "그래서 큐 대신 최소 힙을 쓰면 돼요. O((N + M) log N)."],
    ),
    dict(
        id="d10-4", level=10, title="마을을 둘로 나누기", kind="최소 스패닝 트리", tier="골드 4", group="graph", band=2,
        task="""
        집 N채와 길 M개가 있고, 길마다 유지비가 있어요. 마을을 두 개로 나누려고 해요. 각 마을에는 집이 한 채 이상 있어야 하고, 같은 마을 안의 집끼리는 남은 길로 이어져야 해요(마을 사이 길은 모두 없애요).
        남은 길의 유지비 합의 최솟값을 구하세요.
        """,
        fmtIn="첫째 줄에 N M (2 ≤ N ≤ 50,000, N−1 ≤ M ≤ 150,000), 다음 M줄에 a b c (유지비 c, 1 ~ 1,000). 처음에는 모든 집이 이어져 있어요.",
        fmtOut="유지비 합의 최솟값",
        answer=IO + """
        n, m = map(int, input().split())
        edges = sorted((tuple(map(int, input().split())) for _ in range(m)), key=lambda e: e[2])
        parent = list(range(n + 1))

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        total = biggest = used = 0
        for a, b, c in edges:
            ra, rb = find(a), find(b)
            if ra != rb:
                parent[ra] = rb
                total += c
                biggest = c
                used += 1
                if used == n - 1:
                    break
        print(total - biggest)
        """,
        brute=IO + """
        from itertools import combinations
        n, m = map(int, input().split())
        es = [tuple(map(int, input().split())) for _ in range(m)]
        best = float("inf")
        for k in range(m + 1):
            for pick in combinations(es, k):
                p = list(range(n + 1))

                def f(x):
                    while p[x] != x:
                        x = p[x]
                    return x

                comps = n
                for a, b, c in pick:
                    ra, rb = f(a), f(b)
                    if ra != rb:
                        p[ra] = rb
                        comps -= 1
                if comps == 2:
                    best = min(best, sum(c for _, _, c in pick))
        print(best)
        """,
        gen=g_split_mst,
        timeLimitMs=8000,
        examples=["7 12\n1 2 3\n1 3 2\n3 2 1\n2 5 2\n3 4 4\n7 3 6\n5 1 5\n1 6 2\n6 4 1\n6 5 3\n4 5 3\n6 7 4\n", "2 1\n1 2 5\n"],
        hints=["두 마을 각각이 최소 비용으로 이어져야 하니, 결국 '최소 스패닝 트리에서 간선 하나를 뺀 것'이에요.", "크루스칼로 MST를 만들고, 가장 비싼 간선 하나를 빼면 두 덩어리가 되면서 비용이 가장 많이 줄어요.", "크루스칼은 비용 순으로 고르니 마지막에 고른 간선이 가장 비싸요."],
    ),
    dict(
        id="d10-5", level=10, title="시간을 거꾸로 가는 웜홀", kind="벨만–포드 (음수 사이클)", tier="골드 3", group="graph", band=3,
        task="""
        지점 N개 사이에 양방향 도로 M개(지나는 데 걸리는 시간 T)와 일방통행 웜홀 W개(지나면 시간이 T만큼 거꾸로 감)가 있어요.
        어떤 지점에서 출발해 돌아왔을 때 출발 시각보다 이전으로 돌아갈 수 있으면 YES, 아니면 NO를 출력하세요.
        """,
        fmtIn="첫째 줄에 테스트 수 TC. 각 테스트의 첫 줄에 N M W (1 ≤ N ≤ 300, 1 ≤ M ≤ 2,000, 0 ≤ W ≤ 20), 다음 M줄에 도로 S E T, 다음 W줄에 웜홀 S E T (T는 1 ~ 10,000)",
        fmtOut="테스트마다 YES 또는 NO",
        answer=IO + """
        out = []
        for _ in range(int(input())):
            n, m, w = map(int, input().split())
            edges = []
            for _ in range(m):
                s, e, t = map(int, input().split())
                edges.append((s, e, t))
                edges.append((e, s, t))
            for _ in range(w):
                s, e, t = map(int, input().split())
                edges.append((s, e, -t))
            dist = [0] * (n + 1)  # 모든 지점에서 동시에 출발한 것처럼 0으로 시작
            cycle = False
            for i in range(n):
                changed = False
                for s, e, t in edges:
                    if dist[s] + t < dist[e]:
                        dist[e] = dist[s] + t
                        changed = True
                if not changed:
                    break
                if i == n - 1:
                    cycle = True
            out.append("YES" if cycle else "NO")
        print("\\n".join(out))
        """,
        brute=IO + """
        out = []
        for _ in range(int(input())):
            n, m, w = map(int, input().split())
            INF = float("inf")
            d = [[INF] * (n + 1) for _ in range(n + 1)]
            for _ in range(m):
                s, e, t = map(int, input().split())
                d[s][e] = min(d[s][e], t)
                d[e][s] = min(d[e][s], t)
            for _ in range(w):
                s, e, t = map(int, input().split())
                d[s][e] = min(d[s][e], -t)
            for k in range(1, n + 1):
                for i in range(1, n + 1):
                    for j in range(1, n + 1):
                        if d[i][k] + d[k][j] < d[i][j]:
                            d[i][j] = d[i][k] + d[k][j]
            out.append("YES" if any(d[i][i] < 0 for i in range(1, n + 1)) else "NO")
        print("\\n".join(out))
        """,
        gen=g_worm,
        timeLimitMs=8000,
        examples=["2\n3 3 1\n1 2 2\n1 3 4\n2 3 1\n3 1 3\n3 2 1\n1 2 3\n2 3 4\n3 1 8\n"],
        hints=["'시간을 거꾸로 돌아오는 순환' = 가중치 합이 음수인 사이클이에요. 다익스트라는 음수 간선에서 틀려요.", "벨만–포드: 모든 간선으로 거리 줄이기를 N−1번 반복하면 최단 거리가 확정돼요. N번째에도 줄어들면 음수 사이클이 있어요.", "어느 지점에서든 출발할 수 있으니 dist 를 모두 0으로 시작하면 한 번에 검사돼요."],
    ),
]

# ---------------------------------------------------------------- level 11

def g_rmq(r, big):
    n = r.randint(1, 100000 if big else 8)
    q = r.randint(1, 100000 if big else 8)
    rows = [[n, q], arr(r, n, 1, 10**9 if big else 20)]
    for _ in range(q):
        if r.random() < 0.5:
            rows.append([1, r.randint(1, n), r.randint(1, 10**9 if big else 20)])
        else:
            l = r.randint(1, n)
            rows.append([2, l, r.randint(l, n)])
    return lines(*rows)


def g_plant(r, big):
    n = r.randint(1, 16 if big else 6)
    cost = [[0 if i == j else r.randint(1, 36) for j in range(n)] for i in range(n)]
    state = "".join(r.choice("YN") if r.random() < 0.9 else "N" for _ in range(n))
    if "Y" not in state and r.random() < 0.7:
        state = "Y" + state[1:]
    on = state.count("Y")
    p = r.randint(on + 1, n) if on < n and r.random() < 0.85 else r.randint(0, n)
    return lines(n, *cost, state, p)


def g_lca(r, big):
    n = r.randint(2, 50000 if big else 8)
    es = [(r.randint(max(1, v - (5 if r.random() < 0.5 else v)), v - 1), v, r.randint(1, 1000 if big else 9)) for v in range(2, n + 1)]
    perm = list(range(1, n + 1))
    r.shuffle(perm)
    es = [(perm[a - 1], perm[b - 1], w) for a, b, w in es]
    r.shuffle(es)
    q = r.randint(1, 50000 if big else 6)
    return lines(n, *es, q, *[(r.randint(1, n), r.randint(1, n)) for _ in range(q)])


L11 = [
    dict(
        id="d11-1", level=11, title="바뀌는 수열의 구간 최솟값", kind="세그먼트 트리", tier="골드 1", group="ds", band=3,
        task="""
        길이 N인 수열이 있고, 명령 Q개를 차례로 처리해요.
        '1 i v' 는 i번째 수를 v로 바꾸고, '2 l r' 은 l번째부터 r번째 수 중 최솟값을 출력해요.
        """,
        fmtIn="첫째 줄에 N Q (1 ≤ N, Q ≤ 100,000), 둘째 줄에 수열 (1 ~ 10^9), 다음 Q줄에 명령",
        fmtOut="'2' 명령마다 한 줄에 최솟값",
        answer=IO + """
        n, q = map(int, input().split())
        size = 1
        while size < n:
            size *= 2
        INF = float("inf")
        t = [INF] * (2 * size)
        t[size:size + n] = map(int, input().split())
        for i in range(size - 1, 0, -1):
            t[i] = min(t[2 * i], t[2 * i + 1])
        out = []
        for _ in range(q):
            k, a, b = map(int, input().split())
            if k == 1:
                i = size + a - 1
                t[i] = b
                i //= 2
                while i:
                    t[i] = min(t[2 * i], t[2 * i + 1])
                    i //= 2
            else:
                lo, hi = a - 1 + size, b + size  # [lo, hi)
                res = INF
                while lo < hi:
                    if lo & 1:
                        res = min(res, t[lo])
                        lo += 1
                    if hi & 1:
                        hi -= 1
                        res = min(res, t[hi])
                    lo //= 2
                    hi //= 2
                out.append(res)
        print("\\n".join(map(str, out)))
        """,
        brute=IO + """
        n, q = map(int, input().split())
        a = list(map(int, input().split()))
        for _ in range(q):
            k, x, y = map(int, input().split())
            if k == 1:
                a[x - 1] = y
            else:
                print(min(a[x - 1:y]))
        """,
        gen=g_rmq,
        timeLimitMs=8000,
        examples=["5 5\n5 4 3 2 1\n2 1 3\n1 3 7\n2 2 4\n1 5 9\n2 4 5\n", "1 2\n7\n1 1 3\n2 1 1\n"],
        hints=["매번 min(a[l:r]) 이면 O(NQ) = 10^10. 바뀌는 배열의 구간 질의는 세그먼트 트리예요.", "잎에 수열을 두고, 부모 = 두 자식의 최솟값. 값 하나를 바꾸면 루트까지 O(log N)개만 고쳐요.", "질의는 [lo, hi) 를 아래에서 위로 좁히는 반복문 방식이 짧고 빨라요."],
    ),
    dict(
        id="d11-2", level=11, title="발전소 최소 비용으로 켜기", kind="비트마스크 DP", tier="골드 1", group="dp", band=3,
        task="""
        발전소 N개 중 일부는 켜져 있고 일부는 꺼져 있어요(Y = 켜짐, N = 꺼짐). 켜진 발전소 i로 꺼진 발전소 j를 켜는 데 비용 C[i][j]가 들어요.
        켜진 발전소가 P개 이상이 되게 하는 최소 비용을 구하세요. 불가능하면 -1을 출력해요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 16), 다음 N줄에 C의 각 행 (C[i][i] = 0, 나머지 1 ~ 36), 다음 줄에 상태 문자열, 마지막 줄에 P (0 ≤ P ≤ N)",
        fmtOut="최소 비용 또는 -1",
        answer=IO + """
        n = int(input())
        c = [list(map(int, input().split())) for _ in range(n)]
        state = input().strip()
        p = int(input())
        start = sum(1 << i for i, ch in enumerate(state) if ch == "Y")
        if bin(start).count("1") >= p:
            print(0)
        elif start == 0:
            print(-1)
        else:
            INF = float("inf")
            # cheap[mask][j]: mask 안의 켜진 발전소로 j를 켜는 최소 비용
            dp = [INF] * (1 << n)
            dp[start] = 0
            best = INF
            for mask in range(1 << n):
                d = dp[mask]
                if d == INF:
                    continue
                if bin(mask).count("1") >= p:
                    best = min(best, d)
                    continue
                on = [i for i in range(n) if mask >> i & 1]
                for j in range(n):
                    if not mask >> j & 1:
                        cost = min(c[i][j] for i in on)
                        nm = mask | 1 << j
                        if d + cost < dp[nm]:
                            dp[nm] = d + cost
            print(best)
        """,
        brute=IO + """
        import heapq
        n = int(input())
        c = [list(map(int, input().split())) for _ in range(n)]
        state = input().strip()
        p = int(input())
        start = sum(1 << i for i, ch in enumerate(state) if ch == "Y")
        dist = {start: 0}
        pq = [(0, start)]
        ans = -1
        while pq:
            d, m = heapq.heappop(pq)
            if d > dist[m]:
                continue
            if bin(m).count("1") >= p:
                ans = d
                break
            for i in range(n):
                if m >> i & 1:
                    for j in range(n):
                        if not m >> j & 1:
                            nm = m | 1 << j
                            if d + c[i][j] < dist.get(nm, 10**9):
                                dist[nm] = d + c[i][j]
                                heapq.heappush(pq, (d + c[i][j], nm))
        print(ans)
        """,
        gen=g_plant,
        timeLimitMs=8000,
        examples=["3\n0 10 11\n10 0 12\n12 13 0\nYNN\n3\n", "2\n0 5\n5 0\nNN\n1\n"],
        hints=["켜진 발전소 집합을 비트마스크 하나로 나타내면 상태는 2^16 = 65,536 개예요.", "켜는 순서만 중요하고, 집합이 커지는 방향으로만 이동하니 mask 오름차순으로 DP를 채우면 돼요.", "다음에 켤 j의 비용 = 지금 켜진 발전소 i 중 C[i][j] 최솟값. 처음에 아무것도 안 켜져 있고 P > 0 이면 -1."],
    ),
    dict(
        id="d11-3", level=11, title="트리 위 두 점 사이 거리", kind="LCA (희소 테이블)", tier="플래티넘 5", group="graph", band=3,
        task="""
        정점 N개짜리 트리의 간선마다 길이가 있어요. 질문 Q개마다 두 정점 사이 경로의 길이를 출력하세요.
        """,
        fmtIn="첫째 줄에 N (2 ≤ N ≤ 50,000), 다음 N−1줄에 간선 a b w (w는 1 ~ 1,000), 다음 줄에 Q (1 ≤ Q ≤ 50,000), 다음 Q줄에 u v",
        fmtOut="질문마다 한 줄에 거리",
        answer=IO + """
        from collections import deque
        n = int(input())
        adj = [[] for _ in range(n + 1)]
        for _ in range(n - 1):
            a, b, w = map(int, input().split())
            adj[a].append((b, w))
            adj[b].append((a, w))
        LOG = max(1, (n).bit_length())
        up = [[0] * (n + 1) for _ in range(LOG)]
        depth = [0] * (n + 1)
        dist = [0] * (n + 1)
        seen = [False] * (n + 1)
        seen[1] = True
        q = deque([1])
        up[0][1] = 1
        while q:
            v = q.popleft()
            for w, c in adj[v]:
                if not seen[w]:
                    seen[w] = True
                    up[0][w] = v
                    depth[w] = depth[v] + 1
                    dist[w] = dist[v] + c
                    q.append(w)
        for k in range(1, LOG):
            prev, cur = up[k - 1], up[k]
            for v in range(1, n + 1):
                cur[v] = prev[prev[v]]

        def lca(a, b):
            if depth[a] < depth[b]:
                a, b = b, a
            diff = depth[a] - depth[b]
            k = 0
            while diff:
                if diff & 1:
                    a = up[k][a]
                diff >>= 1
                k += 1
            if a == b:
                return a
            for k in range(LOG - 1, -1, -1):
                if up[k][a] != up[k][b]:
                    a, b = up[k][a], up[k][b]
            return up[0][a]

        out = []
        for _ in range(int(input())):
            u, v = map(int, input().split())
            out.append(dist[u] + dist[v] - 2 * dist[lca(u, v)])
        print("\\n".join(map(str, out)))
        """,
        brute=IO + """
        n = int(input())
        adj = [[] for _ in range(n + 1)]
        for _ in range(n - 1):
            a, b, w = map(int, input().split())
            adj[a].append((b, w))
            adj[b].append((a, w))
        for _ in range(int(input())):
            u, v = map(int, input().split())
            d = {u: 0}
            st = [u]
            while st:
                x = st.pop()
                for y, w in adj[x]:
                    if y not in d:
                        d[y] = d[x] + w
                        st.append(y)
            print(d[v])
        """,
        gen=g_lca,
        timeLimitMs=8000,
        examples=["7\n2 1 2\n4 3 3\n1 4 3\n3 5 1\n7 1 1\n6 2 4\n3\n1 6\n2 5\n6 7\n", "2\n1 2 7\n2\n1 2\n2 2\n"],
        hints=["질문마다 DFS 하면 O(NQ). 루트에서의 거리 dist 를 미리 구하면 거리 = dist[u] + dist[v] − 2·dist[LCA].", "LCA(최소 공통 조상)는 희소 테이블 up[k][v] = v의 2^k 번째 조상으로 O(log N)에 찾아요.", "깊이를 맞춘 뒤, 큰 점프부터 '조상이 다를 때만' 둘 다 올리면 마지막에 바로 위가 LCA예요."],
    ),
]

PROBLEMS = L9 + L10 + L11
