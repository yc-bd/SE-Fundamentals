import type { FnSpec } from "../types";

export const TRAIN: FnSpec[] = [
  {
    id: "two-sum",
    input: "-n t:target; a:numbers[n]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 2 이상 100,000 이하, 각 수의 절댓값은 10억 이하예요." },
      { name: "target", desc: "목표 합. 절댓값은 10억 이하예요." },
    ],
    story: [
      "편의점에서 상품권 `target`원을 딱 맞춰 쓰고 싶어요. 가격표 `numbers`에서 두 개를 골라 합이 정확히 `target`이 되게 해 봐요.",
      "더해서 `target`이 되는 서로 다른 두 위치를 작은 것부터 담아 return 하도록 solution 함수를 완성해 주세요. 위치는 0부터 세고, 답은 항상 한 쌍이에요.",
    ],
    examples: [
      "0번의 2와 1번의 7을 더하면 9예요.",
      "0번의 3과 2번의 3을 더해요. 한 위치를 두 번 쓰면 안 돼요.",
    ],
    easy: "물건을 하나 집을 때마다 ‘남은 돈에 딱 맞는 물건을 아까 봤나?’ 하고 메모장을 보는 거예요.",
    steps: [
      "두 개씩 모두 더해 보면 최대 50억 번이라 너무 느려요.",
      "지금 수가 x라면 필요한 짝은 `target - x` 하나뿐이에요.",
      "지나온 수와 위치를 딕셔너리 `seen`에 적어 두면 짝이 있었는지 바로 알 수 있어요.",
      "짝이 있으면 `[짝의 위치, 지금 위치]`를 return 하고, 없으면 x를 적고 다음으로 가요.",
    ],
    mistakes: [
      "먼저 적고 나서 찾으면 3 하나를 두 번 써서 6을 만들어 버려요.",
    ],
    answer: `def solution(numbers, target):
    seen = {}
    for i, x in enumerate(numbers):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
`,
  },
  {
    id: "unfinished-runner",
    input: "-n; participant{n}; completion{n-1}",
    returns: "str",
    params: [
      { name: "participant", desc: "참가자 이름의 리스트. 길이는 1 이상 100,000 이하, 이름은 알파벳 소문자 1~20자예요. 이름이 같은 사람이 있을 수 있어요." },
      { name: "completion", desc: "들어온 사람 이름의 리스트. 길이는 participant보다 1 작아요." },
    ],
    story: [
      "마라톤에 여러 사람이 나갔는데 딱 한 명만 결승선에 들어오지 못했어요. 누구인지 찾아 줘야 해요.",
      "참가자 이름 `participant`와 들어온 사람 이름 `completion`이 주어질 때, 들어오지 못한 사람의 이름을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "mina와 sora는 들어왔고 jun만 없어요.",
      "kim이 두 명 나갔는데 한 명만 들어왔어요.",
    ],
    easy: "출석부에 이름마다 몇 명인지 적고, 들어온 사람만큼 지우면 한 명이 남아요.",
    steps: [
      "들어온 사람마다 명단을 처음부터 뒤지면 너무 느려요.",
      "`Counter(participant)`는 이름마다 몇 명인지 한 번에 세어 줘요. 예: {\"kim\": 2, \"lee\": 1}",
      "들어온 이름마다 1을 빼요.",
      "마지막에 1이 남은 이름이 답이에요.",
    ],
    mistakes: [
      "`set`은 같은 이름을 하나로 합쳐 버려서 동명이인을 놓쳐요.",
    ],
    answer: `from collections import Counter

def solution(participant, completion):
    cnt = Counter(participant)
    for name in completion:
        cnt[name] -= 1
    for name in cnt:
        if cnt[name] > 0:
            return name
`,
  },
  {
    id: "longest-consecutive",
    input: "-n; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 각 수의 절댓값은 10억 이하예요." },
    ],
    story: [
      "숫자 카드가 뒤섞여 있어요. 골라서 줄을 세웠을 때 1씩 커지는 가장 긴 묶음을 만들고 싶어요.",
      "가장 긴 묶음의 길이를 return 하도록 solution 함수를 완성해 주세요. 같은 수는 한 번만 쓸 수 있어요. 정렬하지 않고도 풀 수 있어요.",
    ],
    examples: [
      "1, 2, 3, 4를 모을 수 있어요.",
      "1, 2, 3으로 3이에요. 2가 두 장 있어도 길이는 늘지 않아요.",
    ],
    easy: "기차의 맨 앞 칸을 찾은 다음, 그 칸에서부터만 몇 칸짜리인지 세는 거예요.",
    steps: [
      "수를 `set`에 넣으면 ‘이 수가 있나?’를 바로 알 수 있어요.",
      "x - 1이 없는 수가 묶음의 시작이에요. 시작이 아니면 그냥 넘어가요.",
      "시작에서 x + 1, x + 2, …가 있는 동안 계속 세요.",
      "시작에서만 세니까 모든 수를 두 번쯤만 보게 돼요. 가장 긴 길이를 return 해요.",
    ],
    mistakes: [
      "시작인지 확인하지 않고 모든 수에서 세면 긴 묶음에서 아주 느려져요.",
    ],
    answer: `def solution(numbers):
    s = set(numbers)
    best = 0
    for x in s:
        if x - 1 not in s:  # 묶음의 시작
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
`,
  },
  {
    id: "valid-palindrome",
    input: "s$",
    returns: "bool",
    params: [
      { name: "s", desc: "영문자, 숫자, 공백, 기호로 된 문장. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "‘Was it a car, or a cat I saw?’는 띄어쓰기와 기호를 무시하면 거꾸로 읽어도 같아요. 이런 문장을 찾아 봐요.",
      "문장 `s`에서 알파벳과 숫자만 남기고 대소문자를 무시했을 때, 앞뒤로 읽어 같으면 True를, 아니면 False를 return 하도록 solution 함수를 완성해 주세요. 남는 글자가 없으면 True예요.",
    ],
    examples: [
      "기호와 공백을 빼면 wasitacaroracatisaw로, 뒤집어도 같아요.",
      "raceacar는 뒤집으면 racaecar라 달라요.",
    ],
    easy: "두 사람이 문장의 양 끝에서 가운데로 걸어오며 글자를 맞춰 보는 거예요.",
    steps: [
      "왼쪽 손가락 `l`은 맨 앞, 오른쪽 손가락 `r`은 맨 뒤에서 출발해요.",
      "글자나 숫자가 아니면(`isalnum()`이 False) 그 손가락만 한 칸 옮겨요.",
      "둘 다 글자면 소문자로 바꿔(`lower()`) 비교해요. 다르면 바로 False예요.",
      "같으면 두 손가락을 함께 옮겨요. 가운데서 만날 때까지 다른 적이 없으면 True예요.",
    ],
    mistakes: [
      "대문자와 소문자를 그대로 비교하면 W와 w를 다르다고 해요.",
    ],
    answer: `def solution(s):
    l, r = 0, len(s) - 1
    while l < r:
        if not s[l].isalnum():
            l += 1
        elif not s[r].isalnum():
            r -= 1
        elif s[l].lower() != s[r].lower():
            return False
        else:
            l += 1
            r -= 1
    return True
`,
  },
  {
    id: "two-sum-sorted",
    input: "-n t:target; a:numbers[n]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "오름차순으로 정렬된 정수 리스트. 길이는 2 이상 100,000 이하, 절댓값은 10억 이하예요." },
      { name: "target", desc: "목표 합. 절댓값은 10억 이하예요." },
    ],
    story: [
      "가격이 싼 것부터 진열된 가게예요. 두 개를 골라 합이 정확히 `target`이 되게 하고 싶어요.",
      "작은 것부터 정렬된 `numbers`에서 더해서 `target`이 되는 두 수의 위치를 작은 것부터 담아 return 하도록 solution 함수를 완성해 주세요. 위치는 1부터 세고, 답은 항상 한 쌍이에요.",
    ],
    examples: [
      "1번째 2와 2번째 7의 합이 9예요.",
      "2번째 -1과 4번째 2의 합이 1이에요.",
    ],
    easy: "가장 싼 것과 가장 비싼 것을 양손에 들고, 모자라면 왼손을 더 비싼 것으로, 넘치면 오른손을 더 싼 것으로 바꿔요.",
    steps: [
      "왼손 `l`은 맨 앞, 오른손 `r`은 맨 뒤에서 시작해요.",
      "합이 목표와 같으면 끝이에요. 1부터 세니 `[l + 1, r + 1]`을 return 해요.",
      "합이 작으면 더 커져야 하니 `l`을 오른쪽으로, 크면 `r`을 왼쪽으로 옮겨요.",
      "정렬돼 있어서 버린 수는 다시 볼 필요가 없어요. 한 번만 훑으면 끝나요.",
    ],
    mistakes: [
      "정렬되지 않은 리스트에는 이 방법을 쓸 수 없어요.",
    ],
    answer: `def solution(numbers, target):
    n = len(numbers)
    l, r = 0, n - 1
    while l < r:
        s = numbers[l] + numbers[r]
        if s == target:
            return [l + 1, r + 1]
        if s < target:
            l += 1
        else:
            r -= 1
`,
  },
  {
    id: "most-water",
    input: "-n; h:heights[n]",
    returns: "int",
    params: [
      { name: "heights", desc: "벽 높이의 리스트. 길이는 2 이상 100,000 이하, 높이는 0 이상 10,000 이하예요." },
    ],
    story: [
      "높이가 제각각인 벽이 한 줄로 서 있어요. 두 개만 골라 그 사이에 물을 담아요. 사이에 있는 벽은 무시해요.",
      "물의 양은 (두 벽 사이의 거리) × (둘 중 낮은 높이)예요. 담을 수 있는 가장 많은 양을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2번째 벽(8)과 9번째 벽(7)을 고르면 거리 7 × 높이 7 = 49예요.",
      "거리 1 × 낮은 높이 1 = 1이에요.",
    ],
    easy: "물은 낮은 벽에서 넘쳐요. 그러니 더 나아지려면 낮은 벽을 바꿔 봐야 해요.",
    steps: [
      "가장 넓은 양 끝 벽에서 시작해요. 거리가 가장 길어요.",
      "지금 담기는 양을 계산해 가장 큰 값 `best`와 비교해요.",
      "낮은 쪽 벽을 안쪽으로 한 칸 옮겨요. 높은 쪽을 옮기면 거리만 줄고 높이는 그대로 막혀 있어 좋아질 수 없어요.",
      "두 벽이 만날 때까지 되풀이해요.",
    ],
    mistakes: [
      "모든 두 벽을 비교하면 약 50억 번이라 시간이 모자라요.",
    ],
    answer: `def solution(heights):
    n = len(heights)
    l, r = 0, n - 1
    best = 0
    while l < r:
        best = max(best, (r - l) * min(heights[l], heights[r]))
        if heights[l] < heights[r]:
            l += 1
        else:
            r -= 1
    return best
`,
  },
  {
    id: "best-time-stock",
    input: "-n; p:prices[n]",
    returns: "int",
    params: [
      { name: "prices", desc: "주가의 리스트. 길이는 1 이상 100,000 이하, 주가는 0 이상 1,000,000 이하예요." },
    ],
    story: [
      "타임머신이 있어서 앞으로의 주가를 다 알고 있어요. 하루에 한 번 사서, 그 뒤 다른 날에 한 번 팔 수 있어요.",
      "날마다의 주가 `prices`가 주어질 때 얻을 수 있는 가장 큰 이익을 return 하도록 solution 함수를 완성해 주세요. 이익을 낼 수 없으면 0이에요.",
    ],
    examples: [
      "둘째 날 1에 사서 다섯째 날 6에 팔면 5만큼 벌어요.",
      "계속 떨어지기만 해서 사지 않는 게 나아요.",
    ],
    easy: "하루하루 지나며 ‘지금까지 가장 쌌던 날에 샀다면 오늘 얼마를 벌까?’만 물어보면 돼요.",
    steps: [
      "오늘 판다면, 지나온 날 중 가장 싼 날에 산 것이 가장 좋아요.",
      "지금까지의 최저가 `low`와 가장 큰 이익 `best`만 기억해요.",
      "날마다 `오늘 주가 - low`를 계산해 `best`를 고치고, 그다음 `low`를 고쳐요.",
    ],
    mistakes: [
      "전체에서 가장 싼 날과 가장 비싼 날을 고르면 안 돼요. 비싼 날이 먼저 올 수 있어요.",
    ],
    answer: `def solution(prices):
    low = prices[0]
    best = 0
    for x in prices:
        best = max(best, x - low)
        low = min(low, x)
    return best
`,
  },
  {
    id: "longest-unique",
    input: "s$",
    returns: "int",
    params: [
      { name: "s", desc: "영문 소문자와 숫자로 된 문자열. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "비밀번호를 만들 때 같은 글자가 겹치지 않는 부분을 찾아 쓰려고 해요.",
      "문자열 `s`에서 같은 글자가 두 번 나오지 않는 가장 긴 연속 구간의 길이를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "abc가 가장 길어요.",
      "wke가 가장 길어요. pwke는 연속한 부분이 아니라 안 돼요.",
    ],
    easy: "버스에 같은 이름의 손님은 함께 탈 수 없어요. 같은 이름이 오면, 그 손님이 내릴 때까지 앞에서부터 내리게 해요.",
    steps: [
      "지금 구간에 든 글자를 `set`인 `window`에 담고, 왼쪽 끝을 `l`로 기억해요.",
      "오른쪽에서 새 글자가 들어오려는데 이미 있으면, 없어질 때까지 왼쪽 글자를 하나씩 빼요.",
      "새 글자를 넣고 지금 길이 `r - l + 1`을 가장 긴 길이와 비교해요.",
      "두 끝이 오른쪽으로만 가니 빠르게 끝나요.",
    ],
    mistakes: [
      "왼쪽에서 한 글자만 빼면 겹치는 글자가 아직 남아 있을 수 있어요. `while`로 빼요.",
    ],
    answer: `def solution(s):
    window = set()
    l = 0
    best = 0
    for r in range(len(s)):
        while s[r] in window:
            window.remove(s[l])
            l += 1
        window.add(s[r])
        best = max(best, r - l + 1)
    return best
`,
  },
  {
    id: "valid-parentheses",
    input: "s$",
    returns: "bool",
    params: [
      { name: "s", desc: "괄호로만 된 문자열. 길이는 1 이상 200,000 이하예요." },
    ],
    story: [
      "수식 입력기를 만들어요. (), [], {} 세 가지 괄호가 섞인 문자열이 제대로 닫혔는지 확인해야 해요.",
      "문자열 `s`의 모든 괄호가 같은 종류끼리, 올바른 순서로 닫히면 True를, 아니면 False를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "안쪽 []와 ()를 닫은 뒤 마지막에 {}를 닫아서 True예요.",
      "(를 닫기 전에 [를 열었으니 ]가 먼저 와야 해요.",
    ],
    easy: "서랍 안의 서랍을 여는 것과 같아요. 가장 나중에 연 것부터 닫아야 해요.",
    steps: [
      "여는 괄호는 리스트 `stack`에 쌓아 둬요.",
      "닫는 괄호가 오면 맨 위(`stack[-1]`)가 짝인지 봐요. 짝이면 꺼내고, 아니면 바로 False예요.",
      "끝났을 때 `stack`이 비어 있으면 True예요.",
    ],
    mistakes: [
      "`stack`이 비었는데 `stack[-1]`을 보면 에러가 나요. 먼저 비었는지 확인해요.",
    ],
    answer: `def solution(s):
    pair = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch not in pair:  # 여는 괄호
            stack.append(ch)
        elif stack and stack[-1] == pair[ch]:
            stack.pop()
        else:
            return False
    return not stack
`,
  },
  {
    id: "daily-temperatures",
    input: "-n; t:temperatures[n]",
    returns: "int[]",
    params: [
      { name: "temperatures", desc: "기온의 리스트. 길이는 1 이상 100,000 이하, 기온은 -100 이상 100 이하의 정수예요." },
    ],
    story: [
      "추위를 많이 타는 친구가 날마다 물어요. ‘오늘보다 따뜻한 날은 며칠 뒤에 와?’",
      "날마다의 기온 `temperatures`가 주어질 때, 날마다 더 따뜻한 날이 처음 올 때까지 기다리는 날수를 담아 return 하도록 solution 함수를 완성해 주세요. 그런 날이 없으면 0이에요.",
    ],
    examples: [
      "75도인 셋째 날은 4일 뒤 76도가 되어야 따뜻해져요.",
      "기온이 같은 날은 더 따뜻한 날이 아니에요.",
    ],
    easy: "아직 따뜻한 날을 못 만난 날들이 줄을 서 있다가, 따뜻한 날이 오면 한꺼번에 답을 받고 떠나요.",
    steps: [
      "날마다 뒤를 끝까지 살피면 최대 50억 번이라 느려요.",
      "답을 못 찾은 날의 번호를 `stack`에 쌓아 둬요.",
      "오늘이 맨 위의 날보다 따뜻하면, 그날의 답은 `오늘 번호 - 그날 번호`예요. 꺼내고 다음 것도 확인해요.",
      "오늘 번호를 쌓아요. 끝까지 남은 날은 처음에 채워 둔 0 그대로예요.",
    ],
    mistakes: [
      "같은 기온에서 꺼내면 틀려요. `<`로 비교해요.",
    ],
    answer: `def solution(temperatures):
    n = len(temperatures)
    ans = [0] * n
    stack = []
    for i in range(n):
        while stack and temperatures[stack[-1]] < temperatures[i]:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans
`,
  },
  {
    id: "feature-release",
    input: "-n; p:progresses[n]; s:speeds[n]",
    returns: "int[]",
    params: [
      { name: "progresses", desc: "앞에서부터 배포해야 하는 기능의 진도. 길이는 1 이상 100,000 이하, 진도는 0 이상 99 이하예요." },
      { name: "speeds", desc: "하루에 늘어나는 진도. 길이는 progresses와 같고, 1 이상 100 이하예요." },
    ],
    story: [
      "개발팀이 기능 여러 개를 동시에 만들고 있어요. 뒤 기능이 먼저 끝나도, 앞 기능이 나갈 때까지 기다렸다 함께 나가야 해요.",
      "기능마다 지금 진도(%) `progresses`와 하루에 늘어나는 진도 `speeds`가 주어져요. 진도가 100 이상이 되면 그날 끝에 배포할 수 있어요. 배포할 때마다 몇 개의 기능이 나가는지 차례로 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "끝나는 데 7일, 3일, 9일이 걸려요. 둘째는 첫째를 기다려 7일째에 함께 나가고, 셋째는 9일째에 나가요.",
      "모두 하루면 끝나서 한 번에 4개가 나가요.",
    ],
    easy: "좁은 골목에서 앞차가 느리면 뒤차들이 뒤에 붙어 함께 나오는 것과 같아요.",
    steps: [
      "기능마다 며칠 걸리는지 구해요. 남은 진도를 속도로 나누고 올림해요: `(100 - x + v - 1) // v`",
      "맨 앞 기능의 날짜 `day`를 꺼내요. 이날 배포가 한 번 일어나요.",
      "뒤 기능 중 `day`일 안에 끝나는 것들을 이어서 함께 꺼내며 개수를 세요.",
      "더 오래 걸리는 기능을 만나면 멈추고, 그 기능부터 다시 시작해요.",
    ],
    mistakes: [
      "나누기에서 버림을 하면 하루가 모자라요. 70 ÷ 30은 3일이에요.",
    ],
    answer: `from collections import deque

def solution(progresses, speeds):
    q = deque((100 - x + v - 1) // v for x, v in zip(progresses, speeds))
    ans = []
    while q:
        day = q.popleft()
        count = 1
        while q and q[0] <= day:
            q.popleft()
            count += 1
        ans.append(count)
    return ans
`,
  },
  {
    id: "binary-search",
    input: "-n -q; a:numbers[n]; queries[q]",
    returns: "int[]",
    params: [
      { name: "numbers", desc: "오름차순으로 정렬된 서로 다른 정수 리스트. 길이는 1 이상 100,000 이하, 절댓값은 10억 이하예요." },
      { name: "queries", desc: "찾을 수의 리스트. 길이는 1 이상 100,000 이하, 절댓값은 10억 이하예요." },
    ],
    story: [
      "1번부터 차례로 번호표가 놓인 물품 보관소예요. 번호를 말하면 어디 있는지 빨리 찾아 줘야 해요.",
      "작은 것부터 정렬된 `numbers`에서 `queries`의 각 수가 몇 번째에 있는지 찾아, 순서대로 담아 return 하도록 solution 함수를 완성해 주세요. 위치는 0부터 세고 없으면 -1이에요. `bisect` 없이 직접 만들어 보세요.",
    ],
    examples: [
      "9는 4번 위치에 있고, 2는 없어요.",
      "5는 0번 위치에 있고, -5는 없어요.",
    ],
    easy: "업다운 게임이에요. 가운데를 부르고 ‘업’이면 위쪽 반, ‘다운’이면 아래쪽 반만 남겨요.",
    steps: [
      "찾는 범위를 `lo`(처음)와 `hi`(끝)로 잡아요.",
      "가운데 `mid`의 수가 찾는 수면 `mid`를 돌려줘요.",
      "가운데 수가 더 작으면 답은 오른쪽이니 `lo = mid + 1`, 더 크면 `hi = mid - 1`이에요.",
      "범위가 없어지면(`lo > hi`) 그 수는 없는 거예요. 10만 개도 17번이면 끝나요.",
    ],
    mistakes: [
      "`lo = mid`로 쓰면 범위가 줄지 않아 끝나지 않을 수 있어요.",
    ],
    answer: `def solution(numbers, queries):
    n = len(numbers)
    def find(x):
        lo, hi = 0, n - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if numbers[mid] == x:
                return mid
            if numbers[mid] < x:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1

    return [find(x) for x in queries]
`,
  },
  {
    id: "koko-bananas",
    input: "-n h; piles[n]",
    returns: "int",
    params: [
      { name: "piles", desc: "더미마다 있는 바나나 수. 길이는 1 이상 50,000 이하, 바나나는 1개 이상 10억 개 이하예요." },
      { name: "h", desc: "주어진 시간. piles의 길이 이상 10억 이하예요." },
    ],
    story: [
      "원숭이 코코가 경비 아저씨가 돌아오기 전 `h`시간 안에 바나나를 다 먹으려고 해요. 들키지 않게 되도록 천천히 먹고 싶어요.",
      "코코는 한 시간에 더미 하나를 골라 최대 K개를 먹어요. 더미에 K개보다 적으면 그것만 먹고 그 시간은 쉬어요. `h`시간 안에 다 먹을 수 있는 가장 작은 K를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "한 시간에 4개씩이면 1 + 2 + 2 + 3 = 8시간이에요. 3개씩이면 10시간이라 늦어요.",
      "더미가 5개이고 5시간이라 한 시간에 한 더미씩 비워야 해요. 가장 큰 더미 30이 답이에요.",
    ],
    easy: "먹는 속도를 하나 정해 보고 ‘이 속도면 제시간에 돼?’라고 묻는 업다운 게임이에요.",
    steps: [
      "속도 K를 정하면 걸리는 시간은 쉬워요. 더미마다 `바나나 ÷ K`를 올림해 더해요.",
      "빨리 먹을수록 시간은 줄기만 해요. 그래서 ‘안 된다 → 된다’로 바뀌는 경계가 하나 있어요.",
      "1부터 가장 큰 더미까지를 후보로 두고 가운데 속도를 시험해요.",
      "제시간에 되면 답으로 적어 두고 더 느린 쪽을, 안 되면 더 빠른 쪽을 봐요.",
    ],
    mistakes: [
      "올림은 `(p + mid - 1) // mid`예요. 그냥 `//`로 나누면 남은 바나나를 놓쳐요.",
    ],
    answer: `def solution(piles, h):
    lo, hi = 1, max(piles)
    ans = hi
    while lo <= hi:
        mid = (lo + hi) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            ans = mid
            hi = mid - 1
        else:
            lo = mid + 1
    return ans
`,
  },
  {
    id: "stepping-stones",
    input: "d:distance -n k; rocks[n]",
    returns: "int",
    params: [
      { name: "distance", desc: "도착 지점까지의 거리. 돌의 수보다 크고 10억 이하예요." },
      { name: "rocks", desc: "돌의 위치. 길이는 1 이상 50,000 이하이고 순서는 섞여 있어요. 위치는 1 이상 distance - 1 이하이고 서로 달라요." },
      { name: "k", desc: "치울 돌의 수. 0 이상 돌의 수 이하예요." },
    ],
    story: [
      "강을 건너는 돌이 너무 촘촘해요. 돌을 `k`개 치워서 걸음 사이를 되도록 넓히고 싶어요.",
      "출발 지점은 0, 도착 지점은 `distance`이고 사이에 돌 `rocks`가 있어요. 돌을 `k`개 치운 뒤 이웃한 지점(출발, 남은 돌, 도착) 사이의 거리 중 가장 짧은 것을 재요. 이 값이 가장 커지도록 치웠을 때 그 거리를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2와 14를 치우면 11, 17, 21이 남아요. 거리는 11, 6, 4, 4이고 가장 짧은 거리는 4예요.",
      "하나 있는 돌을 치우면 한 번에 10을 건너요.",
    ],
    easy: "‘모든 걸음이 적어도 이만큼은 되게 할 수 있어?’라고 숫자를 바꿔 가며 물어보는 거예요.",
    steps: [
      "어떤 돌을 치울지 직접 고르면 경우가 너무 많아요. 거꾸로 답(가장 짧은 거리)을 먼저 정해 봐요.",
      "거리를 `mid`로 정하면, 앞에서부터 걸으며 `mid`보다 가까운 돌은 치워요. 치운 개수를 세요.",
      "치운 개수가 `k` 이하면 가능한 거리예요. 적어 두고 더 큰 거리를 시험해요.",
      "`k`보다 많으면 너무 욕심낸 거예요. 더 작은 거리를 시험해요.",
    ],
    mistakes: [
      "돌의 위치는 섞여 있어요. 먼저 정렬하고, 끝에 도착 지점을 꼭 넣어요.",
    ],
    answer: `def solution(distance, rocks, k):
    points = sorted(rocks) + [distance]
    lo, hi = 1, distance
    ans = 1
    while lo <= hi:
        mid = (lo + hi) // 2
        removed = 0
        prev = 0
        for x in points:
            if x - prev < mid:
                removed += 1
            else:
                prev = x
        if removed <= k:
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans
`,
  },
  {
    id: "more-spicy",
    input: "-n k:K; h:scoville[n]",
    returns: "int",
    params: [
      { name: "scoville", desc: "음식 맵기의 리스트. 길이는 1 이상 100,000 이하, 맵기는 0 이상 1,000,000 이하예요." },
      { name: "K", desc: "원하는 맵기. 0 이상 10억 이하예요." },
    ],
    story: [
      "매운 음식을 좋아하는 레오는 모든 음식의 맵기를 `K` 이상으로 만들고 싶어요. 그래서 가장 안 매운 음식 두 개를 섞어요.",
      "섞은 음식의 맵기 = 가장 안 매운 맵기 + (두 번째로 안 매운 맵기 × 2)예요. 모든 음식의 맵기가 `K` 이상이 될 때까지 섞는 최소 횟수를 return 하도록 solution 함수를 완성해 주세요. 만들 수 없으면 -1이에요.",
    ],
    examples: [
      "1과 2를 섞어 5, 다시 3과 5를 섞어 13을 만들면 모두 7 이상이에요. 2번이에요.",
      "1과 1을 섞으면 3인데 음식이 하나뿐이라 더 섞을 수 없어요.",
    ],
    easy: "병원 응급실처럼 ‘가장 급한(작은) 것’이 항상 맨 앞에 오는 줄을 쓰는 문제예요.",
    steps: [
      "섞을 때마다 가장 작은 두 개가 필요해요. 매번 정렬하면 느리니 힙(`heapq`)을 써요.",
      "`heapify(scoville)`를 하면 `scoville[0]`이 항상 가장 작은 값이에요.",
      "가장 작은 값이 `K`보다 작은 동안, 두 개를 꺼내 섞고 다시 넣으며 횟수를 세요.",
      "음식이 하나만 남았는데도 `K`보다 작으면 -1을 return 해요.",
    ],
    mistakes: [
      "음식이 하나 남았을 때 두 개를 꺼내려고 하면 에러가 나요.",
    ],
    answer: `import heapq

def solution(scoville, K):
    heapq.heapify(scoville)
    count = 0
    while scoville[0] < K:
        if len(scoville) == 1:
            return -1
        a = heapq.heappop(scoville)
        b = heapq.heappop(scoville)
        heapq.heappush(scoville, a + b * 2)
        count += 1
    return count
`,
  },
  {
    id: "kth-largest-stream",
    input: "-n k; a:scores[n]",
    returns: "int[]",
    params: [
      { name: "scores", desc: "들어오는 순서대로 적힌 점수. 길이는 1 이상 100,000 이하, 절댓값은 10억 이하예요." },
      { name: "k", desc: "알고 싶은 등수. 1 이상 scores의 길이 이하예요." },
    ],
    story: [
      "게임 랭킹 화면에 점수가 하나씩 올라와요. 점수가 올라올 때마다 ‘지금 `k`등은 몇 점일까?’를 보여 줘요.",
      "`scores`의 점수가 차례로 들어와요. `k`번째 점수가 들어온 때부터 하나 들어올 때마다, 지금까지 들어온 점수 중 `k`번째로 큰 점수를 담아 return 하도록 solution 함수를 완성해 주세요. 같은 점수도 각각 세요.",
    ],
    examples: [
      "4, 5, 8이 들어오면 3등은 4점이에요. 5가 또 들어오면 3등이 5점으로 올라가요.",
      "1등은 1점, 3점, 그대로 3점이에요.",
    ],
    easy: "상위 `k`명만 들어가는 명예의 전당이에요. 새 사람이 들어오면 가장 낮은 사람이 나가요.",
    steps: [
      "`k`등보다 낮은 점수는 앞으로도 `k`등이 될 수 없어요. 상위 `k`개만 갖고 있으면 돼요.",
      "점수를 힙에 넣고, `k`개를 넘으면 가장 작은 것을 꺼내 버려요.",
      "힙에 `k`개가 있을 때 맨 앞 `h[0]`은 상위 `k`개 중 가장 작은 값, 곧 `k`등이에요.",
      "그 값을 답 리스트에 담아요.",
    ],
    mistakes: [
      "들어올 때마다 전부 정렬하면 시간이 모자라요.",
    ],
    answer: `import heapq

def solution(scores, k):
    h = []
    out = []
    for x in scores:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
        if len(h) == k:
            out.append(h[0])
    return out
`,
  },
  {
    id: "number-of-islands",
    input: "-n -m; g:maps{n,m}",
    returns: "int",
    params: [
      { name: "maps", desc: "지도의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 400 이하예요." },
    ],
    story: [
      "지도에서 \"1\"은 땅, \"0\"은 물이에요. 위아래나 양옆으로 이어진 땅은 한 섬이고, 대각선으로만 닿은 땅은 다른 섬이에요.",
      "섬이 몇 개인지 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "왼쪽 위, 가운데, 오른쪽 아래로 섬이 3개예요.",
      "두 땅이 대각선으로만 닿아 있어서 섬이 2개예요.",
    ],
    easy: "새 땅을 만날 때마다 깃발을 꽂고, 걸어서 갈 수 있는 땅은 모두 색칠해요. 깃발 수가 답이에요.",
    steps: [
      "문자열은 고칠 수 없어서 글자 리스트로 바꿔 둬요.",
      "한 칸씩 훑다가 \"1\"을 만나면 개수를 1 늘려요.",
      "그 칸에서 BFS로 이어진 땅을 모두 찾아 \"0\"으로 바꿔요. 다시 세지 않게 하려는 거예요.",
      "끝까지 훑은 뒤 개수를 return 해요.",
    ],
    mistakes: [
      "땅을 지우는 일은 줄에 넣을 때 바로 해야 해요.",
    ],
    answer: `from collections import deque

def solution(maps):
    n, m = len(maps), len(maps[0])
    maps = [list(row) for row in maps]
    count = 0
    for i in range(n):
        for j in range(m):
            if maps[i][j] != "1":
                continue
            count += 1
            maps[i][j] = "0"
            q = deque([(i, j)])
            while q:
                r, c = q.popleft()
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < n and 0 <= nc < m and maps[nr][nc] == "1":
                        maps[nr][nc] = "0"
                        q.append((nr, nc))
    return count
`,
  },
  {
    id: "maze-shortest",
    input: "-n -m; g:maps{n,m}",
    returns: "int",
    params: [
      { name: "maps", desc: "맵의 한 줄이 문자열 하나예요. 가로와 세로는 각각 1 이상 400 이하이고, 시작 칸과 도착 칸은 항상 \"1\"이에요." },
    ],
    story: [
      "게임 캐릭터가 상대 팀 진영까지 가장 빨리 가려고 해요. \"1\"은 갈 수 있는 칸, \"0\"은 벽이에요.",
      "맨 왼쪽 위에서 맨 오른쪽 아래까지 상하좌우로 한 칸씩 움직일 때, 지나는 칸 수의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 시작 칸과 도착 칸도 세고, 갈 수 없으면 -1이에요.",
    ],
    examples: [
      "아래, 오른쪽, 오른쪽, 아래, 오른쪽으로 가면 6칸을 지나요.",
      "대각선으로는 갈 수 없어요.",
    ],
    easy: "물결이 한 칸씩 퍼지는 모습을 떠올려요. 도착 칸에 물결이 처음 닿은 때가 최단 거리예요.",
    steps: [
      "가장 짧은 거리를 물으면 BFS예요. 가까운 칸부터 차례로 퍼져 나가요.",
      "거리표 `dist`를 -1로 채우고 시작 칸만 1로 적어요. -1은 ‘아직 안 간 칸’이에요.",
      "줄에서 칸을 꺼내 상하좌우를 봐요. 맵 안이고, 길이고, 안 간 칸이면 `지금 거리 + 1`을 적고 줄에 넣어요.",
      "다 끝난 뒤 도착 칸에 적힌 값을 return 해요. 못 갔으면 -1 그대로예요.",
    ],
    mistakes: [
      "DFS로 처음 도착한 길은 가장 짧은 길이 아닐 수 있어요.",
    ],
    answer: `from collections import deque

def solution(maps):
    n, m = len(maps), len(maps[0])
    dist = [[-1] * m for _ in range(n)]
    dist[0][0] = 1
    q = deque([(0, 0)])
    while q:
        r, c = q.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < n and 0 <= nc < m and maps[nr][nc] == "1" and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return dist[n - 1][m - 1]
`,
  },
  {
    id: "rotting-oranges",
    input: "-n -m; g:grid{n,m}(*)",
    returns: "int",
    params: [
      { name: "grid", desc: "상자의 칸. 가로와 세로는 각각 1 이상 400 이하예요." },
    ],
    story: [
      "오렌지 상자에서 하나가 썩기 시작하면 옆 오렌지로 번져요. 0은 빈칸, 1은 싱싱한 오렌지, 2는 썩은 오렌지예요.",
      "1분마다 썩은 오렌지의 상하좌우에 있는 싱싱한 오렌지가 썩어요. 싱싱한 오렌지가 하나도 남지 않을 때까지 걸리는 시간(분)을 return 하도록 solution 함수를 완성해 주세요. 끝까지 남는 오렌지가 있으면 -1이에요.",
    ],
    examples: [
      "왼쪽 위에서 시작해 4분 뒤 마지막 오렌지까지 썩어요.",
      "처음부터 싱싱한 오렌지가 없어서 0분이에요.",
    ],
    easy: "여러 곳에서 동시에 퍼지는 물결이에요. 시작점을 모두 한꺼번에 줄에 세우면 돼요.",
    steps: [
      "썩은 오렌지를 모두 `(행, 열, 0분)`으로 줄에 넣고, 싱싱한 오렌지 수 `fresh`를 세요.",
      "하나씩 꺼내 상하좌우의 싱싱한 오렌지를 썩은 것으로 바꾸고 `fresh`를 1 줄여요. 시간은 1분 늘려 줄에 넣어요.",
      "줄에서 마지막으로 나온 오렌지의 시간이 걸린 시간이에요.",
      "`fresh`가 0이면 그 시간을, 아니면 -1을 return 해요.",
    ],
    mistakes: [
      "썩은 오렌지마다 BFS를 따로 하면 동시에 번지는 것을 나타낼 수 없어요.",
    ],
    answer: `from collections import deque

def solution(grid):
    n, m = len(grid), len(grid[0])
    q = deque()
    fresh = 0
    for i in range(n):
        for j in range(m):
            if grid[i][j] == 2:
                q.append((i, j, 0))
            elif grid[i][j] == 1:
                fresh += 1
    time = 0
    while q:
        r, c, time = q.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < n and 0 <= nc < m and grid[nr][nc] == 1:
                grid[nr][nc] = 2
                fresh -= 1
                q.append((nr, nc, time + 1))
    return time if fresh == 0 else -1
`,
  },
  {
    id: "subsets",
    input: "-n; a:numbers[n]",
    returns: "int[][]",
    params: [
      { name: "numbers", desc: "오름차순으로 정렬된 서로 다른 정수. 길이는 1 이상 15 이하, 절댓값은 1,000 이하예요." },
    ],
    story: [
      "토핑을 하나 이상 골라 만들 수 있는 피자를 전부 적어 메뉴판을 만들려고 해요.",
      "작은 것부터 정렬된 `numbers`에서 하나 이상 고르는 모든 묶음을 담아 return 하도록 solution 함수를 완성해 주세요. 묶음 안의 수는 작은 것부터 쓰고, 묶음끼리는 사전 순서로 놓아요. 앞부분이 같으면 짧은 묶음이 먼저예요.",
    ],
    examples: [
      "1로 시작하는 묶음 4개, 2로 시작하는 묶음 2개, 3 하나로 모두 7개예요.",
      "고를 수 있는 것이 0 하나뿐이에요.",
    ],
    easy: "길을 걷다 갈림길마다 하나씩 가 보고, 막히면 한 걸음 돌아와 다음 길로 가는 거예요.",
    steps: [
      "지금까지 고른 수를 `path`에 담아요.",
      "`go(start)`는 `start`번부터 뒤에 있는 수 중 하나를 더 골라요. 앞의 수는 다시 안 고르니 겹치는 묶음이 없어요.",
      "하나를 넣자마자 그때의 `path`가 묶음 하나예요. 복사해서 답에 담아요.",
      "뒤쪽을 더 고르러 `go(i + 1)`에 다녀온 뒤, 넣었던 수를 빼고(`pop`) 다음 수를 시도해요.",
    ],
    mistakes: [
      "`path`를 그대로 넣으면 나중에 내용이 함께 바뀌어요. `path[:]`로 복사해요.",
    ],
    answer: `def solution(numbers):
    n = len(numbers)
    path = []
    out = []

    def go(start):
        for i in range(start, n):
            path.append(numbers[i])
            out.append(path[:])
            go(i + 1)
            path.pop()

    go(0)
    return out
`,
  },
  {
    id: "combination-sum",
    input: "-n t:target; a:numbers[n]",
    returns: "int[][]",
    params: [
      { name: "numbers", desc: "오름차순으로 정렬된 서로 다른 수. 길이는 1 이상 10 이하, 각 수는 2 이상 40 이하예요." },
      { name: "target", desc: "목표 합. 1 이상 40 이하예요." },
    ],
    story: [
      "자판기에 `target`원을 정확히 넣어야 해요. 가진 동전 종류는 몇 번이든 쓸 수 있어요. 어떤 조합이 있을까요?",
      "`numbers`의 수를 몇 번이든 써서 합이 `target`이 되는 모든 조합을 담아 return 하도록 solution 함수를 완성해 주세요. 조합 안의 수는 작은 것부터 쓰고, 조합끼리는 사전 순서로 놓아요. 순서만 다른 것은 같은 조합이에요. 하나도 없으면 [[-1]]을 return 해요.",
    ],
    examples: [
      "2 + 2 + 3과 7, 두 가지예요.",
      "2만으로는 3을 만들 수 없어요.",
    ],
    easy: "남은 돈을 들고 동전을 하나씩 넣어 봐요. 딱 0원이 남으면 성공, 넘치면 되돌아와요.",
    steps: [
      "`go(start, left)`를 ‘start번부터의 수로 left원을 더 만든다’로 정해요.",
      "남은 돈이 0이면 지금까지 고른 `path`를 복사해 답에 담아요.",
      "수 하나를 넣고 다시 `go(i, ...)`를 불러요. 같은 수를 또 쓸 수 있어서 `i + 1`이 아니라 `i`예요.",
      "정렬돼 있으니 지금 수가 남은 돈보다 크면 뒤는 볼 필요 없이 멈춰요.",
    ],
    mistakes: [
      "`start`를 넘기지 않으면 [2, 3, 2]처럼 순서만 다른 조합이 또 나와요.",
    ],
    answer: `def solution(numbers, target):
    n = len(numbers)
    path = []
    out = []

    def go(start, left):
        if left == 0:
            out.append(path[:])
            return
        for i in range(start, n):
            if numbers[i] > left:
                break
            path.append(numbers[i])
            go(i, left - numbers[i])
            path.pop()

    go(0, target)
    return out if out else [[-1]]
`,
  },
  {
    id: "dungeon-fatigue",
    input: "k -n; dungeons{n}(ii)",
    returns: "int",
    params: [
      { name: "k", desc: "지금 피로도. 1 이상 5,000 이하예요." },
      { name: "dungeons", desc: "던전의 리스트. 길이는 1 이상 8 이하이고 1 ≤ 소모 피로도 ≤ 최소 필요 피로도 ≤ 1,000이에요." },
    ],
    story: [
      "게임 속 던전에는 들어갈 때 필요한 피로도와, 끝내면 줄어드는 피로도가 있어요. 순서를 잘 짜면 더 많은 던전을 돌 수 있어요.",
      "지금 피로도가 `k`이고 던전마다 `[최소 필요 피로도, 소모 피로도]`가 `dungeons`에 있어요. 던전은 하루에 한 번씩만 갈 수 있을 때, 갈 수 있는 던전 수의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "첫째, 셋째, 둘째 순서면 80 → 60 → 50 → 10으로 세 곳을 모두 돌아요.",
      "필요한 피로도가 모두 10보다 커서 한 곳도 못 가요.",
    ],
    easy: "놀이공원에서 놀이기구 타는 순서를 전부 바꿔 가며 가장 많이 탈 수 있는 순서를 찾는 거예요.",
    steps: [
      "던전은 많아야 8개라 순서는 8! = 40,320가지예요. 전부 해 봐도 돼요.",
      "`go(energy, count)`를 ‘피로도가 energy 남았고 count곳을 돌았다’로 정하고, 들어올 때마다 최댓값을 고쳐요.",
      "아직 안 갔고 들어갈 수 있는 던전이면 표시하고, 피로도를 줄여 다음으로 가요.",
      "돌아오면 표시를 지워요. 그래야 다른 순서에서 그 던전을 다시 쓸 수 있어요.",
    ],
    mistakes: [
      "필요한 피로도와 줄어드는 피로도는 달라요. 확인은 필요한 것으로, 빼기는 줄어드는 것으로 해요.",
    ],
    answer: `def solution(k, dungeons):
    n = len(dungeons)
    used = [False] * n
    best = 0

    def go(energy, count):
        nonlocal best
        best = max(best, count)
        for i in range(n):
            need, cost = dungeons[i]
            if not used[i] and energy >= need:
                used[i] = True
                go(energy - cost, count + 1)
                used[i] = False

    go(k, 0)
    return best
`,
  },
  {
    id: "house-robber",
    input: "-n; a:money[n]",
    returns: "int",
    params: [
      { name: "money", desc: "집마다 있는 돈. 길이는 1 이상 100,000 이하, 돈은 0 이상 10,000 이하예요." },
    ],
    story: [
      "도둑이 한 줄로 선 집들을 노려요. 그런데 바로 옆에 붙은 두 집을 함께 털면 경보가 울려요.",
      "집마다 있는 돈 `money`가 주어질 때, 경보 없이 가져갈 수 있는 돈의 최댓값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2 + 9 + 1 = 12가 가장 커요.",
      "양 끝 5 + 5 = 10이에요. 한 칸씩 건너뛰기만 하면 놓치는 답이에요.",
    ],
    easy: "집 앞에 설 때마다 ‘이 집을 털까, 지나칠까’만 정해요. 앞집들의 답은 이미 메모해 뒀어요.",
    steps: [
      "이 집을 털면 바로 앞집은 못 털어요. `두 집 전까지의 최대 + 이 집 돈`이에요.",
      "지나치면 `앞집까지의 최대` 그대로예요.",
      "둘 중 큰 값이 이 집까지의 최대예요.",
      "필요한 메모는 두 개(`prev2`, `prev1`)뿐이라 한 칸씩 밀며 써요.",
    ],
    mistakes: [
      "짝수 집 합과 홀수 집 합만 비교하면 [5, 1, 1, 5]에서 틀려요.",
    ],
    answer: `def solution(money):
    prev2 = prev1 = 0
    for x in money:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1
`,
  },
  {
    id: "coin-change",
    input: "-n t:amount; coins[n]",
    returns: "int",
    params: [
      { name: "coins", desc: "동전 금액의 리스트. 길이는 1 이상 12 이하, 금액은 1 이상 10억 이하예요." },
      { name: "amount", desc: "만들 금액. 0 이상 50,000 이하예요." },
    ],
    story: [
      "거스름돈을 줄 때 동전을 가장 적게 쓰고 싶어요. 동전 종류마다 몇 개든 쓸 수 있어요.",
      "정확히 `amount`원을 만드는 데 필요한 동전 수의 최솟값을 return 하도록 solution 함수를 완성해 주세요. 만들 수 없으면 -1이에요.",
    ],
    examples: [
      "3 + 3으로 2개예요. 큰 것부터 쓰면 4 + 1 + 1로 3개가 돼요.",
      "2원짜리만으로는 3원을 만들 수 없어요.",
    ],
    easy: "1원, 2원, 3원, …을 만드는 최소 개수를 작은 금액부터 메모해 두고 이어 쓰는 거예요.",
    steps: [
      "`dp[x]`를 ‘x원을 만드는 최소 동전 수’로 정해요. 0원은 0개, 나머지는 무한대로 시작해요.",
      "마지막에 동전 c를 썼다면 그 전은 `x - c`원이에요. 그러면 `dp[x - c] + 1`개예요.",
      "동전마다, 금액마다 더 작은 값이 나오면 고쳐요.",
      "`dp[amount]`가 아직 무한대면 만들 수 없는 거예요. -1을 return 해요.",
    ],
    mistakes: [
      "비싼 동전부터 쓰는 방법은 이 문제에서 틀릴 수 있어요.",
    ],
    answer: `def solution(coins, amount):
    INF = float("inf")
    dp = [0] + [INF] * amount
    for c in coins:
        for x in range(c, amount + 1):
            if dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
    return dp[amount] if dp[amount] != INF else -1
`,
  },
  {
    id: "school-road",
    input: "n m -k; puddles{k}(ii)",
    returns: "int",
    params: [
      { name: "n", desc: "세로 칸 수. 1 이상 300 이하예요." },
      { name: "m", desc: "가로 칸 수. 1 이상 300 이하예요." },
      { name: "puddles", desc: "물웅덩이 [행, 열]의 리스트. 0개 이상 1,000개 이하이고 번호는 1부터예요. 집과 학교에는 없어요." },
    ],
    story: [
      "비 온 다음 날 학교에 가요. 물웅덩이를 피해 오른쪽이나 아래로만 걸어갈 거예요.",
      "세로 `n`칸, 가로 `m`칸인 지도에서 맨 왼쪽 위 집부터 맨 오른쪽 아래 학교까지 가는 길의 수를 1,000,000,007로 나눈 나머지를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "물웅덩이가 (2, 2)에 있어서 갈 수 있는 길은 4가지예요.",
      "두 길이 모두 막혀 있어요.",
    ],
    easy: "칸마다 ‘여기까지 오는 길이 몇 가지인지’ 적어요. 위에서 온 길과 왼쪽에서 온 길을 더하면 돼요.",
    steps: [
      "어떤 칸에는 위 칸이나 왼쪽 칸에서만 올 수 있어요.",
      "그래서 `dp[r][c] = dp[r-1][c] + dp[r][c-1]`이에요. 집은 1가지로 시작해요.",
      "물웅덩이 칸은 0가지로 두고 건너뛰어요.",
      "더할 때마다 1,000,000,007로 나눈 나머지만 남겨요. 마지막 칸이 답이에요.",
    ],
    mistakes: [
      "표 바깥에 0으로 된 줄을 하나 더 두면 첫 줄을 따로 처리하지 않아도 돼요.",
    ],
    answer: `def solution(n, m, puddles):
    MOD = 1_000_000_007
    water = set()
    for r, c in puddles:
        water.add((r, c))
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    dp[1][1] = 1
    for r in range(1, n + 1):
        for c in range(1, m + 1):
            if (r, c) == (1, 1) or (r, c) in water:
                continue
            dp[r][c] = (dp[r - 1][c] + dp[r][c - 1]) % MOD
    return dp[n][m]
`,
  },
  {
    id: "lcs",
    input: "a:str1$; b:str2$",
    returns: "int",
    params: [
      { name: "str1", desc: "영문 소문자로 된 문자열. 길이는 1 이상 1,000 이하예요." },
      { name: "str2", desc: "영문 소문자로 된 문자열. 길이는 1 이상 1,000 이하예요." },
    ],
    story: [
      "두 친구의 노래 목록에서 순서를 지키며 겹치는 노래를 찾아요. 중간에 다른 노래가 끼어 있어도 괜찮아요.",
      "두 문자열에서 글자를 몇 개씩 지워 같은 문자열을 만들 때, 가장 긴 것의 길이를 return 하도록 solution 함수를 완성해 주세요. 남은 글자의 순서는 바꿀 수 없고, 겹치는 것이 없으면 0이에요.",
    ],
    examples: [
      "abcde에서 b와 d를 지우면 ace예요.",
      "겹치는 글자가 없어요.",
    ],
    easy: "두 단어를 앞에서 조금씩만 잘라 비교한 답을 표에 적고, 그 답을 이어 큰 답을 만들어요.",
    steps: [
      "`dp[i][j]`를 ‘str1의 앞 i글자와 str2의 앞 j글자의 답’으로 정해요.",
      "두 끝 글자가 같으면 함께 쓰니 `dp[i-1][j-1] + 1`이에요.",
      "다르면 한쪽 끝 글자는 못 써요. `dp[i-1][j]`와 `dp[i][j-1]` 중 큰 값이에요.",
      "한 글자도 안 본 칸(0번 줄, 0번 칸)은 0이에요. 표의 마지막 칸을 return 해요.",
    ],
    mistakes: [
      "`dp`의 i는 글자 수라서 i번째 글자는 `str1[i - 1]`이에요.",
    ],
    answer: `def solution(str1, str2):
    n, m = len(str1), len(str2)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if str1[i - 1] == str2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[n][m]
`,
  },
  {
    id: "max-subarray",
    input: "-n; a:numbers[n]",
    returns: "int",
    params: [
      { name: "numbers", desc: "정수 리스트. 길이는 1 이상 100,000 이하, 각 수의 절댓값은 10,000 이하예요." },
    ],
    story: [
      "날마다 번 돈과 잃은 돈이 적혀 있어요. 며칠을 이어서 골라야 가장 많이 벌었을까요?",
      "`numbers`에서 하나 이상 연속한 구간을 골라 더한 값 중 가장 큰 값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "4, -1, 2, 1을 더하면 6이에요.",
      "모두 음수면 가장 덜 잃은 -2 하나를 골라요.",
    ],
    easy: "지금까지 모은 돈이 빚이면 버리고 오늘부터 새로 시작하는 게 나아요.",
    steps: [
      "`cur`를 ‘오늘로 끝나는 구간 중 가장 큰 합’으로 정해요.",
      "어제까지의 합이 0보다 작으면 이어 붙일수록 손해예요. 0으로 바꾸고 오늘 수부터 시작해요.",
      "`cur = max(cur, 0) + x`로 고치고, 가장 큰 값 `best`와 비교해요.",
      "한 번만 훑으면 끝나요.",
    ],
    mistakes: [
      "`best`를 0으로 시작하면 모두 음수일 때 0이라고 답해 틀려요.",
    ],
    answer: `def solution(numbers):
    cur = 0
    best = float("-inf")
    for x in numbers:
        cur = max(cur, 0) + x
        best = max(best, cur)
    return best
`,
  },
  {
    id: "jump-game",
    input: "-n; a:jumps[n]",
    returns: "bool",
    params: [
      { name: "jumps", desc: "칸마다 뛸 수 있는 최대 칸 수. 길이는 1 이상 100,000 이하, 값은 0 이상 100,000 이하예요." },
    ],
    story: [
      "징검다리마다 ‘여기서 앞으로 최대 몇 칸 뛸 수 있는지’가 적혀 있어요. 끝까지 갈 수 있을까요?",
      "첫 칸에서 출발해 마지막 칸에 도착할 수 있으면 True를, 아니면 False를 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "첫 칸에서 1칸, 둘째 칸에서 3칸을 뛰면 도착해요.",
      "어떻게 뛰어도 0이 적힌 칸을 넘지 못해요.",
    ],
    easy: "손전등으로 ‘지금까지 가장 멀리 비출 수 있는 곳’을 기억하며 걸어가요. 내 앞이 어두우면 거기까지예요.",
    steps: [
      "어떻게 뛰었는지는 몰라도 돼요. 닿을 수 있는 가장 먼 칸 `far`만 기억해요.",
      "앞에서부터 보다가 지금 칸 i가 `far`보다 멀면 닿을 수 없는 칸이에요. False예요.",
      "닿을 수 있으면 `far`를 `i + jumps[i]`와 비교해 더 먼 쪽으로 바꿔요.",
      "끝까지 막히지 않으면 True예요.",
    ],
    mistakes: [
      "항상 가장 멀리 뛰면 0이 적힌 칸에 떨어질 수 있어요.",
    ],
    answer: `def solution(jumps):
    far = 0  # 지금까지 닿을 수 있는 가장 먼 칸
    for i in range(len(jumps)):
        if i > far:
            return False
        far = max(far, i + jumps[i])
    return True
`,
  },
  {
    id: "rescue-boats",
    input: "-n limit; a:people[n]",
    returns: "int",
    params: [
      { name: "people", desc: "몸무게의 리스트. 길이는 1 이상 100,000 이하예요." },
      { name: "limit", desc: "보트의 무게 제한. 모든 몸무게 이상 100,000 이하예요." },
    ],
    story: [
      "무인도에 갇힌 사람들을 구해요. 구명보트에는 많아야 두 명이 타고, 몸무게 합이 `limit`을 넘으면 안 돼요.",
      "모두 구하는 데 필요한 보트 수의 최솟값을 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "50과 50이 함께 타고 70, 80은 따로 타서 3대예요.",
      "어떤 두 명도 함께 탈 수 없어요.",
    ],
    easy: "가장 무거운 사람부터 태우면서, 빈자리에 가장 가벼운 사람을 앉혀 보는 거예요.",
    steps: [
      "몸무게 순서로 정렬하고 가장 가벼운 사람 `l`과 가장 무거운 사람 `r`을 가리켜요.",
      "무거운 사람은 어차피 보트가 필요해요. 가장 가벼운 사람과도 못 타면 누구와도 못 타요.",
      "함께 탈 수 있으면 둘 다, 아니면 무거운 사람만 태우고 보트 수를 1 늘려요.",
      "남은 사람이 없을 때까지 되풀이해요.",
    ],
    mistakes: [
      "가벼운 사람 둘을 먼저 태우면 무거운 사람들의 짝이 없어져요.",
    ],
    answer: `def solution(people, limit):
    n = len(people)
    people = sorted(people)
    l, r = 0, n - 1
    boats = 0
    while l <= r:
        if people[l] + people[r] <= limit:
            l += 1
        r -= 1
        boats += 1
    return boats
`,
  },
  {
    id: "best-album",
    input: "-n; {n}<genres/s plays>",
    returns: "int[]",
    params: [
      { name: "genres", desc: "노래마다의 장르. genres[i]가 i번 노래의 장르예요. 길이는 1 이상 50,000 이하, 장르는 영문 소문자 1~10자, 100가지 이하예요." },
      { name: "plays", desc: "노래마다의 재생 수. 1 이상 10,000 이하이고, 장르마다 재생 수의 합은 모두 달라요." },
    ],
    story: [
      "음악 사이트에서 장르별로 가장 많이 들은 노래를 모아 베스트 앨범을 내려고 해요.",
      "노래의 장르 `genres`와 재생 수 `plays`가 주어져요. ① 재생 수의 합이 큰 장르부터, ② 장르 안에서는 많이 재생된 노래부터 최대 두 곡을, ③ 재생 수가 같으면 번호가 작은 노래부터 담아요. 담은 노래의 번호를 순서대로 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "pop은 3,100번, classic은 1,450번이에요. pop에서 4번, 1번을, classic에서 3번, 0번을 담아요.",
      "jazz 10번, rock 9번이라 jazz가 먼저예요. jazz의 두 곡은 재생 수가 같아 번호 순서예요.",
    ],
    easy: "반별로 줄을 세우고, 반 안에서 다시 줄을 세우는 두 단계 정렬이에요.",
    steps: [
      "장르마다 재생 수의 합 `total`과 노래 목록 `songs`를 딕셔너리에 모아요.",
      "노래는 `(-재생 수, 번호)`로 담아요. 정렬하면 많이 들은 노래가 앞에, 같으면 작은 번호가 앞에 와요.",
      "장르를 합이 큰 순서로 돌며, 정렬한 노래에서 앞의 두 곡만 `[:2]`로 꺼내요.",
    ],
    mistakes: [
      "한 곡만 있는 장르도 있어요. `[:2]`는 한 곡뿐이어도 에러가 나지 않아요.",
    ],
    answer: `from collections import defaultdict

def solution(genres, plays):
    songs = defaultdict(list)
    total = defaultdict(int)
    for i in range(len(genres)):
        songs[genres[i]].append((-plays[i], i))
        total[genres[i]] += plays[i]

    answer = []
    for genre in sorted(total, key=lambda g: -total[g]):
        for _, i in sorted(songs[genre])[:2]:
            answer.append(i)
    return answer
`,
  },
  {
    id: "spiral-matrix",
    input: "-n -m; g:matrix{n,m}(*)",
    returns: "int[]",
    params: [
      { name: "matrix", desc: "수가 적힌 표. 가로와 세로는 각각 1 이상 200 이하, 수는 0 이상 100,000 이하예요." },
    ],
    story: [
      "달팽이가 표의 맨 왼쪽 위에서 출발해 시계 방향으로 빙글빙글 돌며 안쪽으로 들어가요.",
      "달팽이가 지나는 순서대로 `matrix`의 수를 담아 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "윗줄 → 오른쪽 끝 → 아랫줄 → 왼쪽 끝을 돈 뒤 가운데 6, 7을 지나요.",
      "한 칸짜리 줄이면 아래로 내려가기만 해요.",
    ],
    easy: "로봇 청소기처럼 앞으로 가다가 벽이나 이미 청소한 칸을 만나면 오른쪽으로 도는 거예요.",
    steps: [
      "방향을 오른쪽, 아래, 왼쪽, 위 순서로 적어 둬요: `dr`, `dc`",
      "지금 칸의 수를 답에 담고, 지나갔다고 `seen`에 표시해요.",
      "다음 칸이 표 밖이거나 이미 지나간 칸이면 방향을 바꾸고 다음 칸을 다시 계산해요.",
      "칸의 수(가로 × 세로)만큼 되풀이하면 끝이에요.",
    ],
    mistakes: [
      "표 밖인지 먼저 확인하고 `seen`을 봐야 에러가 나지 않아요.",
    ],
    answer: `def solution(matrix):
    n, m = len(matrix), len(matrix[0])
    seen = [[False] * m for _ in range(n)]
    dr = [0, 1, 0, -1]
    dc = [1, 0, -1, 0]
    r = c = d = 0
    out = []
    for _ in range(n * m):
        out.append(matrix[r][c])
        seen[r][c] = True
        nr, nc = r + dr[d], c + dc[d]
        if not (0 <= nr < n and 0 <= nc < m) or seen[nr][nc]:
            d = (d + 1) % 4
            nr, nc = r + dr[d], c + dc[d]
        r, c = nr, nc
    return out
`,
  },
  {
    id: "snake",
    input: "n; -k; apples{k}(ii); -t; turns{t}(is)",
    returns: "int",
    params: [
      { name: "n", desc: "보드 한 변의 길이. 2 이상 100 이하예요." },
      { name: "apples", desc: "사과가 있는 [행, 열]의 리스트. 0개 이상 100개 이하이고 번호는 1부터예요. (1, 1)에는 없어요." },
      { name: "turns", desc: "[시간, 방향]의 리스트. 1개 이상 100개 이하이고 시간이 빠른 것부터 적혀 있어요. 시간은 1 이상 10,000 이하예요." },
    ],
    story: [
      "옛날 휴대폰에 있던 뱀 게임을 만들어요. `n` × `n` 보드에서 길이 1인 뱀이 맨 왼쪽 위 (1, 1)에 있고 오른쪽을 봐요.",
      "1초마다 ① 머리를 다음 칸에 둬요. ② 그 칸이 벽이거나 자기 몸이면 게임이 끝나요. ③ 사과가 있으면 사과가 없어지고 몸이 길어져요. 없으면 꼬리 칸을 비워요.",
      "`turns`의 `[x, \"D\"]`는 x초가 끝난 뒤 오른쪽으로, `[x, \"L\"]`은 왼쪽으로 90도 돈다는 뜻이에요. 게임이 몇 초에 끝나는지 return 하도록 solution 함수를 완성해 주세요.",
    ],
    examples: [
      "2초 뒤 아래로 돌아 내려가다가 6초에 벽에 부딪혀요.",
      "사과를 4개 먹어 길어진 뱀이 6초에 위로 돌고, 7초에 자기 몸에 부딪혀요.",
    ],
    easy: "뱀의 몸은 줄 서기예요. 머리는 맨 뒤에 새로 서고, 꼬리는 맨 앞에서 빠져요.",
    steps: [
      "뱀이 있는 칸들을 `deque`에 담아요. 오른쪽 끝이 머리, 왼쪽 끝이 꼬리예요.",
      "1초마다 방향표 `dr`, `dc`로 다음 머리 칸을 계산해요.",
      "그 칸이 보드 밖이거나 뱀 몸 안에 있으면 지금 시간을 return 해요.",
      "머리를 넣고, 사과가 있으면 지우기만 하고, 없으면 꼬리를 하나 빼요.",
      "이번 시간에 방향을 바꾸는 약속이 있으면 돌아요. 오른쪽은 +1, 왼쪽은 -1이에요.",
    ],
    mistakes: [
      "방향은 그 초의 움직임이 끝난 뒤에 바꿔요.",
    ],
    answer: `from collections import deque

def solution(n, apples, turns):
    apple = {(r, c) for r, c in apples}
    turn = {x: side for x, side in turns}
    dr = [0, 1, 0, -1]  # 오른쪽, 아래, 왼쪽, 위
    dc = [1, 0, -1, 0]
    r = c = 1
    d = 0
    snake = deque([(1, 1)])
    time = 0
    while True:
        time += 1
        r += dr[d]
        c += dc[d]
        if not (1 <= r <= n and 1 <= c <= n) or (r, c) in snake:
            return time
        snake.append((r, c))
        if (r, c) in apple:
            apple.remove((r, c))
        else:
            snake.popleft()
        if time in turn:
            d = (d + 1) % 4 if turn[time] == "D" else (d - 1) % 4
`,
  },
];
