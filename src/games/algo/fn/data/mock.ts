import type { FnSpec } from "../types";

export const MOCK: FnSpec[] = [
  {
    id: "m1-1",
    input: "-n; records{n}(sis)",
    returns: "int[][]",
    params: [
      { name: "records", desc: "기록 [\"HH:MM\", 회원 번호, \"IN\" 또는 \"OUT\"]의 리스트. 시간 순서이고 길이는 1 이상 2,000 이하예요." },
    ],
    story: [
      "열람실 요금 계산기를 만들어요. 들어오고 나간 기록만 보고 회원마다 얼마인지 알아내요.",
      "회원마다 하루 동안 머문 시간을 모두 더해요. 60분 이하면 1,000원이고, 넘으면 1,000원에 넘은 시간 10분마다 200원을 더해요(10분이 안 되어도 10분으로 쳐요). 나간 기록이 없으면 23:59에 나간 것으로 봐요.",
      "회원 번호가 작은 순서로 `[회원 번호, 요금]`을 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "148번은 34분이라 1,000원이에요. 5961번은 145분 + 300분 = 445분이라, 넘은 385분을 39번으로 쳐서 1,000 + 7,800원이에요.",
      "3번은 59분, 7번은 61분이에요. 7번은 1분이 넘어 200원이 붙어요.",
    ],
    easy: "주차장 요금 계산과 똑같아요. 시각을 모두 분으로 바꾸면 빼기만 하면 돼요.",
    steps: [
      "\"05:34\"를 5 × 60 + 34분으로 바꿔요.",
      "IN이면 들어온 시각을 적고, OUT이면 머문 시간을 회원별 합계에 더해요.",
      "끝까지 안 나간 회원은 23:59(1439분)로 계산해요.",
      "올림은 `(넘은 시간 + 9) // 10`이에요. 요금을 구해 번호 순서로 담아요.",
    ],
    mistakes: [
      "들어올 때마다 요금을 매기면 안 돼요. 하루치 시간을 모두 더한 뒤 한 번만 계산해요.",
    ],
    answer: `def solution(records):
    inside = {}
    total = {}
    for t, i, a in records:
        h, m = map(int, t.split(':'))
        x = h * 60 + m
        if a == 'IN':
            inside[i] = x
        else:
            total[i] = total.get(i, 0) + x - inside.pop(i)
    for i, x in inside.items():
        total[i] = total.get(i, 0) + 1439 - x
    out = []
    for i in sorted(total):
        t = total[i]
        fee = 1000 if t <= 60 else 1000 + (t - 60 + 9) // 10 * 200
        out.append([i, fee])
    return out
`,
  },
  {
    id: "m1-2",
    input: "-n; words{n}",
    returns: "int[]",
    params: [
      { name: "words", desc: "소문자 단어의 리스트. 길이는 1 이상 100,000 이하, 단어는 10글자 이하예요." },
    ],
    story: [
      "listen과 silent는 글자가 똑같고 순서만 달라요. 이런 단어를 애너그램이라고 해요.",
      "글자 순서만 바꿔 같아지는 단어끼리 한 묶음으로 모을 때 `[묶음 수, 가장 큰 묶음의 단어 수]`를 return 하도록 solution 함수를 완성해 주세요. 같은 단어가 여러 번 나오면 각각 세요.",
    ],
    examples: [
      "{listen, silent, enlist}, {google, gogole}, {cat}으로 세 묶음이에요.",
      "{a, a}와 {b}예요.",
    ],
    easy: "단어의 글자를 알파벳 순서로 정리하면 애너그램끼리는 똑같은 이름표가 돼요.",
    steps: [
      "`''.join(sorted(word))`로 이름표를 만들어요. listen과 silent는 모두 eilnst예요.",
      "이름표마다 개수를 딕셔너리에 세요.",
      "딕셔너리의 크기와 가장 큰 개수를 return 해요.",
    ],
    mistakes: [
      "단어끼리 하나씩 비교하면 10만 × 10만 번이에요.",
    ],
    answer: `def solution(words):
    cnt = {}
    for word in words:
        key = ''.join(sorted(word))
        cnt[key] = cnt.get(key, 0) + 1
    return [len(cnt), max(cnt.values())]
`,
  },
  {
    id: "m1-3",
    input: "-r -c; g:maps{r,c}",
    returns: "int",
    params: [
      { name: "maps", desc: "열람실의 한 줄이 문자열 하나예요. 가로와 세로는 각각 2 이상 300 이하예요." },
    ],
    story: [
      "시험이 끝났어요! 책상 사이를 지나 가장 빨리 출구로 나가요.",
      "`maps`에서 \"S\"는 출발, \"E\"는 출구, \"#\"은 벽, \".\"은 빈칸이에요. 상하좌우로 한 칸씩 움직일 때 출구까지의 최소 이동 횟수를 return 하도록 solution 함수를 완성해 주세요. 갈 수 없으면 -1이에요.",
    ],
    examples: [
      "아래로 두 칸, 오른쪽으로 세 칸 가면 돼요.",
      "벽에 막혀 나갈 수 없어요.",
    ],
    easy: "물을 부으면 한 칸씩 퍼져요. 출구가 젖는 순간이 최소 횟수예요.",
    steps: [
      "\"S\"의 위치를 찾아요.",
      "거리 표를 -1로 채우고 출발만 0으로 적어 큐에 넣어요.",
      "꺼낸 칸의 네 이웃이 판 안이고, 벽이 아니고, 처음이면 거리 + 1을 적어요.",
      "\"E\"를 꺼내면 그 거리가 답이에요. 못 꺼내면 -1이에요.",
    ],
    mistakes: [],
    answer: `from collections import deque

def solution(maps):
    r, c = len(maps), len(maps[0])
    for i in range(r):
        for j in range(c):
            if maps[i][j] == 'S':
                s = (i, j)
    dist = [[-1] * c for _ in range(r)]
    dist[s[0]][s[1]] = 0
    q = deque([s])
    ans = -1
    while q:
        x, y = q.popleft()
        if maps[x][y] == 'E':
            ans = dist[x][y]
            break
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < r and 0 <= ny < c and maps[nx][ny] != '#' and dist[nx][ny] < 0:
                dist[nx][ny] = dist[x][y] + 1
                q.append((nx, ny))
    return ans
`,
  },
  {
    id: "m1-4",
    input: "-n c; xs:houses{n}/i",
    returns: "int",
    params: [
      { name: "houses", desc: "집의 좌표. 길이는 2 이상 200,000 이하이고 모두 달라요." },
      { name: "c", desc: "공유기 수. 2 이상 집의 수 이하예요." },
    ],
    story: [
      "공유기가 서로 가까우면 신호가 섞여요. 되도록 멀리멀리 떨어뜨려 설치해요.",
      "`houses` 중 `c`곳에 공유기를 놓을 때, 가장 가까운 두 공유기 사이의 거리를 최대로 만든 값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1, 4, 8에 놓으면 가장 가까운 거리가 3이에요.",
      "두 집에 하나씩 놓아요.",
    ],
    easy: "‘적어도 3만큼 띄워 봐’라고 정하면 앞에서부터 놓기만 하면 돼요. 되면 4, 안 되면 2… 이렇게 좁혀요.",
    steps: [
      "집을 정렬해요.",
      "간격 `d`를 정하고 첫 집부터 놓아요. 마지막 공유기에서 `d` 이상 떨어진 집마다 놓으며 세요.",
      "`c`개 이상 놓을 수 있으면 간격을 더 넓혀 보고, 모자라면 좁혀요.",
      "가능한 가장 큰 간격을 return 해요.",
    ],
    mistakes: [
      "공유기 놓을 집을 직접 고르는 모든 방법을 해 보면 끝나지 않아요.",
    ],
    answer: `def solution(houses, c):
    houses = sorted(houses)

    def ok(d):
        cnt, last = 1, houses[0]
        for x in houses[1:]:
            if x - last >= d:
                cnt += 1
                last = x
        return cnt >= c

    lo, hi = 1, houses[-1] - houses[0]
    while lo <= hi:
        mid = (lo + hi) // 2
        if ok(mid):
            lo = mid + 1
        else:
            hi = mid - 1
    return hi
`,
  },
  {
    id: "m1-5",
    input: "-n k; items{n}(ii)",
    returns: "int",
    params: [
      { name: "items", desc: "물건 [무게, 가치]의 리스트. 길이는 1 이상 100 이하예요." },
      { name: "k", desc: "가방이 견디는 무게. 1 이상 10,000 이하예요." },
    ],
    story: [
      "가방 무게에 제한이 있어요. 가장 값진 짐을 싸려면 무엇을 넣어야 할까요?",
      "물건 `[무게, 가치]`를 한 번씩만 담을 수 있어요. 무게의 합이 `k` 이하일 때 가치 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "무게 4와 3인 물건을 담아 8 + 6 = 14예요.",
      "물건이 너무 무거워 못 담아요.",
    ],
    easy: "크기가 0부터 k인 가방을 모두 준비하고, 물건이 하나 올 때마다 ‘넣을까 말까’를 가방마다 정해요.",
    steps: [
      "`dp[c]`를 무게 `c`까지 담는 가방의 최대 가치로 정하고 0으로 시작해요.",
      "물건마다 `dp[c - 무게] + 가치`가 더 크면 바꿔요.",
      "큰 가방부터 작은 가방 순서로 봐요. 그래야 같은 물건을 두 번 넣지 않아요.",
      "`dp[k]`를 return 해요.",
    ],
    mistakes: [
      "작은 가방부터 고치면, 이미 넣은 물건을 또 넣게 돼요.",
    ],
    answer: `def solution(items, k):
    dp = [0] * (k + 1)
    for w, v in items:
        for c in range(k, w - 1, -1):
            if dp[c - w] + v > dp[c]:
                dp[c] = dp[c - w] + v
    return dp[k]
`,
  },
  {
    id: "m1-6",
    input: "n -m; roads{m}(iii)",
    returns: "int",
    params: [
      { name: "n", desc: "도시 수. 2 이상 10,000 이하예요." },
      { name: "roads", desc: "도로 [a, b, w]의 리스트. 길이는 1 이상 50,000 이하예요." },
    ],
    story: [
      "무료 통행권이 딱 한 장 생겼어요. 어느 도로에서 쓰는 게 가장 이득일까요?",
      "`roads`의 `[a, b, w]`는 통행료가 `w`인 양방향 도로예요. 도로 하나의 통행료를 0으로 만들 수 있을 때(안 써도 돼요), 1번에서 `n`번까지의 최소 통행료를 return 하도록 solution 함수를 완성해 주세요. 갈 수 없으면 -1이에요.",
    ],
    examples: [
      "1 → 3에 2를 내고 3 → 4에서 통행권을 써요.",
      "3번으로 가는 길이 없어요.",
    ],
    easy: "같은 도시라도 통행권을 가진 나와 이미 쓴 나는 달라요. 도시를 두 층으로 만들고, 통행권을 쓰면 위층으로 올라가요.",
    steps: [
      "`dist[0]`은 아직 안 쓴 층, `dist[1]`은 쓴 층의 최소 통행료예요.",
      "힙에서 통행료가 가장 적은 (도시, 층)부터 꺼내는 다익스트라를 써요.",
      "같은 층으로는 통행료를 내고 가요. 아직 안 썼다면 공짜로 위층의 이웃 도시로도 갈 수 있어요.",
      "`n`번 도시의 두 층 중 작은 값을 return 해요. 둘 다 못 가면 -1이에요.",
    ],
    mistakes: [
      "최단 경로를 구한 뒤 가장 비싼 도로만 0으로 만들면 틀릴 수 있어요. 통행권을 쓰면 다른 길이 더 쌀 수 있어요.",
    ],
    answer: `import heapq

def solution(n, roads):
    g = [[] for _ in range(n + 1)]
    for a, b, w in roads:
        g[a].append((b, w))
        g[b].append((a, w))
    INF = float('inf')
    dist = [[INF] * (n + 1) for _ in range(2)]
    dist[0][1] = 0
    pq = [(0, 1, 0)]
    while pq:
        d, u, used = heapq.heappop(pq)
        if d > dist[used][u]:
            continue
        for v, w in g[u]:
            if d + w < dist[used][v]:
                dist[used][v] = d + w
                heapq.heappush(pq, (d + w, v, used))
            if not used and d < dist[1][v]:
                dist[1][v] = d
                heapq.heappush(pq, (d, v, 1))
    ans = min(dist[0][n], dist[1][n])
    return ans if ans < INF else -1
`,
  },
  {
    id: "m2-1",
    input: "-n r c; g:maps{n}; cmd:commands/s",
    returns: "int",
    params: [
      { name: "maps", desc: "n × n 판. 한 줄이 문자열 하나이고 n은 1 이상 50 이하예요." },
      { name: "r", desc: "출발 행이에요. 1부터 세요." },
      { name: "c", desc: "출발 열이에요. 1부터 세요." },
      { name: "commands", desc: "명령 문자열. 길이는 1 이상 10,000 이하예요. 출발 칸의 글자는 신경 쓰지 않아도 돼요." },
    ],
    story: [
      "새로 산 로봇 청소기를 명령대로 움직여 봐요. 몇 칸이나 지나갔을까요?",
      "로봇은 (r, c)에서 위쪽을 보고 시작해요. \"F\"는 앞으로 한 칸, \"L\"은 왼쪽으로 90도, \"R\"은 오른쪽으로 90도예요. 앞이 판 밖이거나 \"#\"이면 F를 무시해요. 한 번이라도 있었던 칸의 수를 return 하도록 solution 함수를 완성해 주세요. 출발 칸도 세요.",
    ],
    examples: [
      "출발 칸을 포함해 (2, 2), (1, 2), (1, 3), (2, 3), (3, 3)으로 5칸이에요.",
      "오른쪽은 벽, 위쪽은 판 밖이라 움직이지 못해요.",
    ],
    easy: "방향을 북, 동, 남, 서 순서로 0~3번이라고 불러요. 도는 것은 번호를 하나 바꾸는 것뿐이에요.",
    steps: [
      "방향마다 행과 열이 바뀌는 양을 `dr`, `dc`에 적어요.",
      "R은 번호 +1, L은 +3(왼쪽 한 번 = 오른쪽 세 번)을 하고 4로 나눈 나머지를 써요.",
      "F는 갈 칸을 먼저 계산하고, 판 안이고 벽이 아닐 때만 움직여요.",
      "지난 칸을 집합에 담고 마지막에 크기를 return 해요.",
    ],
    mistakes: [
      "1부터 센 위치를 0부터 세는 번호로 바꾸는 걸 잊지 마세요.",
    ],
    answer: `def solution(maps, r, c, commands):
    n = len(maps)
    dr = [-1, 0, 1, 0]
    dc = [0, 1, 0, -1]
    r, c, d = r - 1, c - 1, 0
    seen = {(r, c)}
    for ch in commands:
        if ch == 'L':
            d = (d + 3) % 4
        elif ch == 'R':
            d = (d + 1) % 4
        else:
            nr, nc = r + dr[d], c + dc[d]
            if 0 <= nr < n and 0 <= nc < n and maps[nr][nc] != '#':
                r, c = nr, nc
                seen.add((r, c))
    return len(seen)
`,
  },
  {
    id: "m2-2",
    input: "-n; players{n}(sii)",
    returns: "any[][]",
    params: [
      { name: "players", desc: "참가자의 리스트. 길이는 1 이상 100,000 이하이고 이름은 모두 달라요." },
    ],
    story: [
      "대회가 끝났어요. 누가 몇 등인지 순위표를 만들어 주세요.",
      "`players`에는 `[이름, 푼 문제 수, 벌점]`이 있어요. 푼 문제가 많을수록, 같으면 벌점이 적을수록 순위가 높아요. 둘 다 같으면 같은 순위이고, 다음 순위는 그만큼 건너뛰어요. 순위대로 `[순위, 이름]`을 담아 return 하도록 solution 함수를 완성해 주세요. 같은 순위끼리는 이름 순서예요.",
    ],
    examples: [
      "kim과 park이 나란히 3위라서 jung은 5위예요.",
      "성적이 같아 둘 다 1위예요.",
    ],
    easy: "먼저 줄을 세우고, 앞사람과 성적이 다를 때만 순위 숫자를 바꿔요.",
    steps: [
      "`(-푼 문제 수, 벌점, 이름)`으로 바꿔 정렬해요. `-`를 붙이면 큰 수가 앞에 와요.",
      "앞에서부터 보며 앞사람과 성적이 다르면 순위를 `i + 1`로 바꿔요.",
      "같으면 순위를 그대로 써요.",
      "`[순위, 이름]`을 담아 return 해요.",
    ],
    mistakes: [
      "성적이 다를 때 순위를 1만 늘리면 1, 1, 2가 돼요. 1, 1, 3이어야 해요.",
    ],
    answer: `def solution(players):
    rows = []
    for name, s, p in players:
        rows.append((-s, p, name))
    rows.sort()
    out = []
    rank = 0
    for i, (s, p, name) in enumerate(rows):
        if i == 0 or (s, p) != rows[i - 1][:2]:
            rank = i + 1
        out.append([rank, name])
    return out
`,
  },
  {
    id: "m2-3",
    input: "-n; h:heights[n]",
    returns: "int[]",
    params: [
      { name: "heights", desc: "왼쪽부터 탑의 높이. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "탑마다 왼쪽으로 레이저를 쏴요. 처음 만나는 더 높은 탑이 신호를 받아요.",
      "탑마다 자기보다 왼쪽에 있는 더 높은 탑 중 가장 가까운 탑의 번호를 담아 return 하도록 solution 함수를 완성해 주세요. 번호는 1부터이고 없으면 0이에요.",
    ],
    examples: [
      "5와 7은 높이 9인 2번 탑이, 4는 높이 7인 4번 탑이 받아요.",
      "높이가 같으면 받지 못해요.",
    ],
    easy: "뒤에 더 높은 탑이 서면 앞의 낮은 탑은 가려져서 다시는 신호를 못 받아요. 잊어버려도 돼요.",
    steps: [
      "신호를 받을 수 있는 탑의 번호를 스택에 쌓아요.",
      "새 탑이 오면 스택 위에서 새 탑 이하인 탑을 모두 빼요.",
      "남은 맨 위 탑이 신호를 받아요. 비었으면 0이에요.",
      "새 탑을 스택에 넣고 다음으로 가요.",
    ],
    mistakes: [
      "왼쪽을 하나씩 다시 살피면 20만 × 20만 번이 될 수 있어요.",
    ],
    answer: `def solution(heights):
    n = len(heights)
    ans = [0] * n
    st = []
    for i, x in enumerate(heights):
        while st and heights[st[-1]] <= x:
            st.pop()
        ans[i] = st[-1] + 1 if st else 0
        st.append(i)
    return ans
`,
  },
  {
    id: "m2-4",
    input: "-n s; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "자연수 리스트. 길이는 1 이상 100,000 이하예요." },
      { name: "s", desc: "필요한 합. 1 이상 1억 이하예요." },
    ],
    story: [
      "저금통을 며칠만 모아도 `s`원이 될까요? 가장 짧은 기간을 찾아요.",
      "연속한 구간의 합이 `s` 이상인 것 중 가장 짧은 구간의 길이를 return 하도록 solution 함수를 완성해 주세요. 없으면 0이에요.",
    ],
    examples: [
      "5 + 10 = 15로 두 칸이면 돼요.",
      "모두 더해도 6이에요.",
    ],
    easy: "고무줄 창문이에요. 모자라면 오른쪽을 늘리고, 충분하면 왼쪽을 줄여 더 짧아지는지 봐요.",
    steps: [
      "오른쪽 수를 하나씩 더해요.",
      "합이 `s` 이상인 동안 길이를 적고 왼쪽 수를 빼요.",
      "가장 짧은 길이를 기억해요.",
      "한 번도 못 찾았으면 0을 return 해요.",
    ],
    mistakes: [
      "왼쪽을 한 번만 줄이면 안 돼요. 충분한 동안 계속 줄여야 가장 짧아져요.",
    ],
    answer: `def solution(numbers, s):
    n = len(numbers)
    best = n + 1
    l = total = 0
    for r in range(n):
        total += numbers[r]
        while total >= s:
            best = min(best, r - l + 1)
            total -= numbers[l]
            l += 1
    return best if best <= n else 0
`,
  },
  {
    id: "m2-5",
    input: "n -m; roads{m}(iii)",
    returns: "int",
    params: [
      { name: "n", desc: "도시 수. 1 이상 10,000 이하예요." },
      { name: "roads", desc: "도로 [a, b, w]의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "눈이 와서 도로가 모두 막혔어요. 모든 도시가 오갈 수 있게, 가장 싸게 치워요.",
      "`roads`의 `[a, b, w]`는 치우는 비용이 `w`인 양방향 도로예요. 모든 도시가 이어지게 할 때 비용 합의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 이을 수 없으면 -1이에요.",
    ],
    examples: [
      "비용 1, 2, 3인 도로로 네 도시를 모두 이어요.",
      "3번 도시로 가는 도로가 없어요.",
    ],
    easy: "싼 도로부터 보면서, 이미 이어진 두 도시라면 돈을 쓰지 않고 넘어가요.",
    steps: [
      "도로를 비용이 작은 순서로 정렬해요.",
      "두 도시의 대표가 다르면 아직 이어지지 않은 거예요. 도로를 고르고 합쳐요.",
      "대표가 같으면 넘어가요.",
      "도로를 `n - 1`개 골랐으면 모두 이어진 거예요. 아니면 -1이에요.",
    ],
    mistakes: [],
    answer: `def solution(n, roads):
    edges = []
    for a, b, w in roads:
        edges.append((w, a, b))
    edges.sort()
    parent = list(range(n + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = used = 0
    for w, a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += w
            used += 1
    return total if used == n - 1 else -1
`,
  },
  {
    id: "m2-6",
    input: "-n; w:cost{n}(*)",
    returns: "int",
    params: [
      { name: "cost", desc: "n × n 비용 표. n은 2 이상 12 이하이고 방향에 따라 비용이 다를 수 있어요." },
    ],
    story: [
      "배달 기사가 모든 도시를 한 번씩 돌고 출발점으로 돌아와요. 가장 싼 순서는 무엇일까요?",
      "`cost[i][j]`는 i번에서 j번으로 가는 비용이고 0이면 길이 없어요. 0번에서 출발해 모든 도시를 정확히 한 번씩 들르고 0번으로 돌아오는 최소 비용을 return 하도록 solution 함수를 완성해 주세요. 불가능하면 -1이에요.",
    ],
    examples: [
      "0 → 1 → 3 → 2 → 0으로 10 + 10 + 9 + 6 = 35예요.",
      "2번에서 나갈 길이 없어요.",
    ],
    easy: "어떤 순서로 왔는지는 중요하지 않아요. ‘어디어디를 들렀고 지금 어디인지’만 알면 다음을 정할 수 있어요.",
    steps: [
      "들른 도시를 스위치(비트) 모양 `mask`로 나타내요. 도시 v를 들렀으면 v번 스위치가 켜져요.",
      "`dp[mask][u]`를 mask의 도시를 들르고 지금 u에 있는 최소 비용으로 정해요.",
      "아직 안 들른 도시 v로 가며 비용을 고쳐요.",
      "모두 들른 모양에서 0번으로 돌아오는 비용까지 더해 가장 작은 값을 return 해요.",
    ],
    mistakes: [
      "도시 순서를 모두 해 보면 11! = 약 4천만 가지라 느려요.",
    ],
    answer: `def solution(cost):
    n = len(cost)
    INF = float('inf')
    full = (1 << n) - 1
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0
    for mask in range(1 << n):
        if not mask & 1:
            continue
        row = dp[mask]
        for u in range(n):
            cur = row[u]
            if cur == INF:
                continue
            for v in range(n):
                if mask >> v & 1 or cost[u][v] == 0:
                    continue
                nm = mask | 1 << v
                if cur + cost[u][v] < dp[nm][v]:
                    dp[nm][v] = cur + cost[u][v]
    ans = min((dp[full][u] + cost[u][0] for u in range(1, n) if cost[u][0]), default=INF)
    return ans if ans < INF else -1
`,
  },
  {
    id: "n1-1",
    input: "r:rooms -m; requests{m}(iss)",
    returns: "int[][]",
    params: [
      { name: "rooms", desc: "회의실 수. 1 이상 100 이하예요." },
      { name: "requests", desc: "요청 [방 번호, \"HH:MM\", \"HH:MM\"]의 리스트. 길이는 1 이상 2,000 이하예요." },
    ],
    story: [
      "회의실 예약 프로그램을 만들어요. 겹치는 예약은 거절해야 해요.",
      "회의실은 1번부터 `rooms`번까지예요. `requests`의 `[방 번호, 시작, 끝]`을 차례로 보고, 같은 방의 확정된 예약과 겹치면 거절하고 아니면 확정해요. 끝나는 시각과 시작 시각이 같으면 겹치지 않아요.",
      "`[[확정된 예약 수], [방마다 확정된 시간(분)의 합]]`을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1번 방의 09:30~11:00만 거절돼요. 1번 방은 90분, 2번 방은 180분이에요.",
      "두 번째 요청은 첫 예약과 겹쳐요.",
    ],
    easy: "두 약속이 안 겹치려면 하나가 완전히 먼저 끝나야 해요. 그 두 경우만 확인하면 돼요.",
    steps: [
      "\"09:30\"을 분으로 바꾸는 함수를 만들어요.",
      "방마다 확정된 예약 `(시작, 끝)`을 모아요.",
      "새 예약이 기존 예약마다 `끝 <= 기존 시작`이거나 `기존 끝 <= 시작`이면 겹치지 않아요.",
      "모두 괜찮으면 담고 확정 수를 늘려요. 마지막에 방마다 시간을 더해요.",
    ],
    mistakes: [
      "`<` 대신 `<=`를 써야 딱 붙은 예약을 받아 줘요.",
    ],
    answer: `def solution(rooms, requests):
    def mins(t):
        h, m = t.split(':')
        return int(h) * 60 + int(m)

    booked = [[] for _ in range(rooms + 1)]
    ok = 0
    for a, s, e in requests:
        s, e = mins(s), mins(e)
        if all(e <= x or y <= s for x, y in booked[a]):
            booked[a].append((s, e))
            ok += 1
    return [[ok], [sum(y - x for x, y in booked[i]) for i in range(1, rooms + 1)]]
`,
  },
  {
    id: "n1-2",
    input: "-l k; lines{l}",
    returns: "any[][]",
    params: [
      { name: "lines", desc: "글의 한 줄이 문자열 하나예요. 길이는 1 이상 1,000 이하예요." },
      { name: "k", desc: "뽑을 단어 수. 1 이상 100 이하예요." },
    ],
    story: [
      "글에서 가장 자주 나온 단어를 뽑아 핵심어 목록을 만들어요.",
      "영어 알파벳이 이어진 부분이 단어이고 대소문자는 구분하지 않아요. 숫자와 문장 부호는 단어를 나눠요. 많이 나온 단어 `k`개를 `[단어, 횟수]`로 담아 return 하도록 solution 함수를 완성해 주세요. 횟수가 많은 순서, 같으면 사전 순서이고, 종류가 k개보다 적으면 모두 담아요. 단어는 소문자로 써요.",
    ],
    examples: [
      "tree가 3번이에요. has, node, the는 2번씩이라 사전 순서로 앞선 has와 node를 골라요.",
      "숫자가 단어를 나눠 abc가 세 번이에요.",
    ],
    easy: "글자가 아닌 것은 모두 가위라고 생각하고 잘라요. 남은 조각을 세면 돼요.",
    steps: [
      "줄을 모두 이어 소문자로 바꿔요. 줄 사이에 줄바꿈을 넣어 단어가 붙지 않게 해요.",
      "`re.findall('[a-z]+', 글)`은 알파벳이 이어진 덩어리를 모두 찾아 줘요.",
      "딕셔너리로 횟수를 세요.",
      "`(-횟수, 단어)`로 정렬하고 앞의 k개를 담아요.",
    ],
    mistakes: [
      "`split()`으로 나누면 \"tree?\"와 \"tree\"를 다른 단어로 세요.",
    ],
    answer: `import re

def solution(lines, k):
    cnt = {}
    for w in re.findall('[a-z]+', '\\n'.join(lines).lower()):
        cnt[w] = cnt.get(w, 0) + 1
    order = sorted(cnt.items(), key=lambda x: (-x[1], x[0]))
    return [[w, c] for w, c in order[:k]]
`,
  },
  {
    id: "n1-3",
    input: "-n s; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 200,000 이하예요." },
      { name: "s", desc: "원하는 합이에요. 음수일 수도 있어요." },
    ],
    story: [
      "게임 점수가 오르락내리락해요. 이어진 몇 판의 합이 딱 `s`점인 경우를 모두 세요.",
      "연속한 구간의 합이 정확히 `s`인 구간의 개수를 return 하도록 solution 함수를 완성해 주세요. 음수도 있어요.",
    ],
    examples: [
      "[1, 2], [3], [3, 0]으로 3개예요.",
      "모두 0이라 구간 10개가 전부 돼요.",
    ],
    easy: "지금까지의 합에서 `s`를 뺀 값이 예전에 몇 번 있었는지 보면 돼요.",
    steps: [
      "처음부터 지금까지의 합 `pre`를 더해 가요.",
      "예전 합이 `pre - s`였던 횟수만큼 답에 더해요. 그 뒤부터 지금까지의 합이 딱 s예요.",
      "지금 합을 딕셔너리에 세어 둬요.",
      "시작 전의 합 0도 한 번 있었다고 적고 시작해요.",
    ],
    mistakes: [
      "답을 더하기 전에 지금 합을 먼저 세면, s가 0일 때 빈 구간까지 세요.",
    ],
    answer: `def solution(numbers, s):
    seen = {0: 1}
    pre = ans = 0
    for x in numbers:
        pre += x
        ans += seen.get(pre - s, 0)
        seen[pre] = seen.get(pre, 0) + 1
    return ans
`,
  },
  {
    id: "n1-4",
    input: "-n m; a:requests[n]",
    returns: "int",
    params: [
      { name: "requests", desc: "부서마다의 요청 금액. 길이는 1 이상 100,000 이하예요." },
      { name: "m", desc: "총예산. 0 이상 100억 이하예요." },
    ],
    story: [
      "회사 예산이 모자라요. ‘한 부서에 최대 얼마까지’라는 상한선을 정해 나눠 줘요.",
      "상한선이 C면 부서마다 요청 금액과 C 중 작은 돈을 받아요. 받은 돈의 합이 `m` 이하가 되는 가장 큰 정수 C를 return 하도록 solution 함수를 완성해 주세요. 모두 그대로 줘도 되면 가장 큰 요청 금액이에요.",
    ],
    examples: [
      "상한선 105면 100 + 90 + 105 + 105 = 400이에요.",
      "모두 줘도 600이라 가장 큰 300이에요.",
    ],
    easy: "상한선을 올리면 돈이 더 들어요. 돈이 넘칠 때까지 올려 보되, 반씩 건너뛰며 찾아요.",
    steps: [
      "후보는 0부터 가장 큰 요청까지예요.",
      "가운데 값 `mid`로 정했을 때 드는 돈을 `min(x, mid)`의 합으로 구해요.",
      "예산 안이면 `lo = mid`로 더 올려 보고, 넘으면 `hi = mid - 1`로 내려요.",
      "둘이 만나면 그 값이 답이에요.",
    ],
    mistakes: [
      "`lo = mid`일 때는 가운데를 `(lo + hi + 1) // 2`로 구해야 멈춰요.",
    ],
    answer: `def solution(requests, m):
    lo, hi = 0, max(requests)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if sum(min(x, mid) for x in requests) <= m:
            lo = mid
        else:
            hi = mid - 1
    return lo
`,
  },
  {
    id: "n1-5",
    input: "s/s",
    returns: "int",
    params: [
      { name: "s", desc: "\"(\"와 \")\"로 된 문자열. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "괄호가 뒤죽박죽 섞여 있어요. 그중 짝이 잘 맞는 부분은 얼마나 길까요?",
      "`s`의 연속한 부분 중 올바른 괄호 문자열의 최대 길이를 return 하도록 solution 함수를 완성해 주세요. 없으면 0이에요.",
    ],
    examples: [
      "가운데 ()()가 올바르고 길이가 4예요.",
      "둘째 글자부터 (())()가 이어져 여섯 글자예요.",
    ],
    easy: "짝을 못 찾은 괄호는 담장이에요. 담장과 담장 사이가 올바른 구간이에요.",
    steps: [
      "스택에 번호를 담아요. 맨 아래에는 ‘마지막 담장’의 번호를 둬요. 처음에는 -1이에요.",
      "\"(\"면 번호를 넣어요.",
      "\")\"면 하나 빼요. 스택이 비었으면 짝이 없는 괄호예요. 이 번호를 새 담장으로 넣어요.",
      "비지 않았으면 `지금 번호 - 맨 위 번호`가 여기서 끝나는 올바른 길이예요. 최댓값을 기억해요.",
    ],
    mistakes: [
      "맞은 쌍의 수만 세면 중간에 끊긴 구간을 이어진 것으로 잘못 세요.",
    ],
    answer: `def solution(s):
    st = [-1]
    best = 0
    for i, ch in enumerate(s):
        if ch == '(':
            st.append(i)
        else:
            st.pop()
            if st:
                best = max(best, i - st[-1])
            else:
                st.append(i)
    return best
`,
  },
  {
    id: "n1-6",
    input: "-n k m; a:cards[n]",
    returns: "int",
    params: [
      { name: "cards", desc: "카드에 적힌 자연수. 길이는 1 이상 18 이하예요." },
      { name: "k", desc: "고를 장수. 1 이상 카드 수 이하예요." },
      { name: "m", desc: "넘으면 안 되는 합. 1 이상 1,000만 이하예요." },
    ],
    story: [
      "블랙잭처럼 `m`을 넘지 않으면서 가장 가까워지고 싶어요. 단, 카드는 꼭 `k`장이에요.",
      "정확히 `k`장을 골라 합이 `m` 이하인 것 중 가장 큰 합을 return 하도록 solution 함수를 완성해 주세요. 불가능하면 -1이에요.",
    ],
    examples: [
      "5 + 7 + 9 = 21로 딱 맞아요.",
      "가장 작은 두 장도 3 + 4 = 7이라 넘어요.",
    ],
    easy: "카드마다 ‘가져갈까, 둘까’를 정해 보고, 이미 넘쳤으면 더 해 볼 것도 없이 돌아와요.",
    steps: [
      "`go(i, cnt, total)`을 ‘i번 카드를 정할 차례, cnt장 골랐고 합은 total’로 정해요.",
      "합이 `m`을 넘으면 바로 돌아와요. 카드가 모두 양수라 줄어들 일이 없어요.",
      "`k`장을 골랐으면 최댓값을 고치고 돌아와요.",
      "남은 카드로 k장을 못 채우면 돌아와요. 아니면 가져가는 경우와 두는 경우를 모두 해 봐요.",
    ],
    mistakes: [],
    answer: `def solution(cards, k, m):
    n = len(cards)
    cards = sorted(cards)
    best = -1

    def go(i, cnt, total):
        nonlocal best
        if total > m:
            return
        if cnt == k:
            best = max(best, total)
            return
        if n - i < k - cnt:
            return
        go(i + 1, cnt + 1, total + cards[i])
        go(i + 1, cnt, total)

    go(0, 0, 0)
    return best
`,
  },
  {
    id: "h1-1",
    input: "-r -c; g:board{r,c}; cmds:commands/s",
    returns: "str[]",
    params: [
      { name: "board", desc: "판의 한 줄이 문자열 하나예요. 가로와 세로는 각각 50 이하예요." },
      { name: "commands", desc: "기울이는 명령 문자열. 길이는 1 이상 200 이하예요." },
    ],
    story: [
      "판을 기울이면 구슬이 데굴데굴 굴러가요. 휴대폰을 기울이는 게임과 같아요.",
      "`board`에서 \"O\"는 구슬, \"#\"은 벽, \".\"은 빈칸이에요. `commands`의 L(왼쪽), R(오른쪽), U(위), D(아래)로 차례로 기울이면 구슬이 막힐 때까지 굴러요. 마지막 판을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "오른쪽으로 기울인 뒤 아래로 기울였어요.",
      "위 두 칸이 이미 차 있어 아래 구슬은 그대로예요.",
    ],
    easy: "네 방향을 따로 만들지 말아요. ‘왼쪽으로 밀기’ 하나만 만들고, 판을 뒤집거나 돌려서 다시 써요.",
    steps: [
      "한 줄을 왼쪽으로 미는 함수 `slide`를 만들어요. `free`는 다음 구슬이 멈출 칸이에요.",
      "벽을 만나면 `free`는 벽 다음 칸, 구슬을 만나면 `free`로 옮기고 한 칸 늘려요.",
      "오른쪽은 줄을 뒤집어 밀고 다시 뒤집어요.",
      "위아래는 열을 줄처럼 모아 똑같이 밀고, 다시 판으로 돌려놓아요.",
    ],
    mistakes: [
      "구슬을 하나씩 아무 순서로 굴리면, 아직 안 움직인 구슬에 막혀 잘못 멈춰요.",
    ],
    answer: `def solution(board, commands):
    r, c = len(board), len(board[0])
    board = [list(row) for row in board]

    def slide(line):
        # 구슬을 인덱스 0 쪽으로 민다
        out = line[:]
        free = 0
        for i, ch in enumerate(line):
            if ch == '#':
                free = i + 1
            elif ch == 'O':
                out[i] = '.'
                out[free] = 'O'
                free += 1
        return out

    for d in commands:
        if d == 'L':
            board = [slide(row) for row in board]
        elif d == 'R':
            board = [slide(row[::-1])[::-1] for row in board]
        else:
            cols = [[board[i][j] for i in range(r)] for j in range(c)]
            if d == 'U':
                cols = [slide(col) for col in cols]
            else:
                cols = [slide(col[::-1])[::-1] for col in cols]
            board = [[cols[j][i] for j in range(c)] for i in range(r)]
    return [''.join(row) for row in board]
`,
  },
  {
    id: "h1-2",
    input: "-n; students{n}(siii)",
    returns: "any[][]",
    params: [
      { name: "students", desc: "학생의 리스트. 길이는 1 이상 100,000 이하이고 이름은 모두 달라요." },
    ],
    story: [
      "세 과목 성적표로 전교 순위를 정해요.",
      "`students`에는 `[이름, 국어, 영어, 수학]`이 있어요. 총점이 높은 순서, 같으면 수학이 높은 순서, 그래도 같으면 이름 순서로 세워요. 순위는 총점만으로 정해서, 총점이 같으면 같은 순위이고 다음 순위는 그만큼 건너뛰어요. 줄 선 순서대로 `[순위, 이름, 총점]`을 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "cid, amy, bob은 총점이 240으로 같아 모두 2위예요. 수학이 100인 cid가 앞에 서요.",
      "모든 점수가 같아 이름 순서이고 둘 다 1위예요.",
    ],
    easy: "줄 서는 기준은 세 가지지만 등수를 주는 기준은 총점 하나예요. 둘을 헷갈리지 않는 게 전부예요.",
    steps: [
      "`(-총점, -수학, 이름)`으로 바꿔 정렬해요.",
      "앞사람과 총점이 다를 때만 순위를 `i + 1`로 바꿔요.",
      "총점에 붙인 `-`를 다시 떼고 `[순위, 이름, 총점]`을 담아요.",
    ],
    mistakes: [
      "수학 점수까지 비교해 순위를 바꾸면 안 돼요.",
    ],
    answer: `def solution(students):
    st = []
    for name, a, b, c in students:
        st.append((-(a + b + c), -c, name))
    st.sort()
    out = []
    rank = 0
    for i, (t, m, name) in enumerate(st):
        if i == 0 or t != st[i - 1][0]:
            rank = i + 1
        out.append([rank, name, -t])
    return out
`,
  },
  {
    id: "h1-3",
    input: "-n; lectures{n}(ii)",
    returns: "int",
    params: [
      { name: "lectures", desc: "제안 [강연료, 마감일]의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "인기 강사에게 강연 제안이 쏟아져요. 하루에 하나만 할 수 있다면 무엇을 골라야 가장 많이 벌까요?",
      "`lectures`의 `[강연료, 마감]`은 1일째부터 마감일 사이의 하루에 해야 해요. 받을 수 있는 강연료 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "첫날 30, 둘째 날 50을 벌어 80이에요.",
      "마감이 3일이라 셋 다 할 수 있어요.",
    ],
    easy: "일단 모두 수락해요. 날짜보다 강연이 많아지면 가장 싼 강연을 취소해요.",
    steps: [
      "마감이 빠른 순서로 정렬해요.",
      "강연료를 힙에 넣어요. 힙은 하기로 한 강연들이에요.",
      "하기로 한 강연이 마감일보다 많으면 가장 싼 것을 빼요.",
      "남은 강연료를 모두 더해요.",
    ],
    mistakes: [
      "입력이 [강연료, 마감] 순서예요. 정렬할 때는 마감이 앞에 와야 해요.",
    ],
    answer: `import heapq

def solution(lectures):
    lec = []
    for p, d in lectures:
        lec.append((d, p))
    lec.sort()
    h = []
    for d, p in lec:
        heapq.heappush(h, p)
        if len(h) > d:
            heapq.heappop(h)
    return sum(h)
`,
  },
  {
    id: "h1-4",
    input: "-n k; a:fruits[n]",
    returns: "int",
    params: [
      { name: "fruits", desc: "과일의 종류 번호. 길이는 1 이상 200,000 이하예요." },
      { name: "k", desc: "담을 수 있는 종류 수. 1 이상 과일 수 이하예요." },
    ],
    story: [
      "과일 바구니에는 `k`종류까지만 담을 수 있어요. 한 줄로 놓인 과일을 이어서 가장 많이 담아 봐요.",
      "서로 다른 종류가 `k`가지 이하인 연속 구간의 최대 길이를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "3, 3, 3, 2, 2로 5개예요.",
      "모두 같은 종류라 전부 담아요.",
    ],
    easy: "오른쪽 손으로 하나씩 담다가 종류가 넘치면 왼쪽부터 버려요.",
    steps: [
      "바구니 안의 종류마다 개수를 딕셔너리에 세요.",
      "오른쪽 과일을 하나 담아요.",
      "종류가 `k`를 넘는 동안 왼쪽 과일을 빼고, 0개가 된 종류는 지워요.",
      "바구니의 과일 수 중 최댓값을 return 해요.",
    ],
    mistakes: [],
    answer: `def solution(fruits, k):
    cnt = {}
    best = left = 0
    for right, x in enumerate(fruits):
        cnt[x] = cnt.get(x, 0) + 1
        while len(cnt) > k:
            y = fruits[left]
            cnt[y] -= 1
            if cnt[y] == 0:
                del cnt[y]
            left += 1
        best = max(best, right - left + 1)
    return best
`,
  },
  {
    id: "h1-5",
    input: "-r -c; g:maps{r,c}",
    returns: "int",
    params: [
      { name: "maps", desc: "미로의 한 줄이 문자열 하나예요. 가로와 세로는 각각 300 이하이고 불은 없을 수도 있어요." },
    ],
    story: [
      "불이 번지고 있어요! 불보다 먼저 미로를 빠져나가야 해요.",
      "`maps`에서 \"J\"는 사람, \"F\"는 불, \"#\"은 벽, \".\"은 빈칸이에요. 1분마다 사람은 상하좌우로 한 칸 움직이고 불도 상하좌우로 번져요. 불이 이미 붙었거나 같은 때 붙는 칸으로는 갈 수 없어요. 가장자리 칸에서 밖으로 나가면 탈출이고 1분이 걸려요. 가장 빠른 탈출 시간을 return 하도록 solution 함수를 완성해 주세요. 불가능하면 -1이에요.",
    ],
    examples: [
      "아래로 두 칸 간 뒤 밖으로 나가 3분이에요. 불은 늘 한발 늦어요.",
      "벽에 갇혀 있어요.",
    ],
    easy: "불의 시간표를 먼저 만들어요. 그다음 사람은 ‘불보다 먼저 도착하는 칸’만 밟으면 돼요.",
    steps: [
      "모든 불을 한꺼번에 큐에 넣고 BFS를 하면, 칸마다 불이 닿는 시각이 나와요.",
      "사람도 BFS로 움직이되 `도착 시각 < 불이 닿는 시각`인 칸만 가요.",
      "가장자리 칸을 꺼내면 `그 시각 + 1`이 답이에요.",
      "큐가 빌 때까지 못 나가면 -1이에요.",
    ],
    mistakes: [
      "`<=`로 비교하면 불과 같은 때 도착하는 칸도 가게 돼요.",
    ],
    answer: `from collections import deque

def solution(maps):
    r, c = len(maps), len(maps[0])
    INF = float('inf')
    fire = [[INF] * c for _ in range(r)]
    q = deque()
    for i in range(r):
        for j in range(c):
            if maps[i][j] == 'F':
                fire[i][j] = 0
                q.append((i, j))
            elif maps[i][j] == 'J':
                s = (i, j)
    while q:  # 1) 불이 각 칸에 닿는 시각 (시작점 여러 개 BFS)
        x, y = q.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < r and 0 <= ny < c and maps[nx][ny] != '#' and fire[nx][ny] == INF:
                fire[nx][ny] = fire[x][y] + 1
                q.append((nx, ny))
    dist = [[-1] * c for _ in range(r)]
    dist[s[0]][s[1]] = 0
    q = deque([s])
    ans = -1
    while q:  # 2) 사람은 불보다 먼저 도착하는 칸만
        x, y = q.popleft()
        if x == 0 or y == 0 or x == r - 1 or y == c - 1:
            ans = dist[x][y] + 1
            break
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if maps[nx][ny] != '#' and dist[nx][ny] < 0 and dist[x][y] + 1 < fire[nx][ny]:
                dist[nx][ny] = dist[x][y] + 1
                q.append((nx, ny))
    return ans
`,
  },
  {
    id: "h1-6",
    input: "a/s; b/s",
    returns: "int",
    params: [
      { name: "a", desc: "처음 문자열. 소문자이고 길이는 1 이상 500 이하예요." },
      { name: "b", desc: "만들 문자열. 소문자이고 길이는 1 이상 500 이하예요." },
    ],
    story: [
      "오타를 고칠 때 글자를 몇 번 고쳐야 할까요? 맞춤법 검사기가 쓰는 방법이에요.",
      "글자 하나를 넣기, 지우기, 바꾸기를 해서 `a`를 `b`로 만드는 최소 횟수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "a와 t를 넣고 n을 r로 바꾸면 3번이에요.",
      "이미 같아요.",
    ],
    easy: "두 단어의 맨 끝 글자만 봐요. 같으면 그냥 두고, 다르면 넣기·지우기·바꾸기 중 가장 싼 것을 골라요.",
    steps: [
      "표의 (i, j)칸을 ‘a의 앞 i글자를 b의 앞 j글자로 바꾸는 최소 횟수’로 정해요.",
      "빈 문자열에서 j글자를 만들려면 j번 넣어야 해요. 첫 줄은 0, 1, 2…예요.",
      "끝 글자가 같으면 왼쪽 위 칸 그대로예요.",
      "다르면 왼쪽 위(바꾸기), 위(지우기), 왼쪽(넣기) 중 가장 작은 값 + 1이에요.",
    ],
    mistakes: [
      "앞에서부터 글자를 하나씩만 비교하면, 한 글자 밀린 경우를 전부 다르다고 세요.",
    ],
    answer: `def solution(a, b):
    m = len(b)
    prev = list(range(m + 1))
    for i, ca in enumerate(a, 1):
        cur = [i] + [0] * m
        for j in range(1, m + 1):
            if ca == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j - 1], prev[j], cur[j - 1])
        prev = cur
    return prev[m]
`,
  },
  {
    id: "q01",
    input: "-q; queries{q}(si)",
    returns: "str[]",
    params: [
      { name: "queries", desc: "질문 [날짜, d]의 리스트. 길이는 1 이상 1,000 이하, 연도는 1900~2099, d는 0 이상 10,000 이하예요." },
    ],
    story: [
      "100일 기념일은 며칠일까요? 날짜 계산기를 직접 만들어요.",
      "`queries`의 `[\"YYYY-MM-DD\", d]`마다 `d`일 뒤의 날짜를 \"YYYY-MM-DD\"로 담아 return 하도록 solution 함수를 완성해 주세요. 윤년(2월이 29일)은 4로 나누어떨어지는 해예요. 단, 100으로 나누어떨어지면 평년이고, 400으로 나누어떨어지면 다시 윤년이에요.",
    ],
    examples: [
      "2024년은 윤년이라 2월 29일이 있어요.",
      "2000년은 400으로 나누어떨어져 윤년이에요.",
    ],
    easy: "날짜에 d를 통째로 더한 뒤, 달력을 한 장씩 넘기며 그 달의 날수만큼 빼는 거예요.",
    steps: [
      "날짜를 연, 월, 일로 나누고 일에 `d`를 더해요.",
      "이번 달이 며칠인지 구해요. 2월이고 윤년이면 29일이에요.",
      "일이 그 달의 날수보다 크면 날수만큼 빼고 다음 달로 가요. 13월이면 다음 해 1월이에요.",
      "일이 달 안에 들어오면 멈춰요. `:02d`로 두 자리를 맞춰요.",
    ],
    mistakes: [],
    answer: `def solution(queries):
    DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

    def leap(y):
        return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)

    out = []
    for s, d in queries:
        y, m, dd = map(int, s.split('-'))
        dd += int(d)
        while True:
            dim = 29 if m == 2 and leap(y) else DAYS[m - 1]
            if dd <= dim:
                break
            dd -= dim
            m += 1
            if m == 13:
                m, y = 1, y + 1
        out.append(f'{y:04d}-{m:02d}-{dd:02d}')
    return out
`,
  },
  {
    id: "q02",
    input: "-n k; board{n}(*); calls[n*n]",
    returns: "int",
    params: [
      { name: "board", desc: "n × n 빙고판. 1부터 n × n까지 한 번씩 있고 n은 1 이상 300 이하예요." },
      { name: "calls", desc: "부르는 수. 1부터 n × n까지 한 번씩 있어요." },
      { name: "k", desc: "필요한 줄 수. 1 이상 2n + 2 이하예요." },
    ],
    story: [
      "빙고 게임에서 ‘빙고!’를 외칠 순간을 놓치지 않게 도와줘요.",
      "`calls`의 수를 차례로 부르며 표시해요. 가로줄, 세로줄, 대각선 두 개 중 다 채워진 줄이 `k`개 이상이 되는 것은 몇 번째 수를 부른 때인지 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "세 번째 9에서 대각선 하나, 다섯 번째 7에서 다른 대각선이 채워져요.",
      "한 칸뿐이라 한 번에 가로, 세로, 두 대각선이 모두 채워져요.",
    ],
    easy: "매번 판 전체를 볼 필요가 없어요. 줄마다 ‘몇 칸 찼는지’만 세면 돼요.",
    steps: [
      "수마다 위치를 딕셔너리에 미리 적어요.",
      "수를 부르면 그 행과 열의 개수를 1 늘려요. n이 되면 줄 하나가 완성된 거예요.",
      "행과 열이 같으면 ↘ 대각선, 합이 `n - 1`이면 ↙ 대각선도 늘려요.",
      "완성된 줄이 `k`개 이상이 되면 지금 순서를 return 해요.",
    ],
    mistakes: [
      "한 번에 여러 줄이 완성될 수 있어요. 정확히 k개인지로 비교하면 놓쳐요.",
    ],
    answer: `def solution(board, calls, k):
    n = len(board)
    pos = {}
    for i in range(n):
        for j, x in enumerate(board[i]):
            pos[x] = (i, j)
    row, col = [0] * n, [0] * n
    d1 = d2 = lines = 0
    for t, x in enumerate(calls, 1):
        i, j = pos[x]
        row[i] += 1
        col[j] += 1
        lines += (row[i] == n) + (col[j] == n)
        if i == j:
            d1 += 1
            lines += d1 == n
        if i + j == n - 1:
            d2 += 1
            lines += d2 == n
        if lines >= k:
            return t
`,
  },
  {
    id: "q03",
    input: "n -h -m; rungs{m}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "세로줄 수. 2 이상 100,000 이하예요." },
      { name: "rungs", desc: "가로선 [높이, b]의 리스트. 길이는 0 이상 200,000 이하이고 순서는 섞여 있어요. 같은 높이의 가로선은 맞닿지 않아요." },
    ],
    story: [
      "사다리 타기로 청소 당번을 정해요. 누가 어디에 도착할까요?",
      "세로줄은 1번부터 `n`번까지예요. `rungs`의 `[높이, b]`는 그 높이에서 b번과 b + 1번 줄을 잇는 가로선이고, 높이가 작을수록 위예요. 1번부터 출발한 줄마다 도착하는 줄 번호를 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1번은 2번 줄, 3번 줄로 건너가 3번에 도착해요. 4번은 가로선이 없어 그대로예요.",
      "가로선이 없으면 모두 그대로예요.",
    ],
    easy: "한 명씩 따라가지 말고, 모두가 동시에 내려온다고 생각해요. 가로선은 옆 두 사람이 자리를 바꾸는 거예요.",
    steps: [
      "가로선을 위에서부터(높이가 작은 순서로) 정렬해요.",
      "`at[줄]`에 지금 그 줄에 있는 사람을 적어요. 처음에는 자기 번호예요.",
      "가로선마다 `at[b]`와 `at[b + 1]`을 맞바꿔요.",
      "끝나면 사람마다 어느 줄에 있는지로 뒤집어 적어 return 해요.",
    ],
    mistakes: [
      "`at`은 ‘줄 → 사람’이에요. 묻는 것은 ‘사람 → 줄’이라 한 번 뒤집어야 해요.",
    ],
    answer: `def solution(n, rungs):
    rungs = sorted(rungs)
    at = list(range(n + 1))  # at[줄] = 지금 그 줄에 있는 출발점
    for a, b in rungs:
        at[b], at[b + 1] = at[b + 1], at[b]
    end = [0] * (n + 1)
    for line in range(1, n + 1):
        end[at[line]] = line
    return end[1:]
`,
  },
  {
    id: "q04",
    input: "s$; -q; commands{q}",
    returns: "str",
    params: [
      { name: "s", desc: "처음 문자열. 소문자이고 길이는 1 이상 100,000 이하예요." },
      { name: "commands", desc: "명령 문자열의 리스트. 길이는 1 이상 300,000 이하이고, H와 E는 합쳐서 20번 이하예요." },
    ],
    story: [
      "메모장에서 커서를 움직이며 글자를 넣고 지우는 기능을 만들어요.",
      "커서는 문자열 `s`의 맨 뒤에서 시작해요. \"L\"은 왼쪽, \"R\"은 오른쪽으로 한 칸(끝이면 무시), \"B\"는 커서 왼쪽 글자 지우기(없으면 무시), \"I x\"는 커서 왼쪽에 글자 x 넣기, \"H\"는 맨 앞으로, \"E\"는 맨 뒤로 가기예요. 명령을 모두 마친 문자열을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "a 뒤에 x를 넣고, 오른쪽으로 가서 b를 지운 뒤 y를 넣어요.",
      "맨 앞에 z, 맨 뒤에 q를 넣어요.",
    ],
    easy: "커서를 기준으로 글자를 왼쪽 더미와 오른쪽 더미로 나눠요. 커서 바로 옆 글자가 항상 더미의 맨 위예요.",
    steps: [
      "왼쪽 더미 `left`에 모든 글자를 넣고 시작해요. 오른쪽 더미 `right`는 비어 있어요.",
      "L은 왼쪽 맨 위를 오른쪽으로, R은 그 반대로 옮겨요.",
      "B는 왼쪽 맨 위를 버리고, I는 왼쪽에 쌓아요.",
      "마지막에 왼쪽 더미와, 거꾸로 쌓인 오른쪽 더미를 뒤집어 이어 붙여요.",
    ],
    mistakes: [
      "문자열을 직접 자르고 붙이면 매번 10만 글자를 옮겨서 느려요.",
    ],
    answer: `def solution(s, commands):
    left = list(s)
    right = []  # 커서 오른쪽 글자를 거꾸로 쌓은 스택
    for command in commands:
        cmd = command.split()
        c = cmd[0]
        if c == 'L':
            if left:
                right.append(left.pop())
        elif c == 'R':
            if right:
                left.append(right.pop())
        elif c == 'B':
            if left:
                left.pop()
        elif c == 'I':
            left.append(cmd[1])
        elif c == 'H':
            right.extend(reversed(left))
            left = []
        else:
            left.extend(reversed(right))
            right = []
    return ''.join(left) + ''.join(reversed(right))
`,
  },
  {
    id: "q05",
    input: "-n; numbers{n}/i",
    returns: "int",
    params: [
      { name: "numbers", desc: "들어오는 수. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "수가 하나 들어올 때마다 ‘지금 한가운데 있는 수’를 외쳐야 해요.",
      "`numbers`의 수가 차례로 들어올 때마다 그때까지의 중앙값(크기 순서로 가운데 수)을 구해요. 개수가 짝수면 가운데 두 수 중 작은 쪽이에요. 구한 중앙값을 모두 더해 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "중앙값이 1, 1, 2, 2, 2라서 합은 8이에요.",
      "3, 3이라서 6이에요.",
    ],
    easy: "작은 쪽 절반과 큰 쪽 절반으로 나눠 시소를 태워요. 작은 쪽에서 가장 큰 수가 언제나 가운데예요.",
    steps: [
      "작은 절반 `lo`는 가장 큰 수가, 큰 절반 `hi`는 가장 작은 수가 먼저 나오는 힙이에요. `lo`에는 `-`를 붙여 넣어요.",
      "새 수가 `lo`의 가장 큰 수 이하면 `lo`에, 아니면 `hi`에 넣어요.",
      "`lo`가 `hi`와 같거나 하나 많게 맞춰요. 치우치면 맨 위를 옮겨요.",
      "`lo`의 맨 위(`-lo[0]`)가 중앙값이에요. 더해 가요.",
    ],
    mistakes: [
      "매번 정렬하면 10만 번 정렬이라 느려요.",
    ],
    answer: `import heapq

def solution(numbers):
    lo, hi = [], []  # lo: 작은 절반(최대 힙, 음수로 저장), hi: 큰 절반(최소 힙)
    total = 0
    for x in numbers:
        if not lo or x <= -lo[0]:
            heapq.heappush(lo, -x)
        else:
            heapq.heappush(hi, x)
        if len(lo) > len(hi) + 1:
            heapq.heappush(hi, -heapq.heappop(lo))
        elif len(hi) > len(lo):
            heapq.heappush(lo, -heapq.heappop(hi))
        total += -lo[0]
    return total
`,
  },
  {
    id: "q06",
    input: "-r -c; g:maps{r,c}",
    returns: "int[]",
    params: [
      { name: "maps", desc: "지도의 한 줄이 문자열 하나예요. 가로와 세로는 각각 500 이하예요." },
    ],
    story: [
      "보물 지도에서 섬이 몇 개인지, 가장 큰 섬은 얼마나 큰지 알아봐요.",
      "\"#\"은 땅, \".\"은 바다이고 상하좌우로 이어진 땅이 한 섬이에요. `[섬의 수, 가장 큰 섬의 칸 수]`를 return 하도록 solution 함수를 완성해 주세요. 섬이 없으면 [0, 0]이에요.",
    ],
    examples: [
      "섬이 세 개이고 가장 큰 것은 왼쪽 위의 3칸이에요.",
      "바다뿐이에요.",
    ],
    easy: "안 가 본 땅에 깃발을 꽂고, 이어진 땅을 다 걸어 다니며 칸을 세요.",
    steps: [
      "칸을 하나씩 보다가 아직 안 가 본 땅을 만나면 섬의 수를 1 늘려요.",
      "BFS로 이어진 땅을 모두 방문하며 칸 수를 세요.",
      "가장 큰 칸 수를 기억해요.",
    ],
    mistakes: [
      "큐에 넣는 순간 방문 표시를 해야 같은 칸을 두 번 세지 않아요.",
    ],
    answer: `from collections import deque

def solution(maps):
    r, c = len(maps), len(maps[0])
    seen = [[False] * c for _ in range(r)]
    count = best = 0
    for i in range(r):
        for j in range(c):
            if maps[i][j] != '#' or seen[i][j]:
                continue
            count += 1
            seen[i][j] = True
            q = deque([(i, j)])
            size = 0
            while q:
                x, y = q.popleft()
                size += 1
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < r and 0 <= ny < c and maps[nx][ny] == '#' and not seen[nx][ny]:
                        seen[nx][ny] = True
                        q.append((nx, ny))
            best = max(best, size)
    return [count, best]
`,
  },
  {
    id: "q07",
    input: "-n; g:board{n}",
    returns: "int",
    params: [
      { name: "board", desc: "판의 한 줄이 문자열 하나예요. \".\"은 빈칸이고 n은 1 이상 10 이하예요." },
    ],
    story: [
      "퀸은 가로, 세로, 대각선으로 얼마든지 움직여요. 서로 공격하지 않게 앉혀 봐요.",
      "`n` × `n` 판에서 \"X\"에는 퀸을 놓을 수 없어요. 퀸 `n`개를 서로 공격하지 않게 놓는 방법의 수를 return 하도록 solution 함수를 완성해 주세요. \"X\"가 공격을 막아 주지는 않아요.",
    ],
    examples: [
      "4 × 4 판에는 두 가지가 있어요.",
      "첫 줄의 둘째 칸을 못 써서 한 가지만 남아요.",
    ],
    easy: "한 줄에 한 명씩 앉혀요. 앉을 자리가 없으면 앞줄로 돌아가 다시 앉혀요.",
    steps: [
      "한 줄에 퀸은 하나뿐이니 줄마다 어느 열에 놓을지만 정하면 돼요.",
      "이미 쓴 열과 대각선을 표시해요. ↙ 대각선은 `r + c`가, ↘ 대각선은 `r - c`가 같아요.",
      "\"X\"가 아니고 열과 대각선이 비었으면 놓고 다음 줄로 가요.",
      "돌아오면 표시를 지워요. 마지막 줄까지 놓으면 하나 세요.",
    ],
    mistakes: [
      "`r - c`는 음수가 될 수 있어서 `n`을 더해 번호로 써요.",
    ],
    answer: `def solution(board):
    n = len(board)
    col = [False] * n
    d1 = [False] * (2 * n)
    d2 = [False] * (2 * n)
    cnt = 0

    def go(r):
        nonlocal cnt
        if r == n:
            cnt += 1
            return
        for c in range(n):
            if board[r][c] == 'X' or col[c] or d1[r + c] or d2[r - c + n]:
                continue
            col[c] = d1[r + c] = d2[r - c + n] = True
            go(r + 1)
            col[c] = d1[r + c] = d2[r - c + n] = False

    go(0)
    return cnt
`,
  },
  {
    id: "q08",
    input: "s e",
    returns: "int",
    params: [
      { name: "s", desc: "출발 위치. 0 이상 100,000 이하예요." },
      { name: "e", desc: "도착 위치. 0 이상 100,000 이하예요." },
    ],
    story: [
      "순간이동 능력자가 술래예요. 두 배 자리로는 눈 깜짝할 새에 가요.",
      "`s`에서 출발해 `e`까지 가요. x - 1이나 x + 1로 걸으면 1초, 2 × x로 순간이동하면 0초예요. 위치는 0 이상 200,000 이하여야 해요. 가장 빠른 시간을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "5 → 4 → 8 → 16 → 17로 두 번만 걸어요.",
      "뒤로는 걸을 수밖에 없어 7초예요.",
    ],
    easy: "공짜 이동은 줄 맨 앞에 새치기시키고, 1초 이동은 맨 뒤에 세워요.",
    steps: [
      "위치마다 최소 시간을 아주 큰 수로 채우고 출발만 0으로 해요.",
      "더 빨리 갈 수 있으면 시간을 고쳐요.",
      "0초 이동은 `appendleft`, 1초 이동은 `append`로 넣어요. 시간이 적은 위치부터 나와요.",
      "`e`를 꺼내면 멈추고 시간을 return 해요.",
    ],
    mistakes: [],
    answer: `from collections import deque

def solution(s, e):
    LIMIT = 200000
    INF = float('inf')
    dist = [INF] * (LIMIT + 1)
    dist[s] = 0
    dq = deque([s])
    while dq:
        x = dq.popleft()
        if x == e:
            break
        for y, w in ((x * 2, 0), (x - 1, 1), (x + 1, 1)):
            if 0 <= y <= LIMIT and dist[x] + w < dist[y]:
                dist[y] = dist[x] + w
                if w == 0:
                    dq.appendleft(y)
                else:
                    dq.append(y)
    return dist[e]
`,
  },
  {
    id: "q09",
    input: "-n k; w:weights[n]",
    returns: "int",
    params: [
      { name: "weights", desc: "상자의 무게. 길이는 1 이상 50,000 이하예요." },
      { name: "k", desc: "트럭 수. 1 이상 상자 수 이하예요." },
    ],
    story: [
      "택배 상자를 순서대로 트럭 `k`대에 나눠 실어요. 한 대에만 몰리지 않게 해요.",
      "순서를 바꾸지 않고 연속한 묶음 `k`개 이하로 나눠요. 가장 무거운 트럭의 무게를 최소로 만들었을 때 그 무게를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "[7, 2, 5]와 [10, 8]로 나누면 14와 18이에요.",
      "하나씩 실으면 가장 무거운 것이 4예요.",
    ],
    easy: "트럭이 견디는 무게를 먼저 정하고 앞에서부터 실어 봐요. 트럭이 몇 대 필요한지 보고 조절해요.",
    steps: [
      "견디는 무게 `cap`을 정하고, 넘치면 새 트럭에 실어요. 필요한 트럭 수를 세는 함수를 만들어요.",
      "`k`대 이하면 `cap`을 줄여 보고, 넘으면 늘려요.",
      "후보는 가장 무거운 상자부터 전체 무게까지예요.",
      "가능한 가장 작은 `cap`을 return 해요.",
    ],
    mistakes: [
      "후보를 0부터 시작하면 상자 하나도 못 싣는 무게를 시험하게 돼요.",
    ],
    answer: `def solution(weights, k):
    def trucks(cap):
        cnt, cur = 1, 0
        for x in weights:
            if cur + x > cap:
                cnt += 1
                cur = x
            else:
                cur += x
        return cnt

    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        if trucks(mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
  },
  {
    id: "q10",
    input: "-n; balloons{n}(ii)",
    returns: "int",
    params: [
      { name: "balloons", desc: "풍선 [s, e]의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "하늘에 풍선이 떠 있어요. 화살 하나로 겹친 풍선을 한꺼번에 터뜨려요.",
      "풍선은 `[s, e]` 구간을 차지하고, 위치 x에 화살을 쏘면 s ≤ x ≤ e인 풍선이 모두 터져요. 모두 터뜨리는 최소 화살 수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "6에 쏘면 앞의 두 개, 12에 쏘면 뒤의 두 개가 터져요.",
      "겹치는 풍선이 없어 하나씩 쏴요.",
    ],
    easy: "가장 먼저 끝나는 풍선은 어차피 터뜨려야 해요. 그 끝자락에 쏘면 다른 풍선도 가장 많이 걸려요.",
    steps: [
      "풍선을 끝나는 위치가 작은 순서로 정렬해요.",
      "마지막 화살의 위치 `last`를 기억해요.",
      "풍선이 `last`보다 뒤에서 시작하면 안 터진 거예요. 이 풍선의 끝에 새로 쏴요.",
      "쏜 횟수를 return 해요.",
    ],
    mistakes: [
      "시작 위치로 정렬하면 짧은 풍선을 놓칠 수 있어요.",
    ],
    answer: `def solution(balloons):
    iv = sorted(balloons, key=lambda t: t[1])
    cnt = 0
    last = -1
    for s, e in iv:
        if s > last:
            cnt += 1
            last = e
    return cnt
`,
  },
  {
    id: "q11",
    input: "-n; a:liquids[n]",
    returns: "int",
    params: [
      { name: "liquids", desc: "용액의 특성값. 음수는 산성, 양수는 알칼리성이고 길이는 3 이상 1,000 이하예요." },
    ],
    story: [
      "산성 용액과 알칼리성 용액을 섞어 최대한 중성(0)에 가깝게 만들어요.",
      "서로 다른 용액 세 개를 섞으면 값이 더해져요. 섞은 값의 절댓값 중 가장 작은 것을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "-97 + 98 - 2 = -1이라 절댓값이 1이에요.",
      "세 개뿐이라 1 + 2 + 3 = 6이에요.",
    ],
    easy: "하나를 정해 놓고, 나머지 둘은 양쪽 끝에서 좁혀 오며 찾아요.",
    steps: [
      "먼저 정렬해요.",
      "첫 용액 `i`를 정하고, 나머지에서 가장 작은 쪽 `l`과 가장 큰 쪽 `r`을 잡아요.",
      "합이 0보다 작으면 `l`을 올리고, 크면 `r`을 내려요. 지나는 동안 절댓값의 최솟값을 기억해요.",
      "합이 딱 0이면 더 좋을 수 없으니 멈춰요.",
    ],
    mistakes: [
      "세 개를 모두 골라 보면 약 1억 6천만 가지라 느려요.",
    ],
    answer: `def solution(liquids):
    n = len(liquids)
    liquids = sorted(liquids)
    best = float('inf')
    for i in range(n - 2):
        l, r = i + 1, n - 1
        while l < r:
            s = liquids[i] + liquids[l] + liquids[r]
            if abs(s) < best:
                best = abs(s)
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                break
        if best == 0:
            break
    return best
`,
  },
  {
    id: "q12",
    input: "-n; records[n]",
    returns: "int",
    params: [
      { name: "records", desc: "날마다의 기록. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "운동 기록 중에서 며칠을 골라 ‘계속 늘었다’고 자랑하고 싶어요. 며칠이나 고를 수 있을까요?",
      "순서는 그대로 두고 일부를 골라 점점 커지게 할 때(같으면 안 돼요), 고를 수 있는 최대 개수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "10, 20, 30, 50으로 4개예요.",
      "모두 같아서 하나만 고를 수 있어요.",
    ],
    easy: "끝나는 수가 작을수록 다음 수를 이어 붙이기 쉬워요. 길이마다 ‘가장 작은 끝 수’만 기억해요.",
    steps: [
      "`tails[k]`를 길이 k + 1로 늘어나는 기록의 가장 작은 끝 수로 정해요. 이 리스트는 항상 정렬돼 있어요.",
      "새 수가 들어갈 자리를 `bisect_left`로 찾아요.",
      "맨 뒤면 길이가 하나 늘어난 거예요. 중간이면 그 자리를 더 작은 수로 바꿔요.",
      "마지막 `tails`의 길이가 답이에요.",
    ],
    mistakes: [
      "`tails` 자체가 정답 수열은 아니에요. 길이만 맞아요.",
    ],
    answer: `from bisect import bisect_left

def solution(records):
    tails = []  # tails[k] = 길이 k+1인 증가 수열의 가장 작은 끝값
    for x in records:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
`,
  },
  {
    id: "q13",
    input: "-n; a:sizes[n]",
    returns: "int",
    params: [
      { name: "sizes", desc: "파일의 크기. 길이는 1 이상 150 이하예요." },
    ],
    story: [
      "소설 파일을 하나로 합쳐요. 큰 파일을 자꾸 다시 합치면 비용이 늘어요.",
      "이웃한 두 파일을 합치면 두 크기의 합만큼 비용이 들고, 합친 파일이 그 자리에 남아요. 모두 하나로 합치는 최소 비용을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "(40 + 30) = 70, (30 + 50) = 80, 마지막에 150으로 모두 300이에요.",
      "합칠 것이 없어요.",
    ],
    easy: "맨 마지막 합치기를 생각해요. 왼쪽 덩어리와 오른쪽 덩어리가 만났을 거예요. 그 경계를 모두 시험해요.",
    steps: [
      "`dp[i][j]`를 i번부터 j번까지 하나로 합치는 최소 비용으로 정해요. 한 개면 0이에요.",
      "마지막 경계 `k`마다 `왼쪽 비용 + 오른쪽 비용`을 구해 가장 작은 것을 골라요.",
      "여기에 i부터 j까지의 전체 크기를 더해요. 누적 합으로 바로 구해요.",
      "짧은 구간부터 긴 구간 순서로 채우고 `dp[0][n - 1]`을 return 해요.",
    ],
    mistakes: [
      "이웃한 파일만 합칠 수 있어서, 작은 것 두 개를 아무 데서나 고르면 틀려요.",
    ],
    answer: `def solution(sizes):
    n = len(sizes)
    pre = [0]
    for x in sizes:
        pre.append(pre[-1] + x)
    dp = [[0] * n for _ in range(n)]  # dp[i][j] = i~j를 하나로 합치는 최소 비용
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            dp[i][j] = min(dp[i][k] + dp[k + 1][j] for k in range(i, j)) + pre[j + 1] - pre[i]
    return dp[0][n - 1]
`,
  },
  {
    id: "q14",
    input: "-r -c; g:maps{r,c}",
    returns: "int",
    params: [
      { name: "maps", desc: "지도의 한 줄이 문자열 하나예요. 가로와 세로는 각각 500 이하이고, 출발이나 도착 칸이 막혀 있을 수도 있어요." },
    ],
    story: [
      "골목길 곳곳이 공사 중이에요. 집에 가는 길은 몇 가지나 남았을까요?",
      "왼쪽 위에서 오른쪽 아래까지 오른쪽이나 아래로만 가요. \"#\"은 지나갈 수 없어요. 경로의 수를 1,000,000,007로 나눈 나머지를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "가운데를 위로 돌거나 아래로 도는 두 가지예요.",
      "양쪽이 다 막혔어요.",
    ],
    easy: "칸마다 ‘위에서 온 방법 + 왼쪽에서 온 방법’을 적어요. 막힌 칸은 0이에요.",
    steps: [
      "한 줄짜리 `dp`를 써요. 새 줄을 볼 때 `dp[j]`에는 바로 위 칸의 값이 남아 있어요.",
      "막힌 칸이면 0으로 바꿔요.",
      "아니면 왼쪽 칸 `dp[j - 1]`을 더하고 나머지를 구해요.",
      "마지막 칸의 값을 return 해요.",
    ],
    mistakes: [
      "막힌 칸을 0으로 바꾸지 않으면 윗줄의 값이 그대로 남아요.",
    ],
    answer: `def solution(maps):
    r, c = len(maps), len(maps[0])
    MOD = 1_000_000_007
    dp = [0] * c
    dp[0] = 1 if maps[0][0] == '.' else 0
    for i in range(r):
        for j in range(c):
            if maps[i][j] == '#':
                dp[j] = 0
            elif j:
                dp[j] = (dp[j] + dp[j - 1]) % MOD
    return dp[c - 1]
`,
  },
  {
    id: "q15",
    input: "-n k; cs:coins[n]",
    returns: "int",
    params: [
      { name: "coins", desc: "서로 다른 동전 금액. 길이는 1 이상 20 이하예요." },
      { name: "k", desc: "만들 금액. 1 이상 50,000 이하예요." },
    ],
    story: [
      "이상한 나라의 동전은 1원, 5원, 12원이에요. 가장 적은 동전으로 거슬러 줘요.",
      "동전은 종류마다 얼마든지 있어요. 합이 정확히 `k`원이 되는 최소 동전 수를 return 하도록 solution 함수를 완성해 주세요. 만들 수 없으면 -1이에요.",
    ],
    examples: [
      "5원 세 개면 돼요. 12원부터 쓰면 1원이 세 개 더 필요해 네 개예요.",
      "짝수 동전으로 7원은 못 만들어요.",
    ],
    easy: "마지막에 낸 동전 하나를 떼어 보면, 나머지 금액의 답은 이미 알고 있어요.",
    steps: [
      "`dp[v]`를 v원을 만드는 최소 동전 수로 정해요. 0원은 0개, 나머지는 아주 큰 수로 시작해요.",
      "1원부터 `k`원까지, 마지막 동전 `c`마다 `dp[v - c] + 1`을 구해 가장 작은 값을 적어요.",
      "`dp[k]`가 아주 큰 수 그대로면 -1이에요.",
    ],
    mistakes: [
      "큰 동전부터 쓰는 방법은 이 문제에서 틀려요.",
    ],
    answer: `def solution(coins, k):
    INF = float('inf')
    dp = [0] + [INF] * k
    for v in range(1, k + 1):
        best = INF
        for c in coins:
            if c <= v and dp[v - c] + 1 < best:
                best = dp[v - c] + 1
        dp[v] = best
    return dp[k] if dp[k] < INF else -1
`,
  },
  {
    id: "q16",
    input: "-n; tasks{n}(*)",
    returns: "int",
    params: [
      { name: "tasks", desc: "1번부터 차례로 적은 작업. 길이는 1 이상 10,000 이하이고, 서로를 기다리는 일은 없어요." },
    ],
    story: [
      "요리할 때 물이 끓는 동안 채소를 썰 수 있죠? 동시에 할 수 있는 일은 함께 해요.",
      "`tasks`의 i번째는 i번 작업의 `[걸리는 시간, 먼저 할 작업 수, 먼저 할 작업 번호…]`예요. 먼저 할 작업이 모두 끝나면 바로 시작할 수 있고, 여러 작업을 동시에 할 수 있어요. 모든 작업이 끝나는 가장 빠른 시각을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1번이 5에 끝나고, 3번이 11에 끝난 뒤, 4번이 13에 끝나요.",
      "따로 할 수 있어 더 긴 7이에요.",
    ],
    easy: "먼저 할 일이 여러 개면 그중 가장 늦게 끝나는 것을 기다려야 해요.",
    steps: [
      "작업마다 남은 먼저 할 일의 수 `indeg`와, 끝난 뒤 이어질 작업 목록 `nxt`를 만들어요.",
      "먼저 할 일이 없는 작업부터 큐에 넣어요.",
      "꺼낸 작업이 끝나는 시각은 `시작 시각 + 걸리는 시간`이에요. 이어질 작업의 시작 시각을 더 늦은 쪽으로 고쳐요.",
      "먼저 할 일이 0개가 된 작업을 큐에 넣어요. 끝나는 시각의 최댓값이 답이에요.",
    ],
    mistakes: [
      "시간을 모두 더하면 안 돼요. 동시에 할 수 있어요.",
    ],
    answer: `from collections import deque

def solution(tasks):
    n = len(tasks)
    t = [0] * (n + 1)
    nxt = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    for v in range(1, n + 1):
        row = tasks[v - 1]
        t[v] = row[0]
        for u in row[2:]:
            nxt[u].append(v)
            indeg[v] += 1
    start = [0] * (n + 1)  # 시작 가능 시각 = 선행 작업 끝 시각의 최댓값
    q = deque(v for v in range(1, n + 1) if indeg[v] == 0)
    ans = 0
    while q:
        u = q.popleft()
        end = start[u] + t[u]
        ans = max(ans, end)
        for v in nxt[u]:
            start[v] = max(start[v], end)
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return ans
`,
  },
  {
    id: "q17",
    input: "n -m; roads{m}(iii); u v",
    returns: "int",
    params: [
      { name: "n", desc: "장소 수. 2 이상 20,000 이하예요." },
      { name: "roads", desc: "길 [a, b, w]의 리스트. 길이는 1 이상 50,000 이하예요." },
      { name: "u", desc: "꼭 들를 첫 번째 장소예요." },
      { name: "v", desc: "꼭 들를 두 번째 장소예요." },
    ],
    story: [
      "집에 가는 길에 빵집과 약국을 꼭 들러야 해요. 어디부터 가는 게 빠를까요?",
      "`roads`의 `[a, b, w]`는 길이 `w`인 양방향 길이에요. 1번에서 `n`번까지 가면서 `u`와 `v`를 모두 들러야 해요. 순서는 상관없고 같은 길을 여러 번 지나도 돼요. 가장 짧은 거리를 return 하도록 solution 함수를 완성해 주세요. 불가능하면 -1이에요.",
    ],
    examples: [
      "1 → 2 → 3 → 4로 3 + 3 + 1 = 7이에요.",
      "3번으로 갈 수 없어요.",
    ],
    easy: "순서는 u 먼저, v 먼저 두 가지뿐이에요. 길을 세 토막으로 잘라 각각 가장 짧게 가면 돼요.",
    steps: [
      "한 곳에서 모든 곳까지의 최단 거리를 구하는 다익스트라 함수를 만들어요.",
      "1번, u, v에서 한 번씩, 모두 세 번 불러요.",
      "1 → u → v → n과 1 → v → u → n의 거리를 각각 더해요.",
      "작은 쪽을 return 해요. 갈 수 없으면 -1이에요.",
    ],
    mistakes: [],
    answer: `import heapq

def solution(n, roads, u, v):
    adj = [[] for _ in range(n + 1)]
    for a, b, w in roads:
        adj[a].append((b, w))
        adj[b].append((a, w))
    INF = float('inf')

    def dijkstra(s):
        dist = [INF] * (n + 1)
        dist[s] = 0
        h = [(0, s)]
        while h:
            d, x = heapq.heappop(h)
            if d > dist[x]:
                continue
            for y, w in adj[x]:
                if d + w < dist[y]:
                    dist[y] = d + w
                    heapq.heappush(h, (d + w, y))
        return dist

    d1, du, dv = dijkstra(1), dijkstra(u), dijkstra(v)
    ans = min(d1[u] + du[v] + dv[n], d1[v] + dv[u] + du[n])
    return ans if ans < INF else -1
`,
  },
  {
    id: "q18",
    input: "n; edges{n-1}(iii)",
    returns: "int",
    params: [
      { name: "n", desc: "지점 수. 1 이상 100,000 이하예요." },
      { name: "edges", desc: "길 [a, b, w]의 리스트. 길이는 n - 1이에요." },
    ],
    story: [
      "나무 모양 산책로에서 가장 긴 코스를 찾아 마라톤을 열어요.",
      "`edges`의 `[a, b, w]`는 a와 b가 길이 `w`로 이어졌다는 뜻이고, 전체는 트리 모양이에요. 두 지점 사이의 거리 중 가장 긴 것(트리의 지름)을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "3 → 2 → 4 → 5로 4 + 2 + 6 = 12예요.",
      "지점이 하나라 0이에요.",
    ],
    easy: "아무 데서나 가장 먼 끝으로 가요. 그 끝에서 다시 가장 먼 끝까지 가면 그게 가장 긴 길이에요.",
    steps: [
      "한 지점에서 모든 지점까지의 거리를 구하고, 가장 먼 지점과 거리를 돌려주는 함수를 만들어요.",
      "1번에서 가장 먼 지점 `a`를 찾아요. `a`는 반드시 가장 긴 길의 한쪽 끝이에요.",
      "`a`에서 가장 먼 거리를 다시 구해요. 그것이 답이에요.",
    ],
    mistakes: [
      "재귀로 거리를 구하면 한 줄로 긴 나무에서 깊이 제한에 걸려요. 스택을 써요.",
    ],
    answer: `def solution(n, edges):
    adj = [[] for _ in range(n + 1)]
    for a, b, w in edges:
        adj[a].append((b, w))
        adj[b].append((a, w))

    def farthest(s):
        dist = [-1] * (n + 1)
        dist[s] = 0
        stack = [s]
        while stack:  # 재귀 대신 스택 (깊이 100,000)
            x = stack.pop()
            for y, w in adj[x]:
                if dist[y] < 0:
                    dist[y] = dist[x] + w
                    stack.append(y)
        far = max(range(1, n + 1), key=lambda v: dist[v])
        return far, dist[far]

    a, _ = farthest(1)
    _, ans = farthest(a)
    return ans
`,
  },
];
