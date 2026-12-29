import type { FnSpec } from "../types";

export const DRILL: FnSpec[] = [
  {
    id: "d1-1",
    input: "x; -n; items{n}(ii)",
    returns: "bool",
    params: [
      { name: "x", desc: "영수증에 적힌 총금액. 1 이상 10억 이하예요." },
      { name: "items", desc: "물건 [가격, 개수]의 리스트. 길이는 1 이상 100 이하예요." },
    ],
    story: [
      "마트에서 장을 보고 영수증을 받았어요. 적힌 총금액이 맞는지 직접 더해 봐요.",
      "영수증의 총금액 `x`와 물건마다 `[가격, 개수]`가 담긴 `items`가 있어요. 계산한 값이 `x`와 같으면 True, 다르면 False를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "100,000 + 60,000 + 60,000 + 40,000 = 260,000이라 맞아요.",
      "계산하면 260,000인데 영수증에는 250,000이라고 적혀 있어요.",
    ],
    easy: "계산기로 물건마다 가격 × 개수를 더하고, 마지막에 영수증과 비교하는 거예요.",
    steps: [
      "합계 `total`을 0으로 시작해요.",
      "`for a, b in items:`로 가격과 개수를 함께 꺼내 `a * b`를 더해요.",
      "`return total == x`면 같을 때 True, 다를 때 False가 나와요.",
    ],
    mistakes: [
      "\"True\"처럼 따옴표를 붙이면 글자가 돼요. 비교한 결과를 그대로 return 해요.",
    ],
    answer: `def solution(x, items):
    total = 0
    for a, b in items:
        total += a * b
    return total == x
`,
  },
  {
    id: "d1-2",
    input: "h m; t",
    returns: "int[]",
    params: [
      { name: "h", desc: "지금 시. 0 이상 23 이하예요." },
      { name: "m", desc: "지금 분. 0 이상 59 이하예요." },
      { name: "t", desc: "지날 시간(분). 0 이상 100,000 이하예요." },
    ],
    story: [
      "라면은 4분, 낮잠은 30분. 지금부터 `t`분 뒤에 울릴 알람을 맞춰요.",
      "지금이 `h`시 `m`분일 때 `t`분 뒤의 시각을 `[시, 분]`으로 return 하도록 solution 함수를 완성해 주세요. 24시가 되면 0시부터 다시 세요.",
    ],
    examples: [
      "14시 30분에서 20분 뒤는 14시 50분이에요.",
      "23시 48분에서 25분 뒤는 자정을 넘겨 0시 13분이에요.",
    ],
    easy: "시와 분을 따로 계산하면 헷갈려요. 모두 분으로 바꿔 더하고 마지막에 다시 나눠요.",
    steps: [
      "`h * 60 + m`은 자정부터 지금까지의 분이에요. 여기에 `t`를 더해요.",
      "하루는 1,440분이에요. `% (24 * 60)`을 하면 며칠이 지나도 하루 안의 시각이 돼요.",
      "60으로 나눈 몫이 시, 나머지가 분이에요.",
    ],
    mistakes: [],
    answer: `def solution(h, m, t):
    x = (h * 60 + m + t) % (24 * 60)
    return [x // 60, x % 60]
`,
  },
  {
    id: "d1-3",
    input: "-n; numbers[n]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "다트 대회 기록에서 최고 점수가 몇 점인지, 언제 처음 나왔는지, 몇 번 나왔는지 알고 싶어요.",
      "`[가장 큰 값, 처음 나온 순서, 나온 횟수]`를 return 하도록 solution 함수를 완성해 주세요. 순서는 1부터 세요.",
    ],
    examples: [
      "57이 가장 크고, 다섯 번째에 처음 나와 모두 두 번 나와요.",
      "-5가 가장 크고, 첫 번째에 처음 나와 두 번 나와요.",
    ],
    easy: "리스트가 이미 할 줄 아는 일 세 가지, 최댓값 찾기·위치 찾기·개수 세기를 시키면 돼요.",
    steps: [
      "`max(numbers)`로 가장 큰 값을 구해요.",
      "`numbers.index(mx)`는 처음 나온 위치예요. 0부터 세니까 1을 더해요.",
      "`numbers.count(mx)`는 나온 횟수예요. 세 값을 리스트로 return 해요.",
    ],
    mistakes: [
      "`index`는 0부터 세요. 1을 더하는 걸 잊지 마세요.",
    ],
    answer: `def solution(numbers):
    mx = max(numbers)
    return [mx, numbers.index(mx) + 1, numbers.count(mx)]
`,
  },
  {
    id: "d2-1",
    input: "s/s",
    returns: "bool",
    params: [
      { name: "s", desc: "영어 소문자 문자열. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "글자 블록을 이리저리 옮겨 앞으로 읽어도 뒤로 읽어도 같은 말(회문)을 만들고 싶어요.",
      "문자열 `s`의 글자 순서를 마음대로 바꿔 회문을 만들 수 있으면 True, 없으면 False를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "abcba처럼 만들 수 있어요.",
      "a, b, c가 하나씩이라 양쪽에 짝지을 수 없어요.",
    ],
    easy: "회문은 거울이에요. 왼쪽에 놓은 글자는 오른쪽에도 있어야 하니 두 개씩 짝이 필요해요. 가운데 한 자리만 짝이 없어도 돼요.",
    steps: [
      "`Counter(s)`로 글자마다 개수를 세요.",
      "개수가 홀수인 글자는 짝이 하나 모자란 글자예요. 몇 종류인지 세요.",
      "짝 없는 글자는 가운데에 하나만 놓을 수 있어요. 1종류 이하면 True예요.",
    ],
    mistakes: [
      "실제로 순서를 모두 바꿔 보면 경우가 너무 많아 끝나지 않아요.",
    ],
    answer: `from collections import Counter

def solution(s):
    odd = sum(1 for c in Counter(s).values() if c % 2)
    return odd <= 1
`,
  },
  {
    id: "d2-2",
    input: "s/s",
    returns: "str",
    params: [
      { name: "s", desc: "영어 소문자 문자열. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "\"zzzzzz…\"처럼 긴 글자를 짧게 줄여 저장 공간을 아끼려고 해요.",
      "같은 글자가 이어지는 부분을 `글자 + 개수`로 바꾼 문자열을 return 하도록 solution 함수를 완성해 주세요. 개수가 1이면 숫자를 쓰지 않아요.",
    ],
    examples: [
      "a 3개, b 1개, c 2개라서 a3bc2예요.",
      "z가 12개, a가 1개예요.",
    ],
    easy: "줄에 선 사람들을 같은 옷끼리 묶어 ‘빨강 3명, 파랑 1명’이라고 부르는 거예요.",
    steps: [
      "묶음이 시작되는 자리를 `i`로 둬요.",
      "`j`를 오른쪽으로 옮기며 같은 글자가 끝나는 곳을 찾아요. 개수는 `j - i`예요.",
      "글자를 담고, 개수가 2 이상이면 숫자도 붙여요.",
      "다음 묶음은 `j`에서 시작해요. 다 모으면 `\"\".join`으로 이어요.",
    ],
    mistakes: [
      "`s[j]`를 보기 전에 `j < len(s)`부터 확인해야 마지막 묶음에서 에러가 안 나요.",
    ],
    answer: `def solution(s):
    out = []
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out.append(s[i] + (str(j - i) if j - i > 1 else ""))
        i = j
    return "".join(out)
`,
  },
  {
    id: "d2-3",
    input: "n",
    returns: "int[][]",
    params: [
      { name: "n", desc: "표 한 변의 길이. 1 이상 30 이하예요." },
    ],
    story: [
      "달팽이 껍데기처럼 빙글빙글 도는 숫자판을 만들어요.",
      "`n` × `n` 표의 왼쪽 위에서 시작해 오른쪽, 아래, 왼쪽, 위로 돌며 1부터 차례로 채운 표를 return 하도록 solution 함수를 완성해 주세요. 벽이나 채운 칸을 만나면 시계 방향으로 꺾어요.",
    ],
    examples: [
      "바깥을 한 바퀴 돌며 1~8을 쓰고 가운데에 9를 써요.",
      "바깥 한 바퀴가 1~12, 안쪽이 13~16이에요.",
    ],
    easy: "로봇 청소기처럼 앞으로 가다가 막히면 오른쪽으로 돌아요. 이 규칙 하나면 끝까지 가요.",
    steps: [
      "0으로 채운 표를 만들어요. 0은 아직 빈칸이라는 뜻이에요.",
      "방향을 오른쪽, 아래, 왼쪽, 위 순서로 적어 두고 번호 `d`로 골라요.",
      "수를 적고 다음 칸을 미리 계산해요. 밖이거나 0이 아니면 `d = (d + 1) % 4`로 꺾어 다시 계산해요.",
      "1부터 n × n까지 되풀이한 뒤 표를 return 해요.",
    ],
    mistakes: [],
    answer: `def solution(n):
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
    return g
`,
  },
  {
    id: "d2-4",
    input: "s$",
    returns: "str",
    params: [
      { name: "s", desc: "영어 소문자, 숫자, 공백, 태그로 된 문자열. 길이는 1 이상 100,000 이하예요. 공백이 연달아 나오지 않고 처음과 끝은 공백이 아니에요." },
    ],
    story: [
      "장난꾸러기 해커가 웹 페이지의 단어를 모두 거꾸로 바꿔 놓으려고 해요. 단, 태그는 건드리면 안 돼요.",
      "문자열 `s`의 단어를 하나씩 뒤집어 return 하도록 solution 함수를 완성해 주세요. 단어는 공백이나 태그로 나뉘어요. `<`부터 `>`까지는 태그이고, 안의 글자와 공백을 그대로 둬요.",
    ],
    examples: [
      "태그는 두고 가운데 tag만 gat이 돼요.",
      "태그 `<ab cd>` 안에는 공백이 있어도 그대로 둬요.",
    ],
    easy: "단어의 글자를 바구니에 모으다가, 단어가 끝나면 거꾸로 쏟아 내는 거예요.",
    steps: [
      "지금 태그 안인지 `in_tag`에 기억해요. 태그 안이면 글자를 그대로 답에 담아요.",
      "태그 밖의 글자는 바구니 `word`에 모아요.",
      "`<`나 공백을 만나면 단어가 끝난 거예요. 바구니를 뒤집어 담고 비워요.",
      "문자열이 끝나도 바구니에 마지막 단어가 남아 있어요. 한 번 더 쏟아요.",
    ],
    mistakes: [
      "마지막 단어 뒤에는 공백이 없어서 빼먹기 쉬워요.",
    ],
    answer: `def solution(s):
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
    return "".join(out)
`,
  },
  {
    id: "d2-5",
    input: "-n; logs{n}(ss)",
    returns: "any[][]",
    params: [
      { name: "logs", desc: "접속 기록 [사용자, 페이지]의 리스트. 길이는 1 이상 50,000 이하예요." },
    ],
    story: [
      "웹 사이트 운영자가 사용자마다 서로 다른 페이지를 몇 개나 봤는지 궁금해해요.",
      "`logs`의 `[사용자, 페이지]`를 보고, 사용자마다 `[이름, 서로 다른 페이지 수]`를 담아 return 하도록 solution 함수를 완성해 주세요. 페이지 수가 많은 순서로, 같으면 이름의 사전 순서예요.",
    ],
    examples: [
      "kim은 /home과 /algo로 2개예요. /home을 두 번 봐도 한 번만 세요. lee도 2개라 이름 순서예요.",
      "모두 1개씩이라 이름 순서예요.",
    ],
    easy: "사람마다 스탬프 판을 하나씩 줘요. 같은 스탬프는 두 번 찍어도 하나예요.",
    steps: [
      "사용자를 열쇠로, 본 페이지의 집합(set)을 값으로 하는 딕셔너리를 만들어요.",
      "`setdefault(u, set())`은 처음 온 사용자면 빈 집합을 만들어 줘요. 여기에 페이지를 `add` 해요.",
      "`(-페이지 수, 이름)`을 기준으로 정렬해요.",
      "이름과 집합의 크기를 담아 return 해요.",
    ],
    mistakes: [
      "set 대신 리스트에 담으면 같은 페이지를 여러 번 세게 돼요.",
    ],
    answer: `def solution(logs):
    seen = {}
    for u, p in logs:
        seen.setdefault(u, set()).add(p)
    rows = sorted(seen.items(), key=lambda kv: (-len(kv[1]), kv[0]))
    return [[u, len(ps)] for u, ps in rows]
`,
  },
  {
    id: "d2-6",
    input: "-n -m k; board{n}(*)",
    returns: "int[][]",
    params: [
      { name: "board", desc: "숫자판. 행과 열은 각각 1 이상 100 이하예요." },
      { name: "k", desc: "돌리는 횟수. -10억 이상 10억 이하예요." },
    ],
    story: [
      "사진 앱의 ‘회전’ 버튼을 만들어요.",
      "숫자판 `board`를 90도씩 `k`번 돌린 모습을 return 하도록 solution 함수를 완성해 주세요. `k`가 양수면 시계 방향, 음수면 반시계 방향이에요.",
    ],
    examples: [
      "시계 방향으로 한 번 돌리면 첫 열 1, 4가 아래에서부터 4, 1로 첫 행이 돼요.",
      "반시계 방향으로 한 번 돌리면 마지막 열 3, 6이 첫 행이 돼요.",
    ],
    easy: "네 번 돌리면 제자리예요. 그래서 10억 번이어도 실제로는 많아야 3번만 돌리면 돼요.",
    steps: [
      "`k % 4`로 꼭 필요한 횟수만 남겨요. 파이썬은 -1 % 4가 3이라, 반시계 1번이 시계 3번으로 저절로 바뀌어요.",
      "한 번 돌리기는 `zip(*board[::-1])`이에요. 줄을 위아래로 뒤집고, 열끼리 묶어 새 줄을 만들어요.",
      "필요한 만큼 되풀이하고 return 해요.",
    ],
    mistakes: [
      "k번을 그대로 돌리면 10억 번이라 시간이 모자라요.",
    ],
    answer: `def solution(board, k):
    for _ in range(k % 4):
        board = [list(row) for row in zip(*board[::-1])]
    return board
`,
  },
  {
    id: "d2-7",
    input: "-h -w -k -m; maps{h,w}; robots{k}(iis); commands{m}",
    returns: "any[][]",
    params: [
      { name: "maps", desc: "창고 지도. 한 줄이 문자열 하나이고 가로와 세로는 50 이하예요." },
      { name: "robots", desc: "로봇의 [행, 열, 방향]. 로봇은 20대 이하, 방향은 \"N\"(위), \"E\"(오른쪽), \"S\"(아래), \"W\"(왼쪽)예요." },
      { name: "commands", desc: "명령 문자열의 리스트. 길이는 1,000 이하, n은 10 이하예요." },
    ],
    story: [
      "물류 창고에서 로봇들이 상자를 모아요. 명령대로 움직인 로봇들이 어디에 있을까요?",
      "지도 `maps`에서 \".\"은 빈칸, \"#\"은 벽, \"o\"는 상자예요. 명령을 차례로 처리한 뒤, 1번 로봇부터 `[행, 열, 방향, 집은 상자 수]`를 담아 return 하도록 solution 함수를 완성해 주세요. 행과 열은 1부터예요.",
      "\"i L\"과 \"i R\"은 i번 로봇이 왼쪽/오른쪽으로 90도 돌기예요. \"i F n\"은 앞으로 최대 n칸 가기이고, 창고 밖·벽·상자·다른 로봇 앞에서 멈춰요. \"i P\"는 바로 앞이 상자면 집기예요. 집은 자리는 빈칸이 돼요.",
    ],
    examples: [
      "1번은 상자 앞 (1, 2)에서 멈춰 상자를 집고, (1, 5)까지 간 뒤 아래로 돌아 (2, 5)에 서요. 2번은 위로 끝까지 가서 (1, 1)이에요.",
      "위쪽은 창고 밖이라 집을 게 없어요. 오른쪽으로 돌아 상자를 집어요.",
    ],
    easy: "어려운 알고리즘은 없어요. 규칙을 한 줄씩 코드로 옮기는 꼼꼼함 놀이예요.",
    steps: [
      "방향을 \"NESW\" 순서의 번호로 바꿔요. 오른쪽 돌기는 +1, 왼쪽 돌기는 -1이고 4로 나눈 나머지를 써요.",
      "로봇이 있는 칸을 집합 `taken`에 담아 두면, 앞 칸에 로봇이 있는지 바로 알아요.",
      "F는 한 칸씩 가요. 다음 칸이 밖이거나 빈칸이 아니거나 로봇이 있으면 멈춰요.",
      "P는 앞 칸이 \"o\"일 때만 \".\"으로 바꾸고 상자 수를 1 늘려요.",
    ],
    mistakes: [
      "n칸을 한 번에 옮기면 중간의 벽을 뚫고 지나가요. 꼭 한 칸씩 확인해요.",
      "로봇이 움직이면 `taken`도 함께 고쳐야 해요.",
    ],
    answer: `def solution(maps, robots, commands):
    g = [list(row) for row in maps]
    h, w = len(g), len(g[0])
    DIRS = "NESW"
    DR, DC = [-1, 0, 1, 0], [0, 1, 0, -1]
    bots = [[r - 1, c - 1, DIRS.index(d), 0] for r, c, d in robots]
    taken = {(bot[0], bot[1]) for bot in bots}

    def inside(r, c):
        return 0 <= r < h and 0 <= c < w

    for command in commands:
        cmd = command.split()
        bot = bots[int(cmd[0]) - 1]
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

    return [[r + 1, c + 1, DIRS[d], box] for r, c, d, box in bots]
`,
  },
  {
    id: "d3-1",
    input: "-n -q; a:numbers[n]; queries{q}(ii)",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 수는 1 이상 100 이하예요." },
      { name: "queries", desc: "질문 [l, r]의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "짝수 번호 복권이 어느 구간에 몇 장 있는지 손님들이 자꾸 물어봐요.",
      "`queries`의 `[l, r]`마다 `l`번째부터 `r`번째 수 중 짝수가 몇 개인지 담아 return 하도록 solution 함수를 완성해 주세요. 번째는 1부터 세요.",
    ],
    examples: [
      "1~3번째에는 2, 4로 2개, 2~5번째에는 2, 4, 8로 3개, 4번째는 7이라 0개예요.",
      "6 하나가 짝수예요.",
    ],
    easy: "‘여기까지 짝수가 몇 개였는지’를 자리마다 미리 적어 두면, 두 값을 빼기만 하면 돼요.",
    steps: [
      "`pre[i]`를 앞의 i개 중 짝수 개수로 정해요. `pre[0]`은 0이에요.",
      "짝수면 1, 아니면 0을 더해 차례로 채워요. 파이썬에서 True는 1로 더해져요.",
      "질문의 답은 `pre[r] - pre[l - 1]`이에요.",
    ],
    mistakes: [
      "`pre[r] - pre[l]`로 하면 l번째 수가 빠져요.",
    ],
    answer: `def solution(numbers, queries):
    n = len(numbers)
    pre = [0] * (n + 1)
    for i, x in enumerate(numbers):
        pre[i + 1] = pre[i] + (x % 2 == 0)
    out = []
    for l, r in queries:
        out.append(pre[r] - pre[l - 1])
    return out
`,
  },
  {
    id: "d3-2",
    input: "-n; a:numbers[n]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "점수가 -10억부터 10억까지 제멋대로예요. 큰 수를 작은 순위로 바꾸면 다루기 쉬워요. 이런 기술을 좌표 압축이라고 해요.",
      "각 수를 ‘자기보다 작은 서로 다른 수의 개수’로 바꿔 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "-10은 0, -9는 1, 2는 2, 4는 3이 돼요.",
      "모두 같아서 자기보다 작은 수가 없어요.",
    ],
    easy: "서로 다른 수를 작은 것부터 줄 세우고 0번부터 번호표를 주는 거예요.",
    steps: [
      "`set`으로 중복을 없애고 `sorted`로 줄을 세워요.",
      "`enumerate`로 0, 1, 2…를 붙여 {수: 번호} 딕셔너리를 만들어요.",
      "원래 순서대로 번호를 찾아 담아요.",
    ],
    mistakes: [
      "정렬한 리스트에서 `index`로 매번 찾으면 10만 번을 되풀이해서 느려요.",
    ],
    answer: `def solution(numbers):
    rank = {v: i for i, v in enumerate(sorted(set(numbers)))}
    return [rank[x] for x in numbers]
`,
  },
  {
    id: "d3-3",
    input: "n -m; rides{m}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "정류장 수. 1 이상 100,000 이하예요." },
      { name: "rides", desc: "승객마다 [l, r]. 길이는 1 이상 100,000 이하이고 l ≤ r이에요." },
    ],
    story: [
      "버스 회사가 가장 붐비는 정류장에 안내원을 두려고 해요.",
      "정류장은 1번부터 `n`번까지 있고, 승객마다 타 있는 정류장이 `[l, r]`(양 끝 포함)로 주어져요. 가장 많은 승객이 타 있는 정류장의 `[승객 수, 정류장 번호]`를 return 하도록 solution 함수를 완성해 주세요. 여러 곳이면 번호가 가장 작은 곳이에요.",
    ],
    examples: [
      "3번 정류장에는 세 사람 모두 타 있어요.",
      "2번 정류장에만 한 명이 있어요.",
    ],
    easy: "정류장마다 ‘몇 명 탔고 몇 명 내렸는지’만 적어요. 앞에서부터 더해 가면 지금 버스 안의 사람 수가 나와요.",
    steps: [
      "승객이 타는 곳 `d[l]`에 +1, 내린 다음 곳 `d[r + 1]`에 -1을 적어요.",
      "1번부터 `d[i]`를 `cur`에 더하면 `cur`가 그 정류장의 승객 수예요.",
      "`cur`가 지금까지의 최댓값보다 클 때만 답을 바꿔요. 그러면 같을 때 앞 정류장이 남아요.",
    ],
    mistakes: [
      "r번 정류장까지 타 있으니 -1은 `r`이 아니라 `r + 1`에 적어요.",
    ],
    answer: `def solution(n, rides):
    d = [0] * (n + 2)
    for l, r in rides:
        d[l] += 1
        d[r + 1] -= 1
    best, at, cur = -1, 0, 0
    for i in range(1, n + 1):
        cur += d[i]
        if cur > best:
            best, at = cur, i
    return [best, at]
`,
  },
  {
    id: "d3-4",
    input: "-n k; pts:points{n}(ii)",
    returns: "int[]",
    params: [
      { name: "points", desc: "점 [x, y]의 리스트. 길이는 1 이상 100,000 이하이고 같은 점이 여러 번 나올 수 있어요." },
      { name: "k", desc: "찾을 순서. 1 이상 points의 길이 이하예요." },
    ],
    story: [
      "배달 앱에서 가게를 내 위치(0, 0)와 가까운 순서로 보여 줘요. `k`번째로 가까운 가게는 어디일까요?",
      "거리의 제곱 x² + y²이 작은 순서로, 같으면 x가 작은 순서, 그래도 같으면 y가 작은 순서로 세울 때 `k`번째 점 `[x, y]`를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "(-1, 0)과 (0, 1)은 거리가 같아요. x가 작은 (-1, 0)이 첫째, (0, 1)이 둘째예요.",
      "(0, 0), (1, 1), (1, 1) 순서예요.",
    ],
    easy: "줄 세우는 기준이 세 개일 뿐이에요. 중요한 것부터 차례로 묶어 주면 정렬이 알아서 해요.",
    steps: [
      "점마다 기준 `(x² + y², x, y)`를 만들어요.",
      "`sort(key=...)`에 넘기면 앞의 것부터 비교하고, 같을 때만 다음 것을 봐요.",
      "번호는 0부터니까 `k`번째는 `points[k - 1]`이에요.",
    ],
    mistakes: [],
    answer: `def solution(points, k):
    points.sort(key=lambda p: (p[0] * p[0] + p[1] * p[1], p[0], p[1]))
    return points[k - 1]
`,
  },
  {
    id: "d3-5",
    input: "-n -m k; land{n,m}(*)",
    returns: "int",
    params: [
      { name: "land", desc: "칸마다의 이익. 가로와 세로는 각각 300 이하, 이익은 -100 이상 100 이하예요." },
      { name: "k", desc: "고를 땅 한 변의 길이. 1 이상, 가로와 세로 중 짧은 쪽 이하예요." },
    ],
    story: [
      "땅을 사서 농사를 지으려고 해요. 칸마다 이익이 적혀 있는데 손해(음수)인 칸도 있어요.",
      "`k` × `k` 정사각형 땅을 하나 골랐을 때 얻는 이익 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "오른쪽 아래 2 × 2 땅이 5 - 6 + 8 + 9 = 16이에요.",
      "모두 손해라서 가장 덜 손해인 -1을 골라요.",
    ],
    easy: "큰 네모에서 필요 없는 부분을 가위로 잘라 내는 거예요. 두 번 잘린 모서리는 한 번 돌려줘요.",
    steps: [
      "`s[i][j]`를 왼쪽 위부터 i행 j열까지 네모의 합으로 정하고 미리 채워요.",
      "오른쪽 아래가 (i, j)인 k × k 땅의 합은 `s[i][j]`에서 위쪽과 왼쪽을 빼고, 두 번 빠진 모서리를 더해요.",
      "모든 자리를 보며 가장 큰 값을 골라요. 첫 값은 무조건 받아들여요.",
    ],
    mistakes: [
      "최댓값을 0으로 시작하면 모두 손해인 땅에서 틀려요.",
    ],
    answer: `def solution(land, k):
    n, m = len(land), len(land[0])
    s = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        row = land[i - 1]
        si, sp = s[i], s[i - 1]
        for j in range(1, m + 1):
            si[j] = row[j - 1] + si[j - 1] + sp[j] - sp[j - 1]
    best = None
    for i in range(k, n + 1):
        for j in range(k, m + 1):
            v = s[i][j] - s[i - k][j] - s[i][j - k] + s[i - k][j - k]
            if best is None or v > best:
                best = v
    return best
`,
  },
  {
    id: "d3-6",
    input: "-n; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "자연수 리스트. 길이는 2 이상 100,000 이하, 수는 10억 이하예요." },
    ],
    story: [
      "톱니바퀴 여러 개 중 하나를 빼면 나머지가 더 잘 맞물린대요. 얼마나 잘 맞물릴 수 있을까요?",
      "`numbers`에서 수 하나를 뺐을 때 남은 수들의 최대공약수가 가장 커지게 하려고 해요. 그 최대공약수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "7을 빼면 12, 18, 24의 최대공약수가 6이에요.",
      "5를 빼면 9만 남아서 9예요.",
    ],
    easy: "i번째를 뺀 나머지는 ‘왼쪽 무리’와 ‘오른쪽 무리’예요. 두 무리의 답을 미리 구해 두고 합치기만 해요.",
    steps: [
      "`gcd(a, b)`는 두 수의 최대공약수예요. 여러 수는 차례로 이어서 구하면 돼요.",
      "`left[i]`는 앞의 i개, `right[i]`는 i번부터 끝까지의 최대공약수예요. 양쪽에서 한 번씩 채워요.",
      "i번째를 뺀 답은 `gcd(left[i], right[i + 1])`이에요.",
      "모든 i 중 가장 큰 값을 return 해요. `gcd(0, x)`는 x라서 끝자리도 저절로 맞아요.",
    ],
    mistakes: [
      "하나 뺄 때마다 처음부터 다시 구하면 10만 × 10만 번이라 느려요.",
    ],
    answer: `from math import gcd

def solution(numbers):
    n = len(numbers)
    # left[i]: a[0..i-1]의 최대공약수, right[i]: a[i..]의 최대공약수
    left = [0] * (n + 1)
    right = [0] * (n + 1)
    for i in range(n):
        left[i + 1] = gcd(left[i], numbers[i])
    for i in range(n - 1, -1, -1):
        right[i] = gcd(right[i + 1], numbers[i])
    return max(gcd(left[i], right[i + 1]) for i in range(n))
`,
  },
  {
    id: "d3-7",
    input: "-m; logs{m}(isss)",
    returns: "any[][]",
    params: [
      { name: "logs", desc: "제출 기록. 길이는 1 이상 2,000 이하, 시각은 0 이상 10,000 이하예요." },
    ],
    story: [
      "코딩 대회의 전광판을 만들어요. 제출 기록만 보고 순위를 매겨야 해요.",
      "`logs`에는 `[시각, 팀, 문제, 결과]`가 시간 순서로 있어요. \"AC\"는 정답, \"WA\"는 오답, \"CE\"는 없던 일이에요. 순위대로 `[순위, 팀, 푼 문제 수, 벌점]`을 담아 return 하도록 solution 함수를 완성해 주세요.",
      "문제를 처음 맞히면 푼 문제가 1개 늘고, 벌점이 `맞힌 시각 + 그 전에 틀린 횟수 × 20`만큼 늘어요. 이미 맞힌 문제의 제출은 무시하고, 끝까지 못 맞힌 문제는 벌점이 없어요.",
      "푼 문제가 많은 순서, 벌점이 적은 순서, 이름 순서로 세워요. 푼 문제와 벌점이 모두 같으면 같은 순위이고, 다음 순위는 앞에 있는 팀 수 + 1이에요. CE만 낸 팀도 0개, 벌점 0으로 나와요.",
    ],
    examples: [
      "bit는 A를 한 번 틀리고 15에 맞혀 35점, B를 40에 맞혀 모두 75점이에요. ace는 A만 12에 맞혔어요.",
      "ace와 dev는 똑같이 1위라서, cat은 2위가 아니라 3위예요.",
    ],
    easy: "팀마다 성적표 한 장, (팀, 문제)마다 틀린 횟수 쪽지 한 장을 두고 기록을 차례로 적는 거예요.",
    steps: [
      "처음 보는 팀은 성적표 `[0, 0]`을 만들어요. CE를 거르기 전에 해야 CE만 낸 팀도 남아요.",
      "CE이거나 이미 맞힌 문제면 넘어가요.",
      "WA면 틀린 횟수를 늘리고, AC면 푼 문제와 벌점을 더해요.",
      "`(-푼 문제, 벌점, 이름)`으로 정렬하고, 앞 팀과 성적이 다를 때만 순위를 `i + 1`로 바꿔요.",
    ],
    mistakes: [
      "틀릴 때마다 바로 벌점을 더하면, 끝까지 못 맞힌 문제에도 벌점이 붙어요.",
    ],
    answer: `from collections import defaultdict

def solution(logs):
    score = {}
    wrong = defaultdict(int)
    done = set()
    for t, team, prob, res in logs:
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
            score[team][1] += t + 20 * wrong[key]
    order = sorted(score, key=lambda x: (-score[x][0], score[x][1], x))
    rank = 0
    out = []
    for i, team in enumerate(order):
        if i == 0 or score[team] != score[order[i - 1]]:
            rank = i + 1
        out.append([rank, team, *score[team]])
    return out
`,
  },
  {
    id: "d4-1",
    input: "-n; cards[n]; -m; queries[m]",
    returns: "int[]",
    params: [
      { name: "cards", desc: "카드에 적힌 정수. 길이는 1 이상 200,000 이하예요." },
      { name: "queries", desc: "물어보는 정수. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "숫자 카드를 잔뜩 모았어요. 친구가 ‘10 카드 몇 장 있어?’라고 물으면 바로 대답해 줘요.",
      "`queries`의 수마다 그 수가 적힌 카드가 몇 장인지 담아 return 하도록 solution 함수를 완성해 주세요. 정렬과 이분 탐색으로 풀어 보세요.",
    ],
    examples: [
      "10은 3장, 9는 0장, -5는 0장, 2와 3은 1장씩, 4와 5는 0장, -10은 2장이에요.",
      "5는 1장, 6은 없어요.",
    ],
    easy: "카드를 순서대로 정리하면 같은 수끼리 붙어 있어요. 그 덩어리의 시작과 끝을 찾아 빼면 장수예요.",
    steps: [
      "카드를 정렬해요.",
      "`bisect_left`는 x가 시작하는 자리, `bisect_right`는 x가 끝난 다음 자리예요.",
      "두 자리의 차이가 x의 개수예요. 없으면 두 자리가 같아서 0이에요.",
    ],
    mistakes: [
      "`cards.count(x)`를 질문마다 쓰면 전부 다시 봐서 아주 느려요.",
    ],
    answer: `from bisect import bisect_left, bisect_right

def solution(cards, queries):
    cards = sorted(cards)
    answer = []
    for x in queries:
        answer.append(bisect_right(cards, x) - bisect_left(cards, x))
    return answer
`,
  },
  {
    id: "d4-2",
    input: "-n m; h:trees[n]",
    returns: "int",
    params: [
      { name: "trees", desc: "나무 높이. 길이는 1 이상 100,000 이하, 높이는 1 이상 10억 이하예요." },
      { name: "m", desc: "필요한 나무 길이. 나무 높이의 합 이하예요." },
    ],
    story: [
      "나무꾼이 톱날 높이를 정하면, 그보다 높은 나무의 윗부분만 한 번에 잘려요. 필요한 만큼만 자르고 숲을 아끼고 싶어요.",
      "잘린 길이의 합이 `m` 이상이 되는 톱날 높이 중 가장 큰 값을 return 하도록 solution 함수를 완성해 주세요. 톱날 이하인 나무는 잘리지 않아요.",
    ],
    examples: [
      "높이 15에서 자르면 5 + 0 + 0 + 2 = 7이에요.",
      "높이 36에서 자르면 6 + 4 + 10 = 20이에요.",
    ],
    easy: "톱날을 올리면 나무가 적게, 내리면 많이 나와요. ‘업 다운 게임’처럼 반씩 좁혀 가요.",
    steps: [
      "높이의 후보는 0부터 가장 큰 나무까지예요.",
      "가운데 높이로 잘라 보고 합을 구해요.",
      "충분하면 더 높여도 되니 `lo = mid`, 모자라면 `hi = mid - 1`이에요.",
      "`lo`와 `hi`가 만나는 곳이 답이에요.",
    ],
    mistakes: [
      "`lo = mid`를 쓸 때는 가운데를 `(lo + hi + 1) // 2`로 올려야 해요. 아니면 두 칸 남았을 때 영원히 돌아요.",
    ],
    answer: `def solution(trees, m):
    lo, hi = 0, max(trees)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if sum(x - mid for x in trees if x > mid) >= m:
            lo = mid
        else:
            hi = mid - 1
    return lo
`,
  },
  {
    id: "d4-3",
    input: "-n m; t:times{n}/i",
    returns: "int",
    params: [
      { name: "m", desc: "기다리는 사람 수. 1 이상 10억 이하예요." },
      { name: "times", desc: "심사대마다 걸리는 시간(분). 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "공항 입국 심사대마다 심사관의 빠르기가 달라요. `m`명이 모두 통과하려면 얼마나 걸릴까요?",
      "심사대마다 한 사람을 심사하는 시간 `times`가 있어요. `m`명이 모두 심사를 받는 데 걸리는 최소 시간을 return 하도록 solution 함수를 완성해 주세요. 한 심사대는 한 번에 한 명만 심사해요.",
    ],
    examples: [
      "28분이면 7분 심사대가 4명, 10분 심사대가 2명을 봐서 6명이에요.",
      "심사대가 하나라 5분씩 세 명, 15분이에요.",
    ],
    easy: "누가 어디로 갈지 정하려면 복잡해요. 거꾸로 ‘시간을 28분 주면 몇 명 볼 수 있어?’라고 물어보면 쉬워요.",
    steps: [
      "시간 `mid`분 동안 한 심사대가 보는 사람은 `mid // x`명이에요. 모두 더해요.",
      "`m`명 이상이면 시간이 충분해요. 더 줄여 봐요. 모자라면 늘려요.",
      "후보는 1분부터 `가장 빠른 심사대 × m`분까지예요.",
      "반씩 좁혀 가장 작은 시간을 return 해요.",
    ],
    mistakes: [],
    answer: `def solution(m, times):
    lo, hi = 1, min(times) * m
    while lo < hi:
        mid = (lo + hi) // 2
        if sum(mid // x for x in times) >= m:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
  },
  {
    id: "d4-4",
    input: "-n -q; a:numbers[n]; queries[q]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하예요." },
      { name: "queries", desc: "질문한 수. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "신발 가게에 내 발에 딱 맞는 크기가 없어요. 가장 가까운 크기를 추천해 줘요.",
      "`queries`의 수마다 `numbers`에서 차이가 가장 작은 값을 담아 return 하도록 solution 함수를 완성해 주세요. 차이가 같으면 작은 값이에요.",
    ],
    examples: [
      "7은 5와 9에서 모두 2만큼 떨어져 있어 작은 5를 골라요.",
      "3이 있으니 3이에요.",
    ],
    easy: "줄 세운 뒤 내 자리를 찾으면, 가장 가까운 것은 바로 왼쪽 아니면 바로 오른쪽이에요.",
    steps: [
      "먼저 정렬해요.",
      "`bisect_left(numbers, x)`로 x가 들어갈 자리 `i`를 찾아요.",
      "후보는 `i - 1`번과 `i`번 둘뿐이에요. 리스트 밖이면 건너뛰어요.",
      "왼쪽부터 보고, 오른쪽이 확실히 더 가까울 때만 바꿔요. 그러면 같을 때 작은 값이 남아요.",
    ],
    mistakes: [
      "i가 0이면 `numbers[-1]`이 마지막 값을 가리켜요. 범위를 꼭 확인해요.",
    ],
    answer: `from bisect import bisect_left

def solution(numbers, queries):
    n = len(numbers)
    numbers = sorted(numbers)
    out = []
    for x in queries:
        i = bisect_left(numbers, x)
        best = None
        for j in (i - 1, i):
            if 0 <= j < n and (best is None or abs(numbers[j] - x) < abs(best - x)):
                best = numbers[j]
        out.append(best)
    return out
`,
  },
  {
    id: "d4-5",
    input: "-n k; a:pages[n]",
    returns: "int",
    params: [
      { name: "pages", desc: "원고마다의 쪽수. 길이는 1 이상 100,000 이하, 쪽수는 1 이상 10,000 이하예요." },
      { name: "k", desc: "만들 책의 수. 1 이상 pages의 길이 이하예요." },
    ],
    story: [
      "긴 소설을 `k`권으로 나눠 출판해요. 한 권만 벽돌처럼 두꺼워지지 않게 하고 싶어요.",
      "원고의 쪽수 `pages`를 순서대로 정확히 `k`권으로 나눠요(각 권은 한 장 이상). 가장 두꺼운 권의 쪽수를 최소로 만들었을 때 그 쪽수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "[4, 2], [5, 1, 3], [6, 2]로 나누면 6, 9, 8쪽이에요.",
      "한 장씩 나눠도 9쪽짜리가 있어요.",
    ],
    easy: "상자 크기를 먼저 정하고 앞에서부터 차곡차곡 담아 봐요. 상자가 몇 개 필요한지 보고 크기를 조절해요.",
    steps: [
      "‘한 권은 최대 cap쪽’이라고 정하고, 넘치면 새 권을 시작해요. 필요한 권수를 세는 함수 `books`를 만들어요.",
      "`k`권 이하로 되면 크기를 줄여 보고, 넘으면 늘려요.",
      "후보는 가장 긴 원고 한 장(그보다 작으면 못 담아요)부터 전체 합까지예요.",
    ],
    mistakes: [
      "k권보다 적게 나와도 괜찮아요. 여러 장인 권을 더 나누면 되고, 가장 두꺼운 쪽수는 늘지 않아요.",
    ],
    answer: `def solution(pages, k):
    def books(cap):
        cnt, cur = 1, 0
        for x in pages:
            if cur + x > cap:
                cnt += 1
                cur = 0
            cur += x
        return cnt

    lo, hi = max(pages), sum(pages)
    while lo < hi:
        mid = (lo + hi) // 2
        if books(mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
  },
  {
    id: "d4-6",
    input: "n; k",
    returns: "int",
    params: [
      { name: "n", desc: "표의 크기. 1 이상 30,000 이하예요." },
      { name: "k", desc: "찾을 순서. 1 이상 n × n 이하예요." },
    ],
    story: [
      "구구단을 크게 만든 `n` × `n` 곱셈표가 있어요. i행 j열에는 i × j가 적혀 있어요.",
      "표의 수를 작은 것부터 모두 늘어놓았을 때 `k`번째 수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1, 2, 2, 3, 3, 4, 6, 6, 9에서 일곱 번째는 6이에요.",
      "가장 마지막 수 16이에요.",
    ],
    easy: "9억 칸을 모두 적을 수는 없어요. 대신 ‘x 이하인 수가 몇 개야?’는 금방 셀 수 있어요.",
    steps: [
      "i번째 줄은 i, 2i, 3i…예요. x 이하인 것은 `x // i`개이고, 한 줄에 n칸뿐이니 n을 넘지 않아요.",
      "모든 줄을 더하면 x 이하인 수의 개수예요.",
      "개수가 `k`개 이상이 되는 가장 작은 x를 이분 탐색으로 찾아요.",
      "그 x가 k번째 수예요.",
    ],
    mistakes: [
      "표를 직접 만들어 정렬하면 메모리가 모자라요.",
    ],
    answer: `def solution(n, k):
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
    return lo
`,
  },
  {
    id: "d4-7",
    input: "-n -q; a:books[n]; queries{q}/i",
    returns: "int[]",
    params: [
      { name: "books", desc: "지금 꽂힌 책 번호. 길이는 1 이상 30,000 이하이고 모두 달라요." },
      { name: "queries", desc: "찾을 번호. 길이는 1 이상 30,000 이하예요." },
    ],
    story: [
      "번호 순서로 꽂힌 책장에서 누가 앞의 몇 권을 뽑아 맨 뒤에 꽂았어요. 그래도 책을 빨리 찾고 싶어요.",
      "지금 꽂힌 순서 `books`가 주어질 때, `queries`의 번호마다 책의 위치(1부터)를 담아 return 하도록 solution 함수를 완성해 주세요. 없으면 -1이에요.",
    ],
    examples: [
      "7은 다섯 번째, 15는 첫 번째예요. 8은 없어요.",
      "한 권뿐이고 바로 그 책이에요.",
    ],
    easy: "중간에 한 번 끊겨 있어도, 반으로 나누면 둘 중 한쪽은 반드시 제대로 줄 서 있어요. 그쪽에 있는지 먼저 보면 돼요.",
    steps: [
      "가운데 `mid`가 찾는 책이면 끝이에요.",
      "`books[lo] <= books[mid]`면 왼쪽 절반이 순서대로예요. 아니면 오른쪽 절반이 순서대로예요.",
      "순서대로인 쪽의 처음과 끝 사이에 x가 들어가면 그쪽으로, 아니면 반대쪽으로 좁혀요.",
      "끝까지 못 찾으면 -1이에요.",
    ],
    mistakes: [
      "끊긴 책장에 보통 이분 탐색을 그대로 쓰면, 있는 책도 못 찾아요.",
    ],
    answer: `def solution(books, queries):
    n = len(books)
    out = []
    for x in queries:
        lo, hi = 0, n - 1
        ans = -1
        while lo <= hi:
            mid = (lo + hi) // 2
            if books[mid] == x:
                ans = mid + 1
                break
            if books[lo] <= books[mid]:  # 왼쪽 절반이 정렬되어 있음
                if books[lo] <= x < books[mid]:
                    hi = mid - 1
                else:
                    lo = mid + 1
            else:  # 오른쪽 절반이 정렬되어 있음
                if books[mid] < x <= books[hi]:
                    lo = mid + 1
                else:
                    hi = mid - 1
        out.append(ans)
    return out
`,
  },
  {
    id: "d5-1",
    input: "s/s; b:bomb/s",
    returns: "str",
    params: [
      { name: "s", desc: "영어 대소문자와 숫자로 된 문자열. 길이는 1 이상 100,000 이하예요." },
      { name: "bomb", desc: "폭발 문자열. 길이는 1 이상 36 이하이고 글자가 모두 달라요." },
    ],
    story: [
      "문자열 속에 폭탄이 숨어 있어요. 폭탄이 터지면 그 부분이 사라지고, 남은 글자가 붙으면서 또 폭탄이 될 수 있어요.",
      "`s`에서 `bomb`이 더 이상 없을 때까지 지운 문자열을 return 하도록 solution 함수를 완성해 주세요. 남은 글자가 없으면 \"EMPTY\"예요.",
    ],
    examples: [
      "C4가 터지고, CC44의 가운데 C4가 터진 뒤 붙은 C4도 터져요.",
      "이어서 터지다 보면 아무것도 안 남아요.",
    ],
    easy: "글자를 접시처럼 쌓으면서 맨 위 몇 장이 폭탄 모양인지 봐요. 맞으면 그만큼 걷어 내요.",
    steps: [
      "글자를 하나씩 스택 `st`에 쌓아요.",
      "방금 쌓은 글자가 폭탄의 마지막 글자일 때만, 맨 뒤 `k`글자가 폭탄인지 비교해요.",
      "폭탄이면 `del st[-k:]`로 지워요. 앞의 글자와 다음 글자가 저절로 이어져요.",
      "남은 글자를 이어 return 해요. 비었으면 \"EMPTY\"예요.",
    ],
    mistakes: [
      "`s.replace`를 되풀이하면 매번 전체를 다시 봐서 느릴 수 있어요.",
    ],
    answer: `def solution(s, bomb):
    k = len(bomb)
    last = bomb[-1]
    st = []
    for ch in s:
        st.append(ch)
        if ch == last and len(st) >= k and "".join(st[-k:]) == bomb:
            del st[-k:]
    return "".join(st) or "EMPTY"
`,
  },
  {
    id: "d5-2",
    input: "-n; h:heights[n]",
    returns: "int",
    params: [
      { name: "heights", desc: "막대 높이. 길이는 1 이상 100,000 이하, 높이는 0 이상 10억 이하예요." },
    ],
    story: [
      "높이가 제각각인 건물이 다닥다닥 붙어 있어요. 건물 벽에 가장 큰 직사각형 현수막을 걸고 싶어요.",
      "너비가 1인 막대들의 높이 `heights`가 주어질 때, 막대 안에 그릴 수 있는 가장 넓은 직사각형의 넓이를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "높이 4와 5인 이웃 막대에 높이 4, 너비 2인 직사각형이 들어가요.",
      "네 막대를 모두 써서 1000 × 4예요.",
    ],
    easy: "막대마다 ‘내 높이로 어디까지 늘어날 수 있지?’를 물어요. 나보다 낮은 막대를 만나면 거기서 끝이에요.",
    steps: [
      "아직 끝나지 않은 막대를 `(시작 위치, 높이)`로 스택에 쌓아요. 높이는 점점 커져요.",
      "낮은 막대가 오면, 그보다 높거나 같은 막대는 더 못 늘어나요. 꺼내서 `높이 × (지금 - 시작)`을 계산해요.",
      "새 막대는 방금 꺼낸 막대의 시작 위치까지 왼쪽으로 늘어날 수 있어요.",
      "끝에 높이 0을 붙이면 남은 막대도 모두 정리돼요.",
    ],
    mistakes: [
      "넓이가 아니라 시작 위치를 기억하는 게 핵심이에요. 새 막대의 시작을 `i`로만 두면 왼쪽이 빠져요.",
    ],
    answer: `def solution(heights):
    heights = heights + [0]
    st = []
    best = 0
    for i, x in enumerate(heights):
        start = i
        while st and st[-1][1] >= x:
            j, y = st.pop()
            best = max(best, y * (i - j))
            start = j
        st.append((start, x))
    return best
`,
  },
  {
    id: "d5-3",
    input: "-n k; numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 수는 1 이상 100 이하예요." },
      { name: "k", desc: "원하는 차이. 0 이상 100 이하예요." },
    ],
    story: [
      "키 차이가 정확히 `k`인 짝을 만들어 춤을 추려고 해요. 가능한 짝은 몇 쌍일까요?",
      "두 수의 차이가 정확히 `k`인 쌍의 수를 return 하도록 solution 함수를 완성해 주세요. 값이 같아도 위치가 다르면 다른 수예요.",
    ],
    examples: [
      "1과 두 개의 3, 5와 두 개의 3으로 4쌍이에요.",
      "7이 세 개라 두 개를 고르는 방법은 3쌍이에요.",
    ],
    easy: "한 명씩 짝지어 보지 말고, 키마다 몇 명인지 센 다음 곱해요. 170이 3명, 172가 2명이면 6쌍이에요.",
    steps: [
      "`Counter`로 값마다 개수를 세요.",
      "값 x가 v개일 때, 짝 `x + k`의 개수를 곱해 더해요. 큰 쪽만 찾으니 두 번 세지 않아요.",
      "`k`가 0이면 같은 값끼리 짝이에요. v개에서 2개를 고르는 `v * (v - 1) // 2`를 더해요.",
    ],
    mistakes: [
      "k가 0일 때 그냥 곱하면 자기 자신과도 짝을 지어요. 꼭 따로 계산해요.",
    ],
    answer: `from collections import Counter

def solution(numbers, k):
    c = Counter(numbers)
    if k == 0:
        return sum(v * (v - 1) // 2 for v in c.values())
    else:
        return sum(v * c.get(x + k, 0) for x, v in c.items())
`,
  },
  {
    id: "d5-4",
    input: "-n m:location; priorities[n]",
    returns: "int",
    params: [
      { name: "priorities", desc: "문서마다의 중요도(1~9). 길이는 1 이상 100 이하예요. 숫자가 클수록 중요해요." },
      { name: "location", desc: "궁금한 문서의 처음 위치. 0 이상, 문서 수 미만이에요." },
    ],
    story: [
      "회사 프린터는 중요한 문서를 먼저 뽑아요. 내 문서는 몇 번째로 나올까요?",
      "맨 앞 문서를 꺼냈을 때 뒤에 더 중요한 문서가 있으면 맨 뒤로 보내고, 없으면 인쇄해요. 처음에 `location`번(0부터)에 있던 문서가 몇 번째로 인쇄되는지 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "중요도 4가 첫 번째, 내 문서인 3이 두 번째로 나와요.",
      "9가 먼저 나오고 뒤의 1 세 개가 나온 뒤, 다섯 번째가 내 문서예요.",
    ],
    easy: "줄 맨 앞사람이 ‘저보다 급한 분 계세요?’라고 묻고, 있으면 맨 뒤로 가는 거예요.",
    steps: [
      "문서를 `(중요도, 처음 위치)`로 묶어 `deque`에 담아요. 그래야 자리가 바뀌어도 내 문서를 알아봐요.",
      "맨 앞을 꺼내 남은 문서 중 더 중요한 것이 있는지 `any`로 확인해요.",
      "있으면 맨 뒤에 넣고, 없으면 인쇄 순서를 1 늘려요.",
      "인쇄한 것이 내 문서면 순서를 return 해요.",
    ],
    mistakes: [
      "중요도만 담으면 같은 중요도의 문서와 구별할 수 없어요.",
    ],
    answer: `from collections import deque

def solution(priorities, location):
    q = deque((p, i) for i, p in enumerate(priorities))
    order = 0
    while q:
        p, i = q.popleft()
        if any(x > p for x, _ in q):
            q.append((p, i))
        else:
            order += 1
            if i == location:
                return order
`,
  },
  {
    id: "d5-5",
    input: "-n k; numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하예요." },
      { name: "k", desc: "원하는 합. 음수일 수도 있어요." },
    ],
    story: [
      "통장에 들어오고 나간 돈이 날마다 적혀 있어요. 며칠 동안 합쳐서 딱 `k`원이 된 때는 몇 번일까요?",
      "연속한 구간의 합이 정확히 `k`인 경우의 수를 return 하도록 solution 함수를 완성해 주세요. 음수도 있어요.",
    ],
    examples: [
      "[1, 2], [3], [3, 0]으로 세 번이에요.",
      "0만 있어서 구간 6개가 모두 합 0이에요.",
    ],
    easy: "처음부터 지금까지의 합이 10인데 원하는 합이 3이면, 예전에 합이 7이던 순간을 찾으면 돼요.",
    steps: [
      "처음부터 지금까지의 합을 `s`라고 해요.",
      "예전 합이 `s - k`였다면 그다음부터 지금까지의 합이 딱 k예요.",
      "지금까지 나온 합을 딕셔너리 `seen`에 세어 두고, `s - k`가 나온 횟수를 답에 더해요.",
      "아무것도 안 더한 합 0도 한 번 나온 것으로 시작해요.",
    ],
    mistakes: [
      "음수가 있어서, 합이 크면 줄이는 투 포인터 방법은 쓸 수 없어요.",
    ],
    answer: `def solution(numbers, k):
    seen = {0: 1}
    s = ans = 0
    for x in numbers:
        s += x
        ans += seen.get(s - k, 0)
        seen[s] = seen.get(s, 0) + 1
    return ans
`,
  },
  {
    id: "d5-6",
    input: "s/s",
    returns: "int",
    params: [
      { name: "s", desc: "\"(\", \")\", \"[\", \"]\"로 된 문자열. 길이는 1 이상 30 이하예요." },
    ],
    story: [
      "괄호로 점수를 매기는 이상한 게임이에요. 괄호를 겹칠수록 점수가 불어나요.",
      "\"()\"는 2점, \"[]\"는 3점이에요. \"(X)\"는 X의 점수 × 2, \"[X]\"는 × 3이고, 나란히 있으면 더해요. `s`의 점수를 return 하도록 solution 함수를 완성해 주세요. 올바른 괄호가 아니면 0이에요.",
    ],
    examples: [
      "앞은 2 × (2 + 3 × 3) = 22, 뒤는 2 × 3 = 6이라 28이에요.",
      "\")\"와 \"(\"의 짝이 맞지 않아 0점이에요.",
    ],
    easy: "상자에 들어갈 때마다 점수가 2배, 3배가 되고 나올 때 원래대로 돌아와요. 가장 안쪽에서만 점수를 적어요.",
    steps: [
      "지금의 배수 `mul`을 1로 시작해요. 여는 괄호를 만나면 2나 3을 곱하고 스택에 쌓아요.",
      "닫는 괄호를 만나면 스택 맨 위가 짝인지 확인해요. 아니면 0점이에요.",
      "바로 앞 글자가 짝이면 가장 안쪽 괄호예요. 이때만 `mul`을 답에 더해요.",
      "괄호를 닫았으니 `mul`을 다시 나눠요. 끝났을 때 스택이 비어 있어야 올바른 괄호예요.",
    ],
    mistakes: [
      "닫을 때마다 더하면 바깥 괄호의 점수를 또 더하게 돼요.",
    ],
    answer: `def solution(s):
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
    return ans if ok and not st else 0
`,
  },
  {
    id: "d5-7",
    input: "-n -q; words{n}; queries{q}",
    returns: "int[]",
    params: [
      { name: "words", desc: "단어의 리스트. 길이는 1 이상 50,000 이하, 단어는 소문자 10글자 이하예요." },
      { name: "queries", desc: "입력의 리스트. 길이는 1 이상 50,000 이하, 입력은 소문자 10글자 이하예요." },
    ],
    story: [
      "검색창에 \"ap\"까지만 쳐도 apple, apply가 뜨죠? 몇 개나 뜰지 세어 봐요.",
      "`queries`의 입력마다 그 글자들로 시작하는 단어가 `words`에 몇 개인지 담아 return 하도록 solution 함수를 완성해 주세요. 같은 단어가 여러 번 있으면 각각 세요.",
    ],
    examples: [
      "ap로 시작하는 단어는 3개, appl은 2개, cat은 없어요.",
      "a로 시작하는 단어는 a, a, ab로 3개예요.",
    ],
    easy: "단어를 받을 때 a, ap, app, appl, apple 칸에 미리 표시를 하나씩 해 두면, 나중에는 칸만 보면 돼요.",
    steps: [
      "단어마다 앞부분을 길이 1부터 끝까지 `w[:i]`로 잘라요.",
      "잘라 낸 앞부분마다 딕셔너리의 개수를 1 늘려요.",
      "입력이 오면 딕셔너리에서 바로 꺼내요. 없으면 0이에요.",
    ],
    mistakes: [
      "입력마다 모든 단어를 확인하면 5만 × 5만 번이에요.",
    ],
    answer: `def solution(words, queries):
    count = {}
    for w in words:
        for i in range(1, len(w) + 1):
            p = w[:i]
            count[p] = count.get(p, 0) + 1
    return [count.get(x, 0) for x in queries]
`,
  },
  {
    id: "d5-8",
    input: "-n k; items[n]",
    returns: "int[][]",
    params: [
      { name: "items", desc: "본 상품 번호. 길이는 1 이상 100,000 이하예요." },
      { name: "k", desc: "기억할 상품 수. 1 이상 100,000 이하예요." },
    ],
    story: [
      "쇼핑몰의 ‘최근 본 상품’ 목록을 만들어요.",
      "상품을 보면 목록 맨 앞에 놓여요. 이미 있던 상품이면 원래 자리에서 빠져 맨 앞으로 와요. `k`개가 넘으면 가장 오래전에 본 상품이 빠져요.",
      "`items`를 차례로 본 뒤 `[[이미 있던 상품을 본 횟수], [최근 것부터의 목록]]`을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1을 다시 볼 때 목록에 있어서 1번이에요. 2는 4가 들어올 때 빠졌어요. 마지막 목록은 2, 4, 1이에요.",
      "5를 두 번째 볼 때 목록에 있어요. 7이 오면 5가 빠져요.",
    ],
    easy: "책상 위에 책을 쌓는 것과 같아요. 방금 본 책은 맨 위로, 자리가 없으면 맨 아래 책을 치워요.",
    steps: [
      "순서를 기억하는 딕셔너리 `OrderedDict`를 써요. 맨 뒤를 가장 최근으로 정해요.",
      "이미 있으면 횟수를 늘리고 `move_to_end`로 맨 뒤로 옮겨요.",
      "없으면 넣고, k개를 넘으면 `popitem(last=False)`로 맨 앞(가장 오래된 것)을 빼요.",
      "최근 것부터 보여 줘야 하니 `reversed`로 뒤집어 return 해요.",
    ],
    mistakes: [
      "리스트에서 `remove`로 찾아 지우면 목록이 길 때 느려요.",
    ],
    answer: `from collections import OrderedDict

def solution(items, k):
    recent = OrderedDict()  # 뒤쪽이 최근
    hit = 0
    for x in items:
        if x in recent:
            hit += 1
            recent.move_to_end(x)
        else:
            recent[x] = True
            if len(recent) > k:
                recent.popitem(last=False)
    return [[hit], list(reversed(recent))]
`,
  },
  {
    id: "d5-9",
    input: "-q; commands{q}",
    returns: "any[]",
    params: [
      { name: "commands", desc: "명령 문자열의 리스트. 길이는 1 이상 3,000 이하, n은 1,000 이하예요." },
    ],
    story: [
      "편의점 창고에서는 유통기한이 빠른 상품부터 내보내고, 지난 상품은 버려요.",
      "명령을 차례로 처리하고 결과를 담아 return 하도록 solution 함수를 완성해 주세요. 날짜 t는 줄어들지 않아요.",
      "\"IN t 이름 n e\": t일에 유통기한이 e일인 상품 n개가 들어와요. e일까지 팔 수 있어요.",
      "\"OUT t 이름 n\": 유통기한이 빠른 것부터 n개를 내보내고 \"OK\"를 담아요. 팔 수 있는 상품이 모자라면 하나도 내보내지 않고 \"FAIL\"을 담아요.",
      "\"COUNT t 이름\": t일에 팔 수 있는 상품의 개수(정수)를 담아요.",
    ],
    examples: [
      "3일에 우유 9개 중 기한이 빠른 5개와 다음 1개를 내보내 3개가 남아요. 11일에는 모두 기한이 지나 0개라 실패해요.",
      "3개뿐인데 4개를 내보낼 수 없어요. 기한이 2일이라 3일에는 0개예요.",
    ],
    easy: "냉장고에서 날짜가 가장 급한 우유부터 꺼내는 거예요. ‘가장 작은 날짜’를 빨리 찾아 주는 상자가 힙이에요.",
    steps: [
      "상품 이름마다 `(유통기한, 개수)`를 담는 힙과, 팔 수 있는 총개수 `total`을 둬요.",
      "어떤 명령이든 먼저 힙의 맨 앞에서 기한이 지난 것을 버려요.",
      "OUT은 총개수가 충분한지 먼저 확인해요. 모자라면 아무것도 건드리지 않고 \"FAIL\"이에요.",
      "충분하면 맨 앞 묶음부터 꺼내 쓰고, 묶음이 남으면 남은 개수로 다시 넣어요.",
    ],
    mistakes: [
      "내보내다가 모자란 걸 알게 되면 되돌리기 어려워요. 개수부터 확인해요.",
    ],
    answer: `import heapq
from collections import defaultdict

def solution(commands):
    heaps = defaultdict(list)
    total = defaultdict(int)
    answer = []

    def throw_away(name, t):
        h = heaps[name]
        while h and h[0][0] < t:
            total[name] -= heapq.heappop(h)[1]

    for command in commands:
        cmd = command.split()
        t, name = int(cmd[1]), cmd[2]
        throw_away(name, t)
        if cmd[0] == "IN":
            n, e = int(cmd[3]), int(cmd[4])
            heapq.heappush(heaps[name], (e, n))
            total[name] += n
        elif cmd[0] == "COUNT":
            answer.append(total[name])
        else:
            n = int(cmd[3])
            if total[name] < n:
                answer.append("FAIL")
                continue
            total[name] -= n
            while n:
                e, have = heapq.heappop(heaps[name])
                use = min(n, have)
                n -= use
                if have > use:
                    heapq.heappush(heaps[name], (e, have - use))
            answer.append("OK")
    return answer
`,
  },
  {
    id: "d6-1",
    input: "-n; a:numbers[n]; ops[4]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "숫자 카드. 길이는 2 이상 11 이하, 수는 1 이상 100 이하예요." },
      { name: "ops", desc: "[+의 개수, -의 개수, ×의 개수, ÷의 개수]예요. 합은 숫자 개수 - 1이에요." },
    ],
    story: [
      "숫자 카드 사이에 연산자 카드를 끼워 가장 큰 수와 가장 작은 수를 만드는 게임이에요.",
      "숫자 순서는 그대로 두고, `ops`에 있는 연산자를 모두 사이사이에 넣어요. 우선순위 없이 앞에서부터 계산해요. 만들 수 있는 `[최댓값, 최솟값]`을 return 하도록 solution 함수를 완성해 주세요.",
      "나눗셈은 몫만 남겨요. 음수를 나눌 때는 양수로 바꿔 나눈 뒤 다시 음수로 바꿔요.",
    ],
    examples: [
      "곱하기 하나뿐이라 5 × 6 = 30만 만들 수 있어요.",
      "1 - 2 ÷ 3 + 4 + 5 × 6을 앞에서부터 계산하면 54, 1 + 2 + 3 ÷ 4 - 5 × 6은 -24예요.",
    ],
    easy: "갈림길마다 네 방향을 다 가 보고 돌아오는 거예요. 카드를 쓰고, 돌아오면 다시 손에 쥐어요.",
    steps: [
      "`dfs(i, v)`를 ‘지금까지의 값이 v이고 다음에 쓸 숫자가 i번’으로 정해요.",
      "남은 연산자마다 하나 쓰고 계산한 값으로 다음 `dfs`를 불러요.",
      "돌아오면 쓴 연산자의 개수를 되돌려요.",
      "숫자를 다 썼으면 최댓값과 최솟값을 고쳐요.",
    ],
    mistakes: [
      "파이썬에서 -7 // 2는 -4예요. 문제의 답은 -3이라서 음수를 따로 처리해야 해요.",
    ],
    answer: `def solution(numbers, ops):
    n = len(numbers)
    best, worst = -float("inf"), float("inf")

    def dfs(i, v):
        nonlocal best, worst
        if i == n:
            best, worst = max(best, v), min(worst, v)
            return
        x = numbers[i]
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

    dfs(1, numbers[0])
    return [best, worst]
`,
  },
  {
    id: "d6-2",
    input: "-n; s:synergy{n}(*)",
    returns: "int",
    params: [
      { name: "synergy", desc: "n × n 능력치 표. n은 4 이상 16 이하의 짝수예요." },
    ],
    story: [
      "풋살을 하려는데 한 팀만 너무 세면 재미없어요. 최대한 비슷하게 두 팀으로 나눠요.",
      "i번과 j번이 같은 팀이면 팀 능력치에 `synergy[i][j] + synergy[j][i]`가 더해져요. 모두를 절반씩 두 팀으로 나눌 때 능력치 차이의 최솟값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "0번과 3번이 3 + 3 = 6, 1번과 2번이 5 + 1 = 6이라 차이가 0이에요.",
      "가장 비슷하게 나눠도 2만큼 차이가 나요.",
    ],
    easy: "반을 뽑으면 나머지 반은 저절로 정해져요. 뽑는 방법을 모두 해 보고 가장 비슷한 것을 골라요.",
    steps: [
      "두 사람이 만날 때 더해지는 값 `w[i][j]`를 미리 계산해요.",
      "0번은 항상 우리 팀에 넣어요. 그러면 팀 이름만 바뀐 같은 경우를 두 번 보지 않아요.",
      "나머지에서 `n // 2 - 1`명을 `combinations`로 뽑고, 두 팀의 능력치를 구해요.",
      "차이의 최솟값을 return 해요.",
    ],
    mistakes: [],
    answer: `from itertools import combinations

def solution(synergy):
    n = len(synergy)
    w = [[synergy[i][j] + synergy[j][i] for j in range(n)] for i in range(n)]
    best = float("inf")
    for rest in combinations(range(1, n), n // 2 - 1):
        team = (0,) + rest
        inside = set(team)
        other = [i for i in range(n) if i not in inside]
        a = sum(w[i][j] for i, j in combinations(team, 2))
        b = sum(w[i][j] for i, j in combinations(other, 2))
        best = min(best, abs(a - b))
    return best
`,
  },
  {
    id: "d6-3",
    input: "-n s:target; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 18 이하예요." },
      { name: "target", desc: "목표 합이에요. 음수일 수도 있어요." },
    ],
    story: [
      "카드를 몇 장 골라 합이 딱 `target`이 되게 만드는 방법은 몇 가지일까요?",
      "`numbers`에서 하나 이상을 골라 합이 정확히 `target`이 되는 경우의 수를 return 하도록 solution 함수를 완성해 주세요. 값이 같아도 위치가 다르면 다른 수예요.",
    ],
    examples: [
      "-3, -2, 5를 고르면 0이에요.",
      "1 세 개 중 두 개를 고르는 방법은 3가지예요.",
    ],
    easy: "카드 앞에서 ‘고른다, 안 고른다’ 둘 중 하나를 정해요. 18장이면 약 26만 가지라 다 해 볼 수 있어요.",
    steps: [
      "`go(i, total)`을 ‘i번 카드를 정할 차례, 지금 합은 total’로 정해요.",
      "고르는 경우와 안 고르는 경우를 각각 불러요.",
      "끝까지 갔을 때 합이 target이면 하나 세요.",
      "target이 0이면 아무것도 안 고른 경우도 세어지니 1을 빼요.",
    ],
    mistakes: [
      "하나 이상 골라야 한다는 조건을 놓치기 쉬워요.",
    ],
    answer: `def solution(numbers, target):
    n = len(numbers)
    cnt = 0

    def go(i, total):
        nonlocal cnt
        if i == n:
            if total == target:
                cnt += 1
            return
        go(i + 1, total + numbers[i])
        go(i + 1, total)

    go(0, 0)
    return cnt - (1 if target == 0 else 0)
`,
  },
  {
    id: "d6-4",
    input: "l -c; chars[c]/s",
    returns: "str[]",
    params: [
      { name: "l", desc: "비밀번호의 길이. 3 이상, 글자 수 이하예요." },
      { name: "chars", desc: "서로 다른 소문자. 길이는 3 이상 15 이하예요." },
    ],
    story: [
      "비밀번호를 잊어버렸어요. 쓴 글자와 규칙은 기억나니 가능한 후보를 모두 적어 봐요.",
      "`chars`에서 `l`개를 골라 만든 비밀번호는 글자가 알파벳 순서이고, 모음(a, e, i, o, u)이 1개 이상, 자음이 2개 이상이에요. 가능한 비밀번호를 사전 순서로 담아 return 하도록 solution 함수를 완성해 주세요. 없으면 빈 리스트예요.",
    ],
    examples: [
      "a나 i가 하나 이상 있고 자음이 둘 이상인 것만 남아요.",
      "aeb뿐인데 자음이 하나라서 안 돼요.",
    ],
    easy: "글자를 먼저 줄 세워 두면, 앞에서부터 고르기만 해도 저절로 알파벳 순서예요.",
    steps: [
      "`chars`를 정렬해요.",
      "`combinations(chars, l)`로 고르는 방법을 모두 만들어요. 순서도 사전 순서로 나와요.",
      "모음의 수를 세요. 자음은 `l - 모음 수`예요.",
      "조건에 맞으면 이어 붙여 답에 담아요.",
    ],
    mistakes: [
      "정렬하지 않고 고르면 글자 순서도, 답의 순서도 틀려요.",
    ],
    answer: `from itertools import combinations

def solution(l, chars):
    chars = sorted(chars)
    out = []
    for p in combinations(chars, l):
        v = sum(ch in "aeiou" for ch in p)
        if v >= 1 and l - v >= 2:
            out.append("".join(p))
    return out
`,
  },
  {
    id: "d6-5",
    input: "-n m; city{n}(*)",
    returns: "int",
    params: [
      { name: "city", desc: "n × n 도시 지도. n은 2 이상 50 이하이고 후보는 13곳 이하예요." },
      { name: "m", desc: "남길 거점 수. 1 이상, 후보 수 이하예요." },
    ],
    story: [
      "택배 회사가 돈을 아끼려고 거점을 `m`곳만 남기려고 해요. 그래도 배달은 가까워야 해요.",
      "`city`에서 0은 빈칸, 1은 집, 2는 거점 후보예요. 집의 배달 거리는 남은 거점 중 가장 가까운 곳까지의 거리 `|행 차이| + |열 차이|`예요. `m`곳을 골랐을 때 모든 집의 배달 거리 합의 최솟값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "세 곳을 모두 남기면 집마다 거리가 1, 2, 1, 1이라 5예요.",
      "가운데 줄의 거점을 남기면 3 + 2 + 1 + 2 + 3 = 11이에요.",
    ],
    easy: "치킨집 몇 곳만 남긴다면? 남기는 방법을 전부 해 보고, 동네 사람들이 가장 덜 걷는 것을 골라요.",
    steps: [
      "집과 후보의 위치를 따로 모아요.",
      "집마다 모든 후보까지의 거리를 미리 표로 만들어요.",
      "`combinations`로 `m`곳을 고르고, 집마다 가장 가까운 거리를 더해요.",
      "합이 이미 최솟값보다 크면 그만두고 다음 방법으로 넘어가요.",
    ],
    mistakes: [],
    answer: `from itertools import combinations

def solution(city, m):
    n = len(city)
    houses, stores = [], []
    for i in range(n):
        for j, v in enumerate(city[i]):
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
    return best
`,
  },
  {
    id: "d6-6",
    input: "g:board{5}(*)",
    returns: "int",
    params: [
      { name: "board", desc: "5 × 5 숫자판. 숫자는 0 이상 9 이하예요." },
    ],
    story: [
      "바닥에 숫자가 적힌 5 × 5 칸에서 폴짝폴짝 뛰며 여섯 자리 수를 만들어요.",
      "아무 칸에서 시작해 상하좌우로 다섯 번 뛰며 지난 숫자를 이어 붙여요. 지난 칸을 또 밟아도 돼요. 만들 수 있는 서로 다른 수의 개수를 return 하도록 solution 함수를 완성해 주세요. 0으로 시작해도 돼요.",
    ],
    examples: [
      "1과 2로 만들 수 있는 수가 15가지예요.",
      "000000 하나뿐이에요.",
    ],
    easy: "모든 칸에서 출발해 모든 방향으로 뛰어 보고, 나온 수를 ‘중복을 안 받는 주머니’에 담아요.",
    steps: [
      "시작 칸 25개 × 네 방향씩 다섯 번이면 많아야 25,600가지예요.",
      "`dfs(r, c, s)`는 지금 칸의 숫자를 글자로 바꿔 `s` 뒤에 붙여요.",
      "여섯 글자가 되면 집합 `seen`에 담고 돌아와요.",
      "모두 끝난 뒤 집합의 크기를 return 해요.",
    ],
    mistakes: [
      "숫자로 저장하면 000111과 111이 같아져요. 문자열로 저장해요.",
    ],
    answer: `def solution(board):
    seen = set()

    def dfs(r, c, s):
        s += str(board[r][c])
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
    return len(seen)
`,
  },
  {
    id: "d6-7",
    input: "n",
    returns: "str[]",
    params: [
      { name: "n", desc: "괄호 쌍의 수. 1 이상 9 이하예요." },
    ],
    story: [
      "괄호 `n`쌍으로 만들 수 있는 올바른 모양을 모두 찾아요. 빠짐없이, 겹치지 않게요.",
      "여는 괄호 `n`개와 닫는 괄호 `n`개로 만든 올바른 괄호 문자열을 사전 순서로 담아 return 하도록 solution 함수를 완성해 주세요. \"(\"가 \")\"보다 앞이에요.",
    ],
    examples: [
      "(())와 ()() 두 가지예요.",
      "모두 5가지예요.",
    ],
    easy: "문을 연 만큼만 닫을 수 있어요. 규칙을 지키며 한 글자씩 써 나가면 틀린 모양은 아예 안 생겨요.",
    steps: [
      "지금까지 연 수 `opened`와 닫은 수 `closed`를 기억해요.",
      "`opened < n`이면 \"(\"를 쓰고 이어 가요.",
      "`closed < opened`면 \")\"를 쓰고 이어 가요. 열지 않은 것은 닫을 수 없어요.",
      "둘 다 n개가 되면 답에 담아요. \"(\"를 먼저 시도하니 저절로 사전 순서예요.",
    ],
    mistakes: [],
    answer: `def solution(n):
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
    return out
`,
  },
  {
    id: "d7-1",
    input: "-n -k; jewels{n}(ii); bags{k}/i",
    returns: "int",
    params: [
      { name: "jewels", desc: "보석 [무게, 가격]의 리스트. 길이는 1 이상 100,000 이하예요." },
      { name: "bags", desc: "가방마다의 최대 무게. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "보석상에서 가방마다 보석을 하나씩만 담아 갈 수 있어요. 가장 비싸게 담으려면 어떻게 할까요?",
      "보석 `[무게, 가격]`과 가방마다 담을 수 있는 무게 `bags`가 있어요. 담은 보석 가격 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2까지 되는 가방에 99, 10까지 되는 가방에 65를 담아 164예요.",
      "무게 100은 못 담아서 10이에요.",
    ],
    easy: "작은 가방은 고를 수 있는 게 적으니 먼저 고르게 해 줘요. 고를 수 있는 것 중 가장 비싼 걸 담아요.",
    steps: [
      "보석은 가벼운 순서로, 가방은 작은 순서로 정렬해요.",
      "가방마다 담을 수 있는 무게의 보석을 모두 힙에 넣어요. 다음 가방은 더 크니까 힙에 남은 보석도 담을 수 있어요.",
      "힙에서 가장 비싼 보석을 꺼내 더해요.",
      "파이썬 힙은 작은 것부터 나와요. 가격에 `-`를 붙여 넣으면 가장 비싼 것이 먼저 나와요.",
    ],
    mistakes: [
      "큰 가방부터 채우면 작은 가방이 담을 보석을 빼앗을 수 있어요.",
    ],
    answer: `import heapq

def solution(jewels, bags):
    n = len(jewels)
    jewels = sorted(jewels)
    bags = sorted(bags)
    heap = []
    i = total = 0
    for cap in bags:
        while i < n and jewels[i][0] <= cap:
            heapq.heappush(heap, -jewels[i][1])
            i += 1
        if heap:
            total -= heapq.heappop(heap)
    return total
`,
  },
  {
    id: "d7-2",
    input: "-n; a:numbers[n]; x",
    returns: "int",
    params: [
      { name: "numbers", desc: "서로 다른 자연수. 길이는 1 이상 100,000 이하예요." },
      { name: "x", desc: "원하는 합. 2 이상 2,000,000 이하예요." },
    ],
    story: [
      "커플 게임이에요. 번호표 두 개를 더해 딱 `x`가 되면 선물을 받아요.",
      "서로 다른 수들 중 두 수의 합이 `x`가 되는 쌍의 수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "12 + 1, 10 + 3, 2 + 11로 3쌍이에요.",
      "수가 하나뿐이라 짝이 없어요.",
    ],
    easy: "키 순서로 줄을 세우고 양쪽 끝에서 한 명씩 불러요. 합이 작으면 작은 쪽을, 크면 큰 쪽을 다음 사람으로 바꿔요.",
    steps: [
      "정렬하고 `i`는 맨 앞, `j`는 맨 뒤에 둬요.",
      "합이 `x`보다 작으면 `i`를 오른쪽으로, 크면 `j`를 왼쪽으로 옮겨요.",
      "같으면 하나 세고 둘 다 옮겨요.",
      "두 손가락이 만나면 끝나요.",
    ],
    mistakes: [
      "`i < j`가 아니라 `i <= j`로 하면 자기 자신과 짝을 지어요.",
    ],
    answer: `def solution(numbers, x):
    n = len(numbers)
    numbers = sorted(numbers)
    i, j, cnt = 0, n - 1, 0
    while i < j:
        s = numbers[i] + numbers[j]
        if s == x:
            cnt += 1
            i += 1
            j -= 1
        elif s < x:
            i += 1
        else:
            j -= 1
    return cnt
`,
  },
  {
    id: "d7-3",
    input: "-n; road[n-1]; price[n]",
    returns: "int",
    params: [
      { name: "road", desc: "이웃한 도시 사이의 거리(km)예요. 길이는 price의 길이 - 1이에요." },
      { name: "price", desc: "도시마다 1리터의 가격. 길이는 2 이상 100,000 이하예요." },
    ],
    story: [
      "자동차 여행을 떠나요. 도시마다 기름값이 달라서, 어디서 얼마나 넣을지 정해야 해요.",
      "1km에 기름 1리터가 들고 기름통은 아주 커요. 빈 통으로 첫 도시에서 출발해 마지막 도시까지 가는 최소 비용을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "첫 길 2km는 5원에, 나머지 4km는 2원에 가요. 10 + 8 = 18이에요.",
      "첫 도시가 가장 싸니 전부 1원에 사요.",
    ],
    easy: "지금까지 지나온 도시 중 가장 싼 곳에서 미리 사 뒀다고 생각하면 돼요.",
    steps: [
      "지나온 도시의 가장 싼 가격 `cheapest`를 기억해요.",
      "도시마다 더 싸면 바꿔요.",
      "다음 도시까지의 거리에 `cheapest`를 곱해 더해요.",
    ],
    mistakes: [
      "마지막 도시에서는 기름을 살 필요가 없어요.",
    ],
    answer: `def solution(road, price):
    n = len(road) + 1
    cheapest = price[0]
    cost = 0
    for i in range(n - 1):
        cheapest = min(cheapest, price[i])
        cost += cheapest * road[i]
    return cost
`,
  },
  {
    id: "d7-4",
    input: "s/s; k",
    returns: "int",
    params: [
      { name: "s", desc: "영어 소문자 문자열. 길이는 1 이상 100,000 이하예요." },
      { name: "k", desc: "허용하는 글자 종류 수. 1 이상 26 이하예요." },
    ],
    story: [
      "목걸이 줄에서 구슬 종류가 `k`가지 이하인 부분만 잘라 쓰려고 해요. 가장 길게 자르고 싶어요.",
      "서로 다른 글자가 `k`종류 이하인 연속 구간의 최대 길이를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "accc는 a와 c 두 종류이고 길이가 4예요.",
      "한 종류만 되니 한 글자씩이에요.",
    ],
    easy: "창문을 오른쪽으로 늘리다가 종류가 너무 많아지면 왼쪽을 줄여요.",
    steps: [
      "창문 안의 글자마다 개수를 딕셔너리 `cnt`에 세요.",
      "오른쪽 글자를 하나 넣어요.",
      "종류가 `k`를 넘으면 왼쪽 글자를 빼요. 개수가 0이 된 글자는 딕셔너리에서 지워야 종류 수가 맞아요.",
      "창문의 길이 `right - left + 1`의 최댓값을 기억해요.",
    ],
    mistakes: [
      "0개가 된 글자를 지우지 않으면 `len(cnt)`가 줄지 않아요.",
    ],
    answer: `def solution(s, k):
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
    return best
`,
  },
  {
    id: "d7-5",
    input: "-n; k; x:sensors[n]",
    returns: "int",
    params: [
      { name: "sensors", desc: "센서의 좌표. 길이는 1 이상 10,000 이하이고 같은 좌표가 있을 수 있어요." },
      { name: "k", desc: "기지국 수. 1 이상 1,000 이하예요." },
    ],
    story: [
      "도로를 따라 센서들이 있어요. 기지국 `k`개가 구간을 나눠 맡는데, 맡는 거리가 짧을수록 전기를 아껴요.",
      "모든 센서가 어떤 구간에든 들어가야 해요. 기지국들이 맡는 구간 길이의 합의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 센서 하나만 맡으면 길이는 0이에요.",
    ],
    examples: [
      "1~3과 6~9로 나누면 2 + 3 = 5예요.",
      "센서보다 기지국이 많아 하나씩 맡으면 0이에요.",
    ],
    easy: "긴 줄을 가위로 `k - 1`번 자를 수 있어요. 가장 넓은 빈틈을 잘라 내면 남는 길이가 가장 짧아요.",
    steps: [
      "좌표를 정렬하고 이웃한 센서 사이의 간격을 모두 구해요.",
      "기지국 k개면 간격 `k - 1`개를 끊어 버릴 수 있어요.",
      "간격을 작은 것부터 정렬해 큰 것 k - 1개를 뺀 나머지, 앞의 `n - k`개만 더해요.",
    ],
    mistakes: [
      "k가 센서 수보다 크면 `n - k`가 음수예요. `max(0, n - k)`로 막아요.",
    ],
    answer: `def solution(sensors, k):
    n = len(sensors)
    sensors = sorted(sensors)
    gaps = sorted(sensors[i + 1] - sensors[i] for i in range(n - 1))
    return sum(gaps[: max(0, n - k)])
`,
  },
  {
    id: "d7-6",
    input: "-n; tasks{n}(ii)",
    returns: "int",
    params: [
      { name: "tasks", desc: "과제 [마감일, 보상]의 리스트. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "과제마다 마감일과 용돈이 달라요. 하루에 하나만 할 수 있다면 무엇을 해야 용돈을 가장 많이 받을까요?",
      "`tasks`의 `[마감일, 보상]`을 보고, 받을 수 있는 보상 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요. 1일째부터 시작하고 마감 당일까지 끝내면 돼요.",
    ],
    examples: [
      "7, 5, 2, 1을 받아 15예요.",
      "셋 다 마감이 첫날이라 가장 큰 9만 받아요.",
    ],
    easy: "일단 다 하겠다고 적어 두고, 날짜보다 일이 많아지면 가장 싼 일을 포기해요.",
    steps: [
      "마감일이 빠른 순서로 정렬해요.",
      "보상을 힙에 넣어요. 힙에 있는 것이 ‘하기로 한 과제’예요.",
      "하기로 한 과제가 마감일 `d`개보다 많으면 다 할 수 없어요. 가장 작은 보상을 빼요.",
      "남은 보상을 모두 더해요.",
    ],
    mistakes: [
      "보상이 큰 순서로만 고르면, 마감이 늦은 과제를 앞날에 해서 손해를 볼 수 있어요.",
    ],
    answer: `import heapq

def solution(tasks):
    tasks = sorted(tasks)
    heap = []
    for d, w in tasks:
        heapq.heappush(heap, w)
        if len(heap) > d:
            heapq.heappop(heap)
    return sum(heap)
`,
  },
  {
    id: "d7-7",
    input: "-n; a:numbers{n}/i",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 10,000 이하, 수는 -1,000 이상 1,000 이하예요." },
    ],
    story: [
      "수를 두 개씩 묶으면 더하기 대신 곱하기를 해 줘요. 잘 묶어서 합을 가장 크게 만들어요.",
      "각 수는 한 번만 묶을 수 있고, 안 묶은 수는 그대로 더해요. 만들 수 있는 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2 × 3 + 1 - 1 = 6이에요.",
      "5 × 4 + 3 × 2 + 1 + 0 = 27이에요.",
    ],
    easy: "큰 수는 큰 수끼리 곱할수록 이득이에요. 음수도 둘을 곱하면 양수가 되니 끼리끼리 묶어요. 1은 곱해 봐야 손해라 그냥 더해요.",
    steps: [
      "수를 2 이상, 1, 0 이하의 세 무리로 나눠요.",
      "2 이상은 큰 것부터 두 개씩 곱해 더해요.",
      "1은 개수만큼 더해요.",
      "0 이하는 작은 것부터 두 개씩 곱해요. 짝이 없어 남은 수는 그대로 더해요.",
    ],
    mistakes: [
      "0도 음수와 함께 묶어요. 남은 음수 하나를 0과 곱하면 손해가 사라져요.",
    ],
    answer: `def solution(numbers):
    pos = sorted((x for x in numbers if x > 1), reverse=True)
    ones = sum(1 for x in numbers if x == 1)
    neg = sorted(x for x in numbers if x <= 0)
    total = ones
    for i in range(0, len(pos) - 1, 2):
        total += pos[i] * pos[i + 1]
    if len(pos) % 2:
        total += pos[-1]
    for i in range(0, len(neg) - 1, 2):
        total += neg[i] * neg[i + 1]
    if len(neg) % 2:
        total += neg[-1]
    return total
`,
  },
  {
    id: "d7-8",
    input: "-n k; a:temps[n]",
    returns: "int[]",
    params: [
      { name: "temps", desc: "날마다의 기온. 길이는 1 이상 100,000 이하예요." },
      { name: "k", desc: "날수. 1 이상 temps의 길이 이하예요." },
    ],
    story: [
      "수영장에 갈 `k`일을 골라요. 가장 따뜻한 때가 언제 시작하는지도 알아야 표를 사죠.",
      "연속한 `k`일의 기온 합 중 가장 큰 값과 시작하는 날을 `[합, 시작 날]`로 return 하도록 solution 함수를 완성해 주세요. 날은 1부터 세고, 여러 구간이면 가장 먼저 시작하는 것이에요.",
    ],
    examples: [
      "2일째부터 5 + 2 + 8 = 15예요.",
      "모두 -2로 같아서 1일째를 골라요.",
    ],
    easy: "k칸짜리 창문을 한 칸씩 밀어요. 새로 들어온 날을 더하고 빠진 날을 빼면 되니 처음부터 다시 더할 필요가 없어요.",
    steps: [
      "처음 k일의 합을 구해 답으로 두고, 시작 날은 1로 해요.",
      "i번을 볼 때 `temps[i]`를 더하고 `temps[i - k]`를 빼요.",
      "합이 확실히 더 클 때만 답을 바꿔요. 시작 날은 `i - k + 2`예요.",
    ],
    mistakes: [
      "`>=`로 비교하면 합이 같을 때 뒤의 구간으로 바뀌어 틀려요.",
    ],
    answer: `def solution(temps, k):
    n = len(temps)
    total = sum(temps[:k])
    best, start = total, 1
    for i in range(k, n):
        total += temps[i] - temps[i - k]
        if total > best:
            best, start = total, i - k + 2
    return [best, start]
`,
  },
  {
    id: "d7-9",
    input: "-n k; a:numbers[n]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하예요." },
      { name: "k", desc: "창의 길이. 1 이상 numbers의 길이 이하예요." },
    ],
    story: [
      "기차 창문으로 밖을 보면 한 번에 `k`개의 산이 보여요. 창문이 움직일 때마다 보이는 산 중 가장 높은 것을 적어요.",
      "길이 `k`인 창을 왼쪽 끝부터 오른쪽 끝까지 한 칸씩 옮길 때, 자리마다 창 안의 최댓값을 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "처음 세 수 1, 3, -1의 최댓값은 3이에요. 이렇게 여섯 자리를 봐요.",
      "창의 길이가 1이면 수 그대로예요.",
    ],
    easy: "나보다 뒤에 와서 더 큰 사람이 있으면 나는 1등이 될 일이 없어요. 그런 사람은 줄에서 바로 빼도 돼요.",
    steps: [
      "1등 후보의 번호를 `deque`에 담아요. 앞에서 뒤로 갈수록 값이 작아지게 해요.",
      "새 수가 오면 뒤에서부터 새 수 이하인 후보를 빼고 새 번호를 넣어요.",
      "맨 앞 번호가 창 밖으로 나갔으면(`<= i - k`) 빼요.",
      "창이 다 찼을 때부터 맨 앞 후보의 값을 답에 담아요.",
    ],
    mistakes: [
      "값만 담으면 창 밖으로 나갔는지 알 수 없어요. 번호를 담아요.",
    ],
    answer: `from collections import deque

def solution(numbers, k):
    n = len(numbers)
    q = deque()  # 번호를 담고, 값은 앞에서 뒤로 갈수록 작아짐
    out = []
    for i in range(n):
        while q and numbers[q[-1]] <= numbers[i]:
            q.pop()
        q.append(i)
        if q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            out.append(numbers[q[0]])
    return out
`,
  },
  {
    id: "d8-1",
    input: "-n; g:maps{n}",
    returns: "int[]",
    params: [
      { name: "maps", desc: "n × n 지도. 한 줄이 문자열 하나이고 n은 1 이상 25 이하예요." },
    ],
    story: [
      "하늘에서 본 동네 지도예요. 붙어 있는 집들을 한 단지로 묶어 단지마다 집이 몇 채인지 세요.",
      "`maps`에서 \"1\"은 집, \"0\"은 빈 땅이고, 상하좌우로 이어진 집이 한 단지예요. `[단지 수, 집 수…]`를 return 하도록 solution 함수를 완성해 주세요. 집 수는 작은 것부터예요.",
    ],
    examples: [
      "단지가 3개이고 집이 7, 8, 9채예요.",
      "집이 없어서 [0]이에요.",
    ],
    easy: "물감을 떨어뜨리면 이어진 집으로 번져요. 물감을 떨어뜨린 횟수가 단지 수, 번진 칸이 집 수예요.",
    steps: [
      "지도를 한 칸씩 보다가 \"1\"을 만나면 새 단지예요.",
      "그 집에서 BFS로 이어진 집을 모두 찾아 \"0\"으로 지우며 세요. 지우면 두 번 세지 않아요.",
      "센 집 수를 `sizes`에 담고, 끝나면 정렬해요.",
      "맨 앞에 단지 수를 붙여 return 해요.",
    ],
    mistakes: [
      "큐에서 꺼낼 때가 아니라 넣을 때 지워야 같은 집이 두 번 들어가지 않아요.",
    ],
    answer: `from collections import deque

def solution(maps):
    n = len(maps)
    maps = [list(row) for row in maps]
    sizes = []
    for i in range(n):
        for j in range(n):
            if maps[i][j] != "1":
                continue
            maps[i][j] = "0"
            q = deque([(i, j)])
            cnt = 0
            while q:
                r, c = q.popleft()
                cnt += 1
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < n and 0 <= nc < n and maps[nr][nc] == "1":
                        maps[nr][nc] = "0"
                        q.append((nr, nc))
            sizes.append(cnt)
    sizes.sort()
    return [len(sizes)] + sizes
`,
  },
  {
    id: "d8-2",
    input: "n k",
    returns: "int",
    params: [
      { name: "n", desc: "술래의 위치. 0 이상 100,000 이하예요." },
      { name: "k", desc: "친구의 위치. 0 이상 100,000 이하예요." },
    ],
    story: [
      "긴 복도에서 술래잡기를 해요. 술래는 한 칸 걷거나, 지금 번호의 두 배인 곳으로 점프할 수 있어요.",
      "술래가 `n`에서 시작해 1초마다 x - 1, x + 1, 2 × x 중 한 곳으로 가요. `k`에 있는 친구를 찾는 가장 빠른 시간을 return 하도록 solution 함수를 완성해 주세요. 0 ~ 100,000 밖으로는 못 가요.",
    ],
    examples: [
      "5 → 10 → 9 → 18 → 17로 4초예요.",
      "뒤로 한 칸씩 걸어 7초예요.",
    ],
    easy: "1초 뒤에 갈 수 있는 곳, 2초 뒤에 갈 수 있는 곳… 물결이 퍼지듯 넓혀 가다 친구를 만나는 순간이 답이에요.",
    steps: [
      "위치마다 도착 시간을 적을 `dist`를 -1로 채우고 시작 위치만 0으로 해요.",
      "큐에서 꺼낸 위치에서 갈 수 있는 세 곳을 봐요.",
      "범위 안이고 아직 -1이면 `지금 시간 + 1`을 적고 큐에 넣어요.",
      "가장 먼저 적힌 시간이 가장 빠른 시간이에요. `dist[k]`를 return 해요.",
    ],
    mistakes: [
      "이미 간 곳을 다시 넣으면 끝없이 돌아요.",
    ],
    answer: `from collections import deque

def solution(n, k):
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
    return dist[k]
`,
  },
  {
    id: "d8-3",
    input: "n k",
    returns: "int",
    params: [
      { name: "n", desc: "술래의 위치. 0 이상 100,000 이하예요." },
      { name: "k", desc: "친구의 위치. 0 이상 100,000 이하예요." },
    ],
    story: [
      "이번 술래잡기에서는 점프가 순간이동이라 시간이 하나도 안 걸려요!",
      "술래가 `n`에서 시작해요. x - 1이나 x + 1로 걸으면 1초, 2 × x로 순간이동하면 0초예요. `k`에 있는 친구를 찾는 가장 빠른 시간을 return 하도록 solution 함수를 완성해 주세요. 0 ~ 100,000 밖으로는 못 가요.",
    ],
    examples: [
      "5 → 4(1초) → 8 → 16 → 17(1초)로 2초예요.",
      "3 → 6 → 12 → 24로 순간이동만 해서 0초예요.",
    ],
    easy: "공짜로 갈 수 있는 곳은 새치기를 시켜 줘요. 그러면 언제나 시간이 적은 곳부터 보게 돼요.",
    steps: [
      "`dist`를 아주 큰 수로 채우고 시작 위치만 0으로 해요.",
      "더 빨리 갈 수 있으면 시간을 고쳐요.",
      "0초로 간 곳은 `appendleft`로 줄 맨 앞에, 1초로 간 곳은 `append`로 맨 뒤에 넣어요.",
      "큐가 비면 `dist[k]`를 return 해요. 이런 방법을 0-1 BFS라고 해요.",
    ],
    mistakes: [
      "보통 BFS는 이동 횟수를 줄여요. 여기서는 시간이 다르니 그대로 쓰면 틀려요.",
    ],
    answer: `from collections import deque

def solution(n, k):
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
    return dist[k]
`,
  },
  {
    id: "d8-4",
    input: "-t; @t; n; start[2]; end[2]",
    returns: "int",
    params: [
      { name: "n", desc: "체스판 한 변의 길이. 4 이상 300 이하예요." },
      { name: "start", desc: "출발 칸 [행, 열]. 0부터 세요." },
      { name: "end", desc: "도착 칸 [행, 열]. 0부터 세요." },
    ],
    story: [
      "체스의 나이트는 한쪽으로 두 칸, 옆으로 한 칸 뛰어요. 목표까지 몇 번이면 갈 수 있을까요?",
      "`n` × `n` 체스판에서 나이트가 `start`에서 `end`까지 가는 최소 이동 횟수를 return 하도록 solution 함수를 완성해 주세요. 한 번에 (±1, ±2)나 (±2, ±1)만큼 움직여요.",
    ],
    examples: [
      "(0, 0)에서 (7, 0)까지는 5번, 더 큰 판의 (30, 50)까지는 28번이에요. 출발과 도착이 같으면 0번이에요.",
    ],
    easy: "미로 찾기와 똑같아요. 상하좌우 네 방향 대신 나이트의 여덟 방향으로 퍼질 뿐이에요.",
    steps: [
      "여덟 방향의 움직임을 미리 적어 둬요.",
      "출발 칸의 거리를 0으로 적고 큐에 넣어요.",
      "꺼낸 칸에서 여덟 곳을 보고, 판 안이고 처음 가는 칸이면 거리 + 1을 적어요.",
      "도착 칸의 거리를 return 해요.",
    ],
    mistakes: [],
    answer: `from collections import deque

MOVES = ((1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2))

def solution(n, start, end):
    sr, sc = start
    er, ec = end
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
    return dist[er][ec]
`,
  },
  {
    id: "d8-5",
    input: "-t; @t; n -e; edges{e}(ii)",
    returns: "bool",
    params: [
      { name: "n", desc: "사람 수. 2 이상 20,000 이하예요." },
      { name: "edges", desc: "다른 팀이어야 하는 두 사람 [u, v]의 리스트. 길이는 1 이상 50,000 이하예요." },
    ],
    story: [
      "체육대회에서 청팀과 백팀을 나눠요. 그런데 사이가 나쁜 두 사람은 꼭 다른 팀이어야 한대요.",
      "1번부터 `n`번까지 두 팀으로 나눠 `edges`의 두 사람이 모두 다른 팀이 되게 할 수 있으면 True, 없으면 False를 return 하도록 solution 함수를 완성해 주세요. 이런 그래프를 이분 그래프라고 해요.",
    ],
    examples: [
      "첫 번째는 {1, 2}와 {3}으로 나눌 수 있어요. 두 번째는 2, 3, 4가 서로 다른 팀이어야 해서 두 팀으로는 안 돼요.",
    ],
    easy: "한 명에게 파랑을 주면 옆 사람은 하양, 그 옆은 파랑… 이렇게 칠하다가 이웃과 색이 같아지면 실패예요.",
    steps: [
      "아직 색이 없는 사람에게 1을 칠하고 큐에 넣어요.",
      "꺼낸 사람의 이웃에 색이 없으면 반대 색(-1을 곱한 색)을 칠해요.",
      "이웃이 이미 나와 같은 색이면 나눌 수 없어요. 바로 False예요.",
      "사람들이 여러 무리로 떨어져 있을 수 있으니 모든 사람을 확인해요. 문제가 없으면 True예요.",
    ],
    mistakes: [
      "1번에서만 시작하면 떨어진 무리를 확인하지 못해요.",
    ],
    answer: `from collections import deque

def solution(n, edges):
    adj = [[] for _ in range(n + 1)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)

    color = [0] * (n + 1)
    for s in range(1, n + 1):
        if color[s]:
            continue
        color[s] = 1
        q = deque([s])
        while q:
            x = q.popleft()
            for y in adj[x]:
                if color[y] == 0:
                    color[y] = -color[x]
                    q.append(y)
                elif color[y] == color[x]:
                    return False
    return True
`,
  },
  {
    id: "d8-6",
    input: "-n -m; g:maps{n,m}",
    returns: "int",
    params: [
      { name: "maps", desc: "미로의 한 줄이 문자열 하나예요. 가로와 세로는 각각 50 이하예요." },
    ],
    story: [
      "방 탈출 게임이에요. 문을 지나려면 맞는 열쇠를 먼저 주워야 해요.",
      "`maps`에서 \"0\"은 출발, \"1\"은 출구, \".\"은 빈칸, \"#\"은 벽이에요. 소문자 a~f는 열쇠, 대문자 A~F는 같은 글자의 열쇠가 있어야 지나는 문이에요. 열쇠는 계속 쓸 수 있어요. 출구까지의 최소 이동 횟수를 return 하도록 solution 함수를 완성해 주세요. 갈 수 없으면 -1이에요.",
    ],
    examples: [
      "왼쪽으로 가서 열쇠 f를 줍고(1번), 오른쪽 끝까지 6번 더 가요.",
      "열쇠 a가 없어서 문 A를 지날 수 없어요.",
    ],
    easy: "같은 칸이라도 열쇠를 가진 나와 안 가진 나는 달라요. ‘위치 + 가진 열쇠’를 한 묶음으로 봐요.",
    steps: [
      "가진 열쇠를 여섯 칸짜리 스위치(비트)로 적어요. a가 있으면 1, b는 2, c는 4를 더한 수예요.",
      "`seen[행][열][열쇠]`로 방문을 확인해요. 새 열쇠를 얻으면 왔던 길도 다시 갈 수 있어요.",
      "열쇠 칸이면 스위치를 켜고, 문 칸이면 맞는 스위치가 켜져 있는지 봐요.",
      "BFS로 가장 먼저 출구에 닿았을 때의 횟수를 return 해요.",
    ],
    mistakes: [
      "위치만으로 방문을 확인하면, 열쇠를 줍고 되돌아가는 길이 막혀요.",
    ],
    answer: `from collections import deque

def solution(maps):
    n, m = len(maps), len(maps[0])
    for i in range(n):
        for j in range(m):
            if maps[i][j] == "0":
                sr, sc = i, j
    seen = [[[False] * 64 for _ in range(m)] for _ in range(n)]
    seen[sr][sc][0] = True
    q = deque([(sr, sc, 0, 0)])
    ans = -1
    while q:
        r, c, keys, d = q.popleft()
        if maps[r][c] == "1":
            ans = d
            break
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if not (0 <= nr < n and 0 <= nc < m):
                continue
            ch = maps[nr][nc]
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
    return ans
`,
  },
  {
    id: "d8-7",
    input: "-n -m; g:ice{n,m}(*)",
    returns: "int",
    params: [
      { name: "ice", desc: "높이 지도. 가로와 세로는 각각 3 이상 60 이하, 높이는 0 이상 10 이하예요. 테두리는 모두 0이고 처음에는 한 덩어리예요." },
    ],
    story: [
      "바다 위 빙산이 해마다 녹아요. 언제 두 조각으로 갈라질까요?",
      "`ice`에는 칸마다 빙산의 높이가 있고 0은 바다예요. 1년마다 상하좌우에 닿은 바다 칸 수만큼 모든 칸이 동시에 낮아져요(0보다 낮아지지 않아요). 처음으로 두 덩어리 이상이 되는 것이 몇 년 뒤인지 return 하도록 solution 함수를 완성해 주세요. 다 녹을 때까지 안 갈라지면 0이에요.",
    ],
    examples: [
      "2년이 지나면 처음으로 갈라져요.",
      "한 칸뿐이라 갈라지지 않고 녹아요.",
    ],
    easy: "매년 두 가지 일을 해요. ① 몇 덩어리인지 센다 ② 녹인다. 갈라질 때까지 되풀이해요.",
    steps: [
      "덩어리 수는 BFS로 세요. 아직 안 본 빙산을 만나면 1 늘리고, 이어진 칸을 모두 표시해요.",
      "2개 이상이면 지난 햇수를, 0개면 0을 return 해요.",
      "녹는 양을 다른 표 `melt`에 먼저 모두 적어요.",
      "그다음 한꺼번에 빼요. 그래야 ‘동시에’ 녹아요.",
    ],
    mistakes: [
      "한 칸씩 바로 녹이면, 방금 0이 된 칸을 바다로 잘못 세요.",
    ],
    answer: `from collections import deque

def solution(ice):
    n, m = len(ice), len(ice[0])
    D = ((1, 0), (-1, 0), (0, 1), (0, -1))

    def pieces():
        seen = [[False] * m for _ in range(n)]
        cnt = 0
        for i in range(n):
            for j in range(m):
                if ice[i][j] and not seen[i][j]:
                    cnt += 1
                    seen[i][j] = True
                    q = deque([(i, j)])
                    while q:
                        r, c = q.popleft()
                        for dr, dc in D:
                            nr, nc = r + dr, c + dc
                            if ice[nr][nc] and not seen[nr][nc]:
                                seen[nr][nc] = True
                                q.append((nr, nc))
        return cnt

    year = 0
    while True:
        k = pieces()
        if k >= 2:
            return year
        if k == 0:
            return 0
        melt = [[0] * m for _ in range(n)]
        for i in range(1, n - 1):
            for j in range(1, m - 1):
                if ice[i][j]:
                    melt[i][j] = sum(1 for dr, dc in D if ice[i + dr][j + dc] == 0)
        for i in range(n):
            for j in range(m):
                if melt[i][j]:
                    ice[i][j] = max(0, ice[i][j] - melt[i][j])
        year += 1
`,
  },
  {
    id: "d8-8",
    input: "-n -m k; g:board{n,m}",
    returns: "str[]",
    params: [
      { name: "board", desc: "판의 한 줄이 문자열 하나예요. 대문자는 블록, \".\"은 빈칸이고 가로와 세로는 50 이하예요." },
      { name: "k", desc: "터지는 데 필요한 블록 수. 2 이상 10 이하예요." },
    ],
    story: [
      "같은 색 블록이 모이면 펑! 터지는 퍼즐 게임을 만들어요.",
      "먼저 모든 블록이 아래로 떨어져요. 그다음 상하좌우로 이어진 같은 색 블록이 `k`개 이상인 덩어리를 모두 동시에 터뜨려요. 터질 것이 없을 때까지 되풀이하고, 한 번이라도 터진 것을 한 라운드로 세요.",
      "첫 번째에 \"라운드 수 터진 블록 수\"(공백으로 구분한 문자열), 이어서 마지막 판을 한 줄씩 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "G 세 개가 이어져 한 번 터져요. 그 뒤에는 터질 것이 없어요.",
      "가운데 R이 한 칸 떨어지면 R 세 개가 흩어져 터지지 않아요.",
    ],
    easy: "떨어뜨리기, 찾기, 터뜨리기 세 동작을 함수로 나눠 만들고 차례로 불러요.",
    steps: [
      "떨어뜨리기: 열마다 블록만 모으고, 모자란 만큼 위쪽을 \".\"으로 채워요.",
      "찾기: BFS로 같은 색 덩어리를 모으고, k개 이상이면 터질 목록 `boom`에 넣어요.",
      "터뜨리기: 목록이 비었으면 끝이에요. 아니면 라운드와 개수를 더하고 모두 \".\"으로 바꿔요.",
      "끝나면 첫 줄의 문자열과 판을 합쳐 return 해요.",
    ],
    mistakes: [
      "찾자마자 터뜨리면 동시에 터져야 할 다른 덩어리를 잘못 볼 수 있어요. 목록에 모았다가 한꺼번에 터뜨려요.",
    ],
    answer: `from collections import deque

def solution(board, k):
    n, m = len(board), len(board[0])
    board = [list(row) for row in board]

    def fall():
        for c in range(m):
            col = [board[r][c] for r in range(n) if board[r][c] != "."]
            col = ["."] * (n - len(col)) + col
            for r in range(n):
                board[r][c] = col[r]

    def group(sr, sc, seen):
        q = deque([(sr, sc)])
        seen[sr][sc] = True
        cells = [(sr, sc)]
        while q:
            r, c = q.popleft()
            for nr, nc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
                if 0 <= nr < n and 0 <= nc < m and not seen[nr][nc] and board[nr][nc] == board[r][c]:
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
                if board[r][c] != "." and not seen[r][c]:
                    cells = group(r, c, seen)
                    if len(cells) >= k:
                        boom += cells
        if not boom:
            break
        rounds += 1
        popped += len(boom)
        for r, c in boom:
            board[r][c] = "."
    return [f"{rounds} {popped}"] + ["".join(row) for row in board]
`,
  },
  {
    id: "d9-1",
    input: "-n; scores{n}/i",
    returns: "int",
    params: [
      { name: "scores", desc: "칸마다의 점수. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "계단마다 적힌 점수를 모으며 올라가요. 욕심내서 세 칸을 연달아 밟으면 미끄러져요!",
      "한 번에 한 칸이나 두 칸씩 오르고 밟은 칸의 점수를 얻어요. 연속한 세 칸을 모두 밟을 수 없고 마지막 칸은 꼭 밟아야 해요. 얻을 수 있는 점수의 최댓값을 return 하도록 solution 함수를 완성해 주세요. 출발점은 칸이 아니에요.",
    ],
    examples: [
      "1, 2, 4, 6번째 칸을 밟아 10 + 20 + 25 + 20 = 75예요.",
      "한 칸뿐이라 7이에요.",
    ],
    easy: "칸마다 쪽지 두 장을 써요. ‘바로 앞 칸도 밟고 왔을 때’와 ‘앞 칸을 건너뛰고 왔을 때’의 최고 점수예요.",
    steps: [
      "`one[i]`는 앞 칸도 밟은 경우예요. 세 칸 연속이 안 되니 앞 칸은 건너뛰고 온 것이어야 해요. `two[i - 1] + 점수`예요.",
      "`two[i]`는 앞 칸을 건너뛴 경우예요. 두 칸 전의 두 쪽지 중 큰 값에 점수를 더해요.",
      "1번부터 끝까지 채워요.",
      "마지막 칸의 두 값 중 큰 것을 return 해요.",
    ],
    mistakes: [
      "앞 칸의 최댓값만 하나 적으면 몇 칸을 연달아 밟았는지 알 수 없어요.",
    ],
    answer: `def solution(scores):
    n = len(scores)
    s = [0] + scores
    # one[i]: i를 밟았고 i-1도 밟음, two[i]: i를 밟았고 i-1은 건너뜀
    one = [0] * (n + 1)
    two = [0] * (n + 1)
    for i in range(1, n + 1):
        one[i] = two[i - 1] + s[i]
        two[i] = (max(one[i - 2], two[i - 2]) if i >= 2 else 0) + s[i]
    return max(one[n], two[n])
`,
  },
  {
    id: "d9-2",
    input: "-n; rows:triangle{n}(*)",
    returns: "int",
    params: [
      { name: "triangle", desc: "숫자 삼각형. i번째 줄에는 수가 i개 있고, 높이는 1 이상 500 이하예요." },
    ],
    story: [
      "피라미드 꼭대기에서 미끄럼틀을 타고 내려오며 숫자를 모아요.",
      "맨 위에서 시작해 바로 아래 칸이나 그 오른쪽 칸으로만 내려가요. 지난 수의 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "7 → 3 → 8 → 7 → 5로 30이에요.",
      "한 칸뿐이에요.",
    ],
    easy: "위에서 보면 갈림길이 많지만, 아래에서 올라오면 매번 두 칸 중 큰 것만 고르면 돼요.",
    steps: [
      "맨 아랫줄을 `best`로 시작해요. 그 칸에서 끝까지 갈 때의 최대 합이라는 뜻이에요.",
      "한 줄 위의 칸은 `자기 수 + 아래 두 칸 중 큰 best`예요.",
      "맨 위까지 되풀이하면 `best`에 값이 하나 남아요. 그것이 답이에요.",
    ],
    mistakes: [
      "당장 큰 수만 따라 내려가면 나중의 더 큰 수를 놓쳐요.",
    ],
    answer: `def solution(triangle):
    n = len(triangle)
    best = triangle[-1][:]
    for i in range(n - 2, -1, -1):
        best = [triangle[i][j] + max(best[j], best[j + 1]) for j in range(i + 1)]
    return best[0]
`,
  },
  {
    id: "d9-3",
    input: "-n k; coins{n}/i",
    returns: "int",
    params: [
      { name: "coins", desc: "서로 다른 동전 금액. 길이는 1 이상 100 이하예요." },
      { name: "k", desc: "만들 금액. 1 이상 10,000 이하예요." },
    ],
    story: [
      "자판기에 딱 `k`원을 넣으려고 해요. 동전을 섞는 방법은 몇 가지일까요?",
      "동전은 종류마다 얼마든지 쓸 수 있어요. `k`원을 만드는 방법의 수를 1,000,000,007로 나눈 나머지를 return 하도록 solution 함수를 완성해 주세요. 쓴 동전이 같으면 순서가 달라도 같은 방법이에요.",
    ],
    examples: [
      "1, 2, 5원으로 10원을 만드는 방법은 10가지예요.",
      "2원과 4원으로는 홀수를 못 만들어요.",
    ],
    easy: "동전을 한 종류씩 꺼내 놓아요. 새 동전이 나올 때마다 ‘이 동전을 하나 더 쓰는 방법’을 보태요.",
    steps: [
      "`dp[x]`를 x원을 만드는 방법의 수로 정해요. 0원은 아무것도 안 쓰는 1가지예요.",
      "동전 `c`를 하나 꺼내, `c`원부터 `k`원까지 `dp[x] += dp[x - c]`를 해요.",
      "모든 동전으로 되풀이하고 `dp[k]`를 return 해요.",
    ],
    mistakes: [
      "금액을 바깥 반복문에 두면 1 + 2와 2 + 1을 다른 방법으로 세요. 동전이 바깥이에요.",
    ],
    answer: `def solution(coins, k):
    MOD = 1_000_000_007
    dp = [1] + [0] * k
    for c in coins:
        for x in range(c, k + 1):
            dp[x] = (dp[x] + dp[x - c]) % MOD
    return dp[k]
`,
  },
  {
    id: "d9-4",
    input: "-n -m; g:maps{n,m}",
    returns: "int",
    params: [
      { name: "maps", desc: "땅의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 500 이하예요." },
    ],
    story: [
      "빈 땅에 가장 큰 정사각형 수영장을 짓고 싶어요. \"1\"은 지을 수 있는 칸, \"0\"은 못 짓는 칸이에요.",
      "\"1\"로만 된 가장 큰 정사각형의 넓이를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "가운데에 2 × 2 정사각형이 있어요.",
      "지을 수 있는 칸이 없어요.",
    ],
    easy: "칸마다 ‘나를 오른쪽 아래 꼭짓점으로 하는 정사각형이 얼마나 커?’를 적어요. 왼쪽, 위, 대각선 이웃이 도와준 만큼만 커져요.",
    steps: [
      "\"0\"인 칸은 0이에요.",
      "\"1\"인 칸은 위, 왼쪽, 왼쪽 위 세 값 중 가장 작은 값 + 1이에요.",
      "바로 윗줄만 있으면 되니 `prev`와 `cur` 두 줄만 써요.",
      "가장 큰 한 변의 길이를 제곱해 return 해요.",
    ],
    mistakes: [
      "길이가 아니라 넓이를 물어요. 마지막에 제곱하는 걸 잊지 마세요.",
    ],
    answer: `def solution(maps):
    m = len(maps[0])
    prev = [0] * (m + 1)
    best = 0
    for row in maps:
        cur = [0] * (m + 1)
        for j in range(1, m + 1):
            if row[j - 1] == "1":
                v = min(prev[j], cur[j - 1], prev[j - 1]) + 1
                cur[j] = v
                if v > best:
                    best = v
        prev = cur
    return best * best
`,
  },
  {
    id: "d9-5",
    input: "s/s",
    returns: "int",
    params: [
      { name: "s", desc: "영어 소문자 문자열. 길이는 1 이상 1,500 이하예요." },
    ],
    story: [
      "긴 글자 띠를 가위로 잘라 모든 조각이 거꾸로 읽어도 같은 말(회문)이 되게 해요. 되도록 적게 자르고 싶어요.",
      "`s`를 회문으로만 나눌 때 조각 개수의 최솟값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "a와 baab 두 조각이면 돼요.",
      "겹치는 글자가 없어 한 글자씩 다섯 조각이에요.",
    ],
    easy: "마지막 조각을 어디서 자를지만 생각해요. 마지막 조각이 회문이면, 답은 ‘그 앞부분의 답 + 1’이에요.",
    steps: [
      "먼저 i번부터 j번까지가 회문인지 표 `pal`에 모두 적어요. 양 끝이 같고 안쪽도 회문이면 회문이에요.",
      "안쪽을 먼저 알아야 하니 i를 뒤에서부터 채워요.",
      "`cut[j]`를 앞의 j글자를 나누는 최소 조각 수로 정해요.",
      "i부터 j - 1까지가 회문이면 `cut[i] + 1`과 비교해 작은 값을 남겨요.",
    ],
    mistakes: [
      "앞에서부터 가장 긴 회문을 자르는 방법은 틀려요. abaab에서 aba를 먼저 자르면 세 조각이 돼요.",
    ],
    answer: `def solution(s):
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
    return cut[n]
`,
  },
  {
    id: "d9-6",
    input: "-n; c:cost{n}(iii)",
    returns: "int",
    params: [
      { name: "cost", desc: "집마다의 색칠 비용. 길이는 2 이상 1,000 이하예요." },
    ],
    story: [
      "호수를 빙 둘러 집들이 있어요. 옆집과 색이 다르게 칠하면서 페인트값을 아끼고 싶어요.",
      "집마다 `[빨강, 초록, 파랑]`으로 칠하는 비용이 `cost`에 있어요. 이웃한 두 집은 색이 달라야 하고, 첫 집과 마지막 집도 이웃이에요. 모두 칠하는 최소 비용을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "초록 40, 파랑 57, 빨강 13으로 110이에요.",
      "빨강과 초록을 번갈아 칠하면 4예요.",
    ],
    easy: "둥글게 이어진 게 문제죠? 첫 집의 색을 미리 정해 버리면 한 줄로 선 집과 똑같아져요.",
    steps: [
      "첫 집의 색을 빨강, 초록, 파랑으로 정하고 각각 풀어요.",
      "정하지 않은 색은 아주 큰 수로 막아 두면 고르지 않아요.",
      "다음 집부터는 `내 비용 + 앞집의 다른 두 색 중 작은 값`이에요.",
      "마지막 집은 첫 집과 다른 색만 봐요. 세 경우 중 가장 작은 값을 return 해요.",
    ],
    mistakes: [
      "첫 집을 고정하지 않으면 마지막 집과 색이 같아져도 알 수 없어요.",
    ],
    answer: `def solution(cost):
    n = len(cost)
    INF = float("inf")
    best = INF
    for first in range(3):
        dp = [cost[0][k] if k == first else INF for k in range(3)]
        for i in range(1, n):
            dp = [cost[i][k] + min(dp[(k + 1) % 3], dp[(k + 2) % 3]) for k in range(3)]
        best = min(best, min(dp[k] for k in range(3) if k != first))
    return best
`,
  },
  {
    id: "d9-7",
    input: "-n; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "며칠 동안 이어서 게임을 해 점수를 모아요. 망친 날 하루는 없던 일로 해 준대요!",
      "연속한 구간을 골라 합을 구해요. 구간에서 수를 하나까지 빼도 돼요. 만들 수 있는 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요. 수는 하나 이상 남아야 해요.",
    ],
    examples: [
      "10부터 21까지 골라 -35를 빼면 54예요.",
      "모두 음수라 가장 큰 -2 하나를 골라요.",
    ],
    easy: "‘찬스를 아직 안 쓴 나’와 ‘이미 쓴 나’ 두 명이 함께 걸어가요.",
    steps: [
      "`keep`은 지금 수에서 끝나고 아직 안 뺀 최대 합이에요. 이어 가거나 새로 시작해요.",
      "`drop`은 이미 하나를 뺀 최대 합이에요. 예전에 뺐으면 지금 수를 더하고, 지금 수를 빼면 바로 앞의 `keep`이에요.",
      "수를 볼 때마다 두 값을 고치고 가장 큰 값을 기억해요.",
    ],
    mistakes: [
      "`drop`을 먼저 계산해야 해요. `keep`을 먼저 고치면 앞의 값이 사라져요.",
    ],
    answer: `def solution(numbers):
    keep = numbers[0]          # i에서 끝나는 구간, 아직 안 뺌
    drop = -float("inf")  # i에서 끝나는 구간, 하나 뺌
    best = numbers[0]
    for x in numbers[1:]:
        drop = max(drop + x, keep)
        keep = max(keep + x, x)
        best = max(best, keep, drop)
    return best
`,
  },
  {
    id: "d9-8",
    input: "s/s; -m; words{m}",
    returns: "int",
    params: [
      { name: "s", desc: "소문자 문자열. 길이는 1 이상 5,000 이하예요." },
      { name: "words", desc: "사전에 있는 단어. 길이는 1 이상 100 이하, 단어는 10글자 이하예요." },
    ],
    story: [
      "문자 메시지에서 띄어쓰기가 사라졌어요. \"icecreamcake\"는 어디서 띄어야 할까요?",
      "`s`를 `words`의 단어로만 빈틈없이 나눌 때 필요한 단어 수의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 단어는 여러 번 써도 되고, 나눌 수 없으면 -1이에요.",
    ],
    examples: [
      "icecream + cake로 2개예요.",
      "ab 뒤의 cd도, abc 뒤의 d도 사전에 없어요.",
    ],
    easy: "앞에서부터 ‘여기까지 나누려면 단어가 몇 개 필요해?’를 적어 가요. 마지막 단어만 떼어 보면 앞부분의 답은 이미 적혀 있어요.",
    steps: [
      "`dp[i]`를 앞의 i글자를 나누는 최소 단어 수로 정해요. `dp[0]`은 0이에요.",
      "i에서 끝나는 마지막 단어를 길이 1~10으로 떼어 봐요.",
      "그 조각이 사전에 있으면 `dp[i - size] + 1`과 비교해 작은 값을 남겨요.",
      "끝까지 못 나누면 아주 큰 수 그대로예요. 그때는 -1을 return 해요.",
    ],
    mistakes: [
      "단어를 리스트로 두면 찾을 때마다 전부 봐요. `set`으로 바꿔요.",
    ],
    answer: `def solution(s, words):
    words = set(words)
    INF = float("inf")
    n = len(s)
    dp = [0] + [INF] * n  # dp[i]: 앞 i글자를 나누는 최소 단어 수
    for i in range(1, n + 1):
        for size in range(1, min(10, i) + 1):
            if dp[i - size] + 1 < dp[i] and s[i - size:i] in words:
                dp[i] = dp[i - size] + 1
    return dp[n] if dp[n] < INF else -1
`,
  },
  {
    id: "d10-1",
    input: "n -m k x; roads{m}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "도시 수. 2 이상 100,000 이하예요." },
      { name: "roads", desc: "일방통행 길 [a, b]의 리스트. 길이는 1 이상 200,000 이하예요." },
      { name: "k", desc: "원하는 최단 거리예요. 1 이상 n 이하예요." },
      { name: "x", desc: "출발 도시예요." },
    ],
    story: [
      "배달 기사가 딱 `k`번 길을 건너야 닿는 도시에만 쿠폰을 뿌려요.",
      "도시는 1번부터 `n`번까지이고 `roads`의 `[a, b]`는 a에서 b로만 가는 길이에요. `x`에서 최단 거리가 정확히 `k`인 도시를 작은 번호부터 담아 return 하도록 solution 함수를 완성해 주세요. 없으면 [-1]이에요.",
    ],
    examples: [
      "4번만 2번 건너 닿아요. 3번은 1번에서 바로 갈 수 있어 거리가 1이에요.",
      "모두 거리가 1이라 거리 2인 도시가 없어요.",
    ],
    easy: "출발점에서 물결이 한 칸씩 퍼져요. k번째 물결이 닿은 도시를 찾으면 돼요.",
    steps: [
      "도시마다 갈 수 있는 곳을 적어요. 한 방향이니 한쪽에만 적어요.",
      "BFS로 도시마다 최단 거리를 구해요.",
      "거리가 `k`인 도시를 번호 순서로 모아요. 비었으면 [-1]이에요.",
    ],
    mistakes: [
      "양방향으로 적으면 갈 수 없는 길로 가게 돼요.",
    ],
    answer: `from collections import deque

def solution(n, roads, k, x):
    adj = [[] for _ in range(n + 1)]
    for a, b in roads:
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
    return ans if ans else [-1]
`,
  },
  {
    id: "d10-2",
    input: "n -m; roads{m}(iii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "도시 수. 2 이상 20,000 이하예요." },
      { name: "roads", desc: "도로 [a, b, w]의 리스트. 길이는 60,000 이하이고 모든 도시가 이어져 있어요." },
    ],
    story: [
      "학교 가는 가장 빠른 길이 여러 개래요. 몇 가지나 될까요?",
      "`roads`의 `[a, b, w]`는 a와 b를 잇는 길이 `w`의 양방향 도로예요. 1번에서 `n`번까지 `[최단 거리, 최단 거리로 가는 경로 수]`를 return 하도록 solution 함수를 완성해 주세요. 경로 수는 1,000,000,007로 나눈 나머지예요.",
    ],
    examples: [
      "1 → 2 → 4와 1 → 3 → 4가 거리 2로 가장 짧아요.",
      "1에서 3으로 바로 가는 길 하나뿐이에요.",
    ],
    easy: "최단 거리를 적는 칸 옆에 ‘여기까지 오는 가장 빠른 방법의 수’ 칸을 하나 더 두는 거예요.",
    steps: [
      "가까운 도시부터 확정하는 다익스트라를 써요. 힙에서 가장 가까운 도시를 꺼내요.",
      "더 짧은 길을 찾으면 거리를 고치고, 방법 수는 앞 도시의 것을 그대로 가져와요.",
      "거리가 똑같은 길을 찾으면 방법 수를 더해요.",
      "`[dist[n], ways[n]]`을 return 해요.",
    ],
    mistakes: [
      "더 짧은 길을 찾았을 때 방법 수를 더하면 안 돼요. 예전 길은 이제 가장 빠른 길이 아니에요.",
    ],
    answer: `import heapq

def solution(n, roads):
    MOD = 1_000_000_007
    adj = [[] for _ in range(n + 1)]
    for a, b, w in roads:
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
    return [dist[n], ways[n]]
`,
  },
  {
    id: "d10-3",
    input: "n -m; rules{m}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "작업 수. 1 이상 30,000 이하예요." },
      { name: "rules", desc: "규칙 [a, b]의 리스트. 길이는 0 이상 100,000 이하이고, 가능한 순서가 항상 있어요." },
    ],
    story: [
      "양말을 신기 전에 신발을 신을 수는 없죠? 해야 할 일의 순서를 정해요.",
      "작업이 1번부터 `n`번까지 있고 `rules`의 `[a, b]`는 a를 b보다 먼저 해야 한다는 뜻이에요. 규칙을 지키는 순서 중 사전 순서로 가장 앞서는 것을 return 하도록 solution 함수를 완성해 주세요. 작은 번호가 앞에 올수록 앞서요.",
    ],
    examples: [
      "처음에 할 수 있는 일은 3과 4예요. 3을 하면 1도 할 수 있어 3, 1, 4, 2예요.",
      "처음에는 2와 3이 가능해요. 5를 끝내야 1과 4를 할 수 있어요.",
    ],
    easy: "‘지금 할 수 있는 일’ 중에서 번호가 가장 작은 것을 하나씩 해치워요.",
    steps: [
      "작업마다 먼저 해야 할 일이 몇 개 남았는지 `indeg`에 적어요.",
      "0개인 작업은 지금 할 수 있어요. 힙에 넣어요.",
      "힙에서 가장 작은 번호를 꺼내 답에 담고, 뒤에 이어진 작업의 남은 수를 1씩 줄여요.",
      "0이 된 작업은 힙에 넣어요. 이런 방법을 위상 정렬이라고 해요.",
    ],
    mistakes: [
      "처음부터 번호 순서로 정렬하면 규칙을 어길 수 있어요.",
    ],
    answer: `import heapq

def solution(n, rules):
    adj = [[] for _ in range(n + 1)]
    indeg = [0] * (n + 1)
    for a, b in rules:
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
    return order
`,
  },
  {
    id: "d10-4",
    input: "n -m; roads{m}(iii)",
    returns: "int",
    params: [
      { name: "n", desc: "집의 수. 2 이상 50,000 이하예요." },
      { name: "roads", desc: "길 [a, b, c]의 리스트. 길이는 150,000 이하이고 처음에는 모든 집이 이어져 있어요." },
    ],
    story: [
      "마을이 너무 커져서 두 마을로 나누기로 했어요. 길은 유지비가 드니 꼭 필요한 것만 남겨요.",
      "`roads`의 `[a, b, c]`는 a와 b를 잇는 유지비 `c`의 길이에요. 마을을 둘로 나누되, 같은 마을 안의 집끼리는 남은 길로 이어져야 해요. 남은 길의 유지비 합의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 마을마다 집이 하나 이상 있어야 해요.",
    ],
    examples: [
      "모두 잇는 가장 싼 길들에서 가장 비싼 길 하나를 빼면 8이에요.",
      "두 집을 한 채씩 나누면 길이 필요 없어요.",
    ],
    easy: "먼저 모든 집을 가장 싸게 이어요. 그다음 쓴 길 중 제일 비싼 것 하나를 끊으면 딱 두 마을이 돼요.",
    steps: [
      "길을 싼 것부터 정렬해요.",
      "두 집이 아직 이어지지 않았을 때만 그 길을 골라요. 이어졌는지는 유니온 파인드로 확인해요. 이 방법을 크루스칼이라고 해요.",
      "싼 것부터 고르니 마지막에 고른 길이 가장 비싸요.",
      "전체 합에서 마지막 길의 유지비를 빼고 return 해요.",
    ],
    mistakes: [],
    answer: `def solution(n, roads):
    edges = sorted(roads, key=lambda e: e[2])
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
    return total - biggest
`,
  },
  {
    id: "d10-5",
    input: "-t; @t; n -m -w; roads{m}(iii); holes{w}(iii)",
    returns: "bool",
    params: [
      { name: "n", desc: "지점 수. 1 이상 300 이하예요." },
      { name: "roads", desc: "도로의 리스트. 길이는 1 이상 2,000 이하예요." },
      { name: "holes", desc: "웜홀의 리스트. 길이는 0 이상 20 이하예요." },
    ],
    story: [
      "웜홀을 지나면 시간이 거꾸로 흘러요. 한 바퀴 돌고 왔더니 출발하기 전이라면?",
      "`roads`의 `[s, e, t]`는 지나는 데 t초가 걸리는 양방향 도로이고, `holes`의 `[s, e, t]`는 s에서 e로 가면 시간이 t초 거꾸로 가는 일방통행 웜홀이에요. 어떤 지점에서 출발해 돌아왔을 때 출발 시각보다 이전일 수 있으면 True, 아니면 False를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "첫 번째는 어떻게 돌아도 시간이 줄지 않아요. 두 번째는 1 → 2 → 3 → 1로 3 + 4 - 8 = -1초예요.",
    ],
    easy: "돌 때마다 시간이 줄어드는 고리가 있으면, 계속 돌수록 끝없이 줄어요. 줄어드는 게 멈추지 않는지 보면 돼요.",
    steps: [
      "도로는 양방향이니 두 번, 웜홀은 시간에 `-`를 붙여 한 번 담아요.",
      "어디서 출발해도 되니 모든 거리를 0으로 시작해요.",
      "모든 길을 보며 더 짧아지면 고치는 일을 n번 되풀이해요. 이 방법을 벨만-포드라고 해요.",
      "고친 것이 없으면 고리가 없는 거예요. n번째에도 또 줄어들면 고리가 있어요.",
    ],
    mistakes: [
      "거리를 1번만 0으로 두면 1번에서 갈 수 없는 고리를 놓쳐요.",
    ],
    answer: `def solution(n, roads, holes):
    edges = []
    for s, e, t in roads:
        edges.append((s, e, t))
        edges.append((e, s, t))
    for s, e, t in holes:
        edges.append((s, e, -t))

    dist = [0] * (n + 1)  # 모든 지점에서 동시에 출발한 것처럼 0으로 시작
    for _ in range(n):
        changed = False
        for s, e, t in edges:
            if dist[s] + t < dist[e]:
                dist[e] = dist[s] + t
                changed = True
        if not changed:
            return False
    return True
`,
  },
  {
    id: "d10-6",
    input: "n -m; lines{m}(ii)",
    returns: "int",
    params: [
      { name: "n", desc: "점의 수. 2 이상 100,000 이하예요." },
      { name: "lines", desc: "이을 두 점 [a, b]의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "점을 선으로 잇는 놀이를 해요. 선을 긋다가 처음으로 빙 도는 고리가 생기는 사람이 져요.",
      "`lines`의 두 점을 차례로 이을 때 처음 고리를 만든 선이 몇 번째인지 return 하도록 solution 함수를 완성해 주세요. 끝까지 안 생기면 0이에요. 이미 이은 두 점을 다시 이어도 고리예요.",
    ],
    examples: [
      "1 - 2 - 3 - 4가 이어진 뒤 네 번째 선이 4와 1을 이어 고리가 돼요.",
      "선 두 개가 따로 있어 고리가 없어요.",
    ],
    easy: "이미 한 팀인 두 사람이 또 손을 잡으면 고리가 돼요.",
    steps: [
      "점마다 팀 대표를 찾는 유니온 파인드를 써요. 처음에는 모두 자기 팀이에요.",
      "선의 두 점의 대표를 찾아요.",
      "대표가 같으면 이미 이어져 있던 거예요. 이 선의 순서가 답이에요.",
      "다르면 두 팀을 합치고 다음 선으로 가요.",
    ],
    mistakes: [],
    answer: `def solution(n, lines):
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    ans = 0
    for i, (a, b) in enumerate(lines, 1):
        ra, rb = find(a), find(b)
        if ra == rb:
            ans = i
            break
        parent[ra] = rb
    return ans
`,
  },
  {
    id: "d11-1",
    input: "-n -q; numbers[n]; commands{q}(iii)",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "처음 수열. 길이는 1 이상 100,000 이하예요." },
      { name: "commands", desc: "명령의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "주식 가격이 계속 바뀌는데 ‘이 구간에서 가장 쌌던 값은?’이라는 질문도 계속 들어와요.",
      "명령 `[1, i, v]`는 i번째 수를 v로 바꾸고, `[2, l, r]`은 l번째부터 r번째까지의 최솟값을 물어요. 번째는 1부터예요. 물음의 답을 차례로 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "처음 1~3번째의 최솟값은 3, 3번째를 7로 바꾸면 2~4번째는 2, 5번째를 9로 바꾸면 4~5번째는 2예요.",
      "7을 3으로 바꿨어요.",
    ],
    easy: "토너먼트 대진표예요. 둘 중 작은 수가 위로 올라가요. 한 명이 바뀌면 그 사람의 경기만 다시 하면 돼요.",
    steps: [
      "수를 맨 아래 칸에 놓고, 위 칸에 아래 두 칸 중 작은 값을 적어요. 이 나무를 세그먼트 트리라고 해요. i번 칸의 아래는 2i번과 2i + 1번이에요.",
      "바꾸기: 맨 아래 칸을 고치고 위로 올라가며(`i //= 2`) 다시 적어요.",
      "묻기: 왼쪽 끝과 오른쪽 끝에서 안쪽으로 좁히며 위로 올라가요. 구간에 딱 들어가는 칸의 값만 비교해요.",
      "칸을 두세 개씩만 보면 되니 10만 번 물어도 빨라요.",
    ],
    mistakes: [
      "물을 때마다 `min(numbers[l:r])`을 하면 구간이 길 때 너무 느려요.",
    ],
    answer: `def solution(numbers, commands):
    n = len(numbers)
    size = 1
    while size < n:
        size *= 2
    INF = float("inf")
    t = [INF] * (2 * size)
    t[size:size + n] = numbers
    for i in range(size - 1, 0, -1):
        t[i] = min(t[2 * i], t[2 * i + 1])
    out = []
    for k, a, b in commands:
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
    return out
`,
  },
  {
    id: "d11-2",
    input: "-n; c:cost{n}(*); state/s; p",
    returns: "int",
    params: [
      { name: "cost", desc: "n × n 비용 표. n은 1 이상 16 이하예요." },
      { name: "state", desc: "\"Y\"와 \"N\"으로 된 길이 n의 문자열이에요." },
      { name: "p", desc: "필요한 발전소 수. 0 이상 n 이하예요." },
    ],
    story: [
      "정전이 됐어요! 켜진 발전소의 전기로 꺼진 발전소를 하나씩 켜야 해요.",
      "`state`의 i번째 글자가 \"Y\"면 켜진 발전소, \"N\"이면 꺼진 발전소예요. 켜진 i번으로 꺼진 j번을 켜는 비용은 `cost[i][j]`예요. 켜진 발전소가 `p`개 이상이 되는 최소 비용을 return 하도록 solution 함수를 완성해 주세요. 불가능하면 -1이에요.",
    ],
    examples: [
      "0번으로 1번(10)과 2번(11)을 켜서 21이에요.",
      "켜진 발전소가 없어 시작할 수 없어요.",
    ],
    easy: "켜짐과 꺼짐을 스위치 16개로 보면 모양은 65,536가지뿐이에요. 모양마다 최소 비용을 적어요.",
    steps: [
      "스위치 모양을 정수 하나(비트마스크)로 나타내요. i번이 켜졌으면 `1 << i`를 더해요.",
      "`dp[mask]`를 그 모양이 되는 최소 비용으로 정해요. 처음 모양은 0이에요.",
      "켜진 발전소가 p개 이상이면 답 후보예요.",
      "아니면 꺼진 j마다 켜진 발전소 중 가장 싼 비용으로 켜 보고, 새 모양의 비용을 고쳐요.",
    ],
    mistakes: [
      "이미 p개가 켜져 있으면 0이에요. 하나도 안 켜졌는지보다 먼저 확인해요.",
    ],
    answer: `def solution(cost, state, p):
    n = len(cost)
    start = sum(1 << i for i, ch in enumerate(state) if ch == "Y")
    if bin(start).count("1") >= p:
        return 0
    elif start == 0:
        return -1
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
                    fee = min(cost[i][j] for i in on)
                    nm = mask | 1 << j
                    if d + fee < dp[nm]:
                        dp[nm] = d + fee
        return best
`,
  },
  {
    id: "d11-3",
    input: "n; edges{n-1}(iii); -q; queries{q}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "쉼터 수. 2 이상 50,000 이하예요." },
      { name: "edges", desc: "길 [a, b, w]의 리스트. 길이는 n - 1이에요." },
      { name: "queries", desc: "질문 [u, v]의 리스트. 길이는 1 이상 50,000 이하예요." },
    ],
    story: [
      "나뭇가지처럼 이어진 산책로에서 두 쉼터 사이의 거리를 계속 물어봐요.",
      "`edges`의 `[a, b, w]`는 a와 b가 거리 `w`로 이어졌다는 뜻이고, 전체는 트리 모양이에요. `queries`의 `[u, v]`마다 두 쉼터 사이의 거리를 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1에서 6은 2 + 4 = 6, 2에서 5는 2 + 3 + 3 + 1 = 9, 6에서 7은 4 + 2 + 1 = 7이에요.",
      "자기 자신까지의 거리는 0이에요.",
    ],
    easy: "가족 관계도예요. 두 사람의 가장 가까운 공통 조상까지 올라갔다가 내려오면 그게 유일한 길이에요.",
    steps: [
      "1번을 맨 위로 두고, 모든 쉼터의 깊이와 1번부터의 거리 `dist`를 BFS로 구해요.",
      "두 쉼터의 거리는 `dist[u] + dist[v] - 2 × dist[공통 조상]`이에요. 겹친 길을 두 번 빼는 거예요.",
      "`up[k][v]`에 v에서 2의 k제곱 칸 위를 미리 적어요. 그러면 1, 2, 4, 8칸씩 크게 뛸 수 있어요.",
      "깊은 쪽을 올려 높이를 맞추고, 둘이 만나기 직전까지 함께 크게 뛰어올라요. 한 칸 위가 공통 조상이에요.",
    ],
    mistakes: [
      "한 칸씩 올라가면 한 줄로 긴 트리에서 너무 느려요.",
    ],
    answer: `from collections import deque

def solution(n, edges, queries):
    adj = [[] for _ in range(n + 1)]
    for a, b, w in edges:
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
    for u, v in queries:
        out.append(dist[u] + dist[v] - 2 * dist[lca(u, v)])
    return out
`,
  },
  {
    id: "d11-4",
    input: "-n; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "0 이상 1,048,576(2의 20제곱) 미만의 정수. 길이는 2 이상 50,000 이하예요." },
    ],
    story: [
      "XOR은 두 수를 이진수로 놓고 ‘다르면 1, 같으면 0’을 적는 계산이에요. 가장 많이 다른 두 수를 찾아요.",
      "`numbers`에서 두 수를 골라 XOR(`^`) 한 값의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "5와 25를 XOR 하면 28이에요.",
      "같은 수끼리는 0이에요.",
    ],
    easy: "큰 자리부터 ‘여기 1로 만들 수 있어?’를 물어봐요. 큰 자리의 1 하나는 아래 자리를 다 합친 것보다 커요.",
    steps: [
      "맨 위 자리부터 한 자리씩 내려가요. `x >> bit`는 그 자리까지의 윗부분만 남긴 값이에요.",
      "지금까지의 답 뒤에 1을 붙인 값 `want`를 만들 수 있는지 봐요.",
      "a ^ b가 want라면 a ^ want는 b예요. 그래서 윗부분 `h`마다 `h ^ want`가 집합에 있는지 보면 돼요.",
      "있으면 1을, 없으면 0을 붙이고 다음 자리로 가요.",
    ],
    mistakes: [
      "두 수를 모두 짝지어 보면 12억 번이 넘어요.",
    ],
    answer: `def solution(numbers):
    best = 0
    for bit in range(19, -1, -1):
        heads = {x >> bit for x in numbers}  # 위쪽 비트만 남긴 값들
        want = best << 1 | 1  # 이번 비트도 1로 만들 수 있을까?
        best = want if any(h ^ want in heads for h in heads) else want - 1
    return best
`,
  },
];
