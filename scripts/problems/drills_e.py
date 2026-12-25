"""Long implementation drills (긴 구현): many small rules, no trick. For problem 1 of the SW마에스트로 1·2차 tests."""
from drills_a import IO, lines


def g_robots(r, big):
    h, w = (r.randint(20, 50), r.randint(20, 50)) if big else (r.randint(3, 6), r.randint(3, 6))
    cells = [(i, j) for i in range(h) for j in range(w)]
    r.shuffle(cells)
    k = r.randint(5, 20) if big else r.randint(1, 3)
    robots = [cells.pop() for _ in range(k)]
    g = [["."] * w for _ in range(h)]
    for i, j in cells:
        x = r.random()
        if x < 0.12:
            g[i][j] = "#"
        elif x < 0.35:
            g[i][j] = "o"
    m = 1000 if big else r.randint(5, 20)
    cmds = []
    for _ in range(m):
        i, x = r.randint(1, k), r.random()
        cmds.append(f"{i} F {r.randint(1, 10 if big else 4)}" if x < 0.45 else f"{i} {'L' if x < 0.6 else 'R' if x < 0.75 else 'P'}")
    return lines([h, w, k, m], *["".join(row) for row in g], *[f"{a + 1} {b + 1} {r.choice('NESW')}" for a, b in robots], *cmds)


def g_board(r, big):
    m = 2000 if big else r.randint(3, 20)
    names = [f"team{i}" for i in range(1, 101)] if big else ["ace", "bit", "cat", "dev"]
    t, rows = 0, []
    for _ in range(m):
        t += r.randint(0, 3)
        rows.append(f"{t} {r.choice(names)} {r.choice('ABCDE' if big else 'AB')} {r.choice(['AC', 'WA', 'WA', 'CE'])}")
    return lines(m, *rows)


def g_stock(r, big):
    q = 3000 if big else r.randint(4, 14)
    items = [f"item{i}" for i in range(20)] if big else ["milk", "egg"]
    t, rows = 1, []
    for _ in range(q):
        t += r.randint(0, 2)
        x = r.random()
        if x < 0.5:
            rows.append(f"IN {t} {r.choice(items)} {r.randint(1, 20)} {t + r.randint(0, 200 if big else 6)}")
        elif x < 0.85:
            rows.append(f"OUT {t} {r.choice(items)} {r.randint(1, 60 if big else 25)}")
        else:
            rows.append(f"COUNT {t} {r.choice(items)}")
    return lines(q, *rows)


def g_blocks(r, big):
    n, m = (50, 50) if big else (r.randint(2, 7), r.randint(2, 6))
    alpha = "RGB" if big else "RG"
    return lines([n, m, r.randint(3, 6) if big else r.randint(2, 4)], *["".join(r.choice(alpha + ("." if r.random() < 0.3 else "")) for _ in range(m)) for _ in range(n)])


PROBLEMS = [
    dict(
        id="d2-7", level=2, title="물류 창고 로봇", kind="긴 구현 · 시뮬레이션", tier="실버 1", group="impl", band=2,
        task="""
        H행 W열 창고에 로봇 K대가 있어요. 칸은 빈칸(.), 벽(#), 상자(o) 중 하나이고, 로봇은 모두 서로 다른 빈칸에서 시작해요. 명령 M개를 주어진 순서대로 하나씩 처리하세요.
        · i L / i R : i번 로봇이 제자리에서 왼쪽 / 오른쪽으로 90도 돌아요.
        · i F n : i번 로봇이 보는 방향으로 한 칸씩 최대 n칸 가요. 다음 칸이 창고 밖, 벽, 상자, 다른 로봇이면 거기서 멈추고 남은 칸은 버려요.
        · i P : i번 로봇의 바로 앞 칸이 상자면 상자를 집어요. 그 칸은 빈칸이 되고 로봇이 집은 상자 수가 1 늘어요. 상자가 아니면 아무 일도 없어요.
        명령이 모두 끝난 뒤 로봇마다 위치, 방향, 집은 상자 수를 출력하세요.
        """,
        fmtIn="첫째 줄에 H W K M (1 ≤ H, W ≤ 50, 1 ≤ K ≤ 20, 1 ≤ M ≤ 1,000), 다음 H줄에 창고 지도, 다음 K줄에 1번 로봇부터 행 열 방향(N 위, E 오른쪽, S 아래, W 왼쪽), 다음 M줄에 명령 (1 ≤ n ≤ 10). 행과 열은 1부터 세요.",
        fmtOut="1번 로봇부터 한 줄에 하나씩 '행 열 방향 상자수'",
        answer=IO + """
        h, w, k, m = map(int, input().split())
        g = [list(input().strip()) for _ in range(h)]
        DIRS = "NESW"
        DR, DC = [-1, 0, 1, 0], [0, 1, 0, -1]
        robots = []
        taken = set()
        for _ in range(k):
            r, c, d = input().split()
            robots.append([int(r) - 1, int(c) - 1, DIRS.index(d), 0])
            taken.add((int(r) - 1, int(c) - 1))


        def inside(r, c):
            return 0 <= r < h and 0 <= c < w


        for _ in range(m):
            cmd = input().split()
            bot = robots[int(cmd[0]) - 1]
            if cmd[1] == "L":
                bot[2] = (bot[2] - 1) % 4
            elif cmd[1] == "R":
                bot[2] = (bot[2] + 1) % 4
            elif cmd[1] == "F":
                for _ in range(int(cmd[2])):
                    nr, nc = bot[0] + DR[bot[2]], bot[1] + DC[bot[2]]
                    if not inside(nr, nc) or g[nr][nc] != "." or (nr, nc) in taken:
                        break
                    taken.remove((bot[0], bot[1]))
                    taken.add((nr, nc))
                    bot[0], bot[1] = nr, nc
            else:
                nr, nc = bot[0] + DR[bot[2]], bot[1] + DC[bot[2]]
                if inside(nr, nc) and g[nr][nc] == "o":
                    g[nr][nc] = "."
                    bot[3] += 1
        for r, c, d, box in robots:
            print(r + 1, c + 1, DIRS[d], box)
        """,
        brute="""
        import sys
        L = sys.stdin.read().split("\\n")
        h, w, k, m = map(int, L[0].split())
        pad = ["#" * (w + 2)] + ["#" + x.strip() + "#" for x in L[1:h + 1]] + ["#" * (w + 2)]
        cell = {(i, j): pad[i][j] for i in range(h + 2) for j in range(w + 2)}
        step = {"N": (-1, 0), "E": (0, 1), "S": (1, 0), "W": (0, -1)}
        left = {"N": "W", "W": "S", "S": "E", "E": "N"}
        right = {b: a for a, b in left.items()}
        pos, face, got = {}, {}, {}
        for i in range(k):
            a, b, d = L[h + 1 + i].split()
            pos[i + 1], face[i + 1], got[i + 1] = (int(a), int(b)), d, 0
        for line in L[h + 1 + k:h + 1 + k + m]:
            p = line.split()
            i = int(p[0])
            a, b = step[face[i]]
            front = (pos[i][0] + a, pos[i][1] + b)
            if p[1] == "L": face[i] = left[face[i]]
            if p[1] == "R": face[i] = right[face[i]]
            if p[1] == "P" and cell[front] == "o":
                cell[front] = "."
                got[i] += 1
            if p[1] == "F":
                n = int(p[2])
                while n and cell[front] == "." and front not in pos.values():
                    pos[i] = front
                    front = (front[0] + a, front[1] + b)
                    n -= 1
        for i in range(1, k + 1):
            print(*pos[i], face[i], got[i])
        """,
        gen=g_robots, small=12, big=3,
        examples=["3 5 2 6\n..o..\n.#...\n.....\n1 1 E\n3 1 N\n1 F 3\n1 P\n1 F 3\n2 F 5\n1 R\n1 F 1\n", "2 2 1 3\n.o\n..\n1 1 N\n1 P\n1 R\n1 P\n"],
        hints=["방향을 0~3 숫자로 두면 오른쪽 회전은 (d + 1) % 4, 왼쪽 회전은 (d - 1) % 4 한 줄이에요.", "한 번에 n칸 뛰지 말고 한 칸씩 n번 움직이며, 막히면 break 해요.", "로봇마다 [행, 열, 방향, 상자 수]를 두고, 로봇이 있는 칸은 set에 따로 모아요. 움직일 때 set도 같이 고쳐야 해요."],
    ),
    dict(
        id="d3-7", level=3, title="대회 순위판", kind="긴 구현 · 해시 · 정렬", tier="실버 1", group="impl", band=2,
        task="""
        코딩 대회의 제출 기록 M개가 시각 순서대로 주어져요. 규칙대로 순위판을 만드세요.
        · 결과가 AC면 맞은 제출, WA면 틀린 제출이에요. CE(컴파일 에러)는 없던 일로 쳐요.
        · 어떤 팀이 문제를 처음 맞히면 푼 문제가 1개 늘고, 벌점이 '맞힌 시각 + 그 전에 그 문제를 틀린 횟수 × 20'만큼 늘어요.
        · 이미 맞힌 문제에 다시 낸 제출은 무시해요. 끝까지 못 맞힌 문제의 틀린 횟수는 벌점에 넣지 않아요.
        · 푼 문제가 많은 팀, 벌점이 적은 팀, 이름이 사전 순으로 빠른 팀 순서로 세워요.
        · 푼 문제와 벌점이 모두 같으면 같은 순위예요. 그다음 팀의 순위는 앞에 있는 팀 수 + 1이에요.
        CE만 낸 팀도 푼 문제 0개, 벌점 0으로 순위판에 나와요.
        """,
        fmtIn="첫째 줄에 M (1 ≤ M ≤ 2,000), 다음 M줄에 '시각 팀 문제 결과' (0 ≤ 시각 ≤ 10,000, 팀은 영어 소문자와 숫자, 문제는 대문자 한 글자)",
        fmtOut="1위부터 한 줄에 하나씩 '순위 팀 푼문제수 벌점'",
        answer=IO + """
        from collections import defaultdict
        m = int(input())
        score = {}
        wrong = defaultdict(int)
        done = set()
        for _ in range(m):
            t, team, prob, res = input().split()
            if team not in score:
                score[team] = [0, 0]
            key = (team, prob)
            if res == "CE" or key in done:
                continue
            if res == "WA":
                wrong[key] += 1
            else:
                done.add(key)
                score[team][0] += 1
                score[team][1] += int(t) + 20 * wrong[key]
        order = sorted(score, key=lambda x: (-score[x][0], score[x][1], x))
        rank = 0
        for i, team in enumerate(order):
            if i == 0 or score[team] != score[order[i - 1]]:
                rank = i + 1
            print(rank, team, *score[team])
        """,
        brute="""
        rows = [input().split() for _ in range(int(input()))]
        res = []
        for team in {r[1] for r in rows}:
            s = p = 0
            for q in {r[2] for r in rows}:
                mine = [r for r in rows if r[1] == team and r[2] == q and r[3] != "CE"]
                kinds = [r[3] for r in mine]
                if "AC" in kinds:
                    i = kinds.index("AC")
                    s += 1
                    p += int(mine[i][0]) + 20 * i
            res.append((team, s, p))
        better = lambda a, b: a[1] > b[1] or (a[1] == b[1] and a[2] < b[2])
        out = [(1 + sum(better(b, a) for b in res), a[0], a[1], a[2]) for a in res]
        for r in sorted(out):
            print(*r)
        """,
        gen=g_board, small=12, big=2,
        examples=["7\n10 bit A WA\n12 ace A AC\n15 bit A AC\n20 ace B WA\n21 cat A CE\n30 ace A AC\n40 bit B AC\n", "3\n5 dev A AC\n5 ace A AC\n9 cat A AC\n"],
        hints=["팀별 [푼 문제, 벌점]과 (팀, 문제)별 틀린 횟수를 dict 두 개로 나눠 담아요.", "맞힌 (팀, 문제)는 set에 넣고, 그 뒤에 온 제출은 바로 continue 해요.", "정렬 키는 (-푼 문제, 벌점, 이름). 순위는 바로 앞 팀과 [푼 문제, 벌점]이 다를 때만 i + 1로 바꿔요."],
    ),
    dict(
        id="d5-9", level=5, title="유통기한 창고", kind="긴 구현 · 해시 · 힙", tier="골드 5", group="impl", band=2,
        task="""
        편의점 창고의 명령 Q개를 순서대로 처리하세요. 명령의 날짜 t는 줄어들지 않아요.
        · IN t 이름 n e : t일에 상품 n개가 들어와요. 유통기한은 e일이에요(e일까지는 팔 수 있고, e + 1일부터는 버려요).
        · OUT t 이름 n : t일에 상품 n개를 내보내요. 유통기한이 빠른 것부터 내보내요. 팔 수 있는 상품이 n개보다 적으면 하나도 내보내지 않고 FAIL을 출력해요. 성공하면 OK를 출력해요.
        · COUNT t 이름 : t일에 팔 수 있는 상품이 몇 개인지 출력해요.
        """,
        fmtIn="첫째 줄에 Q (1 ≤ Q ≤ 3,000), 다음 Q줄에 명령 (1 ≤ t ≤ e ≤ 100,000, 1 ≤ n ≤ 1,000, 이름은 영어 소문자와 숫자)",
        fmtOut="OUT과 COUNT마다 한 줄씩 결과",
        answer=IO + """
        import heapq
        from collections import defaultdict
        heaps = defaultdict(list)
        total = defaultdict(int)


        def throw_away(name, t):
            h = heaps[name]
            while h and h[0][0] < t:
                total[name] -= heapq.heappop(h)[1]


        for _ in range(int(input())):
            cmd = input().split()
            t, name = int(cmd[1]), cmd[2]
            throw_away(name, t)
            if cmd[0] == "IN":
                n, e = int(cmd[3]), int(cmd[4])
                heapq.heappush(heaps[name], (e, n))
                total[name] += n
            elif cmd[0] == "COUNT":
                print(total[name])
            else:
                n = int(cmd[3])
                if total[name] < n:
                    print("FAIL")
                    continue
                total[name] -= n
                while n:
                    e, have = heapq.heappop(heaps[name])
                    use = min(n, have)
                    n -= use
                    if have > use:
                        heapq.heappush(heaps[name], (e, have - use))
                print("OK")
        """,
        brute="""
        one = []
        for _ in range(int(input())):
            c = input().split()
            t = int(c[1])
            if c[0] == "IN":
                one += [(int(c[4]), c[2])] * int(c[3])
                continue
            ok = sorted(x for x in one if x[1] == c[2] and x[0] >= t)
            if c[0] == "COUNT":
                print(len(ok))
            elif len(ok) < int(c[3]):
                print("FAIL")
            else:
                for x in ok[:int(c[3])]:
                    one.remove(x)
                print("OK")
        """,
        gen=g_stock, small=12, big=2,
        examples=["6\nIN 1 milk 5 3\nIN 2 milk 4 10\nOUT 3 milk 6\nCOUNT 3 milk\nCOUNT 11 milk\nOUT 11 milk 1\n", "4\nIN 1 egg 3 2\nOUT 1 egg 4\nCOUNT 2 egg\nCOUNT 3 egg\n"],
        hints=["상품 이름마다 (유통기한, 개수) 묶음을 힙에 넣으면 가장 빠른 유통기한이 늘 맨 앞이에요.", "명령을 처리하기 전에 유통기한이 t보다 앞선 묶음부터 버리면, 나머지 규칙이 단순해져요.", "남은 개수를 따로 세어 두면 OUT에서 먼저 FAIL인지 확인할 수 있어요. 한 묶음을 다 못 쓰면 남은 개수로 다시 넣어요."],
    ),
    dict(
        id="d8-8", level=8, title="같은 색 블록 터뜨리기", kind="긴 구현 · BFS · 시뮬레이션", tier="골드 4", group="impl", band=3,
        task="""
        N행 M열 판에 색 블록(영어 대문자)과 빈칸(.)이 있어요. 아래 과정을 더 터질 것이 없을 때까지 되풀이해요.
        · 먼저 모든 블록이 아래로 떨어져요. 바로 아래가 바닥이나 블록이면 멈춰요.
        · 상하좌우로 이어진 같은 색 블록이 K개 이상인 덩어리를 모두 찾아 동시에 터뜨려요(빈칸이 돼요).
        한 번이라도 터진 되풀이를 한 라운드로 셀 때, 라운드 수와 터진 블록의 총개수, 마지막 판을 출력하세요. 마지막 판에도 떠 있는 블록은 없어요.
        """,
        fmtIn="첫째 줄에 N M K (1 ≤ N, M ≤ 50, 2 ≤ K ≤ 10), 다음 N줄에 판",
        fmtOut="첫째 줄에 라운드 수와 터진 블록 수, 다음 N줄에 마지막 판",
        answer=IO + """
        from collections import deque
        n, m, k = map(int, input().split())
        g = [list(input().strip()) for _ in range(n)]


        def fall():
            for c in range(m):
                col = [g[r][c] for r in range(n) if g[r][c] != "."]
                col = ["."] * (n - len(col)) + col
                for r in range(n):
                    g[r][c] = col[r]


        def group(sr, sc, seen):
            q = deque([(sr, sc)])
            seen[sr][sc] = True
            cells = [(sr, sc)]
            while q:
                r, c = q.popleft()
                for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                    if 0 <= nr < n and 0 <= nc < m and not seen[nr][nc] and g[nr][nc] == g[r][c]:
                        seen[nr][nc] = True
                        q.append((nr, nc))
                        cells.append((nr, nc))
            return cells


        rounds = popped = 0
        while True:
            fall()
            seen = [[False] * m for _ in range(n)]
            boom = []
            for r in range(n):
                for c in range(m):
                    if g[r][c] != "." and not seen[r][c]:
                        cells = group(r, c, seen)
                        if len(cells) >= k:
                            boom += cells
            if not boom:
                break
            rounds += 1
            popped += len(boom)
            for r, c in boom:
                g[r][c] = "."
        print(rounds, popped)
        for row in g:
            print("".join(row))
        """,
        brute="""
        n, m, k = map(int, input().split())
        g = [list(input()) for _ in range(n)]
        rounds = total = 0
        while True:
            moved = True
            while moved:
                moved = False
                for r in range(n - 1):
                    for c in range(m):
                        if g[r][c] != "." and g[r + 1][c] == ".":
                            g[r][c], g[r + 1][c] = ".", g[r][c]
                            moved = True
            mark = {(r, c): r * m + c for r in range(n) for c in range(m) if g[r][c] != "."}
            changed = True
            while changed:
                changed = False
                for (r, c), v in list(mark.items()):
                    for q in ((r + 1, c), (r, c + 1), (r - 1, c), (r, c - 1)):
                        if q in mark and g[q[0]][q[1]] == g[r][c] and mark[q] < mark[(r, c)]:
                            mark[(r, c)] = mark[q]
                            changed = True
            ids = list(mark.values())
            pop = [p for p, v in mark.items() if ids.count(v) >= k]
            if not pop:
                break
            rounds += 1
            total += len(pop)
            for r, c in pop:
                g[r][c] = "."
        print(rounds, total)
        print("\\n".join("".join(x) for x in g))
        """,
        gen=g_blocks, small=12, big=2,
        examples=["4 3 3\nRG.\nRGG\nGRR\nRGG\n", "3 3 3\nRRR\nG.G\nGBB\n"],
        hints=["'떨어뜨리기', '덩어리 하나 찾기', '터뜨리기'를 함수로 나눠서 하나씩 확인해요.", "떨어뜨리기는 열마다 블록만 모은 뒤 위쪽을 빈칸으로 채우면 끝이에요.", "덩어리를 찾는 즉시 지우면 안 돼요. 모든 덩어리를 찾은 뒤 K개 이상인 것을 한꺼번에 지워요."],
    ),
]
