"""Level drills for levels 6-8 (완전 탐색/백트래킹 · 그리디/투 포인터 · 그래프 탐색)."""
from drills_a import IO, arr, lines, word

# ---------------------------------------------------------------- level 6

def g_ops(r, big):
    n = r.randint(2, 11 if big else 6)
    a = arr(r, n, 1, 100)
    ops = [0, 0, 0, 0]
    for _ in range(n - 1):
        ops[r.randrange(4)] += 1
    return lines(n, a, ops)


def g_team(r, big):
    n = r.choice([4, 6, 8]) if not big else 16
    return lines(n, *[[0 if i == j else r.randint(1, 100) for j in range(n)] for i in range(n)])


def g_subset(r, big):
    n = r.randint(1, 18 if big else 8)
    a = arr(r, n, -5, 5)
    pick = [x for x in a if r.random() < 0.5]
    s = max(-10, min(10, sum(pick))) if r.random() < 0.8 else r.randint(-10, 10)
    return lines([n, s], a)


def g_pw(r, big):
    c = r.randint(3, 15 if big else 7)
    letters = r.sample("abcdefghijklmnopqrstuvwxyz", c)
    if not any(x in "aeiou" for x in letters):
        letters[0] = "a"
    return lines([r.randint(3, c), c], letters)


def g_depot(r, big):
    n = r.randint(5, 50 if big else 6)
    g = [[0] * n for _ in range(n)]
    stores = r.randint(1, 13 if big else 5)
    houses = r.randint(1, 2 * n)
    cells = r.sample([(i, j) for i in range(n) for j in range(n)], stores + houses)
    for k, (i, j) in enumerate(cells):
        g[i][j] = 2 if k < stores else 1
    return lines([n, r.randint(1, stores)], *g)


def g_jump(r, big):
    return lines(*[arr(r, 5, 0, 9 if big else 2) for _ in range(5)])


L6 = [
    dict(
        id="d6-1", level=6, title="연산자 끼워 넣기", kind="백트래킹", tier="실버 1", group="search", band=2,
        task="""
        수 N개가 순서대로 있고, 그 사이에 넣을 연산자 N−1개(+, −, ×, ÷ 의 개수)가 주어져요. 수의 순서는 바꾸지 않고 연산자를 배치해 식을 만들어요.
        연산자 우선순위 없이 앞에서부터 차례로 계산하고, 나눗셈은 몫만 남기되 음수를 나눌 때는 양수로 바꿔 나눈 뒤 다시 음수로 바꿔요(0 방향으로 버림).
        만들 수 있는 식의 결과 중 최댓값과 최솟값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (2 ≤ N ≤ 11), 둘째 줄에 수 N개 (1 ~ 100), 셋째 줄에 +, −, ×, ÷ 의 개수 (합은 N−1)",
        fmtOut="첫째 줄에 최댓값, 둘째 줄에 최솟값",
        answer=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        ops = list(map(int, input().split()))
        best, worst = -float("inf"), float("inf")

        def dfs(i, v):
            global best, worst
            if i == n:
                best, worst = max(best, v), min(worst, v)
                return
            x = a[i]
            for k in range(4):
                if ops[k]:
                    ops[k] -= 1
                    if k == 0:
                        dfs(i + 1, v + x)
                    elif k == 1:
                        dfs(i + 1, v - x)
                    elif k == 2:
                        dfs(i + 1, v * x)
                    else:
                        dfs(i + 1, v // x if v >= 0 else -(-v // x))
                    ops[k] += 1

        dfs(1, a[0])
        print(best)
        print(worst)
        """,
        brute=IO + """
        from itertools import permutations
        n = int(input())
        a = list(map(int, input().split()))
        c = list(map(int, input().split()))
        seq = "+" * c[0] + "-" * c[1] + "*" * c[2] + "/" * c[3]
        res = []
        for p in set(permutations(seq)):
            v = a[0]
            for o, x in zip(p, a[1:]):
                if o == "+": v += x
                elif o == "-": v -= x
                elif o == "*": v *= x
                else: v = abs(v) // x * (1 if v >= 0 else -1)
            res.append(v)
        print(max(res))
        print(min(res))
        """,
        gen=g_ops,
        timeLimitMs=6000,
        examples=["2\n5 6\n0 0 1 0\n", "6\n1 2 3 4 5 6\n2 1 1 1\n"],
        hints=["남은 연산자 개수를 리스트로 들고 다니며, 다음 자리에 쓸 연산자를 하나씩 골라 재귀해요.", "고른 뒤 재귀하고, 돌아오면 개수를 되돌려 놓는 것이 백트래킹이에요.", "음수 나눗셈은 파이썬 // 와 달라요. -(-v // x) 처럼 양수로 나눈 뒤 부호를 붙여요."],
    ),
    dict(
        id="d6-2", level=6, title="두 팀 나누기", kind="조합 완전 탐색", tier="실버 1", group="search", band=2,
        task="""
        N명(N은 짝수)을 N/2명씩 두 팀으로 나눠요. i번과 j번이 같은 팀이면 그 팀의 능력치에 S[i][j] + S[j][i] 가 더해져요.
        두 팀 능력치 차이의 최솟값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (4 ≤ N ≤ 16, 짝수), 다음 N줄에 S의 각 행 (S[i][i] = 0, 나머지 1 ~ 100)",
        fmtOut="능력치 차이의 최솟값",
        answer=IO + """
        from itertools import combinations
        n = int(input())
        s = [list(map(int, input().split())) for _ in range(n)]
        w = [[s[i][j] + s[j][i] for j in range(n)] for i in range(n)]
        best = float("inf")
        for rest in combinations(range(1, n), n // 2 - 1):
            team = (0,) + rest
            inside = set(team)
            other = [i for i in range(n) if i not in inside]
            a = sum(w[i][j] for i, j in combinations(team, 2))
            b = sum(w[i][j] for i, j in combinations(other, 2))
            best = min(best, abs(a - b))
        print(best)
        """,
        brute=IO + """
        n = int(input())
        s = [list(map(int, input().split())) for _ in range(n)]
        best = float("inf")
        for m in range(1 << n):
            if bin(m).count("1") != n // 2:
                continue
            a = b = 0
            for i in range(n):
                for j in range(n):
                    if (m >> i & 1) and (m >> j & 1): a += s[i][j]
                    if not (m >> i & 1) and not (m >> j & 1): b += s[i][j]
            best = min(best, abs(a - b))
        print(best)
        """,
        gen=g_team,
        timeLimitMs=6000,
        examples=["4\n0 1 2 3\n4 0 5 6\n7 1 0 2\n3 4 5 0\n", "6\n0 1 2 3 4 5\n1 0 2 3 4 5\n1 2 0 3 4 5\n1 2 3 0 4 5\n1 2 3 4 0 5\n1 2 3 4 5 0\n"],
        hints=["한 팀을 정하면 다른 팀은 자동으로 정해져요. combinations 로 N/2명을 골라요.", "0번을 항상 첫 팀에 넣으면 같은 나눔을 두 번 세지 않아 절반으로 줄어요.", "S[i][j] + S[j][i] 를 미리 더해 두면 쌍마다 한 번만 더하면 돼요."],
    ),
    dict(
        id="d6-3", level=6, title="합이 S인 부분집합", kind="재귀 · 부분집합", tier="실버 2", group="search", band=1,
        task="""
        정수 N개 중 하나 이상을 골라 합이 정확히 S가 되는 경우의 수를 구하세요. 같은 값이라도 위치가 다르면 다른 원소예요.
        """,
        fmtIn="첫째 줄에 N S (1 ≤ N ≤ 18, |S| ≤ 10), 둘째 줄에 정수 N개 (절댓값 5 이하)",
        fmtOut="경우의 수",
        answer=IO + """
        n, s = map(int, input().split())
        a = list(map(int, input().split()))
        cnt = 0

        def go(i, total):
            global cnt
            if i == n:
                if total == s:
                    cnt += 1
                return
            go(i + 1, total + a[i])
            go(i + 1, total)

        go(0, 0)
        print(cnt - (1 if s == 0 else 0))
        """,
        brute=IO + """
        from itertools import combinations
        n, s = map(int, input().split())
        a = list(map(int, input().split()))
        print(sum(1 for k in range(1, n + 1) for c in combinations(a, k) if sum(c) == s))
        """,
        gen=g_subset,
        timeLimitMs=6000,
        examples=["5 0\n-7 -3 -2 5 8\n", "3 2\n1 1 1\n"],
        hints=["원소마다 '고른다 / 안 고른다' 두 갈래로 재귀하면 2^N 가지예요.", "N ≤ 18 이면 26만 가지라 모두 해 봐도 돼요.", "아무것도 안 고른 경우(합 0)는 빼야 해요. S = 0 일 때 1을 빼요."],
    ),
    dict(
        id="d6-4", level=6, title="비밀번호 후보 만들기", kind="조합 · 조건 검사", tier="골드 5", group="search", band=2,
        task="""
        서로 다른 알파벳 소문자 C개 중 L개를 골라 비밀번호를 만들어요. 비밀번호의 글자는 알파벳 순서로 정렬돼 있고, 모음(a, e, i, o, u)이 1개 이상, 자음이 2개 이상 들어 있어야 해요.
        가능한 비밀번호를 사전 순으로 모두 출력하세요.
        """,
        fmtIn="첫째 줄에 L C (3 ≤ L ≤ C ≤ 15), 둘째 줄에 글자 C개 (공백으로 구분, 모음이 하나 이상 있음)",
        fmtOut="한 줄에 하나씩 비밀번호 (가능한 것이 없으면 아무것도 출력하지 않음)",
        answer=IO + """
        from itertools import combinations
        l, c = map(int, input().split())
        chars = sorted(input().split())
        out = []
        for p in combinations(chars, l):
            v = sum(ch in "aeiou" for ch in p)
            if v >= 1 and l - v >= 2:
                out.append("".join(p))
        print("\\n".join(out))
        """,
        gen=g_pw,
        timeLimitMs=6000,
        examples=["4 6\na t c i s w\n", "3 3\na e b\n"],
        hints=["먼저 글자를 정렬하면 combinations 가 내놓는 순서가 곧 사전 순이에요.", "고른 L글자 중 모음 수 v를 세고, 자음 수는 L − v 예요.", "C(15, 7) = 6435 가지라 모두 검사해도 빨라요."],
    ),
    dict(
        id="d6-5", level=6, title="택배 거점 고르기", kind="조합 완전 탐색", tier="골드 5", group="search", band=2,
        task="""
        N×N 도시에 집(1)과 택배 거점 후보(2)가 있어요(0은 빈칸). 후보 중 M곳만 남기고 나머지는 닫아요.
        집마다 '배달 거리'는 남은 거점 중 가장 가까운 곳까지의 맨해튼 거리 |r1−r2| + |c1−c2| 예요.
        모든 집의 배달 거리 합의 최솟값을 구하세요.
        """,
        fmtIn="첫째 줄에 N M (2 ≤ N ≤ 50, 1 ≤ M ≤ 후보 수 ≤ 13), 다음 N줄에 도시 정보. 집은 1개 이상 2N개 이하예요.",
        fmtOut="배달 거리 합의 최솟값",
        answer=IO + """
        from itertools import combinations
        n, m = map(int, input().split())
        houses, stores = [], []
        for i in range(n):
            for j, v in enumerate(map(int, input().split())):
                if v == 1:
                    houses.append((i, j))
                elif v == 2:
                    stores.append((i, j))
        dist = [[abs(hr - sr) + abs(hc - sc) for sr, sc in stores] for hr, hc in houses]
        best = float("inf")
        for pick in combinations(range(len(stores)), m):
            total = 0
            for row in dist:
                total += min(row[k] for k in pick)
                if total >= best:
                    break
            best = min(best, total)
        print(best)
        """,
        gen=g_depot,
        timeLimitMs=8000,
        examples=["5 3\n0 0 1 0 0\n0 0 2 0 1\n0 1 2 0 0\n0 0 1 0 0\n0 0 0 0 2\n", "5 1\n1 2 0 0 0\n1 2 0 0 0\n1 2 0 0 0\n1 2 0 0 0\n1 2 0 0 0\n"],
        hints=["거점은 많아야 13곳이라 M곳을 고르는 경우는 C(13, 6) = 1716 가지뿐이에요.", "집-거점 거리를 표로 미리 계산해 두면 조합마다 표만 보면 돼요.", "합이 이미 지금까지의 최솟값 이상이면 더 볼 필요가 없어요(가지치기)."],
    ),
    dict(
        id="d6-6", level=6, title="숫자판 점프", kind="DFS · 집합", tier="실버 2", group="search", band=1,
        task="""
        5×5 숫자판의 아무 칸에서 시작해 상하좌우로 다섯 번 이동하며 지나는 칸의 숫자를 차례로 이어 붙이면 여섯 자리 수가 돼요(지났던 칸을 다시 지나도 돼요).
        만들 수 있는 서로 다른 여섯 자리 수(0으로 시작해도 됨)의 개수를 구하세요.
        """,
        fmtIn="다섯 줄에 숫자 다섯 개씩 (0 ~ 9)",
        fmtOut="서로 다른 수의 개수",
        answer=IO + """
        g = [input().split() for _ in range(5)]
        seen = set()

        def dfs(r, c, s):
            s += g[r][c]
            if len(s) == 6:
                seen.add(s)
                return
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < 5 and 0 <= nc < 5:
                    dfs(nr, nc, s)

        for i in range(5):
            for j in range(5):
                dfs(i, j, "")
        print(len(seen))
        """,
        gen=g_jump,
        examples=["1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1\n1 1 1 2 1\n1 1 1 1 1\n", "0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n"],
        hints=["25칸 × 4^5 = 25,600 가지 경로라 모두 탐색해도 돼요.", "경로마다 만든 문자열을 set 에 넣으면 중복이 저절로 빠져요.", "방문 체크를 하지 않는 DFS예요(같은 칸 재방문 허용)."],
    ),
]

# ---------------------------------------------------------------- level 7

def g_jewel(r, big):
    n = r.randint(1, 100000 if big else 5)
    k = r.randint(1, 100000 if big else 4)
    lim = 10**6 if big else 10
    return lines([n, k], *[(r.randint(1, lim), r.randint(0, 10**6 if big else 20)) for _ in range(n)], *[r.randint(1, lim) for _ in range(k)])


def g_twosum(r, big):
    n = r.randint(2, 100000 if big else 8)
    a = r.sample(range(1, 10**6 if big else 20), n)
    x = a[0] + a[1] if r.random() < 0.8 else r.randint(2, 2 * 10**6 if big else 30)
    return lines(n, a, x)


def g_gas(r, big):
    n = r.randint(2, 100000 if big else 6)
    return lines(n, arr(r, n - 1, 1, 10**4 if big else 5), arr(r, n, 1, 10**4 if big else 9))


def g_window(r, big):
    n = r.randint(1, 100000 if big else 10)
    return lines(word(r, n, "abcdefgh" if big else "abcd"), r.randint(1, 5 if big else 3))


def g_sensor(r, big):
    n = r.randint(1, 10000 if big else 6)
    k = r.randint(1, max(1, n - 1)) if r.random() < 0.85 else r.randint(1, 1000 if big else 8)
    return lines(n, min(k, 1000), arr(r, n, -10**6 if big else -10, 10**6 if big else 10))


def g_deadline(r, big):
    n = r.randint(1, 200000 if big else 7)
    return lines(n, *[(r.randint(1, n if big else 4), r.randint(1, 10**5 if big else 9)) for _ in range(n)])


def g_bind(r, big):
    n = r.randint(1, 10000 if big else 7)
    return lines(n, *arr(r, n, -1000 if big else -3, 1000 if big else 3))


L7 = [
    dict(
        id="d7-1", level=7, title="보석 가방 채우기", kind="정렬 + 우선순위 큐 그리디", tier="골드 2", group="opt", band=3,
        task="""
        보석 N개가 있고 보석마다 무게와 가격이 있어요. 가방은 K개이고 가방마다 담을 수 있는 최대 무게가 있어요. 가방 하나에는 보석을 하나만 넣을 수 있어요.
        가방에 넣은 보석 가격 합의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N K (1 ≤ N, K ≤ 100,000), 다음 N줄에 보석의 무게와 가격, 다음 K줄에 가방의 최대 무게 (무게 1 ~ 10^6, 가격 0 ~ 10^6)",
        fmtOut="가격 합의 최댓값",
        answer=IO + """
        import heapq
        n, k = map(int, input().split())
        jewels = sorted(tuple(map(int, input().split())) for _ in range(n))
        bags = sorted(int(input()) for _ in range(k))
        heap = []
        i = total = 0
        for cap in bags:
            while i < n and jewels[i][0] <= cap:
                heapq.heappush(heap, -jewels[i][1])
                i += 1
            if heap:
                total -= heapq.heappop(heap)
        print(total)
        """,
        brute=IO + """
        n, k = map(int, input().split())
        js = [tuple(map(int, input().split())) for _ in range(n)]
        bags = [int(input()) for _ in range(k)]
        best = 0

        def go(b, used, v):
            global best
            best = max(best, v)
            if b == k:
                return
            go(b + 1, used, v)
            for j, (w, p) in enumerate(js):
                if not used >> j & 1 and w <= bags[b]:
                    go(b + 1, used | 1 << j, v + p)

        go(0, 0, 0)
        print(best)
        """,
        gen=g_jewel,
        timeLimitMs=8000,
        examples=["3 2\n1 65\n5 23\n2 99\n10\n2\n", "2 1\n5 10\n100 100\n11\n"],
        hints=["작은 가방부터 채워요. 작은 가방에 들어가는 보석은 큰 가방에도 들어가니까요.", "가방 용량 이하인 보석을 모두 '후보'로 최대 힙에 넣고, 가장 비싼 것 하나를 꺼내요.", "보석과 가방을 정렬해 두면 후보를 넣는 포인터 i는 앞으로만 움직여 전체 O((N+K) log N)."],
    ),
    dict(
        id="d7-2", level=7, title="합이 X인 두 수", kind="투 포인터", tier="실버 3", group="opt", band=1,
        task="""
        서로 다른 양의 정수 N개와 X가 주어져요. 두 수를 골라 합이 X가 되는 쌍(순서 없음)의 개수를 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 100,000), 둘째 줄에 서로 다른 정수 N개 (1 ~ 2×10^6), 셋째 줄에 X (2 ≤ X ≤ 2×10^6)",
        fmtOut="쌍의 개수",
        answer=IO + """
        n = int(input())
        a = sorted(map(int, input().split()))
        x = int(input())
        i, j, cnt = 0, n - 1, 0
        while i < j:
            s = a[i] + a[j]
            if s == x:
                cnt += 1
                i += 1
                j -= 1
            elif s < x:
                i += 1
            else:
                j -= 1
        print(cnt)
        """,
        brute=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        x = int(input())
        print(sum(1 for i in range(n) for j in range(i + 1, n) if a[i] + a[j] == x))
        """,
        gen=g_twosum,
        examples=["9\n5 12 7 10 9 1 2 3 11\n13\n", "1\n5\n10\n"],
        hints=["정렬하고 양 끝에 손가락을 하나씩 둬요.", "합이 작으면 왼쪽을, 크면 오른쪽을 한 칸 옮겨요.", "같으면 세고 둘 다 옮겨요. 수가 모두 달라서 가능해요."],
    ),
    dict(
        id="d7-3", level=7, title="가장 싸게 주유하기", kind="그리디", tier="실버 3", group="opt", band=1,
        task="""
        일직선 위에 도시 N개가 있고, 이웃한 도시 사이 도로 길이와 도시마다 기름 1리터 가격이 주어져요. 1km 가는 데 1리터가 필요하고, 차의 기름통은 무한히 커요.
        처음에 기름이 없을 때, 첫 도시에서 마지막 도시까지 가는 최소 비용을 구하세요.
        """,
        fmtIn="첫째 줄에 N (2 ≤ N ≤ 100,000), 둘째 줄에 도로 길이 N−1개, 셋째 줄에 리터당 가격 N개 (모두 1 ~ 10,000)",
        fmtOut="최소 비용",
        answer=IO + """
        n = int(input())
        road = list(map(int, input().split()))
        price = list(map(int, input().split()))
        cheapest = price[0]
        cost = 0
        for i in range(n - 1):
            cheapest = min(cheapest, price[i])
            cost += cheapest * road[i]
        print(cost)
        """,
        brute=IO + """
        from functools import lru_cache
        n = int(input())
        road = list(map(int, input().split()))
        price = list(map(int, input().split()))

        @lru_cache(None)
        def f(i):
            if i == n - 1:
                return 0
            best, d = float("inf"), 0
            for j in range(i + 1, n):
                d += road[j - 1]
                best = min(best, price[i] * d + f(j))
            return best

        print(f(0))
        """,
        gen=g_gas,
        examples=["4\n2 3 1\n5 2 4 1\n", "3\n1 1\n1 9 9\n"],
        hints=["지금까지 지나온 도시 중 가장 싼 곳에서 미리 넣어 두었다고 생각하면 돼요.", "도로 i를 지날 기름은 '0 ~ i 번 도시 중 최저가'로 사요.", "최저가를 갱신하며 한 번 훑으면 O(N)."],
    ),
    dict(
        id="d7-4", level=7, title="글자 K종류 이하 최장 구간", kind="슬라이딩 윈도", tier="골드 4", group="opt", band=2,
        task="""
        문자열 S에서 서로 다른 글자가 K종류 이하인 연속 구간 중 가장 긴 구간의 길이를 구하세요.
        """,
        fmtIn="첫째 줄에 S (영어 소문자, 길이 1 ~ 100,000), 둘째 줄에 K (1 ≤ K ≤ 26)",
        fmtOut="가장 긴 길이",
        answer=IO + """
        s = input().strip()
        k = int(input())
        cnt = {}
        best = left = 0
        for right, ch in enumerate(s):
            cnt[ch] = cnt.get(ch, 0) + 1
            while len(cnt) > k:
                c = s[left]
                cnt[c] -= 1
                if cnt[c] == 0:
                    del cnt[c]
                left += 1
            best = max(best, right - left + 1)
        print(best)
        """,
        brute=IO + """
        s = input().strip()
        k = int(input())
        n = len(s)
        print(max(j - i for i in range(n) for j in range(i + 1, n + 1) if len(set(s[i:j])) <= k))
        """,
        gen=g_window,
        examples=["abaccc\n2\n", "abcabc\n1\n"],
        hints=["오른쪽 끝을 한 칸씩 늘리고, 종류가 K를 넘으면 왼쪽 끝을 줄여요.", "구간 안 글자 개수를 딕셔너리로 세고, 0이 되면 지워서 len(cnt) 가 곧 종류 수가 되게 해요.", "두 포인터 모두 앞으로만 가므로 O(N)."],
    ),
    dict(
        id="d7-5", level=7, title="수신 기지국 세우기", kind="정렬 · 그리디", tier="골드 5", group="opt", band=2,
        task="""
        직선 위에 센서 N개가 있어요. 기지국 K개를 세우는데, 기지국 하나는 직선 위 한 구간을 맡고 그 구간 안의 센서와 통신해요. 모든 센서는 어떤 기지국과든 통신해야 해요.
        기지국들이 맡는 구간 길이의 합의 최솟값을 구하세요(구간 길이 = 오른쪽 끝 − 왼쪽 끝, 점 하나만 맡으면 0).
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 10,000), 둘째 줄에 K (1 ≤ K ≤ 1,000), 셋째 줄에 센서 좌표 N개 (절댓값 10^6 이하, 같은 좌표 가능)",
        fmtOut="구간 길이 합의 최솟값",
        answer=IO + """
        n = int(input())
        k = int(input())
        x = sorted(map(int, input().split()))
        gaps = sorted(x[i + 1] - x[i] for i in range(n - 1))
        print(sum(gaps[: max(0, n - k)]))
        """,
        brute=IO + """
        from functools import lru_cache
        n = int(input())
        k = int(input())
        x = sorted(map(int, input().split()))

        @lru_cache(None)
        def f(i, k):
            if i == n:
                return 0
            if k == 0:
                return float("inf")
            return min(x[j] - x[i] + f(j + 1, k - 1) for j in range(i, n))

        print(f(0, k))
        """,
        gen=g_sensor,
        examples=["6\n2\n1 6 9 3 6 7\n", "3\n5\n4 1 9\n"],
        hints=["정렬하면 기지국 구간은 연속한 센서 묶음이 돼요.", "K개로 나누는 것은 이웃 간격 N−1개 중 K−1개를 '끊는' 것과 같아요.", "가장 큰 간격 K−1개를 끊으면 남은 간격의 합이 답. 즉 작은 간격 N−K개의 합이에요."],
    ),
    dict(
        id="d7-6", level=7, title="마감 있는 과제 고르기", kind="우선순위 큐 그리디", tier="골드 2", group="opt", band=3,
        task="""
        과제 N개가 있고, 과제마다 마감일과 보상이 있어요. 하루에 과제 하나를 끝낼 수 있고, 마감일 당일까지 끝낸 과제만 보상을 받아요(1일째부터 시작).
        받을 수 있는 보상 합의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 200,000), 다음 N줄에 마감일 d와 보상 w (1 ≤ d ≤ N, 1 ≤ w ≤ 100,000)",
        fmtOut="보상 합의 최댓값",
        answer=IO + """
        import heapq
        n = int(input())
        tasks = sorted(tuple(map(int, input().split())) for _ in range(n))
        heap = []
        for d, w in tasks:
            heapq.heappush(heap, w)
            if len(heap) > d:
                heapq.heappop(heap)
        print(sum(heap))
        """,
        brute=IO + """
        n = int(input())
        t = [tuple(map(int, input().split())) for _ in range(n)]
        best = 0
        for m in range(1 << n):
            pick = sorted(t[i] for i in range(n) if m >> i & 1)
            if all(d >= day for day, (d, _) in enumerate(pick, 1)):
                best = max(best, sum(w for _, w in pick))
        print(best)
        """,
        gen=g_deadline,
        timeLimitMs=8000,
        examples=["7\n1 6\n1 7\n3 2\n3 1\n2 4\n2 5\n6 1\n", "3\n1 5\n1 3\n1 9\n"],
        hints=["마감일 순으로 과제를 보며 일단 고른 목록(최소 힙)에 넣어요.", "고른 개수가 지금 마감일 d를 넘으면 그중 보상이 가장 작은 과제를 버려요.", "끝까지 남은 과제는 모두 마감 안에 끝낼 수 있어요. 힙 합이 답."],
    ),
    dict(
        id="d7-7", level=7, title="수 묶어서 최대 합", kind="그리디 · 경우 나누기", tier="골드 4", group="opt", band=2,
        task="""
        수열의 두 수를 묶으면 그 둘의 곱으로 더해요. 각 수는 많아야 한 번 묶이고, 자기 자신과는 묶을 수 없어요. 묶지 않은 수는 그대로 더해요.
        수를 적절히 묶어서 만들 수 있는 합의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 10,000), 다음 N줄에 정수 (절댓값 1,000 이하)",
        fmtOut="합의 최댓값",
        answer=IO + """
        n = int(input())
        a = [int(input()) for _ in range(n)]
        pos = sorted((x for x in a if x > 1), reverse=True)
        ones = sum(1 for x in a if x == 1)
        neg = sorted(x for x in a if x <= 0)
        total = ones
        for i in range(0, len(pos) - 1, 2):
            total += pos[i] * pos[i + 1]
        if len(pos) % 2:
            total += pos[-1]
        for i in range(0, len(neg) - 1, 2):
            total += neg[i] * neg[i + 1]
        if len(neg) % 2:
            total += neg[-1]
        print(total)
        """,
        brute=IO + """
        from functools import lru_cache
        n = int(input())
        a = tuple(int(input()) for _ in range(n))

        @lru_cache(None)
        def f(rest):
            if not rest:
                return 0
            x, others = rest[0], rest[1:]
            best = x + f(others)
            for j in range(len(others)):
                best = max(best, x * others[j] + f(others[:j] + others[j + 1:]))
            return best

        print(f(a))
        """,
        gen=g_bind,
        examples=["4\n-1\n2\n1\n3\n", "6\n0\n1\n2\n4\n3\n5\n"],
        hints=["1보다 큰 양수는 큰 것끼리 곱하면 이득이에요. 1은 곱하지 말고 더해요(1 × x < 1 + x).", "음수는 작은 것(절댓값 큰 것)끼리 곱하면 양수가 돼요. 남은 음수 하나는 0이 있으면 0과 묶어 없애요.", "그래서 0은 음수 쪽에 넣어 함께 정렬하면 경우 나누기가 단순해져요."],
    ),
]

# ---------------------------------------------------------------- level 8

def g_apt(r, big):
    n = r.randint(1, 25 if big else 6)
    p = r.random() * 0.6 + 0.2
    return lines(n, *["".join("1" if r.random() < p else "0" for _ in range(n)) for _ in range(n)])


def g_hide(r, big):
    lim = 100000 if big else 30
    return lines([r.randint(0, lim), r.randint(0, lim)])


def g_knight(r, big):
    t = r.randint(1, 5 if big else 3)
    rows = [t]
    for _ in range(t):
        n = r.randint(4, 300 if big else 8)
        rows += [n, [r.randrange(n), r.randrange(n)], [r.randrange(n), r.randrange(n)]]
    return lines(*rows)


def g_bip(r, big):
    t = r.randint(1, 3)
    rows = [t]
    for _ in range(t):
        v = r.randint(2, 20000 if big else 7)
        bip = r.random() < 0.5
        side = [r.randint(0, 1) for _ in range(v)]
        es = set()
        for _ in range(r.randint(1, 50000 if big else 8)):
            a, b = r.randint(1, v), r.randint(1, v)
            if a == b or (bip and side[a - 1] == side[b - 1]):
                continue
            es.add((min(a, b), max(a, b)))
        if not es:
            es.add((1, 2))
        rows += [[v, len(es)], *es]
    return lines(*rows)


def g_keys(r, big):
    n, m = (r.randint(20, 50), r.randint(20, 50)) if big else (r.randint(2, 5), r.randint(2, 5))
    g = [[r.choice("....#") for _ in range(m)] for _ in range(n)]
    cells = r.sample([(i, j) for i in range(n) for j in range(m)], min(n * m, 8))
    sr, sc = cells[0]
    g[sr][sc] = "0"
    er, ec = cells[1]
    g[er][ec] = "1"
    for (i, j) in cells[2:]:
        g[i][j] = r.choice("abcABC" if big else "abAB")
    return lines([n, m], *["".join(row) for row in g])


def g_ice(r, big):
    n, m = (r.randint(30, 60), r.randint(30, 60)) if big else (r.randint(4, 8), r.randint(5, 9))
    g = [[0] * m for _ in range(n)]
    # two or three solid blocks joined by thin, low bridges -> they split as the bridges melt
    blocks = []
    for _ in range(r.randint(2, 3)):
        h = r.randint(1, max(1, (n - 2) // 2))
        w = r.randint(1, max(1, (m - 2) // 3))
        top, left = r.randint(1, n - 1 - h), r.randint(1, m - 1 - w)
        blocks.append((top, left, h, w))
        for i in range(top, top + h):
            for j in range(left, left + w):
                g[i][j] = r.randint(3, 10)
    for (t1, l1, _, _), (t2, l2, _, _) in zip(blocks, blocks[1:]):
        i, j = t1, l1
        while (i, j) != (t2, l2):
            if g[i][j] == 0:
                g[i][j] = r.randint(1, 3)
            if i != t2 and (j == l2 or r.random() < 0.5):
                i += 1 if t2 > i else -1
            else:
                j += 1 if l2 > j else -1
    for i in range(1, n - 1):
        for j in range(1, m - 1):
            if g[i][j] == 0 and r.random() < 0.15 and (g[i - 1][j] or g[i][j - 1]):
                g[i][j] = r.randint(1, 4)
    return lines([n, m], *g)


L8 = [
    dict(
        id="d8-1", level=8, title="단지 번호 붙이기", kind="BFS/DFS · 연결 요소", tier="실버 1", group="search", band=1,
        task="""
        N×N 지도에서 1은 집, 0은 빈 땅이에요. 상하좌우로 이어진 집들은 한 단지예요.
        단지의 개수를 출력하고, 단지마다 집의 수를 오름차순으로 한 줄에 하나씩 출력하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 25), 다음 N줄에 0과 1로 된 문자열",
        fmtOut="첫째 줄에 단지 수, 다음 줄부터 단지별 집 수 (오름차순)",
        answer=IO + """
        from collections import deque
        n = int(input())
        g = [list(input().strip()) for _ in range(n)]
        sizes = []
        for i in range(n):
            for j in range(n):
                if g[i][j] != "1":
                    continue
                g[i][j] = "0"
                q = deque([(i, j)])
                cnt = 0
                while q:
                    r, c = q.popleft()
                    cnt += 1
                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                        if 0 <= nr < n and 0 <= nc < n and g[nr][nc] == "1":
                            g[nr][nc] = "0"
                            q.append((nr, nc))
                sizes.append(cnt)
        sizes.sort()
        print(len(sizes))
        if sizes:
            print("\\n".join(map(str, sizes)))
        """,
        gen=g_apt,
        examples=["7\n0110100\n0110101\n1110101\n0000111\n0100000\n0111110\n0111000\n", "2\n00\n00\n"],
        hints=["아직 방문하지 않은 1을 만날 때마다 BFS를 한 번 돌려 그 단지를 통째로 칠해요.", "칠하면서(0으로 바꾸며) 집 수를 세요. 큐에 넣을 때 바로 표시해야 중복으로 안 들어가요.", "단지 크기 목록을 정렬해 출력해요."],
    ),
    dict(
        id="d8-2", level=8, title="술래잡기 한 줄", kind="BFS (수직선)", tier="실버 1", group="search", band=2,
        task="""
        술래는 점 N에, 친구는 점 K에 있어요(0 ~ 100,000). 술래는 1초마다 x−1, x+1, 2×x 중 한 곳으로 이동할 수 있어요.
        친구를 찾는 가장 빠른 시간(초)을 구하세요. 이동 중에도 0 ~ 100,000 밖으로는 나갈 수 없어요.
        """,
        fmtIn="첫째 줄에 N K",
        fmtOut="가장 빠른 시간",
        answer=IO + """
        from collections import deque
        n, k = map(int, input().split())
        LIM = 100000
        dist = [-1] * (LIM + 1)
        dist[n] = 0
        q = deque([n])
        while q:
            x = q.popleft()
            if x == k:
                break
            for y in (x - 1, x + 1, 2 * x):
                if 0 <= y <= LIM and dist[y] < 0:
                    dist[y] = dist[x] + 1
                    q.append(y)
        print(dist[k])
        """,
        gen=g_hide,
        examples=["5 17\n", "10 3\n"],
        hints=["점 하나가 정점, 1초 이동이 간선이에요. 모든 간선 길이가 1이니 BFS가 최단 시간이에요.", "dist 배열을 -1로 채워 방문 표시를 겸해요.", "K를 꺼내는 순간 끝내도 돼요."],
    ),
    dict(
        id="d8-3", level=8, title="순간이동은 공짜", kind="0-1 BFS", tier="골드 5", group="search", band=3,
        task="""
        술래는 점 N에, 친구는 점 K에 있어요(0 ~ 100,000). 걸어서 x−1 이나 x+1 로 가면 1초가 걸리고, 2×x 로 순간이동하면 0초가 걸려요.
        친구를 찾는 가장 빠른 시간(초)을 구하세요. 0 ~ 100,000 밖으로는 나갈 수 없어요.
        """,
        fmtIn="첫째 줄에 N K",
        fmtOut="가장 빠른 시간",
        answer=IO + """
        from collections import deque
        n, k = map(int, input().split())
        LIM = 100000
        INF = float("inf")
        dist = [INF] * (LIM + 1)
        dist[n] = 0
        q = deque([n])
        while q:
            x = q.popleft()
            for y, w in ((2 * x, 0), (x - 1, 1), (x + 1, 1)):
                if 0 <= y <= LIM and dist[x] + w < dist[y]:
                    dist[y] = dist[x] + w
                    if w == 0:
                        q.appendleft(y)
                    else:
                        q.append(y)
        print(dist[k])
        """,
        brute=IO + """
        import heapq
        n, k = map(int, input().split())
        LIM = 100000
        dist = {n: 0}
        pq = [(0, n)]
        while pq:
            d, x = heapq.heappop(pq)
            if d > dist[x]:
                continue
            for y, w in ((2 * x, 0), (x - 1, 1), (x + 1, 1)):
                if 0 <= y <= LIM and d + w < dist.get(y, 10**9):
                    dist[y] = d + w
                    heapq.heappush(pq, (d + w, y))
        print(dist[k])
        """,
        gen=g_hide,
        examples=["5 17\n", "3 24\n"],
        hints=["간선 길이가 0과 1 두 가지면 보통 BFS는 틀려요(먼저 꺼낸 것이 최단이 아니게 돼요).", "0-1 BFS: 길이 0인 이동은 deque 앞에, 1인 이동은 뒤에 넣어요.", "다익스트라로 풀어도 되지만 0-1 BFS가 O(V)로 더 빨라요."],
    ),
    dict(
        id="d8-4", level=8, title="나이트의 이동", kind="BFS (격자)", tier="실버 1", group="search", band=2,
        task="""
        N×N 체스판에서 나이트가 출발 칸에서 도착 칸까지 가는 최소 이동 횟수를 구하세요. 나이트는 한 번에 (±1, ±2) 또는 (±2, ±1) 만큼 움직여요.
        """,
        fmtIn="첫째 줄에 테스트 수 T (1 ≤ T ≤ 5). 각 테스트는 세 줄: N (4 ≤ N ≤ 300), 출발 칸 r c, 도착 칸 r c (0부터 셈)",
        fmtOut="테스트마다 한 줄에 최소 이동 횟수",
        answer=IO + """
        from collections import deque
        MOVES = ((1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2))
        out = []
        for _ in range(int(input())):
            n = int(input())
            sr, sc = map(int, input().split())
            er, ec = map(int, input().split())
            dist = [[-1] * n for _ in range(n)]
            dist[sr][sc] = 0
            q = deque([(sr, sc)])
            while q:
                r, c = q.popleft()
                if (r, c) == (er, ec):
                    break
                for dr, dc in MOVES:
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < n and 0 <= nc < n and dist[nr][nc] < 0:
                        dist[nr][nc] = dist[r][c] + 1
                        q.append((nr, nc))
            out.append(dist[er][ec])
        print("\\n".join(map(str, out)))
        """,
        gen=g_knight,
        timeLimitMs=8000,
        examples=["3\n8\n0 0\n7 0\n100\n0 0\n30 50\n10\n1 1\n1 1\n"],
        hints=["칸이 정점, 나이트 한 번 이동이 간선인 BFS예요.", "8가지 이동을 튜플 목록으로 두고 반복문으로 돌려요.", "N ≥ 4 면 모든 칸에 갈 수 있어서 -1 이 나오지 않아요."],
    ),
    dict(
        id="d8-5", level=8, title="두 편으로 나누기 (이분 그래프)", kind="BFS 색칠", tier="골드 4", group="search", band=2,
        task="""
        그래프의 정점을 두 편으로 나눠, 모든 간선이 서로 다른 편의 정점을 잇게 할 수 있으면 YES, 없으면 NO를 출력하세요.
        그래프는 여러 덩어리로 나뉘어 있을 수 있어요.
        """,
        fmtIn="첫째 줄에 테스트 수 T. 각 테스트의 첫 줄에 V E (2 ≤ V ≤ 20,000, 1 ≤ E ≤ 50,000), 다음 E줄에 간선 u v",
        fmtOut="테스트마다 YES 또는 NO",
        answer=IO + """
        from collections import deque
        out = []
        for _ in range(int(input())):
            v, e = map(int, input().split())
            adj = [[] for _ in range(v + 1)]
            for _ in range(e):
                a, b = map(int, input().split())
                adj[a].append(b)
                adj[b].append(a)
            color = [0] * (v + 1)
            ok = True
            for s in range(1, v + 1):
                if color[s] or not ok:
                    continue
                color[s] = 1
                q = deque([s])
                while q and ok:
                    x = q.popleft()
                    for y in adj[x]:
                        if color[y] == 0:
                            color[y] = -color[x]
                            q.append(y)
                        elif color[y] == color[x]:
                            ok = False
                            break
            out.append("YES" if ok else "NO")
        print("\\n".join(out))
        """,
        brute=IO + """
        out = []
        for _ in range(int(input())):
            v, e = map(int, input().split())
            es = [tuple(map(int, input().split())) for _ in range(e)]
            ok = any(all((m >> (a - 1) & 1) != (m >> (b - 1) & 1) for a, b in es) for m in range(1 << v))
            out.append("YES" if ok else "NO")
        print("\\n".join(out))
        """,
        gen=g_bip,
        timeLimitMs=8000,
        examples=["2\n3 2\n1 3\n2 3\n4 4\n1 2\n2 3\n3 4\n4 2\n"],
        hints=["시작 정점을 1색으로 칠하고, 이웃은 반대 색으로 칠하며 BFS 해요.", "이미 칠해진 이웃이 나와 같은 색이면 이분 그래프가 아니에요.", "덩어리가 여러 개일 수 있으니 칠해지지 않은 모든 정점에서 시작해 봐요."],
    ),
    dict(
        id="d8-6", level=8, title="열쇠와 문이 있는 미로", kind="상태 BFS (비트마스크)", tier="골드 1", group="search", band=3,
        task="""
        N×M 미로에서 0은 출발, 1은 출구, . 은 빈칸, # 은 벽이에요. 소문자 a~f 는 열쇠, 대문자 A~F 는 문이에요.
        열쇠 칸에 가면 그 열쇠를 줍고(계속 쓸 수 있음), 문은 같은 글자의 열쇠를 가지고 있어야 지나갈 수 있어요.
        상하좌우로 한 칸 이동이 1번일 때, 출구까지 최소 이동 횟수를 구하세요. 갈 수 없으면 -1.
        """,
        fmtIn="첫째 줄에 N M (1 ≤ N, M ≤ 50), 다음 N줄에 미로 (0은 정확히 하나, 1은 하나 이상)",
        fmtOut="최소 이동 횟수 또는 -1",
        answer=IO + """
        from collections import deque
        n, m = map(int, input().split())
        g = [input().strip() for _ in range(n)]
        for i in range(n):
            for j in range(m):
                if g[i][j] == "0":
                    sr, sc = i, j
        seen = [[[False] * 64 for _ in range(m)] for _ in range(n)]
        seen[sr][sc][0] = True
        q = deque([(sr, sc, 0, 0)])
        ans = -1
        while q:
            r, c, keys, d = q.popleft()
            if g[r][c] == "1":
                ans = d
                break
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if not (0 <= nr < n and 0 <= nc < m):
                    continue
                ch = g[nr][nc]
                if ch == "#":
                    continue
                nk = keys
                if "a" <= ch <= "f":
                    nk |= 1 << (ord(ch) - 97)
                elif "A" <= ch <= "F" and not keys >> (ord(ch) - 65) & 1:
                    continue
                if not seen[nr][nc][nk]:
                    seen[nr][nc][nk] = True
                    q.append((nr, nc, nk, d + 1))
        print(ans)
        """,
        gen=g_keys,
        timeLimitMs=8000,
        examples=["1 7\nf0.F..1\n", "5 5\n....1\n#1###\n.1.#0\n....A\n.1.#.\n"],
        hints=["같은 칸이라도 가진 열쇠가 다르면 다른 상황이에요. 상태 = (행, 열, 열쇠 묶음).", "열쇠 6종류는 비트 6개, 정수 0~63 하나로 나타내요. 줍기는 keys | (1 << k).", "visited 를 [행][열][열쇠] 3차원으로 두고 보통 BFS를 해요."],
    ),
    dict(
        id="d8-7", level=8, title="녹는 빙산", kind="시뮬레이션 + 연결 요소", tier="골드 4", group="search", band=3,
        task="""
        N×M 바다 지도에 빙산 높이가 적혀 있어요(0은 바다). 1년마다 빙산 칸의 높이가 상하좌우로 맞닿은 바다 칸 수만큼 동시에 줄어들어요(0 아래로는 안 내려감).
        빙산이 처음으로 두 덩어리 이상으로 나뉘는 해가 몇 년 뒤인지 구하세요. 다 녹을 때까지 나뉘지 않으면 0을 출력해요.
        """,
        fmtIn="첫째 줄에 N M (3 ≤ N, M ≤ 60), 다음 N줄에 높이 M개 (0 ~ 10). 테두리 칸은 항상 0이고, 처음에는 빙산이 한 덩어리예요.",
        fmtOut="몇 년 뒤인지 또는 0",
        answer=IO + """
        from collections import deque
        n, m = map(int, input().split())
        g = [list(map(int, input().split())) for _ in range(n)]
        D = ((1, 0), (-1, 0), (0, 1), (0, -1))

        def pieces():
            seen = [[False] * m for _ in range(n)]
            cnt = 0
            for i in range(n):
                for j in range(m):
                    if g[i][j] and not seen[i][j]:
                        cnt += 1
                        seen[i][j] = True
                        q = deque([(i, j)])
                        while q:
                            r, c = q.popleft()
                            for dr, dc in D:
                                nr, nc = r + dr, c + dc
                                if g[nr][nc] and not seen[nr][nc]:
                                    seen[nr][nc] = True
                                    q.append((nr, nc))
            return cnt

        year = 0
        while True:
            k = pieces()
            if k >= 2:
                print(year)
                break
            if k == 0:
                print(0)
                break
            melt = [[0] * m for _ in range(n)]
            for i in range(1, n - 1):
                for j in range(1, m - 1):
                    if g[i][j]:
                        melt[i][j] = sum(1 for dr, dc in D if g[i + dr][j + dc] == 0)
            for i in range(n):
                for j in range(m):
                    if melt[i][j]:
                        g[i][j] = max(0, g[i][j] - melt[i][j])
            year += 1
        """,
        gen=g_ice,
        timeLimitMs=8000,
        examples=["5 7\n0 0 0 0 0 0 0\n0 2 4 5 3 0 0\n0 3 0 2 5 2 0\n0 7 6 2 4 0 0\n0 0 0 0 0 0 0\n", "3 3\n0 0 0\n0 5 0\n0 0 0\n"],
        hints=["한 해 = '덩어리 수 세기' + '녹이기' 두 단계를 반복하는 시뮬레이션이에요.", "녹는 양은 모든 칸을 다 계산한 뒤 한꺼번에 반영해야 해요(동시에 녹으니까).", "덩어리가 2개 이상이면 그 해를, 0개가 되면 0을 출력하고 멈춰요."],
    ),
]

PROBLEMS = L6 + L7 + L8
