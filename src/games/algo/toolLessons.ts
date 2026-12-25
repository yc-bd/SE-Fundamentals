/**
 * Level 0, last two lessons: string methods / parsing, and choosing the right
 * module. Outputs are checked natively by `npm run verify:algo`.
 */
import type { ChoiceQuestion } from "./quiz";
import type { SyntaxLesson } from "./syntax";

export const TOOL_LESSONS: SyntaxLesson[] = [
  {
    id: "0-9",
    title: "문자열 메서드와 파싱",
    summary: "구현 문제의 입력은 대부분 문자열이에요. 자르고, 찾고, 바꾸고, 형식에 맞춰 출력하기.",
    examples: [
      {
        title: "자르고 다시 붙이기: split · strip · join",
        explain: [
          "split()은 공백이 몇 칸이든 한 번에 잘라요. split(\":\")처럼 기준을 주면 그 글자에서만 잘라요.",
          "시각은 '분'으로 바꾸면 빼기와 비교가 쉬워요. 다시 시각으로 보여 줄 땐 // 60과 % 60을 써요.",
          "strip()은 양 끝의 공백과 줄바꿈만 지워요. 가운데 공백은 그대로예요.",
        ],
        code: `line = "  09:05 kim IN \\n"
time, name, kind = line.split()
h, m = map(int, time.split(":"))
print(h * 60 + m, name, kind)
print("-".join(["2026", "01", "05"]))
print(repr(line.strip()))`,
        output: "545 kim IN\n2026-01-05\n'09:05 kim IN'\n",
      },
      {
        title: "글자 판별과 밀기: isdigit · isalpha · ord · chr",
        explain: [
          "isdigit(), isalpha(), isupper()는 글자의 종류를 True/False로 알려 줘요.",
          "ord는 글자를 번호로, chr는 번호를 글자로 바꿔요. 'a'를 0번으로 맞추고 % 26을 하면 z 다음이 a로 돌아와요.",
        ],
        code: `s = "xyz-3"
out = []
for ch in s:
    if ch.isalpha():
        out.append(chr((ord(ch) - ord("a") + 3) % 26 + ord("a")))
    elif ch.isdigit():
        out.append(str(int(ch) + 1))
    else:
        out.append(ch)
print("".join(out))`,
        output: "abc-4\n",
      },
      {
        title: "찾기와 바꾸기: find · count · replace · startswith",
        explain: [
          "find는 처음 나온 위치를 주고 없으면 -1이에요. index는 없으면 에러가 나요.",
          "count와 replace는 겹치는 부분을 세지 않아요. 'aaaa'에서 'aa'는 2번이에요. 겹쳐 세려면 모든 시작 위치를 직접 봐요.",
          "startswith(p, i)는 i번부터 p로 시작하는지 봐요. 자른 문자열과 비교할 때 생기는 범위 실수를 줄여 줘요.",
        ],
        code: `s = "aaaa"
print(s.find("b"), s.count("aa"))
print(sum(s.startswith("aa", i) for i in range(len(s))))
print("a.b.c".replace(".", ""))`,
        output: "-1 2\n3\nabc\n",
      },
      {
        title: "출력 형식 맞추기: f-string",
        explain: [
          ":02d는 두 자리로 맞추고 빈자리를 0으로 채워요. 시각과 날짜 출력에 꼭 필요해요.",
          ":.2f는 소수 둘째 자리까지 보여 주고, :>5는 다섯 칸에 오른쪽 정렬해요. :b는 이진수예요.",
        ],
        code: `t = 545
print(f"{t // 60:02d}:{t % 60:02d}")
print(f"{2 / 3:.2f}|{42:>5}|{10:b}")`,
        output: "09:05\n0.67|   42|1010\n",
      },
      {
        title: "섞인 문자열에서 골라내기: re",
        explain: [
          "re.findall(r'\\d+', s)는 연속한 숫자 덩어리를 모두 뽑아요. \\d는 숫자 하나, +는 '하나 이상'이에요.",
          "re.sub(패턴, 바꿀 것, s)는 맞는 부분을 모두 바꿔요. [^a-z]는 '소문자가 아닌 글자'예요.",
          "간단한 자르기는 split으로 충분해요. 규칙이 섞여 있을 때만 re를 꺼내요.",
        ],
        code: `import re
s = "x12y-3z450"
print(re.findall(r"\\d+", s))
print(re.findall(r"-?\\d+", s))
print(re.sub(r"[^a-z]", "", s))`,
        output: "['12', '3', '450']\n['12', '-3', '450']\nxyz\n",
      },
    ],
    pitfalls: [
      "문자열은 고칠 수 없어요. s.replace(...)만 쓰면 s는 그대로예요. s = s.replace(...)로 다시 받아요.",
      "split(\" \")은 공백이 두 칸이면 빈 문자열을 만들어요. 입력을 자를 땐 split()을 써요.",
      "숫자로 비교할 값은 int로 바꿔요. 문자열로는 '10' < '9'예요.",
    ],
    drill: {
      task: "글자와 숫자가 섞인 한 줄이 주어져요. 연속한 숫자는 하나의 수로 보고, 모든 수의 합을 출력하세요. (수가 없으면 0)",
      input: "abc12de3f45\n",
      expected: "60\n",
      starter: `s = input()
total = 0
# '12'를 1과 2가 아니라 12로 읽어야 해요
print(total)
`,
      answer: `import re

s = input()
print(sum(map(int, re.findall(r"\\d+", s))))`,
    },
  },
  {
    id: "0-10",
    title: "상황에 맞는 모듈 고르기",
    summary: "bisect, heapq, Counter를 언제 꺼낼지. 메서드를 외우기보다 '무엇을 반복하는가'로 고르기.",
    examples: [
      {
        title: "정렬된 목록에서 개수 세기: bisect",
        explain: [
          "bisect_left(a, x)는 x가 들어갈 가장 왼쪽 자리, bisect_right(a, x)는 가장 오른쪽 자리예요.",
          "그래서 L 이상 R 이하의 개수는 bisect_right(a, R) - bisect_left(a, L)이에요. 질문 하나가 O(log N)이에요.",
          "먼저 정렬되어 있어야 해요. 정렬은 한 번만 하고 질문을 많이 받을 때 이득이에요.",
        ],
        code: `from bisect import bisect_left, bisect_right

a = sorted([7, 2, 5, 2, 9])
print(a)
print(bisect_right(a, 7) - bisect_left(a, 2))
print(bisect_right(a, 2) - bisect_left(a, 2))`,
        output: "[2, 2, 5, 7, 9]\n4\n2\n",
      },
      {
        title: "상위 몇 개만: heapq와 Counter",
        explain: [
          "heapq.nlargest(k, a)는 큰 것부터 k개를 줘요. k가 작으면 전체를 정렬하지 않아도 돼요.",
          "Counter(...).most_common(k)는 많이 나온 것부터 k개예요. 동점은 먼저 나온 순서라, 다른 규칙이 있으면 sorted에 key를 줘요.",
        ],
        code: `import heapq
from collections import Counter

print(heapq.nlargest(2, [4, 9, 1, 7]))
c = Counter("banana")
print(c.most_common(2))
print(sorted(c, key=lambda x: (-c[x], x)))`,
        output: "[9, 7]\n[('a', 3), ('n', 2)]\n['a', 'n', 'b']\n",
      },
      {
        title: "계속 바뀌는 값에서 최솟값: heapq",
        explain: [
          "값을 넣으면서 최솟값도 계속 꺼내야 하면 힙이에요. 넣기와 꺼내기가 O(log N)이에요.",
          "bisect.insort로 정렬을 유지할 수도 있지만, 자리를 찾은 뒤 뒤쪽을 한 칸씩 밀어야 해서 넣기가 O(N)이에요.",
          "아래는 가장 짧은 두 끈을 이어 붙이는 일을 되풀이해요. 이어 붙인 결과가 다시 후보가 되니 힙이 맞아요.",
        ],
        code: `import heapq

h = [4, 3, 2, 6]
heapq.heapify(h)
cost = 0
while len(h) > 1:
    x = heapq.heappop(h) + heapq.heappop(h)
    cost += x
    heapq.heappush(h, x)
print(cost)`,
        output: "29\n",
      },
      {
        title: "질문 하나로 고르기",
        explain: [
          "'있나?'를 반복 → set. '몇 번?' → Counter/dict. '키별로 모으기' → defaultdict(list).",
          "'먼저 온 것부터' → deque. '가장 작은 것부터' → heapq. '정렬된 목록에서 위치' → bisect.",
          "'모든 조합' → itertools. '같은 인자로 또 계산' → functools.cache. 아래는 사람별 기록을 모은 뒤 최고 점수로 정렬해요.",
        ],
        code: `from collections import defaultdict

logs = [("kim", 70), ("lee", 90), ("kim", 95), ("lee", 80)]
by = defaultdict(list)
for name, score in logs:
    by[name].append(score)
for name in sorted(by, key=lambda x: (-max(by[x]), x)):
    print(name, max(by[name]), len(by[name]))`,
        output: "kim 95 2\nlee 90 2\n",
      },
    ],
    pitfalls: [
      "정렬하지 않은 리스트에 bisect를 쓰면 에러 없이 틀린 자리가 나와요.",
      "defaultdict는 읽기만 해도 키가 생겨요. 있는지만 볼 땐 x in d를 써요.",
      "힙은 전체가 정렬된 리스트가 아니에요. h[1]이 두 번째로 작다고 믿으면 안 돼요.",
    ],
    drill: {
      task: "수 N개와 질문 Q개가 주어져요. 질문마다 L 이상 R 이하인 수의 개수를 한 줄에 하나씩 출력하세요. (N, Q ≤ 100,000이라고 생각하고 풀어요)",
      input: "5 3\n7 2 5 2 9\n2 7\n3 4\n9 100\n",
      expected: "4\n0\n1\n",
      starter: `import sys
input = sys.stdin.readline

n, q = map(int, input().split())
a = list(map(int, input().split()))
# 질문마다 전부 훑으면 100억 번이에요. 한 번만 준비해 둘 것은 무엇일까요?
`,
      answer: `import sys
from bisect import bisect_left, bisect_right
input = sys.stdin.readline

n, q = map(int, input().split())
a = sorted(map(int, input().split()))
out = []
for _ in range(q):
    l, r = map(int, input().split())
    out.append(bisect_right(a, r) - bisect_left(a, l))
print("\\n".join(map(str, out)))`,
    },
  },
];

export const TOOL_LESSON_QUIZ: Record<string, (ChoiceQuestion & { verify?: boolean })[]> = {
  "0-9": [
    {
      kind: "choice",
      prompt: "출력은? (겹치는 부분을 어떻게 세는지 생각해 보세요)",
      code: `s = "abababa"
print(s.count("aba"), sum(s.startswith("aba", i) for i in range(len(s))))`,
      verify: true,
      choices: ["2 3", "3 3", "2 2", "3 2"],
      answer: 0,
      why: "count는 찾은 부분을 건너뛰고 다음을 찾아 0번과 4번만 세요. 모든 시작 위치를 보면 0, 2, 4번으로 3번이에요. '겹쳐도 되는지'를 문제에서 꼭 확인해요.",
    },
    {
      kind: "choice",
      prompt: "'09:05'와 '10:00' 같은 시각 문자열 두 개의 차이를 분으로 구해요. 가장 안전한 방법은?",
      choices: ["시와 분으로 잘라 '시 × 60 + 분'으로 바꾼 뒤 뺀다", "콜론을 지워 1000 - 905로 뺀다", "문자열끼리 바로 뺀다", "시끼리, 분끼리 따로 빼서 이어 붙인다"],
      answer: 0,
      why: "1시간은 100분이 아니라 60분이라 1000 - 905 = 95는 틀려요(정답 55). 단위를 하나로 맞춘 뒤 계산해요.",
    },
    {
      kind: "choice",
      prompt: "s.replace('a', 'b')를 실행했는데 s가 그대로예요. 이유는?",
      choices: ["문자열은 불변이라 새 문자열을 돌려줄 뿐이다 → s = s.replace(...)", "replace는 첫 글자만 바꾼다", "a가 없으면 에러가 나야 한다", "replace는 리스트에만 쓸 수 있다"],
      answer: 0,
      why: "문자열 메서드는 모두 새 값을 돌려줘요. 반대로 리스트의 sort, append는 원래 리스트를 바꾸고 None을 돌려줘요. 둘을 헷갈리면 조용히 틀려요.",
    },
    {
      kind: "choice",
      prompt: "'3[a2[c]]'처럼 괄호가 겹친 압축을 풀어야 해요. 어떤 도구가 알맞을까요?",
      choices: ["스택: 괄호가 열릴 때 지금까지의 문자열과 횟수를 저장한다", "split('[') 한 번", "re.findall로 숫자만 뽑는다", "replace로 괄호를 지운다"],
      answer: 0,
      why: "안쪽을 먼저 풀고 바깥으로 돌아와야 해요. '가장 최근에 연 것부터'는 스택이에요. 메서드로 자르기 전에 구조가 겹치는지 먼저 봐요.",
    },
  ],
  "0-10": [
    {
      kind: "choice",
      prompt: "작업이 계속 추가되고, 그때그때 '가장 급한 작업'을 꺼내야 해요(각 10만 번). 알맞은 도구는?",
      choices: ["heapq", "추가할 때마다 sort", "deque", "Counter"],
      answer: 0,
      why: "넣기와 최솟값 꺼내기가 번갈아 나오면 힙이에요. 매번 정렬하면 전체 O(N²) 이상이 될 수 있고, deque는 온 순서만 알아요.",
    },
    {
      kind: "choice",
      prompt: "출력은? (읽기만 했는데 무엇이 달라질까요)",
      code: `from collections import defaultdict
d = defaultdict(int)
d["a"] += 1
if d["b"] == 0:
    pass
print(len(d), "c" in d, len(d))`,
      verify: true,
      choices: ["2 False 2", "1 False 1", "2 False 3", "3 True 3"],
      answer: 0,
      why: "d['b']를 읽는 순간 'b': 0이 생겨요. 'c' in d는 키를 만들지 않아요. 도는 중에 d[없는 키]를 읽으면 크기가 바뀌어 에러가 나기도 해요.",
    },
    {
      kind: "choice",
      prompt: "정렬된 리스트에 insort로 10만 번 넣어요. 자리 찾기가 O(log N)인데도 전체가 O(N²)인 이유는?",
      choices: ["자리를 찾은 뒤 뒤쪽 원소를 한 칸씩 밀어야 해서", "insort가 매번 전체를 정렬해서", "자리 찾기를 N번씩 해서", "리스트를 매번 복사해 새로 만들어서"],
      answer: 0,
      why: "메서드 하나 안에 두 가지 비용이 있어요. 찾기 O(log N) + 밀기 O(N)이라 O(N)이에요. 최솟값만 필요하면 힙이 더 알맞아요.",
    },
    {
      kind: "choice",
      prompt: "단어 10만 개에서 '많이 나온 순, 같으면 사전순'으로 상위 10개를 뽑아요. 알맞은 코드는? (c = Counter(words))",
      choices: ["sorted(c, key=lambda w: (-c[w], w))[:10]", "c.most_common(10)", "sorted(c, reverse=True)[:10]", "heapq.nlargest(10, c)"],
      answer: 0,
      why: "most_common은 동점일 때 먼저 나온 순서를 따라요. 문제의 동점 규칙을 key에 직접 써야 해요. 나머지는 횟수를 보지 않아요.",
    },
  ],
};
