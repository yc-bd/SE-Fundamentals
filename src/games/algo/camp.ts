/**
 * Level 1: "코테 파이썬 던전". Four worlds, each with three short stages,
 * one coding mission (campMissions.ts) and a boss. Two more worlds are
 * optional (`optional`): syntax that helps in some coding tests and that the
 * main worlds leave out. Nothing on the path waits for them.
 *
 * What gets in: things people who already know basic Python still get wrong
 * (점프 투 파이썬의 헷갈리는 지점), use in nearly every coding test
 * (이것이 코딩테스트다 부록 A), or must recognise from a problem statement
 * (프로그래머스 고득점 Kit의 유형). Plain syntax and rare tricks stay out:
 * when and how to use each tool is explained in level 0 (dsaPython.ts).
 *
 * All text is original. Every `output` and every `verify` answer is the real
 * stdout of the code, and for bug/fill steps the unfixed or differently
 * filled code must NOT give that output (`npm run verify:algo`).
 */
import { CAMP_INTRO } from "./easy/camp";
import type { ChoiceQuestion, Step } from "./quiz";
import { ask, bug, card, fill, match, prints } from "./quizKit";

export type CampStep = Step | (ChoiceQuestion & { verify: true });

export interface CampStage {
  id: string;
  world: number;
  title: string;
  summary: string;
  steps: CampStep[];
}

export interface CampBoss {
  id: string;
  world: number;
  name: string;
  icon: string;
  /** Shown before the fight. */
  taunt: string;
  steps: CampStep[];
}

export interface CampWorld {
  id: number;
  name: string;
  icon: string;
  goal: string;
  stages: string[];
  mission: string;
  boss: string;
  /** Side world: shown apart, never "next". */
  optional?: true;
}

/** Before world 1: the easy problems of level 1 (chapters.ts). Optional. */
export const WARM_UP = { id: 0, name: "몸풀기 · 기초 입출력", icon: "⌨️", goal: "문제의 문장을 코드로 옮기고, 한 번 훑어 답 찾기 (선택)" };

export const CAMP_WORLDS: CampWorld[] = [
  {
    id: 1,
    name: "함정의 숲",
    icon: "🌲",
    goal: "에러 없이 조용히 틀리는 파이썬: 참조와 복사, 슬라이싱, 입력 받기",
    stages: ["w1-1", "w1-2", "w1-3"],
    mission: "p0-1",
    boss: "b1",
  },
  {
    id: 2,
    name: "도구 대장간",
    icon: "⚒️",
    goal: "문제를 보고 도구 고르기: 해시, 정렬 기준, 스택 · 큐 · 힙",
    stages: ["w2-1", "w2-2", "w2-3"],
    mission: "p0-2",
    boss: "b2",
  },
  {
    id: 3,
    name: "미궁",
    icon: "🧭",
    goal: "빠짐없이 찾아보기: 격자 이동, 완전탐색과 백트래킹, DFS · BFS",
    stages: ["w3-1", "w3-2", "w3-3"],
    mission: "p0-3",
    boss: "b3",
  },
  {
    id: 4,
    name: "시간의 탑",
    icon: "⏳",
    goal: "제약을 보고 해결책 찾기: 복잡도, 누적 합 · 이분 탐색, 그리디와 DP",
    stages: ["w4-1", "w4-2", "w4-3"],
    mission: "p0-4",
    boss: "b4",
  },
  {
    id: 5,
    name: "기억의 도서관",
    icon: "📚",
    goal: "구한 답을 다시 쓰기: 순위와 좌표 압축, 메모이제이션, 묶고 돌리기",
    stages: ["w5-1", "w5-2", "w5-3"],
    mission: "p0-5",
    boss: "b5",
    optional: true,
  },
  {
    id: 6,
    name: "숫자 광산",
    icon: "⛏️",
    goal: "수와 글자를 조각내기: 약수와 소수, 비트마스크, 문자열 파싱",
    stages: ["w6-1", "w6-2", "w6-3"],
    mission: "p0-6",
    boss: "b6",
    optional: true,
  },
];

const STAGES: CampStage[] = [
  // ───────────────────────── World 1
  {
    id: "w1-1",
    world: 1,
    title: "복사한 줄 알았는데",
    summary: "참조와 복사",
    steps: [
      card(
        "=는 복사가 아니라 이름표예요",
        ["b = a는 같은 리스트에 이름을 하나 더 붙여요. b를 고치면 a도 바뀌어요.", "따로 쓰려면 a[:]처럼 새 리스트를 만들어요."],
        `a = [1, 2]
b = a
c = a[:]
b.append(3)
print(a, c)`,
        "[1, 2, 3] [1, 2]\n",
      ),
      prints(
        `g = [[0] * 3] * 2
g[0][1] = 1
print(g)`,
        ["[[0, 1, 0], [0, 1, 0]]", "[[0, 1, 0], [0, 0, 0]]", "[[0, 0, 0], [0, 1, 0]]", "[[1, 1, 1], [0, 0, 0]]"],
        "바깥의 * 2는 같은 행을 두 번 가리켜요. 한 칸만 바꿔도 두 행이 함께 바뀌어요. 격자 문제에서 가장 흔한 실수예요.",
      ),
      fill(
        "n행 m열 방문 표를 안전하게 만들어요.",
        `n, m = 2, 3
visited = [▢ for _ in range(▢)]
visited[0][0] = 1
print(visited)`,
        ["[0] * m", "n"],
        ["[0] * n", "m"],
        "[[1, 0, 0], [0, 0, 0]]\n",
        "안쪽은 한 행의 길이(m), 바깥 반복은 행의 개수(n)예요. for가 돌 때마다 행을 새로 만들어서 서로 이어지지 않아요.",
      ),
      card(
        "2차원은 행까지 복사해요",
        ["g[:]는 바깥만 새로 만들고 안쪽 행은 그대로 나눠 써요.", "[row[:] for row in g]처럼 행마다 복사하면 완전히 따로 놀아요."],
        `g = [[1, 2], [3, 4]]
s = g[:]
d = [row[:] for row in g]
g[0][0] = 9
print(s[0][0], d[0][0])`,
        "9 1\n",
      ),
      bug(
        "1~3에서 2개를 고르는 코드인데 [[], [], []]만 나와요. 범인은 몇 번째 줄일까요?",
        `res, path = [], []

def pick(start):
    if len(path) == 2:
        res.append(path)
        return
    for x in range(start, 4):
        path.append(x)
        pick(x + 1)
        path.pop()

pick(1)
print(res)`,
        "res.append(path)",
        "res.append(path[:])",
        "[[1, 2], [1, 3], [2, 3]]\n",
        "res에 path 자체를 넣으면, 나중에 pop으로 비워질 때 저장한 것도 같이 비어요. 그 순간의 모습을 path[:]로 찍어 둬요.",
      ),
      prints(
        `def add(arr, n):
    arr.append(n)
    n += 10

a, k = [], 1
add(a, k)
print(a, k)`,
        ["[1] 1", "[] 1", "[1] 11", "[11] 11"],
        "리스트는 함수 안에서 고치면 바깥도 바뀌어요. 정수는 n += 10을 해도 함수 안의 n만 새 값을 가리켜요. 바꾼 정수가 필요하면 return으로 받아요.",
      ),
      prints(
        `a = [3, 1, 2]
b = a.sort()
print(a, b)`,
        ["[1, 2, 3] None", "[1, 2, 3] [1, 2, 3]", "[3, 1, 2] [1, 2, 3]", "[3, 1, 2] None"],
        "sort, append, reverse는 원래 리스트를 고치고 None을 돌려줘요. 정렬된 새 리스트가 필요하면 sorted(a)예요.",
      ),
    ],
  },
  {
    id: "w1-2",
    world: 1,
    title: "한 줄에 숨은 함정",
    summary: "슬라이싱, 컴프리헨션, 나눗셈",
    steps: [
      fill(
        "n - 1부터 0까지 거꾸로 세요. 0도 나와야 해요.",
        `n = 4
print(*range(▢, ▢, -1))`,
        ["n - 1", "-1"],
        ["n", "0"],
        "3 2 1 0\n",
        "range의 끝은 포함하지 않아요. 0까지 보려면 끝을 한 칸 더 간 -1로 적어요. 뒤에서부터 채우는 DP에서 자주 써요.",
      ),
      card(
        "if의 자리가 뜻을 바꿔요",
        ["for 뒤의 if는 골라 담기예요. 결과가 짧아질 수 있어요.", "for 앞의 A if 조건 else B는 바꿔 담기예요. 길이는 그대로예요."],
        `nums = [3, 8, 1]
print([x for x in nums if x > 2])
print([x if x > 2 else 0 for x in nums])`,
        "[3, 8]\n[3, 8, 0]\n",
      ),
      prints(
        "print([i * j for i in range(1, 3) for j in range(i, 3)])",
        ["[1, 2, 4]", "[1, 2, 2, 4]", "[1, 4]", "[2, 4, 4]"],
        "for 두 개는 왼쪽이 바깥 반복이에요. i = 1이면 j = 1, 2, i = 2면 j = 2만 돌아요.",
        "출력은? 이중 for문으로 펼쳐서 따라가 보세요.",
      ),
      bug(
        "2를 모두 지우려 했는데 [1, 2, 3]이 나와요. 반복 대상을 바꿔야 할 줄은?",
        `nums = [1, 2, 2, 3]
for x in nums:
    if x == 2:
        nums.remove(x)
print(nums)`,
        "for x in nums:",
        "for x in nums[:]:",
        "[1, 3]\n",
        "도는 중에 앞을 지우면 뒤가 당겨져 한 칸을 건너뛰어요. 복사본을 돌면 괜찮아요. 더 좋은 방법은 [x for x in nums if x != 2]로 새로 만드는 거예요.",
      ),
      prints(
        "print(-7 // 2, int(-7 / 2), -7 % 3)",
        ["-4 -3 2", "-3 -3 -1", "-4 -4 2", "-3 -4 1"],
        "//는 더 작은 쪽으로 내려가고(-3.5 → -4), int()는 소수점 아래를 버려요(-3). %의 결과는 나누는 수와 부호가 같아요. 음수가 나오는 문제에서 꼭 확인해요.",
      ),
    ],
  },
  {
    id: "w1-3",
    world: 1,
    title: "글자로 들어온 숫자",
    summary: "int로 바꾸기, 시각 계산, return",
    steps: [
      card(
        "계산하기 전에 숫자로 바꿔요",
        ["‘10 9 8’ 같은 글자는 split()으로 잘라도 여전히 글자 조각이에요.", "int(글자)로 하나씩 숫자로 바꿔야 더하고 비교할 수 있어요."],
        `text = "9 10 8"
parts = text.split()
nums = [int(p) for p in parts]
print(parts)
print(nums, sum(nums))`,
        "['9', '10', '8']\n[9, 10, 8] 27\n",
      ),
      bug(
        "‘9 10 8’에서 가장 큰 점수를 구하는데 10이 아니라 9가 나와요. 고칠 줄은?",
        `def solution(text):
    scores = text.split()
    return max(scores)

print(solution("9 10 8"))`,
        "scores = text.split()",
        "scores = [int(x) for x in text.split()]",
        "10\n",
        "split()으로 자른 것은 아직 글자예요. 글자는 앞에서부터 한 자씩 비교해서 '9'가 '10'보다 커요. 자르면서 바로 int로 바꿔요.",
      ),
      prints(
        `s = "a-b-c"
s.replace("-", "")
print(s, len(s.split("-")))`,
        ["a-b-c 3", "abc 1", "abc 3", "a-b-c 1"],
        "문자열은 바뀌지 않아요. replace는 새 문자열을 돌려줄 뿐이라 s = s.replace(...)로 다시 받아야 해요.",
      ),
      fill(
        "09:05에서 30분 뒤를 09:35로 출력해요.",
        `t = "09:05"
h, m = map(int, t.split(▢))
total = h * 60 + m + 30
print(f"{total // 60:▢}:{total % 60:02d}")`,
        ['":"', "02d"],
        ['" "', "2d", ".2f"],
        "09:35\n",
        "시각은 분 하나로 바꾸면 더하고 빼기 쉬워요. 02d는 두 자리로 맞추고 빈자리를 0으로 채워요. 2d는 공백으로 채워요.",
      ),
      ask(
        "프로그래머스처럼 solution(...) 함수를 채우는 문제예요. 답을 print만 하고 return하지 않으면?",
        ["함수가 None을 돌려줘서 오답이다", "print한 값이 채점된다", "마지막 변수의 값이 자동으로 돌아간다", "문법 에러가 난다"],
        "채점기는 함수가 돌려준(return) 값만 봐요. print는 내가 중간에 확인할 때만 써요.",
      ),
    ],
  },

  // ───────────────────────── World 2
  {
    id: "w2-1",
    world: 2,
    title: "있나? 몇 개? 누구 것?",
    summary: "해시: set, Counter, defaultdict",
    steps: [
      match(
        "상황에 맞는 도구를 골라요.",
        [
          ["이미 지나간 좌표인지 확인", "set"],
          ["글자마다 몇 번 나왔는지", "Counter"],
          ["장르별로 노래를 모으기", "defaultdict(list)"],
          ["이름으로 전화번호 하나 찾기", "dict"],
        ],
        "저장할 값이 없으면 set, 횟수면 Counter, 목록이면 defaultdict(list), 값 하나면 dict예요.",
      ),
      bug(
        "합이 6인 두 수(4와 2)가 있는데 False가 나와요. 잘못된 줄은?",
        `nums, target = [3, 4, 2], 6
seen = set()
found = False
for x in nums:
    if x in seen:
        found = True
    seen.add(x)
print(found)`,
        "if x in seen:",
        "if target - x in seen:",
        "True\n",
        "찾아야 할 것은 나 자신이 아니라 짝(target - x)이에요. 확인한 다음에 add하는 순서도 중요해요. 먼저 넣으면 자기 자신과 짝이 될 수 있어요.",
      ),
      prints(
        `d = {"a": 1}
for k in "ab":
    d[k] = d.get(k, 0) + 1
print(d, d.get("c"))`,
        ["{'a': 2, 'b': 1} None", "{'a': 2, 'b': 1} 0", "{'a': 1, 'b': 1} None", "{'a': 2} None"],
        "get(키, 기본값)은 키가 없으면 기본값을 줘요. 기본값을 안 적으면 None이에요. d[\"c\"]라고 쓰면 KeyError가 나요.",
      ),
      fill(
        "참가자 중 완주하지 못한 한 명을 찾아요. 이름이 같은 사람도 있어요.",
        `from collections import Counter
joined = ["leo", "ana", "ana"]
done = ["leo", "ana"]
left = Counter(▢) - Counter(▢)
print(list(left)[0])`,
        ["joined", "done"],
        ["joined[0]"],
        "ana\n",
        "Counter끼리 빼면 남은 개수만 남아요. set끼리 빼면 ana가 두 명이라는 정보가 사라져서 답을 못 찾아요.",
      ),
      ask(
        "visited = set()에 좌표를 넣는데 visited.add([r, c])에서 TypeError가 나요. 어떻게 고칠까요?",
        ["visited.add((r, c))처럼 튜플로 넣는다", "visited.add(r, c)로 넣는다", "visited를 list로 바꾸는 게 유일한 방법이다", "r과 c를 문자열로 바꿔야만 한다"],
        "set의 원소와 dict의 키는 바뀌지 않는 값이어야 해요. 리스트는 안 되고 튜플은 돼요.",
      ),
    ],
  },
  {
    id: "w2-2",
    world: 2,
    title: "기준이 두 개일 때",
    summary: "정렬 key",
    steps: [
      fill(
        "많이 팔린 순, 같으면 이름순으로 정렬해요.",
        `cnt = {"pop": 3, "trot": 5, "jazz": 3}
order = sorted(cnt, key=lambda g: (▢, ▢))
print(order)`,
        ["-cnt[g]", "g"],
        ["cnt[g]", "-g"],
        "['trot', 'jazz', 'pop']\n",
        "문장에 나온 순서대로 기준을 적어요. 문자열에는 -를 붙일 수 없어요. 딕셔너리를 정렬하면 키의 목록이 나와요.",
      ),
      prints(
        `words = ["bb", "a", "cc", "d"]
print(sorted(words, key=len))`,
        ["['a', 'd', 'bb', 'cc']", "['d', 'a', 'cc', 'bb']", "['a', 'bb', 'cc', 'd']", "['a', 'd', 'cc', 'bb']"],
        "파이썬 정렬은 기준이 같으면 원래 순서를 지켜요(안정 정렬). '같으면 입력 순서대로'라는 조건은 따로 처리하지 않아도 돼요.",
      ),
      bug(
        "숫자를 작은 순으로 정렬했는데 10이 맨 앞에 와요. 고칠 줄은?",
        `nums = ["10", "9", "2"]
nums.sort()
print(*nums)`,
        "nums.sort()",
        "nums.sort(key=int)",
        "2 9 10\n",
        "문자열 '10'은 앞 글자 '1' 때문에 '2'보다 앞이에요. key=int로 비교할 값을 숫자로 바꿔요.",
      ),
      prints(
        `s = [("a", 3), ("b", 5), ("c", 5)]
print(max(s, key=lambda x: x[1])[0], max(s)[0])`,
        ["b c", "c c", "b b", "c b"],
        "key가 같으면 max는 먼저 나온 것을 줘요. key가 없으면 튜플의 첫 값(글자)부터 비교해서 c예요.",
      ),
      ask(
        "3, 30, 34를 이어 붙여 가장 큰 수를 만들어요. 3과 30 중 무엇을 앞에 둘지는 어떻게 정할까요?",
        ["'330'과 '303'처럼 양쪽 순서로 이어 붙여 비교한다", "숫자가 큰 30을 앞에 둔다", "자릿수가 긴 30을 앞에 둔다", "사전순으로 뒤인 30을 앞에 둔다"],
        "330 > 303이라 3이 앞이에요. 하나만 봐서는 정할 수 없는 기준이에요. 코드로는 functools.cmp_to_key를 써요.",
      ),
    ],
  },
  {
    id: "w2-3",
    world: 2,
    title: "꺼내는 순서가 답",
    summary: "스택, 큐, 힙",
    steps: [
      match(
        "상황에 맞는 도구를 골라요.",
        [
          ["가장 최근에 연 괄호와 짝 맞추기", "스택"],
          ["먼저 온 작업부터 처리하기", "큐 (deque)"],
          ["매번 가장 급한 작업 꺼내기", "힙 (heapq)"],
          ["본 적 있는 값인지 확인하기", "집합 (set)"],
        ],
        "문제에서 '다음에 처리할 것'을 어떻게 고르는지 찾으면 도구가 정해져요.",
      ),
      bug(
        "괄호 검사기가 '(()'도 올바르다고 해요. 잘못된 줄은?",
        `def ok(s):
    stack = []
    for ch in s:
        if ch == "(":
            stack.append(ch)
        elif stack:
            stack.pop()
        else:
            return False
    return True

print(ok("(()"), ok("())"))`,
        "return True",
        "return not stack",
        "False False\n",
        "끝까지 돌았어도 닫히지 않은 괄호가 스택에 남아 있으면 틀린 거예요. 스택이 비었는지까지 확인해야 해요.",
      ),
      fill(
        "heapq는 최소 힙이에요. 가장 큰 값을 꺼내 보세요.",
        `import heapq
h = []
for x in [4, 9, 1]:
    heapq.heappush(h, ▢)
print(▢)`,
        ["-x", "-heapq.heappop(h)"],
        ["x", "heapq.heappop(h)"],
        "9\n",
        "부호를 뒤집어 넣으면 가장 큰 수가 가장 작아져요. 꺼낼 때 다시 뒤집어요.",
      ),
      prints(
        `import heapq
h = []
for x in [1, 5, 2]:
    heapq.heappush(h, x)
print(h[1], sorted(h)[1])`,
        ["5 2", "2 2", "2 5", "5 5"],
        "힙은 h[0]이 가장 작다는 것만 약속해요. 나머지는 정렬되어 있지 않아요. 두 번째로 작은 값은 한 번 꺼낸 뒤의 h[0]이에요.",
      ),
      prints(
        `import heapq
h = [(2, "b"), (1, "z"), (2, "a")]
heapq.heapify(h)
print([heapq.heappop(h)[1] for _ in range(3)])`,
        ["['z', 'a', 'b']", "['z', 'b', 'a']", "['a', 'b', 'z']", "['b', 'z', 'a']"],
        "튜플은 첫 값으로 비교하고, 같으면 다음 값으로 비교해요. 그래서 (우선순위, 이름)으로 넣으면 돼요.",
      ),
      ask(
        "10만 명이 선 줄에서 앞사람을 하나씩 빼요. list.pop(0)을 쓰면 느린 이유는?",
        ["앞을 뺄 때마다 뒤의 모두를 한 칸씩 당겨서", "pop(0)이 매번 정렬을 해서", "pop(0)은 뒤에서부터 찾아서", "느리지 않다. pop()과 같다"],
        "한 번에 O(N), 모두 빼면 O(N²)이에요. deque의 popleft()는 O(1)이에요.",
      ),
    ],
  },

  // ───────────────────────── World 3
  {
    id: "w3-1",
    world: 3,
    title: "네 방향으로 걷기",
    summary: "격자, 범위 검사, 회전",
    steps: [
      card(
        "이동은 (행 변화, 열 변화)로 적어요",
        ["r은 아래로, c는 오른쪽으로 커져요. 위로 가면 r이 1 줄어요.", "새 칸이 격자 안인지 먼저 확인하고 나서 읽어요."],
        `n, m = 2, 3
r, c = 0, 0
for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
    nr, nc = r + dr, c + dc
    if 0 <= nr < n and 0 <= nc < m:
        print(nr, nc)`,
        "1 0\n0 1\n",
      ),
      prints(
        `g = [[1, 2], [3, 4]]
r, c = 0, 0
print(g[r - 1][c])`,
        ["3", "에러", "1", "0"],
        "g[-1]은 마지막 행이에요. 파이썬은 음수 번호에 에러를 내지 않아서, 범위 검사를 빼면 조용히 틀려요.",
        "맨 윗줄에서 위 칸을 검사 없이 읽으면?",
      ),
      bug(
        "벽(#)을 세는데 IndexError가 나요. 정사각형 예제만 통과하는 코드예요. 고칠 줄은?",
        `n, m = 2, 4
grid = ["..#.", "...."]
walls = 0
for r in range(m):
    for c in range(m):
        walls += grid[r][c] == "#"
print(walls)`,
        "for r in range(m):",
        "for r in range(n):",
        "1\n",
        "행은 n개, 열은 m개예요. 격자 코드는 n과 m이 다른 입력으로도 꼭 돌려 봐요.",
      ),
      fill(
        "격자를 시계 방향으로 90도 돌려요.",
        `g = [[1, 2],
     [3, 4]]
print([list(row) for row in zip(*▢)])`,
        ["g[::-1]"],
        ["g", "g[0]"],
        "[[3, 1], [4, 2]]\n",
        "위아래를 뒤집은 다음 zip(*)으로 행과 열을 바꾸면 시계 방향 회전이에요. 뒤집지 않으면 전치(행 ↔ 열)만 돼요.",
      ),
      prints(
        `dirs = "북동남서"
d = 3
d = (d + 1) % 4
print(dirs[d], dirs[(d - 2) % 4])`,
        ["북 남", "에러", "서 동", "북 서"],
        "방향을 시계 순서로 적어 두면 오른쪽 회전은 +1, 뒤돌기는 2칸이에요. % 4를 붙이면 끝에서 처음으로 돌아와요.",
      ),
    ],
  },
  {
    id: "w3-2",
    world: 3,
    title: "전부 해 보기",
    summary: "완전탐색과 백트래킹",
    steps: [
      card(
        "해 보기 전에 몇 가지인지 세요",
        ["순서가 다르면 다른 것: permutations. 순서는 상관없는 것: combinations. 자리마다 독립적으로 고르기: product.", "완전탐색은 경우의 수가 대략 천만 이하일 때의 첫 번째 선택지예요."],
        `from itertools import permutations, combinations, product
print(len(list(permutations("abcd", 2))))
print(len(list(combinations("abcd", 2))))
print(len(list(product("ab", repeat=4))))`,
        "12\n6\n16\n",
      ),
      match(
        "문장에서 도구를 찾아요.",
        [
          ["던전을 도는 순서를 정한다", "permutations"],
          ["부원 중 대표 3명을 뽑는다", "combinations"],
          ["전구마다 켤지 끌지 고른다", "product"],
          ["가능한 가로 길이를 하나씩 넣어 본다", "for 반복 하나"],
        ],
        "순서가 결과를 바꾸는지 먼저 물어보세요. 후보가 숫자 하나면 for 하나로 충분해요.",
      ),
      ask(
        "완전탐색으로 풀어도 되는 것은?",
        ["20명 중 3명 뽑기 (1,140가지)", "15명을 줄 세우기 (약 1.3조 가지)", "물건 40개를 각각 넣거나 빼기 (약 1조 가지)", "10만 개 중 3개 뽑기 (약 167조 가지)"],
        "N만 보지 말고 경우의 수를 계산해요. 순열은 N이 10 근처, 부분집합은 20 근처가 한계예요.",
      ),
      fill(
        "숫자마다 '넣기'와 '빼기' 두 갈래로 나눠, 합이 3인 경우를 세요.",
        `nums, target = [1, 2, 3], 3
count = 0

def go(i, total):
    global count
    if i == len(nums):
        count += total == target
        return
    go(i + 1, ▢)  # 넣기
    go(▢, total)  # 빼기

go(0, 0)
print(count)`,
        ["total + nums[i]", "i + 1"],
        ["total", "i"],
        "2\n",
        "넣든 빼든 다음 숫자(i + 1)로 넘어가야 끝나요. i를 그대로 넘기면 영원히 같은 자리를 돌아요. 답은 {3}과 {1, 2}예요.",
      ),
      bug(
        "a, b, c 중 2개를 순서대로 고르는데 결과가 이상해요. 되돌리기가 잘못된 줄은?",
        `out, path = [], []

def go():
    if len(path) == 2:
        out.append("".join(path))
        return
    for ch in "abc":
        if ch in path:
            continue
        path.append(ch)
        go()
        path.pop(0)

go()
print(*out)`,
        "path.pop(0)",
        "path.pop()",
        "ab ac ba bc ca cb\n",
        "방금 넣은 것(맨 뒤)을 빼야 원래 상태로 돌아가요. 백트래킹은 '넣기 → 부르기 → 방금 넣은 것 빼기'가 한 묶음이에요.",
      ),
      prints(
        `from itertools import combinations
c = combinations([1, 2, 3], 2)
print(len(list(c)), len(list(c)))`,
        ["3 0", "3 3", "6 6", "6 0"],
        "itertools의 결과는 한 번 돌면 끝나요. 두 번 쓰려면 list로 저장해 둬요.",
      ),
    ],
  },
  {
    id: "w3-3",
    world: 3,
    title: "깊게 갈까, 가까운 곳부터 볼까",
    summary: "DFS와 BFS",
    steps: [
      card(
        "BFS는 가까운 곳부터 번져요",
        ["큐에서 하나 꺼내 이웃을 넣어요. 처음 도착한 순간이 최소 이동 횟수예요.", "dist에 있으면 이미 방문한 곳이에요. 방문 표시와 거리를 한 번에 관리할 수 있어요."],
        `from collections import deque
graph = {1: [2, 3], 2: [4], 3: [4], 4: []}
dist = {1: 0}
q = deque([1])
while q:
    v = q.popleft()
    for w in graph[v]:
        if w not in dist:
            dist[w] = dist[v] + 1
            q.append(w)
print(dist)`,
        "{1: 0, 2: 1, 3: 1, 4: 2}\n",
      ),
      match(
        "문제에 맞는 탐색을 골라요.",
        [
          ["미로 탈출의 최소 이동 횟수", "BFS"],
          ["이어진 땅 덩어리의 개수", "DFS든 BFS든 가능"],
          ["조건에 맞는 배치를 모두 만들기", "백트래킹"],
          ["길마다 걸리는 시간이 다른 최단 시간", "다익스트라"],
        ],
        "'최소 횟수'이고 한 번 이동의 비용이 모두 같으면 BFS예요. 비용이 다르면 다익스트라예요.",
      ),
      bug(
        "1에서 5까지 최소 2번이면 가는데 4가 나와요. BFS가 아니게 된 줄은?",
        `from collections import deque
graph = {1: [3, 2], 2: [4], 3: [5], 4: [6], 5: [], 6: [5]}
dist = {1: 0}
q = deque([1])
while q:
    v = q.pop()
    for w in graph[v]:
        if w not in dist:
            dist[w] = dist[v] + 1
            q.append(w)
print(dist[5])`,
        "v = q.pop()",
        "v = q.popleft()",
        "2\n",
        "pop()은 맨 뒤를 꺼내서 깊이 우선이 돼요. 그러면 먼저 도착한 길이 최단이라는 보장이 사라져요.",
      ),
      ask(
        "BFS에서 방문 표시는 언제 해야 할까요?",
        ["큐에 넣을 때 바로", "큐에서 꺼낼 때", "모든 탐색이 끝난 뒤", "언제 해도 똑같다"],
        "꺼낼 때 표시하면, 그 사이에 같은 칸이 여러 번 큐에 들어가요. 답은 맞아도 시간 초과나 메모리 초과가 날 수 있어요.",
      ),
      card(
        "재귀는 깊이 한도가 있어요",
        ["파이썬은 재귀가 1,000단계쯤 되면 RecursionError를 내요. 재귀 DFS를 쓸 땐 맨 위에서 한도를 올려요.", "깊이가 10만 가까이 되면 한도를 올려도 위험해요. 그땐 리스트를 스택으로 써요."],
        `import sys
sys.setrecursionlimit(10**6)

def down(n):
    return 0 if n == 0 else 1 + down(n - 1)

print(down(2000))`,
        "2000\n",
      ),
      fill(
        "(0, 0)과 이어진 1의 개수를 세요.",
        `grid = [[1, 1, 0],
        [0, 1, 1]]

def dfs(r, c):
    if not (0 <= r < 2 and 0 <= c < 3) or grid[r][c] == 0:
        return ▢
    grid[r][c] = ▢
    return 1 + dfs(r + 1, c) + dfs(r - 1, c) + dfs(r, c + 1) + dfs(r, c - 1)

print(dfs(0, 0))`,
        ["0", "0"],
        ["1"],
        "4\n",
        "밖이거나 0이면 셀 것이 없으니 0을 돌려줘요. 센 칸은 0으로 지워 다시 세지 않게 해요. 지우지 않으면 두 칸을 끝없이 오가요.",
      ),
    ],
  },

  // ───────────────────────── World 4
  {
    id: "w4-1",
    world: 4,
    title: "제약이 답을 알려 준다",
    summary: "시간 복잡도",
    steps: [
      card("풀이보다 N을 먼저 봐요", [
        "파이썬은 1초에 대략 1,000만~2,000만 번의 단순한 일을 해요.",
        "복잡도 식에 N의 최댓값을 넣어 보세요. N = 10만이면 N²은 100억이라 불가능하고, N log N은 약 170만이라 넉넉해요.",
        "그래서 제약은 힌트예요. 쓸 수 있는 방법을 먼저 좁혀 줘요.",
      ]),
      match(
        "N의 크기와 쓸 수 있는 가장 느린 방법을 짝지어요.",
        [
          ["N ≤ 10", "O(N!) 순열 전부"],
          ["N ≤ 20", "O(2ᴺ) 부분집합 전부"],
          ["N ≤ 2,000", "O(N²) 이중 반복"],
          ["N ≤ 200,000", "O(N log N) 정렬, 힙"],
        ],
        "10! ≈ 363만, 2²⁰ ≈ 105만, 2,000² = 400만, 20만 × 18 ≈ 360만. 모두 천만 아래예요.",
      ),
      prints(
        `cnt, i = 0, 1
while i < 100:
    i *= 2
    cnt += 1
print(cnt)`,
        ["7", "50", "99", "6"],
        "1 → 2 → 4 → … → 64 → 128로 7번이에요. 두 배씩 커지거나 반씩 줄면 log N이에요. N이 10억이어도 약 30번이면 끝나요.",
        "출력은? 반복 횟수를 세어 보세요.",
      ),
      bug(
        "답은 맞지만 N이 10만이면 시간 초과예요. 가장 느린 줄은?",
        `q = list(range(1000))
total = 0
while q:
    total += q.pop(0)
print(total)`,
        "total += q.pop(0)",
        "total += q.pop()",
        "499500\n",
        "for가 하나뿐이어도 pop(0)이 매번 O(N)이라 전체가 O(N²)이에요. 합은 순서와 상관없으니 뒤에서 빼면 O(N)이에요. 순서가 필요하면 deque를 써요.",
        { slow: true },
      ),
      ask(
        "이 코드의 시간 복잡도는? (a의 길이는 N)",
        ["O(N²)", "O(N)", "O(N log N)", "O(2ᴺ)"],
        "a[:i]는 i개를 복사하고 sum은 i개를 더해요. 반복문 안에 반복이 숨어 있어요. 누적 합을 쓰면 O(N)이에요.",
        `a, k = [3, 1, 2], 4
for i in range(len(a)):
    if sum(a[:i]) == k:
        print(i)`,
      ),
      ask(
        "N이 최대 10억이에요. 이 제약이 말해 주는 것은?",
        ["한 번 훑기도 느리다. 이분 탐색이나 계산식을 찾는다", "이중 반복으로 충분하다", "정렬하면 된다", "재귀로 1부터 N까지 보면 된다"],
        "O(N)도 10억 번이라 안 돼요. O(log N)이나 O(1)이 필요하다는 신호예요.",
      ),
    ],
  },
  {
    id: "w4-2",
    world: 4,
    title: "준비해 두고 빠르게 답하기",
    summary: "누적 합과 이분 탐색",
    steps: [
      card(
        "구간 합은 앞에서부터의 합 두 개로 구해요",
        ["p[i]에 앞에서 i개의 합을 적어 둬요. 맨 앞에는 0을 둬요.", "그러면 구간 합이 뺄셈 한 번이에요. 질문이 10만 개여도 괜찮아요."],
        `a = [3, 1, 4, 1, 5]
p = [0]
for x in a:
    p.append(p[-1] + x)
print(p, p[4] - p[1])`,
        "[0, 3, 4, 8, 9, 14] 6\n",
      ),
      fill(
        "l번째부터 r번째까지의 합을 구해요. (첫 원소가 1번째)",
        `a = [3, 1, 4, 1, 5]
p = [0]
for x in a:
    p.append(p[-1] + x)
l, r = 2, 4
print(p[▢] - p[▢])`,
        ["r", "l - 1"],
        ["l", "r - 1"],
        "6\n",
        "r개까지의 합에서 l번째보다 앞의 합(l - 1개)을 빼요. p[l]을 빼면 l번째 값까지 사라져요.",
      ),
      card(
        "정렬된 목록에서 개수 세기: bisect",
        ["bisect_left(a, x)는 x 미만의 개수, bisect_right(a, x)는 x 이하의 개수예요.", "둘을 빼면 어떤 범위에 든 개수를 O(log N)에 알 수 있어요. 정렬은 한 번만 해 두면 돼요."],
        `from bisect import bisect_left, bisect_right
a = [2, 2, 5, 7, 9]
print(bisect_left(a, 2), bisect_right(a, 2))
print(bisect_right(a, 7) - bisect_left(a, 3))`,
        "0 2\n2\n",
      ),
      prints(
        `from bisect import bisect_left
a = [1, 3, 5]
print(bisect_left(a, 4), bisect_left(a, 9))`,
        ["2 3", "-1 -1", "2 2", "1 3"],
        "없는 값이면 들어갈 자리를 줘요. 9는 맨 끝(3)이라 a[3]을 읽으면 에러예요. 값이 있는지 볼 땐 번호 범위와 a[i] == x를 함께 확인해요.",
      ),
      ask(
        "답을 이분 탐색으로 찾을 수 있는 조건은?",
        ["x가 되는지 검사할 수 있고, x가 커지면 '된다 → 안 된다'로 한 번만 바뀐다", "입력이 정렬되어 있기만 하면 된다", "답이 반드시 짝수다", "N이 1,000보다 작다"],
        "랜선을 짧게 자를수록 많이 나오듯, 한 방향으로만 바뀌면 반씩 버릴 수 있어요. '최대 길이', '최소 시간' 문제에서 의심해 보세요.",
      ),
      bug(
        "8, 7, 4짜리 끈을 같은 길이로 잘라 4개 이상 만들어요. 최대 길이는 4인데 3이 나와요. 고칠 줄은?",
        `ropes, need = [8, 7, 4], 4
lo, hi, best = 1, 8, 0
while lo <= hi:
    mid = (lo + hi) // 2
    if sum(x // mid for x in ropes) <= need:
        hi = mid - 1
    else:
        best = mid
        lo = mid + 1
print(best)`,
        "if sum(x // mid for x in ropes) <= need:",
        "if sum(x // mid for x in ropes) < need:",
        "4\n",
        "딱 4개가 나오는 길이도 성공이에요. '이상'과 '초과'의 한 글자가 답을 바꿔요. 검사 조건은 문제의 문장과 나란히 놓고 확인해요.",
      ),
    ],
  },
  {
    id: "w4-3",
    world: 4,
    title: "그리디일까, DP일까",
    summary: "유형 가려내기",
    steps: [
      card(
        "그리디는 반례부터 찾아요",
        ["그리디는 지금 가장 좋아 보이는 것을 고르고 뒤돌아보지 않아요. 빠르지만 틀릴 수 있어요.", "아래는 큰 동전부터 쓰는 코드예요. 6원에 3개를 쓰지만, 3원 두 개면 2개로 충분해요."],
        `left, cnt = 6, 0
for coin in [4, 3, 1]:
    cnt += left // coin
    left %= coin
print(cnt)`,
        "3\n",
      ),
      ask(
        "큰 동전부터 쓰는 그리디가 항상 최소 개수를 주는 것은?",
        ["500 · 100 · 50 · 10원", "4 · 3 · 1원", "10 · 6 · 1원", "9 · 5 · 1원"],
        "큰 동전이 작은 동전의 배수면 작은 것 여러 개를 큰 것 하나로 바꿀 수 있어서 안전해요. 반례: 6원은 3+3, 12원은 6+6, 10원은 5+5.",
      ),
      card(
        "DP는 작은 답으로 큰 답을 만들어요",
        ["dp[i]가 무엇인지 한 문장으로 정해요. 여기서는 'i원을 만드는 최소 동전 수'예요.", "마지막에 쓴 동전이 무엇인지 나눠 보면 식이 나와요. dp[6]은 dp[5], dp[3], dp[2] 중 가장 작은 값에 1을 더해요."],
        `dp = [0] * 7
for i in range(1, 7):
    dp[i] = min(dp[i - c] for c in (1, 3, 4) if i >= c) + 1
print(dp)`,
        "[0, 1, 2, 1, 1, 2, 2]\n",
      ),
      fill(
        "붙어 있는 두 집은 고를 수 없어요. 고른 집의 합을 가장 크게 만들어요.",
        `a = [1, 2, 3, 9, 4]
dp = [0] * 5
dp[0] = a[0]
dp[1] = max(a[0], a[1])
for i in range(2, 5):
    dp[i] = max(dp[▢], dp[▢] + a[i])
print(dp[4])`,
        ["i - 1", "i - 2"],
        ["i", "i - 3"],
        "11\n",
        "i번 집을 안 고르면 바로 앞까지의 답(i - 1), 고르면 한 집 건너 앞까지의 답(i - 2)에 더해요. 두 경우 중 큰 쪽이에요.",
      ),
      bug(
        "겹치지 않는 회의를 최대한 많이 골라요. 답은 2인데 1이 나와요. 고칠 줄은?",
        `meetings = [(1, 10), (2, 3), (4, 5)]
meetings.sort()
end = count = 0
for s, e in meetings:
    if s >= end:
        count += 1
        end = e
print(count)`,
        "meetings.sort()",
        "meetings.sort(key=lambda m: m[1])",
        "2\n",
        "일찍 시작하는 순으로 고르면 긴 회의 하나가 나머지를 막아요. 일찍 끝나는 순으로 골라야 남는 시간이 가장 많아요.",
      ),
      match(
        "문제의 단서와 의심할 유형을 짝지어요.",
        [
          ["지금 가장 좋은 선택을 해도 손해가 없다", "그리디"],
          ["작은 답을 이어 큰 답을 만들고, 같은 계산이 반복된다", "DP"],
          ["경우의 수가 천만보다 훨씬 작다", "완전탐색"],
          ["답을 하나 정하면 가능한지 바로 검사할 수 있다", "이분 탐색"],
        ],
        "처음 보는 문제는 완전탐색이 되는지부터 계산하고, 안 되면 이 단서들을 차례로 확인해요.",
      ),
    ],
  },

  // ───────────────────────── World 5 (optional)
  {
    id: "w5-1",
    world: 5,
    title: "몇 등인지 번호 매기기",
    summary: "순위와 좌표 압축",
    steps: [
      card(
        "값 대신 등수를 써요",
        ["좌표가 10억까지 커도, 필요한 것이 크기 순서뿐이면 작은 번호로 바꿔도 돼요. 이걸 좌표 압축이라고 해요.", "중복을 없애고 정렬한 뒤, 값마다 번호를 적은 딕셔너리를 만들어요."],
        `a = [500, 20, 500, 9000]
order = sorted(set(a))
rank = {v: i for i, v in enumerate(order)}
print([rank[x] for x in a])`,
        "[1, 0, 1, 2]\n",
      ),
      fill(
        "값이 작은 것부터 '원래 번호'를 늘어놓아요.",
        `a = [30, 10, 20]
idx = sorted(range(▢), key=lambda i: ▢)
print(idx)`,
        ["len(a)", "a[i]"],
        ["a", "i"],
        "[1, 2, 0]\n",
        "번호를 정렬하되 비교는 그 번호의 값으로 해요. 정렬한 뒤에도 원래 몇 번째였는지 알아야 할 때 써요.",
      ),
      prints(
        `s = [("kim", 2), ("ahn", 1), ("lee", 1)]
s.sort()
s.sort(key=lambda x: x[1], reverse=True)
print([name for name, _ in s])`,
        ["['kim', 'ahn', 'lee']", "['kim', 'lee', 'ahn']", "['lee', 'ahn', 'kim']", "['ahn', 'lee', 'kim']"],
        "덜 중요한 기준부터 두 번 정렬하면 돼요. 두 번째 정렬에서 점수가 같은 둘은 앞의 순서를 지켜요. reverse=True여도 마찬가지예요. 문자열 기준을 내림차순으로 섞을 때 유용해요.",
      ),
      bug(
        "높은 점수가 1등이고 동점은 같은 등수예요. [2, 1, 4, 2]가 나와야 해요. 고칠 줄은?",
        `s = [80, 90, 70, 80]
order = sorted(s)
print([order.index(x) + 1 for x in s])`,
        "order = sorted(s)",
        "order = sorted(s, reverse=True)",
        "[2, 1, 4, 2]\n",
        "index는 처음 나온 자리를 줘서 동점이 저절로 같은 등수가 돼요. 다만 매번 훑으니 N이 크면 등수를 딕셔너리에 미리 적어 둬요.",
      ),
      prints(
        `a = [1, 4, 9]
print([y - x for x, y in zip(a, a[1:])])`,
        ["[3, 5]", "[3, 5, -9]", "[-3, -5]", "에러"],
        "zip(a, a[1:])은 이웃한 두 값을 짝지어요. 짧은 쪽에서 멈추니 범위를 넘을 걱정이 없어요.",
      ),
      ask(
        "선분 1,000개의 좌표가 0부터 10억까지예요. 겹치는 구간을 배열에 표시하고 싶을 때 먼저 할 일은?",
        ["쓰인 좌표만 모아 작은 번호로 압축한다", "크기 10억짜리 리스트를 만든다", "좌표를 모두 1,000으로 나눈다", "선분을 길이순으로 정렬한다"],
        "실제로 나오는 좌표는 많아야 2,000개예요. 순서만 지키면 작은 배열로 같은 일을 할 수 있어요.",
      ),
    ],
  },
  {
    id: "w5-2",
    world: 5,
    title: "같은 질문에는 한 번만 답하기",
    summary: "메모이제이션과 스택 DFS",
    steps: [
      card(
        "@cache 한 줄이면 답을 기억해요",
        ["같은 인자로 다시 부르면 계산하지 않고 저장한 답을 돌려줘요.", "이 줄이 없으면 fib(80)은 호출이 수만 조 번이라 끝나지 않아요."],
        `from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))`,
        "23416728348467685\n",
      ),
      fill(
        "오른쪽과 아래로만 갈 때 길의 수예요. 답을 직접 적어 둬요.",
        `memo = {}

def ways(r, c):
    if r == 0 or c == 0:
        return 1
    if (r, c) not in memo:
        memo[▢] = ways(r - 1, c) + ways(▢)
    return memo[(r, c)]

print(ways(2, 3))`,
        ["(r, c)", "r, c - 1"],
        ["r - 1, c"],
        "10\n",
        "답을 정하는 값(r, c)이 그대로 키가 돼요. 위에서 오는 길과 왼쪽에서 오는 길을 더해요.",
      ),
      bug(
        "이웃하지 않게 골라 합을 가장 크게 만드는데 TypeError가 나요. 고칠 줄은?",
        `from functools import cache

@cache
def best(nums):
    if not nums:
        return 0
    return max(best(nums[1:]), nums[0] + best(nums[2:]))

print(best([2, 7, 9, 3, 1]))`,
        "print(best([2, 7, 9, 3, 1]))",
        "print(best((2, 7, 9, 3, 1)))",
        "12\n",
        "@cache는 인자를 딕셔너리의 키로 써요. 리스트는 키가 될 수 없어서 튜플로 넘겨요. 실전에서는 잘라 넘기지 말고 번호 i만 넘기는 편이 훨씬 빨라요.",
      ),
      prints(
        `def solve():
    count = 0
    def visit():
        nonlocal count
        count += 1
    visit()
    visit()
    return count

print(solve())`,
        ["2", "0", "1", "에러"],
        "함수 안의 함수가 바로 바깥 함수의 변수를 바꾸려면 nonlocal이 필요해요. 빼면 에러가 나요. solution 함수 안에 재귀를 넣을 때 자주 만나요. 맨 바깥 변수라면 global이에요.",
      ),
      fill(
        "재귀 없이 DFS를 해요. 작은 번호부터 깊게 들어가서 1 2 4 3 순서여야 해요.",
        `graph = {1: [2, 3], 2: [4], 3: [], 4: []}
seen, stack, order = {1}, [1], []
while stack:
    v = stack.▢
    order.append(v)
    for w in ▢:
        if w not in seen:
            seen.add(w)
            stack.append(w)
print(order)`,
        ["pop()", "reversed(graph[v])"],
        ["pop(0)", "graph[v]"],
        "[1, 2, 4, 3]\n",
        "스택은 나중에 넣은 것이 먼저 나와요. 작은 번호를 먼저 보려면 거꾸로 넣어요. 재귀 한도 걱정이 없는 DFS예요.",
      ),
      ask(
        "@cache를 붙여도 거의 빨라지지 않는 재귀는?",
        ["지금까지 고른 순서를 통째로 인자로 넘겨 매번 인자가 다르다", "같은 (r, c)에 여러 길로 도착한다", "fib(n)처럼 작은 n을 여러 번 부른다", "남은 무게와 물건 번호만 인자로 넘긴다"],
        "기억해 둔 답은 똑같은 인자로 다시 물을 때만 쓸모가 있어요. 답을 정하는 데 꼭 필요한 값만 인자로 남겨요.",
      ),
    ],
  },
  {
    id: "w5-3",
    world: 5,
    title: "묶고, 쌓고, 돌리기",
    summary: "groupby, accumulate, rotate",
    steps: [
      card(
        "accumulate는 '여기까지의 답'을 모아요",
        ["기본은 합이라 누적 합이 한 줄이에요. 앞에 0만 붙이면 돼요.", "max를 넘기면 여기까지의 최댓값이 돼요."],
        `from itertools import accumulate
a = [3, 1, 4, 1]
print([0, *accumulate(a)])
print(list(accumulate(a, max)))`,
        "[0, 3, 4, 8, 9]\n[3, 3, 4, 4]\n",
      ),
      prints(
        `from itertools import groupby
print([(k, len(list(g))) for k, g in groupby("aabba")])`,
        ["[('a', 2), ('b', 2), ('a', 1)]", "[('a', 3), ('b', 2)]", "[('a', 2), ('b', 2)]", "[('a', 1), ('b', 1), ('a', 1)]"],
        "groupby는 붙어 있는 것만 묶어요. 떨어진 a는 다른 묶음이에요. 전체 개수가 필요하면 Counter를 써요.",
      ),
      bug(
        "aaabb를 a3b2로 줄이는데 a3만 나와요. 고칠 줄은?",
        `s = "aaabb"
out, cnt = "", 1
for i in range(1, len(s)):
    if s[i] == s[i - 1]:
        cnt += 1
    else:
        out += s[i - 1] + str(cnt)
        cnt = 1
print(out)`,
        "print(out)",
        "print(out + s[-1] + str(cnt))",
        "a3b2\n",
        "글자가 바뀔 때만 적으니 마지막 묶음은 적을 기회가 없어요. 반복이 끝난 뒤 남은 것을 꼭 처리해요. 가장 흔한 빠뜨림이에요.",
      ),
      fill(
        "1~7이 둥글게 앉아 세 번째 사람을 계속 빼요. (요세푸스)",
        `from collections import deque
q = deque(range(1, 8))
out = []
while q:
    q.rotate(▢)
    out.append(q.▢())
print(*out)`,
        ["-2", "popleft"],
        ["2", "pop"],
        "3 6 2 7 5 1 4\n",
        "rotate(-2)는 앞의 두 명을 맨 뒤로 보내요. 그러면 세 번째 사람이 맨 앞에 와요. 양수는 뒤의 것을 앞으로 가져와요.",
      ),
      prints(
        `from collections import deque
q = deque(maxlen=3)
for x in range(5):
    q.append(x)
print(list(q))`,
        ["[2, 3, 4]", "[0, 1, 2]", "[0, 1, 2, 3, 4]", "에러"],
        "maxlen을 넘으면 반대쪽 끝에서 조용히 빠져요. '최근 K개'만 볼 때 편해요.",
      ),
      ask(
        "힙의 가운데에 있는 작업이 취소됐어요. 빠르게 처리하는 방법은?",
        ["취소 표시만 해 두고, 꺼냈을 때 취소된 것이면 버린다", "힙에서 remove로 지운다", "힙을 정렬한 뒤 지운다", "h[0]을 지운다"],
        "remove는 O(N)이고 힙의 모양도 깨뜨려요. 표시해 두고 나중에 버리면 꺼내기 한 번 값이면 돼요. 이중 우선순위 큐 문제의 열쇠예요.",
      ),
    ],
  },

  // ───────────────────────── World 6 (optional)
  {
    id: "w6-1",
    world: 6,
    title: "√N까지만 보면 되는 이유",
    summary: "약수, 소수, 최대공약수",
    steps: [
      card(
        "약수는 짝으로 나와요",
        ["36 = 4 × 9처럼 한쪽이 √36보다 크면 다른 쪽은 작아요. 그래서 √N까지만 나눠 보면 전부 찾아요.", "N이 10억이어도 약 3만 번이면 끝나요."],
        `n = 36
small = [i for i in range(1, int(n ** 0.5) + 1) if n % i == 0]
large = [n // i for i in reversed(small) if i * i != n]
print(small + large)`,
        "[1, 2, 3, 4, 6, 9, 12, 18, 36]\n",
      ),
      bug(
        "4, 6, 8, 9까지 소수라고 해요. 고칠 줄은?",
        `def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5)):
        if n % i == 0:
            return False
    return True

print([x for x in range(1, 12) if is_prime(x)])`,
        "for i in range(2, int(n ** 0.5)):",
        "for i in range(2, int(n ** 0.5) + 1):",
        "[2, 3, 5, 7, 11]\n",
        "range의 끝은 빠지니 √n 자신을 보려면 1을 더해야 해요. 9는 3으로 나눠 봐야 걸러져요.",
      ),
      fill(
        "에라토스테네스의 체로 30 이하의 소수를 세요.",
        `n = 30
prime = [False, False] + [True] * (n - 1)
for i in range(2, int(n ** 0.5) + 1):
    if prime[i]:
        for j in range(▢, n + 1, ▢):
            prime[j] = False
print(sum(prime))`,
        ["i * i", "i"],
        ["i + 1", "2"],
        "10\n",
        "i의 배수를 i칸씩 지워요. i × i보다 작은 배수는 더 작은 소수가 이미 지웠어요.",
      ),
      prints(
        `from math import gcd
a, b = 12, 18
print(gcd(a, b), a * b // gcd(a, b))`,
        ["6 36", "6 216", "2 36", "36 6"],
        "두 수의 곱을 최대공약수로 나누면 최소공배수예요. '동시에 다시 만나는 시각'은 최소공배수, '남김없이 똑같이 나누기'는 최대공약수예요.",
      ),
      prints(
        `from math import isqrt
n = 10**18 - 1
print(isqrt(n), int(n ** 0.5))`,
        ["999999999 1000000000", "999999999 999999999", "1000000000 1000000000", "1000000000 999999999"],
        "실수는 약 16자리까지만 정확해서 아주 큰 수의 제곱근은 틀릴 수 있어요. 수가 크면 isqrt를 써요.",
      ),
      ask(
        "100만 이하의 수를 10만 번 물어보며 소수인지 답해야 해요. 가장 좋은 준비는?",
        ["체로 100만까지 한 번에 구해 두고 바로 답한다", "물어볼 때마다 √N까지 나눈다", "물어볼 때마다 1부터 N까지 나눈다", "물어본 수를 정렬한다"],
        "한두 번이면 √N까지 나누기, 많이 물으면 체예요. 10만 번 × 최대 1,000번 나누기는 1억 번이라 위험해요.",
      ),
    ],
  },
  {
    id: "w6-2",
    world: 6,
    title: "켜고 끄는 스위치",
    summary: "비트마스크, 진법, 나머지",
    steps: [
      card(
        "정수 하나가 스위치 여러 개예요",
        ["이진수의 각 자리가 '골랐다(1), 안 골랐다(0)'를 나타내요. 맨 오른쪽이 0번이에요.", "mask >> i & 1은 i번 스위치가 켜졌는지 봐요."],
        `names = ["a", "b", "c"]
for mask in (0b000, 0b101, 0b111):
    print([names[i] for i in range(3) if mask >> i & 1])`,
        "[]\n['a', 'c']\n['a', 'b', 'c']\n",
      ),
      match(
        "식과 하는 일을 짝지어요.",
        [
          ["mask | (1 << i)", "i번을 켠다"],
          ["mask & ~(1 << i)", "i번을 끈다"],
          ["mask ^ (1 << i)", "i번을 뒤집는다"],
          ["mask >> i & 1", "i번이 켜졌는지 본다"],
        ],
        "1 << i는 i번만 켜진 수예요. |는 하나라도 1이면 1, &는 둘 다 1이어야 1, ^는 서로 다르면 1이에요.",
      ),
      fill(
        "합이 5인 부분집합의 개수를 세요.",
        `a = [1, 2, 3, 4]
cnt = 0
for mask in range(▢):
    total = sum(a[i] for i in range(4) if ▢)
    cnt += total == 5
print(cnt)`,
        ["1 << 4", "mask >> i & 1"],
        ["4", "mask >> i"],
        "2\n",
        "4개를 켜고 끄는 방법은 2⁴ = 16가지예요. & 1을 빼면 위쪽 자리까지 섞여서 켜진 것으로 잘못 봐요. 답은 1+4와 2+3이에요.",
      ),
      prints(
        "print(pow(2, 10, 1000), 2 ** 10 % 1000, -3 % 5)",
        ["24 24 2", "1024 24 2", "24 24 -3", "24 1024 2"],
        "pow(a, b, m)은 계산 중간마다 나머지를 내서 지수가 10억이어도 빨라요. 파이썬의 %는 음수에도 0 이상을 줘서 원형으로 돌 때 편해요.",
      ),
      bug(
        "11을 이진수로 바꾸면 1011인데 1101이 나와요. 고칠 줄은?",
        `def to_base(n, b):
    out = ""
    while n:
        out += str(n % b)
        n //= b
    return out

print(to_base(11, 2), int("1011", 2))`,
        "out += str(n % b)",
        "out = str(n % b) + out",
        "1011 11\n",
        "나머지는 낮은 자리부터 나와요. 앞에 붙이거나 마지막에 뒤집어요. 거꾸로 읽을 땐 int(글자, 진법)이에요. n이 0이면 빈 문자열이 되니 따로 처리해요.",
      ),
      ask(
        "도시 15개 중 어디를 들렀는지를 dp의 번호로 쓰고 싶어요. 알맞은 방법은?",
        ["들른 도시를 비트로 켠 정수 (0 ~ 2¹⁵ - 1)", "들른 도시의 개수", "들른 도시 번호의 합", "마지막으로 들른 도시만"],
        "개수나 합은 서로 다른 상황을 같은 번호로 만들어요. 비트마스크는 집합마다 번호가 하나씩이고, 3만여 개뿐이라 배열에 담겨요.",
      ),
    ],
  },
  {
    id: "w6-3",
    world: 6,
    title: "글자를 조각내기",
    summary: "문자열 파싱",
    steps: [
      card(
        "글자는 번호로 바꿔 계산해요",
        ["ord는 글자를 번호로, chr는 번호를 글자로 바꿔요.", "'a'를 0번으로 맞추고 % 26을 하면 z 다음이 a로 돌아와요."],
        `def shift(ch, k):
    return chr((ord(ch) - ord("a") + k) % 26 + ord("a"))

print("".join(shift(ch, 3) for ch in "wxyz"))`,
        "zabc\n",
      ),
      prints(
        `s = "banana"
print(s.find("na"), s.find("x"), s.count("ana"))`,
        ["2 -1 1", "2 -1 2", "3 -1 1", "2 None 1"],
        "find는 처음 나온 자리, 없으면 -1이에요. count는 겹치는 것을 세지 않아요. 겹쳐서 세려면 자리마다 s[i:].startswith(...)로 확인해요.",
      ),
      bug(
        "c가 든 단어를 고르는데 ['dog']가 나와요. 고칠 줄은?",
        `words = ["cat", "dog", "cow"]
hit = [w for w in words if w.find("c")]
print(hit)`,
        'hit = [w for w in words if w.find("c")]',
        'hit = [w for w in words if "c" in w]',
        "['cat', 'cow']\n",
        "find는 맨 앞에 있으면 0(거짓), 없으면 -1(참)이에요. 뜻이 정반대가 돼요. 있는지만 볼 땐 in을 써요.",
      ),
      fill(
        "글자에 섞인 수를 음수까지 모두 뽑아요.",
        `import re
s = "x=12, y=-7"
print(re.findall(r"▢", s))`,
        ["-?\\d+"],
        ["\\d+", "\\d", "-\\d+"],
        "['12', '-7']\n",
        "\\d+는 숫자가 하나 이상, -?는 빼기 기호가 있어도 되고 없어도 된다는 뜻이에요. 결과는 문자열이라 계산하려면 int로 바꿔요.",
      ),
      prints(
        `print("a,,b".split(","), " a  b ".split())`,
        ["['a', '', 'b'] ['a', 'b']", "['a', 'b'] ['a', 'b']", "['a', '', 'b'] ['', 'a', '', 'b', '']", "['a', ',', 'b'] ['a', 'b']"],
        "구분 기호를 적으면 빈 칸도 하나로 세요. 아무것도 안 적으면 공백이 몇 개든 한 번에 잘라요. split(' ')과 split()은 달라요.",
      ),
      match(
        "f-문자열과 결과를 짝지어요.",
        [
          ['f"{7:03d}"', "007"],
          ['f"{3.14159:.2f}"', "3.14"],
          ['f"{10:b}"', "1010"],
          ['f"{0.5:.0%}"', "50%"],
        ],
        "콜론 뒤가 모양이에요. 03d는 0으로 채운 세 자리, .2f는 소수점 둘째 자리까지 반올림, b는 이진수예요.",
      ),
    ],
  },
];

export const CAMP_BOSSES: CampBoss[] = [
  {
    id: "b1",
    world: 1,
    name: "말없는 버그 유령",
    icon: "👻",
    taunt: "에러 메시지는 없어. 네 답이 틀렸을 뿐이지.",
    steps: [
      prints(
        `board = ["..#", "#.."]
grid = [list(row) for row in board]
copy = grid[:]
copy[0][0] = "X"
print("".join(grid[0]), board[0])`,
        ["X.# ..#", "..# ..#", "X.# X.#", "..# X.#"],
        "grid[:]는 행을 나눠 써서 grid도 바뀌어요. board는 list(row)로 새로 만들기 전의 문자열이라 그대로예요.",
      ),
      bug(
        "앞보다 커진 횟수를 세는데 IndexError가 나요. 고칠 줄은?",
        `a = [1, 5, 2, 8]
up = 0
for i in range(len(a)):
    if a[i] < a[i + 1]:
        up += 1
print(up)`,
        "for i in range(len(a)):",
        "for i in range(len(a) - 1):",
        "2\n",
        "이웃한 쌍은 N - 1개예요. i + 1을 읽는다면 반복도 하나 적게 돌아요.",
      ),
      prints(
        `a = [1, 2, 3]
b = a
a = a + [4]
print(b, a is b)`,
        ["[1, 2, 3] False", "[1, 2, 3, 4] True", "[1, 2, 3, 4] False", "[1, 2, 3] True"],
        "a + [4]는 새 리스트를 만들어 a에 붙여요. b는 옛 리스트에 남아요. a.append(4)나 a += [4]였다면 b도 바뀌었을 거예요.",
      ),
      fill(
        "글자에 섞인 수 12와 3을 뽑아 더해요.",
        `s = "a12b3"
nums = "".join(ch if ch.▢() else ▢ for ch in s).split()
print(sum(map(int, nums)))`,
        ["isdigit", '" "'],
        ["isalpha", '""'],
        "15\n",
        "숫자가 아닌 글자를 공백으로 바꾸고 split하면 수 덩어리만 남아요. 빈 문자열로 바꾸면 123으로 붙어 버려요.",
      ),
      ask(
        "답은 맞는데 시간 초과예요. 코드 안을 보니 확인하려고 넣은 print가 10만 번 실행돼요. 무엇을 할까요?",
        ["print를 지우고 제출한다", "변수 이름을 짧게 한다", "for를 while로 바꾼다", "int 대신 float를 쓴다"],
        "화면에 글자를 찍는 일은 계산보다 훨씬 느려요. print는 확인할 때만 쓰고, 제출하기 전에 지워요.",
      ),
      bug(
        "가운데 값을 구하는데 TypeError가 나요. 고칠 줄은?",
        `a = [3, 1, 2, 5]
mid = len(a) / 2
print(sorted(a)[mid])`,
        "mid = len(a) / 2",
        "mid = len(a) // 2",
        "3\n",
        "/의 결과는 딱 나누어떨어져도 2.0 같은 실수예요. 번호로 쓸 값은 //로 나눠요.",
      ),
      prints(
        `print(list(zip("abc", [1, 2])))`,
        ["[('a', 1), ('b', 2)]", "[('a', 1), ('b', 2), ('c', None)]", "에러", "[('a', 'b', 'c'), (1, 2)]"],
        "zip은 짧은 쪽에 맞춰 조용히 멈춰요. 길이가 다르면 데이터가 말없이 사라져요.",
      ),
      prints(
        `rows = [[0] * 2 for _ in range(2)]
line = rows[1]
line[0] = 7
line = [9, 9]
print(rows)`,
        ["[[0, 0], [7, 0]]", "[[0, 0], [9, 9]]", "[[7, 0], [7, 0]]", "[[0, 0], [0, 0]]"],
        "line[0] = 7은 같은 행을 고친 거라 rows에 보여요. line = [9, 9]는 이름표만 새 리스트로 옮긴 거라 rows는 그대로예요.",
      ),
    ],
  },
  {
    id: "b2",
    world: 2,
    name: "뒤죽박죽 골렘",
    icon: "🗿",
    taunt: "도구는 많지. 그런데 지금 필요한 건 뭐지?",
    steps: [
      ask(
        "모자 3개, 안경 2개가 있어요. 종류마다 하나를 쓰거나 안 쓸 수 있고, 적어도 하나는 써야 해요. 옷이 종류별로 섞여 들어올 때 가장 간단한 풀이는?",
        ["종류별 개수를 세고 (개수 + 1)을 모두 곱한 뒤 1을 뺀다", "모든 조합을 만들어 센다", "이름순으로 정렬해 앞에서부터 고른다", "힙에 넣고 하나씩 꺼낸다"],
        "'안 쓴다'도 선택지 하나예요. (3 + 1) × (2 + 1) - 1 = 11. 개수만 필요하니 Counter면 충분해요.",
      ),
      ask(
        "인쇄 대기열의 맨 앞 문서를 꺼내요. 뒤에 더 중요한 문서가 있으면 맨 뒤로 다시 보내요. 이 동작을 그대로 옮길 도구는?",
        ["deque: popleft로 꺼내고 append로 다시 넣는다", "스택: pop으로 꺼내고 append로 넣는다", "set: 꺼낸 문서를 표시한다", "정렬: 중요도순으로 한 번 정렬하면 끝난다"],
        "앞에서 빼고 뒤에 넣으니 큐예요. 정렬만 하면 중요도가 같은 문서들의 순서가 실제와 달라질 수 있어요.",
      ),
      ask(
        "가장 안 매운 음식 두 개를 꺼내 섞고, 섞은 것을 다시 넣기를 되풀이해요. 음식은 100만 개예요. 알맞은 도구는?",
        ["heapq", "매번 sort", "deque", "Counter"],
        "넣기와 최솟값 꺼내기가 번갈아 나오면 힙이에요. 매번 정렬하면 100만 번 정렬해야 해요.",
      ),
      bug(
        "119가 1195524421의 앞부분이라 True여야 하는데 False가 나와요. 고칠 줄은?",
        `phones = ["119", "97674223", "1195524421"]
phones.sort(key=len)
bad = any(b.startswith(a) for a, b in zip(phones, phones[1:]))
print(bad)`,
        "phones.sort(key=len)",
        "phones.sort()",
        "True\n",
        "사전순으로 정렬하면 앞부분이 같은 번호끼리 붙어요. 그래서 바로 옆만 비교해도 돼요. 길이순은 둘을 떨어뜨려 놓아요.",
      ),
      prints(
        `from collections import Counter
c = Counter("hello")
print(c["l"], c["z"], len(c))`,
        ["2 0 4", "2 0 5", "에러", "2 None 4"],
        "Counter는 없는 키에 0을 줘요. len은 전체 글자 수가 아니라 서로 다른 글자 수(h, e, l, o)예요.",
      ),
      fill(
        "맨 앞사람을 맨 뒤로 보내요.",
        `from collections import deque
q = deque([1, 2, 3, 4])
q.▢(q.▢())
print(list(q))`,
        ["append", "popleft"],
        ["appendleft", "pop"],
        "[2, 3, 4, 1]\n",
        "앞에서 꺼내기는 popleft, 뒤에 넣기는 append예요. 안쪽 괄호가 먼저 실행돼요.",
      ),
      prints(
        `a = [(1, "b"), (2, "a"), (1, "a")]
print(sorted(a, reverse=True))`,
        ["[(2, 'a'), (1, 'b'), (1, 'a')]", "[(2, 'a'), (1, 'a'), (1, 'b')]", "[(1, 'b'), (2, 'a'), (1, 'a')]", "[(1, 'a'), (1, 'b'), (2, 'a')]"],
        "reverse=True는 모든 기준을 뒤집어요. 숫자만 내림차순으로 하려면 key=lambda x: (-x[0], x[1])이에요.",
      ),
      match(
        "연산과 비용을 짝지어요. (원소 N개)",
        [
          ["x in 리스트", "O(N)"],
          ["x in 집합", "O(1)"],
          ["sorted(a)", "O(N log N)"],
          ["heappush(h, x)", "O(log N)"],
        ],
        "이 비용이 반복문 안에 있으면 반복 횟수만큼 곱해져요.",
      ),
    ],
  },
  {
    id: "b3",
    world: 3,
    name: "미궁의 미노타우로스",
    icon: "🐂",
    taunt: "길은 많다. 전부 걸어 볼 시간이 있을까?",
    steps: [
      ask(
        "종이 조각 7장 이하에 숫자가 하나씩 적혀 있어요. 이어 붙여 만들 수 있는 서로 다른 소수의 개수는?",
        ["길이 1~7의 순열을 모두 만들어 set에 모으고 소수인지 확인한다", "조합을 만들어 정렬한다", "가장 큰 숫자부터 이어 붙인다", "BFS로 최단 거리를 구한다"],
        "순서가 다르면 다른 수라 순열이에요. 다 합쳐도 약 1만 3천 가지예요. 011과 11이 같은 수가 되니 int로 바꿔 set에 넣어요.",
      ),
      ask(
        "hit에서 한 번에 한 글자만 바꿔 cog로 가요. 목록에 있는 단어로만 바꿀 수 있어요. 최소 몇 번?",
        ["단어를 정점으로 보고 BFS", "글자 차이의 개수를 세면 끝", "단어를 사전순으로 정렬", "가장 비슷한 단어로만 계속 바꾸기"],
        "'최소 몇 번'이고 한 번 바꾸는 비용이 같으니 BFS예요. 지도가 없어도 '상태 → 다음 상태'가 있으면 그래프예요.",
      ),
      bug(
        "1행 3열에서 갈 수 있는 칸을 세는데 1이 나와요. 고칠 줄은?",
        `n, m = 1, 3
seen = {(0, 0)}
stack = [(0, 0)]
while stack:
    r, c = stack.pop()
    for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in seen:
            seen.add((nr, nc))
            stack.append((nr, nc))
print(len(seen))`,
        "if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in seen:",
        "if 0 <= nr < n and 0 <= nc < m and (nr, nc) not in seen:",
        "3\n",
        "열은 m까지예요. n과 m이 같은 예제에서는 절대 드러나지 않는 버그예요.",
      ),
      prints(
        `def f(n):
    if n == 0:
        return
    f(n - 1)
    print(n, end="")

f(3)`,
        ["123", "321", "0123", "333"],
        "먼저 끝까지 들어간 뒤 돌아오면서 출력해요. print가 f(n - 1)보다 위에 있었다면 321이에요.",
      ),
      fill(
        "2에서 9까지 -1, +1, ×2로 가는 최소 횟수를 구해요.",
        `from collections import deque
dist = {2: 0}
q = deque([2])
while 9 not in dist:
    x = q.▢()
    for y in (x * 2, x - 1, x + 1):
        if 0 <= y <= 100 and y not in dist:
            dist[y] = ▢
            q.append(y)
print(dist[9])`,
        ["popleft", "dist[x] + 1"],
        ["pop", "dist[y] + 1"],
        "3\n",
        "2 → 4 → 8 → 9로 3번이에요. 수직선 위의 점도 정점이에요. 먼저 넣은 것부터 꺼내야 최소 횟수가 돼요.",
      ),
      ask(
        "정점 10만 개가 한 줄로 이어진 그래프에서 재귀 DFS가 런타임 에러예요. 가장 안전한 해결은?",
        ["리스트를 스택으로 써서 반복문으로 바꾼다", "visited를 지운다", "print를 줄인다", "정점 번호를 0부터 다시 매긴다"],
        "재귀 한도를 올려도 깊이 10만은 메모리 때문에 위험해요. 스택을 쓰는 반복문에는 깊이 제한이 없어요.",
      ),
      prints(
        `g = ["ab", "cd"]
g = ["".join(row) for row in zip(*g[::-1])]
print(g)`,
        ["['ca', 'db']", "['ac', 'bd']", "['bd', 'ac']", "['dc', 'ba']"],
        "뒤집으면 cd, ab. 같은 자리끼리 묶으면 (c, a), (d, b)예요. 왼쪽 아래의 c가 왼쪽 위로 오면 시계 방향이에요.",
      ),
      ask(
        "규칙이 열 줄이 넘는 시뮬레이션 문제예요. 코드를 쓰기 전에 할 일로 가장 좋은 것은?",
        ["저장할 상태를 정하고, 규칙을 순서대로 함수로 나눈 뒤 예제 한 턴을 손으로 따라간다", "일단 긴 반복문 하나에 전부 적는다", "먼저 이분 탐색이 되는지 확인한다", "규칙 중 짧은 것부터 아무 순서로 구현한다"],
        "구현 문제는 어려운 생각보다 순서와 빠뜨림에서 틀려요. 한 턴씩 비교하면 어느 규칙이 틀렸는지 바로 보여요.",
      ),
    ],
  },
  {
    id: "b4",
    world: 4,
    name: "시간 초과 마왕",
    icon: "😈",
    taunt: "정답인 건 알아. 그런데 1초 안에 끝나나?",
    steps: [
      ask(
        "보트에는 최대 2명, 무게 한도 안에서만 탈 수 있어요. 5만 명을 옮길 보트의 최소 수는?",
        ["정렬한 뒤 가장 가벼운 사람과 가장 무거운 사람을 짝지어 본다", "모든 짝을 만들어 가장 좋은 것을 고른다", "순열로 타는 순서를 전부 시도한다", "앞에서부터 두 명씩 태운다"],
        "가장 무거운 사람이 가장 가벼운 사람과도 못 타면 혼자 타야 해요. 정렬 O(N log N) 뒤 양 끝에서 한 번 훑으면 끝이에요.",
      ),
      ask(
        "심사관 10만 명이 각자 다른 속도로 10억 명을 심사해요. 모두 끝나는 가장 빠른 시각은?",
        ["시각 t를 이분 탐색하며, t까지 몇 명을 심사할 수 있는지 센다", "힙으로 한 명씩 10억 번 배정한다", "가장 빠른 심사관에게만 보낸다", "10억 명을 정렬한다"],
        "t를 정하면 처리 인원은 t // 속도의 합이라 바로 검사돼요. t가 커질수록 인원도 늘기만 해서 이분 탐색이 돼요.",
      ),
      ask(
        "500층짜리 숫자 삼각형의 꼭대기에서 아래로, 바로 아래 두 칸 중 하나로 내려가요. 지나온 합의 최댓값은?",
        ["칸마다 '여기까지의 최대 합'을 저장하며 내려간다 (DP)", "매번 더 큰 칸으로만 내려간다 (그리디)", "모든 길을 다 가 본다 (2⁴⁹⁹가지)", "층마다 최댓값을 더한다"],
        "큰 칸으로만 가면 그 아래의 더 큰 수를 놓칠 수 있어요. 같은 칸에 여러 길로 오니 최대 합 하나만 저장하면 돼요.",
      ),
      ask(
        "정점 2만 개, 간선 5만 개인 그래프에서 1번과 가장 먼 정점의 개수를 구해요. 간선의 길이는 모두 1이에요.",
        ["1번에서 BFS 한 번으로 거리를 모두 구하고 최댓값의 개수를 센다", "정점마다 BFS를 한다", "플로이드–워셜로 모든 쌍의 거리를 구한다", "간선이 적은 정점을 센다"],
        "출발점이 하나니 BFS 한 번, O(N + M)이면 충분해요. 플로이드–워셜은 2만³이라 불가능해요.",
      ),
      bug(
        "지금까지의 최솟값을 적는 코드예요. 답은 맞지만 N이 10만이면 시간 초과예요. 느린 줄은?",
        `nums = [5, 1, 4, 2, 3]
low = []
for i in range(len(nums)):
    low.append(min(nums[:i + 1]))
print(low)`,
        "low.append(min(nums[:i + 1]))",
        "low.append(min(low[-1], nums[i]) if low else nums[i])",
        "[5, 1, 1, 1, 1]\n",
        "매번 처음부터 자르고 다시 훑어서 O(N²)이에요. 바로 앞의 답과 새 값만 비교하면 O(N)이에요.",
        { slow: true },
      ),
      fill(
        "정렬된 목록에서 5가 몇 개인지 세요.",
        `from bisect import bisect_left, bisect_right
a = [1, 5, 5, 5, 8]
print(▢(a, 5) - ▢(a, 5))`,
        ["bisect_right", "bisect_left"],
        ["a.index"],
        "3\n",
        "5 이하의 개수(4)에서 5 미만의 개수(1)를 빼요. 목록이 아무리 길어도 O(log N)이에요.",
      ),
      prints(
        `dp = [1, 1]
for _ in range(4):
    dp.append(dp[-1] + dp[-2])
print(dp[-1])`,
        ["8", "5", "13", "16"],
        "1, 1, 2, 3, 5, 8이에요. 한 번에 1칸이나 2칸 오르는 계단의 방법 수와 같아요.",
      ),
      ask(
        "예제는 모두 맞는데 제출하면 틀려요. 가장 먼저 할 일은?",
        ["N = 1, 모두 같은 값 같은 작은 입력을 만들어 완전탐색의 답과 비교한다", "코드를 처음부터 다시 쓴다", "같은 코드를 다시 제출한다", "변수 이름을 바꾼다"],
        "작은 반례 하나가 있으면 원인을 금방 찾아요. 느려도 확실한 완전탐색 답은 가장 좋은 채점기예요.",
      ),
    ],
  },
  {
    id: "b5",
    world: 5,
    name: "잊지 않는 사서",
    icon: "🦉",
    taunt: "그 답, 아까도 구하지 않았나?",
    steps: [
      ask(
        "좌표를 압축한 뒤에도 그대로 남는 정보는?",
        ["어느 쪽이 큰지와 같은 값인지", "두 값의 차이", "값들의 평균", "값들의 합"],
        "순서만 남아요. 거리나 넓이가 필요하면 원래 값을 따로 들고 있어야 해요.",
      ),
      prints(
        `a = [40, 10, 30]
rank = [0] * 3
for r, i in enumerate(sorted(range(3), key=lambda i: a[i])):
    rank[i] = r
print(rank)`,
        ["[2, 0, 1]", "[1, 2, 0]", "[0, 1, 2]", "[2, 1, 0]"],
        "작은 순서로 늘어놓은 번호는 1, 2, 0이에요. 그 번호의 자리에 0부터 순위를 적으면 40은 2, 10은 0, 30은 1이에요.",
      ),
      bug(
        "답은 맞지만 f(100)은 끝나지 않아요. 적어 두기만 하고 쓰지 않는 줄은?",
        `memo = {}

def f(n):
    if n < 2:
        return n
    memo[n] = f(n - 1) + f(n - 2)
    return memo[n]

print(f(20))`,
        "memo[n] = f(n - 1) + f(n - 2)",
        "memo[n] = memo[n] if n in memo else f(n - 1) + f(n - 2)",
        "6765\n",
        "메모이제이션은 '있으면 꺼내 쓰기'와 '없으면 구해서 적기'가 한 쌍이에요.",
        { slow: true },
      ),
      fill(
        "자리마다 '여기부터 끝까지의 최댓값'을 구해요.",
        `from itertools import accumulate
a = [3, 9, 2, 5]
print(list(accumulate(▢, ▢))[::-1])`,
        ["a[::-1]", "max"],
        ["a", "min"],
        "[9, 9, 5, 5]\n",
        "뒤에서부터 쌓으려면 뒤집어 넣고, 결과를 다시 뒤집어요. '오늘 사서 나중에 가장 비쌀 때 팔기' 같은 문제에 써요.",
      ),
      prints(
        `from itertools import groupby
words = ["bee", "ant", "bat"]
print({k: list(g) for k, g in groupby(sorted(words), key=lambda w: w[0])})`,
        ["{'a': ['ant'], 'b': ['bat', 'bee']}", "{'b': ['bee', 'bat'], 'a': ['ant']}", "{'a': ['ant'], 'b': ['bee', 'bat']}", "{'a': ['ant'], 'b': ['bee']}"],
        "먼저 정렬해서 같은 것끼리 붙여야 한 묶음이 돼요. 정렬하지 않았다면 b 묶음이 둘로 나뉘고 뒤의 것이 앞의 것을 덮어써요.",
      ),
      ask(
        "go(r, c, left)를 @cache로 기억해요. r과 c는 100가지, left는 50가지예요. 실제로 계산하는 횟수는 많아야?",
        ["약 50만 번. 서로 다른 (r, c, left)의 개수만큼", "약 1만 번. 칸의 개수만큼", "250번. 세 수의 합만큼", "4의 이동 횟수 제곱 번"],
        "메모이제이션의 비용은 '상태의 개수 × 한 상태에서 하는 일'이에요. 100 × 100 × 50 = 50만이라 넉넉해요.",
      ),
      prints(
        `a = [1, 2, 3, 4, 5]
k = 7 % len(a)
print(a[k:] + a[:k])`,
        ["[3, 4, 5, 1, 2]", "[4, 5, 1, 2, 3]", "[1, 2, 3, 4, 5]", "에러"],
        "5칸 돌면 제자리라 7칸은 2칸과 같아요. 돌리는 횟수가 10억이어도 나머지만 남기면 돼요.",
      ),
    ],
  },
  {
    id: "b6",
    world: 6,
    name: "나머지 용",
    icon: "🐲",
    taunt: "나누고 또 나눠 봐라. 마지막에 남는 건 나다.",
    steps: [
      ask(
        "1부터 100만까지 모든 수의 약수 개수를 구해요. 가장 빠른 방법은?",
        ["i마다 i의 배수 칸에 1씩 더한다", "수마다 1부터 자기 자신까지 나눠 본다", "수마다 √N까지 나눠 본다", "소수만 구하고 나머지는 2개로 센다"],
        "배수를 도는 횟수는 N/1 + N/2 + N/3 + …로 약 1,400만 번이에요. 체와 같은 생각이에요. 수마다 √N까지 나누면 수억 번이에요.",
      ),
      prints(
        `x = 0b1011
print(x & 1, x >> 1, bin(x).count("1"))`,
        ["1 5 3", "1 5 4", "1 22 3", "0 5 3"],
        "& 1은 맨 끝자리(홀수인지), >> 1은 2로 나눈 몫, bin의 1을 세면 켜진 스위치의 개수예요. 11 // 2 = 5예요.",
      ),
      bug(
        "7 × 8 × 9의 일의 자리는 4인데 0이 나와요. 고칠 줄은?",
        `MOD = 10
total = 1
for x in [7, 8, 9]:
    total = total * x // MOD
print(total)`,
        "total = total * x // MOD",
        "total = total * x % MOD",
        "4\n",
        "//는 몫, %는 나머지예요. 곱할 때마다 나머지를 내도 마지막 답은 같아서, 수가 커지기 전에 줄일 수 있어요.",
      ),
      fill(
        "최대공약수를 직접 구해요. (유클리드 호제법)",
        `def gcd(a, b):
    if b == 0:
        return a
    return gcd(▢, ▢)

print(gcd(48, 36))`,
        ["b", "a % b"],
        ["a", "a // b"],
        "12\n",
        "(48, 36) → (36, 12) → (12, 0)이에요. 나머지가 0이 되는 순간 앞의 수가 답이에요.",
      ),
      prints(
        `s = "a1b22"
print([ch for ch in s if ch.isdigit()], s.isalnum())`,
        ["['1', '2', '2'] True", "['1', '22'] True", "['1', '2', '2'] False", "[1, 2, 2] True"],
        "한 글자씩 보니 22가 나뉘어요. 덩어리로 뽑으려면 re.findall이 필요해요. isalnum은 글자와 숫자로만 되어 있는지 봐요.",
      ),
      ask(
        "답을 1,000,000,007로 나눈 나머지로 내라고 해요. 계산 중간에 나머지를 내면 틀릴 수 있는 연산은?",
        ["나눗셈", "덧셈", "곱셈", "뺄셈"],
        "덧셈 · 뺄셈 · 곱셈은 중간에 나머지를 내도 괜찮아요. 나눗셈은 pow(b, -1, MOD)를 곱하는 방식으로 바꿔야 해요.",
      ),
      prints(
        `print(sorted("listen") == sorted("silent"), "".join(sorted("cab")))`,
        ["True abc", "False abc", "True cab", "True ['a', 'b', 'c']"],
        "글자를 정렬하면 순서만 다른 단어가 같아져요. 이걸 딕셔너리의 키로 쓰면 애너그램끼리 모을 수 있어요. sorted는 리스트라 join으로 다시 붙여요.",
      ),
    ],
  },
];

/** Every stage starts with an everyday picture. */
export const CAMP_STAGES: CampStage[] = STAGES.map((s) => ({ ...s, steps: [...CAMP_INTRO[s.id], ...s.steps] }));

export const getCampStage = (id: string) => CAMP_STAGES.find((s) => s.id === id);
export const getCampBoss = (id: string) => CAMP_BOSSES.find((b) => b.id === id);
export const campWorldOf = (ref: string) => CAMP_WORLDS.find((w) => w.boss === ref || w.mission === ref || w.stages.includes(ref));

/** Where a practice keeps its unfinished code. p0-1 was rewritten, so code saved for the old task must not come back. */
export const draftKey = (practiceId: string) => (practiceId === "p0-1" ? "p0-1.v2" : practiceId);
