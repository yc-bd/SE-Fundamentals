/**
 * Hand-written quiz questions for the level 0 lessons. They ask the learner
 * to reason (trace a trap, estimate a cost, find the bug), never to recall
 * plain syntax.
 * When `verify` is set, `npm run verify:algo` runs `code` with `input`
 * and checks that stdout equals the correct choice.
 */
import type { ChoiceQuestion } from "./quiz";
import { TOOL_LESSON_QUIZ } from "./toolLessons";

type Q = ChoiceQuestion & { verify?: boolean };

const TOOL_QUIZ: Record<string, Q[]> = {
  "0-1": [
    {
      kind: "choice",
      prompt: "입력이 'abc' 한 줄일 때 출력은?",
      code: `import sys
input = sys.stdin.readline
s = input()
print(len(s))`,
      input: "abc\n",
      verify: true,
      choices: ["4", "3", "abc", "에러"],
      answer: 0,
      why: "readline은 줄 끝의 '\\n'까지 돌려줘요. 그래서 길이가 4예요. input().rstrip()으로 받아야 3이 나와요.",
    },
    {
      kind: "choice",
      prompt: "정점 N개(1번부터)의 인접 리스트로 올바른 것은?",
      choices: [
        "[[] for _ in range(n + 1)]",
        "[[]] * (n + 1)",
        "[[] for _ in range(n)]",
        "{} * (n + 1)",
      ],
      answer: 0,
      why: "[[]] * (n + 1)은 같은 빈 리스트 하나를 n + 1번 가리켜서 한 정점에 넣으면 모두에 들어가요. range(n)이면 n번 정점 칸이 없어요.",
    },
    {
      kind: "choice",
      prompt: "입력이 '3\\n10 20 30\\n'일 때 출력은?",
      code: `import sys
data = sys.stdin.read().split()
it = iter(data)
n = int(next(it))
print(sum(int(next(it)) for _ in range(n)))`,
      input: "3\n10 20 30\n",
      verify: true,
      choices: ["60", "63", "30", "에러"],
      answer: 0,
      why: "read().split()은 줄 구분 없이 토큰 ['3', '10', '20', '30']을 줘요. 첫 토큰으로 n = 3을 꺼내고, 남은 3개를 더해요.",
    },
  ],
  "0-2": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `g = [[0] * 2] * 2
g[0][0] = 1
print(g)`,
      verify: true,
      choices: ["[[1, 0], [1, 0]]", "[[1, 0], [0, 0]]", "[[1, 1], [0, 0]]", "에러"],
      answer: 0,
      why: "[[0] * 2] * 2는 같은 행을 두 번 가리켜요. 한 칸을 바꾸면 두 행이 같이 바뀌어요. [[0] * 2 for _ in range(2)]로 만들어야 해요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `g = [[1, 2], [3, 4], [5, 6]]
print([list(r) for r in zip(*g[::-1])])`,
      verify: true,
      choices: ["[[5, 3, 1], [6, 4, 2]]", "[[1, 3, 5], [2, 4, 6]]", "[[2, 4, 6], [1, 3, 5]]", "[[6, 4, 2], [5, 3, 1]]"],
      answer: 0,
      why: "g[::-1]로 위아래를 뒤집고 zip(*...)으로 전치하면 시계 방향 90도 회전이에요. 3×2 격자가 2×3이 돼요.",
    },
    {
      kind: "choice",
      prompt: "3×3 격자에서 (0, 0)의 위쪽 칸을 검사 없이 g[r - 1][c]로 읽으면?",
      code: `g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
r, c = 0, 0
print(g[r - 1][c])`,
      verify: true,
      choices: ["7", "에러", "1", "0"],
      answer: 0,
      why: "g[-1]은 마지막 행이라 에러 없이 7이 나와요. 파이썬에서 격자 밖 검사를 빼먹으면 조용히 틀린 답이 나오는 이유예요.",
    },
  ],
  "0-3": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `a = [("b", 2), ("a", 2), ("c", 1)]
a.sort(key=lambda x: (-x[1], x[0]))
print([x[0] for x in a])`,
      verify: true,
      choices: ["['a', 'b', 'c']", "['c', 'a', 'b']", "['b', 'a', 'c']", "['c', 'b', 'a']"],
      answer: 0,
      why: "숫자는 -를 붙여 내림차순(2, 2, 1), 같은 2끼리는 문자 오름차순(a, b)이에요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `a = [100, 5, 100, -3]
u = sorted(set(a))
print([u.index(v) for v in a])`,
      verify: true,
      choices: ["[2, 1, 2, 0]", "[3, 1, 2, 0]", "[2, 1, 3, 0]", "[0, 1, 0, 2]"],
      answer: 0,
      why: "좌표 압축이에요. 서로 다른 값 [-3, 5, 100]에 0, 1, 2 순번을 매겨요. 실전에선 u.index 대신 딕셔너리로 O(1)에 찾아요.",
    },
    {
      kind: "choice",
      prompt: "['3', '30', '34']를 이어 붙여 가장 큰 수를 만드는 정렬 기준은?",
      choices: [
        "a + b > b + a 이면 a가 앞 (cmp_to_key)",
        "key=int, reverse=True",
        "key=len",
        "그냥 sort(reverse=True)",
      ],
      answer: 0,
      why: "'3'과 '30'은 '330' > '303'이라 3이 앞이어야 해요. 원소 하나만 보고는 못 정하니 두 개를 비교하는 cmp_to_key를 써요. 문자열 역순 정렬은 '34', '30', '3'으로 틀려요.",
    },
  ],
  "0-4": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `from collections import Counter
a = Counter("aabbc")
b = Counter("abd")
print(sorted((a - b).elements()))`,
      verify: true,
      choices: ["['a', 'b', 'c']", "['a', 'b', 'c', 'd']", "['c']", "['a', 'a', 'b', 'b', 'c']"],
      answer: 0,
      why: "a에는 a2 b2 c1, b에는 a1 b1 d1. 빼면 a1 b1 c1이 남아요. 음수(d)는 버려요.",
    },
    {
      kind: "choice",
      prompt: "N = 100,000일 때 아래 코드가 느린 이유는?",
      code: `queries, nums, cnt = [2, 9], [1, 2, 3], 0
for x in queries:
    if x in nums:   # nums는 리스트
        cnt += 1`,
      choices: [
        "리스트의 in이 O(N)이라 전체 O(N²)",
        "for문 자체가 느려서",
        "cnt += 1이 O(N)이라서",
        "느리지 않다",
      ],
      answer: 0,
      why: "리스트에서 in은 처음부터 끝까지 훑어요. nums = set(nums)로 바꾸면 in이 O(1)이라 전체 O(N)이에요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `seen = set()
seen.add((1, 2))
print((1, 2) in seen, [1, 2] in [[1, 2]])`,
      verify: true,
      choices: ["True True", "True False", "False True", "에러"],
      answer: 0,
      why: "튜플은 집합에 넣을 수 있어요. [1, 2] in [[1, 2]]는 리스트 안을 훑는 비교라 괜찮아요. 하지만 seen.add([1, 2])처럼 리스트를 집합에 넣으면 에러예요.",
    },
  ],
  "0-5": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `import heapq
h = []
for x in [4, 1, 7]:
    heapq.heappush(h, -x)
print(-heapq.heappop(h))`,
      verify: true,
      choices: ["7", "1", "-7", "4"],
      answer: 0,
      why: "-를 붙여 넣으면 가장 큰 수가 가장 작은 음수(-7)가 돼서 먼저 나와요. 꺼낼 때 -를 다시 붙여 7이에요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `from collections import deque
d = deque(maxlen=2)
for x in [1, 2, 3]:
    d.append(x)
d.appendleft(0)
print(list(d))`,
      verify: true,
      choices: ["[0, 2]", "[0, 3]", "[0, 1, 2, 3]", "[2, 3]"],
      answer: 0,
      why: "maxlen=2라 3을 넣을 때 1이 빠져 [2, 3]. appendleft(0)을 하면 반대쪽 끝(3)이 빠져 [0, 2]예요.",
    },
    {
      kind: "choice",
      prompt: "간선 비용이 0 또는 1뿐인 최단 거리에서, 비용 0 간선으로 가는 정점은 deque 어디에 넣을까요?",
      choices: ["appendleft (맨 앞)", "append (맨 뒤)", "넣지 않는다", "가운데"],
      answer: 0,
      why: "0-1 BFS예요. 비용 0이면 지금과 같은 거리라 먼저 처리해야 해서 앞에, 비용 1이면 뒤에 넣어요. 다익스트라 없이 O(V + E)예요.",
    },
  ],
  "0-6": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `res, path = [], []
def go(i):
    if i == 2:
        res.append(path)
        return
    path.append(i)
    go(i + 1)
    path.pop()
go(0)
print(res)`,
      verify: true,
      choices: ["[[]]", "[[0, 1]]", "[[0]]", "[]"],
      answer: 0,
      why: "res에 path 자체를 넣어서, 나중에 pop될 때 저장한 것도 같이 비어요. res.append(path[:])로 복사해야 [[0, 1]]이 남아요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `from functools import cache
calls = 0
@cache
def f(n):
    global calls
    calls += 1
    return n if n < 2 else f(n - 1) + f(n - 2)
print(f(30), calls)`,
      verify: true,
      choices: ["832040 31", "832040 1664079", "832040 30", "에러"],
      answer: 0,
      why: "@cache가 f(0)…f(30)을 한 번씩만 계산해서 31번만 불려요. 캐시가 없으면 166만 번 넘게 불려요.",
    },
    {
      kind: "choice",
      prompt: "정점 10만 개가 일렬로 이어진 그래프를 재귀 DFS로 돌렸더니 RecursionError가 났어요. 가장 확실한 해결은?",
      choices: [
        "리스트를 스택으로 쓰는 반복 DFS로 바꾼다",
        "visited를 set으로 바꾼다",
        "BFS 대신 DFS를 쓴다",
        "input을 readline으로 바꾼다",
      ],
      answer: 0,
      why: "setrecursionlimit로 한도를 올려도 깊이 10만이면 메모리가 부족할 수 있어요. 스택 DFS는 깊이 제한이 없어요.",
    },
  ],
  "0-7": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `print(-7 // 2, int(-7 / 2), -7 % 2)`,
      verify: true,
      choices: ["-4 -3 1", "-3 -3 -1", "-4 -4 1", "-3 -4 -1"],
      answer: 0,
      why: "//는 내림이라 -3.5 → -4, int()는 0 쪽으로 버림이라 -3. %는 //와 짝이 맞게 -7 = 2 × (-4) + 1이라 1이에요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `mask = 0b0101
print([i for i in range(4) if mask >> i & 1])`,
      verify: true,
      choices: ["[0, 2]", "[1, 3]", "[0, 1]", "[2, 0]"],
      answer: 0,
      why: "0b0101은 0번과 2번 비트가 켜져 있어요. mask >> i & 1은 i번 비트를 0/1로 꺼내요.",
    },
    {
      kind: "choice",
      prompt: "'답을 1,000,000,007로 나눈 나머지'에서 a / b mod p를 구하는 방법은? (p는 소수)",
      choices: ["a * pow(b, -1, p) % p", "a // b % p", "(a % p) / (b % p)", "a % p // b"],
      answer: 0,
      why: "나머지 세계에선 나눗셈 대신 역원을 곱해요. pow(b, -1, p)가 b의 역원이에요(페르마 소정리로 pow(b, p - 2, p)도 같아요).",
    },
  ],
  "0-8": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `from itertools import combinations, permutations
print(len(list(combinations(range(5), 2))), len(list(permutations(range(5), 2))))`,
      verify: true,
      choices: ["10 20", "20 10", "10 10", "25 20"],
      answer: 0,
      why: "조합은 순서 무시라 5C2 = 10, 순열은 순서가 다르면 다르니 5P2 = 20이에요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `from itertools import groupby
print([(k, len(list(g))) for k, g in groupby("aabaa")])`,
      verify: true,
      choices: ["[('a', 2), ('b', 1), ('a', 2)]", "[('a', 4), ('b', 1)]", "[('a', 2), ('b', 1)]", "[('b', 1), ('a', 4)]"],
      answer: 0,
      why: "groupby는 연속으로 같은 것끼리만 묶어요. 떨어진 a는 다른 묶음이에요. 전체 개수가 필요하면 Counter.",
    },
    {
      kind: "choice",
      prompt: "N = 12인 순서 정하기 문제에서 permutations로 모든 순서를 시도하면?",
      choices: [
        "12! ≈ 4.8억 가지라 시간 초과",
        "144가지라 충분히 빠름",
        "4096가지라 충분히 빠름",
        "itertools는 항상 빠르다",
      ],
      answer: 0,
      why: "순열은 N!개예요. N ≤ 8~10 정도까지만 완전 탐색이 돼요. 더 크면 비트마스크 DP나 그리디를 찾아야 해요.",
    },
  ],
};

/** Advanced Python lessons (pythonAdv.ts). */
const PY_QUIZ: Record<string, Q[]> = {
  "py-1": [
    {
      kind: "choice",
      prompt: "결과 리스트의 길이가 원래 리스트 a와 항상 같은 것은?",
      choices: ["[x if x > 0 else 0 for x in a]", "[x for x in a if x > 0]", "[x for x in a if x > 0 else 0]", "[x for x in a if x]"],
      answer: 0,
      why: "for 앞의 'A if 조건 else B'는 값을 바꾸기만 해서 길이가 그대로예요. for 뒤의 if는 거르기라 짧아질 수 있어요. for 뒤에 else를 붙이면 SyntaxError예요.",
    },
    {
      kind: "choice",
      prompt: "출력은? (for 두 개는 바깥 → 안쪽 순서로 돌아요)",
      code: `print([(i, j) for i in range(3) for j in range(i)])`,
      verify: true,
      choices: ["[(1, 0), (2, 0), (2, 1)]", "[(0, 1), (0, 2), (1, 2)]", "[(0, 0), (1, 0), (1, 1), (2, 0), (2, 1), (2, 2)]", "[]"],
      answer: 0,
      why: "i = 0이면 range(0)이 비어서 아무것도 없어요. i = 1 → j = 0, i = 2 → j = 0, 1. j < i인 쌍만 나와요.",
    },
    {
      kind: "choice",
      prompt: "a, b 길이가 각각 10만이에요. common = [x for x in a if x in b]가 시간 초과예요. 가장 효과적인 수정은?",
      choices: [
        "b를 미리 set(b)로 바꿔 두고 x in 그 집합을 쓴다",
        "대괄호를 소괄호로 바꿔 제너레이터로 만든다",
        "a를 먼저 정렬한다",
        "컴프리헨션 대신 for + append로 쓴다",
      ],
      answer: 0,
      why: "느린 이유는 컴프리헨션이 아니라 x in 리스트(O(M))가 N번 도는 것, 즉 O(N·M) = 100억이에요. set으로 바꾸면 한 번에 O(1)이라 O(N + M)이에요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `g = (x * x for x in range(4))
print(sum(g), max(g, default=-1))`,
      verify: true,
      choices: ["14 -1", "14 9", "14 14", "에러"],
      answer: 0,
      why: "sum이 제너레이터를 끝까지 써 버려서 max는 빈 것을 받아요. default가 있으니 -1이에요. 두 번 쓸 값은 리스트로 저장해요.",
    },
  ],
  "py-2": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `hits = 0
for i in range(3):
    for j in range(3):
        if j == 1:
            break
        hits += 1
print(hits)`,
      verify: true,
      choices: ["3", "1", "9", "2"],
      answer: 0,
      why: "break는 안쪽 반복만 끝내요. i마다 j = 0에서 한 번 세고 j = 1에서 멈추니 3 × 1 = 3이에요.",
    },
    {
      kind: "choice",
      prompt: "for i in range(n): for j in range(i + 1, n): 안쪽 줄이 도는 횟수는 N = 10만일 때 대략?",
      choices: ["약 50억 번: 절반이어도 O(N²)이라 시간 초과", "약 10만 번", "약 170만 번", "약 100억 번이지만 절반이라 통과"],
      answer: 0,
      why: "N(N − 1) / 2 ≈ 5 × 10⁹이에요. 상수 1/2은 복잡도를 바꾸지 못해요. 정렬·해시·투 포인터처럼 다른 방법이 필요해요.",
    },
    {
      kind: "choice",
      prompt: "출력은? (도는 중에 지워요)",
      code: `a = [2, 2, 3, 2]
for x in a:
    if x == 2:
        a.remove(x)
print(a)`,
      verify: true,
      choices: ["[3, 2]", "[3]", "[2, 3]", "에러"],
      answer: 0,
      why: "0번 칸의 2를 지우면 [2, 3, 2]가 되고 반복은 1번 칸(3)으로 넘어가요. 앞으로 당겨진 2를 건너뛰어요. 2번 칸의 2를 보고 remove는 맨 앞 2를 지워 [3, 2]가 남아요.",
    },
    {
      kind: "choice",
      prompt: "2차원 격자에서 목표를 찾는 즉시 바깥 반복까지 끝내는 가장 깔끔한 방법은?",
      choices: [
        "함수로 감싸고 찾으면 return한다",
        "안쪽 break 다음 줄에 break를 하나 더 쓴다",
        "exit()로 프로그램을 끝낸다",
        "break 2라고 쓴다",
      ],
      answer: 0,
      why: "return은 몇 겹이든 한 번에 빠져나와요. 안쪽 break 바로 다음 줄은 실행되지 않고, exit()는 이후 출력까지 막아요. 파이썬에 break 2는 없어요.",
    },
  ],
  "py-3": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `fs = [lambda: i for i in range(3)]
print([f() for f in fs])`,
      verify: true,
      choices: ["[2, 2, 2]", "[0, 1, 2]", "[0, 0, 0]", "에러"],
      answer: 0,
      why: "lambda는 i의 값을 저장하지 않고 '부를 때' i를 찾아요. 부르는 시점엔 반복이 끝나 i = 2예요. 값을 고정하려면 lambda i=i: i처럼 기본값으로 넘겨요.",
    },
    {
      kind: "choice",
      prompt: "점수 s에서 최고점 학생의 번호를 구해요. 동점이면 '번호가 가장 큰' 학생이어야 해요. 알맞은 것은?",
      choices: [
        "max(range(n), key=lambda i: (s[i], i))",
        "max(range(n), key=lambda i: s[i])",
        "max(range(n), key=lambda i: (s[i], -i))",
        "min(range(n), key=lambda i: (s[i], i))",
      ],
      answer: 0,
      why: "max는 동점이면 먼저 나온 것을 줘요. key에 i를 두 번째 기준으로 넣으면 같은 점수에서 큰 번호가 이겨요. -i를 넣으면 작은 번호가 이겨요.",
    },
    {
      kind: "choice",
      prompt: "출력은? (이웃한 두 수에서 뒤가 더 큰 횟수)",
      code: `a = [3, 7, 2, 9, 4]
print(sum(1 for x, y in zip(a, a[1:]) if y > x))`,
      verify: true,
      choices: ["2", "3", "4", "1"],
      answer: 0,
      why: "zip(a, a[1:])은 (3,7) (7,2) (2,9) (9,4)를 줘요. 뒤가 큰 것은 (3,7)과 (2,9) 두 개예요. 짝은 N − 1개뿐이라 a[i + 1] 범위 실수가 없어요.",
    },
    {
      kind: "choice",
      prompt: "출력은? (빈 목록일 때)",
      code: `print(all(x > 0 for x in []), any(x > 0 for x in []))`,
      verify: true,
      choices: ["True False", "False False", "True True", "False True"],
      answer: 0,
      why: "all은 '반례가 없으면' True, any는 '예가 하나라도 있으면' True예요. 빈 목록엔 반례도 예도 없어요. 입력이 비는 경계에서 결과를 꼭 확인해요.",
    },
  ],
  "py-4": [
    {
      kind: "choice",
      prompt: "출력은?",
      code: `def add(x, bag=[]):
    bag.append(x)
    return bag

print(add(1), add(2))`,
      verify: true,
      choices: ["[1, 2] [1, 2]", "[1] [2]", "[1] [1, 2]", "에러"],
      answer: 0,
      why: "기본값 []는 정의할 때 한 번만 만들어져서 두 호출이 같은 리스트를 써요. print는 두 호출이 끝난 뒤 출력하니 둘 다 [1, 2]예요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `g = [[0] * 3 for _ in range(2)]
h = g[:]
h[0] = [9, 9, 9]
h[1][0] = 5
print(g)`,
      verify: true,
      choices: ["[[0, 0, 0], [5, 0, 0]]", "[[9, 9, 9], [5, 0, 0]]", "[[0, 0, 0], [0, 0, 0]]", "[[9, 9, 9], [0, 0, 0]]"],
      answer: 0,
      why: "h는 바깥 리스트만 새로 만든 얕은 복사예요. h[0] = …은 h의 칸만 바꿔서 g엔 영향이 없어요. h[1][0] = 5는 공유하는 안쪽 행을 고쳐서 g에도 보여요.",
    },
    {
      kind: "choice",
      prompt: "출력은?",
      code: `res, path = [], []
for x in [1, 2]:
    path.append(x)
    res.append(path)
print(res)`,
      verify: true,
      choices: ["[[1, 2], [1, 2]]", "[[1], [1, 2]]", "[[1], [2]]", "[[], []]"],
      answer: 0,
      why: "res에 들어간 두 칸은 같은 path를 가리켜요. 나중에 path가 바뀌면 둘 다 바뀌어 보여요. 그 순간을 저장하려면 path[:]를 넣어요. 백트래킹 결과가 전부 같거나 빈 리스트일 때 원인이에요.",
    },
    {
      kind: "choice",
      prompt: "문자열에 글자를 하나씩 10만 번 s += ch로 붙이는 코드를 고치려 해요. 가장 알맞은 것은?",
      choices: [
        "리스트에 append로 모았다가 마지막에 ''.join(리스트)",
        "s = s + ch로 바꾼다",
        "s를 전역 변수로 바꾼다",
        "print(ch, end='')를 10만 번 부른다",
      ],
      answer: 0,
      why: "문자열은 불변이라 +=마다 새 문자열을 만들 수 있어 최악 O(N²)이에요. 리스트 append는 O(1), join은 한 번에 O(N)이에요. print를 10만 번 부르는 것도 느려요.",
    },
  ],
  "py-5": [
    {
      kind: "choice",
      prompt: "N ≤ 2,000, 시간 제한 1초예요. 파이썬으로 가장 단순하게 통과할 수 있는 복잡도의 상한은?",
      choices: ["O(N²): 약 400만", "O(N³): 약 80억", "O(2ᴺ)", "O(N!)"],
      answer: 0,
      why: "N을 넣어 보면 N² = 4 × 10⁶이라 여유, N³ = 8 × 10⁹은 불가예요. 제약이 2,000 근처면 '이중 반복까지는 된다'는 신호예요.",
    },
    {
      kind: "choice",
      prompt: "길이 N인 리스트에서 아래 함수의 시간 복잡도는?",
      code: `def total(a):
    if not a:
        return 0
    return a[0] + total(a[1:])`,
      choices: ["O(N²)", "O(N)", "O(N log N)", "O(2ᴺ)"],
      answer: 0,
      why: "호출은 N번뿐이지만 a[1:]가 매번 길이 N−1, N−2, … 를 복사해요. 합치면 N²/2예요. 인덱스 i를 넘기면 O(N)이 돼요(그리고 N이 1,000을 넘으면 재귀 한도에도 걸려요).",
    },
    {
      kind: "choice",
      prompt: "출력은? (cnt는 안쪽 줄이 실행된 횟수)",
      code: `cnt = 0
i = 1
while i < 1000:
    for j in range(5):
        cnt += 1
    i *= 2
print(cnt)`,
      verify: true,
      choices: ["50", "5000", "45", "10"],
      answer: 0,
      why: "i가 1, 2, 4, …, 512로 두 배씩 커져서 바깥은 10번(log₂1000 ≈ 10)만 돌아요. 안쪽 5번씩 곱하면 50이에요.",
    },
    {
      kind: "choice",
      prompt: "N = 10만 개를 정렬한 뒤 질문 Q = 10만 개를 이분 탐색으로 답해요. 전체 연산 수는 대략?",
      choices: ["약 340만", "약 100억", "약 20만", "약 17"],
      answer: 0,
      why: "정렬 N log N ≈ 10⁵ × 17 = 170만, 질문 Q log N ≈ 170만. 더하면 약 340만이라 넉넉해요. 질문마다 선형 탐색이면 N × Q = 100억이에요.",
    },
  ],
};

/** One more reasoning question for each DSA tool lesson. */
const MORE_QUIZ: Record<string, Q[]> = {
  "0-1": [
    {
      kind: "choice",
      prompt: "입력은 아래 모양으로 20만 줄까지 와요. 아래 코드가 시간 초과라면 남은 원인은?",
      code: `import sys
input = sys.stdin.readline
n = int(input())
for _ in range(n):
    x = int(input())
    print(x * 2)`,
      input: "3\n1\n2\n3\n",
      choices: [
        "print를 20만 번 부른다 → 결과를 모아 '\\n'.join으로 한 번에 출력",
        "int 변환이 느리다 → float로 받는다",
        "readline이 input()보다 느리다",
        "range가 느리다 → while로 바꾼다",
      ],
      answer: 0,
      why: "입력은 이미 빠르게 읽고 있어요. 남은 병목은 print 호출 횟수예요. 출력도 모아서 한 번에 내보내요.",
    },
  ],
  "0-2": [
    {
      kind: "choice",
      prompt: "격자 BFS에서 이웃 칸 검사를 if not seen[nr][nc] and 0 <= nr < n and 0 <= nc < m: 순서로 쓰면?",
      choices: [
        "nr = n이면 IndexError, nr = -1이면 반대편 칸을 잘못 보므로 범위 검사를 먼저 써야 한다",
        "and는 순서와 상관없이 전부 계산하니 문제없다",
        "seen을 먼저 보는 게 더 빠르니 권장된다",
        "파이썬은 범위를 벗어나면 False를 돌려준다",
      ],
      answer: 0,
      why: "and는 왼쪽부터 계산하다 거짓이면 멈춰요(단락 평가). 범위 검사를 앞에 둬야 범위 밖 칸을 읽지 않아요. 음수 인덱스는 에러 없이 끝 칸을 읽어서 더 찾기 어려운 버그가 돼요.",
    },
  ],
  "0-3": [
    {
      kind: "choice",
      prompt: "(이름, 점수)를 점수 내림차순으로, 동점이면 '입력 순서 그대로' 정렬하려면?",
      choices: [
        "a.sort(key=lambda x: -x[1]) 하나면 된다",
        "동점 순서를 위해 key에 입력 인덱스를 꼭 넣어야 한다",
        "cmp_to_key가 필요하다",
        "정렬 후 동점 구간을 다시 정렬해야 한다",
      ],
      answer: 0,
      why: "파이썬 정렬은 안정 정렬이라 key가 같은 원소는 원래 순서를 지켜요. 따로 처리할 필요가 없어요.",
    },
  ],
  "0-4": [
    {
      kind: "choice",
      prompt: "합이 k인 두 위치의 쌍을 세는 코드예요. add를 검사보다 먼저 했어요. a = [3, 4], k = 6일 때 출력은?",
      code: `a = [3, 4]
k = 6
seen = set()
cnt = 0
for x in a:
    seen.add(x)
    if k - x in seen:
        cnt += 1
print(cnt)`,
      verify: true,
      choices: ["1", "0", "2", "에러"],
      answer: 0,
      why: "3을 넣자마자 6 − 3 = 3을 찾으니 자기 자신과 짝이 돼요. 정답은 0인데 1이 나와요. '지나온 값'만 보려면 검사 뒤에 add해요.",
    },
  ],
  "0-5": [
    {
      kind: "choice",
      prompt: "다익스트라에서 '아직 확정 안 된 정점 중 거리가 가장 짧은 것'을 매번 리스트에서 min으로 찾으면(V = 10만)?",
      choices: [
        "한 번에 O(V)라 전체 O(V²) = 100억, heapq면 O((V + E) log V)",
        "min은 O(1)이라 차이 없다",
        "heapq도 O(V)라 차이 없다",
        "deque.popleft()로 꺼내면 된다",
      ],
      answer: 0,
      why: "최솟값을 반복해서 꺼내는 일은 힙의 몫이에요. heappush/heappop이 O(log N)이에요. deque는 넣은 순서대로만 꺼내요.",
    },
  ],
  "0-6": [
    {
      kind: "choice",
      prompt: "@cache를 붙인 함수 f에 리스트를 넘기면?",
      code: `from functools import cache

@cache
def f(a):
    return sum(a)

print(f([1, 2]))`,
      choices: ["TypeError: 리스트는 해시할 수 없어 캐시 키가 못 된다 → 튜플로 넘긴다", "3", "캐시 없이 3을 출력한다", "None"],
      answer: 0,
      why: "cache는 인자를 딕셔너리 키로 써요. 바뀔 수 있는 리스트는 키가 될 수 없어요. 상태를 tuple이나 비트마스크 정수로 바꿔 넘겨요.",
    },
  ],
  "0-7": [
    {
      kind: "choice",
      prompt: "출력은? (mask &= mask - 1이 하는 일을 생각해 보세요)",
      code: `mask = 0b10110
cnt = 0
while mask:
    mask &= mask - 1
    cnt += 1
print(cnt)`,
      verify: true,
      choices: ["3", "5", "22", "2"],
      answer: 0,
      why: "mask - 1은 가장 낮은 1비트를 0으로, 그 아래를 1로 바꿔요. &하면 가장 낮은 1비트 하나만 사라져요. 그래서 1의 개수(3)만큼 돌아요.",
    },
  ],
  "0-8": [
    {
      kind: "choice",
      prompt: "10개 중 5개를 '순서 상관없이' 고르는 문제에 permutations(a, 5)를 쓰면 combinations보다 몇 배 많이 볼까요?",
      code: `from math import comb, perm
print(comb(10, 5), perm(10, 5), perm(10, 5) // comb(10, 5))`,
      choices: ["120배 (5!)", "5배", "2배", "같다"],
      answer: 0,
      why: "같은 5개를 5! = 120가지 순서로 또 봐요. 순서가 답에 영향이 없으면 combinations로 줄여요.",
    },
  ],
};

export const SYNTAX_QUIZ: Record<string, Q[]> = {
  ...PY_QUIZ,
  ...TOOL_LESSON_QUIZ,
  ...Object.fromEntries(Object.entries(TOOL_QUIZ).map(([id, qs]) => [id, [...qs, ...(MORE_QUIZ[id] ?? [])]])),
};
