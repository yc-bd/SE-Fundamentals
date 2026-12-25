"""More level drills: common interview patterns that drills_a-c did not have."""
from drills_a import IO, arr, lines, word


def g_rotate(r, big):
    n, m = (r.randint(80, 100), r.randint(80, 100)) if big else (r.randint(1, 4), r.randint(1, 4))
    k = r.randint(-10**9, 10**9) if big else r.randint(-5, 5)
    return lines([n, m, k], *[arr(r, m, 0, 99) for _ in range(n)])


def g_gcd(r, big):
    n = r.randint(90000, 100000) if big else r.randint(2, 7)
    g = r.randint(2, 1000) if big else r.randint(1, 5)
    a = [g * r.randint(1, 10**6 if big else 6) for _ in range(n)]
    a[r.randrange(n)] = r.randint(1, 10**9 if big else 30)
    return lines(n, a)


def g_shifted(r, big):
    n = r.randint(28000, 30000) if big else r.randint(1, 8)
    a = sorted(r.sample(range(10**9 if big else 15), n))
    s = r.randrange(n)
    a = a[s:] + a[:s]
    q = 30000 if big else 6
    qs = [r.choice(a) if r.random() < 0.6 else r.randint(0, 10**9 if big else 15) for _ in range(q)]
    return lines([n, q], a, *qs)


def g_prefix(r, big):
    n, q, size, abc = (50000, 50000, 10, "abcd") if big else (r.randint(1, 6), r.randint(1, 5), 4, "ab")
    ws = [word(r, r.randint(1, size), abc) for _ in range(n)]
    qs = [word(r, r.randint(1, size), abc) for _ in range(q)]
    return lines([n, q], *ws, *qs)


def g_recent(r, big):
    n = 100000 if big else r.randint(1, 10)
    k = r.randint(100, 5000) if big else r.randint(1, 4)
    return lines([n, k], arr(r, n, 1, 8000 if big else 6))


def g_paren(r, big):
    return lines(r.randint(8, 9) if big else r.randint(1, 5))


def g_window(r, big):
    n = 100000 if big else r.randint(1, 9)
    return lines([n, r.randint(1, n)], arr(r, n, -10**6 if big else -9, 10**6 if big else 9))


def g_split(r, big):
    m = r.randint(80, 100) if big else r.randint(1, 4)
    ws = sorted({word(r, r.randint(1, 10 if big else 3), "ab") for _ in range(m)})
    r.shuffle(ws)
    size = 5000 if big else r.randint(1, 8)
    s = ""
    while len(s) < size:
        s += r.choice(ws)
    if r.random() < 0.4:
        i = r.randrange(len(s))
        s = s[:i] + "c" + s[i + 1:]
    return lines(s[:5000], len(ws), *ws)


def g_cycle(r, big):
    n = r.randint(90000, 100000) if big else r.randint(3, 7)
    m = n - 1 if big else r.randint(1, 8)
    es = []
    for _ in range(m):
        a, b = r.sample(range(1, n + 1), 2)
        es.append((a, b))
    return lines([n, m], *es)


def g_xor(r, big):
    n = r.randint(45000, 50000) if big else r.randint(2, 8)
    return lines(n, arr(r, n, 0, 2**20 - 1 if big else 31))


PROBLEMS = [
    dict(
        id="d2-6", level=2, title="판 돌리기", kind="2차원 리스트 · 구현", tier="실버 5", group="impl", band=1,
        task="""
        N행 M열의 숫자판을 90도씩 K번 돌린 모습을 출력하세요. K가 양수면 시계 방향, 음수면 반시계 방향이에요.
        """,
        fmtIn="첫째 줄에 N, M, K (1 ≤ N, M ≤ 100, -10⁹ ≤ K ≤ 10⁹), 다음 N줄에 수 M개 (0 ~ 99)",
        fmtOut="돌린 판을 한 줄에 한 행씩, 공백으로 구분해 출력",
        answer=IO + """
        n, m, k = map(int, input().split())
        board = [list(map(int, input().split())) for _ in range(n)]
        for _ in range(k % 4):
            board = [list(row) for row in zip(*board[::-1])]
        for row in board:
            print(*row)
        """,
        brute=IO + """
        n, m, k = map(int, input().split())
        g = [list(map(int, input().split())) for _ in range(n)]
        for _ in range((k % 4 + 4) % 4):
            h = [[0] * len(g) for _ in range(len(g[0]))]
            for i in range(len(g)):
                for j in range(len(g[0])):
                    h[j][len(g) - 1 - i] = g[i][j]
            g = h
        for row in g:
            print(*row)
        """,
        gen=g_rotate,
        examples=["2 3 1\n1 2 3\n4 5 6\n", "2 3 -1\n1 2 3\n4 5 6\n"],
        hints=["네 번 돌리면 제자리예요. 실제로 돌릴 횟수는 k % 4 이고, 파이썬에서는 음수도 -1 % 4 = 3 이라 그대로 맞아요.", "시계 방향으로 한 번: (i, j) 칸은 (j, N-1-i) 칸으로 가요. 행과 열의 수도 서로 바뀌어요.", "행 순서를 뒤집고 행과 열을 바꾸면 한 줄이에요: zip(*board[::-1])"],
    ),
    dict(
        id="d3-6", level=3, title="하나만 빼고 최대공약수", kind="앞뒤 누적", tier="골드 3", group="ds", band=2,
        task="""
        자연수 N개 가운데 하나를 빼고, 남은 수들의 최대공약수를 가장 크게 만들려고 해요. 그 최대공약수를 구하세요.
        """,
        fmtIn="첫째 줄에 N (2 ≤ N ≤ 100,000), 둘째 줄에 자연수 N개 (1 ~ 10⁹)",
        fmtOut="만들 수 있는 가장 큰 최대공약수",
        answer=IO + """
        from math import gcd
        n = int(input())
        a = list(map(int, input().split()))
        # left[i]: a[0..i-1]의 최대공약수, right[i]: a[i..]의 최대공약수
        left = [0] * (n + 1)
        right = [0] * (n + 1)
        for i in range(n):
            left[i + 1] = gcd(left[i], a[i])
        for i in range(n - 1, -1, -1):
            right[i] = gcd(right[i + 1], a[i])
        print(max(gcd(left[i], right[i + 1]) for i in range(n)))
        """,
        brute=IO + """
        from math import gcd
        n = int(input())
        a = list(map(int, input().split()))
        best = 0
        for i in range(n):
            g = 0
            for x in a[:i] + a[i + 1:]:
                g = gcd(g, x)
            best = max(best, g)
        print(best)
        """,
        gen=g_gcd,
        examples=["4\n12 18 7 24\n", "2\n5 9\n"],
        hints=["매번 하나를 빼고 처음부터 다시 구하면 N²번이에요. 합처럼 '되돌려 빼기'도 안 돼요.", "앞에서부터의 최대공약수와 뒤에서부터의 최대공약수를 미리 구해 둬요.", "i를 뺀 답은 gcd(왼쪽 누적[i], 오른쪽 누적[i+1]) 이에요. gcd(0, x) = x 라서 끝 칸도 그대로 돼요."],
    ),
    dict(
        id="d4-7", level=4, title="밀린 책꽂이에서 찾기", kind="이분 탐색 (변형)", tier="골드 5", group="opt", band=2,
        task="""
        오름차순으로 꽂힌 서로 다른 번호의 책 N권이 있었는데, 앞쪽 몇 권을 통째로 뽑아 순서 그대로 맨 뒤에 꽂았어요. (0권일 수도 있어요.)
        지금 꽂힌 순서가 주어질 때, 번호 X인 책의 위치를 Q번 답하세요.
        """,
        fmtIn="첫째 줄에 N, Q (1 ≤ N, Q ≤ 30,000), 둘째 줄에 지금 꽂힌 번호 N개 (0 ~ 10⁹), 다음 Q줄에 X",
        fmtOut="X마다 한 줄에 위치(1부터). 없으면 -1",
        answer=IO + """
        n, q = map(int, input().split())
        a = list(map(int, input().split()))
        out = []
        for _ in range(q):
            x = int(input())
            lo, hi = 0, n - 1
            ans = -1
            while lo <= hi:
                mid = (lo + hi) // 2
                if a[mid] == x:
                    ans = mid + 1
                    break
                if a[lo] <= a[mid]:  # 왼쪽 절반이 정렬되어 있음
                    if a[lo] <= x < a[mid]:
                        hi = mid - 1
                    else:
                        lo = mid + 1
                else:  # 오른쪽 절반이 정렬되어 있음
                    if a[mid] < x <= a[hi]:
                        lo = mid + 1
                    else:
                        hi = mid - 1
            out.append(ans)
        print("\\n".join(map(str, out)))
        """,
        brute=IO + """
        n, q = map(int, input().split())
        a = list(map(int, input().split()))
        for _ in range(q):
            x = int(input())
            print(a.index(x) + 1 if x in a else -1)
        """,
        gen=g_shifted,
        examples=["6 3\n15 20 31 2 7 9\n7\n15\n8\n", "1 1\n5\n5\n"],
        hints=["가운데에서 자르면 왼쪽 절반과 오른쪽 절반 중 적어도 하나는 온전히 오름차순이에요.", "a[lo] <= a[mid] 이면 왼쪽이 정렬된 쪽이에요. X가 그 범위 안에 있는지는 양 끝만 보면 알아요.", "범위 안이면 그쪽으로, 아니면 반대쪽으로 가요. 딕셔너리로도 풀리지만 이분 탐색으로 연습해 보세요."],
    ),
    dict(
        id="d5-7", level=5, title="자동 완성 개수", kind="해시 (접두사)", tier="실버 2", group="ds", band=1,
        task="""
        검색창에 글자를 입력하면 그 글자로 시작하는 단어의 수를 보여 주려고 해요.
        단어 N개가 주어질 때, 입력 Q개마다 그 입력으로 시작하는 단어가 몇 개인지 구하세요. 같은 단어가 여러 번 나오면 각각 세요.
        """,
        fmtIn="첫째 줄에 N, Q (1 ≤ N, Q ≤ 50,000), 다음 N줄에 단어, 다음 Q줄에 입력 (모두 영어 소문자 1 ~ 10글자)",
        fmtOut="입력마다 한 줄에 단어 수",
        answer=IO + """
        n, q = map(int, input().split())
        count = {}
        for _ in range(n):
            w = input().strip()
            for i in range(1, len(w) + 1):
                p = w[:i]
                count[p] = count.get(p, 0) + 1
        print("\\n".join(str(count.get(input().strip(), 0)) for _ in range(q)))
        """,
        brute=IO + """
        n, q = map(int, input().split())
        ws = [input().strip() for _ in range(n)]
        for _ in range(q):
            p = input().strip()
            print(sum(w.startswith(p) for w in ws))
        """,
        gen=g_prefix,
        examples=["4 3\napple\napply\nape\nbanana\nap\nappl\ncat\n", "3 2\na\na\nab\na\nabc\n"],
        hints=["입력마다 모든 단어를 startswith 로 보면 25억 번이에요. 단어 쪽에서 미리 세어 둬요.", "단어 하나의 앞부분은 길이만큼, 최대 10개뿐이에요.", "앞부분을 키로 하는 딕셔너리에 1씩 더해요. 글자마다 가지를 뻗는 트라이(Trie)도 같은 생각이에요."],
    ),
    dict(
        id="d5-8", level=5, title="최근 본 상품", kind="해시 + 순서 (LRU)", tier="실버 1", group="ds", band=2,
        task="""
        쇼핑몰이 최근에 본 상품을 최대 K개 기억해요. 상품을 보면 목록의 맨 앞으로 가고, 이미 목록에 있던 상품이면 원래 자리에서 빠져 맨 앞으로 옮겨져요.
        K개를 넘으면 가장 오래전에 본 상품이 빠져요. N번 상품을 본 뒤의 목록과, 이미 목록에 있던 상품을 본 횟수를 구하세요.
        """,
        fmtIn="첫째 줄에 N, K (1 ≤ N, K ≤ 100,000), 둘째 줄에 본 순서대로 상품 번호 N개",
        fmtOut="첫째 줄에 이미 있던 상품을 본 횟수, 둘째 줄에 목록을 최근에 본 것부터 공백으로 구분해 출력",
        answer=IO + """
        from collections import OrderedDict
        n, k = map(int, input().split())
        recent = OrderedDict()  # 뒤쪽이 최근
        hit = 0
        for x in map(int, input().split()):
            if x in recent:
                hit += 1
                recent.move_to_end(x)
            else:
                recent[x] = True
                if len(recent) > k:
                    recent.popitem(last=False)
        print(hit)
        print(*reversed(recent))
        """,
        brute=IO + """
        n, k = map(int, input().split())
        a = []
        hit = 0
        for x in map(int, input().split()):
            if x in a:
                hit += 1
                a.remove(x)
            a.insert(0, x)
            a = a[:k]
        print(hit)
        print(*a)
        """,
        gen=g_recent,
        examples=["6 3\n1 2 3 1 4 2\n", "3 1\n5 5 7\n"],
        hints=["리스트에서 찾고 빼는 것은 매번 O(K)예요. '있나?'는 해시로 O(1)에 확인해요.", "순서까지 기억하는 해시가 필요해요. 파이썬 딕셔너리는 넣은 순서를 기억하고, OrderedDict 는 move_to_end 까지 있어요.", "본 상품은 move_to_end, 넘치면 popitem(last=False) 로 가장 오래된 것을 빼요."],
    ),
    dict(
        id="d6-7", level=6, title="올바른 괄호 모두 만들기", kind="백트래킹", tier="실버 1", group="search", band=2,
        task="""
        여는 괄호 N개와 닫는 괄호 N개로 만들 수 있는 올바른 괄호 문자열을 모두, 사전 순으로 출력하세요. 문자 ( 가 ) 보다 앞서요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 9)",
        fmtOut="한 줄에 하나씩, 사전 순으로 출력",
        answer=IO + """
        n = int(input())
        out = []
        path = []

        def go(opened, closed):
            if closed == n:
                out.append("".join(path))
                return
            if opened < n:
                path.append("(")
                go(opened + 1, closed)
                path.pop()
            if closed < opened:
                path.append(")")
                go(opened, closed + 1)
                path.pop()

        go(0, 0)
        print("\\n".join(out))
        """,
        brute=IO + """
        from itertools import product
        n = int(input())
        for t in product("()", repeat=2 * n):
            d = 0
            for ch in t:
                d += 1 if ch == "(" else -1
                if d < 0:
                    break
            if d == 0:
                print("".join(t))
        """,
        gen=g_paren,
        examples=["2\n", "3\n"],
        hints=["2의 18제곱 가지를 다 만들어 거르지 말고, 틀릴 길은 처음부터 가지 않아요.", "여는 괄호는 아직 N개를 안 썼을 때, 닫는 괄호는 '쓴 여는 괄호보다 적을 때'만 붙일 수 있어요.", "여는 괄호를 먼저 시도하면 저절로 사전 순이에요. 돌아올 때 path.pop() 을 잊지 마세요."],
    ),
    dict(
        id="d7-8", level=7, title="가장 따뜻한 K일", kind="슬라이딩 윈도 (고정 길이)", tier="실버 3", group="opt", band=1,
        task="""
        N일 동안의 기온이 주어져요. 연속한 K일의 기온 합 가운데 가장 큰 값과, 그 구간이 시작하는 날을 구하세요. 여러 구간이면 가장 먼저 시작하는 것을 골라요.
        """,
        fmtIn="첫째 줄에 N, K (1 ≤ K ≤ N ≤ 100,000), 둘째 줄에 기온 N개 (-10⁶ ~ 10⁶)",
        fmtOut="가장 큰 합과 시작하는 날(1부터)을 공백으로 구분해 출력",
        answer=IO + """
        n, k = map(int, input().split())
        a = list(map(int, input().split()))
        total = sum(a[:k])
        best, start = total, 1
        for i in range(k, n):
            total += a[i] - a[i - k]
            if total > best:
                best, start = total, i - k + 2
        print(best, start)
        """,
        brute=IO + """
        n, k = map(int, input().split())
        a = list(map(int, input().split()))
        sums = [sum(a[i:i + k]) for i in range(n - k + 1)]
        print(max(sums), sums.index(max(sums)) + 1)
        """,
        gen=g_window,
        examples=["6 3\n1 5 2 8 -3 4\n", "4 2\n-1 -1 -1 -1\n"],
        hints=["창을 한 칸 밀면 새로 들어온 하루를 더하고 빠져나간 하루를 빼면 돼요.", "처음 K일의 합을 먼저 구하고, 그 값을 최댓값의 시작값으로 둬요. 0으로 두면 기온이 모두 음수일 때 틀려요.", "a[i] 를 더할 때 빠지는 날은 a[i-k] 예요. 앞선 구간을 고르려면 > 일 때만 바꿔요."],
    ),
    dict(
        id="d7-9", level=7, title="창 안의 최댓값", kind="슬라이딩 윈도 + 덱", tier="골드 1", group="opt", band=3,
        task="""
        수 N개가 한 줄로 놓여 있고, 길이 K인 창이 왼쪽 끝에서 오른쪽 끝까지 한 칸씩 움직여요. 창이 멈추는 자리마다 창 안의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N, K (1 ≤ K ≤ N ≤ 100,000), 둘째 줄에 수 N개 (-10⁶ ~ 10⁶)",
        fmtOut="최댓값 N-K+1개를 공백으로 구분해 출력",
        answer=IO + """
        from collections import deque
        n, k = map(int, input().split())
        a = list(map(int, input().split()))
        q = deque()  # 번호를 담고, 값은 앞에서 뒤로 갈수록 작아짐
        out = []
        for i in range(n):
            while q and a[q[-1]] <= a[i]:
                q.pop()
            q.append(i)
            if q[0] <= i - k:
                q.popleft()
            if i >= k - 1:
                out.append(a[q[0]])
        print(*out)
        """,
        brute=IO + """
        n, k = map(int, input().split())
        a = list(map(int, input().split()))
        print(*[max(a[i:i + k]) for i in range(n - k + 1)])
        """,
        gen=g_window,
        examples=["8 3\n1 3 -1 -3 5 3 6 7\n", "3 1\n4 2 9\n"],
        hints=["합과 달리 최댓값은 빠져나간 수를 '빼서' 고칠 수 없어요. 앞으로 최댓값이 될 수 있는 후보만 남겨 둬요.", "새 수보다 작거나 같은 앞의 수들은 새 수보다 먼저 나가니까 다시는 최댓값이 못 돼요. 덱 뒤에서 지워요.", "덱에는 번호를 넣어요. 맨 앞 번호가 창을 벗어났으면(i-k 이하) popleft, 그러면 맨 앞이 답이에요. 모두 한 번씩만 들어가고 나와서 O(N)이에요."],
    ),
    dict(
        id="d9-8", level=9, title="띄어쓰기 되살리기", kind="DP (문자열)", tier="골드 4", group="dp", band=2,
        task="""
        띄어쓰기가 사라진 문자열 S와 사전에 있는 단어 M개가 주어져요. 단어는 여러 번 써도 돼요.
        S를 사전 단어로만 빈틈없이 나눌 때 필요한 단어 수의 최솟값을 구하세요.
        """,
        fmtIn="첫째 줄에 S (길이 1 ~ 5,000), 둘째 줄에 M (1 ≤ M ≤ 100), 다음 M줄에 서로 다른 단어 (길이 1 ~ 10). 모두 영어 소문자",
        fmtOut="단어 수의 최솟값. 나눌 수 없으면 -1",
        answer=IO + """
        s = input().strip()
        m = int(input())
        words = {input().strip() for _ in range(m)}
        INF = float("inf")
        n = len(s)
        dp = [0] + [INF] * n  # dp[i]: 앞 i글자를 나누는 최소 단어 수
        for i in range(1, n + 1):
            for size in range(1, min(10, i) + 1):
                if dp[i - size] + 1 < dp[i] and s[i - size:i] in words:
                    dp[i] = dp[i - size] + 1
        print(dp[n] if dp[n] < INF else -1)
        """,
        brute=IO + """
        s = input().strip()
        words = [input().strip() for _ in range(int(input()))]

        def go(t):
            if not t:
                return 0
            return min([go(t[len(w):]) + 1 for w in words if t.startswith(w)], default=10**9)

        x = go(s)
        print(x if x < 10**9 else -1)
        """,
        gen=g_split,
        examples=["icecreamcake\n4\nice\ncream\nicecream\ncake\n", "abcd\n2\nab\nabc\n"],
        hints=["긴 단어부터 떼는 욕심은 두 번째 예제에서 막혀요. abc 를 떼면 d 가 남아요.", "dp[i] = 앞 i글자를 나누는 최소 단어 수. 마지막 단어의 길이를 1부터 10까지 모두 해 봐요.", "마지막 단어가 s[i-size:i] 이고 사전에 있으면 dp[i-size] + 1 이 후보예요. dp[0] = 0."],
    ),
    dict(
        id="d10-6", level=10, title="처음 고리가 생긴 순간", kind="유니온 파인드", tier="골드 4", group="graph", band=2,
        task="""
        점 N개에 선을 M번 차례로 그어요. 선을 그어서 처음으로 고리(출발한 점으로 되돌아오는 길)가 생기는 것은 몇 번째 선인지 구하세요.
        이미 이어진 두 점을 한 번 더 이어도 고리로 봐요.
        """,
        fmtIn="첫째 줄에 N, M (2 ≤ N ≤ 100,000, 1 ≤ M ≤ 100,000), 다음 M줄에 선으로 이을 서로 다른 두 점 (1 ~ N)",
        fmtOut="처음 고리를 만든 선의 순서(1부터). 끝까지 없으면 0",
        answer=IO + """
        n, m = map(int, input().split())
        parent = list(range(n + 1))

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        ans = 0
        for i in range(1, m + 1):
            a, b = map(int, input().split())
            ra, rb = find(a), find(b)
            if ra == rb:
                ans = i
                break
            parent[ra] = rb
        print(ans)
        """,
        brute=IO + """
        n, m = map(int, input().split())
        g = [[] for _ in range(n + 1)]
        ans = 0
        for i in range(1, m + 1):
            a, b = map(int, input().split())
            seen = {a}
            st = [a]
            while st:
                x = st.pop()
                for y in g[x]:
                    if y not in seen:
                        seen.add(y)
                        st.append(y)
            if b in seen:
                ans = i
                break
            g[a].append(b)
            g[b].append(a)
        print(ans)
        """,
        gen=g_cycle,
        examples=["5 5\n1 2\n3 4\n2 3\n4 1\n4 5\n", "4 2\n1 2\n3 4\n"],
        hints=["새 선이 고리를 만드는 것은 두 점이 이미 이어져 있을 때예요.", "선마다 BFS 로 확인하면 N×M 이에요. '같은 무리인가?'만 빠르게 답하면 돼요.", "find(a) == find(b) 이면 그 선이 답이고, 아니면 두 무리를 합쳐요."],
    ),
    dict(
        id="d11-4", level=11, title="가장 큰 XOR 쌍", kind="비트 · 접두사 집합", tier="골드 1", group="ds", band=3,
        task="""
        수 N개에서 두 개를 골라 XOR(^) 한 값의 최댓값을 구하세요.
        """,
        fmtIn="첫째 줄에 N (2 ≤ N ≤ 50,000), 둘째 줄에 수 N개 (0 이상 2²⁰ 미만)",
        fmtOut="XOR의 최댓값",
        answer=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        best = 0
        for bit in range(19, -1, -1):
            heads = {x >> bit for x in a}  # 위쪽 비트만 남긴 값들
            want = best << 1 | 1  # 이번 비트도 1로 만들 수 있을까?
            best = want if any(h ^ want in heads for h in heads) else want - 1
        print(best)
        """,
        brute=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        print(max(a[i] ^ a[j] for i in range(n) for j in range(i)))
        """,
        gen=g_xor,
        examples=["6\n3 10 5 25 2 8\n", "2\n7 7\n"],
        hints=["높은 비트가 1인 쪽이 아래 비트를 다 합친 것보다 커요. 그래서 위 비트부터 욕심내서 1로 만들어요.", "p ^ q = w 이면 q = p ^ w 예요. 위쪽 비트만 남긴 값들을 set 에 넣고, p ^ w 가 set 에 있는지 봐요.", "비트마다 '지금까지의 답 뒤에 1을 붙인 값'이 가능한지 확인해요. 20비트 × N번이에요. 비트를 글자로 보는 트라이로도 풀 수 있어요."],
    ),
]
