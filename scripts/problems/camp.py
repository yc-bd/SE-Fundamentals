"""
Builds the practices of level 0 (s0-*) and the six missions of level 1 (실전 미션, p0-*).

    python scripts/problems/camp.py

Writes src/games/algo/campMissions.ts and public/practice/{s0,p0}-*.json.
Small tests are cross-checked against `brute`; `npm run verify:algo` re-runs
every answer.
"""
import json
import os
import random
from textwrap import dedent

from build import ROOT, norm, run

def gen_temps(r, big):
    n = 1000 if big else r.randint(2, 7)
    return f"{n}\n{' '.join(str(r.randint(-20, 40)) for _ in range(n))}\n"


def gen_mixed(r, big):
    n = 1000 if big else r.randint(1, 10)
    return "".join(r.choice("abcxyz0123456789") for _ in range(n)) + "\n"


def gen_lost(r, big):
    n = 1000 if big else r.randint(1, 8)
    names = ["cap", "key", "bag", "pen"] if not big else [f"item{i}" for i in range(60)]
    return f"{n}\n" + "\n".join(r.choice(names) for _ in range(n)) + "\n"


def gen_club(r, big):
    n = 1000 if big else r.randint(1, 7)
    names = r.sample([a + b + c for a in "abcdefghij" for b in "aeiou" for c in "klmnopqrstuvwxyzabcdefghij"[:24]], n)
    return f"{n}\n" + "\n".join(f"{x} {r.randint(1, 3 if not big else 100)}" for x in names) + "\n"


def gen_window(r, big):
    n = 1000 if big else r.randint(1, 9)
    return f"{n}\n" + "\n".join("CALL" if r.random() < 0.5 else f"COME p{r.randint(1, 99)}" for _ in range(n)) + "\n"


def gen_pick(r, big):
    n = 60 if big else r.randint(3, 8)
    hi = 100 if big else 9
    return f"{n} {r.randint(3, hi * 2)}\n{' '.join(str(r.randint(1, hi)) for _ in range(n))}\n"


def gen_seats(r, big):
    n, m = (50, 50) if big else (r.randint(1, 4), r.randint(1, 5))
    k = 500 if big else r.randint(1, 6)
    return f"{n} {m} {k}\n" + "\n".join(f"{r.randint(1, n)} {r.randint(1, m)}" for _ in range(k)) + "\n"


def gen_rank(r, big):
    n = 50000 if big else r.randint(1, 9)
    cats = [f"c{i}" for i in range(300)] if big else ["book", "game", "food"]
    hi = 10000 if big else 6
    return f"{n}\n" + "\n".join(f"{r.choice(cats)} {r.randint(1, hi)}" for _ in range(n)) + "\n"


def gen_rooms(r, big):
    n = 8 if big else r.randint(1, 5)
    k = r.randint(60, 200) if big else r.randint(5, 40)
    rows = []
    for _ in range(n):
        need = r.randint(1, k + 3)
        rows.append(f"{need} {r.randint(1, need)}")
    return f"{n} {k}\n" + "\n".join(rows) + "\n"


def gen_prices(r, big):
    n, q = (50000, 50000) if big else (r.randint(1, 8), r.randint(1, 6))  # file size: half the stated limit
    hi = 10**6 if big else 12
    a = [r.randint(1, hi) for _ in range(n)]
    qs = []
    for _ in range(q):
        x, y = sorted((r.randint(1, hi), r.randint(1, hi)))
        qs.append(f"{x} {y}")
    return f"{n} {q}\n{' '.join(map(str, a))}\n" + "\n".join(qs) + "\n"


def gen_ranks(r, big):
    n = 50000 if big else r.randint(1, 9)
    pool = [r.randint(0, 10**9) for _ in range(20000)] if big else list(range(6))
    return f"{n}\n{' '.join(str(r.choice(pool)) for _ in range(n))}\n"


def gen_code(r, big):
    n = 12000 if big else r.randint(0, 6)
    hi = 10**6 if big else r.choice([12, 120])
    parts = []
    for _ in range(n):
        zeros = "" if big else "0" * r.randint(0, 2)
        parts.append(r.choice("abcxyz") * r.randint(1, 2) + zeros + str(r.randint(0, hi)))
    return ("".join(parts) or "abc") + r.choice(["", "z"]) + "\n"


PRACTICES = [
    {
        "id": "s0-1",
        "title": "어제보다 몇 도 올랐을까",
        "task": "N일 동안의 기온이 차례로 주어져요. 둘째 날부터 '오늘 기온 - 어제 기온'을 구해 한 줄에 출력하세요.",
        "fmtIn": "첫째 줄에 N (2 ≤ N ≤ 1,000), 둘째 줄에 기온 N개 (정수)",
        "fmtOut": "차이 N - 1개를 공백으로 구분해 출력",
        "starter": "n = int(input())\nt = list(map(int, input().split()))\n\ndiff = []\n# t의 이웃한 두 값을 하나씩 꺼내 차이를 diff에 넣어요\n\nprint(*diff)\n",
        "answer": """
            n = int(input())
            t = list(map(int, input().split()))

            diff = []
            for a, b in zip(t, t[1:]):
                diff.append(b - a)

            print(*diff)
        """,
        "brute": """
            n = int(input())
            t = list(map(int, input().split()))
            print(*[t[i] - t[i - 1] for i in range(1, n)])
        """,
        "hints": [
            "이웃한 두 값은 t[0]과 t[1], t[1]과 t[2]…예요.",
            "zip(t, t[1:])을 돌면 (어제, 오늘)이 한 쌍씩 나와요.",
            "for a, b in zip(t, t[1:]): 안에서 diff.append(b - a)를 해요.",
        ],
        "gen": gen_temps,
        "examples": ["5\n10 12 9 9 15\n", "2\n3 -4\n"],
    },
    {
        "id": "s0-2",
        "title": "글자와 숫자 나누기",
        "task": "소문자와 숫자가 섞인 문자열이 주어져요. 숫자는 한 자리씩 모두 더하고, 글자는 나온 순서대로 이어 붙이세요.",
        "fmtIn": "첫째 줄에 문자열 (길이 1 이상 1,000 이하)",
        "fmtOut": "첫째 줄에 숫자의 합, 둘째 줄에 이어 붙인 글자 (글자가 없으면 EMPTY)",
        "starter": "s = input()\n\ntotal = 0\nletters = []\nfor ch in s:\n    pass  # 숫자면 total에 더하고, 글자면 letters에 넣어요\n\nprint(total)\nprint(\"\".join(letters) or \"EMPTY\")\n",
        "answer": """
            s = input()

            total = 0
            letters = []
            for ch in s:
                if ch.isdigit():
                    total += int(ch)
                else:
                    letters.append(ch)

            print(total)
            print("".join(letters) or "EMPTY")
        """,
        "brute": """
            s = input()
            print(sum(int(c) for c in s if c in "0123456789"))
            t = s
            for d in "0123456789":
                t = t.replace(d, "")
            print(t if t else "EMPTY")
        """,
        "hints": [
            "글자가 숫자인지는 ch.isdigit()으로 물어봐요.",
            "ch는 문자열이에요. 더하기 전에 int(ch)로 바꿔요.",
            "글자는 리스트에 append해 두고 마지막에 ''.join(letters)로 붙여요.",
        ],
        "gen": gen_mixed,
        "examples": ["a1b20c\n", "705\n"],
    },
    {
        "id": "s0-3",
        "title": "분실물 보관함",
        "task": "보관함에 들어온 분실물 이름이 차례로 주어져요. 가장 많이 들어온 물건의 이름과 개수를 출력하세요. 개수가 같으면 이름이 사전순으로 앞선 것을 골라요.",
        "fmtIn": "첫째 줄에 N (1 ≤ N ≤ 1,000), 다음 N줄에 물건 이름 (소문자와 숫자)",
        "fmtOut": "이름과 개수를 공백으로 구분해 출력",
        "starter": "n = int(input())\nitems = [input() for _ in range(n)]\n# 1. 이름마다 몇 번 나왔는지 세요\n# 2. 가장 많은 것을 찾아요. 같으면 사전순\n",
        "answer": """
            from collections import Counter

            n = int(input())
            items = [input() for _ in range(n)]
            cnt = Counter(items)
            top = max(cnt.values())
            name = min(k for k in cnt if cnt[k] == top)
            print(name, top)
        """,
        "brute": """
            n = int(input())
            items = [input() for _ in range(n)]
            best = ("", 0)
            for x in sorted(set(items)):
                if items.count(x) > best[1]:
                    best = (x, items.count(x))
            print(*best)
        """,
        "hints": [
            "Counter(items)를 만들면 이름마다 개수가 들어 있어요.",
            "가장 큰 개수는 max(cnt.values())예요.",
            "개수가 그 값과 같은 이름만 모아 min을 구하면 사전순으로 가장 앞선 이름이에요.",
        ],
        "gen": gen_lost,
        "examples": ["5\nkey\nbag\nkey\nbag\ncap\n", "1\npen\n"],
    },
    {
        "id": "s0-4",
        "title": "동아리 합격 순서",
        "task": "지원자의 이름과 점수가 주어져요. 점수가 높은 순서로, 점수가 같으면 이름의 사전순으로 이름을 출력하세요.",
        "fmtIn": "첫째 줄에 N (1 ≤ N ≤ 1,000), 다음 N줄에 이름과 점수",
        "fmtOut": "이름을 한 줄에 하나씩 출력",
        "starter": "n = int(input())\npeople = []\nfor _ in range(n):\n    name, score = input().split()\n    people.append((name, int(score)))\n\n# people을 정렬한 뒤 이름만 출력해요\n",
        "answer": """
            n = int(input())
            people = []
            for _ in range(n):
                name, score = input().split()
                people.append((name, int(score)))

            people.sort(key=lambda p: (-p[1], p[0]))
            for name, score in people:
                print(name)
        """,
        "brute": """
            n = int(input())
            left = []
            for _ in range(n):
                name, score = input().split()
                left.append((name, int(score)))
            while left:
                top = max(s for _, s in left)
                x = min(a for a, s in left if s == top)
                print(x)
                left = [p for p in left if p[0] != x]
        """,
        "hints": [
            "정렬 기준이 두 개면 key에 튜플을 줘요.",
            "점수는 큰 것부터라 -를 붙여요: (-점수, 이름).",
            "people.sort(key=lambda p: (-p[1], p[0]))",
        ],
        "gen": gen_club,
        "examples": ["4\nmina 80\njun 95\nara 80\nbo 70\n"],
    },
    {
        "id": "s0-5",
        "title": "번호표 창구",
        "task": "창구 앞에 줄이 있어요. 'COME 이름'이면 그 사람이 줄 맨 뒤에 서고, 'CALL'이면 맨 앞사람을 불러 줄에서 빼요. CALL마다 불린 사람의 이름을, 줄이 비었으면 EMPTY를 출력하고, 마지막에 줄에 남은 사람 수를 출력하세요.",
        "fmtIn": "첫째 줄에 명령 수 N (1 ≤ N ≤ 1,000), 다음 N줄에 명령",
        "fmtOut": "CALL마다 한 줄에 이름 또는 EMPTY, 마지막 줄에 남은 사람 수",
        "starter": "from collections import deque\n\nn = int(input())\nline = deque()\nfor _ in range(n):\n    cmd = input().split()  # [\"COME\", 이름] 또는 [\"CALL\"]\n\nprint(len(line))\n",
        "answer": """
            from collections import deque

            n = int(input())
            line = deque()
            for _ in range(n):
                cmd = input().split()
                if cmd[0] == "COME":
                    line.append(cmd[1])
                elif line:
                    print(line.popleft())
                else:
                    print("EMPTY")

            print(len(line))
        """,
        "brute": """
            n = int(input())
            line, head = [], 0
            for _ in range(n):
                cmd = input()
                if cmd.startswith("COME"):
                    line.append(cmd[5:])
                elif head < len(line):
                    print(line[head])
                    head += 1
                else:
                    print("EMPTY")
            print(len(line) - head)
        """,
        "hints": [
            "먼저 온 사람이 먼저 나가니 큐예요. deque를 써요.",
            "뒤에 서기는 append, 앞에서 빼기는 popleft예요.",
            "빈 줄에서 popleft를 하면 에러가 나요. if line:으로 먼저 확인해요.",
        ],
        "gen": gen_window,
        "examples": ["6\nCOME kim\nCOME lee\nCALL\nCALL\nCALL\nCOME ahn\n"],
    },
    {
        "id": "s0-6",
        "title": "세 장을 뽑아 K 만들기",
        "task": "숫자 카드 N장이 있어요. 서로 다른 세 장을 뽑아 합이 정확히 K가 되는 경우는 몇 가지인지 출력하세요. 뽑는 순서는 상관없고, 같은 숫자라도 다른 카드면 다르게 세요.",
        "fmtIn": "첫째 줄에 N, K (3 ≤ N ≤ 60), 둘째 줄에 카드의 숫자 N개",
        "fmtOut": "경우의 수",
        "starter": "n, k = map(int, input().split())\na = list(map(int, input().split()))\n# 순서 없이 세 장 뽑기에 맞는 itertools 도구는?\n",
        "answer": """
            from itertools import combinations

            n, k = map(int, input().split())
            a = list(map(int, input().split()))
            count = 0
            for trio in combinations(a, 3):
                if sum(trio) == k:
                    count += 1
            print(count)
        """,
        "brute": """
            n, k = map(int, input().split())
            a = list(map(int, input().split()))
            print(sum(a[x] + a[y] + a[z] == k for x in range(n) for y in range(x + 1, n) for z in range(y + 1, n)))
        """,
        "hints": [
            "60장 중 3장은 34,220가지라 전부 해 봐도 돼요.",
            "순서가 상관없으니 combinations(a, 3)이에요.",
            "한 묶음씩 꺼내 sum(trio) == k인지 확인하고 세요.",
        ],
        "gen": gen_pick,
        "examples": ["5 9\n1 2 3 4 5\n", "4 3\n1 1 1 1\n"],
    },
]

MISSIONS = [
    {
        "id": "p0-1",
        "title": "좌석 예약판 고치기",
        "task": "빈 좌석이 N행 M열로 놓여 있어요. 빈 자리는 0, 예약된 자리는 1이에요. 예약 K건의 행 번호와 열 번호가 차례로 주어지면, 그 자리를 1로 바꾼 좌석판과 남은 빈 자리 수를 출력하세요. 번호는 1부터 시작하고, 같은 자리를 또 예약하면 그대로 1이에요.",
        "fmtIn": "첫째 줄에 N, M, K (N, M ≤ 50, K ≤ 500). 다음 K줄에 행 번호와 열 번호",
        "fmtOut": "좌석판 N줄 (숫자 사이 공백), 마지막 줄에 빈 자리 수",
        "starter": "n, m, k = map(int, input().split())\n\n# 1. 0이 m개 있는 줄을 n개 만들어요. 줄마다 새 리스트여야 해요\nseats = []\n\nfor _ in range(k):\n    r, c = map(int, input().split())\n    # 2. r행 c열을 1로 바꿔요. 번호는 1부터, 인덱스는 0부터예요\n\nfor row in seats:\n    print(*row)\n\n# 3. 남은 0의 개수를 세서 출력해요\n",
        "answer": """
            n, m, k = map(int, input().split())

            seats = [[0] * m for _ in range(n)]

            for _ in range(k):
                r, c = map(int, input().split())
                seats[r - 1][c - 1] = 1

            for row in seats:
                print(*row)

            empty = 0
            for row in seats:
                empty += row.count(0)
            print(empty)
        """,
        "brute": """
            n, m, k = map(int, input().split())
            taken = {tuple(map(int, input().split())) for _ in range(k)}
            for r in range(1, n + 1):
                print(*[int((r, c) in taken) for c in range(1, m + 1)])
            print(n * m - len(taken))
        """,
        "hints": [
            "seats = [[0] * m for _ in range(n)]으로 만들어요. [[0] * m] * n은 모든 줄이 같은 리스트라 한 자리를 바꾸면 모든 줄이 바뀌어요.",
            "1행 1열은 seats[0][0]이에요. 그래서 seats[r - 1][c - 1] = 1이에요.",
            "한 줄의 빈 자리는 row.count(0)이에요. 줄마다 구해서 더해요.",
        ],
        "gen": gen_seats,
        "examples": ["2 3 2\n1 2\n2 3\n", "1 4 3\n1 1\n1 4\n1 1\n"],
    },
    {
        "id": "p0-2",
        "title": "이번 주 베스트 진열대",
        "task": "상품이 0번부터 차례로 '종류 판매량' 형태로 주어져요. 종류별 총 판매량이 많은 순서로 진열해요. 총합이 같으면 종류 이름의 사전순이에요. 한 종류에서는 많이 팔린 상품을 최대 2개까지 고르고, 판매량이 같으면 번호가 작은 상품이 먼저예요. 진열 순서대로 출력하세요.",
        "fmtIn": "첫째 줄에 상품 수 N (N ≤ 50,000). 다음 N줄에 종류와 판매량",
        "fmtOut": "종류마다 한 줄에 '종류 상품번호 [상품번호]'를 공백으로 구분해 출력",
        "starter": "import sys\ninput = sys.stdin.readline\n\nn = int(input())\n# 종류별로 무엇을 모아 두면 좋을까요?\n",
        "answer": """
            import sys
            from collections import defaultdict
            input = sys.stdin.readline

            n = int(input())
            total = defaultdict(int)
            items = defaultdict(list)
            for i in range(n):
                kind, sold = input().split()
                total[kind] += int(sold)
                items[kind].append((-int(sold), i))
            for kind in sorted(total, key=lambda k: (-total[k], k)):
                best = sorted(items[kind])[:2]
                print(kind, *[i for _, i in best])
        """,
        "brute": """
            n = int(input())
            rows = []
            for i in range(n):
                k, s = input().split()
                rows.append((k, int(s), i))
            left = sorted({k for k, _, _ in rows})
            while left:
                sums = [sum(s for k, s, _ in rows if k == x) for x in left]
                x = left.pop(sums.index(max(sums)))
                mine = [(s, i) for k, s, i in rows if k == x]
                out = []
                while mine and len(out) < 2:
                    top = max(s for s, _ in mine)
                    p = next(q for q in mine if q[0] == top)
                    mine.remove(p)
                    out.append(p[1])
                print(x, *out)
        """,
        "hints": [
            "두 가지를 따로 모아요. 종류별 총합(defaultdict(int))과 종류별 상품 목록(defaultdict(list)).",
            "종류의 정렬 기준은 (-총합, 이름), 상품의 정렬 기준은 (-판매량, 번호)예요.",
            "상품을 (-판매량, 번호) 튜플로 넣으면 key 없이 sorted로 정렬돼요. [:2]는 하나뿐이어도 에러가 나지 않아요.",
        ],
        "gen": gen_rank,
        "examples": ["5\nbook 5\ngame 9\nbook 7\nfood 2\nbook 7\n", "3\ngame 4\nbook 4\ngame 1\n"],
    },
    {
        "id": "p0-3",
        "title": "체력이 바닥나기 전에",
        "task": "체력이 K인 탐험가가 방 N개를 돌아요. 방마다 들어가는 데 필요한 체력과, 나올 때 줄어드는 체력이 있어요. 현재 체력이 필요 체력 이상일 때만 들어갈 수 있고 방마다 한 번만 갈 수 있어요. 순서를 마음대로 정할 때 갈 수 있는 방의 최대 개수를 출력하세요.",
        "fmtIn": "첫째 줄에 N, K (1 ≤ N ≤ 8, 1 ≤ K ≤ 200). 다음 N줄에 필요 체력과 줄어드는 체력 (줄어드는 체력 ≤ 필요 체력)",
        "fmtOut": "갈 수 있는 방의 최대 개수",
        "starter": "n, k = map(int, input().split())\nrooms = [tuple(map(int, input().split())) for _ in range(n)]\n# N ≤ 8이면 순서는 모두 몇 가지일까요?\n",
        "answer": """
            n, k = map(int, input().split())
            rooms = [tuple(map(int, input().split())) for _ in range(n)]
            used = [False] * n
            best = 0

            def go(hp, cnt):
                global best
                best = max(best, cnt)
                for i, (need, cost) in enumerate(rooms):
                    if not used[i] and hp >= need:
                        used[i] = True
                        go(hp - cost, cnt + 1)
                        used[i] = False

            go(k, 0)
            print(best)
        """,
        "brute": """
            from itertools import permutations
            n, k = map(int, input().split())
            rooms = [tuple(map(int, input().split())) for _ in range(n)]
            best = 0
            for order in permutations(rooms):
                hp, cnt = k, 0
                for need, cost in order:
                    if hp < need:
                        break
                    hp -= cost
                    cnt += 1
                best = max(best, cnt)
            print(best)
        """,
        "hints": [
            "순서에 따라 결과가 달라져요. 8! = 40,320가지라 모든 순서를 해 봐도 돼요.",
            "쉬운 방법: permutations(rooms)로 순서를 하나씩 꺼내 체력을 줄여 가며 세요.",
            "백트래킹: used[i]를 켜고 → 다음 방으로 → used[i]를 끄기. 들어갈 수 없는 방은 바로 건너뛰어 더 빨라요.",
        ],
        "gen": gen_rooms,
        "examples": ["3 80\n80 20\n50 40\n30 10\n", "2 10\n11 1\n12 3\n"],
    },
    {
        "id": "p0-4",
        "title": "질문 10만 개에 답하기",
        "task": "상품 N개의 가격이 주어져요. 질문마다 가격이 L 이상 R 이하인 상품의 개수와 그 가격의 합을 출력하세요. 매번 전부 훑으면 N × Q = 100억 번이라 시간 안에 끝나지 않아요.",
        "fmtIn": "첫째 줄에 N, Q (N, Q ≤ 100,000). 둘째 줄에 가격 N개 (1 이상 10억 이하). 다음 Q줄에 L, R (L ≤ R)",
        "fmtOut": "질문마다 한 줄에 개수와 합을 공백으로 구분해 출력 (없으면 0 0)",
        "starter": "import sys\ninput = sys.stdin.readline\n\nn, q = map(int, input().split())\na = list(map(int, input().split()))\n# 질문을 받기 전에 한 번만 준비해 둘 것 두 가지는?\n",
        "answer": """
            import sys
            from bisect import bisect_left, bisect_right
            input = sys.stdin.readline

            n, q = map(int, input().split())
            a = sorted(map(int, input().split()))
            p = [0]
            for x in a:
                p.append(p[-1] + x)
            out = []
            for _ in range(q):
                l, r = map(int, input().split())
                i, j = bisect_left(a, l), bisect_right(a, r)
                out.append(f"{j - i} {p[j] - p[i]}")
            print("\\n".join(out))
        """,
        "brute": """
            n, q = map(int, input().split())
            a = list(map(int, input().split()))
            for _ in range(q):
                l, r = map(int, input().split())
                hit = [x for x in a if l <= x <= r]
                print(len(hit), sum(hit))
        """,
        "hints": [
            "가격을 정렬하면 L 이상 R 이하인 상품은 한 덩어리로 붙어 있어요.",
            "덩어리의 시작은 bisect_left(a, L), 끝은 bisect_right(a, R)이에요. 둘의 차가 개수예요.",
            "정렬한 가격으로 누적 합 p를 만들면 합은 p[끝] - p[시작]이에요. 출력은 모아서 한 번에 해요.",
        ],
        "gen": gen_prices,
        "big": 1,
        "examples": ["5 3\n7 2 5 2 9\n2 7\n3 4\n9 100\n"],
    },
    {
        "id": "p0-5",
        "title": "실시간 등수판",
        "task": "N명의 점수가 주어져요. 점수가 높을수록 등수가 앞서고, 점수가 같으면 등수도 같아요. 동점자가 2명이면 다음 등수는 하나 건너뛰어요(1등, 2등, 2등, 4등). 입력된 순서대로 각 사람의 등수와 '자기를 포함해 점수가 같은 사람 수'를 출력하세요.",
        "fmtIn": "첫째 줄에 N (N ≤ 100,000). 둘째 줄에 점수 N개 (0 이상 10억 이하)",
        "fmtOut": "한 줄에 한 명씩 등수와 점수가 같은 사람 수를 공백으로 구분해 출력",
        "starter": "import sys\ninput = sys.stdin.readline\n\nn = int(input())\na = list(map(int, input().split()))\n# 사람마다 다시 세면 N × N번이에요. 점수마다 한 번만 구해 두려면?\n",
        "answer": """
            import sys
            from collections import Counter
            input = sys.stdin.readline

            n = int(input())
            a = list(map(int, input().split()))
            cnt = Counter(a)
            rank, now = {}, 1
            for x in sorted(cnt, reverse=True):
                rank[x] = now
                now += cnt[x]
            print("\\n".join(f"{rank[x]} {cnt[x]}" for x in a))
        """,
        "brute": """
            n = int(input())
            a = list(map(int, input().split()))
            for x in a:
                print(sum(y > x for y in a) + 1, a.count(x))
        """,
        "hints": [
            "나보다 점수가 높은 사람 수에 1을 더하면 등수예요.",
            "Counter로 점수마다 몇 명인지 세고, 서로 다른 점수를 높은 순으로 봐요.",
            "지금 등수를 딕셔너리에 적고, 다음 점수로 갈 때 그 점수의 사람 수만큼 등수를 더해요.",
        ],
        "gen": gen_ranks,
        "big": 1,
        "examples": ["4\n80 90 70 80\n", "3\n5 5 5\n"],
    },
    {
        "id": "p0-6",
        "title": "암호 속 소수 캐기",
        "task": "소문자와 숫자가 섞인 암호문이 한 줄로 주어져요. 이어진 숫자는 하나의 수예요(007은 7). 그중 소수인 수의 개수와 합을 출력하세요. 같은 수가 여러 번 나오면 나올 때마다 세요.",
        "fmtIn": "첫째 줄에 암호문 (길이 100,000 이하, 각 수는 1,000,000 이하)",
        "fmtOut": "소수의 개수와 합을 공백으로 구분해 출력 (없으면 0 0)",
        "starter": "s = input()\n# 1. 숫자 덩어리만 뽑기\n# 2. 소수인지 빠르게 확인하기\n",
        "answer": """
            import re

            s = input()
            nums = list(map(int, re.findall(r"\\d+", s)))
            top = max(nums, default=1)
            prime = [False, False] + [True] * (top - 1)
            for i in range(2, int(top ** 0.5) + 1):
                if prime[i]:
                    for j in range(i * i, top + 1, i):
                        prime[j] = False
            hit = [x for x in nums if prime[x]]
            print(len(hit), sum(hit))
        """,
        "brute": """
            s = "".join(ch if ch in "0123456789" else " " for ch in input())
            hit = [x for x in map(int, s.split()) if x > 1 and all(x % d for d in range(2, x))]
            print(len(hit), sum(hit))
        """,
        "hints": [
            "re.findall(r'\\d+', s)로 숫자 덩어리를 뽑아요. 숫자가 아닌 글자를 공백으로 바꾸고 split해도 돼요.",
            "int로 바꾸면 앞의 0은 저절로 사라져요. 0과 1은 소수가 아니에요.",
            "수가 많으니 가장 큰 수까지 체를 한 번 만들어 두고 바로 확인해요.",
        ],
        "gen": gen_code,
        "big": 1,
        "examples": ["a7bc12x007\n", "zebra1\n"],
    },
]


def main():
    metas = []
    for p in PRACTICES + MISSIONS:
        rnd = random.Random(sum(map(ord, p["id"])) * 7919)
        answer = dedent(p["answer"]).strip()
        brute = dedent(p["brute"]).strip()
        examples = [{"input": e, "output": run(answer, e, p["id"])[0]} for e in p["examples"]]
        tests, slowest = list(examples), 0
        for i in range(60):  # many cheap cross-checks, few are kept
            inp = p["gen"](rnd, False)
            out, _ = run(answer, inp, p["id"])
            if norm(run(brute, inp, p["id"] + "b")[0]) != norm(out):
                raise SystemExit(f"[{p['id']}] brute mismatch\n{inp}")
            if i < 8:
                tests.append({"input": inp, "output": out})
        for _ in range(p.get("big", 2)):
            inp = p["gen"](rnd, True)
            out, ms = run(answer, inp, p["id"])
            slowest = max(slowest, ms)
            tests.append({"input": inp, "output": out})
        assert slowest < 1000, (p["id"], slowest)
        with open(os.path.join(ROOT, "public", "practice", f"{p['id']}.json"), "w", encoding="utf-8", newline="\n") as fh:
            json.dump({"tests": tests}, fh, ensure_ascii=False)
        metas.append({k: p[k] for k in ("id", "title", "task", "fmtIn", "fmtOut", "starter", "hints")} | {"level": 0 if p["id"].startswith("s") else 1, "answer": answer, "examples": examples, "testCount": len(tests)})
        print(f"  {p['id']} {p['title']} tests={len(tests)} slowest={slowest:.0f}ms")
    with open(os.path.join(ROOT, "src", "games", "algo", "campMissions.ts"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(
            "/**\n * Level 0 practices (s0-*) and level 1 missions (실전 미션, p0-*), generated by scripts/problems/camp.py:\n"
            " * edit that file and rebuild. Hidden tests: public/practice/<id>.json\n */\n"
            'import type { Practice } from "./chapters";\n\n'
            "export const CAMP_MISSIONS: Practice[] = " + json.dumps(metas, ensure_ascii=False, indent=2) + ";\n"
        )


if __name__ == "__main__":
    main()
