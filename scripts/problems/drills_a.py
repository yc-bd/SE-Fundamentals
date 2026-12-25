"""Level drills for levels 1-5 (기초 입출력 · 문자열 · 누적 합/정렬 · 이분 탐색 · 스택/해시)."""

IO = "import sys\ninput = sys.stdin.readline\n"


def lines(*rows):
    return "\n".join(" ".join(map(str, r)) if isinstance(r, (list, tuple)) else str(r) for r in rows) + "\n"


def arr(r, n, lo, hi):
    return [r.randint(lo, hi) for _ in range(n)]


def word(r, n, alpha="abcdefghijklmnopqrstuvwxyz"):
    return "".join(r.choice(alpha) for _ in range(n))


# ---------------------------------------------------------------- level 1

def g_receipt(r, big):
    n = r.randint(1, 100 if big else 6)
    items = [(r.randint(1, 1000000 if big else 5000), r.randint(1, 10)) for _ in range(n)]
    x = sum(a * b for a, b in items) + (0 if r.random() < 0.5 else r.choice([-1, 1]) * r.randint(1, 1000))
    return lines(x, n, *items)


def g_clock(r, big):
    return lines([r.randint(0, 23), r.randint(0, 59)], r.randint(0, 100000 if big else 2000))


def g_maxpos(r, big):
    n = r.randint(1, 100000 if big else 10)
    return lines(n, arr(r, n, -5 if not big else -10**9, 5 if not big else 10**9))


L1 = [
    dict(
        id="d1-1", level=1, title="영수증 확인", kind="입출력 · 반복문", tier="브론즈 4", group="impl", band=1,
        task="""
        영수증에 적힌 총 금액 X와 물건 N종류의 가격·개수가 주어져요.
        물건 가격 × 개수를 모두 더한 값이 X와 같으면 Yes, 다르면 No를 출력하세요.
        """,
        fmtIn="첫째 줄에 X (1 ≤ X ≤ 10^9), 둘째 줄에 N (1 ≤ N ≤ 100), 다음 N줄에 가격 a와 개수 b",
        fmtOut="Yes 또는 No",
        answer=IO + """
        x = int(input())
        n = int(input())
        total = 0
        for _ in range(n):
            a, b = map(int, input().split())
            total += a * b
        print("Yes" if total == x else "No")
        """,
        gen=g_receipt,
        examples=["260000\n4\n20000 5\n30000 2\n10000 6\n5000 8\n", "250000\n4\n20000 5\n30000 2\n10000 6\n5000 8\n"],
        hints=["한 줄씩 읽으며 a * b 를 total 에 더해요.", "다 더한 뒤 한 번만 비교해요.", "print('Yes' if total == x else 'No')"],
    ),
    dict(
        id="d1-2", level=1, title="알람 시각 계산", kind="입출력 · 나머지 연산", tier="브론즈 3", group="impl", band=1,
        task="""
        지금 시각 H시 M분에서 T분이 지난 뒤의 시각을 구하세요. 24시가 지나면 0시부터 다시 세요.
        """,
        fmtIn="첫째 줄에 H M (0 ≤ H ≤ 23, 0 ≤ M ≤ 59), 둘째 줄에 T (0 ≤ T ≤ 100,000)",
        fmtOut="H M (공백으로 구분, 앞에 0을 붙이지 않음)",
        answer=IO + """
        h, m = map(int, input().split())
        t = int(input())
        x = (h * 60 + m + t) % (24 * 60)
        print(x // 60, x % 60)
        """,
        gen=g_clock,
        examples=["14 30\n20\n", "23 48\n25\n"],
        hints=["시각을 '자정부터 몇 분'으로 바꾸면 더하기 한 번이에요.", "하루는 1440분이라 % 1440 으로 넘친 날을 버려요.", "다시 // 60 과 % 60 으로 시·분을 나눠요."],
    ),
    dict(
        id="d1-3", level=1, title="최고점과 그 위치", kind="리스트 · 반복문", tier="브론즈 3", group="impl", band=1,
        task="""
        N개의 정수가 주어져요. 가장 큰 값, 그 값이 처음 나오는 위치(1부터 셈), 그 값이 나오는 횟수를 출력하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 100,000), 둘째 줄에 정수 N개 (절댓값 10^9 이하)",
        fmtOut="세 줄에 최댓값, 처음 위치, 횟수",
        answer=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        mx = max(a)
        print(mx)
        print(a.index(mx) + 1)
        print(a.count(mx))
        """,
        gen=g_maxpos,
        examples=["6\n3 29 38 12 57 57\n", "3\n-5 -5 -7\n"],
        hints=["max, index, count 세 가지 내장 함수면 충분해요.", "index 는 0부터 세므로 +1 해요.", "모두 O(N)이라 10만 개도 금방이에요."],
    ),
]

# ---------------------------------------------------------------- level 2

def g_pal(r, big):
    n = r.randint(1, 100000 if big else 8)
    alpha = "abc" if not big else "abcdefghij"
    s = word(r, n, alpha)
    if r.random() < 0.5:
        h = word(r, n // 2, alpha)
        s = h + (r.choice(alpha) if n % 2 else "") + h[::-1]
        s = "".join(r.sample(s, len(s))) if s else "a"
    return s + "\n"


def g_rle(r, big):
    out = []
    n = r.randint(1, 2000 if big else 6)
    for _ in range(n):
        out.append(r.choice("abcz") * r.randint(1, 30 if big else 4))
    return "".join(out) + "\n"


def g_snail(r, big):
    return f"{r.randint(1, 30 if big else 6)}\n"


def g_tag(r, big):
    parts = []
    for _ in range(r.randint(1, 300 if big else 5)):
        k = r.random()
        if k < 0.25:
            parts.append("<" + " ".join(word(r, r.randint(1, 4), "abcxyz") for _ in range(r.randint(1, 2))) + ">")
        elif k < 0.4:
            parts.append(" ")
        else:
            parts.append(word(r, r.randint(1, 6), "abcde0123"))
    s = "".join(parts).strip()
    while "  " in s:
        s = s.replace("  ", " ")
    return (s or "a") + "\n"


def g_log(r, big):
    users = [word(r, r.randint(2, 5), "abcdefg") for _ in range(r.randint(1, 300 if big else 4))]
    pages = ["/home", "/algo", "/sql", "/gomoku", "/profile", "/exam"]
    n = r.randint(1, 50000 if big else 8)
    return lines(n, *[f"{r.choice(users)} {r.choice(pages)}" for _ in range(n)])


L2 = [
    dict(
        id="d2-1", level=2, title="회문으로 바꿀 수 있나", kind="문자열 · 빈도 세기", tier="브론즈 1", group="ds", band=1,
        task="""
        영어 소문자 문자열 S의 글자 순서를 마음대로 바꿔서 회문(앞뒤로 읽어도 같은 문자열)을 만들 수 있으면 YES, 없으면 NO를 출력하세요.
        """,
        fmtIn="첫째 줄에 S (길이 1 ~ 100,000)",
        fmtOut="YES 또는 NO",
        answer=IO + """
        from collections import Counter
        s = input().strip()
        odd = sum(1 for c in Counter(s).values() if c % 2)
        print("YES" if odd <= 1 else "NO")
        """,
        brute=IO + """
        from itertools import permutations
        s = input().strip()
        ok = any(p == p[::-1] for p in set(permutations(s)))
        print("YES" if ok else "NO")
        """,
        gen=g_pal,
        examples=["aabbc\n", "abc\n"],
        hints=["회문은 가운데를 빼면 모든 글자가 짝을 이뤄요.", "개수가 홀수인 글자가 몇 종류인지 세요.", "홀수 글자가 0개 또는 1개면 YES 예요."],
    ),
    dict(
        id="d2-2", level=2, title="연속 글자 압축", kind="문자열 · 구현", tier="브론즈 1", group="impl", band=1,
        task="""
        같은 글자가 연속으로 나오는 구간을 '글자 + 개수'로 줄여 쓰세요. 개수가 1이면 숫자를 쓰지 않아요.
        예: aaabcc → a3bc2
        """,
        fmtIn="첫째 줄에 영어 소문자 문자열 (길이 1 ~ 100,000)",
        fmtOut="압축한 문자열",
        answer=IO + """
        s = input().strip()
        out = []
        i = 0
        while i < len(s):
            j = i
            while j < len(s) and s[j] == s[i]:
                j += 1
            out.append(s[i] + (str(j - i) if j - i > 1 else ""))
            i = j
        print("".join(out))
        """,
        brute=IO + """
        from itertools import groupby
        s = input().strip()
        print("".join(k + (str(n) if n > 1 else "") for k, n in ((k, len(list(g))) for k, g in groupby(s))))
        """,
        gen=g_rle,
        examples=["aaabcc\n", "zzzzzzzzzzzza\n"],
        hints=["i 에서 시작해 같은 글자가 끝나는 j 를 찾아요.", "구간 길이는 j - i, 다음 시작은 j 예요.", "itertools.groupby 를 쓰면 더 짧아요."],
    ),
    dict(
        id="d2-3", level=2, title="달팽이 배열", kind="2차원 리스트 · 시뮬레이션", tier="실버 4", group="impl", band=1,
        task="""
        N×N 표의 왼쪽 위 칸에서 시작해 오른쪽 → 아래 → 왼쪽 → 위 방향으로 돌며 1부터 N²까지 차례로 채우세요.
        벽이나 이미 채운 칸을 만나면 시계 방향으로 꺾어요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 30)",
        fmtOut="N줄에 표의 각 행을 공백으로 구분해 출력",
        answer=IO + """
        n = int(input())
        g = [[0] * n for _ in range(n)]
        dr, dc = [0, 1, 0, -1], [1, 0, -1, 0]
        r = c = d = 0
        for v in range(1, n * n + 1):
            g[r][c] = v
            nr, nc = r + dr[d], c + dc[d]
            if not (0 <= nr < n and 0 <= nc < n) or g[nr][nc]:
                d = (d + 1) % 4
                nr, nc = r + dr[d], c + dc[d]
            r, c = nr, nc
        print("\\n".join(" ".join(map(str, row)) for row in g))
        """,
        gen=g_snail,
        small=6, big=2,
        examples=["3\n", "4\n"],
        hints=["방향을 dr, dc 두 리스트로 두고 d 를 0~3 으로 돌려요.", "'움직이기 전에 먼저 검사': 다음 칸이 밖이거나 이미 찼으면 꺾어요.", "꺾는 것은 d = (d + 1) % 4."],
    ),
    dict(
        id="d2-4", level=2, title="태그는 두고 단어 뒤집기", kind="문자열 · 상태 구현", tier="실버 3", group="impl", band=2,
        task="""
        문자열에서 단어마다 글자 순서를 뒤집어 출력하세요.
        단어는 공백이나 태그로 나뉘는, 영어 소문자와 숫자로 된 연속 구간이에요.
        태그는 < 로 시작해 > 로 끝나며, 태그 안의 내용(공백 포함)은 뒤집지 않고 그대로 둬요.
        """,
        fmtIn="첫째 줄에 문자열 S (길이 1 ~ 100,000). 공백이 두 번 연속 나오지 않고, 처음과 끝은 공백이 아니에요.",
        fmtOut="변환한 문자열",
        answer=IO + """
        s = input().rstrip("\\n")
        out = []
        word = []
        in_tag = False
        for ch in s:
            if in_tag:
                out.append(ch)
                if ch == ">":
                    in_tag = False
            elif ch == "<":
                out.append("".join(reversed(word)))
                word = []
                out.append(ch)
                in_tag = True
            elif ch == " ":
                out.append("".join(reversed(word)) + " ")
                word = []
            else:
                word.append(ch)
        out.append("".join(reversed(word)))
        print("".join(out))
        """,
        brute=IO + """
        import re
        s = input().rstrip("\\n")
        print("".join(t if t.startswith("<") or t == " " else t[::-1] for t in re.findall(r"<[^>]*>| |[a-z0-9]+", s)))
        """,
        gen=g_tag,
        examples=["<open>tag<close>\n", "one1 two2 <ab cd>ef gh<x>\n"],
        hints=["'지금 태그 안인가?'를 불리언 하나로 기억해요.", "단어 글자는 모아 두었다가 공백이나 < 를 만나면 뒤집어서 내보내요.", "마지막 단어도 잊지 말고 내보내요."],
    ),
    dict(
        id="d2-5", level=2, title="접속 로그 집계", kind="문자열 · 해시 · 정렬", tier="실버 4", group="ds", band=1,
        task="""
        '사용자 페이지' 꼴의 접속 기록 N개가 주어져요. 사용자마다 서로 다른 페이지를 몇 개 방문했는지 세세요.
        서로 다른 페이지 수가 많은 순서로, 같으면 사용자 이름 사전 순으로 '이름 개수'를 출력하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 50,000), 다음 N줄에 사용자 이름(영어 소문자)과 페이지 경로",
        fmtOut="사용자마다 한 줄에 '이름 개수'",
        answer=IO + """
        n = int(input())
        seen = {}
        for _ in range(n):
            u, p = input().split()
            seen.setdefault(u, set()).add(p)
        rows = sorted(seen.items(), key=lambda kv: (-len(kv[1]), kv[0]))
        print("\\n".join(f"{u} {len(ps)}" for u, ps in rows))
        """,
        gen=g_log,
        examples=["5\nkim /home\nlee /algo\nkim /algo\nkim /home\nlee /sql\n", "3\nzed /a\namy /b\nbob /c\n"],
        hints=["사용자 → 페이지 set 딕셔너리를 만들면 중복이 자동으로 빠져요.", "정렬 키는 (-개수, 이름)이에요.", "출력은 한 번에 join 해서 print."],
    ),
]

# ---------------------------------------------------------------- level 3

def g_even(r, big):
    n = r.randint(1, 100000 if big else 8)
    q = r.randint(1, 100000 if big else 6)
    a = arr(r, n, 1, 100)
    qs = []
    for _ in range(q):
        l = r.randint(1, n)
        qs.append((l, r.randint(l, n)))
    return lines([n, q], a, *qs)


def g_compress(r, big):
    n = r.randint(1, 100000 if big else 8)
    return lines(n, arr(r, n, -10**9 if big else -5, 10**9 if big else 5))


def g_bus(r, big):
    n = r.randint(1, 100000 if big else 8)
    m = r.randint(1, 100000 if big else 6)
    ps = []
    for _ in range(m):
        l = r.randint(1, n)
        ps.append((l, r.randint(l, n)))
    return lines([n, m], *ps)


def g_kth(r, big):
    n = r.randint(1, 100000 if big else 8)
    pts = [(r.randint(-1000 if big else -4, 1000 if big else 4), r.randint(-1000 if big else -4, 1000 if big else 4)) for _ in range(n)]
    return lines([n, r.randint(1, n)], *pts)


def g_ksq(r, big):
    n, m = (r.randint(200, 300), r.randint(200, 300)) if big else (r.randint(1, 5), r.randint(1, 5))
    k = r.randint(1, min(n, m))
    return lines([n, m, k], *[arr(r, m, -100, 100) for _ in range(n)])


L3 = [
    dict(
        id="d3-1", level=3, title="구간 안의 짝수 개수", kind="누적 합", tier="실버 3", group="ds", band=1,
        task="""
        길이 N인 수열과 질문 Q개가 주어져요. 질문 l r 마다 l번째부터 r번째 수 중 짝수가 몇 개인지 출력하세요.
        """,
        fmtIn="첫째 줄에 N Q (1 ≤ N, Q ≤ 100,000), 둘째 줄에 수열 (1 ~ 100), 다음 Q줄에 l r (1 ≤ l ≤ r ≤ N)",
        fmtOut="질문마다 한 줄에 짝수 개수",
        answer=IO + """
        n, q = map(int, input().split())
        a = list(map(int, input().split()))
        pre = [0] * (n + 1)
        for i, x in enumerate(a):
            pre[i + 1] = pre[i] + (x % 2 == 0)
        out = []
        for _ in range(q):
            l, r = map(int, input().split())
            out.append(pre[r] - pre[l - 1])
        print("\\n".join(map(str, out)))
        """,
        brute=IO + """
        n, q = map(int, input().split())
        a = list(map(int, input().split()))
        for _ in range(q):
            l, r = map(int, input().split())
            print(sum(1 for x in a[l - 1:r] if x % 2 == 0))
        """,
        gen=g_even,
        examples=["5 3\n1 2 4 7 8\n1 3\n2 5\n4 4\n", "1 1\n6\n1 1\n"],
        hints=["질문마다 직접 세면 O(NQ) = 10^10 이라 느려요.", "'짝수면 1, 홀수면 0'인 수열의 누적 합을 미리 만들어요.", "답은 pre[r] - pre[l - 1]."],
    ),
    dict(
        id="d3-2", level=3, title="좌표 압축", kind="정렬 · 해시", tier="실버 2", group="ds", band=1,
        task="""
        N개의 정수가 주어져요. 각 수를 '자기보다 작은 서로 다른 수의 개수'로 바꿔서 출력하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 100,000), 둘째 줄에 정수 N개 (절댓값 10^9 이하)",
        fmtOut="바꾼 수 N개를 공백으로 구분",
        answer=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        rank = {v: i for i, v in enumerate(sorted(set(a)))}
        print(" ".join(str(rank[x]) for x in a))
        """,
        brute=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        print(" ".join(str(len({y for y in a if y < x})) for x in a))
        """,
        gen=g_compress,
        examples=["5\n2 4 -10 4 -9\n", "3\n7 7 7\n"],
        hints=["중복을 없애고(set) 정렬하면 순위가 곧 '작은 수의 개수'예요.", "값 → 순위 딕셔너리를 만들어 O(1)에 찾아요.", "전체 O(N log N)."],
    ),
    dict(
        id="d3-3", level=3, title="가장 붐비는 정류장", kind="차이 배열 (누적 합)", tier="실버 1", group="ds", band=2,
        task="""
        정류장이 1번부터 N번까지 있어요. 승객 M명이 각각 l번 정류장부터 r번 정류장까지(양 끝 포함) 버스에 타 있어요.
        동시에 타 있는 승객이 가장 많은 정류장의 승객 수와, 그런 정류장 중 가장 작은 번호를 출력하세요.
        """,
        fmtIn="첫째 줄에 N M (1 ≤ N, M ≤ 100,000), 다음 M줄에 l r (1 ≤ l ≤ r ≤ N)",
        fmtOut="승객 수와 정류장 번호를 공백으로 구분",
        answer=IO + """
        n, m = map(int, input().split())
        d = [0] * (n + 2)
        for _ in range(m):
            l, r = map(int, input().split())
            d[l] += 1
            d[r + 1] -= 1
        best, at, cur = -1, 0, 0
        for i in range(1, n + 1):
            cur += d[i]
            if cur > best:
                best, at = cur, i
        print(best, at)
        """,
        brute=IO + """
        n, m = map(int, input().split())
        c = [0] * (n + 1)
        for _ in range(m):
            l, r = map(int, input().split())
            for i in range(l, r + 1):
                c[i] += 1
        b = max(c[1:])
        print(b, c.index(b, 1))
        """,
        gen=g_bus,
        examples=["5 3\n1 3\n2 5\n3 4\n", "4 1\n2 2\n"],
        hints=["구간마다 칸을 하나씩 더하면 O(NM)이에요.", "차이 배열: 시작 칸에 +1, 끝 다음 칸에 -1 만 표시해요.", "앞에서부터 누적하면 각 정류장의 승객 수가 나와요."],
    ),
    dict(
        id="d3-4", level=3, title="K번째로 가까운 점", kind="정렬 기준", tier="실버 4", group="ds", band=1,
        task="""
        평면 위 점 N개가 주어져요. 원점에서 가까운 순서(거리의 제곱 x²+y²가 작은 순서)로, 같으면 x가 작은 순서, 그래도 같으면 y가 작은 순서로 줄 세웠을 때 K번째 점을 출력하세요.
        """,
        fmtIn="첫째 줄에 N K (1 ≤ K ≤ N ≤ 100,000), 다음 N줄에 x y (절댓값 1,000 이하, 같은 점이 여러 번 나올 수 있음)",
        fmtOut="x y",
        answer=IO + """
        n, k = map(int, input().split())
        pts = [tuple(map(int, input().split())) for _ in range(n)]
        pts.sort(key=lambda p: (p[0] * p[0] + p[1] * p[1], p[0], p[1]))
        print(*pts[k - 1])
        """,
        gen=g_kth,
        examples=["4 2\n3 4\n-1 0\n0 1\n5 0\n", "3 3\n1 1\n1 1\n0 0\n"],
        hints=["정렬 키를 튜플 (거리², x, y) 로 만들면 기준 세 개가 차례로 적용돼요.", "제곱근을 쓰지 않아도 순서는 같아요(정수로만 계산).", "K번째는 0부터 세면 k - 1."],
    ),
    dict(
        id="d3-5", level=3, title="K×K 땅 고르기", kind="2차원 누적 합", tier="실버 1", group="ds", band=2,
        task="""
        N×M 땅의 칸마다 이익(음수일 수 있음)이 적혀 있어요. K×K 정사각형 땅 하나를 골라 이익의 합을 가장 크게 만들 때, 그 합을 출력하세요.
        """,
        fmtIn="첫째 줄에 N M K (1 ≤ K ≤ min(N, M), N, M ≤ 300), 다음 N줄에 M개의 정수 (-100 ~ 100)",
        fmtOut="가장 큰 합",
        answer=IO + """
        n, m, k = map(int, input().split())
        s = [[0] * (m + 1) for _ in range(n + 1)]
        for i in range(1, n + 1):
            row = list(map(int, input().split()))
            si, sp = s[i], s[i - 1]
            for j in range(1, m + 1):
                si[j] = row[j - 1] + si[j - 1] + sp[j] - sp[j - 1]
        best = None
        for i in range(k, n + 1):
            for j in range(k, m + 1):
                v = s[i][j] - s[i - k][j] - s[i][j - k] + s[i - k][j - k]
                if best is None or v > best:
                    best = v
        print(best)
        """,
        brute=IO + """
        n, m, k = map(int, input().split())
        g = [list(map(int, input().split())) for _ in range(n)]
        print(max(sum(g[a][b] for a in range(i, i + k) for b in range(j, j + k)) for i in range(n - k + 1) for j in range(m - k + 1)))
        """,
        gen=g_ksq,
        timeLimitMs=6000,
        examples=["3 3 2\n1 -2 3\n4 5 -6\n-7 8 9\n", "2 3 1\n-5 -1 -3\n-2 -4 -6\n"],
        hints=["정사각형마다 K² 칸을 더하면 O(NMK²)이라 느려요.", "s[i][j] = (1,1)~(i,j) 합을 미리 만들어요.", "합 = s[i][j] - s[i-k][j] - s[i][j-k] + s[i-k][j-k]. 겹쳐 뺀 부분을 한 번 더해요."],
    ),
]

# ---------------------------------------------------------------- level 4

def g_cards(r, big):
    n = r.randint(1, 200000 if big else 8)
    m = r.randint(1, 200000 if big else 6)
    lim = 10**7 if big else 5
    return lines(n, arr(r, n, -lim, lim), m, arr(r, m, -lim, lim))


def g_trees(r, big):
    n = r.randint(1, 100000 if big else 6)
    h = arr(r, n, 1, 10**9 if big else 20)
    return lines([n, r.randint(1, sum(h))], h)


def g_immig(r, big):
    n = r.randint(1, 100000 if big else 4)
    return lines([n, r.randint(1, 10**9 if big else 12)], *arr(r, n, 1, 10**9 if big else 6))


def g_near(r, big):
    n = r.randint(1, 100000 if big else 6)
    q = r.randint(1, 100000 if big else 6)
    lim = 10**9 if big else 20
    return lines([n, q], arr(r, n, -lim, lim), arr(r, q, -lim, lim))


def g_split(r, big):
    n = r.randint(1, 100000 if big else 7)
    return lines([n, r.randint(1, n)], arr(r, n, 1, 10000 if big else 9))


def g_table(r, big):
    n = r.randint(1, 30000 if big else 7)
    return lines(n, r.randint(1, n * n))


L4 = [
    dict(
        id="d4-1", level=4, title="숫자 카드 몇 장", kind="이분 탐색 (bisect)", tier="실버 4", group="opt", band=1,
        task="""
        숫자 카드 N장이 있어요. 질문으로 정수 M개가 주어질 때, 각 정수가 적힌 카드가 몇 장인지 출력하세요.
        해시를 쓰지 말고 정렬 + 이분 탐색으로 풀어 보세요.
        """,
        fmtIn="첫째 줄에 N, 둘째 줄에 카드 N개, 셋째 줄에 M, 넷째 줄에 질문 M개 (1 ≤ N, M ≤ 200,000, 절댓값 10^7 이하)",
        fmtOut="질문마다 장 수를 공백으로 구분해 한 줄에",
        answer=IO + """
        from bisect import bisect_left, bisect_right
        n = int(input())
        a = sorted(map(int, input().split()))
        m = int(input())
        print(" ".join(str(bisect_right(a, x) - bisect_left(a, x)) for x in map(int, input().split())))
        """,
        brute=IO + """
        n = int(input())
        a = list(map(int, input().split()))
        m = int(input())
        print(" ".join(str(a.count(x)) for x in map(int, input().split())))
        """,
        gen=g_cards,
        examples=["10\n6 3 2 10 10 10 -10 -10 7 3\n8\n10 9 -5 2 3 4 5 -10\n", "1\n5\n2\n5 6\n"],
        hints=["카드를 정렬하면 같은 수가 한 덩어리로 모여요.", "bisect_left 는 덩어리의 시작, bisect_right 는 끝 다음 위치예요.", "개수 = bisect_right - bisect_left, 질문마다 O(log N)."],
    ),
    dict(
        id="d4-2", level=4, title="나무 자르기", kind="매개변수 탐색", tier="실버 2", group="opt", band=2,
        task="""
        나무 N그루를 높이 H에서 한 번에 잘라요. H보다 큰 나무는 H 위쪽 부분을 가져가고, H 이하인 나무에서는 아무것도 못 가져가요.
        가져가는 나무 길이의 합이 M 이상이 되는 H 중 가장 큰 값을 구하세요.
        """,
        fmtIn="첫째 줄에 N M (1 ≤ N ≤ 100,000, M은 나무 높이 합 이하), 둘째 줄에 나무 높이 (1 ~ 10^9)",
        fmtOut="H의 최댓값",
        answer=IO + """
        n, m = map(int, input().split())
        h = list(map(int, input().split()))
        lo, hi = 0, max(h)
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if sum(x - mid for x in h if x > mid) >= m:
                lo = mid
            else:
                hi = mid - 1
        print(lo)
        """,
        brute=IO + """
        n, m = map(int, input().split())
        h = list(map(int, input().split()))
        H = max(h)
        while sum(max(0, x - H) for x in h) < m:
            H -= 1
        print(H)
        """,
        gen=g_trees,
        examples=["4 7\n20 15 10 17\n", "5 20\n4 42 40 26 46\n"],
        hints=["H가 낮을수록 가져가는 양이 많아져요(단조성).", "'H로 자르면 M 이상인가?'를 O(N)에 확인하고 H를 이분 탐색해요.", "가능하면 lo = mid, 아니면 hi = mid - 1. mid 는 올림으로 잡아야 무한 루프가 없어요."],
    ),
    dict(
        id="d4-3", level=4, title="입국 심사", kind="매개변수 탐색", tier="골드 5", group="opt", band=2,
        task="""
        심사대 N개가 있고, i번 심사대는 한 사람을 심사하는 데 t_i분이 걸려요. M명이 모두 심사를 받는 데 걸리는 최소 시간을 구하세요.
        한 심사대는 한 번에 한 명만 심사하고, 비는 즉시 다음 사람을 받을 수 있어요.
        """,
        fmtIn="첫째 줄에 N M (1 ≤ N ≤ 100,000, 1 ≤ M ≤ 10^9), 다음 N줄에 t_i (1 ~ 10^9)",
        fmtOut="최소 시간(분)",
        answer=IO + """
        n, m = map(int, input().split())
        t = [int(input()) for _ in range(n)]
        lo, hi = 1, min(t) * m
        while lo < hi:
            mid = (lo + hi) // 2
            if sum(mid // x for x in t) >= m:
                hi = mid
            else:
                lo = mid + 1
        print(lo)
        """,
        brute=IO + """
        n, m = map(int, input().split())
        t = [int(input()) for _ in range(n)]
        T = 0
        while sum(T // x for x in t) < m:
            T += 1
        print(T)
        """,
        gen=g_immig,
        examples=["2 6\n7\n10\n", "1 3\n5\n"],
        hints=["시간 T가 주어지면 심사할 수 있는 사람 수는 sum(T // t_i) 예요.", "T가 커질수록 사람 수도 늘어나니 '처음으로 M 이상이 되는 T'를 찾아요.", "답의 상한은 가장 빠른 심사대 혼자 다 하는 min(t) * M."],
    ),
    dict(
        id="d4-4", level=4, title="가장 가까운 값", kind="이분 탐색 (bisect)", tier="실버 2", group="opt", band=2,
        task="""
        정수 N개가 주어져요. 질문 Q개마다 질문한 수와 차이가 가장 작은 값을 출력하세요. 차이가 같은 값이 둘이면 작은 값을 출력해요.
        """,
        fmtIn="첫째 줄에 N Q (1 ≤ N, Q ≤ 100,000), 둘째 줄에 정수 N개, 셋째 줄에 질문 Q개 (절댓값 10^9 이하)",
        fmtOut="질문마다 답을 공백으로 구분해 한 줄에",
        answer=IO + """
        from bisect import bisect_left
        n, q = map(int, input().split())
        a = sorted(map(int, input().split()))
        out = []
        for x in map(int, input().split()):
            i = bisect_left(a, x)
            best = None
            for j in (i - 1, i):
                if 0 <= j < n and (best is None or abs(a[j] - x) < abs(best - x)):
                    best = a[j]
            out.append(best)
        print(" ".join(map(str, out)))
        """,
        brute=IO + """
        n, q = map(int, input().split())
        a = list(map(int, input().split()))
        print(" ".join(str(min(a, key=lambda v: (abs(v - x), v))) for x in map(int, input().split())))
        """,
        gen=g_near,
        examples=["5 4\n1 5 9 14 20\n6 7 0 100\n", "2 1\n3 3\n3\n"],
        hints=["정렬한 뒤 bisect_left 로 x가 들어갈 자리 i를 찾아요.", "가장 가까운 값은 a[i-1] 아니면 a[i] 둘 중 하나예요.", "차이가 같으면 작은 쪽, 즉 a[i-1]을 먼저 보고 '더 작을 때만' 바꿔요."],
    ),
    dict(
        id="d4-5", level=4, title="원고를 K권으로 나누기", kind="매개변수 탐색 · 그리디", tier="골드 5", group="opt", band=2,
        task="""
        원고 N장의 쪽수가 순서대로 주어져요. 순서를 바꾸지 않고 연속한 장끼리 묶어 정확히 K권으로 나눠요(각 권은 한 장 이상).
        가장 두꺼운 권의 쪽수를 최소로 만들 때 그 쪽수를 구하세요.
        """,
        fmtIn="첫째 줄에 N K (1 ≤ K ≤ N ≤ 100,000), 둘째 줄에 쪽수 N개 (1 ~ 10,000)",
        fmtOut="가장 두꺼운 권 쪽수의 최솟값",
        answer=IO + """
        n, k = map(int, input().split())
        a = list(map(int, input().split()))

        def books(cap):
            cnt, cur = 1, 0
            for x in a:
                if cur + x > cap:
                    cnt += 1
                    cur = 0
                cur += x
            return cnt

        lo, hi = max(a), sum(a)
        while lo < hi:
            mid = (lo + hi) // 2
            if books(mid) <= k:
                hi = mid
            else:
                lo = mid + 1
        print(lo)
        """,
        brute=IO + """
        from functools import lru_cache
        n, k = map(int, input().split())
        a = list(map(int, input().split()))
        INF = float("inf")

        @lru_cache(None)
        def f(i, k):
            if i == n:
                return 0 if k == 0 else INF
            if k == 0:
                return INF
            best, s = INF, 0
            for j in range(i, n):
                s += a[j]
                best = min(best, max(s, f(j + 1, k - 1)))
            return best

        print(f(0, k))
        """,
        gen=g_split,
        examples=["7 3\n4 2 5 1 3 6 2\n", "3 3\n9 1 1\n"],
        hints=["'권 두께 상한이 cap이면 몇 권이 필요한가?'는 앞에서부터 꽉 채우는 그리디로 O(N)에 나와요.", "필요한 권 수가 K 이하면 cap은 가능해요(권을 더 쪼개면 정확히 K권이 돼요).", "cap의 범위는 max(a) ~ sum(a). 가능한 cap 중 최솟값을 이분 탐색해요."],
    ),
    dict(
        id="d4-6", level=4, title="곱셈표의 K번째 수", kind="매개변수 탐색", tier="골드 2", group="opt", band=3,
        task="""
        N×N 곱셈표의 i행 j열에는 i×j가 적혀 있어요. 표의 N² 개 수를 오름차순으로 늘어놓았을 때 K번째 수를 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 30,000), 둘째 줄에 K (1 ≤ K ≤ N²)",
        fmtOut="K번째 수",
        answer=IO + """
        n = int(input())
        k = int(input())
        lo, hi = 1, n * n
        while lo < hi:
            mid = (lo + hi) // 2
            cnt = 0
            for i in range(1, n + 1):
                c = mid // i
                if c == 0:
                    break
                cnt += c if c < n else n
            if cnt >= k:
                hi = mid
            else:
                lo = mid + 1
        print(lo)
        """,
        brute=IO + """
        n = int(input())
        k = int(input())
        print(sorted(i * j for i in range(1, n + 1) for j in range(1, n + 1))[k - 1])
        """,
        gen=g_table,
        timeLimitMs=6000,
        examples=["3\n7\n", "4\n16\n"],
        hints=["N²개를 다 만들면 9억 개라 불가능해요. 답 x를 이분 탐색해요.", "'x 이하인 수의 개수' = i행마다 min(x // i, N) 의 합.", "개수가 처음으로 K 이상이 되는 x가 답이에요."],
    ),
]

# ---------------------------------------------------------------- level 5

def g_bomb(r, big):
    alpha = "abcdef012"
    b = "".join(r.sample(alpha, r.randint(1, 3)))
    n = r.randint(1, 100000 if big else 12)
    out = []
    while sum(map(len, out)) < n:
        out.append(b if r.random() < 0.4 else r.choice(alpha))
        if r.random() < 0.2 and len(b) > 1:
            k = r.randint(1, len(b) - 1)
            out.append(b[:k] + b + b[k:])
    return lines("".join(out)[: max(n, 1)], b)


def g_hist(r, big):
    n = r.randint(1, 100000 if big else 8)
    return lines(n, arr(r, n, 0, 10**9 if big else 6))


def g_diffk(r, big):
    n = r.randint(2, 100000 if big else 8)
    return lines([n, r.randint(0, 2 if not big else 50)], arr(r, n, 1, 100 if big else 4))


def g_printer(r, big):
    n = r.randint(1, 100 if big else 6)
    return lines([n, r.randint(0, n - 1)], arr(r, n, 1, 9))


def g_subk(r, big):
    n = r.randint(1, 100000 if big else 8)
    a = arr(r, n, -3, 3)
    i = r.randrange(n)
    j = r.randint(i, n - 1)
    return lines([n, sum(a[i:j + 1])], a)


def g_paren(r, big):
    def gen(d):
        if d == 0 or r.random() < 0.3:
            return ""
        o = r.choice("([")
        return o + gen(d - 1) + (")" if o == "(" else "]") + gen(d - 1)

    s = ""
    while not (2 <= len(s) <= 30):
        s = gen(6 if big else 3)
    if r.random() < 0.3:
        i = r.randrange(len(s))
        s = s[:i] + r.choice("()[]") + s[i + 1:]
    return s + "\n"


L5 = [
    dict(
        id="d5-1", level=5, title="문자열 폭발", kind="스택", tier="골드 4", group="ds", band=2,
        task="""
        문자열 S 안에 폭발 문자열 B가 있으면 그 부분이 사라지고, 남은 조각이 이어 붙어요. 이어 붙은 뒤 새로 B가 생기면 또 사라져요.
        더 이상 B가 없을 때 남은 문자열을 출력하세요. 남은 글자가 없으면 EMPTY를 출력해요.
        폭발 문자열 B의 글자는 모두 서로 달라요.
        """,
        fmtIn="첫째 줄에 S (길이 1 ~ 100,000), 둘째 줄에 B (길이 1 ~ 36). 영어 소문자와 숫자로만 이뤄져요.",
        fmtOut="남은 문자열 또는 EMPTY",
        answer=IO + """
        s = input().strip()
        b = input().strip()
        k = len(b)
        last = b[-1]
        st = []
        for ch in s:
            st.append(ch)
            if ch == last and len(st) >= k and "".join(st[-k:]) == b:
                del st[-k:]
        print("".join(st) or "EMPTY")
        """,
        brute=IO + """
        s = input().strip()
        b = input().strip()
        while b in s:
            s = s.replace(b, "")
        print(s or "EMPTY")
        """,
        gen=g_bomb,
        examples=["mirkovC4nizCC44\nC4\n", "12ab112ab2ab\n12ab\n"],
        hints=["replace 를 반복하면 최악 O(N²)이라 느려요.", "글자를 스택에 하나씩 쌓으며, 맨 위 len(B)글자가 B와 같으면 바로 지워요.", "마지막 글자가 B의 끝 글자일 때만 비교하면 더 빨라요."],
    ),
    dict(
        id="d5-2", level=5, title="히스토그램 속 가장 큰 직사각형", kind="단조 스택", tier="플래티넘 5", group="ds", band=3,
        task="""
        너비가 1인 막대 N개가 붙어 있고, 막대 높이가 차례로 주어져요. 막대들 안에 그릴 수 있는 가장 넓은 직사각형의 넓이를 구하세요.
        """,
        fmtIn="첫째 줄에 N (1 ≤ N ≤ 100,000), 둘째 줄에 높이 N개 (0 ~ 10^9)",
        fmtOut="가장 큰 넓이",
        answer=IO + """
        n = int(input())
        h = list(map(int, input().split())) + [0]
        st = []
        best = 0
        for i, x in enumerate(h):
            start = i
            while st and st[-1][1] >= x:
                j, y = st.pop()
                best = max(best, y * (i - j))
                start = j
            st.append((start, x))
        print(best)
        """,
        brute=IO + """
        n = int(input())
        h = list(map(int, input().split()))
        best = 0
        for i in range(n):
            m = h[i]
            for j in range(i, n):
                m = min(m, h[j])
                best = max(best, m * (j - i + 1))
        print(best)
        """,
        gen=g_hist,
        examples=["7\n2 1 4 5 1 3 3\n", "4\n1000 1000 1000 1000\n"],
        hints=["막대마다 '이 높이로 왼쪽·오른쪽으로 얼마나 뻗을 수 있나'를 알면 돼요.", "높이가 오름차순인 스택을 유지하고, 더 낮은 막대가 오면 스택에서 꺼내며 넓이를 계산해요.", "꺼낸 막대의 시작점을 새 막대에 물려주면 왼쪽 경계가 이어져요. 끝에 높이 0을 붙이면 남은 막대가 모두 정리돼요."],
    ),
    dict(
        id="d5-3", level=5, title="차이가 K인 쌍", kind="해시 (Counter)", tier="실버 2", group="ds", band=1,
        task="""
        정수 N개가 주어져요. 두 위치 i < j를 골랐을 때 |a_i − a_j| = K인 쌍의 개수를 구하세요.
        """,
        fmtIn="첫째 줄에 N K (1 ≤ N ≤ 100,000, 0 ≤ K ≤ 100), 둘째 줄에 정수 N개 (1 ~ 100)",
        fmtOut="쌍의 개수",
        answer=IO + """
        from collections import Counter
        n, k = map(int, input().split())
        c = Counter(map(int, input().split()))
        if k == 0:
            print(sum(v * (v - 1) // 2 for v in c.values()))
        else:
            print(sum(v * c.get(x + k, 0) for x, v in c.items()))
        """,
        brute=IO + """
        n, k = map(int, input().split())
        a = list(map(int, input().split()))
        print(sum(1 for i in range(n) for j in range(i + 1, n) if abs(a[i] - a[j]) == k))
        """,
        gen=g_diffk,
        examples=["5 2\n1 3 5 3 4\n", "4 0\n7 7 7 2\n"],
        hints=["두 겹 반복문은 O(N²) = 10^10 이에요.", "값마다 개수를 세 두면, 값 x와 짝이 되는 수는 x + K 예요. 곱하면 쌍 수.", "K = 0 은 같은 값끼리의 쌍이라 v × (v − 1) / 2 로 따로 세요."],
    ),
    dict(
        id="d5-4", level=5, title="중요도 프린터", kind="큐 (deque)", tier="실버 3", group="ds", band=1,
        task="""
        프린터 대기열에 문서 N개가 있고 문서마다 중요도(1~9)가 있어요. 프린터는 맨 앞 문서를 꺼내서, 뒤에 그보다 중요한 문서가 하나라도 있으면 맨 뒤로 보내고, 없으면 인쇄해요.
        처음에 M번째(0부터 셈)에 있던 문서가 몇 번째로 인쇄되는지 출력하세요.
        """,
        fmtIn="첫째 줄에 N M (1 ≤ N ≤ 100, 0 ≤ M < N), 둘째 줄에 중요도 N개",
        fmtOut="몇 번째로 인쇄되는지",
        answer=IO + """
        from collections import deque
        n, m = map(int, input().split())
        q = deque((p, i) for i, p in enumerate(map(int, input().split())))
        order = 0
        while q:
            p, i = q.popleft()
            if any(x > p for x, _ in q):
                q.append((p, i))
            else:
                order += 1
                if i == m:
                    print(order)
                    break
        """,
        gen=g_printer,
        examples=["4 2\n1 2 3 4\n", "6 0\n1 1 9 1 1 1\n"],
        hints=["(중요도, 원래 위치) 쌍을 deque 에 넣어요.", "popleft 한 문서보다 큰 중요도가 남아 있으면 append, 아니면 인쇄 순번을 1 올려요.", "N ≤ 100 이라 매번 any 로 확인해도 충분해요."],
    ),
    dict(
        id="d5-5", level=5, title="합이 K인 연속 구간 개수", kind="누적 합 + 해시", tier="골드 5", group="ds", band=2,
        task="""
        길이 N인 수열(음수 포함)에서 연속한 구간 중 합이 정확히 K인 구간의 개수를 구하세요.
        """,
        fmtIn="첫째 줄에 N K (1 ≤ N ≤ 100,000, |K| ≤ 10^9), 둘째 줄에 정수 N개 (절댓값 10^4 이하)",
        fmtOut="구간의 개수",
        answer=IO + """
        n, k = map(int, input().split())
        seen = {0: 1}
        s = ans = 0
        for x in map(int, input().split()):
            s += x
            ans += seen.get(s - k, 0)
            seen[s] = seen.get(s, 0) + 1
        print(ans)
        """,
        brute=IO + """
        n, k = map(int, input().split())
        a = list(map(int, input().split()))
        print(sum(1 for i in range(n) for j in range(i, n) if sum(a[i:j + 1]) == k))
        """,
        gen=g_subk,
        examples=["5 3\n1 2 -1 3 0\n", "3 0\n0 0 0\n"],
        hints=["음수가 있어서 투 포인터는 안 돼요.", "구간 (i, j] 의 합 = S_j − S_i. 'S_i = S_j − K 인 i가 몇 개?'로 바꿔요.", "지금까지 나온 누적 합의 개수를 딕셔너리에 세며 한 번 훑어요. 처음에 {0: 1}."],
    ),
    dict(
        id="d5-6", level=5, title="괄호의 값", kind="스택", tier="골드 5", group="ds", band=2,
        task="""
        '()' 와 '[]' 로 이뤄진 괄호 문자열의 값을 구하세요.
        () 의 값은 2, [] 의 값은 3, (X) 는 2 × X의 값, [X] 는 3 × X의 값, 이어 붙인 XY 는 X의 값 + Y의 값이에요.
        올바른 괄호 문자열이 아니면 0을 출력하세요.
        """,
        fmtIn="첫째 줄에 괄호 문자열 (길이 1 ~ 30)",
        fmtOut="괄호 문자열의 값 또는 0",
        answer=IO + """
        s = input().strip()
        st = []
        ans, mul = 0, 1
        ok = True
        for i, ch in enumerate(s):
            if ch in "([":
                st.append(ch)
                mul *= 2 if ch == "(" else 3
            else:
                want = "(" if ch == ")" else "["
                if not st or st[-1] != want:
                    ok = False
                    break
                if s[i - 1] == want:
                    ans += mul
                st.pop()
                mul //= 2 if ch == ")" else 3
        print(ans if ok and not st else 0)
        """,
        brute=IO + """
        s = input().strip()
        pos = 0

        def seq():
            global pos
            total = 0
            while pos < len(s) and s[pos] in "([":
                o = s[pos]
                pos += 1
                inner = seq()
                c = ")" if o == "(" else "]"
                if pos >= len(s) or s[pos] != c:
                    raise ValueError
                pos += 1
                total += (2 if o == "(" else 3) * (inner if inner else 1)
            return total

        try:
            v = seq()
            print(v if pos == len(s) else 0)
        except ValueError:
            print(0)
        """,
        gen=g_paren,
        examples=["(()[[]])([])\n", "[][]((])\n"],
        hints=["여는 괄호를 만날 때마다 '지금 곱해지는 값' mul 에 2나 3을 곱해 둬요.", "바로 앞 글자가 짝이 맞는 여는 괄호일 때(가장 안쪽 쌍)만 ans += mul.", "닫을 때 mul 을 다시 나누고, 짝이 안 맞거나 끝에 스택이 남으면 0."],
    ),
]

PROBLEMS = L1 + L2 + L3 + L4 + L5
