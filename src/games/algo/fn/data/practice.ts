import type { FnSpec } from "../types";

export const PRACTICE: FnSpec[] = [
  {
    id: "s0-0",
    input: "-n; nums[n]",
    returns: "int[]",
    params: [
      { name: "nums", desc: "정수 리스트. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "사물함 번호표가 담긴 `nums`가 있어요. 짝수 번호만 모두 더한 값과, 전체에서 가장 큰 번호를 알고 싶어요.",
      "`[짝수의 합, 가장 큰 수]`를 return 하도록 solution 함수를 완성해 주세요. 짝수가 없으면 짝수의 합은 0이에요. for와 if를 직접 써 보는 첫 문제예요.",
    ],
    examples: [
      "짝수는 8과 4라서 합이 12이고, 가장 큰 수는 8이에요.",
      "짝수는 -2 하나예요. 가장 큰 수도 -2예요.",
    ],
    easy: "카드를 한 장씩 넘기면서 짝수면 저금통에 넣고, 가장 큰 카드는 따로 들고 있는 거예요.",
    steps: [
      "저금통 `even_sum`은 0으로, 가장 큰 수 `best`는 첫 번째 수로 시작해요.",
      "`for x in nums:`로 수를 하나씩 꺼내요.",
      "2로 나눈 나머지가 0이면(`x % 2 == 0`) 짝수예요. 저금통에 더해요.",
      "`x`가 `best`보다 크면 `best`를 바꿔요. 다 본 뒤 두 값을 리스트로 return 해요.",
    ],
    mistakes: [
      "`best`를 0으로 시작하면 모두 음수일 때 틀려요.",
    ],
    answer: `def solution(nums):
    even_sum = 0
    best = nums[0]
    for x in nums:
        if x % 2 == 0:
            even_sum += x
        if x > best:
            best = x
    return [even_sum, best]
`,
  },
  {
    id: "s0-1",
    input: "-n; t:temps[n]",
    returns: "int[]",
    params: [
      { name: "temps", desc: "기온의 리스트. 길이는 2 이상 1,000 이하예요." },
    ],
    story: [
      "날씨 앱에 ‘어제보다 3도 올랐어요’ 같은 문구를 넣으려고 해요.",
      "날마다의 기온 `temps`가 주어질 때, 둘째 날부터 `오늘 기온 - 어제 기온`을 차례로 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "12 - 10 = 2, 9 - 12 = -3, 9 - 9 = 0, 15 - 9 = 6이에요.",
      "-4 - 3 = -7이에요.",
    ],
    easy: "이웃한 두 날을 짝지어 뒤에서 앞을 빼는 문제예요. 5일이면 짝은 4개예요.",
    steps: [
      "답을 담을 빈 리스트 `diff`를 만들어요.",
      "`zip(temps, temps[1:])`은 (첫째, 둘째), (둘째, 셋째)처럼 이웃한 날을 짝지어 줘요.",
      "짝마다 `b - a`(오늘 - 어제)를 `append`로 담아요.",
    ],
    mistakes: [
      "순서를 바꿔 `a - b`로 하면 부호가 반대가 돼요.",
    ],
    answer: `def solution(temps):
    diff = []
    for a, b in zip(temps, temps[1:]):
        diff.append(b - a)

    return diff
`,
  },
  {
    id: "s0-2",
    input: "s$",
    returns: "any[]",
    params: [
      { name: "s", desc: "소문자와 숫자로 된 문자열. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "고장 난 키보드가 글자와 숫자를 섞어 입력해 버렸어요. 둘을 나눠 정리해 줘요.",
      "문자열 `s`에서 숫자는 한 자리씩 모두 더하고, 글자는 나온 순서대로 이어 붙여 `[숫자의 합, 이어 붙인 글자]`를 return 하도록 solution 함수를 완성해 주세요. 글자가 하나도 없으면 \"EMPTY\"를 써요.",
    ],
    examples: [
      "1 + 2 + 0 = 3이고 글자는 a, b, c예요.",
      "7 + 0 + 5 = 12이고 글자가 없어요.",
    ],
    easy: "빨래를 흰 옷과 색깔 옷으로 나누듯, 한 글자씩 보며 두 바구니에 나눠 담아요.",
    steps: [
      "문자열도 for로 한 글자씩 꺼낼 수 있어요.",
      "`ch.isdigit()`이 True면 숫자예요. `int(ch)`로 바꿔 `total`에 더해요.",
      "글자면 리스트 `letters`에 담아요.",
      "`\"\".join(letters)`로 이어 붙여요. 빈 문자열이면 `or \"EMPTY\"`가 대신 들어가요.",
    ],
    mistakes: [
      "\"7\"은 글자예요. `int()`로 바꾸지 않고 더하면 에러가 나요.",
    ],
    answer: `def solution(s):
    total = 0
    letters = []
    for ch in s:
        if ch.isdigit():
            total += int(ch)
        else:
            letters.append(ch)

    return [total, "".join(letters) or "EMPTY"]
`,
  },
  {
    id: "s0-3",
    input: "-n; items{n}",
    returns: "any[]",
    params: [
      { name: "items", desc: "물건 이름의 리스트. 길이는 1 이상 1,000 이하, 이름은 소문자와 숫자예요." },
    ],
    story: [
      "학교 분실물 보관함에 어떤 물건이 가장 많이 들어오는지 조사해요.",
      "들어온 물건 이름 `items`가 주어질 때, 가장 많이 들어온 물건과 그 개수를 `[이름, 개수]`로 return 하도록 solution 함수를 완성해 주세요. 개수가 같으면 이름이 사전 순서로 앞선 것을 골라요.",
    ],
    examples: [
      "key와 bag이 2개씩이에요. 사전 순서로 앞선 bag을 골라요.",
      "물건이 pen 하나뿐이에요.",
    ],
    easy: "이름표마다 바를 정(正) 자를 그어 세는 거예요.",
    steps: [
      "`Counter(items)`가 이름마다 몇 번 나왔는지 세어 줘요.",
      "`max(cnt.values())`로 가장 큰 개수를 구해요.",
      "그 개수인 이름들 중 `min`을 고르면 사전 순서로 가장 앞선 이름이에요.",
    ],
    mistakes: [
      "문자열에 `min`을 쓰면 짧은 것이 아니라 사전 순서로 앞선 것을 골라요.",
    ],
    answer: `from collections import Counter

def solution(items):
    cnt = Counter(items)
    top = max(cnt.values())
    name = min(k for k in cnt if cnt[k] == top)
    return [name, top]
`,
  },
  {
    id: "s0-4",
    input: "-n; people{n}(si)",
    returns: "str[]",
    params: [
      { name: "people", desc: "[이름, 점수]의 리스트. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "동아리 합격자 명단을 점수 순서로 발표하려고 해요.",
      "지원자의 `[이름, 점수]`가 담긴 `people`이 주어질 때, 점수가 높은 순서로, 점수가 같으면 이름의 사전 순서로 이름을 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "jun이 95점으로 1등이에요. ara와 mina는 80점으로 같아 이름 순서로 ara가 먼저예요.",
    ],
    easy: "줄 세우는 기준을 알려 주는 쪽지(`key`)를 써서 `sort`에게 건네는 문제예요.",
    steps: [
      "`people.sort(key=...)`에서 key는 ‘무엇을 보고 줄을 세울지’예요.",
      "`(-점수, 이름)`을 기준으로 주면 점수는 큰 것부터, 같으면 이름은 앞선 것부터예요.",
      "정렬한 뒤 이름만 꺼내 새 리스트를 만들어요.",
    ],
    mistakes: [
      "점수 앞의 `-`를 빼먹으면 점수가 낮은 사람이 맨 앞에 와요.",
    ],
    answer: `def solution(people):
    people.sort(key=lambda p: (-p[1], p[0]))
    return [name for name, score in people]
`,
  },
  {
    id: "s0-5",
    input: "-n; commands{n}",
    returns: "any[]",
    params: [
      { name: "commands", desc: "명령 문자열의 리스트. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "은행 창구의 번호표 기계를 만들어요. 온 순서대로 줄을 서고, 맨 앞사람부터 불러요.",
      "\"COME 이름\"이면 그 사람이 줄 맨 뒤에 서고, \"CALL\"이면 맨 앞사람을 불러 줄에서 빼요. CALL마다 불린 사람의 이름을, 줄이 비었으면 \"EMPTY\"를 담아요. 마지막에 줄에 남은 사람 수까지 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "kim, lee 순서로 불리고 세 번째 CALL에는 줄이 비었어요. 마지막에 ahn 한 명이 남아요.",
    ],
    easy: "먼저 온 사람이 먼저 나가는 줄이에요. 이런 줄을 큐라고 하고, 파이썬에서는 `deque`를 써요.",
    steps: [
      "`cmd.split()`은 \"COME kim\"을 [\"COME\", \"kim\"]으로 나눠 줘요.",
      "COME이면 `line.append(이름)`으로 뒤에 세워요.",
      "CALL이면 줄이 있을 때 `line.popleft()`로 앞사람을 빼고, 비었으면 \"EMPTY\"를 담아요.",
      "명령이 끝나면 `len(line)`을 답에 더 담아 return 해요.",
    ],
    mistakes: [
      "빈 줄에서 `popleft()`를 부르면 에러가 나요. 먼저 비었는지 봐요.",
    ],
    answer: `from collections import deque

def solution(commands):
    line = deque()
    answer = []
    for command in commands:
        cmd = command.split()
        if cmd[0] == "COME":
            line.append(cmd[1])
        elif line:
            answer.append(line.popleft())
        else:
            answer.append("EMPTY")
    answer.append(len(line))
    return answer
`,
  },
  {
    id: "s0-6",
    input: "-n k; a:cards[n]",
    returns: "int",
    params: [
      { name: "cards", desc: "카드에 적힌 수. 길이는 3 이상 60 이하예요." },
      { name: "k", desc: "목표 합이에요." },
    ],
    story: [
      "숫자 카드 게임이에요. 세 장을 뽑아 합이 정확히 `k`가 되면 이겨요. 이기는 방법은 몇 가지일까요?",
      "서로 다른 세 장의 합이 `k`가 되는 경우의 수를 return 하도록 solution 함수를 완성해 주세요. 뽑는 순서는 상관없고, 숫자가 같아도 다른 카드면 다르게 세요.",
    ],
    examples: [
      "1 + 3 + 5와 2 + 3 + 4로 두 가지예요.",
      "1이 네 장이라 세 장을 고르는 방법이 4가지예요.",
    ],
    easy: "세 명을 뽑는 모든 방법을 하나씩 적어 보고, 합이 맞는 것만 세는 거예요.",
    steps: [
      "60장에서 세 장을 고르는 방법은 34,220가지예요. 전부 해 봐도 금방이에요.",
      "`combinations(cards, 3)`이 세 장짜리 묶음을 겹치지 않게 모두 만들어 줘요.",
      "묶음마다 `sum(trio) == k`인지 보고 맞으면 1을 더해요.",
    ],
    mistakes: [
      "`permutations`를 쓰면 순서만 다른 묶음을 6번씩 세요.",
    ],
    answer: `from itertools import combinations

def solution(cards, k):
    count = 0
    for trio in combinations(cards, 3):
        if sum(trio) == k:
            count += 1
    return count
`,
  },
  {
    id: "p0-1",
    input: "n m -k; reservations{k}(ii)",
    returns: "int[][]",
    params: [
      { name: "n", desc: "행의 수. 1 이상 50 이하예요." },
      { name: "m", desc: "열의 수. 1 이상 50 이하예요." },
      { name: "reservations", desc: "예약 [행, 열]의 리스트. 길이는 500 이하예요." },
    ],
    story: [
      "작은 영화관의 좌석 예약판을 만들어요. 빈자리는 0, 예약된 자리는 1이에요.",
      "`n`행 `m`열의 자리가 모두 비어 있어요. `reservations`의 `[행, 열]`을 차례로 1로 바꾸고, 완성된 좌석판 맨 뒤에 `[남은 빈자리 수]`를 붙여 return 하도록 solution 함수를 완성해 주세요. 번호는 1부터이고, 같은 자리를 또 예약하면 그대로 1이에요.",
    ],
    examples: [
      "(1, 2)와 (2, 3)이 예약되고 빈자리는 4개예요.",
      "(1, 1)을 두 번 예약해도 한 자리예요. 빈자리는 2개예요.",
    ],
    easy: "모눈종이를 0으로 채워 두고, 예약이 올 때마다 그 칸에 1을 적는 문제예요.",
    steps: [
      "표는 리스트 안의 리스트예요. `[[0] * m for _ in range(n)]`으로 만들어요.",
      "사람은 1번부터 세지만 리스트는 0번부터 세요. 그래서 `seats[r - 1][c - 1] = 1`이에요.",
      "줄마다 `row.count(0)`으로 빈자리를 세어 모두 더해요.",
      "좌석판에 `[empty]`를 `append` 하고 return 해요.",
    ],
    mistakes: [
      "`[[0] * m] * n`으로 만들면 모든 줄이 같은 줄이라 한 곳만 바꿔도 전부 바뀌어요.",
    ],
    answer: `def solution(n, m, reservations):
    seats = [[0] * m for _ in range(n)]
    for r, c in reservations:
        seats[r - 1][c - 1] = 1

    empty = 0
    for row in seats:
        empty += row.count(0)
    seats.append([empty])
    return seats
`,
  },
  {
    id: "p0-2",
    input: "-n; {n}<kinds/s sold>",
    returns: "any[][]",
    params: [
      { name: "kinds", desc: "상품마다의 종류. 길이는 1 이상 50,000 이하예요." },
      { name: "sold", desc: "상품마다의 판매량. 길이는 kinds와 같아요." },
    ],
    story: [
      "편의점 사장님이 이번 주 잘 팔린 상품으로 진열대를 꾸미려고 해요.",
      "상품은 0번부터 차례로 종류 `kinds`와 판매량 `sold`가 있어요. 종류별 총판매량이 많은 순서로, 같으면 이름의 사전 순서로 진열해요. 한 종류에서는 많이 팔린 상품을 최대 2개 고르고, 판매량이 같으면 번호가 작은 것이 먼저예요. 종류마다 `[종류, 상품 번호, …]`를 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "book은 모두 19개라 1등이에요. 7개씩 팔린 2번과 4번을 골라요. game은 9개, food는 2개예요.",
      "game은 5개, book은 4개예요.",
    ],
    easy: "상품을 종류별 상자에 나눠 담고, 상자를 줄 세운 뒤, 상자 안에서도 줄을 세우는 거예요.",
    steps: [
      "종류마다 총판매량 `total`과 상품 목록 `items`를 딕셔너리에 모아요.",
      "종류를 `(-총판매량, 이름)` 순서로 정렬해요.",
      "상품은 `(-판매량, 번호)`로 담아 정렬하고 앞의 2개만 꺼내요.",
      "`[종류] + 번호들`로 이어 답에 담아요.",
    ],
    mistakes: [
      "상품이 하나뿐인 종류도 있어요. `[:2]`로 자르면 에러 없이 하나만 나와요.",
    ],
    answer: `from collections import defaultdict

def solution(kinds, sold):
    total = defaultdict(int)
    items = defaultdict(list)
    for i in range(len(kinds)):
        total[kinds[i]] += sold[i]
        items[kinds[i]].append((-sold[i], i))

    answer = []
    for kind in sorted(total, key=lambda k: (-total[k], k)):
        best = sorted(items[kind])[:2]
        answer.append([kind] + [i for _, i in best])
    return answer
`,
  },
  {
    id: "p0-3",
    input: "-n k; rooms{n}(ii)",
    returns: "int",
    params: [
      { name: "k", desc: "지금 체력. 1 이상 200 이하예요." },
      { name: "rooms", desc: "방의 리스트. 길이는 1 이상 8 이하이고, 줄어드는 체력은 필요한 체력 이하예요." },
    ],
    story: [
      "방 탈출 카페에 왔어요. 방마다 들어갈 때 필요한 체력과, 나올 때 줄어드는 체력이 달라요.",
      "지금 체력이 `k`이고 방마다 `[필요한 체력, 줄어드는 체력]`이 `rooms`에 있어요. 방은 한 번씩만 갈 수 있고 순서는 마음대로예요. 갈 수 있는 방의 최대 개수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "첫째 → 셋째 → 둘째 순서면 체력이 80 → 60 → 50 → 10이 되어 모두 가요.",
      "필요한 체력이 모두 10보다 커요.",
    ],
    easy: "방 순서를 하나씩 다 해 보는 거예요. 해 보고 돌아와서 다른 순서를 또 해 봐요.",
    steps: [
      "방이 많아야 8개라 순서는 40,320가지뿐이에요. 전부 해 봐도 돼요.",
      "`go(hp, cnt)`를 ‘체력이 hp이고 cnt개를 갔다’로 정하고, 부를 때마다 최대 개수를 고쳐요.",
      "안 간 방 중 들어갈 수 있는 방에 표시하고 `go(hp - cost, cnt + 1)`로 이어 가요.",
      "돌아오면 표시를 지워 다른 순서에서도 쓸 수 있게 해요.",
    ],
    mistakes: [
      "표시를 지우지 않으면 첫 번째 순서만 해 보고 끝나요.",
    ],
    answer: `def solution(k, rooms):
    n = len(rooms)
    used = [False] * n
    best = 0

    def go(hp, cnt):
        nonlocal best
        best = max(best, cnt)
        for i, (need, cost) in enumerate(rooms):
            if not used[i] and hp >= need:
                used[i] = True
                go(hp - cost, cnt + 1)
                used[i] = False

    go(k, 0)
    return best
`,
  },
  {
    id: "p0-4",
    input: "-n -q; a:prices[n]; queries{q}(ii)",
    returns: "int[][]",
    params: [
      { name: "prices", desc: "상품 가격. 길이는 1 이상 100,000 이하, 가격은 1 이상 10억 이하예요." },
      { name: "queries", desc: "질문 [l, r]의 리스트. 길이는 1 이상 100,000 이하이고 l ≤ r이에요." },
    ],
    story: [
      "쇼핑몰의 ‘가격대로 보기’ 기능이에요. 손님이 가격 범위를 고르면 상품이 몇 개이고 합이 얼마인지 바로 보여 줘요.",
      "`queries`의 `[l, r]`마다 가격이 l 이상 r 이하인 상품의 `[개수, 가격의 합]`을 담아 return 하도록 solution 함수를 완성해 주세요. 없으면 [0, 0]이에요.",
    ],
    examples: [
      "2~7에는 2, 2, 5, 7이 있어 4개, 합은 16이에요. 3~4에는 없고, 9~100에는 9 하나예요.",
    ],
    easy: "가격표를 싼 것부터 정리해 두면, 찾는 상품들은 한 덩어리로 붙어 있어요. 시작과 끝만 찾으면 돼요.",
    steps: [
      "질문마다 전부 보면 100억 번이라 안 돼요. 먼저 정렬해요.",
      "`bisect_left(prices, l)`은 l 이상이 시작되는 자리, `bisect_right(prices, r)`은 r 이하가 끝나는 다음 자리예요.",
      "두 자리를 빼면 개수예요.",
      "앞에서부터 더한 합 `p`를 미리 만들어 두면, 합도 `p[j] - p[i]`로 바로 나와요.",
    ],
    mistakes: [
      "정렬한 뒤에 누적 합을 만들어야 해요. 순서를 바꾸면 틀려요.",
    ],
    answer: `from bisect import bisect_left, bisect_right

def solution(prices, queries):
    prices = sorted(prices)
    p = [0]
    for x in prices:
        p.append(p[-1] + x)
    out = []
    for l, r in queries:
        i, j = bisect_left(prices, l), bisect_right(prices, r)
        out.append([j - i, p[j] - p[i]])
    return out
`,
  },
  {
    id: "p0-5",
    input: "-n; a:scores[n]",
    returns: "int[][]",
    params: [
      { name: "scores", desc: "사람마다의 점수. 길이는 1 이상 100,000 이하, 점수는 0 이상 10억 이하예요." },
    ],
    story: [
      "게임 결과 화면에 등수를 보여 줘요. 점수가 같으면 등수도 같고, 그만큼 다음 등수는 건너뛰어요(1등, 2등, 2등, 4등).",
      "점수 `scores`의 순서대로 한 사람마다 `[등수, 나와 점수가 같은 사람 수]`를 담아 return 하도록 solution 함수를 완성해 주세요. 사람 수에는 자기도 넣어요.",
    ],
    examples: [
      "90점이 1등, 80점 두 명이 2등, 70점은 앞에 세 명이 있어 4등이에요.",
      "세 명 모두 1등이에요.",
    ],
    easy: "등수는 ‘나보다 잘한 사람 수 + 1’이에요. 점수가 높은 무리부터 차례로 등수표를 나눠 줘요.",
    steps: [
      "`Counter(scores)`로 점수마다 몇 명인지 세요.",
      "다음에 줄 등수 `now`를 1로 두고, 점수를 높은 것부터 봐요.",
      "이 점수의 등수는 `now`예요. 적은 뒤 `now`에 이 점수의 사람 수를 더해요.",
      "마지막에 원래 순서대로 등수표를 찾아 답에 담아요.",
    ],
    mistakes: [
      "사람마다 나보다 높은 점수를 세면 10만 × 10만 번이라 느려요.",
    ],
    answer: `from collections import Counter

def solution(scores):
    cnt = Counter(scores)
    rank, now = {}, 1
    for x in sorted(cnt, reverse=True):
        rank[x] = now
        now += cnt[x]
    return [[rank[x], cnt[x]] for x in scores]
`,
  },
  {
    id: "p0-6",
    input: "s$",
    returns: "int[]",
    params: [
      { name: "s", desc: "소문자와 숫자로 된 암호문. 길이는 100,000 이하, 각 수는 1,000,000 이하예요." },
    ],
    story: [
      "첩보원이 보낸 암호문에는 글자와 숫자가 섞여 있어요. 그 속에 숨은 소수를 찾아요. 소수는 1과 자기 자신으로만 나누어떨어지는 2 이상의 수예요.",
      "이어진 숫자는 하나의 수로 봐요(007은 7). 소수인 수의 `[개수, 합]`을 return 하도록 solution 함수를 완성해 주세요. 같은 수도 나올 때마다 세고, 없으면 [0, 0]이에요.",
    ],
    examples: [
      "7, 12, 7이 있고 소수는 7이 두 번이에요. 합은 14예요.",
      "1은 소수가 아니에요.",
    ],
    easy: "두 가지 일을 나눠요. ① 글자 사이에서 수를 캐내고 ② 소수 명단에 있는지 확인해요.",
    steps: [
      "`re.findall(r\"\\d+\", s)`는 이어진 숫자 덩어리를 모두 찾아 줘요. `int`로 바꾸면 007도 7이 돼요.",
      "가장 큰 수까지 소수 명단 `prime`을 한 번만 만들어요. 처음에는 모두 True로 둬요.",
      "2부터 보면서 소수이면 그 배수를 모두 False로 지워요. 에라토스테네스의 체라고 해요.",
      "명단에서 True인 수만 모아 개수와 합을 return 해요.",
    ],
    mistakes: [
      "수가 하나도 없는 암호문도 있어요. `max(nums, default=1)`로 에러를 막아요.",
    ],
    answer: `import re

def solution(s):
    nums = list(map(int, re.findall(r"\\d+", s)))
    top = max(nums, default=1)
    prime = [False, False] + [True] * (top - 1)
    for i in range(2, int(top ** 0.5) + 1):
        if prime[i]:
            for j in range(i * i, top + 1, i):
                prime[j] = False
    hit = [x for x in nums if prime[x]]
    return [len(hit), sum(hit)]
`,
  },
  {
    id: "p1-1",
    input: "a b c",
    returns: "int[]",
    params: [
      { name: "a", desc: "정수. -1,000 이상 1,000 이하예요." },
      { name: "b", desc: "정수. -1,000 이상 1,000 이하예요." },
      { name: "c", desc: "정수. -1,000 이상 1,000 이하예요." },
    ],
    story: [
      "세 과목 점수를 받았어요. 가장 낮은 점수, 가장 높은 점수, 총점을 한눈에 보고 싶어요.",
      "정수 `a`, `b`, `c`의 `[최솟값, 최댓값, 합]`을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "가장 작은 수는 -2, 가장 큰 수는 9, 합은 10이에요.",
      "세 수가 같으면 최솟값과 최댓값도 같아요.",
    ],
    easy: "파이썬이 이미 갖고 있는 도구 `min`, `max`를 써 보는 문제예요.",
    steps: [
      "`min(a, b, c)`는 가장 작은 수, `max(a, b, c)`는 가장 큰 수예요.",
      "합은 `a + b + c`예요.",
      "세 값을 순서대로 대괄호에 담아 return 해요.",
    ],
    mistakes: [],
    answer: `def solution(a, b, c):
    return [min(a, b, c), max(a, b, c), a + b + c]
`,
  },
  {
    id: "p1-2",
    input: "-n; scores[n]",
    returns: "int",
    params: [
      { name: "scores", desc: "학생들의 점수. 길이는 1 이상 1,000 이하, 점수는 0 이상 100 이하의 정수예요." },
    ],
    story: [
      "우리 반 평균보다 시험을 잘 본 친구는 몇 명일까요?",
      "평균보다 점수가 높은 학생 수를 return 하도록 solution 함수를 완성해 주세요. 평균과 같은 학생은 세지 않아요.",
    ],
    examples: [
      "평균은 70점이에요. 70점보다 높은 사람은 80점, 100점 두 명이에요.",
      "모두 평균과 같아서 0명이에요.",
    ],
    easy: "먼저 평균이라는 기준선을 긋고, 선보다 위에 있는 사람을 세는 거예요.",
    steps: [
      "평균은 `sum(scores) / len(scores)`예요.",
      "점수를 하나씩 보며 평균보다 크면 1을 더해요.",
      "센 값을 return 해요.",
    ],
    mistakes: [
      "`//`로 나누면 소수점 아래가 버려져 틀릴 수 있어요. `/`를 써요.",
    ],
    answer: `def solution(scores):
    avg = sum(scores) / len(scores)
    count = 0
    for s in scores:
        if s > avg:
            count += 1
    return count
`,
  },
  {
    id: "p2-1",
    input: "s$",
    returns: "int",
    params: [
      { name: "s", desc: "영어 소문자로 된 문자열. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "노래 가사에서 모음만 크게 부르려고 해요. 모음은 a, e, i, o, u 다섯 개예요.",
      "문자열 `s`에 모음이 몇 개 있는지 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "a가 세 번 나와요.",
      "rhythm에는 모음이 없어요.",
    ],
    easy: "글자를 하나씩 보며 ‘너 모음 명단에 있어?’라고 물어보는 거예요.",
    steps: [
      "`for ch in s:`로 한 글자씩 꺼내요.",
      "`ch in \"aeiou\"`는 글자가 그 안에 있으면 True예요.",
      "True일 때마다 1을 더해 return 해요.",
    ],
    mistakes: [
      "`ch == \"a\" or \"e\"`처럼 쓰면 항상 참이 돼요. `in`을 써요.",
    ],
    answer: `def solution(s):
    count = 0
    for ch in s:
        if ch in "aeiou":
            count += 1
    return count
`,
  },
  {
    id: "p2-2",
    input: "-n; words[n]/s",
    returns: "any[]",
    params: [
      { name: "words", desc: "소문자 단어의 리스트. 길이는 1 이상 10,000 이하예요." },
    ],
    story: [
      "채팅방에서 요즘 가장 많이 쓰는 말은 무엇일까요?",
      "단어 `words`에서 가장 많이 나온 단어와 횟수를 `[단어, 횟수]`로 return 하도록 solution 함수를 완성해 주세요. 횟수가 같으면 사전 순서로 가장 앞선 단어예요.",
    ],
    examples: [
      "apple이 3번으로 가장 많아요.",
      "a와 b가 2번씩이라 앞선 a예요.",
    ],
    easy: "투표용지를 세고, 표가 같으면 가나다순으로 앞선 사람을 뽑는 것과 같아요.",
    steps: [
      "`Counter(words)`로 단어마다 횟수를 세요.",
      "기준을 `(-횟수, 단어)`로 두고 `min`을 고르면, 횟수는 가장 크고 이름은 가장 앞선 단어가 나와요.",
      "그 단어와 횟수를 리스트로 return 해요.",
    ],
    mistakes: [
      "`most_common(1)`은 횟수가 같을 때 먼저 나온 단어를 줘서 틀릴 수 있어요.",
    ],
    answer: `from collections import Counter

def solution(words):
    cnt = Counter(words)
    word = min(cnt, key=lambda w: (-cnt[w], w))
    return [word, cnt[word]]
`,
  },
  {
    id: "p2-3",
    input: "n; moves$",
    returns: "int[]",
    params: [
      { name: "n", desc: "맵 한 변의 길이. 1 이상 100 이하예요." },
      { name: "moves", desc: "명령 문자열. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "게임 캐릭터가 `n` × `n` 맵의 맨 왼쪽 위 (1, 1)에 서 있어요. 방향키를 누르는 대로 움직여요.",
      "`moves`의 U(위), D(아래), L(왼쪽), R(오른쪽)을 차례로 따르고, 맵 밖으로 나가는 명령은 무시해요. 마지막 위치 `[행, 열]`을 return 하도록 solution 함수를 완성해 주세요. 번호는 1부터예요.",
    ],
    examples: [
      "오른쪽으로 3칸 가면 (1, 4)예요. U는 무시되고 아래로 2칸 가서 (3, 4)예요.",
      "칸이 하나뿐이라 움직일 수 없어요.",
    ],
    easy: "말을 옮기기 전에 ‘거기 맵 안이야?’를 먼저 확인하는 문제예요.",
    steps: [
      "명령마다 행과 열이 얼마나 바뀌는지 딕셔너리에 적어요. U는 행 -1, R은 열 +1이에요.",
      "옮겨 갈 자리 `nr`, `nc`를 먼저 계산만 해 봐요.",
      "둘 다 1 이상 n 이하일 때만 진짜로 옮겨요.",
      "명령이 끝나면 `[r, c]`를 return 해요.",
    ],
    mistakes: [
      "위로 가면 행 번호가 줄어요. 수학 좌표와 반대예요.",
    ],
    answer: `def solution(n, moves):
    d = {'U': (-1, 0), 'D': (1, 0), 'L': (0, -1), 'R': (0, 1)}
    r = c = 1
    for m in moves:
        nr, nc = r + d[m][0], c + d[m][1]
        if 1 <= nr <= n and 1 <= nc <= n:
            r, c = nr, nc
    return [r, c]
`,
  },
  {
    id: "p2-4",
    input: "-n; records{n}",
    returns: "str[]",
    params: [
      { name: "records", desc: "시간 순서로 적힌 기록. 길이는 1 이상 1,000 이하예요. 한 사람의 기록은 IN으로 시작해 IN과 OUT이 번갈아 나와요." },
    ],
    story: [
      "도서관 출입문에 하루 동안의 기록이 남아요. 누가 가장 오래 머물렀는지 정리해요.",
      "기록은 \"09:00 kim IN\"처럼 시각, 이름, 들어옴(IN)/나감(OUT)이 적힌 문자열이에요. 사람마다 머문 시간을 모두 더해 \"이름 HH:MM\"을, 오래 머문 순서로(같으면 이름 순서로) 담아 return 하도록 solution 함수를 완성해 주세요. 나간 기록이 없으면 23:59에 나간 것으로 봐요.",
    ],
    examples: [
      "lee는 9:30~11:00으로 1시간 30분, kim은 1시간 15분이에요.",
      "ahn은 나간 기록이 없어 23:59까지 있었어요. 둘 다 15시간 59분이라 이름 순서예요.",
    ],
    easy: "시계 모양(09:30)으로는 빼기가 어려워요. 모두 ‘자정부터 몇 분’으로 바꾸면 그냥 숫자 빼기예요.",
    steps: [
      "\"09:30\"은 9 × 60 + 30 = 570분이에요. `split(\":\")`으로 나눠 계산해요.",
      "IN이면 들어온 시각을 `start`에 적고, OUT이면 `지금 - 들어온 시각`을 `total`에 더해요.",
      "끝까지 `start`에 남은 사람은 23:59(1439분)에 나간 것으로 계산해요.",
      "`(-머문 시간, 이름)`으로 정렬하고, `//`와 `%`로 다시 시와 분으로 바꿔요. `:02d`는 두 자리로 맞추는 표시예요.",
    ],
    mistakes: [
      "같은 사람이 여러 번 드나들 수 있어요. 시간을 덮어쓰지 말고 더해야 해요.",
    ],
    answer: `def solution(records):
    start = {}
    total = {}
    for record in records:
        time, name, kind = record.split()
        h, m = map(int, time.split(":"))
        t = h * 60 + m
        if kind == "IN":
            start[name] = t
        else:
            total[name] = total.get(name, 0) + t - start.pop(name)
    for name in start:  # 나간 기록이 없는 사람
        total[name] = total.get(name, 0) + 23 * 60 + 59 - start[name]

    answer = []
    for name in sorted(total, key=lambda x: (-total[x], x)):
        t = total[name]
        answer.append(f"{name} {t // 60:02d}:{t % 60:02d}")
    return answer
`,
  },
  {
    id: "p3-1",
    input: "-n k; a:temps[n]",
    returns: "int",
    params: [
      { name: "temps", desc: "날마다의 기온. 길이는 1 이상 100,000 이하, 기온은 -100 이상 100 이하의 정수예요." },
      { name: "k", desc: "여행 날수. 1 이상 temps의 길이 이하예요." },
    ],
    story: [
      "여행 날짜를 정하려고 해요. 이어지는 `k`일이 가장 따뜻한 때를 찾아요.",
      "연속한 `k`일의 기온 합 중 가장 큰 값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "13 + 8 = 21이 가장 커요.",
      "5일을 모두 더한 15예요.",
    ],
    easy: "계단처럼 쌓인 ‘지금까지의 합계’에서 두 계단의 높이 차이를 재는 거예요.",
    steps: [
      "날마다 k개씩 다시 더하면 느려요. 앞에서부터 더한 합 `P`를 만들어요.",
      "`P[i]`는 앞의 i일을 더한 값이에요. `P[0]`은 0이에요.",
      "i일째에 끝나는 k일의 합은 `P[i] - P[i - k]`예요.",
      "모든 i에 대해 구해 가장 큰 값을 return 해요.",
    ],
    mistakes: [
      "i는 k부터 시작해야 해요. 더 작으면 k일이 안 돼요.",
    ],
    answer: `def solution(temps, k):
    P = [0]
    for x in temps:
        P.append(P[-1] + x)
    return max(P[i] - P[i - k] for i in range(k, len(P)))
`,
  },
  {
    id: "p3-2",
    input: "-n; pts:points{n}(ii)",
    returns: "int[][]",
    params: [
      { name: "points", desc: "점의 리스트. 길이는 1 이상 100,000 이하, 좌표는 -100,000 이상 100,000 이하예요." },
    ],
    story: [
      "지도 위의 가게들을 왼쪽부터 차례로 번호 붙이려고 해요.",
      "점 `[x, y]`가 담긴 `points`를 x가 작은 순서로, x가 같으면 y가 작은 순서로 정렬해 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "x가 1인 점이 두 개라 y가 작은 (1, -1)이 먼저예요.",
      "점이 하나면 그대로예요.",
    ],
    easy: "국어사전이 첫 글자를 먼저 보고, 같으면 둘째 글자를 보는 것과 똑같아요.",
    steps: [
      "파이썬은 리스트끼리 비교할 때 앞의 값부터 비교하고, 같으면 다음 값을 비교해요.",
      "문제의 기준과 똑같아서 `points.sort()` 한 번이면 끝나요.",
      "정렬한 `points`를 return 해요.",
    ],
    mistakes: [
      "`return points.sort()`라고 쓰면 None이 나와요. 정렬과 return을 두 줄로 나눠요.",
    ],
    answer: `def solution(points):
    points.sort()
    return points
`,
  },
  {
    id: "p4-1",
    input: "-n; a:numbers[n]; -m; queries[m]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하예요." },
      { name: "queries", desc: "확인할 수의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "복권 당첨 번호가 `numbers`에 있어요. 사람들이 가져온 번호가 당첨인지 빠르게 확인해 줘요.",
      "`queries`의 각 수가 `numbers` 안에 있으면 1, 없으면 0을 차례로 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1과 3과 5는 있고 7과 9는 없어요.",
      "-7은 있고 7은 없어요.",
    ],
    easy: "종이 뭉치를 뒤지는 대신, 이름만 대면 바로 찾아 주는 명부(set)를 만들어요.",
    steps: [
      "리스트에서 `x in numbers`는 앞에서부터 하나씩 봐요. 10만 번 되풀이하면 너무 느려요.",
      "`set(numbers)`로 바꾸면 있는지 없는지를 한 번에 알 수 있어요.",
      "질문마다 있으면 1, 없으면 0을 담아 return 해요.",
    ],
    mistakes: [
      "반복문 안에서 `set(numbers)`를 매번 만들면 오히려 더 느려요. 한 번만 만들어요.",
    ],
    answer: `def solution(numbers, queries):
    have = set(numbers)
    return [1 if q in have else 0 for q in queries]
`,
  },
  {
    id: "p4-2",
    input: "-n; a:requests[n]; m:budget",
    returns: "int",
    params: [
      { name: "requests", desc: "지방마다 요청한 금액. 길이는 3 이상 10,000 이하, 금액은 1 이상 100,000 이하예요." },
      { name: "budget", desc: "총예산. requests의 길이 이상 10억 이하예요." },
    ],
    story: [
      "나라에서 지방마다 예산을 나눠 줘요. 돈이 모자라면 ‘아무리 많이 달라고 해도 여기까지’라는 상한액을 정해요.",
      "요청이 상한액 이하면 그대로, 넘으면 상한액만 줘요. 나눠 준 돈의 합이 `budget` 이하가 되는 가장 큰 상한액을 정했을 때, 받은 금액 중 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "상한액 127이면 120 + 110 + 127 + 127 = 484로 485 안에 들어요. 128이면 486이라 넘쳐요.",
      "모두 그대로 줘도 320이라 충분해요. 가장 큰 요청 100이 답이에요.",
    ],
    easy: "천장 높이를 조절하는 거예요. 돈이 남으면 천장을 올리고, 모자라면 내려요.",
    steps: [
      "상한액을 하나 정하면 필요한 돈은 `min(요청, 상한액)`을 모두 더한 값이에요.",
      "상한액이 클수록 돈이 더 들어요. 그래서 반씩 좁혀 찾는 이분 탐색을 쓸 수 있어요.",
      "0부터 가장 큰 요청까지를 후보로 두고 가운데 값을 시험해요.",
      "예산 안이면 적어 두고 더 큰 쪽을, 넘치면 더 작은 쪽을 봐요.",
    ],
    mistakes: [
      "후보의 끝을 가장 큰 요청으로 두면 ‘모두 그대로 주는 경우’도 저절로 맞아요.",
    ],
    answer: `def solution(requests, budget):
    lo, hi, ans = 0, max(requests), 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if sum(min(x, mid) for x in requests) <= budget:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans
`,
  },
  {
    id: "p5-1",
    input: "-k; nums{k}/i",
    returns: "int",
    params: [
      { name: "nums", desc: "부른 수의 리스트. 길이는 1 이상 100,000 이하, 수는 0 이상 1,000,000 이하예요. 0이 나올 때는 항상 지울 수가 있어요." },
    ],
    story: [
      "가계부를 쓰는데 불러 주는 사람이 자꾸 틀려요. 잘못 불렀을 때는 0을 외치고, 그러면 가장 최근에 적은 수를 지워요.",
      "부른 수 `nums`를 차례로 처리한 뒤 장부에 남은 수의 합을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "3을 적고 지우고, 4를 적고 지워서 아무것도 안 남아요.",
      "1과 6이 남아서 7이에요.",
    ],
    easy: "되돌리기(Ctrl+Z)예요. 가장 마지막에 한 것부터 취소돼요.",
    steps: [
      "리스트를 장부로 써요. 이렇게 마지막 것부터 꺼내는 통을 스택이라고 해요.",
      "0이 아니면 `append`로 맨 뒤에 적어요.",
      "0이면 `pop()`으로 맨 뒤 것을 지워요.",
      "끝나면 `sum`으로 남은 수를 더해요.",
    ],
    mistakes: [
      "`remove(0)`은 0이라는 값을 찾아 지우는 명령이에요. 마지막 것을 지우려면 `pop()`이에요.",
    ],
    answer: `def solution(nums):
    st = []
    for x in nums:
        if x == 0:
            st.pop()
        else:
            st.append(x)
    return sum(st)
`,
  },
  {
    id: "p5-2",
    input: "-n -m; heard{n}; seen{m}",
    returns: "str[]+1",
    params: [
      { name: "heard", desc: "듣도 못한 사람의 이름. 길이는 1 이상 100,000 이하이고 이름은 겹치지 않아요." },
      { name: "seen", desc: "보도 못한 사람의 이름. 길이는 1 이상 100,000 이하이고 이름은 겹치지 않아요." },
    ],
    story: [
      "이름을 들어 본 적 없는 사람 명단과, 얼굴을 본 적 없는 사람 명단이 있어요. 듣도 보도 못한 사람은 누구일까요?",
      "두 명단 `heard`와 `seen`에 모두 있는 이름을 사전 순서로 담아 return 하도록 solution 함수를 완성해 주세요. 없으면 빈 리스트예요.",
    ],
    examples: [
      "baesangwook과 ohhenrie가 두 명단에 모두 있어요.",
      "겹치는 이름이 없어 빈 리스트예요.",
    ],
    easy: "벤다이어그램에서 두 동그라미가 겹친 부분만 색칠하는 문제예요.",
    steps: [
      "두 명단을 `set`으로 바꿔요.",
      "`set(heard) & set(seen)`은 둘 다에 있는 것만 남겨 줘요. 교집합이에요.",
      "`sorted`로 감싸면 사전 순서로 정렬된 리스트가 나와요.",
    ],
    mistakes: [
      "set에는 순서가 없어요. 꼭 정렬해서 return 해요.",
    ],
    answer: `def solution(heard, seen):
    return sorted(set(heard) & set(seen))
`,
  },
  {
    id: "p5-3",
    input: "n",
    returns: "int",
    params: [
      { name: "n", desc: "카드의 수. 1 이상 500,000 이하예요." },
    ],
    story: [
      "1부터 `n`까지 적힌 카드가 1이 맨 위로 쌓여 있어요. 맨 위 카드를 버리고, 그다음 카드는 맨 아래로 옮기는 놀이를 해요.",
      "카드가 한 장 남을 때까지 되풀이할 때 마지막 카드의 수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1 버림, 2 아래로, 3 버림, 4 아래로, 5 버림, 6 아래로, 2 버림, 4 아래로, 6 버림. 4가 남아요.",
      "한 장뿐이면 그대로예요.",
    ],
    easy: "회전 초밥처럼 앞에서 빼서 뒤로 보내는 일이 많아요. 양쪽 끝이 빠른 줄 `deque`를 써요.",
    steps: [
      "`deque(range(1, n + 1))`로 카드 줄을 만들어요. 왼쪽 끝이 맨 위예요.",
      "두 장 이상인 동안 `popleft()`로 한 장을 버려요.",
      "다음 장은 `popleft()`로 꺼내 `append`로 맨 뒤에 넣어요.",
      "남은 한 장 `q[0]`을 return 해요.",
    ],
    mistakes: [
      "리스트의 `pop(0)`은 나머지를 전부 한 칸씩 옮겨서 아주 느려요.",
    ],
    answer: `from collections import deque

def solution(n):
    q = deque(range(1, n + 1))
    while len(q) > 1:
        q.popleft()
        q.append(q.popleft())
    return q[0]
`,
  },
  {
    id: "p6-1",
    input: "-n m:limit; cards[n]",
    returns: "int",
    params: [
      { name: "cards", desc: "카드에 적힌 자연수. 길이는 3 이상 100 이하, 각 수는 100,000 이하예요." },
      { name: "limit", desc: "넘으면 안 되는 수. 10 이상 300,000 이하예요. 합이 limit 이하인 세 장은 항상 있어요." },
    ],
    story: [
      "카드 세 장의 합이 `limit`을 넘지 않으면서 가장 가까운 사람이 이기는 게임이에요.",
      "서로 다른 카드 세 장을 골라 만들 수 있는, `limit`을 넘지 않는 가장 큰 합을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "6 + 7 + 8이나 5 + 7 + 9로 21을 딱 맞춰요.",
      "500을 넘지 않는 가장 큰 합은 497이에요.",
    ],
    easy: "세 장짜리 묶음을 전부 만들어 보고, 선을 넘지 않은 것 중 1등을 고르는 거예요.",
    steps: [
      "100장에서 세 장을 고르는 방법은 161,700가지라 전부 해 봐도 돼요.",
      "`combinations(cards, 3)`으로 모든 묶음을 만들고 합을 구해요.",
      "합이 `limit` 이하면 지금까지의 최댓값과 비교해요.",
    ],
    mistakes: [
      "넘지 않아야 한다는 조건을 확인하지 않으면 가장 큰 세 장을 고르게 돼요.",
    ],
    answer: `from itertools import combinations

def solution(cards, limit):
    best = 0
    for trio in combinations(cards, 3):
        s = sum(trio)
        if s <= limit:
            best = max(best, s)
    return best
`,
  },
  {
    id: "p6-2",
    input: "n m",
    returns: "int[][]",
    params: [
      { name: "n", desc: "가장 큰 수. 1 이상 8 이하예요." },
      { name: "m", desc: "고르는 개수. 1 이상 n 이하예요." },
    ],
    story: [
      "1번부터 `n`번까지 학생 중 `m`명을 뽑아 당번 조를 만들어요. 만들 수 있는 조를 모두 적어 봐요.",
      "1부터 `n`까지의 수에서 `m`개를 고른 모든 묶음을 담아 return 하도록 solution 함수를 완성해 주세요. 묶음 안은 작은 수부터, 묶음끼리는 사전 순서예요.",
    ],
    examples: [
      "한 개씩 고르니 1, 2, 3이에요.",
      "4명 중 2명을 뽑는 방법은 6가지예요.",
    ],
    easy: "앞에서부터 한 명씩 뽑되, 다음 사람은 방금 뽑은 사람보다 번호가 커야 해요. 그러면 같은 조를 두 번 만들지 않아요.",
    steps: [
      "지금까지 뽑은 번호를 `picked`에 담아요.",
      "`m`명을 다 뽑았으면 복사해서 답에 담고 돌아가요.",
      "아니면 `start`부터 `n`까지 한 명을 넣고 `go(x + 1)`로 다음 사람을 뽑아요.",
      "돌아오면 방금 넣은 사람을 빼고 다음 번호를 시도해요.",
    ],
    mistakes: [
      "`picked`를 그대로 담으면 나중에 전부 빈 리스트가 돼요. `picked[:]`로 복사해요.",
    ],
    answer: `def solution(n, m):
    out = []
    picked = []
    def go(start):
        if len(picked) == m:
            out.append(picked[:])
            return
        for x in range(start, n + 1):
            picked.append(x)
            go(x + 1)
            picked.pop()
    go(1)
    return out
`,
  },
  {
    id: "p7-1",
    input: "-n k; coins{n}/i",
    returns: "int",
    params: [
      { name: "coins", desc: "동전 금액. 작은 것부터 적혀 있고 첫 동전은 1이에요. 길이는 1 이상 10 이하예요." },
      { name: "k", desc: "만들 금액. 1 이상 100,000,000 이하예요." },
    ],
    story: [
      "계산대에서 `k`원을 거슬러 줘야 해요. 동전을 가장 적게 쓰면 손님이 좋아해요.",
      "동전마다 개수는 넉넉하고, 각 동전은 바로 앞 동전의 배수예요. `k`원을 만드는 데 필요한 동전 개수의 최솟값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1000원 4개와 100원 2개로 6개예요.",
      "1000원 4개, 500원 1개, 100원 2개, 50원 1개, 10원 4개로 12개예요.",
    ],
    easy: "큰 동전부터 낼 수 있을 만큼 내는 거예요. 평소에 거스름돈을 줄 때 하는 그대로예요.",
    steps: [
      "앞 동전의 배수라서, 큰 동전 하나는 작은 동전 여러 개를 언제나 대신할 수 있어요. 큰 것부터 쓰는 게 항상 이득이에요.",
      "큰 동전부터 거꾸로 보며 `k // c`개를 써요.",
      "남은 돈은 `k % c`예요. 다음 동전으로 넘어가요.",
    ],
    mistakes: [
      "배수가 아닌 동전(1, 3, 4)에서는 이 방법이 틀려요. 그때는 DP로 풀어요.",
    ],
    answer: `def solution(coins, k):
    cnt = 0
    for c in reversed(coins):
        cnt += k // c
        k %= c
    return cnt
`,
  },
  {
    id: "p7-2",
    input: "-n m:target; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "자연수 리스트. 길이는 1 이상 10,000 이하, 각 수는 30,000 이하예요." },
      { name: "target", desc: "목표 합. 1 이상 3억 이하예요." },
    ],
    story: [
      "연속해서 읽은 쪽수의 합이 딱 `target`이 되는 날들을 찾아요.",
      "자연수 리스트 `numbers`에서 연속한 구간의 합이 정확히 `target`인 경우가 몇 번인지 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "이웃한 두 칸을 고르는 방법이 3가지예요.",
      "2 + 3, 5, 3 + 1 + 1로 3번이에요.",
    ],
    easy: "애벌레처럼 앞을 늘이고 뒤를 당기며 지나가요. 합이 크면 뒤를 당기고, 작으면 앞을 늘여요.",
    steps: [
      "구간의 왼쪽 끝 `l`과 합 `s`를 0으로 시작해요.",
      "오른쪽 끝을 한 칸 늘리며 그 수를 더해요.",
      "합이 목표보다 크면, 크지 않을 때까지 왼쪽 수를 빼고 `l`을 옮겨요.",
      "합이 목표와 같으면 하나 세요.",
    ],
    mistakes: [
      "모두 양수라서 되는 방법이에요. 음수가 있으면 누적 합과 딕셔너리로 풀어야 해요.",
    ],
    answer: `def solution(numbers, target):
    n = len(numbers)
    l = s = cnt = 0
    for r in range(n):
        s += numbers[r]
        while s > target:
            s -= numbers[l]
            l += 1
        if s == target:
            cnt += 1
    return cnt
`,
  },
  {
    id: "p7-3",
    input: "-n; nums:commands{n}/i",
    returns: "int[]",
    params: [
      { name: "commands", desc: "명령의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "해야 할 일에 급한 정도가 숫자로 적혀 있어요. 숫자가 작을수록 급해요. ‘다음 일!’이라고 하면 가장 급한 일을 꺼내요.",
      "`commands`의 수가 자연수면 넣고, 0이면 가장 작은 수를 꺼내 답에 담아요. 비어 있을 때 0이 오면 0을 담아요. 꺼낸 값들을 차례로 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "처음엔 비어서 0, 그다음 1, 2, 12345678 순서로 꺼내고, 다시 비어서 0이에요.",
      "두 번 모두 비어 있어요.",
    ],
    easy: "넣기만 하면 알아서 가장 작은 것이 맨 앞에 오는 마법 상자, 힙(`heapq`)을 써 보는 문제예요.",
    steps: [
      "꺼낼 때마다 `min`으로 찾으면 매번 전부 봐야 해서 느려요.",
      "`heapq.heappush(h, x)`로 넣고 `heapq.heappop(h)`로 가장 작은 것을 꺼내요.",
      "0이 왔을 때 상자가 비었으면 0을, 아니면 꺼낸 값을 답에 담아요.",
    ],
    mistakes: [
      "힙은 정렬된 리스트가 아니에요. `h[0]`만 가장 작다고 믿을 수 있어요.",
    ],
    answer: `import heapq

def solution(commands):
    h, answer = [], []
    for x in commands:
        if x:
            heapq.heappush(h, x)
        else:
            answer.append(heapq.heappop(h) if h else 0)
    return answer
`,
  },
  {
    id: "p8-1",
    input: "n -m; edges{m}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "사람 수. 1 이상 100,000 이하예요." },
      { name: "edges", desc: "친구 관계 [u, v]의 리스트. 길이는 0 이상 200,000 이하예요." },
    ],
    story: [
      "SNS에서 1번 사람과 몇 다리 건너면 아는 사이일까요?",
      "사람은 1번부터 `n`번까지 있고, `edges`의 `[u, v]`는 두 사람이 친구라는 뜻이에요. 1번에서 각 사람까지 거쳐야 하는 최소 친구 관계 수를 1번부터 차례로 담아 return 하도록 solution 함수를 완성해 주세요. 닿을 수 없으면 -1이에요.",
    ],
    examples: [
      "2번과 3번은 한 다리, 4번은 두 다리예요. 5번은 아무와도 이어지지 않았어요.",
      "1번에게는 친구가 없어요.",
    ],
    easy: "1번이 소문을 내면 친구에게, 친구의 친구에게 퍼져요. 몇 번째로 들었는지가 답이에요.",
    steps: [
      "사람마다 친구 목록 `graph`를 만들어요. 서로 친구니까 양쪽에 다 적어요.",
      "거리를 -1로 채우고 1번만 0으로 해요. 1번을 줄(`deque`)에 넣어요.",
      "줄에서 한 명을 꺼내, 아직 -1인 친구의 거리를 `내 거리 + 1`로 적고 줄에 넣어요.",
      "0번 칸은 쓰지 않으니 `dist[1:]`을 return 해요.",
    ],
    mistakes: [
      "`graph[u]`에만 적으면 반대 방향으로 갈 수 없어요.",
    ],
    answer: `from collections import deque

def solution(n, edges):
    graph = [[] for _ in range(n + 1)]
    for u, v in edges:
        graph[u].append(v)
        graph[v].append(u)
    dist = [-1] * (n + 1)
    dist[1] = 0
    q = deque([1])
    while q:
        u = q.popleft()
        for v in graph[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist[1:]
`,
  },
  {
    id: "p8-2",
    input: "n -m; edges{m}(ii)",
    returns: "int",
    params: [
      { name: "n", desc: "사람 수. 1 이상 1,000 이하예요." },
      { name: "edges", desc: "아는 사이 [u, v]의 리스트예요. 비어 있을 수도 있어요." },
    ],
    story: [
      "파티에 온 사람들이 아는 사람끼리 모여 있어요. 무리는 모두 몇 개일까요?",
      "`edges`의 `[u, v]`는 두 사람이 아는 사이라는 뜻이에요. 건너 건너 이어진 사람도 한 무리예요. 무리의 수를 return 하도록 solution 함수를 완성해 주세요. 혼자 있는 사람도 한 무리예요.",
    ],
    examples: [
      "{1, 2, 5}와 {3, 4, 6}으로 두 무리예요.",
      "모두 이어져 한 무리예요.",
    ],
    easy: "아직 스티커가 없는 사람을 만나면 새 무리예요. 그 사람과 이어진 모두에게 스티커를 붙여요.",
    steps: [
      "사람마다 아는 사람 목록 `graph`를 만들어요.",
      "1번부터 보면서 아직 안 만난 사람이면 무리 수를 1 늘려요.",
      "그 사람에서 BFS로 이어진 사람을 모두 찾아 `seen`에 표시해요.",
      "`n`번까지 다 본 뒤 무리 수를 return 해요.",
    ],
    mistakes: [
      "1번에서만 시작하면 다른 무리를 못 찾아요. 모든 사람을 확인해야 해요.",
    ],
    answer: `from collections import deque

def solution(n, edges):
    graph = [[] for _ in range(n + 1)]
    for u, v in edges:
        graph[u].append(v)
        graph[v].append(u)
    seen = [False] * (n + 1)
    count = 0
    for s in range(1, n + 1):
        if seen[s]:
            continue
        count += 1
        seen[s] = True
        q = deque([s])
        while q:
            u = q.popleft()
            for v in graph[u]:
                if not seen[v]:
                    seen[v] = True
                    q.append(v)
    return count
`,
  },
  {
    id: "p8-3",
    input: "n; edges{n-1}(ii)",
    returns: "int[]",
    params: [
      { name: "n", desc: "사람 수. 1 이상 50,000 이하예요." },
      { name: "edges", desc: "이어진 두 사람 [a, b]의 리스트. 길이는 n - 1이고, 누가 위인지는 알려 주지 않아요." },
    ],
    story: [
      "회사 조직도에서 1번이 사장님이에요. 사람마다 자기를 포함해 자기 아래에 몇 명이 있는지 알고 싶어요.",
      "사람 `n`명이 트리 모양으로 이어져 있고 뿌리는 1번이에요. 1번부터 `n`번까지 자기 아래의 사람 수(자기 포함)를 차례로 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1번 아래에는 모두 5명, 2번 아래에는 2, 4, 5번으로 3명이에요.",
      "1 - 2 - 3 - 4로 한 줄로 이어져 있어요.",
    ],
    easy: "막내부터 위로 ‘우리 팀 몇 명이에요’라고 보고하면, 위 사람은 보고받은 수를 더하기만 하면 돼요.",
    steps: [
      "1번부터 퍼져 나가며 사람마다 바로 위 사람 `parent`를 적고, 만난 순서를 `order`에 담아요.",
      "모두의 인원을 자기 자신 1명으로 시작해요.",
      "`order`를 거꾸로 보면 아래 사람이 항상 먼저 나와요. 자기 인원을 위 사람에게 더해 줘요.",
      "1번부터의 인원을 return 해요.",
    ],
    mistakes: [
      "재귀로 풀면 한 줄로 긴 트리에서 깊이 제한에 걸릴 수 있어요.",
    ],
    answer: `def solution(n, edges):
    g = [[] for _ in range(n + 1)]
    for a, b in edges:
        g[a].append(b)
        g[b].append(a)
    parent = [0] * (n + 1)
    order = [1]
    for u in order:
        for v in g[u]:
            if v != parent[u]:
                parent[v] = u
                order.append(v)
    size = [1] * (n + 1)
    for u in reversed(order):
        size[parent[u]] += size[u]
    return size[1:]
`,
  },
  {
    id: "p9-1",
    input: "-t; @t; n",
    returns: "int",
    params: [
      { name: "n", desc: "만들 수. 1 이상 30 이하예요." },
    ],
    story: [
      "계단 `n`칸을 한 번에 1칸, 2칸, 3칸씩 오를 수 있어요. 오르는 방법은 몇 가지일까요?",
      "`n`을 1, 2, 3의 합으로 나타내는 방법의 수를 return 하도록 solution 함수를 완성해 주세요. 더하는 순서가 다르면 다른 방법이에요.",
    ],
    examples: [
      "4는 1+1+1+1, 1+1+2, 1+2+1, 2+1+1, 2+2, 1+3, 3+1로 7가지예요. 7은 44가지, 10은 274가지예요.",
      "1은 한 가지뿐이에요.",
    ],
    easy: "마지막에 몇 칸을 올랐는지만 생각해요. 1칸, 2칸, 3칸 세 가지뿐이에요.",
    steps: [
      "마지막에 1을 더했다면 그 전은 n - 1, 2였다면 n - 2, 3이었다면 n - 3을 만드는 방법이에요.",
      "그래서 `dp[n] = dp[n-1] + dp[n-2] + dp[n-3]`이에요.",
      "0은 ‘아무것도 안 더한다’ 1가지, 1은 1가지, 2는 2가지로 시작해요.",
      "3부터 차례로 채워 `dp[n]`을 return 해요.",
    ],
    mistakes: [
      "`dp`의 칸을 n + 1개만 만들면 n이 1일 때 `dp[2]`에서 에러가 날 수 있어요.",
    ],
    answer: `def solution(n):
    dp = [1, 1, 2] + [0] * n
    for i in range(3, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2] + dp[i - 3]
    return dp[n]
`,
  },
  {
    id: "p9-2",
    input: "-n -m; g:maps{n,m}",
    returns: "int",
    params: [
      { name: "maps", desc: "골목의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 300 이하이고, 출발 칸과 도착 칸은 항상 \".\"이에요." },
    ],
    story: [
      "격자 모양 골목길에서 오른쪽이나 아래로만 걸어 도착점까지 가요. \".\"은 길, \"#\"은 막힌 칸이에요.",
      "맨 왼쪽 위에서 맨 오른쪽 아래까지 가는 경로의 수를 1,000,000,007로 나눈 나머지를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "가운데가 막혀 있어 위로 돌거나 아래로 도는 두 가지예요.",
      "출발점이 곧 도착점이라 1가지예요.",
    ],
    easy: "칸마다 ‘여기 오는 방법 수’를 적어요. 위 칸의 수와 왼쪽 칸의 수를 더하면 돼요.",
    steps: [
      "`dp[r][c]`를 (r, c)까지 오는 방법의 수로 정하고 출발 칸은 1로 시작해요.",
      "막힌 칸은 0이에요.",
      "위 칸이 있으면 더하고, 왼쪽 칸이 있으면 더해요.",
      "더한 뒤 1,000,000,007로 나눈 나머지를 남겨요. 마지막 칸을 return 해요.",
    ],
    mistakes: [
      "첫 줄과 첫 칸은 위나 왼쪽이 없어요. 있는지 확인하고 더해요.",
    ],
    answer: `def solution(maps):
    n, m = len(maps), len(maps[0])
    MOD = 1_000_000_007
    dp = [[0] * m for _ in range(n)]
    dp[0][0] = 1
    for r in range(n):
        for c in range(m):
            if maps[r][c] == '#':
                dp[r][c] = 0
                continue
            if r:
                dp[r][c] += dp[r - 1][c]
            if c:
                dp[r][c] += dp[r][c - 1]
            dp[r][c] %= MOD
    return dp[n - 1][m - 1]
`,
  },
  {
    id: "p9-3",
    input: "-n; w:values[n]; edges{n-1}(ii)",
    returns: "int",
    params: [
      { name: "values", desc: "1번부터 차례로 적힌 점수. 길이는 1 이상 50,000 이하, 점수는 1 이상 10,000 이하예요." },
      { name: "edges", desc: "이어진 두 사람 [a, b]의 리스트. 길이는 values의 길이 - 1이에요." },
    ],
    story: [
      "회사 야유회에 직원을 부르는데, 바로 위 상사와 함께 오면 불편해해요. 불편한 사람 없이 가장 즐겁게 만들고 싶어요.",
      "사람마다 즐거움 점수 `values`가 있고 `edges`로 트리처럼 이어져 있어요. 이어진 두 사람을 함께 고르지 않으면서 고른 점수 합의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1번과 3번을 골라 6 + 6 = 12예요.",
      "3번(100), 4번(50), 1번(1)을 고르면 151이에요.",
    ],
    easy: "사람마다 ‘내가 갈 때의 최고 점수’와 ‘내가 안 갈 때의 최고 점수’ 두 장의 쪽지를 위로 올려 보내요.",
    steps: [
      "1번부터 퍼지며 바로 위 사람 `parent`와 만난 순서 `order`를 구해요.",
      "`pick[u]`는 u를 고를 때, `skip[u]`는 안 고를 때 u 아래쪽에서 얻는 최대 점수예요.",
      "거꾸로 보며 위 사람 p에게 전해요. p를 고르면 u는 못 고르니 `pick[p] += skip[u]`예요.",
      "p를 안 고르면 u는 마음대로예요. `skip[p] += max(pick[u], skip[u])`예요.",
      "1번의 두 값 중 큰 것을 return 해요.",
    ],
    mistakes: [
      "점수가 높은 사람부터 고르면 그 옆의 여러 명을 놓칠 수 있어요.",
    ],
    answer: `def solution(values, edges):
    n = len(values)
    values = [0] + values
    g = [[] for _ in range(n + 1)]
    for a, b in edges:
        g[a].append(b)
        g[b].append(a)
    parent = [0] * (n + 1)
    order = [1]
    for u in order:
        for v in g[u]:
            if v != parent[u]:
                parent[v] = u
                order.append(v)
    pick = values[:]
    skip = [0] * (n + 1)
    for u in reversed(order):
        p = parent[u]
        pick[p] += skip[u]
        skip[p] += max(pick[u], skip[u])
    return max(pick[1], skip[1])
`,
  },
  {
    id: "p10-1",
    input: "n -m; commands{m}(iii)",
    returns: "str[]",
    params: [
      { name: "n", desc: "가장 큰 번호. 1 이상 1,000,000 이하예요." },
      { name: "commands", desc: "명령의 리스트. 길이는 1 이상 100,000 이하예요." },
    ],
    story: [
      "동아리들이 합쳐지고, 가끔 ‘우리 둘이 같은 동아리야?’라고 물어요.",
      "0번부터 `n`번까지 모두 혼자인 동아리에서 시작해요. `[0, a, b]`는 a와 b의 동아리를 합치고, `[1, a, b]`는 같은 동아리인지 물어요. 질문마다 \"YES\"나 \"NO\"를 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1과 7은 처음에 다르고, 7과 1을 물을 때도 아직 달라요. 마지막 1과 1은 같은 사람이에요.",
      "0과 0은 같고 0과 1은 달라요.",
    ],
    easy: "동아리마다 회장이 있어요. 회장이 같으면 같은 동아리예요. 이름은 유니온 파인드예요.",
    steps: [
      "`parent[x]`에 x의 윗사람을 적어요. 처음에는 모두 자기 자신이에요.",
      "`find(x)`는 윗사람을 계속 따라가 회장을 찾아요. 가는 길에 줄을 짧게 고쳐 다음에는 더 빨라요.",
      "합칠 때는 한쪽 회장의 윗사람을 다른 쪽 회장으로 바꿔요.",
      "물을 때는 두 회장이 같은지 비교해요.",
    ],
    mistakes: [
      "`parent[a] == parent[b]`로 비교하면 안 돼요. 꼭 `find`로 회장끼리 비교해요.",
    ],
    answer: `def solution(n, commands):
    parent = list(range(n + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    out = []
    for op, a, b in commands:
        if op == 0:
            parent[find(b)] = find(a)
        else:
            out.append('YES' if find(a) == find(b) else 'NO')
    return out
`,
  },
  {
    id: "p10-2",
    input: "-n -m; g:maps{n,m}",
    returns: "int",
    params: [
      { name: "maps", desc: "미로의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 200 이하이고, 시작 칸과 도착 칸은 항상 \"0\"이에요." },
    ],
    story: [
      "미로가 벽으로 막혀 있는데 망치가 있어요. 벽은 부수면 지나갈 수 있지만, 되도록 적게 부수고 싶어요. \"0\"은 빈칸, \"1\"은 벽이에요.",
      "맨 왼쪽 위에서 맨 오른쪽 아래까지 상하좌우로 갈 때, 부숴야 하는 벽의 최소 개수를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "어느 길로 가도 벽 3개를 부숴야 해요.",
      "왼쪽으로 내려가면 부수지 않아도 돼요.",
    ],
    easy: "공짜로 갈 수 있는 칸은 급행 줄(맨 앞)에, 벽을 부숴야 하는 칸은 일반 줄(맨 뒤)에 세워요.",
    steps: [
      "`dist`를 ‘그 칸까지 부순 벽의 최소 개수’로 정해요. 시작은 0, 나머지는 아주 큰 수예요.",
      "옆 칸이 빈칸이면 비용 0, 벽이면 비용 1이에요.",
      "더 적게 부수는 길을 찾으면 고쳐요. 비용이 0이면 `appendleft`로 맨 앞에, 1이면 `append`로 맨 뒤에 넣어요.",
      "이렇게 하면 적게 부순 칸부터 차례로 나와요. 도착 칸의 값을 return 해요.",
    ],
    mistakes: [
      "보통 BFS로 풀면 칸 수가 가장 짧은 길을 찾게 돼요. 여기서는 벽의 수가 중요해요.",
    ],
    answer: `from collections import deque

def solution(maps):
    n, m = len(maps), len(maps[0])
    INF = 10**9
    dist = [[INF] * m for _ in range(n)]
    dist[0][0] = 0
    q = deque([(0, 0)])
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < m:
                w = int(maps[nr][nc])
                if dist[r][c] + w < dist[nr][nc]:
                    dist[nr][nc] = dist[r][c] + w
                    if w:
                        q.append((nr, nc))
                    else:
                        q.appendleft((nr, nc))
    return dist[-1][-1]
`,
  },
  {
    id: "p11-1",
    input: "-n; commands{n}",
    returns: "int[]",
    params: [
      { name: "commands", desc: "명령 문자열의 리스트. 길이는 1 이상 100,000 이하, x는 1 이상 20 이하예요." },
    ],
    story: [
      "전등 스위치 20개가 있어요. 켜고, 끄고, 켜졌는지 확인하는 일을 아주 빠르게 해야 해요.",
      "처음에는 빈 집합이에요. \"add x\"는 넣기, \"remove x\"는 빼기, \"check x\"는 있으면 1, 없으면 0을 답에 담기, \"toggle x\"는 있으면 빼고 없으면 넣기, \"all\"은 1~20을 모두 넣기, \"empty\"는 비우기예요. check의 답을 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "1은 있고 3은 없어요. toggle로 1이 빠지고, all 뒤에는 20이 있어요.",
      "비운 뒤라 5가 없어요.",
    ],
    easy: "정수 하나를 전등판으로 써요. 이진수의 각 자리가 전등 하나예요. 1이면 켜짐, 0이면 꺼짐이에요.",
    steps: [
      "x번 전등 자리만 켠 수는 `1 << x`예요. `b`라고 부를게요.",
      "켜기는 `s |= b`, 끄기는 `s &= ~b`, 뒤집기는 `s ^= b`예요.",
      "확인은 `s & b`가 0이 아니면 켜진 거예요.",
      "all은 1~20번 자리가 모두 1인 수 `(1 << 21) - 2`, empty는 0이에요.",
    ],
    mistakes: [
      "`all`과 `empty`에는 뒤에 숫자가 없어요. 숫자를 읽기 전에 먼저 걸러요.",
    ],
    answer: `def solution(commands):
    s = 0
    answer = []
    for command in commands:
        cmd = command.split()
        if cmd[0] == "all":
            s = (1 << 21) - 2
        elif cmd[0] == "empty":
            s = 0
        else:
            b = 1 << int(cmd[1])
            if cmd[0] == "add":
                s |= b
            elif cmd[0] == "remove":
                s &= ~b
            elif cmd[0] == "check":
                answer.append(1 if s & b else 0)
            else:  # toggle
                s ^= b
    return answer
`,
  },
];
