/**
 * Optional Python lessons (level 0 is dsaPython.ts, level 1 camp.ts): advanced Python
 * (pythonAdv.ts: comprehensions, nested loops, key/zip, references, time
 * complexity) followed by the Python tools coding tests use all the time, as
 * runnable lessons, plus the "DSA for Python Cheatsheet".
 *
 * Every `output` below is the exact stdout of `code` run with `input`
 * (checked natively by `npm run verify:algo`).
 */
import { PY_ADV_LESSONS } from "./pythonAdv";
import { TOOL_LESSONS } from "./toolLessons";

export interface SyntaxExample {
  title: string;
  explain: string[];
  code: string;
  input?: string;
  output: string;
}

export interface SyntaxDrill {
  task: string;
  input: string;
  expected: string;
  starter: string;
  answer: string;
}

export interface SyntaxLesson {
  id: string;
  title: string;
  summary: string;
  examples: SyntaxExample[];
  pitfalls: string[];
  drill: SyntaxDrill;
}

export interface CheatRow {
  code: string;
  desc: string;
  cost?: string;
}

export interface CheatGroup {
  title: string;
  rows: CheatRow[];
}

export interface CheatTemplate {
  title: string;
  note: string;
  code: string;
  input?: string;
  output: string;
}

export const SYNTAX_LESSONS: SyntaxLesson[] = [
  ...PY_ADV_LESSONS,
  {
    id: "0-1",
    title: "빠른 입출력 패턴",
    summary: "입력이 수십만 줄이어도 시간 안에 읽고 쓰는 법. 그래프·격자 입력을 받는 정해진 모양까지.",
    examples: [
      {
        title: "sys.stdin이 뭐예요? (입력 통로 3가지 읽기)",
        explain: [
          "채점기는 입력 글 전체를 프로그램의 '표준 입력'에 흘려 넣어요. 키보드로 치는 대신 파일 하나가 통째로 들어온다고 생각하면 돼요.",
          "import sys로 파이썬 기본 모듈 sys를 가져오면, sys.stdin이 그 입력 통로예요. 파일처럼 앞에서부터 읽고, 읽은 부분은 다시 읽지 않아요.",
          "readline()은 한 줄(끝의 '\\n' 포함), readlines()는 남은 줄 전부를 리스트로, read()는 남은 글 전체를 문자열 하나로 돌려줘요. 아래 실행 결과에서 repr로 실제 모양을 확인해 보세요.",
        ],
        code: `import sys
first = sys.stdin.readline()
print(repr(first))
rest = sys.stdin.readlines()
print(repr(rest))
print(int(first) + len(rest))`,
        input: "3\nab\ncd\n",
        output: "'3\\n'\n['ab\\n', 'cd\\n']\n5\n",
      },
      {
        title: "readline으로 갈아 끼우기",
        explain: [
          "input()은 한 줄마다 느린 처리를 거쳐요. 맨 위에서 input을 sys.stdin.readline으로 바꾸면 나머지 코드는 그대로 두고 몇 배 빨라져요.",
          "readline은 줄 끝 '\\n'까지 돌려줘요. int()와 split()은 공백을 알아서 무시하지만, 문자열 한 줄을 그대로 쓸 땐 rstrip()이 꼭 필요해요.",
        ],
        code: `import sys
input = sys.stdin.readline

n = int(input())
words = [input().rstrip() for _ in range(n)]
print(words, len(words[0]))`,
        input: "2\nabc\nde\n",
        output: "['abc', 'de'] 3\n",
      },
      {
        title: "전부 한 번에 읽기: read().split()",
        explain: [
          "줄 구분이 의미 없고 숫자만 잔뜩 오면, 입력 전체를 한 번에 읽어 공백 기준으로 잘라요. 가장 빠른 방법이에요.",
          "iter + next로 앞에서부터 하나씩 꺼내 쓰면 '지금 몇 번째 토큰인지' 인덱스를 셀 필요가 없어요.",
        ],
        code: `import sys
data = sys.stdin.read().split()
it = iter(data)
n = int(next(it))
nums = [int(next(it)) for _ in range(n)]
q = int(next(it))
print(sum(nums), q)`,
        input: "3\n5 1\n4\n2\n",
        output: "10 2\n",
      },
      {
        title: "그래프 입력 → 인접 리스트",
        explain: [
          "N개 정점, M개 간선이 오면 graph = [[] for _ in range(N + 1)]로 정점마다 빈 리스트를 만들고, 간선 (a, b)를 양쪽에 넣어요.",
          "정점 번호가 1부터 시작하니 N + 1칸을 만들어 0번은 비워 두는 게 편해요. 방향 그래프면 한쪽에만 넣어요.",
        ],
        code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
graph = [[] for _ in range(n + 1)]
for _ in range(m):
    a, b = map(int, input().split())
    graph[a].append(b)
    graph[b].append(a)
for v in range(1, n + 1):
    print(v, graph[v])`,
        input: "4 3\n1 2\n1 3\n3 4\n",
        output: "1 [2, 3]\n2 [1]\n3 [1, 4]\n4 [3]\n",
      },
      {
        title: "격자 입력: 숫자가 붙어 오는 경우",
        explain: [
          "'0110'처럼 공백 없이 붙어 오면 split() 대신 문자열을 그대로 쪼개요. list(map(int, row))는 글자마다 정수로 바꿔요.",
          "'#.#'처럼 문자 격자면 list(input().rstrip())로 글자 리스트를 만들어요. 문자열은 수정이 안 되니 칸을 바꿀 땐 리스트가 필요해요.",
        ],
        code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
grid = [list(map(int, input().rstrip())) for _ in range(n)]
print(grid)
board = [list(input().rstrip()) for _ in range(2)]
board[0][1] = "X"
print(["".join(r) for r in board])`,
        input: "2 4\n0110\n1001\n#.#\n...\n",
        output: "[[0, 1, 1, 0], [1, 0, 0, 1]]\n['#X#', '...']\n",
      },
      {
        title: "출력은 모아서 한 번에",
        explain: [
          "print를 수십만 번 부르면 그것만으로 시간 초과가 나요. 결과를 리스트에 모았다가 '\\n'.join(...)으로 한 번만 출력해요.",
          "join은 문자열만 이어 붙이니 숫자는 map(str, ...)으로 바꿔요. sys.stdout.write는 줄바꿈을 붙여 주지 않으니 마지막에 '\\n'을 직접 더해요.",
        ],
        code: `import sys
out = []
for x in range(1, 6):
    out.append(str(x * x))
sys.stdout.write("\\n".join(out) + "\\n")
print(*[1, 2, 3])`,
        output: "1\n4\n9\n16\n25\n1 2 3\n",
      },
    ],
    pitfalls: [
      "readline으로 읽은 문자열은 끝에 '\\n'이 붙어 있어요. 문자열을 비교하거나 길이를 셀 땐 rstrip()부터 하세요.",
      "sys.stdin.read()를 쓴 뒤에는 input()으로 더 읽을 게 없어요. 한 방식으로만 읽으세요.",
      "정점이 1번부터면 리스트를 N + 1칸 만들어야 해요. N칸이면 마지막 정점에서 IndexError가 나요.",
    ],
    drill: {
      task: "정점 N개, 간선 M개인 무방향 그래프가 주어져요. 1번부터 N번까지 각 정점에 붙은 간선 수(차수)를 공백으로 구분해 출력하세요.",
      input: "4 3\n1 2\n1 3\n3 4\n",
      expected: "2 1 2 1\n",
      starter: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
deg = [0] * (n + 1)
# 간선을 읽으며 deg를 채워 보세요
print(*deg)
`,
      answer: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
deg = [0] * (n + 1)
for _ in range(m):
    a, b = map(int, input().split())
    deg[a] += 1
    deg[b] += 1
print(*deg[1:])`,
    },
  },
  {
    id: "0-2",
    title: "격자와 2차원 리스트",
    summary: "BFS·시뮬레이션 문제의 절반은 격자예요. 네 방향 이동, 복사, 회전을 실수 없이.",
    examples: [
      {
        title: "네 방향 이동: dr, dc",
        explain: [
          "위·아래·왼쪽·오른쪽을 (행 변화, 열 변화) 쌍으로 적어 두고 for로 돌면, 같은 코드를 네 번 쓰지 않아도 돼요.",
          "새 칸이 격자 안인지 0 <= nr < n and 0 <= nc < m으로 먼저 확인해요. 파이썬은 음수 인덱스가 에러 없이 반대편 칸을 가리켜서, 이 검사를 빼면 조용히 틀려요.",
        ],
        code: `n, m = 3, 4
r, c = 0, 1
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]
for d in range(4):
    nr, nc = r + dr[d], c + dc[d]
    if 0 <= nr < n and 0 <= nc < m:
        print("갈 수 있음", nr, nc)`,
        output: "갈 수 있음 1 1\n갈 수 있음 0 0\n갈 수 있음 0 2\n",
      },
      {
        title: "만들 땐 컴프리헨션, [[0]*m]*n은 금지",
        explain: [
          "[[0] * m] * n은 '같은 행 하나'를 n번 가리켜요. 한 칸을 바꾸면 모든 행의 그 칸이 같이 바뀌어요.",
          "행마다 새 리스트가 필요하니 [[0] * m for _ in range(n)]으로 만들어요. visited 배열도 똑같아요.",
        ],
        code: `bad = [[0] * 3] * 2
bad[0][0] = 9
print(bad)
good = [[0] * 3 for _ in range(2)]
good[0][0] = 9
print(good)`,
        output: "[[9, 0, 0], [9, 0, 0]]\n[[9, 0, 0], [0, 0, 0]]\n",
      },
      {
        title: "복사: 얕은 복사 vs 행마다 복사",
        explain: [
          "시뮬레이션에서 '이번 턴 시작 상태'를 보존하려면 복사가 필요해요. g2 = g나 g[:]는 바깥 리스트만 새로 만들어 안쪽 행은 여전히 공유해요.",
          "[row[:] for row in g]가 행까지 새로 만드는 가장 빠른 2차원 복사예요. copy.deepcopy도 되지만 훨씬 느려요.",
        ],
        code: `g = [[1, 2], [3, 4]]
shallow = g[:]
shallow[0][0] = 99
print(g)
g = [[1, 2], [3, 4]]
deep = [row[:] for row in g]
deep[0][0] = 99
print(g, deep)`,
        output: "[[99, 2], [3, 4]]\n[[1, 2], [3, 4]] [[99, 2], [3, 4]]\n",
      },
      {
        title: "회전과 뒤집기: zip(*g)",
        explain: [
          "zip(*g)는 각 행의 같은 위치끼리 묶어 '열'을 돌려줘요. 즉 행과 열을 바꾼 전치예요.",
          "시계 방향 90도는 위아래를 뒤집은 뒤 전치: zip(*g[::-1]). 반시계 90도는 전치한 뒤 위아래 뒤집기예요. zip은 튜플을 주니 list로 감싸요.",
        ],
        code: `g = [[1, 2, 3],
     [4, 5, 6]]
print([list(r) for r in zip(*g)])
cw = [list(r) for r in zip(*g[::-1])]
print(cw)
ccw = [list(r) for r in zip(*g)][::-1]
print(ccw)`,
        output: "[[1, 4], [2, 5], [3, 6]]\n[[4, 1], [5, 2], [6, 3]]\n[[3, 6], [2, 5], [1, 4]]\n",
      },
      {
        title: "행 합, 열 합, 대각선",
        explain: [
          "행 합은 sum(row), 열 합은 zip(*g)로 열을 꺼내 sum해요.",
          "정사각형이면 주대각선은 g[i][i], 반대 대각선은 g[i][n - 1 - i]예요.",
        ],
        code: `g = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]
n = len(g)
print([sum(r) for r in g])
print([sum(col) for col in zip(*g)])
print(sum(g[i][i] for i in range(n)), sum(g[i][n - 1 - i] for i in range(n)))`,
        output: "[6, 15, 24]\n[12, 15, 18]\n15 15\n",
      },
    ],
    pitfalls: [
      "g[-1][0]은 에러 없이 마지막 행을 가리켜요. 범위 검사를 빼먹으면 틀린 답이 조용히 나와요.",
      "g[:]나 list(g)는 2차원에서 행을 공유해요. 상태를 보존하려면 [row[:] for row in g].",
      "n×m 격자에서 행 범위는 n, 열 범위는 m이에요. 정사각형 예제로만 테스트하면 둘을 바꿔 써도 통과해 버려요.",
    ],
    drill: {
      task: "N×M 격자가 주어져요. 시계 방향으로 90도 돌린 격자(M×N)를 출력하세요.",
      input: "2 3\n1 2 3\n4 5 6\n",
      expected: "4 1\n5 2\n6 3\n",
      starter: `n, m = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
rot = g  # 여기를 바꿔 보세요
for row in rot:
    print(*row)
`,
      answer: `n, m = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
rot = [list(r) for r in zip(*g[::-1])]
for row in rot:
    print(*row)`,
    },
  },
  {
    id: "0-3",
    title: "정렬 기준 만들기",
    summary: "'점수 내림차순, 같으면 이름 오름차순' 같은 기준을 key 한 줄로. 좌표 압축과 순위 매기기까지.",
    examples: [
      {
        title: "여러 기준: 튜플 key와 마이너스",
        explain: [
          "key가 튜플이면 첫 값으로 비교하고, 같으면 둘째 값으로 비교해요.",
          "숫자 기준을 내림차순으로 뒤집을 땐 -를 붙여요. 문자열은 -를 못 붙이니, 문자열을 내림차순으로 해야 하면 아래 '두 번 정렬'을 써요.",
        ],
        code: `students = [("kim", 90), ("lee", 85), ("park", 90), ("choi", 85)]
students.sort(key=lambda s: (-s[1], s[0]))
print(students)
words = ["bb", "a", "ccc", "ab"]
print(sorted(words, key=lambda w: (len(w), w)))`,
        output: "[('kim', 90), ('park', 90), ('choi', 85), ('lee', 85)]\n['a', 'ab', 'bb', 'ccc']\n",
      },
      {
        title: "안정 정렬: 두 번 정렬하기",
        explain: [
          "파이썬 정렬은 안정 정렬이에요. 키가 같은 원소는 원래 순서를 그대로 지켜요.",
          "그래서 '덜 중요한 기준'으로 먼저 정렬하고 '더 중요한 기준'으로 다시 정렬하면 다중 기준 정렬이 돼요. 기준마다 reverse를 따로 줄 수 있어요.",
        ],
        code: `people = [("kim", 90), ("lee", 85), ("park", 90), ("choi", 85)]
people.sort(key=lambda p: p[0], reverse=True)
people.sort(key=lambda p: p[1], reverse=True)
print(people)`,
        output: "[('park', 90), ('kim', 90), ('lee', 85), ('choi', 85)]\n",
      },
      {
        title: "두 원소를 비교해야 할 때: cmp_to_key",
        explain: [
          "'이어 붙였을 때 더 큰 쪽이 앞'처럼 원소 하나만 보고는 값을 정할 수 없는 기준은 비교 함수로 써요. 앞이 먼저면 음수, 뒤가 먼저면 양수를 돌려줘요.",
          "프로그래머스 '가장 큰 수'가 바로 이 유형이에요. 0만 여러 개면 '000'이 아니라 '0'이 나와야 해서 int로 한 번 바꿔요.",
        ],
        code: `from functools import cmp_to_key

def cmp(a, b):
    if a + b > b + a:
        return -1
    if a + b < b + a:
        return 1
    return 0

nums = ["3", "30", "34", "5", "9"]
nums.sort(key=cmp_to_key(cmp))
print(str(int("".join(nums))))`,
        output: "9534330\n",
      },
      {
        title: "정렬된 순서의 인덱스와 순위",
        explain: [
          "sorted(range(n), key=lambda i: a[i])는 값이 작은 원소의 '원래 위치'를 차례로 줘요(argsort).",
          "그 순서대로 rank[i] = 등수를 적으면 각 원소가 몇 번째로 작은지 알 수 있어요.",
        ],
        code: `a = [40, 10, 30, 20]
order = sorted(range(len(a)), key=lambda i: a[i])
print(order)
rank = [0] * len(a)
for r, i in enumerate(order):
    rank[i] = r
print(rank)`,
        output: "[1, 3, 2, 0]\n[3, 0, 2, 1]\n",
      },
      {
        title: "좌표 압축",
        explain: [
          "값이 10억까지 커도 '크기 순서'만 중요하면 0, 1, 2, …로 바꿔 배열 인덱스로 쓸 수 있어요.",
          "중복을 지우고 정렬한 뒤(sorted(set(a))), 딕셔너리로 값 → 순번을 만들어요. 백준 18870 '좌표 압축'이 그대로 이 코드예요.",
        ],
        code: `a = [2, 4, -10, 4, -9]
uniq = sorted(set(a))
idx = {v: i for i, v in enumerate(uniq)}
print([idx[v] for v in a])`,
        output: "[2, 3, 0, 3, 1]\n",
      },
    ],
    pitfalls: [
      "sort()는 None을 돌려줘요. a = a.sort()라고 쓰면 a가 None이 돼요. 새 리스트가 필요하면 sorted(a).",
      "문자열 숫자는 사전 순으로 정렬돼요: '10' < '9'. 숫자 크기로 정렬하려면 key=int.",
      "lambda 안에서 반복문 변수를 쓰면 마지막 값만 잡혀요. key 함수는 원소만 받아서 계산하게 쓰세요.",
    ],
    drill: {
      task: "단어 N개가 주어져요. 중복을 지우고, 길이가 짧은 순으로, 길이가 같으면 사전 순으로 한 줄에 하나씩 출력하세요.",
      input: "5\nbb\na\nbb\nccc\nab\n",
      expected: "a\nab\nbb\nccc\n",
      starter: `n = int(input())
words = [input() for _ in range(n)]
words.sort()
print("\\n".join(words))
`,
      answer: `n = int(input())
words = {input() for _ in range(n)}
print("\\n".join(sorted(words, key=lambda w: (len(w), w))))`,
    },
  },
  {
    id: "0-4",
    title: "해시로 O(1) 찾기",
    summary: "리스트에서 in은 O(N), 딕셔너리·집합은 O(1). 세기·묶기·짝 찾기를 한 줄로.",
    examples: [
      {
        title: "in 비교: 리스트 vs 집합",
        explain: [
          "x in 리스트는 처음부터 끝까지 훑어요(O(N)). 반복문 안에서 쓰면 O(N²)이 돼요.",
          "x in 집합은 해시로 바로 찾아요(O(1)). '본 적 있나?'를 여러 번 물을 땐 set으로 바꿔 두세요.",
        ],
        code: `nums = [5, 3, 8, 1]
seen = set(nums)
queries = [3, 4, 8]
print([q in seen for q in queries])`,
        output: "[True, False, True]\n",
      },
      {
        title: "Counter: 세고, 빼고, 겹치기",
        explain: [
          "Counter는 원소별 개수를 세는 딕셔너리예요. most_common(k)는 많은 순 k개, 없는 키는 0을 돌려줘요.",
          "Counter끼리 빼면(-) 남는 것만, &는 공통 개수(작은 쪽)를 남겨요. 프로그래머스 '완주하지 못한 선수'는 뺄셈 한 번이면 끝나요.",
        ],
        code: `from collections import Counter

c = Counter("banana")
print(c.most_common(2), c["z"])
a = Counter(["leo", "kiki", "eden", "kiki"])
b = Counter(["eden", "kiki"])
print(list((a - b).elements()))
print(Counter("aab") & Counter("abb"))`,
        output: "[('a', 3), ('n', 2)] 0\n['leo', 'kiki']\nCounter({'a': 1, 'b': 1})\n",
      },
      {
        title: "defaultdict: 키별로 묶기",
        explain: [
          "defaultdict(list)는 없는 키에 접근하면 빈 리스트를 자동으로 만들어요. '키별로 모으기'에 딱이에요.",
          "애너그램 묶기: 글자를 정렬한 문자열을 키로 쓰면 같은 글자 구성끼리 모여요.",
        ],
        code: `from collections import defaultdict

groups = defaultdict(list)
for w in ["eat", "tea", "tan", "ate", "nat"]:
    groups["".join(sorted(w))].append(w)
print(dict(groups))`,
        output: "{'aet': ['eat', 'tea', 'ate'], 'ant': ['tan', 'nat']}\n",
      },
      {
        title: "짝 찾기: 지나온 값을 딕셔너리에",
        explain: [
          "두 수의 합이 target인 쌍을 이중 for로 찾으면 O(N²)이에요.",
          "앞에서부터 보면서 '지금 값의 짝(target - x)을 전에 본 적 있나?'를 딕셔너리에 물으면 O(N)이에요.",
        ],
        code: `nums = [2, 7, 11, 15]
target = 18
where = {}
for i, x in enumerate(nums):
    if target - x in where:
        print(where[target - x], i)
    where[x] = i`,
        output: "1 2\n",
      },
      {
        title: "튜플은 키가 된다 / 딕셔너리 정렬",
        explain: [
          "리스트는 바뀔 수 있어서 집합·딕셔너리의 키가 못 돼요. 좌표나 상태는 튜플 (r, c)로 넣어요.",
          "딕셔너리를 값 기준으로 정렬하려면 items()를 key로 정렬해요. 프로그래머스 '베스트앨범' 같은 문제가 이 모양이에요.",
        ],
        code: `visited = {(0, 0), (1, 2)}
print((1, 2) in visited)
plays = {"pop": 3100, "classic": 1450, "jazz": 3100}
order = sorted(plays.items(), key=lambda kv: (-kv[1], kv[0]))
print(order)`,
        output: "True\n[('jazz', 3100), ('pop', 3100), ('classic', 1450)]\n",
      },
    ],
    pitfalls: [
      "리스트를 집합·딕셔너리 키로 쓰면 TypeError: unhashable type: 'list'. 튜플로 바꾸세요.",
      "일반 dict에 없는 키를 d[k] += 1 하면 KeyError. d.get(k, 0) + 1이나 defaultdict(int)를 쓰세요.",
      "반복문 안의 x in 리스트는 숨은 O(N)이에요. 데이터가 크면 집합으로 바꿨는지 먼저 확인하세요.",
    ],
    drill: {
      task: "참가자 N명과 완주자 N-1명의 이름이 주어져요(동명이인 가능). 완주하지 못한 한 명의 이름을 출력하세요.",
      input: "4\nmislav stanko mislav ana\nstanko ana mislav\n",
      expected: "mislav\n",
      starter: `n = int(input())
part = input().split()
done = input().split()
for p in part:
    if p not in done:
        print(p)
`,
      answer: `from collections import Counter

n = int(input())
part = input().split()
done = input().split()
left = Counter(part) - Counter(done)
print(list(left)[0])`,
    },
  },
  {
    id: "0-5",
    title: "deque와 heapq 활용",
    summary: "BFS의 큐, 0-1 BFS, 고정 길이 창, 우선순위 큐와 '나중에 지우기'까지.",
    examples: [
      {
        title: "BFS 큐는 deque",
        explain: [
          "list.pop(0)은 뒤의 원소를 전부 한 칸씩 당겨서 O(N)이에요. 큐가 길어지면 BFS 전체가 O(N²)이 돼요.",
          "deque의 popleft()는 O(1)이에요. BFS는 항상 deque로 시작하세요.",
        ],
        code: `from collections import deque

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
        output: "{1: 0, 2: 1, 3: 1, 4: 2}\n",
      },
      {
        title: "0-1 BFS: appendleft",
        explain: [
          "간선 비용이 0 또는 1뿐이면 다익스트라 없이 deque 하나로 최단 거리를 구할 수 있어요.",
          "비용 0인 간선은 appendleft(앞에), 비용 1인 간선은 append(뒤에) 넣어요. 백준 '숨바꼭질 3'(순간이동은 0초)이 대표 문제예요.",
        ],
        code: `from collections import deque

n, k = 5, 17
INF = float("inf")
dist = [INF] * 100001
dist[n] = 0
q = deque([n])
while q:
    x = q.popleft()
    for nx, w in ((x * 2, 0), (x - 1, 1), (x + 1, 1)):
        if 0 <= nx <= 100000 and dist[x] + w < dist[nx]:
            dist[nx] = dist[x] + w
            if w == 0:
                q.appendleft(nx)
            else:
                q.append(nx)
print(dist[k])`,
        output: "2\n",
      },
      {
        title: "최근 k개만: deque(maxlen=k)",
        explain: [
          "maxlen을 주면 가득 찬 상태에서 append할 때 반대쪽 원소가 자동으로 빠져요.",
          "'최근 k개'를 유지하는 슬라이딩 창에 쓰기 좋아요. rotate(n)로 원형으로 돌릴 수도 있어요(요세푸스 문제).",
        ],
        code: `from collections import deque

win = deque(maxlen=3)
for x in [1, 2, 3, 4, 5]:
    win.append(x)
    print(list(win), sum(win))
d = deque([1, 2, 3, 4])
d.rotate(-1)
print(list(d))`,
        output: "[1] 1\n[1, 2] 3\n[1, 2, 3] 6\n[2, 3, 4] 9\n[3, 4, 5] 12\n[2, 3, 4, 1]\n",
      },
      {
        title: "힙: 최소, 최대, 상위 k개",
        explain: [
          "heapq는 '항상 가장 작은 것을 O(log N)에 꺼내는' 최소 힙이에요. 최대 힙이 필요하면 -를 붙여 넣고 꺼낼 때 다시 -를 붙여요.",
          "튜플을 넣으면 첫 값으로 비교해요: (우선순위, 데이터). 전체를 정렬하지 않고 상위 k개만 필요하면 nlargest/nsmallest.",
        ],
        code: `import heapq

h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, -x)
print(-heapq.heappop(h), -heapq.heappop(h))
jobs = [(3, "c"), (1, "a"), (2, "b")]
heapq.heapify(jobs)
print(heapq.heappop(jobs))
print(heapq.nlargest(2, [5, 1, 8, 3]), heapq.nsmallest(2, [5, 1, 8, 3]))`,
        output: "8 5\n(1, 'a')\n[8, 5] [1, 3]\n",
      },
      {
        title: "힙에서 지우기: 나중에 지우기",
        explain: [
          "heapq는 중간 원소를 지우는 기능이 없어요. 대신 '지울 목록'에 적어 두고, 꺼낸 값이 지운 값이면 버리고 다시 꺼내요.",
          "다익스트라에서 if d > dist[v]: continue도 같은 아이디어예요. 이미 더 짧은 거리로 처리된 낡은 항목을 건너뛰는 거예요.",
        ],
        code: `import heapq
from collections import Counter

h = [1, 3, 5, 7]
heapq.heapify(h)
removed = Counter()
removed[1] += 1
removed[3] += 1
while h and removed[h[0]]:
    removed[heapq.heappop(h)] -= 1
print(h[0])`,
        output: "5\n",
      },
    ],
    pitfalls: [
      "list.pop(0)과 list.insert(0, x)는 O(N)이에요. 앞에서 넣고 빼는 일이 잦으면 deque.",
      "heapq.heappush(h, x)는 h가 리스트여야 해요. 이미 있는 리스트는 heapify(h)로 O(N)에 힙으로 만들어요.",
      "h[0]이 최솟값이지 h[1]이 두 번째 최솟값은 아니에요. 두 번째가 필요하면 꺼내야 해요.",
    ],
    drill: {
      task: "카드 묶음 N개의 크기가 주어져요. 두 묶음을 합치면 두 크기의 합만큼 비교해야 해요. 모든 묶음을 하나로 합칠 때 비교 횟수의 최솟값을 출력하세요. (항상 가장 작은 두 묶음을 합치면 최소예요.)",
      input: "4\n30\n10\n40\n20\n",
      expected: "190\n",
      starter: `import heapq

n = int(input())
h = [int(input()) for _ in range(n)]
total = 0
for i in range(n - 1):
    total += h[i] + h[i + 1]
print(total)
`,
      answer: `import heapq

n = int(input())
h = [int(input()) for _ in range(n)]
heapq.heapify(h)
total = 0
while len(h) > 1:
    a = heapq.heappop(h)
    b = heapq.heappop(h)
    total += a + b
    heapq.heappush(h, a + b)
print(total)`,
    },
  },
  {
    id: "0-6",
    title: "재귀와 DFS 도구",
    summary: "재귀 깊이 제한, 스택으로 바꾸기, 백트래킹 되돌리기, 메모이제이션 데코레이터.",
    examples: [
      {
        title: "재귀 깊이: setrecursionlimit",
        explain: [
          "파이썬은 재귀를 기본 1000단계쯤에서 막아요(RecursionError). 정점이 10만 개인 일자형 그래프에서 DFS를 재귀로 돌리면 바로 터져요.",
          "sys.setrecursionlimit(10**6)으로 한도를 올려요. 다만 너무 깊으면 메모리가 부족해질 수 있어서, 깊이가 10만을 넘으면 아래 '스택 DFS'가 안전해요.",
        ],
        code: `import sys
sys.setrecursionlimit(10**6)

def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)

print(depth(2000))`,
        output: "2000\n",
      },
      {
        title: "재귀 없이 DFS: 스택",
        explain: [
          "리스트를 스택으로 쓰면(append / pop) 재귀와 같은 순서로 깊이 우선 탐색을 할 수 있어요. 깊이 제한이 없어요.",
          "재귀와 방문 순서를 똑같이 맞추고 싶으면 이웃을 거꾸로 넣어요(작은 번호가 먼저 나오게).",
        ],
        code: `graph = {1: [2, 3], 2: [4], 3: [], 4: []}
visited = set()
stack = [1]
order = []
while stack:
    v = stack.pop()
    if v in visited:
        continue
    visited.add(v)
    order.append(v)
    for w in reversed(graph[v]):
        stack.append(w)
print(order)`,
        output: "[1, 2, 4, 3]\n",
      },
      {
        title: "백트래킹: 넣고, 부르고, 빼기",
        explain: [
          "고르는 중인 경로를 리스트 하나로 들고 다니며 append → 재귀 → pop 으로 되돌려요. 리스트를 매번 새로 만들지 않아 빨라요.",
          "답으로 저장할 땐 path[:]로 복사해요. 그냥 path를 넣으면 나중에 pop될 때 저장한 것도 같이 비어요.",
        ],
        code: `res = []
path = []

def go(start, k, n):
    if len(path) == k:
        res.append(path[:])
        return
    for x in range(start, n + 1):
        path.append(x)
        go(x + 1, k, n)
        path.pop()

go(1, 2, 4)
print(res)`,
        output: "[[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]\n",
      },
      {
        title: "메모이제이션: @cache",
        explain: [
          "같은 인자로 같은 함수를 여러 번 부르면, 결과를 기억해 두면 돼요. functools.cache를 붙이면 자동으로 해 줘요.",
          "인자는 해시 가능해야 해요(정수, 문자열, 튜플). 리스트를 넘기면 에러가 나요. 아래는 20×20 격자 경로 수예요. 캐시가 없으면 몇 분이 걸려요.",
        ],
        code: `import sys
from functools import cache
sys.setrecursionlimit(10**6)

@cache
def paths(r, c):
    if r == 0 or c == 0:
        return 1
    return paths(r - 1, c) + paths(r, c - 1)

print(paths(10, 10), paths(20, 20))`,
        output: "184756 137846528820\n",
      },
      {
        title: "바깥 변수 고치기: nonlocal / 리스트",
        explain: [
          "재귀 함수 안에서 최댓값 같은 바깥 변수를 바꾸려면 nonlocal(함수 안의 함수) 또는 global(맨 바깥)을 선언해요.",
          "선언 없이 best = ...라고 쓰면 새 지역 변수가 생겨서 바깥 값은 그대로예요.",
        ],
        code: `def solve(nums):
    best = 0

    def dfs(i, total):
        nonlocal best
        if i == len(nums):
            best = max(best, total)
            return
        dfs(i + 1, total + nums[i])
        dfs(i + 1, total)

    dfs(0, 0)
    return best

print(solve([3, -1, 4]))`,
        output: "7\n",
      },
    ],
    pitfalls: [
      "RecursionError가 나면 먼저 setrecursionlimit를 확인하세요. 그래도 터지면(메모리 초과·런타임 에러) 스택 DFS로 바꾸세요.",
      "백트래킹에서 결과를 저장할 땐 path[:]로 복사. path를 그대로 넣으면 결과가 전부 빈 리스트가 돼요.",
      "@cache를 쓴 함수에 리스트를 넘기면 TypeError: unhashable type. 튜플이나 인덱스로 넘기세요.",
    ],
    drill: {
      task: "1부터 N까지 자연수 중에서 중복 없이 M개를 고른 수열을 모두 사전 순으로 출력하세요. (백준 15649 'N과 M (1)')",
      input: "3 2\n",
      expected: "1 2\n1 3\n2 1\n2 3\n3 1\n3 2\n",
      starter: `n, m = map(int, input().split())
out = []
path = []
# used 배열과 재귀 함수로 채워 보세요
print("\\n".join(out))
`,
      answer: `n, m = map(int, input().split())
out = []
path = []
used = [False] * (n + 1)

def go():
    if len(path) == m:
        out.append(" ".join(map(str, path)))
        return
    for x in range(1, n + 1):
        if not used[x]:
            used[x] = True
            path.append(x)
            go()
            path.pop()
            used[x] = False

go()
print("\\n".join(out))`,
    },
  },
  {
    id: "0-7",
    title: "수 계산과 비트마스크",
    summary: "큰 수의 나머지, 음수 나눗셈 함정, 소수 체, 부분집합을 정수 하나로 표현하기.",
    examples: [
      {
        title: "나머지 연산: pow(a, b, m)",
        explain: [
          "'답을 1,000,000,007로 나눈 나머지'가 나오면 중간 계산마다 % MOD를 해요. 파이썬 정수는 안 넘치지만 수가 커지면 계산이 느려져요.",
          "pow(a, b, m)은 a^b mod m을 O(log b)로 구해요. pow(a, -1, m)은 m이 소수일 때 a의 역원이라, 나눗셈 대신 곱하면 돼요(조합 nCr mod p).",
        ],
        code: `MOD = 10**9 + 7
print(pow(2, 10**18, MOD))
inv3 = pow(3, -1, MOD)
print(6 * inv3 % MOD)`,
        output: "719476260\n2\n",
      },
      {
        title: "음수 나눗셈: //와 int(/)는 다르다",
        explain: [
          "//는 '내림'이라 -7 // 2 = -4예요. C++·Java의 '0 쪽으로 버림'은 -3이에요.",
          "문제가 '소수점 이하 버림'이면 int(a / b)를 써요(정수가 아주 크면 실수 오차가 생기니 부호를 따로 처리해요). 13기 후기에도 '반올림 말고 버림'에서 틀린 사람이 많았대요.",
        ],
        code: `print(-7 // 2, int(-7 / 2))
print(-7 % 3, 7 % -3)
a, b = -7, 2
q = abs(a) // abs(b)
print(q if (a < 0) == (b < 0) else -q)`,
        output: "-4 -3\n2 -2\n-3\n",
      },
      {
        title: "소수: 에라토스테네스의 체",
        explain: [
          "소수를 여러 번 확인해야 하면 하나씩 나눠 보지 말고, 한 번에 표를 만들어요. 2부터 시작해 소수의 배수를 모두 지워요.",
          "i * i부터 지우면 되고, i는 √N까지만 보면 돼요. 전체 O(N log log N)이에요.",
        ],
        code: `n = 30
is_p = [True] * (n + 1)
is_p[0] = is_p[1] = False
for i in range(2, int(n ** 0.5) + 1):
    if is_p[i]:
        for j in range(i * i, n + 1, i):
            is_p[j] = False
print([i for i in range(n + 1) if is_p[i]])`,
        output: "[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]\n",
      },
      {
        title: "비트마스크: 부분집합을 정수로",
        explain: [
          "원소 n개의 '고른 것 / 안 고른 것'을 n자리 이진수 하나로 표현해요. mask의 i번째 비트가 1이면 i번째 원소를 고른 거예요.",
          "0부터 2ⁿ-1까지 돌면 모든 부분집합을 한 번씩 봐요. n ≤ 20 정도까지 가능해요.",
        ],
        code: `items = ["a", "b", "c"]
n = len(items)
for mask in range(1 << n):
    picked = [items[i] for i in range(n) if mask >> i & 1]
    print(format(mask, "03b"), picked)`,
        output: "000 []\n001 ['a']\n010 ['b']\n011 ['a', 'b']\n100 ['c']\n101 ['a', 'c']\n110 ['b', 'c']\n111 ['a', 'b', 'c']\n",
      },
      {
        title: "비트 조작 모음",
        explain: [
          "켜기 m | (1 << i), 끄기 m & ~(1 << i), 뒤집기 m ^ (1 << i), 확인 m >> i & 1.",
          "x & -x는 가장 낮은 1비트(펜윅 트리에서 써요). bit_count()는 1의 개수, bit_length()는 이진수 자릿수예요.",
        ],
        code: `m = 0b1010
print(bin(m | 1), bin(m & ~0b10), bin(m ^ 0b1111))
print(m >> 3 & 1, m & -m)
print((255).bit_count(), (8).bit_length())`,
        output: "0b1011 0b1000 0b101\n1 2\n8 4\n",
      },
    ],
    pitfalls: [
      "음수에서 //와 %는 내림 기준이에요. '버림'이 필요하면 int(a / b)나 부호를 따로 처리하세요.",
      "1 << i & mask는 연산자 우선순위 때문에 1 << (i & mask)가 돼요. 헷갈리면 괄호: mask & (1 << i).",
      "n ** 0.5는 실수라 큰 수에서 오차가 생겨요. 정확한 정수 제곱근은 math.isqrt(n).",
    ],
    drill: {
      task: "두 수 A, B가 주어져요. A 이상 B 이하인 소수의 개수를 출력하세요. (B ≤ 1,000,000)",
      input: "10 30\n",
      expected: "6\n",
      starter: `a, b = map(int, input().split())
cnt = 0
for x in range(a, b + 1):
    if x % 2 == 1:
        cnt += 1
print(cnt)
`,
      answer: `a, b = map(int, input().split())
is_p = [True] * (b + 1)
is_p[0] = is_p[1] = False
for i in range(2, int(b ** 0.5) + 1):
    if is_p[i]:
        for j in range(i * i, b + 1, i):
            is_p[j] = False
print(sum(is_p[a:b + 1]))`,
    },
  },
  {
    id: "0-8",
    title: "itertools로 완전 탐색",
    summary: "순열·조합·중복 순열을 반복문 없이. 누적 합과 연속 구간 묶기까지.",
    examples: [
      {
        title: "순열, 조합, 곱",
        explain: [
          "permutations(a, r): 순서가 다르면 다른 것 (nPr). combinations(a, r): 순서 무시 (nCr). product(a, repeat=r): 같은 것을 여러 번 골라도 됨.",
          "개수가 N!이나 2ᴺ로 폭발하니, N이 10 안팎(순열)이거나 20 안팎(조합·부분집합)일 때만 써요.",
        ],
        code: `from itertools import permutations, combinations, product

print(list(permutations([1, 2, 3], 2)))
print(list(combinations([1, 2, 3], 2)))
print(len(list(product([0, 1], repeat=3))))`,
        output: "[(1, 2), (1, 3), (2, 1), (2, 3), (3, 1), (3, 2)]\n[(1, 2), (1, 3), (2, 3)]\n8\n",
      },
      {
        title: "조합으로 최선 고르기",
        explain: [
          "백준 2798 '블랙잭': 카드 N장 중 3장의 합이 M을 넘지 않으면서 가장 큰 값. N ≤ 100이면 C(100, 3) ≈ 16만이라 전부 봐도 돼요.",
          "max(..., default=0)은 후보가 하나도 없을 때 에러 대신 0을 돌려줘요.",
        ],
        code: `from itertools import combinations

cards = [5, 6, 7, 8, 9]
m = 21
print(max((s for c in combinations(cards, 3) if (s := sum(c)) <= m), default=0))`,
        output: "21\n",
      },
      {
        title: "순열로 순서 정하기",
        explain: [
          "프로그래머스 '피로도': 던전을 도는 순서에 따라 결과가 달라지면, 순서를 permutations로 전부 시도해요. 던전 8개면 8! = 40320가지예요.",
        ],
        code: `from itertools import permutations

k = 80
dungeons = [(80, 20), (50, 40), (30, 10)]
best = 0
for order in permutations(dungeons):
    hp, cnt = k, 0
    for need, cost in order:
        if hp >= need:
            hp -= cost
            cnt += 1
    best = max(best, cnt)
print(best)`,
        output: "3\n",
      },
      {
        title: "누적 합: accumulate",
        explain: [
          "accumulate(a)는 앞에서부터 더한 값을 차례로 줘요. initial=0을 주면 맨 앞에 0이 붙어 prefix[j] - prefix[i]로 구간 합을 바로 구해요.",
          "func=max를 주면 '지금까지의 최댓값'도 한 줄이에요.",
        ],
        code: `from itertools import accumulate

a = [3, 1, 4, 1, 5]
prefix = list(accumulate(a, initial=0))
print(prefix, prefix[4] - prefix[1])
print(list(accumulate(a, max)))`,
        output: "[0, 3, 4, 8, 9, 14] 6\n[3, 3, 4, 4, 5]\n",
      },
      {
        title: "연속 구간 묶기: groupby",
        explain: [
          "groupby는 '연속으로 같은 값'끼리 묶어요. 정렬하지 않으면 떨어져 있는 같은 값은 다른 묶음이에요.",
          "문자열 압축(aaabbc → a3b2c1)이나 '가장 긴 연속 구간' 문제에 써요.",
        ],
        code: `from itertools import groupby

s = "aaabbcaa"
print("".join(f"{ch}{len(list(g))}" for ch, g in groupby(s)))
print(max(len(list(g)) for _, g in groupby([1, 1, 0, 1, 1, 1])))`,
        output: "a3b2c1a2\n3\n",
      },
    ],
    pitfalls: [
      "itertools 함수는 한 번 돌면 끝나는 이터레이터예요. 두 번 쓰려면 list(...)로 저장하세요.",
      "permutations(a)는 N!개예요. N = 11이면 약 4천만 개라 시간 초과가 나요. 먼저 N 범위를 보세요.",
      "groupby는 연속된 것만 묶어요. 값별로 전부 세고 싶으면 Counter나 정렬 후 groupby.",
    ],
    drill: {
      task: "카드 N장과 M이 주어져요. 3장을 골라 합이 M을 넘지 않는 가장 큰 합을 출력하세요. (백준 2798)",
      input: "5 21\n5 6 7 8 9\n",
      expected: "21\n",
      starter: `n, m = map(int, input().split())
cards = list(map(int, input().split()))
cards.sort()
print(sum(cards[-3:]))
`,
      answer: `from itertools import combinations

n, m = map(int, input().split())
cards = list(map(int, input().split()))
best = 0
for c in combinations(cards, 3):
    s = sum(c)
    if s <= m:
        best = max(best, s)
print(best)`,
    },
  },
  ...TOOL_LESSONS,
];

export const CHEATSHEET_ID = "cheatsheet";
export const CHEATSHEET_TITLE = "(DSA for Python) Cheatsheet";

export const CHEAT_GROUPS: CheatGroup[] = [
  {
    title: "입출력",
    rows: [
      { code: "import sys\ninput = sys.stdin.readline", desc: "빠른 입력. 줄이 많으면 필수" },
      { code: "s = input().rstrip()", desc: "문자열 줄은 '\\n' 제거 필수" },
      { code: "data = sys.stdin.read().split(); it = iter(data)", desc: "전체를 토큰으로, next(it)로 하나씩" },
      { code: "graph = [[] for _ in range(n + 1)]", desc: "인접 리스트 (정점 1번부터)", cost: "O(N + M)" },
      { code: "g = [list(map(int, input().rstrip())) for _ in range(n)]", desc: "붙어 있는 숫자 격자 ('0110')" },
      { code: "g = [list(input().rstrip()) for _ in range(n)]", desc: "고칠 수 있는 문자 격자 ('#.#')" },
      { code: 'sys.stdout.write("\\n".join(map(str, out)) + "\\n")', desc: "여러 줄 한 번에 출력", cost: "O(N)" },
    ],
  },
  {
    title: "격자",
    rows: [
      { code: "for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):", desc: "네 방향" },
      { code: "0 <= nr < n and 0 <= nc < m", desc: "범위 검사 (음수 인덱스는 에러가 안 남)" },
      { code: "[[0] * m for _ in range(n)]", desc: "n×m 배열 ([[0]*m]*n 금지)", cost: "O(NM)" },
      { code: "[row[:] for row in g]", desc: "2차원 복사 (g[:]는 행 공유)", cost: "O(NM)" },
      { code: "[list(r) for r in zip(*g)]", desc: "전치 (행 ↔ 열)", cost: "O(NM)" },
      { code: "[list(r) for r in zip(*g[::-1])]", desc: "시계 방향 90도 회전", cost: "O(NM)" },
      { code: "[sum(c) for c in zip(*g)]", desc: "열 합", cost: "O(NM)" },
    ],
  },
  {
    title: "리스트 · 문자열 비용",
    rows: [
      { code: "a.pop(0) / a.insert(0, x)", desc: "앞에서 빼기 / 넣기 → deque 쓰기", cost: "O(N)" },
      { code: "x in a / a.index(x) / a.count(x)", desc: "찾기 (반복문 안이면 set으로)", cost: "O(N)" },
      { code: "a[l:r] / a[::-1]", desc: "슬라이스는 복사예요", cost: "O(r−l)" },
      { code: "s += c (반복문 안)", desc: "매번 새 문자열 → 리스트에 모아 ''.join", cost: "O(N²)" },
      { code: "ord(c) - 97 / chr(i + 97)", desc: "문자 ↔ 0~25 인덱스", cost: "O(1)" },
    ],
  },
  {
    title: "해시 (딕셔너리 · 집합)",
    rows: [
      { code: "k in d / k in s", desc: "있는지 확인", cost: "O(1)" },
      { code: "defaultdict(int) / defaultdict(list)", desc: "자동 0 / 키별로 모으기" },
      { code: "Counter(a).most_common(k)", desc: "빈도 / 많은 순 k개", cost: "O(N log N)" },
      { code: "Counter(a) - Counter(b)", desc: "남는 것만 (완주하지 못한 선수)", cost: "O(N)" },
      { code: "if target - x in seen", desc: "짝 찾기를 O(N)에", cost: "O(1)" },
      { code: 'groups["".join(sorted(w))].append(w)', desc: "애너그램 묶기" },
      { code: "visited.add((r, c, state))", desc: "튜플로 상태 저장 (리스트는 키 불가)" },
    ],
  },
  {
    title: "정렬",
    rows: [
      { code: "key=lambda x: (-x[1], x[0])", desc: "1기준 내림차순, 2기준 오름차순", cost: "O(N log N)" },
      { code: "a.sort(key=k2); a.sort(key=k1)", desc: "안정 정렬로 다중 기준 (덜 중요한 것부터)" },
      { code: "sort(key=cmp_to_key(cmp))", desc: "두 원소 비교 기준 (가장 큰 수)" },
      { code: "sorted(range(n), key=lambda i: a[i])", desc: "정렬 순서의 원래 인덱스 (argsort)" },
      { code: "idx = {v: i for i, v in enumerate(sorted(set(a)))}", desc: "좌표 압축", cost: "O(N log N)" },
      { code: "bisect_right(a, R) - bisect_left(a, L)", desc: "정렬된 a에서 L 이상 R 이하 개수", cost: "O(log N)" },
      { code: "insort(a, x)", desc: "정렬 유지하며 넣기 (넣기는 O(N))", cost: "O(N)" },
    ],
  },
  {
    title: "큐 · 덱 · 힙",
    rows: [
      { code: "q = deque([s]); q.popleft()", desc: "BFS 큐", cost: "O(1)" },
      { code: "q.appendleft(x) if w == 0 else q.append(x)", desc: "0-1 BFS (비용 0은 앞으로)", cost: "O(1)" },
      { code: "deque(maxlen=k) / d.rotate(-1)", desc: "최근 k개 창 / 원형 회전" },
      { code: "heappush(h, (d, v)); heappop(h)", desc: "최소 힙 (튜플은 첫 값 비교)", cost: "O(log N)" },
      { code: "heappush(h, -x); -heappop(h)", desc: "최대 힙 흉내" },
      { code: "heapify(a)", desc: "리스트를 힙으로", cost: "O(N)" },
      { code: "nlargest(k, a) / nsmallest(k, a)", desc: "상위 k개", cost: "O(N log k)" },
      { code: "if d > dist[v]: continue", desc: "나중에 지우기 (낡은 항목 건너뛰기)" },
    ],
  },
  {
    title: "수 계산 · 비트",
    rows: [
      { code: "pow(a, b, m) / pow(a, -1, p)", desc: "거듭제곱 나머지 / 역원 (p는 소수)", cost: "O(log b)" },
      { code: "-7 // 2 == -4, int(-7 / 2) == -3", desc: "//는 내림, '버림'은 int(a / b)" },
      { code: "(a + b - 1) // b", desc: "올림 나눗셈 (양수, 실수 없이)", cost: "O(1)" },
      { code: "math.gcd / math.lcm / math.isqrt", desc: "최대공약수 / 최소공배수 / 정확한 제곱근" },
      { code: "for j in range(i * i, n + 1, i)", desc: "에라토스테네스의 체", cost: "O(N log log N)" },
      { code: "for mask in range(1 << n): mask >> i & 1", desc: "모든 부분집합 / i번 골랐나", cost: "O(2ᴺ)" },
      { code: "m | 1 << i / m & ~(1 << i) / m ^ 1 << i", desc: "켜기 / 끄기 / 뒤집기" },
      { code: "x & -x / x.bit_count()", desc: "가장 낮은 1비트 / 켜진 비트 수" },
    ],
  },
  {
    title: "재귀 · itertools",
    rows: [
      { code: "sys.setrecursionlimit(10**6)", desc: "재귀 한도 올리기 (기본 1000)" },
      { code: "path.append(x); go(); path.pop()", desc: "백트래킹 (저장은 path[:])" },
      { code: "@cache  # from functools", desc: "같은 인자 결과 기억 (탑다운 DP)" },
      { code: "nonlocal best", desc: "중첩 함수에서 바깥 변수 바꾸기" },
      { code: "permutations(a, r) / combinations(a, r)", desc: "순열 / 조합", cost: "nPr / nCr" },
      { code: "product(a, repeat=r)", desc: "중복 순열", cost: "nʳ" },
      { code: "list(accumulate(a, initial=0))", desc: "누적 합 → 구간 합 p[r] − p[l]", cost: "O(N)" },
      { code: "[(k, len(list(g))) for k, g in groupby(s)]", desc: "연속 구간 묶기 (aaab → a3 b1)", cost: "O(N)" },
    ],
  },
];

export const CHEAT_TEMPLATES: CheatTemplate[] = [
  {
    title: "격자 BFS (최단 거리)",
    note: "'.'은 길, '#'은 벽. 시작 (0, 0)에서 끝 (N−1, M−1)까지 칸 이동 수. O(NM).",
    code: `import sys
from collections import deque
input = sys.stdin.readline

n, m = map(int, input().split())
grid = [input().rstrip() for _ in range(n)]
dist = [[-1] * m for _ in range(n)]
dist[0][0] = 0
q = deque([(0, 0)])
while q:
    r, c = q.popleft()
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < n and 0 <= nc < m and grid[nr][nc] == "." and dist[nr][nc] == -1:
            dist[nr][nc] = dist[r][c] + 1
            q.append((nr, nc))
print(dist[n - 1][m - 1])`,
    input: "3 3\n..#\n#..\n#..\n",
    output: "4\n",
  },
  {
    title: "그래프 DFS (스택, 연결 요소 세기)",
    note: "재귀 대신 스택이라 깊이 제한 걱정이 없어요. O(N + M).",
    code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
graph = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = map(int, input().split())
    graph[u].append(v)
    graph[v].append(u)

seen = [False] * (n + 1)
components = 0
for start in range(1, n + 1):
    if seen[start]:
        continue
    components += 1
    seen[start] = True
    stack = [start]
    while stack:
        u = stack.pop()
        for v in graph[u]:
            if not seen[v]:
                seen[v] = True
                stack.append(v)
print(components)`,
    input: "5 2\n1 2\n3 4\n",
    output: "3\n",
  },
  {
    title: "다익스트라 (heapq)",
    note: "가중치가 음수가 아닐 때 1번에서 모든 정점까지 최단 거리. 못 가면 -1. O((N + M) log M).",
    code: `import sys, heapq
input = sys.stdin.readline

n, m = map(int, input().split())
graph = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v, w = map(int, input().split())
    graph[u].append((v, w))

INF = float("inf")
dist = [INF] * (n + 1)
dist[1] = 0
h = [(0, 1)]
while h:
    d, u = heapq.heappop(h)
    if d > dist[u]:
        continue
    for v, w in graph[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(h, (dist[v], v))
print(*[x if x < INF else -1 for x in dist[1:]])`,
    input: "4 4\n1 2 5\n1 3 1\n3 2 2\n2 4 1\n",
    output: "0 3 1 4\n",
  },
  {
    title: "답을 이분 탐색 (파라메트릭 서치)",
    note: "ok(x)가 어느 지점까지 True, 그 뒤로 False일 때 True인 가장 큰 x. O(log 범위 × ok 비용).",
    code: `def ok(x):
    return x * x <= 50

lo, hi = 0, 100
while lo < hi:
    mid = (lo + hi + 1) // 2
    if ok(mid):
        lo = mid
    else:
        hi = mid - 1
print(lo)`,
    output: "7\n",
  },
  {
    title: "DP 표 채우기 (바텀업)",
    note: "작은 문제부터 표를 채워요. dp[i] = dp[i−1] + dp[i−2] (계단 오르기). O(N).",
    code: `n = 5
dp = [0] * (n + 1)
dp[0] = 1
for i in range(1, n + 1):
    dp[i] = dp[i - 1] + (dp[i - 2] if i >= 2 else 0)
print(dp)`,
    output: "[1, 1, 2, 3, 5, 8]\n",
  },
  {
    title: "유니온 파인드 (서로소 집합)",
    note: "같은 그룹인지 빠르게 확인하고 합치기. 경로 압축으로 거의 O(1). 크루스칼·연결 여부 문제에 써요.",
    code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
parent = list(range(n + 1))

def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x

def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return False
    parent[rb] = ra
    return True

out = []
for _ in range(m):
    op, a, b = map(int, input().split())
    if op == 0:
        union(a, b)
    else:
        out.append("YES" if find(a) == find(b) else "NO")
print("\\n".join(out))`,
    input: "5 5\n0 1 2\n0 3 4\n1 1 2\n1 2 3\n0 2 3\n",
    output: "YES\nNO\n",
  },
];

export const getSyntaxLesson = (id: string) => SYNTAX_LESSONS.find((l) => l.id === id);

/** Lesson ids in order, with the cheatsheet last. */
export const LEVEL_ZERO_PAGES = [...SYNTAX_LESSONS.map((l) => l.id), CHEATSHEET_ID];
