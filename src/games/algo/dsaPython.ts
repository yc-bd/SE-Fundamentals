/**
 * Level 0: "DSA 파이썬 문법". The Python that coding tests ask for again and
 * again, one tool per lesson: when to reach for it, how to write it, and what
 * to watch out for. Written for people who know variables, if and for.
 * Traps, mixed problems and bosses come in level 1 (camp.ts).
 *
 * All text is original. Every `output` and every `prints` answer is the real
 * stdout of the code (`npm run verify:algo`).
 */
import type { ChapterItem, ConceptLesson } from "./chapters";
import { ask, bug, card, fill, match, prints } from "./quizKit";

const lesson = (id: string, title: string, summary: string, steps: ConceptLesson["steps"]): ConceptLesson => ({ id, level: 0, title, summary, steps });

export const DSA_LESSONS: ConceptLesson[] = [
  lesson("c0-0a", "다른 언어 → 파이썬 5분 번역", "들여쓰기 · // · elif · and/or/not", [
    card(
      "중괄호 대신 콜론(:)과 들여쓰기",
      [
        "C · Java · JS에서 쓰던 if · for · 함수를 안다면 파이썬 문법은 5분이면 옮겨 쓸 수 있어요.",
        "중괄호 { }와 세미콜론 ;이 없어요. 조건 끝에 콜론(:)을 쓰고, 안쪽 줄은 공백 4칸 들여쓰기해요.",
        "else if는 elif, && · || · !는 영어 그대로 and · or · not, 참·거짓·빈값은 첫 글자 대문자 True · False · None이에요.",
      ],
      `x = 12
if x % 2 == 0 and x > 10:
    print("큰 짝수")
elif x > 0:
    print("양수")
else:
    print("0 이하")`,
      "큰 짝수\n",
    ),
    card(
      "나눗셈(// vs /)과 한 줄 교환",
      [
        "파이썬에서 /는 항상 소수(실수)가 나와요. 7 / 2는 3.5예요. 정수 몫이 필요하면 반드시 //를 써요.",
        "거듭제곱은 **예요(2 ** 10 = 1024). 두 변수 값 바꾸기는 임시 변수 없이 a, b = b, a 한 줄이면 끝나요.",
      ],
      `print(7 / 2, 7 // 2, 7 % 2, 2 ** 5)
a, b = 3, 9
a, b = b, a
print(a, b)`,
      "3.5 3 1 32\n9 3\n",
    ),
    match(
      "다른 언어 표현과 파이썬 표현을 짝지어요.",
      [
        ["else if", "elif"],
        ["&& / || / !", "and / or / not"],
        ["정수 나눗셈 (몫)", "//"],
        ["true / false / null", "True / False / None"],
      ],
      "파이썬은 기호 대신 영어 단어(elif, and, or, not)를 쓰고, 정수 몫은 //로 구분해요.",
    ),
    prints(
      `a, b = 5, 2
print(a // b, a ** b)`,
      ["2 25", "2.5 25", "2 10", "2.5 10"],
      "5 // 2는 정수 몫 2, 5 ** 2는 5의 제곱 25예요.",
    ),
    fill(
      "x가 1 이상 10 이하인지 파이썬답게 검사해요.",
      `x = 7
if 1 <= x ▢ x <= 10:
    print("OK")`,
      ["and"],
      ["&&", "or", "not"],
      "OK\n",
      "파이썬은 && 대신 영어 단어 and를 써요. (1 <= x <= 10처럼 이어 쓸 수도 있어요.)",
    ),
    ask(
      "파이썬에서 7 / 2와 7 // 2의 결과는?",
      ["3.5와 3", "3과 3.5", "둘 다 3", "둘 다 3.5"],
      "파이썬에서 /는 항상 실수 나눗셈(3.5)이고, 정수 몫을 구할 때는 //를 써요.",
    ),
  ]),

  lesson("c0-0b", "파이썬 반복문 · 함수 기본기", "range · enumerate · def · 다중 반환", [
    card(
      "for문: range와 값 바로 꺼내기",
      [
        "range(n)은 0부터 n-1까지 만들어요. range(1, 5)는 1, 2, 3, 4(끝 값은 포함 안 됨), 거꾸로는 range(4, 0, -1)이에요.",
        "리스트 원소가 필요할 땐 인덱스 대신 for x in arr: 로 바로 꺼내요. 번호와 값이 둘 다 필요하면 enumerate(arr)을 써요.",
      ],
      `print(list(range(1, 5)))
arr = [10, 20, 30]
for i, x in enumerate(arr):
    print(i, x)`,
      "[1, 2, 3, 4]\n0 10\n1 20\n2 30\n",
    ),
    card(
      "함수는 def, 값 여러 개를 한 번에 return",
      [
        "타입을 적지 않고 def 이름(매개변수): 로 함수를 만들어요.",
        "return a, b처럼 쉼표로 여러 값을 한꺼번에 돌려주고, 받는 쪽에서도 x, y = f(...)로 바로 풀 수 있어요.",
      ],
      `def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([7, 2, 9, 4])
print(lo, hi)`,
      "2 9\n",
    ),
    fill(
      "리스트에서 0번부터 번호와 값을 함께 꺼내 출력해요.",
      `a = ["kim", "lee"]
for i, name in ▢(a):
    print(i, name)`,
      ["enumerate"],
      ["range", "len", "sorted"],
      "0 kim\n1 lee\n",
      "enumerate(a)는 (0, 'kim'), (1, 'lee')처럼 번호와 값을 쌍으로 꺼내 줘요.",
    ),
    prints(
      `print(list(range(2, 6)))`,
      ["[2, 3, 4, 5]", "[2, 3, 4, 5, 6]", "[0, 1, 2, 3, 4, 5]", "[2, 4, 6]"],
      "range(시작, 끝)은 시작부터 끝-1까지 만들어요. 끝 값 6은 포함되지 않아요.",
    ),
    prints(
      `def add_mul(a, b):
    return a + b, a * b

s, p = add_mul(3, 4)
print(s, p)`,
      ["7 12", "12 7", "(7, 12)", "에러"],
      "return a + b, a * b는 두 값을 한 번에 돌려주고 s, p로 바로 나눠 받을 수 있어요.",
    ),
    ask(
      "3, 2, 1, 0 순서로 거꾸로 반복하려면?",
      ["range(3, -1, -1)", "range(3, 0, -1)", "range(0, 3, -1)", "range(3, -1)"],
      "끝 값은 포함되지 않으므로 0까지 나오게 하려면 끝을 -1로 적고 간격을 -1로 줘요.",
    ),
  ]),

  lesson("c0-1", "입력 받고 출력하기", "input · split · map · print", [
    card(
      "한 줄에 수가 여러 개면 map",
      ["언제: 거의 모든 문제의 첫 줄이에요. '첫째 줄에 N과 M'처럼 공백으로 나뉜 수를 받을 때 써요.", "어떻게: input()은 한 줄을 문자열로 줘요. split()이 공백에서 자르고, map(int, …)이 하나씩 숫자로 바꿔요."],
      `n, m = map(int, input().split())
a = list(map(int, input().split()))
print(n + m, a)`,
      "7 [10, 20, 30]\n",
      "3 4\n10 20 30\n",
    ),
    card(
      "N줄이면 반복하며 받아요",
      ["언제: '다음 N줄에 …'라는 말이 나올 때예요. 표나 지도도 한 줄씩 받아요.", "어떻게: [한 줄 받는 코드 for _ in range(n)]이면 줄마다 하나씩 담긴 리스트가 돼요. 아래 지도는 숫자가 붙어 있어서 split 없이 한 글자씩 바꿔요."],
      `n = int(input())
words = [input() for _ in range(n)]
grid = [list(map(int, input())) for _ in range(n)]
print(words, grid)`,
      "['hi', 'yo'] [[0, 1, 1], [1, 0, 1]]\n",
      "2\nhi\nyo\n011\n101\n",
    ),
    match(
      "입력 한 줄과 받는 코드를 짝지어요.",
      [
        ["3 5 (두 변수로)", "a, b = map(int, input().split())"],
        ["1 2 3 4 (숫자 리스트)", "list(map(int, input().split()))"],
        ["0110 (숫자 네 칸)", "list(map(int, input()))"],
        ["#..# (글자 네 칸)", "list(input())"],
      ],
      "공백이 있으면 split(), 붙어 있으면 바로 나눠요. 숫자로 쓸 거면 map(int, …)을 씌워요.",
    ),
    card(
      "출력은 print의 *와 join",
      ["언제: 리스트를 대괄호 없이 '1 2 3'처럼 출력하라고 할 때예요.", "어떻게: print(*a)는 값을 공백으로 띄워 출력해요. 문자열 리스트는 구분자.join(리스트)로 한 덩어리로 붙여요. 줄마다 하나씩이면 \"\\n\".join이에요."],
      `a = [3, 1, 2]
print(*a)
print("-".join(["x", "y", "z"]))
print(f"합은 {sum(a)}, 평균은 {sum(a) / 3:.1f}")`,
      "3 1 2\nx-y-z\n합은 6, 평균은 2.0\n",
    ),
    prints(
      `a = "3 10".split()
print(a[0] + a[1])`,
      ["310", "13", "3 10", "에러"],
      "split()의 결과는 문자열이라 +가 이어 붙이기예요. 더하려면 map(int, …)으로 먼저 숫자로 바꿔요.",
    ),
    fill(
      "숫자 리스트를 쉼표로 이어 출력해요.",
      `a = [1, 2, 3]
print(▢.join(map(▢, a)))`,
      ['","', "str"],
      ["int", '" "'],
      "1,2,3\n",
      "join은 문자열만 이어 붙일 수 있어요. 숫자는 map(str, a)로 먼저 문자열로 바꿔요.",
    ),
    ask(
      "입력이 10만 줄이에요. input()이 느릴 때 맨 위에 넣는 두 줄은?",
      ["import sys와 input = sys.stdin.readline", "import fast와 input = fast.input", "import os와 input = os.read", "넣을 것이 없다. input()이 가장 빠르다"],
      "나머지 코드는 그대로 두고 input만 더 빠른 것으로 바꿔요. 줄 끝의 줄바꿈까지 읽어서, 문자열을 받을 땐 input().rstrip()으로 떼어 내요.",
    ),
  ]),

  lesson("c0-2", "리스트: 담고, 자르고, 채우기", "append · 슬라이싱 · 2차원", [
    card(
      "순서가 있는 값은 리스트에",
      ["언제: 값을 차례로 모으거나, 몇 번째 값을 바로 꺼낼 때 써요. 가장 많이 쓰는 자료구조예요.", "어떻게: append는 맨 뒤에 넣고 pop은 맨 뒤를 꺼내요. a[0]이 첫 번째, a[-1]이 마지막이에요. 모두 아주 빨라요."],
      `a = []
a.append(5)
a.append(8)
a.append(2)
last = a.pop()
print(a, last, a[0], a[-1], len(a))`,
      "[5, 8] 2 5 8 2\n",
    ),
    card(
      "일부만 필요하면 슬라이싱",
      ["언제: 앞의 K개, 뒤의 K개, 뒤집은 것처럼 이어진 일부가 필요할 때예요.", "어떻게: a[시작:끝]에서 끝은 포함하지 않아요. 범위를 넘어도 에러 없이 있는 데까지만 줘요. a[::-1]은 뒤집은 새 리스트예요."],
      `a = [10, 20, 30, 40]
print(a[:2], a[-2:], a[1:3])
print(a[2:99], a[::-1])`,
      "[10, 20] [30, 40] [20, 30]\n[30, 40] [40, 30, 20, 10]\n",
    ),
    match(
      "a = [1, 2, 3, 4]일 때 결과를 짝지어요.",
      [
        ["a[:2]", "[1, 2]"],
        ["a[-2:]", "[3, 4]"],
        ["a[::2]", "[1, 3]"],
        ["a[1:3]", "[2, 3]"],
      ],
      "[시작:끝:간격] 순서예요. -2는 뒤에서 두 번째이고, 끝 번호는 포함하지 않아요.",
    ),
    card(
      "칸을 미리 만들어 두기",
      ["언제: 방문 표시, 개수 세기, DP 표처럼 번호로 찾아가 값을 고칠 때예요.", "어떻게: 한 줄은 [0] * n, 표는 [[0] * m for _ in range(n)]이에요. 1번부터 쓰는 문제는 [0] * (n + 1)로 한 칸 더 만들어요."],
      `count = [0] * 4
for x in [1, 3, 1]:
    count[x] += 1
table = [[0] * 3 for _ in range(2)]
table[1][2] = 7
print(count, table)`,
      "[0, 2, 0, 1] [[0, 0, 0], [0, 0, 7]]\n",
    ),
    prints(
      `a = [1, 2, 3, 4, 5]
print(a[1:-1], a[-1])`,
      ["[2, 3, 4] 5", "[1, 2, 3, 4] 5", "[2, 3, 4, 5] 5", "[2, 3, 4] 1"],
      "1번부터 마지막(-1) 바로 앞까지예요. 양 끝을 뗀 리스트가 필요할 때 써요.",
    ),
    fill(
      "3행 2열 표를 만들고 왼쪽 아래 칸을 9로 바꿔요.",
      `g = [[0] * ▢ for _ in range(▢)]
g[2][0] = 9
print(g)`,
      ["2", "3"],
      ["1"],
      "[[0, 0], [0, 0], [9, 0]]\n",
      "안쪽 [0] * 2가 한 행(열의 개수), 바깥 range(3)이 행의 개수예요. g[행][열] 순서로 찾아가요.",
    ),
    ask(
      "값 5개짜리 리스트에서 a[5]를 읽으면?",
      ["IndexError가 난다", "마지막 값이 나온다", "None이 나온다", "0이 나온다"],
      "번호는 0부터라 마지막은 a[4]예요. 슬라이싱 a[5:]는 에러 없이 빈 리스트를 줘요.",
    ),
  ]),

  lesson("c0-3", "반복 도구: range · enumerate · zip", "번호와 짝을 함께 돌기", [
    card(
      "번호로 돌 땐 range",
      ["언제: 몇 번 반복할지 정해져 있거나, 번호 i가 필요할 때 써요.", "어떻게: range(시작, 끝, 간격)이고 끝은 포함하지 않아요. 거꾸로 돌 땐 간격을 -1로 줘요."],
      `print(list(range(3)), list(range(1, 4)))
print(list(range(3, 0, -1)), list(range(0, 10, 4)))`,
      "[0, 1, 2] [1, 2, 3]\n[3, 2, 1] [0, 4, 8]\n",
    ),
    card(
      "번호와 값이 둘 다 필요하면 enumerate",
      ["언제: '몇 번째인지'도 답에 들어갈 때예요. 최댓값의 위치, 줄 번호 붙이기 같은 문제예요.", "어떻게: for i, x in enumerate(a)로 써요. 1번부터 세려면 enumerate(a, 1)이에요."],
      `scores = [70, 95, 80]
for i, x in enumerate(scores, 1):
    if x >= 80:
        print(i, x)`,
      "2 95\n3 80\n",
    ),
    card(
      "나란히 돌 땐 zip",
      ["언제: 두 리스트를 짝지어 볼 때, 또는 이웃한 두 값을 비교할 때예요.", "어떻게: zip(a, b)는 같은 자리끼리 묶어 줘요. zip(a, a[1:])이면 (지금, 다음) 짝이 돼요. 짧은 쪽에 맞춰 끝나요."],
      `names = ["kim", "lee"]
ages = [20, 31]
for name, age in zip(names, ages):
    print(name, age)
a = [3, 7, 4]
print([y - x for x, y in zip(a, a[1:])])`,
      "kim 20\nlee 31\n[4, -3]\n",
    ),
    match(
      "하고 싶은 일과 도구를 짝지어요.",
      [
        ["100번 반복하기", "range(100)"],
        ["값과 그 번호를 함께 보기", "enumerate(a)"],
        ["두 리스트의 같은 자리끼리 보기", "zip(a, b)"],
        ["이웃한 두 값을 비교하기", "zip(a, a[1:])"],
      ],
      "for i in range(len(a))로도 모두 할 수 있지만, 맞는 도구를 쓰면 번호 실수가 줄어요.",
    ),
    prints(
      `a = ["x", "y", "z"]
b = [1, 2]
print(list(zip(a, b)))`,
      ["[('x', 1), ('y', 2)]", "[('x', 1), ('y', 2), ('z', None)]", "[('x', 'y'), (1, 2)]", "에러"],
      "zip은 짧은 쪽이 끝나면 멈춰요. 남은 'z'는 버려져요.",
    ),
    fill(
      "가장 큰 값의 번호를 1부터 세어 구해요.",
      `a = [4, 9, 7]
best = 0
where = 0
for i, x in ▢(a, ▢):
    if x > best:
        best, where = x, i
print(where)`,
      ["enumerate", "1"],
      ["range", "zip", "0"],
      "2\n",
      "enumerate(a, 1)은 번호를 1부터 매겨요. 문제에서 '몇 번째'라고 하면 대개 1부터예요.",
    ),
    prints(
      `total = 0
for i in range(1, 6, 2):
    total += i
print(total)`,
      ["9", "15", "6", "4"],
      "1, 3, 5를 더해요. 6은 끝이라 포함하지 않아요.",
    ),
  ]),

  lesson("c0-4", "문자열 다루기", "split · join · 검사 · ord", [
    card(
      "문자열도 번호로 꺼내요",
      ["언제: 글자를 하나씩 보거나 일부를 잘라 볼 때예요.", "어떻게: s[0], s[-1], s[::-1]이 리스트와 똑같이 돼요. 다만 문자열은 고칠 수 없어서, 바꾸려면 list(s)로 나눈 뒤 다시 join해요."],
      `s = "level"
print(s[0], s[1:3], s == s[::-1])
t = list("cat")
t[0] = "b"
print("".join(t))`,
      "l ev True\nbat\n",
    ),
    card(
      "어떤 글자인지 물어보기",
      ["언제: 숫자와 글자가 섞인 문자열을 처리할 때예요.", "어떻게: isdigit()은 숫자인지, isalpha()는 글자인지 알려 줘요. upper()와 lower()는 대소문자를 맞춘 새 문자열을 줘요."],
      `s = "aB3"
for ch in s:
    print(ch, ch.isdigit(), ch.isalpha(), ch.upper())`,
      "a False True A\nB False True B\n3 True False 3\n",
    ),
    card(
      "글자를 번호로: ord와 chr",
      ["언제: 알파벳을 칸 번호로 쓰거나, 몇 칸 뒤의 글자로 밀 때예요.", "어떻게: ord('a')는 97이에요. ord(ch) - ord('a')를 하면 a는 0, z는 25가 돼요. chr는 번호를 다시 글자로 바꿔요."],
      `ch = "d"
i = ord(ch) - ord("a")
print(i, chr(ord("a") + i + 1))`,
      "3 e\n",
    ),
    match(
      "하고 싶은 일과 코드를 짝지어요.",
      [
        ["공백에서 잘라 리스트로", "s.split()"],
        ["리스트를 한 문자열로", '"".join(a)'],
        ["숫자로만 된 문자열인지", "s.isdigit()"],
        ["글자 b를 모두 c로", 's.replace("b", "c")'],
      ],
      "자르기는 split, 붙이기는 join이에요. replace는 원래 문자열을 두고 새 문자열을 돌려줘요.",
    ),
    prints(
      `s = "a1b22"
print(sum(int(c) for c in s if c.isdigit()))`,
      ["5", "23", "122", "3"],
      "한 글자씩 보니까 1 + 2 + 2예요. '22'를 하나의 수로 보려면 숫자가 아닌 글자를 공백으로 바꾸고 split해야 해요.",
    ),
    fill(
      "암호를 풀어요. 글자마다 알파벳을 한 칸 앞으로 당겨요.",
      `s = "dbu"
out = ""
for ch in s:
    out += ▢(▢(ch) - 1)
print(out)`,
      ["chr", "ord"],
      ["int", "str"],
      "cat\n",
      "ord로 번호를 얻고, 1을 뺀 뒤, chr로 다시 글자로 바꿔요.",
    ),
    ask(
      "s = \"hello\"에서 s[0] = \"J\"를 실행하면?",
      ["TypeError가 난다. 문자열은 고칠 수 없다", "s가 \"Jello\"가 된다", "s가 \"Jhello\"가 된다", "아무 일도 일어나지 않는다"],
      "\"J\" + s[1:]처럼 새 문자열을 만들어요. 여러 칸을 고칠 땐 list(s)로 바꿔서 고친 다음 join해요.",
    ),
  ]),

  lesson("c0-5", "한 번에 구하기", "컴프리헨션 · sum · min · max · any · all", [
    card(
      "골라 담기와 바꿔 담기: 컴프리헨션",
      ["언제: 리스트에서 새 리스트를 만들 때예요. for와 append 세 줄이 한 줄이 돼요.", "어떻게: [넣을 값 for x in a if 조건]이에요. 뒤의 if에 맞는 것만 담겨요."],
      `a = [3, 8, 1, 6]
double = [x * 2 for x in a]
big = [x for x in a if x >= 5]
print(double, big)`,
      "[6, 16, 2, 12] [8, 6]\n",
    ),
    card(
      "합, 최소, 최대",
      ["언제: 리스트 전체를 한 번 훑어 값 하나를 구할 때예요. 직접 for를 쓰는 것보다 짧고 빨라요.", "어떻게: 빈 리스트의 max는 에러가 나요. 비어 있을 수 있으면 max(a, default=0)으로 써요. key를 주면 비교 기준을 바꿀 수 있어요."],
      `a = [3, 8, 1]
print(sum(a), min(a), max(a), max([], default=0))
words = ["kiwi", "fig", "banana"]
print(max(words, key=len))`,
      "12 1 8 0\nbanana\n",
    ),
    card(
      "하나라도? 전부?",
      ["언제: '조건에 맞는 것이 있는지', '모두 만족하는지'를 물을 때예요.", "어떻게: any(조건 for x in a)는 하나라도 참이면 True, all(…)은 전부 참이어야 True예요. 답이 정해지면 바로 멈춰요."],
      `a = [2, 4, 7]
print(any(x % 2 == 1 for x in a))
print(all(x > 0 for x in a))
print(sum(x % 2 == 0 for x in a))`,
      "True\nTrue\n2\n",
    ),
    prints(
      "print([x * x for x in range(5) if x % 2 == 1])",
      ["[1, 9]", "[0, 4, 16]", "[1, 3]", "[1, 9, 25]"],
      "0부터 4 중에서 홀수인 1과 3만 골라 제곱해요.",
    ),
    match(
      "질문에 맞는 코드를 골라요.",
      [
        ["음수가 하나라도 있나?", "any(x < 0 for x in a)"],
        ["모두 짝수인가?", "all(x % 2 == 0 for x in a)"],
        ["10보다 큰 것은 몇 개?", "sum(x > 10 for x in a)"],
        ["가장 긴 단어는?", "max(a, key=len)"],
      ],
      "참은 1, 거짓은 0으로 더해져서 sum(조건 …)이 개수가 돼요.",
    ),
    fill(
      "60점 이상만 모아 가장 낮은 점수를 구해요. 아무도 없으면 -1이에요.",
      `scores = [55, 80, 62, 40]
ok = [x for x in scores if ▢]
print(min(ok, ▢))`,
      ["x >= 60", "default=-1"],
      ["x > 62", "key=-1"],
      "62\n",
      "'이상'이니 60도 포함하는 >=예요. default를 주면 빈 리스트에서도 에러가 나지 않아요.",
    ),
    bug(
      "평균을 구하는데 원하는 2.5가 아니라 2가 나와요. 고칠 줄은?",
      `a = [1, 2, 3, 4]
total = sum(a)
avg = total // len(a)
print(avg)`,
      "avg = total // len(a)",
      "avg = total / len(a)",
      "2.5\n",
      "//는 몫만 남기고 /는 소수까지 구해요. 문제가 '소수점 아래는 버린다'고 하면 //를 써요.",
    ),
  ]),

  lesson("c0-6", "빨리 찾기: set과 dict", "있는지 확인 · 이름으로 찾기", [
    card(
      "있는지만 궁금하면 set",
      ["언제: '이미 나온 값인가', '서로 다른 것은 몇 개인가'를 물을 때예요.", "어떻게: 리스트의 in은 처음부터 하나씩 비교해서 길수록 느려요. set의 in은 길이와 상관없이 한 번에 찾아요. 같은 값은 하나만 남아요."],
      `seen = set()
for x in [4, 7, 4, 9]:
    if x in seen:
        print("또 나옴", x)
    seen.add(x)
print(len(seen))`,
      "또 나옴 4\n3\n",
    ),
    card(
      "이름으로 값을 찾으면 dict",
      ["언제: 이름 → 점수, 단어 → 뜻처럼 짝이 있는 자료예요. 번호가 아니라 이름으로 찾아가요.", "어떻게: d[키] = 값으로 넣고 d[키]로 꺼내요. 키가 없으면 KeyError라서, 없을 수도 있으면 d.get(키, 기본값)을 써요."],
      `price = {"apple": 500, "pear": 900}
price["fig"] = 300
print(price["pear"], price.get("kiwi", 0))
for name, won in price.items():
    if won < 600:
        print(name)`,
      "900 0\napple\nfig\n",
    ),
    match(
      "하고 싶은 일과 코드를 짝지어요.",
      [
        ["키와 값을 함께 돌기", "for k, v in d.items():"],
        ["없으면 0으로 꺼내기", "d.get(k, 0)"],
        ["키가 있는지 확인하기", "k in d"],
        ["서로 다른 값의 개수", "len(set(a))"],
      ],
      "for k in d는 키만 돌아요. 값도 필요하면 items()예요.",
    ),
    prints(
      `d = {"a": 1, "b": 2}
d["a"] = 5
print(len(d), d["a"], "c" in d)`,
      ["2 5 False", "3 5 False", "2 1 False", "2 5 True"],
      "같은 키에 다시 넣으면 새로 생기지 않고 값만 바뀌어요.",
    ),
    fill(
      "전학생 명단에서 우리 반에 이미 있는 이름만 골라요.",
      `ours = ["kim", "lee", "ahn"]
new = ["lee", "park"]
table = ▢(ours)
print([x for x in new if x ▢ table])`,
      ["set", "in"],
      ["len", "not in"],
      "['lee']\n",
      "비교할 명단을 set으로 바꿔 두면 이름 하나를 찾을 때마다 전체를 훑지 않아요.",
    ),
    ask(
      "이름 10만 개가 명단에 있는지 10만 번 물어봐요. 명단은 무엇에 담을까요?",
      ["set. 한 번 찾는 데 드는 시간이 길이와 상관없다", "list. in으로 찾는 게 가장 빠르다", "정렬한 문자열 하나", "무엇에 담아도 같다"],
      "리스트면 10만 × 10만 = 100억 번을 비교할 수 있어요. set이면 10만 번쯤에 끝나요.",
    ),
  ]),

  lesson("c0-7", "세고 묶기: Counter와 defaultdict", "개수 세기 · 종류별로 모으기", [
    card(
      "개수는 Counter가 세 줘요",
      ["언제: '가장 많이 나온', '몇 번씩 나왔는지'라는 말이 보일 때예요.", "어떻게: Counter(리스트나 문자열)이면 값마다 개수가 담긴 딕셔너리가 돼요. 없는 값은 에러 대신 0이에요. most_common(k)는 많은 순서로 k개를 줘요."],
      `from collections import Counter
c = Counter("banana")
print(c["a"], c["z"])
print(c.most_common(2))`,
      "3 0\n[('a', 3), ('n', 2)]\n",
    ),
    card(
      "종류별로 모을 땐 defaultdict(list)",
      ["언제: 반별 학생, 장르별 노래, 정점별 이웃처럼 키 하나에 여러 값이 붙을 때예요.", "어떻게: 처음 보는 키를 쓰면 빈 리스트를 알아서 만들어 줘요. 그래서 '키가 있는지' 확인하지 않고 바로 append해요."],
      `from collections import defaultdict
group = defaultdict(list)
for name, room in [("kim", 1), ("lee", 2), ("ahn", 1)]:
    group[room].append(name)
print(dict(group))`,
      "{1: ['kim', 'ahn'], 2: ['lee']}\n",
    ),
    card(
      "종류별 합계는 defaultdict(int)",
      ["언제: 이름마다 금액이나 점수를 더해 갈 때예요.", "어떻게: int를 주면 처음 보는 키가 0에서 시작해요. 일반 dict에서는 d[k] = d.get(k, 0) + x로 같은 일을 해요."],
      `from collections import defaultdict
total = defaultdict(int)
for name, won in [("kim", 300), ("lee", 500), ("kim", 200)]:
    total[name] += won
print(total["kim"], total["lee"])`,
      "500 500\n",
    ),
    match(
      "상황에 맞는 도구를 골라요.",
      [
        ["글자마다 몇 번 나왔는지", "Counter"],
        ["장르별로 노래를 모으기", "defaultdict(list)"],
        ["사람마다 쓴 돈을 더하기", "defaultdict(int)"],
        ["이미 나온 값인지 확인하기", "set"],
      ],
      "횟수면 Counter, 목록이면 defaultdict(list), 합계면 defaultdict(int), 있는지만 물으면 set이에요.",
    ),
    fill(
      "같은 길이의 단어끼리 묶어요.",
      `from collections import defaultdict
d = defaultdict(▢)
for w in ["hi", "cat", "yo"]:
    d[▢].append(w)
print(dict(d))`,
      ["list", "len(w)"],
      ["int", "w"],
      "{2: ['hi', 'yo'], 3: ['cat']}\n",
      "묶는 기준이 키예요. 값 여러 개를 모을 거라 list를 줘요.",
    ),
    prints(
      `from collections import Counter
c = Counter([1, 2, 2, 3, 3, 3])
print(max(c.values()), len(c))`,
      ["3 3", "3 6", "2 3", "1 3"],
      "values()는 개수들(1, 2, 3)이고, len은 서로 다른 값의 수예요.",
    ),
    ask(
      "가장 많이 나온 단어가 여러 개면 '사전순으로 앞선 것'을 골라야 해요. most_common(1)만 쓰면 안 되는 이유는?",
      ["개수가 같으면 먼저 나온 것을 줘서 사전순이 아니다", "most_common은 가장 적은 것을 준다", "most_common은 단어에 쓸 수 없다", "동점이면 에러가 난다"],
      "가장 큰 개수를 구한 뒤, 개수가 같은 단어 중 min을 골라요. 동점 조건은 문제에서 꼭 확인해요.",
    ),
  ]),

  lesson("c0-8", "정렬하기", "sort · sorted · key와 lambda", [
    card(
      "sort와 sorted",
      ["언제: 작은 순서나 큰 순서로 볼 때, 또는 중앙값과 K번째 값을 구할 때예요.", "어떻게: a.sort()는 a 자체를 고치고, sorted(a)는 정렬된 새 리스트를 줘요. 큰 것부터는 reverse=True예요. 10만 개도 금방 끝나요."],
      `a = [3, 1, 2]
b = sorted(a)
print(a, b)
a.sort(reverse=True)
print(a, a[0])`,
      "[3, 1, 2] [1, 2, 3]\n[3, 2, 1] 3\n",
    ),
    card(
      "무엇으로 비교할지 알려 주기: key와 lambda",
      ["언제: (이름, 나이) 묶음을 나이로, 단어를 길이로 정렬할 때예요.", "어떻게: key=함수를 주면 그 함수의 결과로 비교해요. lambda p: p[1]은 'p를 받아 p[1]을 돌려주는' 이름 없는 함수예요."],
      `people = [("kim", 31), ("lee", 20)]
people.sort(key=lambda p: p[1])
print(people)
print(sorted(["fig", "kiwi", "a"], key=len))`,
      "[('lee', 20), ('kim', 31)]\n['a', 'fig', 'kiwi']\n",
    ),
    card(
      "기준이 둘이면 튜플로",
      ["언제: '점수가 높은 순, 같으면 이름순'처럼 조건이 이어질 때예요. 코딩테스트에 아주 자주 나와요.", "어떻게: key가 튜플이면 앞에서부터 비교해요. 숫자에 -를 붙이면 그 기준만 큰 것부터 나와요."],
      `people = [("kim", 90), ("lee", 95), ("ahn", 90)]
people.sort(key=lambda p: (-p[1], p[0]))
for name, score in people:
    print(name, score)`,
      "lee 95\nahn 90\nkim 90\n",
    ),
    prints(
      `a = [5, 2, 9]
b = a.sort()
print(b)`,
      ["None", "[2, 5, 9]", "[9, 5, 2]", "[5, 2, 9]"],
      "sort()는 a를 고치기만 하고 돌려주는 값이 없어요. 새 리스트가 필요하면 b = sorted(a)예요.",
    ),
    match(
      "정렬 문장과 key를 짝지어요. p는 (이름, 점수)예요.",
      [
        ["점수가 낮은 순", "p[1]"],
        ["점수가 높은 순", "-p[1]"],
        ["점수가 높은 순, 같으면 이름순", "(-p[1], p[0])"],
        ["이름이 짧은 순, 같으면 점수가 낮은 순", "(len(p[0]), p[1])"],
      ],
      "문장에 나온 순서대로 튜플에 적으면 돼요.",
    ),
    fill(
      "좌표를 y가 작은 순, 같으면 x가 작은 순으로 정렬해요.",
      `pts = [(3, 1), (1, 2), (2, 1)]
pts.sort(key=lambda p: (▢, ▢))
print(pts)`,
      ["p[1]", "p[0]"],
      ["-p[1]", "-p[0]"],
      "[(2, 1), (3, 1), (1, 2)]\n",
      "튜플의 앞 기준이 먼저예요. key 없이 정렬하면 x부터 비교해요.",
    ),
    ask(
      "점수가 높은 순으로 상위 3개를 새 리스트로 얻는 코드는?",
      ["sorted(a, reverse=True)[:3]", "a.sort()[:3]", "sorted(a)[:3]", "a[:3].sort()"],
      "큰 것부터 정렬한 새 리스트에서 앞의 3개를 잘라요. a.sort()는 None이라 뒤에 [:3]을 붙일 수 없어요.",
    ),
  ]),

  lesson("c0-9", "꺼내는 순서: 스택과 큐", "리스트의 pop · deque의 popleft", [
    card(
      "마지막에 넣은 것부터: 스택",
      ["언제: 가장 최근 것과 짝을 맞추거나 되돌릴 때예요. 괄호 검사, 뒤로 가기, DFS에 써요.", "어떻게: 따로 가져올 것 없이 리스트의 append와 pop이면 돼요. 맨 위의 값은 stack[-1]로 봐요."],
      `stack = []
for ch in "abc":
    stack.append(ch)
print(stack[-1])
while stack:
    print(stack.pop())`,
      "c\nc\nb\na\n",
    ),
    card(
      "먼저 온 것부터: 큐는 deque",
      ["언제: 줄 서기, 차례대로 처리하기, 가까운 곳부터 퍼지는 BFS에 써요.", "어떻게: append로 뒤에 넣고 popleft로 앞에서 꺼내요. 리스트의 pop(0)은 뒤의 값을 모두 당겨야 해서 느려요."],
      `from collections import deque
q = deque(["kim", "lee"])
q.append("ahn")
print(q.popleft(), q[0], len(q))`,
      "kim lee 2\n",
    ),
    card(
      "빌 때까지: while q",
      ["언제: 처리할 일이 도중에 늘어날 수 있을 때예요. BFS와 DFS가 모두 이 모양이에요.", "어떻게: 리스트와 deque는 비어 있으면 거짓이라 while q:면 충분해요. 빈 곳에서 꺼내면 IndexError가 나요."],
      `from collections import deque
q = deque([3])
while q:
    x = q.popleft()
    print(x)
    if x > 1:
        q.append(x - 1)`,
      "3\n2\n1\n",
    ),
    match(
      "상황에 맞는 도구를 골라요.",
      [
        ["방금 연 괄호와 짝 맞추기", "스택: append와 pop"],
        ["먼저 온 손님부터 부르기", "큐: append와 popleft"],
        ["줄 맨 앞에 끼워 넣기", "deque의 appendleft"],
        ["지금 맨 위에 있는 값 보기", "stack[-1]"],
      ],
      "'다음에 꺼낼 것'이 가장 최근 것이면 스택, 가장 오래된 것이면 큐예요.",
    ),
    prints(
      `from collections import deque
q = deque([1, 2, 3])
q.append(q.popleft())
print(list(q))`,
      ["[2, 3, 1]", "[1, 2, 3]", "[3, 1, 2]", "[2, 3]"],
      "맨 앞을 꺼내 맨 뒤에 다시 세워요. 돌아가며 순서를 맡는 문제에서 써요.",
    ),
    fill(
      "같은 글자가 이어지면 하나만 남겨요.",
      `stack = []
for ch in "aabbba":
    if not stack or ▢ != ch:
        stack.▢(ch)
print("".join(stack))`,
      ["stack[-1]", "append"],
      ["stack[0]", "pop"],
      "aba\n",
      "맨 위 글자와 다를 때만 쌓아요. stack이 비었는지를 먼저 확인해야 stack[-1]에서 에러가 나지 않아요.",
    ),
    ask(
      "빈 deque에서 popleft()를 하면?",
      ["IndexError가 난다", "None이 나온다", "0이 나온다", "빈 리스트가 나온다"],
      "그래서 꺼내기 전에 if q: 또는 while q:로 비어 있지 않은지 확인해요.",
    ),
  ]),

  lesson("c0-10", "가장 작은 것부터: heapq", "넣고 빼는 도중에도 최솟값", [
    card(
      "계속 바뀌는 자료의 최솟값",
      ["언제: 값을 넣고 빼면서 매번 가장 작은 것이 필요할 때예요. 급한 일부터 처리하기, 다익스트라에 써요. 한 번만 필요하면 min이나 정렬로 충분해요.", "어떻게: 빈 리스트에 heappush로 넣고 heappop으로 꺼내요. h[0]은 꺼내지 않고 보는 최솟값이에요."],
      `import heapq
h = []
for x in [5, 1, 4]:
    heapq.heappush(h, x)
print(h[0], heapq.heappop(h), heapq.heappop(h), len(h))`,
      "1 1 4 1\n",
    ),
    card(
      "이미 있는 리스트는 heapify",
      ["언제: 처음부터 값이 여러 개 주어질 때예요.", "어떻게: heapq.heapify(a)는 a를 그 자리에서 힙으로 바꿔요. 튜플을 넣으면 첫 값부터 비교하니 (우선순위, 이름)으로 넣어요."],
      `import heapq
jobs = [(3, "청소"), (1, "불 끄기"), (2, "전화")]
heapq.heapify(jobs)
while jobs:
    level, name = heapq.heappop(jobs)
    print(level, name)`,
      "1 불 끄기\n2 전화\n3 청소\n",
    ),
    prints(
      `import heapq
h = [4, 2, 7]
heapq.heapify(h)
heapq.heappush(h, 1)
print(heapq.heappop(h) + heapq.heappop(h))`,
      ["3", "6", "5", "11"],
      "1을 넣은 뒤 가장 작은 둘은 1과 2예요.",
    ),
    fill(
      "가장 큰 값을 꺼내요. heapq는 가장 작은 것만 꺼낼 수 있어요.",
      `import heapq
h = []
for x in [3, 8, 5]:
    heapq.heappush(h, ▢)
print(▢heapq.heappop(h))`,
      ["-x", "-"],
      ["x", "+"],
      "8\n",
      "부호를 뒤집어 넣으면 가장 큰 수가 가장 작은 수가 돼요. 꺼낸 뒤 다시 뒤집어요.",
    ),
    match(
      "상황에 맞는 방법을 골라요.",
      [
        ["정해진 리스트의 최솟값 한 번", "min(a)"],
        ["정해진 리스트를 순서대로 모두 보기", "sorted(a)"],
        ["넣고 빼면서 매번 최솟값 꺼내기", "heapq"],
        ["먼저 온 순서대로 꺼내기", "deque"],
      ],
      "힙은 자료가 계속 바뀔 때 힘을 내요. 한 번 넣거나 빼는 데 O(log N)이에요.",
    ),
    ask(
      "가장 덜 매운 음식 둘을 꺼내 섞은 뒤 다시 넣기를 반복해요. 무엇이 어울릴까요?",
      ["heapq. 꺼내고 넣어도 최솟값을 바로 알 수 있다", "매번 sorted를 다시 부르기", "deque의 양쪽에서 꺼내기", "set에 넣고 min을 구하기"],
      "매번 다시 정렬하면 한 번에 O(N log N)이에요. 힙은 O(log N)이면 돼요.",
    ),
  ]),

  lesson("c0-11", "함수와 재귀", "return · 재귀 · @cache", [
    card(
      "함수는 값을 돌려줘요",
      ["언제: 같은 계산을 여러 번 하거나, 프로그래머스처럼 solution 함수를 채울 때예요.", "어떻게: return을 만나면 그 자리에서 끝나고 값을 돌려줘요. 두 개를 돌려주면 튜플로 받아요."],
      `def split_time(total):
    return total // 60, total % 60

h, m = split_time(135)
print(h, m)`,
      "2 15\n",
    ),
    card(
      "자기 자신을 부르는 함수: 재귀",
      ["언제: 큰 문제가 같은 모양의 작은 문제로 줄어들 때예요. 트리와 그래프 탐색, 백트래킹에 써요.", "어떻게: 맨 먼저 멈추는 조건을 적고, 그다음 더 작은 값으로 자신을 불러요. 멈추는 조건이 없으면 RecursionError가 나요."],
      `def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(4))`,
      "10\n",
    ),
    card(
      "깊은 재귀와 바깥 변수",
      ["언제: 재귀가 1,000번 넘게 깊어지거나, 함수 안에서 바깥 숫자를 바꿀 때예요.", "어떻게: 파이썬은 약 1,000겹에서 멈춰서 sys.setrecursionlimit으로 늘려요. 바깥 숫자에 다시 담으려면 global이 필요해요. 리스트에 append하는 건 global 없이 돼요."],
      `import sys
sys.setrecursionlimit(10**5)
count = 0

def go(n):
    global count
    count += 1
    if n > 0:
        go(n - 1)

go(3000)
print(count)`,
      "3001\n",
    ),
    card(
      "같은 계산은 기억하기: @cache",
      ["언제: 재귀가 같은 값을 여러 번 물을 때예요. DP의 시작이에요.", "어떻게: 함수 위에 @cache를 붙이면 한 번 구한 답을 저장해 두고 바로 돌려줘요. 인자로 리스트는 줄 수 없고 숫자, 문자열, 튜플만 돼요."],
      `from functools import cache

@cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(80))`,
      "23416728348467685\n",
    ),
    prints(
      `def f(n):
    if n == 0:
        return
    f(n - 1)
    print(n, end=" ")

f(3)`,
      ["1 2 3", "3 2 1", "3", "0 1 2 3"],
      "print가 재귀 호출 뒤에 있어서, 가장 안쪽 호출이 끝난 것부터 출력해요. 두 줄의 순서를 바꾸면 3 2 1이 돼요.",
    ),
    fill(
      "n!을 구하는 재귀예요. 멈추는 조건과 줄어드는 값을 채워요.",
      `def fact(n):
    if ▢:
        return 1
    return n * fact(▢)

print(fact(5))`,
      ["n <= 1", "n - 1"],
      ["n > 1", "n + 1"],
      "120\n",
      "n이 1까지 줄면 멈춰요. 부를 때마다 멈추는 조건에 가까워지는지 확인해요.",
    ),
    ask(
      "fib(40)을 @cache 없이 재귀로 구하면 느린 이유는?",
      ["같은 fib(k)를 수없이 다시 계산해서", "숫자가 너무 커서", "재귀가 40겹이라 한도를 넘어서", "return이 두 번 있어서"],
      "호출이 약 3억 번이에요. @cache를 붙이면 fib(0)~fib(40)을 한 번씩만 계산해요.",
    ),
    ask(
      "함수에 return을 적지 않으면 무엇을 돌려줄까요?",
      ["None", "0", "마지막 줄의 값", "에러가 난다"],
      "solution 함수에서 print만 하고 return을 빼먹으면 None을 답으로 낸 셈이 돼요.",
    ),
  ]),

  lesson("c0-12", "꺼내 쓰는 도구 상자", "itertools · bisect · math", [
    card(
      "모든 경우 만들기: itertools",
      ["언제: 가능한 조합이나 순서를 전부 해 봐도 될 만큼 수가 적을 때예요.", "어떻게: 순서가 상관없으면 combinations, 순서가 다르면 다른 것이면 permutations, 자리마다 다시 고를 수 있으면 product예요."],
      `from itertools import combinations, permutations, product
print(list(combinations([1, 2, 3], 2)))
print(len(list(permutations([1, 2, 3], 2))))
print(["".join(p) for p in product("ab", repeat=2)])`,
      "[(1, 2), (1, 3), (2, 3)]\n6\n['aa', 'ab', 'ba', 'bb']\n",
    ),
    card(
      "정렬된 리스트에서 자리 찾기: bisect",
      ["언제: 정렬된 리스트에서 'x보다 작은 것은 몇 개'를 여러 번 물을 때예요.", "어떻게: bisect_left(a, x)는 x보다 작은 값의 개수, bisect_right(a, x)는 x 이하인 값의 개수예요. 둘을 빼면 x의 개수예요. a가 정렬되어 있어야 해요."],
      `from bisect import bisect_left, bisect_right
a = [1, 3, 3, 3, 8]
print(bisect_left(a, 3), bisect_right(a, 3))
print(bisect_right(a, 3) - bisect_left(a, 3))`,
      "1 4\n3\n",
    ),
    card(
      "수학은 math",
      ["언제: 최대공약수, 최소공배수, 제곱근, '아직 만나지 않은 거리'가 필요할 때예요.", "어떻게: 최솟값을 찾을 때 시작값으로 math.inf(무한대)를 두면 어떤 수가 와도 더 작아요. isqrt는 제곱근의 정수 부분이에요."],
      `import math
print(math.gcd(12, 18), math.lcm(4, 6), math.isqrt(10))
best = math.inf
for x in [7, 3, 9]:
    best = min(best, x)
print(best)`,
      "6 12 3\n3\n",
    ),
    match(
      "문장에서 도구를 찾아요.",
      [
        ["10명 중 대표 2명 뽑기", "combinations"],
        ["5명을 줄 세우는 모든 방법", "permutations"],
        ["네 자리마다 0 또는 1 고르기", "product"],
        ["정렬된 점수에서 80점 미만의 수", "bisect_left"],
      ],
      "순서가 결과를 바꾸는지 먼저 물어보면 combinations와 permutations가 갈려요.",
    ),
    prints(
      `from itertools import combinations
print(sum(1 for a, b in combinations([1, 2, 3, 4], 2) if a + b == 5))`,
      ["2", "4", "1", "6"],
      "(1, 4)와 (2, 3)이에요. combinations는 순서를 따로 세지 않아서 (4, 1)은 나오지 않아요.",
    ),
    fill(
      "정렬된 점수에서 60점 이상인 사람 수를 구해요.",
      `from bisect import bisect_left
a = [40, 55, 60, 60, 90]
print(▢ - bisect_left(a, ▢))`,
      ["len(a)", "60"],
      ["a[-1]", "61"],
      "3\n",
      "bisect_left(a, 60)은 60보다 작은 사람 수예요. 전체에서 빼면 60 이상인 사람 수예요.",
    ),
    ask(
      "문제를 읽고 도구를 고를 때 가장 먼저 볼 것은?",
      ["N의 크기와 무엇을 자주 묻는지", "제목에 나온 자료구조 이름", "예제 출력의 길이", "입력의 변수 이름"],
      "N이 작으면 전부 해 보고, 크면 set, 정렬, 힙처럼 빨리 찾는 도구를 골라요. 1단계에서 이 고르기를 연습해요.",
    ),
  ]),

  lesson("c0-13", "시간 복잡도 한눈에", "빅오 순서 · 자료구조 · 정렬", [
    card(
      "N이 커질 때 얼마나 느려지나",
      [
        "언제: 문제의 N을 보고 이 방법을 써도 되는지 판단할 때 써요.",
        "어떻게: 빠른 순서로 O(1) → O(log N) → O(N) → O(N log N) → O(N²) → O(2ᴺ) → O(N!)이에요. 반복문 하나면 O(N), 그 안에 하나 더 있으면 O(N²)이에요. 아래에서 N이 두 배가 되면 O(N)은 2배, O(N²)은 4배가 돼요.",
      ],
      `for n in [10, 20]:
    one = two = 0
    for i in range(n):
        one += 1
        for j in range(n):
            two += 1
    print(n, one, two)`,
      "10 10 100\n20 20 400\n",
    ),
    match(
      "하는 일과 시간 복잡도를 짝지어요.",
      [
        ["리스트에서 a[3] 꺼내기", "O(1)"],
        ["매번 절반씩 버리며 찾기", "O(log N)"],
        ["처음부터 끝까지 한 번 훑기", "O(N)"],
        ["모든 두 개를 이중 반복문으로 비교", "O(N²)"],
      ],
      "반복이 없으면 O(1), 절반씩 줄면 O(log N), 한 번 훑으면 O(N), 겹친 반복이면 O(N²)이에요.",
    ),
    card("자료구조마다 잘하는 일이 달라요", [
      "배열(list): 번호로 꺼내기는 O(1), 값 찾기 · 중간에 넣기 · 빼기는 O(N).",
      "스택 · 큐: 정해진 끝에서 넣고 빼기는 O(1), 값 찾기는 O(N).",
      "해시 테이블(dict · set): 찾기 · 넣기 · 빼기가 평균 O(1). 최악은 O(N)이지만 보통은 평균으로 생각해요.",
      "이진 탐색 트리: 평균 O(log N), 한쪽으로 치우치면 O(N). AVL · 레드-블랙 트리는 치우치지 않아 항상 O(log N).",
    ]),
    ask(
      "값이 있는지를 10만 번 확인해야 해요. 평균적으로 가장 빠른 것은?",
      ["set", "list", "스택", "큐"],
      "해시 테이블은 찾기가 평균 O(1)이에요. 나머지는 하나씩 확인해서 O(N)이에요.",
    ),
    card("정렬은 O(N log N)이면 충분해요", [
      "파이썬의 sort(팀 정렬), 병합 정렬, 힙 정렬은 최악에도 O(N log N)이에요. 팀 정렬은 이미 정렬된 리스트라면 O(N)이에요.",
      "퀵 정렬은 평균 O(N log N), 최악 O(N²)이에요.",
      "버블 · 삽입 · 선택 정렬은 평균 O(N²)이라 N이 크면 못 써요.",
      "계수 정렬은 O(N + K)예요. K는 값의 범위라, 값이 작은 정수일 때만 좋아요.",
    ]),
    match(
      "정렬과 최악의 시간 복잡도를 짝지어요.",
      [
        ["파이썬 sort (팀 정렬)", "O(N log N)"],
        ["퀵 정렬", "O(N²)"],
        ["계수 정렬", "O(N + K)"],
      ],
      "퀵 정렬은 평균은 빠르지만 기준값이 계속 한쪽으로 치우치면 O(N²)이 돼요.",
    ),
    ask(
      "빠른 순서로 바르게 늘어놓은 것은?",
      ["O(1) → O(log N) → O(N) → O(N log N) → O(N²)", "O(1) → O(N) → O(log N) → O(N log N) → O(N²)", "O(log N) → O(1) → O(N) → O(N²) → O(N log N)", "O(1) → O(log N) → O(N log N) → O(N) → O(N²)"],
      "log N은 N보다 훨씬 작아요. N이 100만이어도 약 20이에요. 그래서 O(N log N)은 O(N)보다 조금 느리고 O(N²)보다 훨씬 빨라요.",
    ),
  ]),
];

/** Lessons with hands-on coding practices (s0-0..s0-6) woven right in from the very start. */
export const DSA_CHAPTER: ChapterItem[] = [
  "c0-0a", "c0-0b", "s0-0", "c0-1", "c0-2", "s0-1", "c0-3", "c0-4", "s0-2", "c0-5", "c0-6", "s0-3", "c0-7", "c0-8", "s0-4", "c0-9", "c0-10", "s0-5", "c0-11", "c0-12", "c0-13", "s0-6",
].map((id) => ({ kind: id.startsWith("s") ? "practice" : "lesson", id }));
