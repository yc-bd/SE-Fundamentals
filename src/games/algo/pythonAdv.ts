/**
 * Level 0, first half: "파이썬 심화" lessons for people who already know
 * basic Python (variables, if, for, functions). They come before the DSA
 * tool lessons (0-1 …) in this order: comprehensions → nested loops →
 * functions as values → references and copies → time complexity.
 *
 * Every `output` is the exact stdout of `code` run with `input`
 * (checked natively by `npm run verify:algo`).
 */
import type { SyntaxLesson } from "./syntax";

export const PY_ADV_LESSONS: SyntaxLesson[] = [
  {
    id: "py-1",
    title: "컴프리헨션으로 한 줄에",
    summary: "for + append를 식 하나로. if의 자리, 중첩 순서, 괄호를 뺀 제너레이터까지.",
    examples: [
      {
        title: "for + append → 컴프리헨션",
        explain: [
          "'빈 리스트 만들기 → for → (if) → append' 네 줄은 [식 for 변수 in 반복 if 조건] 한 줄과 같아요.",
          "읽는 순서는 for → if → 식이에요. '어디서 꺼내서, 무엇만 골라, 어떻게 바꿔 담는가'로 읽으면 쉬워요.",
        ],
        code: `nums = [3, 8, 1, 6, 5]
sq = []
for x in nums:
    if x % 2 == 0:
        sq.append(x * x)
print(sq)
print([x * x for x in nums if x % 2 == 0])`,
        output: "[64, 36]\n[64, 36]\n",
      },
      {
        title: "if의 자리: 거르기 vs 바꾸기",
        explain: [
          "for 뒤의 if는 '거르기'예요. 조건이 거짓인 원소는 아예 빠져서 결과가 짧아져요.",
          "for 앞의 x if 조건 else y는 '바꾸기'예요. 모든 원소가 남고 값만 바뀌어요. 이때는 else가 꼭 있어야 해요.",
        ],
        code: `nums = [3, 8, 1, 6, 5]
print([x for x in nums if x > 4])
print([x if x > 4 else 0 for x in nums])`,
        output: "[8, 6, 5]\n[0, 8, 0, 6, 5]\n",
      },
      {
        title: "중첩 컴프리헨션: for는 바깥 → 안쪽 순서",
        explain: [
          "[v for row in g for v in row]의 for 두 개는 이중 for문을 위에서 아래로 쓴 순서와 같아요. 그래서 2차원을 1차원으로 펼쳐요.",
          "[[...] for c in ...]처럼 컴프리헨션 안에 컴프리헨션을 넣으면 2차원 결과가 나와요. 열 방향으로 읽으면 전치(행 ↔ 열)예요.",
          "j를 i + 1부터 돌리면 '서로 다른 두 위치의 쌍'을 한 번씩만 만들어요. 다음 레슨의 이중 for문과 같은 모양이에요.",
        ],
        code: `g = [[1, 2, 3], [4, 5, 6]]
flat = [v for row in g for v in row]
print(flat)
T = [[row[c] for row in g] for c in range(3)]
print(T)
pairs = [(i, j) for i in range(3) for j in range(i + 1, 3)]
print(pairs)`,
        output: "[1, 2, 3, 4, 5, 6]\n[[1, 4], [2, 5], [3, 6]]\n[(0, 1), (0, 2), (1, 2)]\n",
      },
      {
        title: "dict · set 컴프리헨션",
        explain: [
          "{키: 값 for ...}는 딕셔너리, {값 for ...}는 집합이에요. 같은 키가 또 나오면 나중 값으로 덮여요.",
          "좌표 압축이나 '값 → 번호' 표를 만들 때 {w: i for i, w in enumerate(정렬된 목록)} 한 줄이면 돼요.",
          "집합은 순서가 없으니 출력하거나 비교할 땐 sorted로 순서를 정해요.",
        ],
        code: `words = ["apple", "bob", "kiwi", "bob"]
print({w: len(w) for w in words})
print(sorted({w[0] for w in words}))
idx = {w: i for i, w in enumerate(sorted(set(words)))}
print(idx)`,
        output: "{'apple': 5, 'bob': 3, 'kiwi': 4}\n['a', 'b', 'k']\n{'apple': 0, 'bob': 1, 'kiwi': 2}\n",
      },
      {
        title: "괄호를 빼면 제너레이터: sum · any · max에 바로",
        explain: [
          "sum(x * x for x in nums)처럼 대괄호 없이 넘기면 리스트를 만들지 않고 값을 하나씩 흘려보내요. 메모리를 아끼고, any/all은 답이 정해지면 바로 멈춰요.",
          "대신 제너레이터는 한 번 돌면 끝이에요. 같은 제너레이터로 sum을 두 번 하면 두 번째는 0이에요.",
        ],
        code: `nums = [3, 8, 1, 6, 5]
print(sum(x * x for x in nums))
print(any(x > 7 for x in nums), all(x > 0 for x in nums))
gen = (x for x in nums)
print(sum(gen), sum(gen))`,
        output: "135\nTrue True\n23 0\n",
      },
    ],
    pitfalls: [
      "[[0] * m] * n은 같은 행 하나를 n번 가리켜요. 2차원은 [[0] * m for _ in range(n)]으로 만드세요.",
      "컴프리헨션도 반복문이에요. [x for x in a if x in b]에서 b가 리스트면 O(N·M)이에요. b를 set으로 바꿔 두세요.",
      "제너레이터는 한 번만 돌 수 있어요. 두 번 쓸 값은 리스트로 저장하세요.",
    ],
    drill: {
      task: "N × M 격자가 주어져요. 각 열에서 가장 큰 값을 공백으로 구분해 한 줄에 출력하세요. 반복문 대신 컴프리헨션 한 줄로 써 보세요.",
      input: "3 4\n1 9 3 4\n5 2 8 1\n7 6 0 2\n",
      expected: "7 9 8 4\n",
      starter: `n, m = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
# 각 열의 최댓값을 컴프리헨션으로 구해 출력해 보세요
`,
      answer: `n, m = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
print(*[max(g[r][c] for r in range(n)) for c in range(m)])`,
    },
  },
  {
    id: "py-2",
    title: "이중 for문: 쌍, 탈출, 비용",
    summary: "모든 쌍을 한 번씩 보기, 두 겹 반복에서 빠져나오기, 반복 횟수 세기.",
    examples: [
      {
        title: "모든 쌍을 한 번씩: j는 i + 1부터",
        explain: [
          "j를 0부터 돌리면 (i, j)와 (j, i)를 두 번 보고, 자기 자신(i = j)과도 비교해요. 쌍을 한 번씩만 보려면 j를 i + 1부터 시작해요.",
          "이때 비교 횟수는 N(N − 1) / 2예요. 절반으로 줄었지만 여전히 O(N²)이에요. N = 10만이면 약 50억 번이라 시간 안에 못 끝나요.",
        ],
        code: `a = [4, 1, 3, 2]
n = len(a)
cnt = 0
for i in range(n):
    for j in range(i + 1, n):
        if a[i] > a[j]:
            cnt += 1
print(cnt, n * (n - 1) // 2)`,
        output: "4 6\n",
      },
      {
        title: "break는 한 겹만 나와요",
        explain: [
          "안쪽 for의 break는 안쪽 반복만 끝내요. 바깥 반복은 계속 돌아서, 첫 번째로 찾은 9가 아니라 마지막 행의 9가 남아요.",
          "'찾으면 전부 멈추기'는 함수로 감싸고 return하는 게 가장 깔끔해요. 못 찾았을 때 무엇을 돌려줄지도 함수 끝에 분명히 적어요.",
        ],
        code: `g = [[1, 2], [3, 9], [9, 4]]
found = None
for r, row in enumerate(g):
    for c, v in enumerate(row):
        if v == 9:
            found = (r, c)
            break
print(found)

def find(g, t):
    for r, row in enumerate(g):
        for c, v in enumerate(row):
            if v == t:
                return r, c
    return None

print(find(g, 9), find(g, 7))`,
        output: "(2, 0)\n(1, 1) None\n",
      },
      {
        title: "for-else: 끝까지 못 찾았을 때",
        explain: [
          "for 뒤의 else는 'break 없이 끝까지 돌았을 때'만 실행돼요. 플래그 변수 없이 '하나도 없었다'를 처리할 수 있어요.",
          "약수는 √n까지만 보면 돼요. d가 약수면 n // d도 약수라서, 둘 중 작은 쪽은 항상 √n 이하예요. 그래서 O(√n)이에요.",
        ],
        code: `for n in [9, 7, 15]:
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            print(n, "합성수", d)
            break
    else:
        print(n, "소수")`,
        output: "9 합성수 3\n7 소수\n15 합성수 3\n",
      },
      {
        title: "안쪽 범위가 비용을 정한다",
        explain: [
          "a: 안쪽이 항상 N번 → N × N = 256 (O(N²)).",
          "b: 안쪽이 i번 → 0 + 1 + … + 15 = 120. N² / 2라도 O(N²)이에요. 상수는 복잡도에서 빠져요.",
          "c: 안쪽이 j를 두 배씩 키워서 log₂N = 4번 → 16 × 4 = 64 (O(N log N)). '반씩 줄이기/두 배씩 키우기'가 보이면 log예요.",
        ],
        code: `n = 16
a = b = c = 0
for i in range(n):
    for j in range(n):
        a += 1
for i in range(n):
    for j in range(i):
        b += 1
for i in range(n):
    j = 1
    while j < n:
        j *= 2
        c += 1
print(a, b, c)`,
        output: "256 120 64\n",
      },
      {
        title: "돌면서 지우지 말기",
        explain: [
          "for는 내부적으로 '몇 번째 칸'을 하나씩 늘려 가요. 도는 중에 앞 원소를 지우면 뒤 원소가 당겨져서 하나를 건너뛰어요. 그래서 2가 하나 남아요.",
          "남길 것만 골라 새 리스트를 만드는 게 안전하고, remove를 반복하는 것(O(N²))보다 빨라요(O(N)).",
        ],
        code: `a = [1, 2, 2, 3]
for x in a:
    if x == 2:
        a.remove(x)
print(a)
print([x for x in [1, 2, 2, 3] if x != 2])`,
        output: "[1, 2, 3]\n[1, 3]\n",
      },
    ],
    pitfalls: [
      "range(n) 안에 range(n)이면 N = 10만에서 100억 번이에요. 코드를 쓰기 전에 N부터 보세요.",
      "안쪽 반복 변수 이름을 바깥과 같게(i 안에 i) 쓰면 바깥 값이 덮여요.",
      "x in 리스트, 리스트.index, max(리스트)도 안에 반복이 숨어 있어요. 겉으로 for가 하나여도 O(N²)일 수 있어요.",
    ],
    drill: {
      task: "N개의 수에서 합이 K인 두 위치 i < j의 쌍 개수를 출력하세요. (N ≤ 1,000이라 이중 반복으로 충분해요. 같은 쌍을 두 번 세지 않도록 j의 시작을 정하세요.)",
      input: "5 6\n1 5 3 3 2\n",
      expected: "2\n",
      starter: `n, k = map(int, input().split())
a = list(map(int, input().split()))
cnt = 0
# i < j인 모든 쌍을 한 번씩 보세요
print(cnt)
`,
      answer: `n, k = map(int, input().split())
a = list(map(int, input().split()))
cnt = 0
for i in range(n):
    for j in range(i + 1, n):
        if a[i] + a[j] == k:
            cnt += 1
print(cnt)`,
    },
  },
  {
    id: "py-3",
    title: "함수를 값처럼: key · lambda · zip · 언패킹",
    summary: "무엇으로 비교할지 key로 넘기고, 여러 리스트를 짝지어 한 번에 다루기.",
    examples: [
      {
        title: "key 함수: 무엇으로 비교할지 알려 주기",
        explain: [
          "sorted, max, min은 key에 함수를 받아요. 원소마다 key(원소)를 계산해 그 값으로 비교해요.",
          "튜플을 돌려주면 앞 값부터 비교하고, 같을 때만 다음 값을 봐요. 숫자에 −를 붙이면 그 기준만 내림차순이 돼요.",
          "기준이 같으면 원래 순서를 지켜요(안정 정렬). 그래서 len만 기준이면 pear가 kiwi보다 앞에 있어요.",
        ],
        code: `words = ["pear", "fig", "banana", "kiwi"]
print(sorted(words, key=len))
print(max(words, key=len), min(words, key=lambda w: (len(w), w)))
print(sorted(words, key=lambda w: (-len(w), w)))`,
        output: "['fig', 'pear', 'kiwi', 'banana']\nbanana fig\n['banana', 'kiwi', 'pear', 'fig']\n",
      },
      {
        title: "zip과 enumerate: 짝짓기와 번호 매기기",
        explain: [
          "zip(a, b)는 같은 위치끼리 짝을 지은 튜플을 줘요. 이름과 점수처럼 따로 받은 리스트를 함께 정렬할 때 써요.",
          "enumerate(…, start=1)은 1부터 번호를 붙여요. for rank, (name, s) in …처럼 튜플 안의 튜플도 바로 풀 수 있어요.",
          "zip은 짧은 쪽 길이에 맞춰 조용히 멈춰요. 길이가 다르면 에러 없이 데이터가 사라지니 주의해요.",
        ],
        code: `names = ["kim", "lee", "park"]
scores = [90, 72, 85]
ranked = sorted(zip(names, scores), key=lambda t: -t[1])
for rank, (name, s) in enumerate(ranked, start=1):
    print(rank, name, s)
print(list(zip([1, 2, 3], "ab")))`,
        output: "1 kim 90\n2 park 85\n3 lee 72\n[(1, 'a'), (2, 'b')]\n",
      },
      {
        title: "zip(*g)와 zip(a, a[1:])",
        explain: [
          "zip(*g)는 행들을 풀어서 같은 위치끼리 묶어요. 즉 열을 하나씩 줘요. 열 합, 전치, 회전에 써요.",
          "zip(a, a[1:])은 이웃한 두 원소 (a[i], a[i+1])를 차례로 줘요. 차이, 증가 여부, 연속 구간 검사에 편해요.",
        ],
        code: `g = [[1, 2, 3], [4, 5, 6]]
print([sum(col) for col in zip(*g)])
a = [5, 1, 4, 2]
print([y - x for x, y in zip(a, a[1:])])`,
        output: "[5, 7, 9]\n[-4, 3, -2]\n",
      },
      {
        title: "언패킹: 여러 값을 한 번에",
        explain: [
          "first, *rest = …는 첫 값과 나머지 리스트로 나눠요.",
          "a, b = b, a + b는 오른쪽을 '먼저 전부 계산한 뒤' 한꺼번에 넣어요. 그래서 임시 변수 없이 피보나치를 진행할 수 있어요.",
          "print(*리스트)는 원소를 공백으로 이어 출력해요.",
        ],
        code: `first, *rest = [3, 1, 4, 1]
print(first, rest)
a, b = 1, 2
a, b = b, a + b
print(a, b)
pts = [(1, 2), (3, 4)]
print(*[x + y for x, y in pts])`,
        output: "3 [1, 4, 1]\n2 3\n3 7\n",
      },
      {
        title: "any · all: 하나라도 / 전부",
        explain: [
          "any는 참이 하나 나오면, all은 거짓이 하나 나오면 바로 멈춰요. 제너레이터와 함께 쓰면 필요한 만큼만 계산해요.",
          "빈 목록에서 all은 True, any는 False예요. '반례가 하나도 없다'는 참이고 '예가 하나라도 있다'는 거짓이라서요. 경계 입력에서 자주 헷갈려요.",
        ],
        code: `g = ["..#", "...", "#.."]
print(any("#" in row for row in g), all(len(row) == 3 for row in g))
print(all([]), any([]))`,
        output: "True True\nTrue False\n",
      },
    ],
    pitfalls: [
      "반복문에서 만든 lambda는 변수 값을 '부를 때' 읽어요. 나중에 부르면 모두 마지막 값을 봐요.",
      "zip은 짧은 쪽에 맞춰 잘라요. 길이가 다르면 버그를 숨겨요.",
      "max(a, key=…)는 동점이면 먼저 나온 것을 줘요. 뒤의 것을 원하면 key에 인덱스를 넣으세요.",
    ],
    drill: {
      task: "학생 N명의 이름과 국어·영어 점수가 주어져요. 합계 내림차순, 같으면 이름 오름차순으로 '순위 이름 합계'를 한 줄씩 출력하세요.",
      input: "3\nlee 80 90\nkim 90 80\npark 70 70\n",
      expected: "1 kim 170\n2 lee 170\n3 park 140\n",
      starter: `n = int(input())
rows = []
for _ in range(n):
    name, k, e = input().split()
    rows.append((name, int(k) + int(e)))
# key로 정렬하고 enumerate로 순위를 붙여 출력해 보세요
`,
      answer: `n = int(input())
rows = []
for _ in range(n):
    name, k, e = input().split()
    rows.append((name, int(k) + int(e)))
rows.sort(key=lambda t: (-t[1], t[0]))
for rank, (name, s) in enumerate(rows, start=1):
    print(rank, name, s)`,
    },
  },
  {
    id: "py-4",
    title: "참조와 복사: 같은 객체를 가리킬 때",
    summary: "= 은 복사가 아니에요. 백트래킹·격자·함수 인자에서 나는 버그의 대부분이 여기서 나와요.",
    examples: [
      {
        title: "=는 이름표 붙이기",
        explain: [
          "b = a는 리스트를 복사하지 않고 같은 리스트에 이름을 하나 더 붙여요. b를 고치면 a도 바뀌어요.",
          "a[:], list(a), a.copy()는 새 리스트를 만들어요(O(N)). is는 '같은 객체인가', ==는 '값이 같은가'를 물어요.",
        ],
        code: `a = [1, 2, 3]
b = a
b.append(4)
c = a[:]
c.append(5)
print(a, b is a, c is a)`,
        output: "[1, 2, 3, 4] True False\n",
      },
      {
        title: "얕은 복사의 한계: 안쪽 리스트는 공유",
        explain: [
          "g[:]는 바깥 리스트만 새로 만들고, 안쪽 행은 원래 행을 그대로 가리켜요. 그래서 g[0][0]을 바꾸면 s에서도 보여요.",
          "2차원은 [row[:] for row in g]로 행마다 복사하거나 copy.deepcopy를 써요. deepcopy는 느리니 격자 복사엔 행 복사가 좋아요.",
        ],
        code: `import copy
g = [[0, 0], [0, 0]]
s = g[:]
d = copy.deepcopy(g)
r = [row[:] for row in g]
g[0][0] = 7
print(s[0][0], d[0][0], r[0][0])`,
        output: "7 0 0\n",
      },
      {
        title: "함수 인자: 리스트는 바뀌고, 정수는 안 바뀐다",
        explain: [
          "함수에 리스트를 넘기면 같은 리스트를 넘겨요. 함수 안에서 append하면 바깥 리스트가 바뀌어요. DFS에서 visited를 넘기는 이유예요.",
          "정수·문자열·튜플은 바꿀 수 없는(불변) 값이라, 함수 안에서 n += 1을 해도 새 값이 만들어질 뿐 바깥 k는 그대로예요. 결과는 return으로 받아요.",
        ],
        code: `def visit(path, x):
    path.append(x)

def bump(n):
    n += 1
    return n

p = []
visit(p, 1)
visit(p, 2)
k = 5
bump(k)
print(p, k)`,
        output: "[1, 2] 5\n",
      },
      {
        title: "기본값 인자 []는 한 번만 만들어진다",
        explain: [
          "def add(x, bag=[])의 []는 함수를 정의할 때 딱 한 번 만들어져요. 그래서 add를 부를 때마다 같은 리스트에 쌓여요.",
          "print가 두 호출을 다 끝낸 뒤 출력하니 둘 다 같은 리스트 [1, 2]예요. 기본값은 None으로 두고 함수 안에서 새로 만들어요.",
        ],
        code: `def add(x, bag=[]):
    bag.append(x)
    return bag

print(add(1), add(2))

def add2(x, bag=None):
    if bag is None:
        bag = []
    bag.append(x)
    return bag

print(add2(1), add2(2))`,
        output: "[1, 2] [1, 2]\n[1] [2]\n",
      },
      {
        title: "문자열은 불변: 모아서 join",
        explain: [
          "s += 'd'는 s를 고치지 않고 새 문자열을 만들어 s에 붙여요. t는 예전 문자열을 그대로 가리켜요.",
          "반복문에서 문자열에 계속 +=하면 매번 복사가 일어날 수 있어 최악 O(N²)이에요. 조각을 리스트에 모았다가 ''.join으로 한 번에 붙이면 O(N)이에요.",
        ],
        code: `s = "abc"
t = s
s += "d"
print(s, t)
parts = [str(i) for i in range(5)]
print("".join(parts))`,
        output: "abcd abc\n01234\n",
      },
    ],
    pitfalls: [
      "백트래킹에서 res.append(path)는 같은 리스트를 계속 넣어요. res.append(path[:])로 그 순간을 복사하세요.",
      "visited를 [[False] * m] * n으로 만들면 한 칸 방문이 모든 행에 찍혀요.",
      "문자열·정수와 '원소가 모두 해시 가능한' 튜플은 dict 키와 set 원소가 될 수 있어요. 리스트나 (1, [2])처럼 리스트를 품은 튜플을 넣으면 TypeError예요.",
    ],
    drill: {
      task: "1~N 중 2개를 고르는 조합을 사전순으로 한 줄에 하나씩 출력하세요. 시작 코드는 백트래킹으로 res에 모으는데 빈 줄만 찍혀요. 왜 그런지 찾아서 고치세요.",
      input: "3\n",
      expected: "1 2\n1 3\n2 3\n",
      starter: `n = int(input())
res, path = [], []

def go(start):
    if len(path) == 2:
        res.append(path)
        return
    for x in range(start, n + 1):
        path.append(x)
        go(x + 1)
        path.pop()

go(1)
for r in res:
    print(*r)
`,
      answer: `n = int(input())
res, path = [], []

def go(start):
    if len(path) == 2:
        res.append(path[:])
        return
    for x in range(start, n + 1):
        path.append(x)
        go(x + 1)
        path.pop()

go(1)
for r in res:
    print(*r)`,
    },
  },
  {
    id: "py-5",
    title: "시간 복잡도: 숨은 반복까지 세기",
    summary: "N을 보고 허용 복잡도를 정하고, 메서드 안에 숨은 O(N)까지 찾아내기.",
    examples: [
      {
        title: "N을 보고 허용 복잡도 정하기",
        explain: [
          "파이썬은 1초에 대략 1,000만~2,000만 번의 단순 연산을 해요. 복잡도 식에 N의 최댓값을 넣어 연산 수를 어림해요.",
          "N = 10만: O(N²)은 100억이라 불가, O(N log N)은 약 170만이라 여유. N ≤ 20이면 2ᴺ(약 100만)도, N ≤ 10이면 N!(약 360만)도 돼요.",
          "그래서 문제를 읽으면 제약부터 보고 '쓸 수 있는 복잡도'를 먼저 정한 뒤 방법을 찾아요.",
        ],
        code: `for n, name, ops in [(10**5, "O(N²)", (10**5) ** 2), (10**5, "O(N log N)", 10**5 * 17), (20, "O(2^N)", 2**20), (10, "O(N!)", 3628800)]:
    print(name, f"N={n}", ops, "OK" if ops <= 2 * 10**7 else "시간 초과")`,
        output: "O(N²) N=100000 10000000000 시간 초과\nO(N log N) N=100000 1700000 OK\nO(2^N) N=20 1048576 OK\nO(N!) N=10 3628800 OK\n",
      },
      {
        title: "x in 리스트는 숨은 반복문",
        explain: [
          "x in 리스트는 앞에서부터 하나씩 비교해요. 위 이중 반복이 그 동작을 그대로 흉내 낸 것으로, 5개를 찾는 데 15번 비교했어요(1 + 2 + … + N).",
          "집합(set)과 딕셔너리는 해시로 바로 찾아가서 평균 O(1)이에요. '있는지 확인'을 반복한다면 먼저 set으로 바꿔요.",
        ],
        code: `a = list(range(5))
cnt = 0
for x in a:
    for y in a:
        cnt += 1
        if y == x:
            break
print(cnt)
s = set(a)
print(all(x in s for x in a))`,
        output: "15\nTrue\n",
      },
      {
        title: "같은 리스트 연산, 다른 비용",
        explain: [
          "끝에서 넣고 빼기(append, pop())는 O(1)이에요. 앞에서 빼기(pop(0))나 앞에 넣기(insert(0, x))는 나머지를 모두 한 칸씩 옮겨서 O(N)이에요. 큐가 필요하면 deque를 써요.",
          "슬라이싱 a[i:j]는 그 길이만큼 새로 복사해요(O(j − i)). 재귀에서 a[1:]을 넘기면 매번 복사해서 전체 O(N²)이 돼요.",
          "sorted, max, sum, count, index, 리스트 비교(==)도 모두 O(N) 이상이에요. 반복문 안에 있으면 곱해져요.",
        ],
        code: `a = [5, 3, 8]
b = a[1:]
a.append(1)
a.pop()
a.pop(0)
print(a, b)`,
        output: "[3, 8] [3, 8]\n",
      },
      {
        title: "log는 '반씩 줄이기'에서 나온다",
        explain: [
          "100만을 계속 반으로 나누면 19번이면 1이 돼요. 이분 탐색, 힙(heappush/heappop), 정렬의 log가 모두 이렇게 생겨요.",
          "그래서 O(log N)은 N이 10억이어도 약 30번이에요. 정렬 O(N log N) 뒤에 이분 탐색 Q번(Q log N)은 큰 입력에서도 빨라요.",
        ],
        code: `n, steps = 1_000_000, 0
while n > 1:
    n //= 2
    steps += 1
print(steps)`,
        output: "19\n",
      },
      {
        title: "미리 계산해 두면 질문이 O(1)",
        explain: [
          "질문마다 구간을 직접 더하면 O(N × Q)예요. 누적 합 P를 한 번(O(N)) 만들어 두면 질문 하나가 P[r] − P[l − 1]로 O(1)이 돼서 전체 O(N + Q)예요.",
          "'같은 계산을 여러 번 하고 있나?'를 찾는 게 복잡도를 줄이는 첫걸음이에요. 누적 합, 정렬 + 이분 탐색, 해시, DP가 모두 이 생각에서 나와요.",
        ],
        code: `a = [3, 1, 4, 1, 5]
P = [0]
for x in a:
    P.append(P[-1] + x)
qs = [(1, 3), (2, 5)]
print([P[r] - P[l - 1] for l, r in qs])`,
        output: "[8, 11]\n",
      },
    ],
    pitfalls: [
      "복잡도 식에 N의 최댓값을 넣어 연산 수를 어림하세요. 약 1,000만을 넘으면 파이썬에서는 위험해요.",
      "반복문 안의 x in 리스트, 리스트.index, 리스트.count, max(리스트), 리스트.pop(0)은 한 번에 O(N), sorted(…)는 O(N log N)이에요. 문자열 +=는 매번 새로 복사될 수 있어 누적 길이만큼 비용이 커질 수 있어요(구현에 따라 다름). 모두 반복 횟수만큼 곱해져요.",
      "복잡도가 같아도 상수 차이가 커요. 함수 호출과 재귀가 많은 코드는 O(N log N)이어도 느릴 수 있어요.",
    ],
    drill: {
      task: "N개의 수와 Q개의 질문 수가 주어져요. 질문한 수가 배열에 있으면 1, 없으면 0을 공백으로 구분해 한 줄에 출력하세요. N, Q ≤ 10만이라 리스트에 in을 쓰면 시간 초과예요.",
      input: "5 4\n4 1 5 2 3\n1 3 7 9\n",
      expected: "1 1 0 0\n",
      starter: `import sys
input = sys.stdin.readline
n, q = map(int, input().split())
a = list(map(int, input().split()))
qs = list(map(int, input().split()))
# [1 if x in a else 0 for x in qs]는 x in a가 O(N)이라 전체 O(N·Q)예요.
# a를 무엇으로 바꿔 두면 질문 하나가 O(1)이 될까요? 바꾼 뒤 출력해 보세요
`,
      answer: `import sys
input = sys.stdin.readline
n, q = map(int, input().split())
have = set(map(int, input().split()))
print(*[1 if x in have else 0 for x in map(int, input().split())])`,
    },
  },
];
