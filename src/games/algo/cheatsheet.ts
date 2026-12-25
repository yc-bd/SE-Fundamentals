/**
 * (DSA for Python) Cheatsheet, shown above level 0 at /algo/cheatsheet.
 * One numbered list without level headings: PY_CHEAT_ORDER sets the order and
 * links each chapter to the stages and lessons that practise it. Each chapter: when
 * to use it, a plain explanation, an operation/cost table, "이럴 때 틀려요"
 * and runnable examples that always come with their input.
 *
 * Every example `output` is the exact stdout of `code` run with `input`
 * (checked natively by `npm run verify:algo`).
 */
import { CHEAT_GROUPS, CHEAT_TEMPLATES, type CheatRow } from "./syntax";
import { PY_ADV_LESSONS } from "./pythonAdv";
import { TOOL_LESSONS } from "./toolLessons";

export interface PyCheatExample {
  title: string;
  code: string;
  input?: string;
  output: string;
  /** Step-by-step trace of what happens with this input. */
  trace?: string[];
}

/** A phrase in a problem statement and the tool it points to. */
export interface PyCheatSignal {
  clue: string;
  tool: string;
  /** Chapter id. */
  to: string;
}

export interface PyCheatChapter {
  id: string;
  title: string;
  /** One line: when to reach for it. */
  when: string;
  explain: string[];
  rows: CheatRow[];
  breaks: string[];
  examples: PyCheatExample[];
  signals?: PyCheatSignal[];
}

const group = (title: string): CheatRow[] => CHEAT_GROUPS.find((g) => g.title === title)?.rows ?? [];
const template = (title: string): PyCheatExample => {
  const t = CHEAT_TEMPLATES.find((x) => x.title === title)!;
  return { title: t.title, code: t.code, input: t.input, output: t.output, trace: [t.note] };
};

/** A chapter built from one of the older Python lessons (same examples and pitfalls), with extra step-by-step explanations. */
function fromLesson(lessonId: string, id: string, when: string, rows: CheatRow[], explain?: string[]): PyCheatChapter {
  const l = [...PY_ADV_LESSONS, ...TOOL_LESSONS].find((x) => x.id === lessonId)!;
  return {
    id,
    title: l.title,
    when,
    explain: explain ?? [`${l.summary}.`],
    rows,
    breaks: l.pitfalls,
    examples: l.examples.map((e) => ({ title: e.title, code: e.code, input: e.input, output: e.output, trace: e.explain })),
  };
}

const ADV_CHAPTERS: PyCheatChapter[] = [
  fromLesson(
    "py-1",
    "comprehension",
    "for + append 패턴, 2차원 리스트 만들기, 조건으로 거르기 · 바꾸기",
    [
      { code: "[f(x) for x in a if cond(x)]", desc: "거르고(if) 바꾸기(f) — 결과가 짧아질 수 있어요", cost: "O(N)" },
      { code: "[x if x > 0 else 0 for x in a]", desc: "값만 바꾸기 — 길이 그대로, else 필수", cost: "O(N)" },
      { code: "[v for row in g for v in row]", desc: "2차원 펼치기 (for는 바깥 → 안쪽 순서)", cost: "O(NM)" },
      { code: "[[0] * m for _ in range(n)]", desc: "2차원 만들기 ([[0] * m] * n은 금지)", cost: "O(NM)" },
      { code: "{w: i for i, w in enumerate(keys)} / {x for x in a}", desc: "dict · set 컴프리헨션 (값 → 번호 표, 중복 제거)", cost: "O(N)" },
      { code: "sum(x * x for x in a) / any(x > k for x in a)", desc: "괄호 없는 제너레이터: 리스트를 안 만들고, any/all은 일찍 멈춤", cost: "O(N)" },
    ],
    [
      "리스트 컴프리헨션은 '빈 리스트 만들고 → for문 돌면서 → append 하는 3줄'을 대괄호 [ ] 한 줄로 줄여 쓴 문법이에요.",
      "읽는 순서는 오른쪽에서 왼쪽이 아니라 '가운데(for) → 조건(if) → 맨 앞(넣을 값)'이에요. 예를 들어 [x * 2 for x in a if x > 0]은 'a에서 x를 하나씩 꺼내 → 0보다 크면 → x * 2를 새 리스트에 넣어라'예요.",
      "헷갈리는 포인트! if가 뒤에 오면 '걸러내기'(안 맞는 건 버림)라서 else가 없어요. 반면 if ~ else가 for 앞에 오면 '모든 값을 둘 중 하나로 바꾸기'라서 리스트 길이가 안 바뀌고 else를 꼭 써야 해요.",
      "2차원 리스트를 만들 때 [[0] * m] * n이라고 쓰면 '똑같은 공책 1권을 n명이 같이 쓰는 것'과 같아요. 0번 행을 고치면 모든 행이 같이 바뀌어요. 반드시 [[0] * m for _ in range(n)]으로 '새 공책을 n권' 만드세요.",
    ]
  ),
  fromLesson(
    "py-2",
    "loops",
    "모든 쌍 비교, 격자 탐색, 찾으면 멈추기 — 그리고 반복 횟수 어림",
    [
      { code: "for i in range(n):\n    for j in range(i + 1, n):", desc: "서로 다른 두 위치의 쌍을 한 번씩 (N(N−1)/2번)", cost: "O(N²)" },
      { code: "def find(): ... return r, c", desc: "두 겹 반복을 한 번에 빠져나오기 (break는 한 겹만)" },
      { code: "for ...:\n    if hit: break\nelse:\n    ...", desc: "for-else: break 없이 끝까지 돌았을 때만 실행" },
      { code: "for d in range(2, int(n ** 0.5) + 1):", desc: "약수 · 소수 판정은 √n까지", cost: "O(√N)" },
      { code: "a = [x for x in a if keep(x)]", desc: "돌면서 remove 하지 말고 남길 것만 새로", cost: "O(N)" },
    ],
    [
      "이중 for문은 시계의 시침과 분침 같아요. 바깥(i)이 한 칸 움직일 때 안쪽(j)이 한 바퀴를 다 돌아요. 그래서 바깥이 N번, 안쪽이 N번이면 총 N × N번 실행돼요.",
      "반 친구들끼리 '서로 한 번씩 악수하기'를 셀 때, (철수, 영희)와 (영희, 철수)를 두 번 세거나 (철수, 철수)를 세면 안 되죠? 그럴 때 안쪽을 range(i + 1, n)으로 시작하면 딱 한 번씩만 짝지어져요.",
      "파이썬의 break는 자기가 들어 있는 '가장 안쪽 for문 하나'만 멈춰요. 이중 for문에서 한 번에 나오고 싶으면 함수(def)로 감싸고 return을 쓰는 게 가장 깔끔해요.",
      "코딩테스트에서 파이썬은 대략 1초에 1,000만~3,000만 번 정도 단순 계산해요. N이 10만인데 이중 for문(100억 번)을 돌리면 무조건 시간 초과예요!",
    ]
  ),
  fromLesson(
    "py-3",
    "functional",
    "정렬 기준이 여러 개일 때, 리스트 여러 개를 나란히 다룰 때",
    [
      { code: "a.sort(key=lambda x: (-x[1], x[0]))", desc: "여러 기준 정렬 (숫자는 −로 내림차순)", cost: "O(N log N)" },
      { code: "max(a, key=len) / min(range(n), key=lambda i: (s[i], i))", desc: "기준으로 최대 · 최소 (동점이면 먼저 나온 것)", cost: "O(N)" },
      { code: "for i, x in enumerate(a, start=1):", desc: "1부터 번호 붙이기" },
      { code: "zip(a, b) / zip(*g) / zip(a, a[1:])", desc: "짝짓기 / 열 단위 / 이웃한 두 원소 (짧은 쪽에 맞춰 잘림)", cost: "O(N)" },
      { code: "first, *rest = a / a, b = b, a + b", desc: "언패킹: 나누기, 동시에 바꾸기" },
      { code: "any(...) / all(...)", desc: "하나라도 / 전부 — 빈 목록이면 False / True", cost: "O(N)" },
    ],
    [
      "lambda는 '이름 없는 한 줄짜리 미니 함수'예요. lambda x: x[1]은 'x를 받으면 x[1]을 돌려줘라'라는 뜻이에요. 정렬 기준(key=)처럼 딱 한 번 쓰고 버릴 때 편해요.",
      "enumerate(a)는 리스트의 물건마다 '번호표'를 붙여 줘요. range(len(a))로 번호를 만들고 a[i]를 다시 꺼내는 것보다 훨씬 짧고 실수가 적어요.",
      "zip(a, b)는 옷의 지퍼처럼 두 리스트를 나란히 맞물려 한 쌍씩 꺼내 줘요. 길이가 다르면 짧은 쪽이 끝나는 순간 멈춰요.",
      "a, b = b, a처럼 쉼표로 한 줄에 쓰면 파이썬이 오른쪽을 먼저 다 계산한 뒤 왼쪽에 동시에 넣어요. 그래서 임시 변수(temp)가 필요 없어요.",
    ]
  ),
  fromLesson(
    "py-4",
    "reference",
    "백트래킹 결과 저장, 격자 복사, 함수에 리스트 넘기기",
    [
      { code: "b = a", desc: "복사 아님: 같은 리스트에 이름 하나 더", cost: "O(1)" },
      { code: "a[:] / list(a) / a.copy()", desc: "얕은 복사 (안쪽 리스트는 공유)", cost: "O(N)" },
      { code: "[row[:] for row in g]", desc: "격자 복사 (행마다 새로)", cost: "O(NM)" },
      { code: "copy.deepcopy(x)", desc: "깊은 복사 (느려요, 격자엔 행 복사가 나아요)" },
      { code: "res.append(path[:])", desc: "백트래킹에서 '그 순간'을 저장" },
      { code: "def f(x, bag=None):\n    if bag is None: bag = []", desc: "가변 기본값([]) 함정 피하기" },
      { code: "''.join(parts)", desc: "문자열은 불변: 모아서 한 번에 붙이기", cost: "O(N)" },
    ],
    [
      "파이썬에서 변수는 값을 담는 '상자'가 아니라 물건에 붙이는 '이름표'예요. b = a는 리스트를 새로 복사하는 게 아니라, 똑같은 리스트 하나에 'a'라는 이름표와 'b'라는 이름표를 같이 붙인 거예요.",
      "그래서 b.append(99)를 하면 a를 출력해도 99가 들어 있어요! 진짜 복사본이 필요하면 a[:]처럼 새로 떠야 해요.",
      "2차원 리스트(격자)는 '행 리스트들을 담은 바깥 리스트'예요. g[:]로 바깥만 복사하면 안쪽 행들은 여전히 같은 걸 가리켜요. [row[:] for row in g]처럼 각 행을 하나씩 복사해야 안전해요.",
      "문자열은 한 번 만들면 못 고쳐요(불변). 반복문 안에서 s += ch를 계속 하면 매번 새 문자열을 처음부터 다시 복사해서 느려요. 리스트에 append 했다가 마지막에 ''.join(parts)로 한 번에 붙이세요.",
    ]
  ),
];

const TOOL_CHAPTERS: PyCheatChapter[] = [
  fromLesson(
    "0-9",
    "string",
    "로그 · 시각 · 명령어처럼 문자열을 잘라 처리하는 구현 문제",
    [
      { code: "s.split() / s.split(\":\") / \",\".join(parts)", desc: "공백으로 자르기 / 기준 글자로 자르기 / 붙이기", cost: "O(N)" },
      { code: "s.strip() / s.replace(a, b)", desc: "양 끝 공백 지우기 / 바꾸기 (새 문자열을 돌려줘요)", cost: "O(N)" },
      { code: "s.find(t) / s.count(t)", desc: "처음 위치(없으면 -1) / 겹치지 않는 횟수" },
      { code: "s.startswith(t, i)", desc: "i번부터 t로 시작하는지", cost: "O(len(t))" },
      { code: "ch.isdigit() / ch.isalpha()", desc: "숫자인지 / 글자인지", cost: "O(1)" },
      { code: "chr((ord(ch) - ord('a') + k) % 26 + ord('a'))", desc: "소문자를 k칸 밀기 (z 다음은 a)", cost: "O(1)" },
      { code: "f\"{x:02d}\" / f\"{x:.2f}\"", desc: "두 자리 0 채우기 / 소수 둘째 자리" },
      { code: "re.findall(r\"\\d+\", s) / re.sub(p, t, s)", desc: "숫자 덩어리 모두 뽑기 / 규칙에 맞는 부분 바꾸기" },
    ],
    [
      "문자열은 수정이 안 되는(불변) 글자 줄이에요. s.replace('a', 'b')를 그냥 부르기만 하면 원래 s는 안 바뀌어요! 반드시 s = s.replace('a', 'b')처럼 결과를 다시 받아야 해요.",
      "split()은 가위, join()은 풀이라고 생각하세요. '12:30'.split(':')은 ['12', '30']으로 자르고, ':'.join(['12', '30'])은 다시 '12:30'으로 붙여요.",
      "알파벳에는 컴퓨터가 정한 번호가 있어요. ord('a')는 97, ord('b')는 98이에요. 그래서 ord(ch) - ord('a')를 하면 a=0, b=1, ..., z=25가 되고, 26으로 나눈 나머지를 쓰면 z 다음이 다시 a로 돌아가요!",
    ]
  ),
  fromLesson(
    "0-10",
    "choose",
    "어떤 모듈을 쓸지 망설일 때. '무엇을 반복하는가'로 고르기",
    [
      { code: "x in seen", desc: "'있나?'를 반복 → set", cost: "O(1)" },
      { code: "Counter(a) / defaultdict(list)", desc: "'몇 번?' / '키별로 모으기'", cost: "O(N)" },
      { code: "deque.append / popleft", desc: "'먼저 온 것부터'", cost: "O(1)" },
      { code: "heapq.heappush / heappop", desc: "'가장 작은 것부터', 중간에 계속 추가됨", cost: "O(log N)" },
      { code: "bisect_right(a, R) - bisect_left(a, L)", desc: "정렬된 목록에서 L 이상 R 이하의 개수", cost: "O(log N)" },
      { code: "bisect.insort(a, x)", desc: "정렬을 유지하며 넣기 (뒤를 밀어서 느려요)", cost: "O(N)" },
      { code: "itertools / functools.cache", desc: "'모든 경우' / '같은 인자로 또 계산'" },
    ],
    [
      "무슨 도구를 쓸지 모르겠다면 '반복문 안에서 내가 컴퓨터한테 제일 많이 시키는 질문이 뭔지' 하나만 찾아보세요.",
      "'이 값이 이미 있나?' → set, '몇 번 나왔나?' → Counter, '제일 먼저 들어온 걸 꺼내라' → deque, '지금 들어 있는 것 중 제일 작은 걸 꺼내라' → heapq.",
      "처음부터 전부 외우려 하지 말고, 내 코드가 느려진 지점(반복문 안)을 이 표와 1:1로 바꿔 끼우면 돼요.",
    ]
  ),
];

const PY_CHAPTERS_BASE: PyCheatChapter[] = [
  {
    id: "io",
    title: "입출력과 sys 모듈",
    when: "모든 문제. 줄이 많으면(1만 줄 이상) 반드시 빠른 입력",
    explain: [
      "코딩테스트 프로그램은 키보드 대신 '표준 입력'으로 값을 받아요. 채점기가 입력 글 전체를 프로그램에 흘려 넣어 주고, 내 코드는 그것을 앞에서부터 읽어요.",
      "sys는 파이썬에 기본으로 들어 있는 모듈이에요. import sys 한 줄이면 써요. sys.stdin이 바로 그 '입력 통로'이고, 파일처럼 읽을 수 있어요.",
      "sys.stdin.readline()은 한 줄을 읽어요(끝의 '\\n' 포함). sys.stdin.read()는 남은 입력 전체를 한 번에 읽어요. input()보다 훨씬 빨라요.",
      "input = sys.stdin.readline은 'input이라는 이름을 빠른 함수로 바꿔 끼운다'는 뜻이에요. 그래서 아래 코드는 input()을 그대로 써도 빨라져요.",
      "출력도 print를 수십만 번 부르면 느려요. 답을 리스트에 모았다가 '\\n'.join으로 한 번에 출력해요.",
    ],
    rows: [
      { code: "import sys\ninput = sys.stdin.readline", desc: "빠른 입력으로 바꿔 끼우기 (맨 위에 한 번)" },
      { code: "n = int(input())", desc: "한 줄에 정수 하나 ('5\\n' → 5, 줄바꿈은 int가 무시)" },
      { code: "a, b = map(int, input().split())", desc: "한 줄에 정수 여러 개를 변수로" },
      { code: "nums = list(map(int, input().split()))", desc: "한 줄의 정수들을 리스트로" },
      { code: "s = input().rstrip()", desc: "문자열 한 줄. rstrip()으로 '\\n'을 꼭 떼요" },
      { code: "rows = [input().rstrip() for _ in range(n)]", desc: "N줄 읽기" },
      { code: "data = sys.stdin.read().split()", desc: "입력 전체를 공백 단위 토큰 리스트로 (가장 빠름)" },
      { code: "print(*nums)", desc: "리스트를 공백으로 띄워 출력 (1 2 3)" },
      { code: 'print("\\n".join(map(str, ans)))', desc: "답 여러 줄을 한 번에 출력" },
      { code: "sys.setrecursionlimit(10**6)", desc: "재귀 깊이 한도 올리기 (기본 1000)" },
    ],
    breaks: [
      "readline으로 읽은 문자열에 rstrip()을 안 하면 'abc\\n'이 돼서 비교 · 길이가 틀려요.",
      "프로그래머스처럼 solution(...)을 채우는 문제는 print가 아니라 return한 값을 채점해요. 백준은 print한 글자를 채점해요.",
      "input().split()의 결과는 문자열이에요. '9' > '10'이라 최댓값과 정렬이 틀려요. 받자마자 int로 바꿔요.",
      "input('숫자: ')처럼 안내 문구를 넣으면 출력에 섞여서 오답이에요.",
      "줄이 10만 개인데 input()을 그대로 쓰면 시간 초과가 날 수 있어요.",
    ],
    examples: [
      {
        title: "readline이 실제로 돌려주는 것",
        code: `import sys
line = sys.stdin.readline()
print(repr(line))
print(repr(line.rstrip()))
print(int(line) + 1)`,
        input: "41\n",
        output: "'41\\n'\n'41'\n42\n",
        trace: ["readline()은 '41\\n' 한 줄을 그대로 줘요 (repr로 보면 \\n이 보여요).", "rstrip()은 끝의 공백 · 줄바꿈을 떼요.", "int()는 줄바꿈을 알아서 무시해서 41 + 1 = 42."],
      },
      {
        title: "N과 N줄 읽기 (가장 흔한 모양)",
        code: `import sys
input = sys.stdin.readline

n = int(input())
total = 0
for _ in range(n):
    a, b = map(int, input().split())
    total += a * b
print(total)`,
        input: "3\n1 2\n3 4\n5 6\n",
        output: "44\n",
        trace: ["첫 줄 3 → n = 3", "1 2 → 2, 3 4 → 12, 5 6 → 30을 차례로 더해요", "2 + 12 + 30 = 44"],
      },
      {
        title: "read().split()으로 전부 읽기",
        code: `import sys
data = sys.stdin.read().split()
n = int(data[0])
nums = list(map(int, data[1:1 + n]))
print(data)
print(max(nums), min(nums))`,
        input: "4\n7 2\n9\n1\n",
        output: "['4', '7', '2', '9', '1']\n9 1\n",
        trace: ["줄이 어떻게 나뉘어 있든 공백 · 줄바꿈 기준으로 잘려 토큰 리스트가 돼요.", "첫 토큰이 개수, 그다음 n개가 수예요."],
      },
    ],
  },
  {
    // The tables come from bigO.ts (BigOTables.tsx).
    id: "complexity",
    title: "시간 복잡도",
    when: "문제의 N을 보고 쓸 수 있는 방법을 고를 때",
    explain: ["입력 N이 커질 때 일이 얼마나 늘어나는지를 나타내요. 아래 세 표만 알면 충분해요."],
    rows: [],
    breaks: [],
    examples: [],
  },
  {
    id: "list",
    title: "리스트 · 슬라이싱 · 나눗셈",
    when: "번호로 접근하고 자를 때. 에러 없이 틀리는 곳이 많아요",
    explain: [
      "리스트는 칸이 번호순으로 붙어 있는 상자예요. a[i]로 i번 칸을 바로 열 수 있어요(O(1)).",
      "끝에 넣고 빼기(append, pop())는 빠르지만, 앞에 넣고 빼기(insert(0), pop(0))는 뒤의 칸을 전부 한 칸씩 옮겨서 느려요(O(N)). 앞에서 빼야 하면 deque를 써요.",
      "a[i]는 범위를 넘으면 에러가 나지만, a[i:j]는 있는 데까지만 잘라 줘요. 끝 번호 j는 포함하지 않아요. range(시작, 끝)도 같아요.",
      "//는 더 작은 쪽으로 내려가고(-3.5 → -4), int()는 소수점 아래를 버려요(-3). 음수가 나오면 둘의 답이 달라요.",
    ],
    rows: [
      { code: "a[i] / a[-1]", desc: "i번째 / 마지막", cost: "O(1)" },
      { code: "a.append(x) / a.pop()", desc: "끝에 넣기 / 끝에서 빼기", cost: "O(1)" },
      { code: "a[::-1] / a[l:r]", desc: "뒤집은 복사 / 구간 복사", cost: "O(N)" },
      { code: "[x * 2 for x in a if x > 0]", desc: "조건 거르고 바꾸기 (리스트 컴프리헨션)", cost: "O(N)" },
      { code: "for i, x in enumerate(a):", desc: "인덱스와 값을 같이" },
      { code: "for x, y in zip(a, b):", desc: "두 리스트를 나란히" },
      { code: '"".join(chars) / s.split()', desc: "글자 리스트 → 문자열 / 공백 기준 자르기", cost: "O(N)" },
      ...group("리스트 · 문자열 비용"),
      { code: "range(n - 1, -1, -1)", desc: "n-1부터 0까지 거꾸로 (끝은 -1이라야 0이 나와요)", cost: "O(N)" },
    ],
    breaks: [
      "이웃한 쌍은 N - 1개예요. a[i + 1]을 읽으면 range(len(a) - 1)까지만 돌아요.",
      "len(a) / 2는 2.0 같은 실수라 번호로 못 써요. len(a) // 2.",
      "for x in a 안에서 a.remove(x)를 하면 한 칸씩 건너뛰어요. 남길 것만 새 리스트로 만들어요.",
      "sort · append · reverse는 None을 돌려줘요. b = a.sort()의 b는 None이에요.",
    ],
    examples: [
      {
        title: "범위를 넘을 때: 번호와 슬라이스",
        code: `a = [10, 20, 30, 40]
print(a[1:3], a[2:99], a[-2:], a[::-1])
try:
    print(a[4])
except IndexError:
    print("a[4]는 없어요")`,
        output: "[20, 30] [30, 40] [30, 40] [40, 30, 20, 10]\na[4]는 없어요\n",
        trace: ["a[2:99]는 끝이 넘어도 있는 데까지만 줘요.", "a[4]는 다섯 번째 칸이라 IndexError예요."],
      },
      {
        title: "음수 나눗셈과 거꾸로 세기",
        code: `print(-7 // 2, int(-7 / 2), -7 % 3)
print(*range(3, -1, -1))`,
        output: "-4 -3 2\n3 2 1 0\n",
        trace: ["-3.5를 //는 -4로 내리고, int()는 -3으로 잘라요.", "range의 끝은 포함하지 않아서 0까지 보려면 -1이에요."],
      },
    ],
  },
  {
    id: "grid",
    title: "격자: 이동 · 범위 검사 · 회전",
    when: "지도, 게임판, 사진처럼 행과 열이 나올 때",
    explain: [
      "g[r][c]는 r행 c열이에요. r은 아래로, c는 오른쪽으로 커져요. 이동은 (행 변화, 열 변화) 목록으로 적어요.",
      "새 칸을 읽기 전에 격자 안인지 먼저 확인해요. 행은 n까지, 열은 m까지예요.",
      "방향을 북 · 동 · 남 · 서처럼 시계 순서로 적어 두면 오른쪽 회전은 (d + 1) % 4, 뒤돌기는 (d + 2) % 4예요.",
    ],
    rows: [...group("격자"), { code: "d = (d + 1) % 4 / d = (d + 3) % 4", desc: "오른쪽 / 왼쪽으로 돌기 (방향이 시계 순서일 때)", cost: "O(1)" }],
    breaks: [
      "g[-1]은 에러가 아니라 마지막 행이에요. 범위 검사를 빼먹으면 조용히 틀려요.",
      "행과 열의 한계를 둘 다 n으로 쓰면 정사각형 예제만 통과해요. n과 m이 다른 입력으로 돌려 봐요.",
      "[[0] * m] * n은 같은 행을 n번 가리켜요. 한 칸을 바꾸면 모든 행이 바뀌어요.",
    ],
    examples: [
      {
        title: "로봇: 돌고 앞으로 가기",
        code: `n, m = 3, 4
dirs = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # 북 동 남 서
r, c, d = 0, 0, 1
for cmd in "GGRGLG":
    if cmd == "R":
        d = (d + 1) % 4
    elif cmd == "L":
        d = (d + 3) % 4
    else:
        nr, nc = r + dirs[d][0], c + dirs[d][1]
        if 0 <= nr < n and 0 <= nc < m:
            r, c = nr, nc
print(r, c)`,
        output: "1 3\n",
        trace: ["동쪽으로 두 칸 → (0, 2)", "오른쪽으로 돌아 남쪽 한 칸 → (1, 2)", "왼쪽으로 돌아 다시 동쪽 한 칸 → (1, 3)"],
      },
      {
        title: "시계 방향으로 90도 돌리기",
        code: `g = [[1, 2, 3],
     [4, 5, 6]]
turned = [list(row) for row in zip(*g[::-1])]
for row in turned:
    print(*row)`,
        output: "4 1\n5 2\n6 3\n",
        trace: ["g[::-1]로 위아래를 뒤집고, zip(*)으로 행과 열을 바꿔요.", "2행 3열이 3행 2열이 돼요."],
      },
      {
        title: "격자에서 네 방향 이웃 세기",
        code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
g = [input().rstrip() for _ in range(n)]
r, c = map(int, input().split())
cnt = 0
for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
    nr, nc = r + dr, c + dc
    if 0 <= nr < n and 0 <= nc < m and g[nr][nc] == "#":
        cnt += 1
print(cnt)`,
        input: "3 3\n.#.\n##.\n.#.\n1 1\n",
        output: "3\n",
        trace: ["(1, 1)의 위(0, 1)='#', 아래(2, 1)='#', 오른쪽(1, 2)='.', 왼쪽(1, 0)='#'", "'#'인 이웃은 3개"],
      },
    ],
  },
  {
    id: "sort",
    title: "정렬과 key",
    when: "순서대로 처리하면 쉬워질 때, 여러 기준으로 줄 세울 때",
    explain: [
      "a.sort()는 리스트 자체를 정렬하고, sorted(a)는 정렬된 새 리스트를 돌려줘요. 둘 다 O(N log N).",
      "key는 '무엇을 기준으로 비교할지' 알려 주는 함수예요. key=lambda x: x[1]이면 두 번째 값으로 비교해요.",
      "기준이 여러 개면 튜플로 돌려줘요. 숫자 기준을 내림차순으로 바꾸려면 앞에 -를 붙여요.",
    ],
    rows: [
      { code: "a.sort() / a.sort(reverse=True)", desc: "오름차순 / 내림차순 (제자리)", cost: "O(N log N)" },
      { code: "sorted(a)", desc: "새 리스트로 정렬", cost: "O(N log N)" },
      { code: "sorted(words, key=len)", desc: "길이순" },
      ...group("정렬"),
    ],
    breaks: [
      "문자열 숫자를 정렬하면 사전순이라 '10' < '9'예요. int로 바꿔 정렬해요.",
      "a = a.sort()라고 쓰면 a가 None이 돼요. sort()는 아무것도 돌려주지 않아요.",
    ],
    examples: [
      {
        title: "점수 내림차순, 같으면 이름 오름차순",
        code: `import sys
input = sys.stdin.readline

n = int(input())
people = []
for _ in range(n):
    name, score = input().split()
    people.append((name, int(score)))
people.sort(key=lambda p: (-p[1], p[0]))
for name, score in people:
    print(name, score)`,
        input: "4\nkim 90\nlee 85\npark 90\nchoi 85\n",
        output: "kim 90\npark 90\nchoi 85\nlee 85\n",
        trace: ["key가 (-점수, 이름)이라 점수가 큰 게 먼저, 점수가 같으면 이름 사전순"],
      },
      {
        title: "이어 붙여 가장 큰 수 (둘을 직접 비교)",
        code: `from functools import cmp_to_key

def cmp(a, b):
    return -1 if a + b > b + a else 1

nums = input().split()
nums.sort(key=cmp_to_key(cmp))
print("".join(nums))`,
        input: "3 30 34 5 9\n",
        output: "9534330\n",
        trace: ["하나만 봐서는 순서를 못 정해요. '3' + '30'과 '30' + '3'을 비교해 330이 되는 쪽을 고르죠.", "-1을 돌려주면 a가 앞이에요."],
      },
    ],
  },
  {
    id: "hash",
    title: "해시: dict · set · Counter · defaultdict",
    when: "'있나?', '몇 번?', '짝이 있나?'를 빠르게 물을 때",
    explain: [
      "해시는 '이름표 → 값' 사물함이에요. 이름표만 알면 몇 번째 칸인지 계산해서 바로 열어요. 그래서 찾기 · 넣기 · 지우기가 평균 O(1)이에요.",
      "set은 값만 있는 사물함(중복 없음), dict는 키 → 값 사물함이에요.",
      "Counter는 개수 세기 전용 dict, defaultdict는 없는 키를 읽으면 기본값(0, 빈 리스트 …)을 자동으로 만들어 주는 dict예요.",
    ],
    rows: [
      { code: "s = set(a); x in s", desc: "있는지 확인", cost: "O(1)" },
      { code: "d.get(k, 0)", desc: "없으면 0 (에러 대신)", cost: "O(1)" },
      { code: "d[k] = d.get(k, 0) + 1", desc: "개수 세기 (Counter 없이)", cost: "O(1)" },
      { code: "for k, v in d.items():", desc: "키와 값 같이 돌기" },
      { code: "from collections import Counter, defaultdict", desc: "가져오기" },
      ...group("해시 (딕셔너리 · 집합)"),
    ],
    breaks: [
      "리스트는 dict 키나 set 원소가 될 수 없어요. 튜플로 바꿔요.",
      "d[k]로 없는 키를 읽으면 KeyError. get 또는 defaultdict를 써요.",
    ],
    examples: [
      {
        title: "두 수의 합 (짝 찾기)",
        code: `import sys
input = sys.stdin.readline

n, target = map(int, input().split())
nums = list(map(int, input().split()))
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        print(seen[target - x], i)
        break
    seen[x] = i`,
        input: "5 9\n2 7 11 15 1\n",
        output: "0 1\n",
        trace: ["i=0: x=2, 7이 seen에 없음 → seen={2:0}", "i=1: x=7, 9-7=2가 seen에 있음 → 0 1 출력"],
      },
      {
        title: "Counter로 가장 많이 나온 단어",
        code: `from collections import Counter
import sys

words = sys.stdin.read().split()
cnt = Counter(words)
print(cnt.most_common(2))
print(cnt["b"], cnt["zzz"])`,
        input: "a b a c b a\n",
        output: "[('a', 3), ('b', 2)]\n2 0\n",
      },
    ],
  },
  {
    id: "stack-queue",
    title: "스택 · 큐 · 덱",
    when: "괄호 짝, 되돌리기(스택) · 먼저 온 순서대로 처리, BFS(큐)",
    explain: [
      "스택은 접시 쌓기예요. 마지막에 넣은 게 먼저 나와요(LIFO). 파이썬은 리스트의 append / pop()이 스택이에요.",
      "큐는 줄 서기예요. 먼저 온 게 먼저 나가요(FIFO). 리스트 pop(0)은 느리니 collections.deque의 popleft()를 써요.",
      "덱(deque)은 양쪽 끝 모두 O(1)로 넣고 뺄 수 있어요.",
    ],
    rows: [
      { code: "st = []; st.append(x); st.pop(); st[-1]", desc: "스택 넣기 / 빼기 / 맨 위 보기", cost: "O(1)" },
      { code: "from collections import deque", desc: "가져오기" },
      { code: "q = deque(); q.append(x); q.popleft()", desc: "큐 넣기 / 빼기", cost: "O(1)" },
      { code: "q.appendleft(x) / q.pop()", desc: "앞에 넣기 / 뒤에서 빼기", cost: "O(1)" },
      { code: "while q:", desc: "빌 때까지 처리" },
      ...group("큐 · 덱 · 힙").filter((r) => !/heap|nlargest|낡은/.test(r.code + r.desc)),
    ],
    breaks: ["빈 스택에서 pop()하면 IndexError. if st: 로 먼저 확인해요.", "q[i]로 덱 가운데 접근은 O(N)이에요."],
    examples: [
      {
        title: "괄호 짝 맞추기 (스택)",
        code: `import sys
input = sys.stdin.readline

pair = {")": "(", "]": "["}
for _ in range(int(input())):
    s = input().rstrip()
    st = []
    ok = True
    for ch in s:
        if ch in "([":
            st.append(ch)
        elif not st or st.pop() != pair[ch]:
            ok = False
            break
    print("YES" if ok and not st else "NO")`,
        input: "3\n([])\n(]\n((\n",
        output: "YES\nNO\nNO\n",
        trace: ["여는 괄호는 쌓고, 닫는 괄호가 오면 맨 위와 짝인지 확인", "끝났을 때 스택이 비어 있어야 YES"],
      },
      {
        title: "카드 버리기 (큐)",
        code: `from collections import deque
n = int(input())
q = deque(range(1, n + 1))
while len(q) > 1:
    q.popleft()
    q.append(q.popleft())
print(q[0])`,
        input: "6\n",
        output: "4\n",
        trace: ["맨 위 카드를 버리고, 그다음 카드를 맨 아래로 보내는 걸 한 장 남을 때까지"],
      },
    ],
  },
  {
    id: "heap",
    title: "힙 (heapq)",
    when: "'지금 가장 작은(큰) 것'을 계속 꺼낼 때: 우선순위 큐, 다익스트라, 상위 K개",
    explain: [
      "힙은 가장 작은 값을 항상 맨 앞(h[0])에 두는 리스트예요. 넣기 · 꺼내기가 O(log N)이에요.",
      "파이썬 heapq는 최소 힙만 있어요. 최대 힙은 값에 -를 붙여 넣고, 꺼낼 때 다시 -를 붙여요.",
      "튜플을 넣으면 첫 값으로 비교하고, 같으면 다음 값으로 비교해요. (거리, 정점)처럼 써요.",
    ],
    rows: [
      { code: "import heapq\nheapq.heappush(h, x)", desc: "넣기", cost: "O(log N)" },
      { code: "heapq.heappop(h)", desc: "가장 작은 값 꺼내기", cost: "O(log N)" },
      { code: "h[0]", desc: "가장 작은 값 보기 (안 꺼냄)", cost: "O(1)" },
      ...group("큐 · 덱 · 힙").filter((r) => /heap|nlargest|낡은/.test(r.code + r.desc)),
    ],
    breaks: ["h[0] 말고 h[1], h[2]는 두 번째, 세 번째로 작은 값이 아닐 수 있어요.", "sorted(h)를 매번 하면 O(N log N)이라 힙을 쓰는 의미가 없어요."],
    examples: [
      {
        title: "최소 힙 · 최대 힙",
        code: `import heapq
import sys

nums = list(map(int, sys.stdin.readline().split()))
mn, mx = [], []
for x in nums:
    heapq.heappush(mn, x)
    heapq.heappush(mx, -x)
print([heapq.heappop(mn) for _ in range(3)])
print([-heapq.heappop(mx) for _ in range(3)])`,
        input: "5 1 8 3 9 2\n",
        output: "[1, 2, 3]\n[9, 8, 5]\n",
      },
    ],
  },
  {
    id: "graph",
    title: "그래프와 트리 표현",
    when: "정점과 간선(도시와 도로, 친구 관계, 부모-자식)이 나오면",
    explain: [
      "그래프는 점(정점)과 선(간선)이에요. 코테에서는 보통 '인접 리스트'로 저장해요: graph[v] = v와 이어진 정점 목록.",
      "트리는 사이클 없이 모두 이어진 그래프예요. 정점이 N개면 간선은 N − 1개예요. 루트에서 BFS/DFS로 부모 · 깊이를 구해요.",
      "간선에 비용이 있으면 graph[a].append((b, w))처럼 튜플로 저장해요.",
    ],
    rows: [
      { code: "graph = [[] for _ in range(n + 1)]", desc: "인접 리스트 (정점 1번부터)", cost: "O(N + M)" },
      { code: "graph[a].append(b); graph[b].append(a)", desc: "무방향 간선 (방향이면 한쪽만)" },
      { code: "graph[a].append((b, w))", desc: "가중치 간선" },
      { code: "adj = [[0] * (n + 1) for _ in range(n + 1)]", desc: "인접 행렬 (N ≤ 500 정도일 때)", cost: "O(N²)" },
      { code: "indeg[b] += 1", desc: "진입 차수 (위상 정렬용)" },
    ],
    breaks: ["[[]] * (n + 1)은 모든 정점이 같은 리스트를 가리켜요.", "정점이 1번부터면 n + 1칸을 만들어야 n번 칸이 있어요."],
    examples: [
      {
        title: "간선 목록 → 인접 리스트",
        code: `import sys
input = sys.stdin.readline

n, m = map(int, input().split())
graph = [[] for _ in range(n + 1)]
for _ in range(m):
    a, b = map(int, input().split())
    graph[a].append(b)
    graph[b].append(a)
for v in range(1, n + 1):
    print(v, sorted(graph[v]))`,
        input: "4 4\n1 2\n2 3\n1 3\n3 4\n",
        output: "1 [2, 3]\n2 [1, 3]\n3 [1, 2, 4]\n4 [3]\n",
      },
    ],
  },
  {
    id: "search",
    title: "이분 탐색 · bisect",
    when: "정렬된 곳에서 찾기, 또는 '조건을 만족하는 최대/최소 값'을 구할 때",
    explain: [
      "이분 탐색은 업다운 게임이에요. 가운데를 보고 답이 왼쪽인지 오른쪽인지 정해 절반을 버려요. 그래서 O(log N).",
      "bisect_left(a, x)는 '정렬된 a에서 x를 넣을 가장 왼쪽 위치'예요. x 이상인 첫 칸의 번호이기도 해요.",
      "답을 이분 탐색(파라메트릭 서치): 답 후보 mid가 조건을 만족하는지 확인하는 함수를 만들고, 만족하는 경계를 찾아요.",
    ],
    rows: [
      { code: "from bisect import bisect_left, bisect_right", desc: "가져오기" },
      { code: "bisect_left(a, x)", desc: "x 이상이 처음 나오는 위치", cost: "O(log N)" },
      { code: "bisect_right(a, x)", desc: "x 초과가 처음 나오는 위치", cost: "O(log N)" },
      { code: "bisect_right(a, x) - bisect_left(a, x)", desc: "x의 개수", cost: "O(log N)" },
      { code: "lo, hi = 0, 10**9\nwhile lo < hi:\n    mid = (lo + hi + 1) // 2\n    if ok(mid): lo = mid\n    else: hi = mid - 1", desc: "ok를 만족하는 최대값" },
    ],
    breaks: ["정렬되지 않은 리스트에 bisect를 쓰면 엉뚱한 값이 나와요.", "lo = mid일 때 mid를 (lo + hi) // 2로 하면 무한 반복할 수 있어요. + 1 해서 올림."],
    examples: [
      {
        title: "정렬된 수에서 x가 몇 개?",
        code: `from bisect import bisect_left, bisect_right
import sys
input = sys.stdin.readline

a = sorted(map(int, input().split()))
for x in map(int, input().split()):
    print(x, bisect_left(a, x), bisect_right(a, x) - bisect_left(a, x))`,
        input: "1 3 3 3 5 8\n3 4 8\n",
        output: "3 1 3\n4 4 0\n8 5 1\n",
        trace: ["a = [1, 3, 3, 3, 5, 8]", "3: 처음 위치 1, 개수 3 / 4: 들어갈 위치 4, 개수 0 / 8: 위치 5, 개수 1"],
      },
      template("답을 이분 탐색 (파라메트릭 서치)"),
    ],
  },
  {
    id: "window",
    title: "누적 합 · 투 포인터 · 슬라이딩 윈도",
    when: "연속 구간의 합 · 개수를 여러 번 묻거나, 구간을 늘였다 줄였다 할 때",
    explain: [
      "누적 합 p[i] = a[0] + … + a[i − 1]을 미리 만들면, 구간 [l, r)의 합은 p[r] − p[l] 한 번의 뺄셈이에요.",
      "투 포인터는 왼쪽 끝 l과 오른쪽 끝 r을 둘 다 앞으로만 움직이며 구간을 조절해요. 각자 최대 N번 움직여서 O(N).",
      "슬라이딩 윈도는 길이가 고정된 창을 한 칸씩 밀며 '들어오는 값 더하고 나가는 값 빼기'예요.",
    ],
    rows: [
      { code: "p = [0]\nfor x in a: p.append(p[-1] + x)", desc: "누적 합 만들기", cost: "O(N)" },
      { code: "p[r] - p[l]", desc: "a[l] ~ a[r-1] 합", cost: "O(1)" },
      { code: "from itertools import accumulate\np = [0, *accumulate(a)]", desc: "누적 합 한 줄" },
      { code: "s += a[i] - a[i - k]", desc: "길이 k 창 밀기", cost: "O(1)" },
    ],
    breaks: ["누적 합 인덱스가 한 칸 밀려 있어요(p[0] = 0). 구간 끝을 포함하는지 확인해요.", "투 포인터는 값이 음수면 '늘리면 합이 커진다'가 깨져서 못 써요."],
    examples: [
      {
        title: "누적 합으로 구간 합 여러 번",
        code: `import sys
input = sys.stdin.readline

n, q = map(int, input().split())
a = list(map(int, input().split()))
p = [0]
for x in a:
    p.append(p[-1] + x)
for _ in range(q):
    l, r = map(int, input().split())
    print(p[r] - p[l - 1])`,
        input: "5 3\n5 4 3 2 1\n1 3\n2 4\n5 5\n",
        output: "12\n9\n1\n",
        trace: ["p = [0, 5, 9, 12, 14, 15]", "1~3번 합 = p[3] − p[0] = 12, 2~4번 = p[4] − p[1] = 9, 5~5번 = 1"],
      },
      {
        title: "합이 S 이상인 가장 짧은 구간 (투 포인터)",
        code: `import sys
input = sys.stdin.readline

n, s = map(int, input().split())
a = list(map(int, input().split()))
best = n + 1
total = 0
l = 0
for r in range(n):
    total += a[r]
    while total >= s:
        best = min(best, r - l + 1)
        total -= a[l]
        l += 1
print(best if best <= n else 0)`,
        input: "8 15\n5 1 3 5 10 7 4 9\n",
        output: "2\n",
        trace: ["r로 늘리다가 합이 15 이상이면 l을 당겨 줄이며 최소 길이 기록", "[10, 7]이 길이 2로 가장 짧아요"],
      },
    ],
  },
  {
    id: "recursion",
    title: "재귀 · 백트래킹 · 완전 탐색",
    when: "N이 작고(≤ 10~20) 모든 경우를 다 봐야 할 때",
    explain: [
      "재귀는 함수가 자기 자신을 부르는 거예요. '언제 멈추나(기저 조건)'와 '한 단계 줄여서 부르기'만 정하면 돼요.",
      "백트래킹은 하나 고르고(append) → 더 깊이 들어가고 → 돌아와서 되돌리기(pop)를 반복해요. 안 되는 길은 일찍 끊어요(가지치기).",
      "itertools의 permutations(순열) · combinations(조합) · product(중복 순열)를 쓰면 직접 재귀를 짜지 않아도 돼요.",
    ],
    rows: [
      { code: "from itertools import permutations, combinations, product", desc: "가져오기" },
      ...group("재귀 · itertools"),
    ],
    breaks: ["결과에 path를 그대로 넣으면 나중에 pop 되면서 바뀌어요. path[:]로 복사해서 넣어요.", "재귀가 1000단계를 넘으면 RecursionError. setrecursionlimit 또는 반복문으로."],
    examples: [
      {
        title: "itertools로 순열 · 조합 세기",
        code: `from itertools import combinations, permutations
import sys

a = sys.stdin.readline().split()
print(list(combinations(a, 2)))
print(len(list(permutations(a, 2))))`,
        input: "A B C\n",
        output: "[('A', 'B'), ('A', 'C'), ('B', 'C')]\n6\n",
      },
      {
        title: "넣기 / 빼기 두 갈래로 모든 부분집합 보기",
        code: `nums, target = [1, 2, 3], 3
count = 0

def go(i, total):
    global count
    if i == len(nums):
        count += total == target
        return
    go(i + 1, total + nums[i])  # 넣기
    go(i + 1, total)  # 빼기

go(0, 0)
print(count)`,
        output: "2\n",
        trace: ["숫자마다 갈래가 둘이라 2³ = 8가지를 모두 봐요. N이 20쯤이면 한계예요.", "합이 3인 것은 {1, 2}와 {3}이에요."],
      },
      {
        title: "백트래킹: 합이 target인 조합",
        code: `import sys
input = sys.stdin.readline

n, target = map(int, input().split())
a = list(map(int, input().split()))
path = []
out = []

def go(start, total):
    if total == target:
        out.append(path[:])
        return
    for i in range(start, n):
        if total + a[i] > target:
            continue
        path.append(a[i])
        go(i + 1, total + a[i])
        path.pop()

go(0, 0)
for p in out:
    print(*p)`,
        input: "5 7\n1 2 3 4 6\n",
        output: "1 2 4\n1 6\n3 4\n",
        trace: ["1 → 2 → 4 = 7 기록, 4 빼고 다른 수 시도 …", "합이 7을 넘는 수는 건너뛰어요(가지치기)"],
      },
    ],
  },
  {
    id: "bfs-dfs",
    title: "그래프 탐색: BFS · DFS",
    when: "연결된 것 세기(DFS/BFS), 가중치 없는 최단 거리(BFS)",
    explain: [
      "BFS는 물결처럼 가까운 곳부터 퍼져요. 큐(deque)를 쓰고, 처음 도착한 거리가 곧 최단 거리예요.",
      "DFS는 한 길로 끝까지 들어갔다가 돌아와요. 스택이나 재귀를 써요. 연결 요소 세기 · 경로 찾기에 써요.",
      "둘 다 visited(방문 표시)가 핵심이에요. 큐에 넣는 순간 방문 표시를 해야 같은 곳을 여러 번 넣지 않아요.",
    ],
    rows: [
      { code: "dist = [-1] * (n + 1); dist[s] = 0", desc: "거리 겸 방문 표시" },
      { code: "q = deque([s])\nwhile q:\n    v = q.popleft()\n    for w in graph[v]:\n        if dist[w] == -1:\n            dist[w] = dist[v] + 1\n            q.append(w)", desc: "BFS 뼈대", cost: "O(N + M)" },
      { code: "st = [s]; seen[s] = True\nwhile st:\n    v = st.pop() ...", desc: "스택 DFS 뼈대", cost: "O(N + M)" },
    ],
    breaks: ["꺼낼 때 방문 표시를 하면 같은 정점이 큐에 여러 번 들어가 느려져요.", "가중치가 있는 그래프의 최단 거리는 BFS가 아니라 다익스트라예요."],
    examples: [
      {
        title: "BFS로 1번에서 각 정점까지 거리",
        code: `from collections import deque
import sys
input = sys.stdin.readline

n, m = map(int, input().split())
graph = [[] for _ in range(n + 1)]
for _ in range(m):
    a, b = map(int, input().split())
    graph[a].append(b)
    graph[b].append(a)
dist = [-1] * (n + 1)
dist[1] = 0
q = deque([1])
while q:
    v = q.popleft()
    for w in graph[v]:
        if dist[w] == -1:
            dist[w] = dist[v] + 1
            q.append(w)
print(*dist[1:])`,
        input: "5 4\n1 2\n1 3\n3 4\n4 5\n",
        output: "0 1 1 2 3\n",
        trace: ["1 → (2, 3) 거리 1 → 4 거리 2 → 5 거리 3"],
      },
      {
        title: "지도가 없어도 BFS: 2에서 9까지 최소 몇 번",
        code: `from collections import deque
dist = {2: 0}
q = deque([2])
while 9 not in dist:
    x = q.popleft()
    for y in (x * 2, x - 1, x + 1):
        if 0 <= y <= 100 and y not in dist:
            dist[y] = dist[x] + 1
            q.append(y)
print(dist[9])`,
        output: "3\n",
        trace: ["'최소 몇 번'이고 한 번의 비용이 같으면, 상태를 정점으로 보고 BFS를 해요.", "2 → 4 → 8 → 9로 3번이에요."],
      },
      template("격자 BFS (최단 거리)"),
      template("그래프 DFS (스택, 연결 요소 세기)"),
    ],
  },
  {
    id: "shortest",
    title: "최단 경로: 다익스트라 · 플로이드",
    when: "간선마다 비용이 다른 최단 거리",
    explain: [
      "다익스트라: 아직 확정 안 된 정점 중 가장 가까운 것을 힙에서 꺼내 확정하고, 그 이웃의 거리를 줄여요. 비용이 음수면 못 써요.",
      "힙에 같은 정점이 여러 번 들어갈 수 있어요. 꺼낸 거리가 이미 기록된 거리보다 크면 낡은 항목이니 건너뛰어요.",
      "플로이드–워셜은 모든 쌍의 최단 거리를 O(N³)으로 구해요. N ≤ 200~400 정도일 때만.",
    ],
    rows: [
      { code: "INF = float('inf')\ndist = [INF] * (n + 1)", desc: "아직 모름은 무한대" },
      { code: "if d > dist[v]: continue", desc: "낡은 힙 항목 건너뛰기" },
      { code: "for k in range(n):\n  for i in range(n):\n    for j in range(n):\n      d[i][j] = min(d[i][j], d[i][k] + d[k][j])", desc: "플로이드 (k가 맨 바깥)", cost: "O(N³)" },
    ],
    breaks: ["플로이드에서 k 반복을 안쪽에 두면 틀려요.", "도달 못 하는 정점은 INF로 남아요. 출력 형식(-1 등)을 확인해요."],
    examples: [template("다익스트라 (heapq)")],
  },
  {
    id: "dsu-topo",
    title: "유니온 파인드 · 위상 정렬",
    when: "그룹 합치기 · 같은 그룹인지(유니온 파인드), 선후 관계 순서 정하기(위상 정렬)",
    explain: [
      "유니온 파인드: 각 원소가 자기 대표(부모)를 가리켜요. find로 대표를 찾고, union으로 두 대표를 이어요. 경로 압축을 하면 거의 O(1).",
      "위상 정렬: '먼저 해야 하는 일'이 없는(진입 차수 0) 일부터 큐에 넣고, 꺼낼 때마다 그 뒤의 일들의 진입 차수를 1씩 줄여요.",
    ],
    rows: [
      { code: "parent = list(range(n + 1))", desc: "처음엔 모두 자기가 대표" },
      { code: "find(a) == find(b)", desc: "같은 그룹?", cost: "≈ O(1)" },
      { code: "q = deque(v for v in range(1, n + 1) if indeg[v] == 0)", desc: "위상 정렬 시작점", cost: "O(N + M)" },
    ],
    breaks: ["위상 정렬 결과 개수가 N보다 적으면 사이클이 있는 거예요.", "find에서 재귀를 쓰면 깊어질 수 있어요. 반복문 버전이 안전해요."],
    examples: [
      template("유니온 파인드 (서로소 집합)"),
      {
        title: "위상 정렬로 작업 순서 정하기",
        code: `from collections import deque
import sys
input = sys.stdin.readline

n, m = map(int, input().split())
graph = [[] for _ in range(n + 1)]
indeg = [0] * (n + 1)
for _ in range(m):
    a, b = map(int, input().split())
    graph[a].append(b)
    indeg[b] += 1
q = deque(v for v in range(1, n + 1) if indeg[v] == 0)
order = []
while q:
    v = q.popleft()
    order.append(v)
    for w in graph[v]:
        indeg[w] -= 1
        if indeg[w] == 0:
            q.append(w)
print(*order)`,
        input: "4 3\n1 3\n2 3\n3 4\n",
        output: "1 2 3 4\n",
        trace: ["진입 차수 0인 1, 2부터 → 둘 다 끝나면 3의 차수가 0 → 3 → 4"],
      },
    ],
  },
  {
    id: "dp",
    title: "다이나믹 프로그래밍 (DP)",
    when: "같은 작은 문제가 반복되고, 작은 답으로 큰 답을 만들 수 있을 때",
    explain: [
      "DP는 '작은 문제의 답을 공책(표)에 적어 두고, 똑같은 계산을 다시 안 하고 꺼내 쓰는 방법'이에요.",
      "딱 3단계만 순서대로 하면 돼요. ① dp[i]가 무슨 뜻인지 우리말로 한 문장으로 적는다. ② dp[i]를 앞의 dp값들로 만드는 식(점화식)을 세운다. ③ 맨 앞 시작값(dp[0], dp[1])을 채운다.",
      "예를 들어 계단 오르기에서 'i번째 계단까지 오는 방법 수 = dp[i]'라고 정하면, 바로 한 칸 전(dp[i-1])과 두 칸 전(dp[i-2])에서 오는 경우를 더하면 되니까 dp[i] = dp[i-1] + dp[i-2]가 돼요.",
      "반복문으로 작은 i부터 채우면 '바텀업', 재귀 함수 위에 @cache를 붙여 자동으로 기억하게 하면 '탑다운'이에요. 둘 다 답은 같아요.",
    ],
    rows: [
      { code: "dp = [0] * (n + 1); dp[0] = 1", desc: "1차원 표와 시작값" },
      { code: "dp[i] = dp[i - 1] + dp[i - 2]", desc: "점화식 예 (계단 오르기)" },
      { code: "from functools import cache\n@cache\ndef f(i): ...", desc: "탑다운 메모이제이션" },
      { code: "dp[i][j] = max(dp[i-1][j], dp[i-1][j-w] + v)", desc: "0/1 배낭" },
    ],
    breaks: ["dp[i]의 뜻이 모호하면 점화식이 꼬여요. 먼저 한 문장으로 적어요.", "배낭에서 j를 앞에서부터 돌리면 같은 물건을 여러 번 넣게 돼요(1차원일 때 뒤에서부터)."],
    examples: [
      template("DP 표 채우기 (바텀업)"),
      {
        title: "0/1 배낭 (1차원, 뒤에서부터)",
        code: `import sys
input = sys.stdin.readline

n, cap = map(int, input().split())
dp = [0] * (cap + 1)
for _ in range(n):
    w, v = map(int, input().split())
    for j in range(cap, w - 1, -1):
        dp[j] = max(dp[j], dp[j - w] + v)
print(dp[cap])`,
        input: "4 7\n6 13\n4 8\n3 6\n5 12\n",
        output: "14\n",
        trace: ["dp[j] = 무게 j 이하로 담을 때 최대 가치", "무게 4 + 3 = 7로 가치 8 + 6 = 14가 최대"],
      },
    ],
  },
  {
    id: "greedy",
    title: "그리디",
    when: "매 순간 가장 좋아 보이는 선택이 전체 최적이 되는 문제 (정렬 후 고르기가 많음)",
    explain: [
      "그리디(탐욕법)는 '앞날은 걱정하지 않고 지금 당장 제일 좋아 보이는 것'을 계속 고르는 방법이에요.",
      "회의실을 최대한 많이 쓰려면 '가장 일찍 끝나는 회의'부터 골라야 남은 시간이 최대가 돼요. 큰 동전부터 거슬러 주는 것도 한국 동전(500, 100, 50, 10)이 서로 배수 관계라 통하는 거예요.",
      "조심! 그리디는 항상 맞지 않아요. 1원 · 3원 · 4원 동전으로 6원을 만들면 그리디는 4+1+1(3개)이지만, 정답은 3+3(2개)이에요. 반례가 하나라도 떠오르면 DP를 써야 해요.",
    ],
    rows: [
      { code: "meet.sort(key=lambda x: (x[1], x[0]))", desc: "끝나는 시간 순 정렬", cost: "O(N log N)" },
      { code: "if s >= end: cnt += 1; end = e", desc: "겹치지 않으면 고르기" },
    ],
    breaks: ["회의를 시작 시간순으로 고르면 긴 회의 하나가 나머지를 막아요. 끝나는 시간순이에요.", "동전 단위가 배수 관계가 아니면(1, 3, 4원으로 6원) 큰 것부터가 틀려요. DP로."],
    examples: [
      {
        title: "그리디의 반례 찾기: 6원을 1 · 3 · 4원으로",
        code: `target, coins = 6, [4, 3, 1]
left, greedy = target, 0
for c in coins:
    greedy += left // c
    left %= c
dp = [0] * (target + 1)
for i in range(1, target + 1):
    dp[i] = min(dp[i - c] for c in coins if i >= c) + 1
print(greedy, dp[target])`,
        output: "3 2\n",
        trace: ["그리디는 4 + 1 + 1로 3개, DP는 3 + 3으로 2개예요.", "작은 입력에서 두 답이 다르면 그리디는 틀린 거예요."],
      },
      {
        title: "회의실 배정 (최대한 많이)",
        code: `import sys
input = sys.stdin.readline

n = int(input())
meet = [tuple(map(int, input().split())) for _ in range(n)]
meet.sort(key=lambda x: (x[1], x[0]))
end = 0
cnt = 0
for s, e in meet:
    if s >= end:
        cnt += 1
        end = e
print(cnt)`,
        input: "5\n1 4\n3 5\n0 6\n5 7\n8 9\n",
        output: "3\n",
        trace: ["끝 시간순: (1,4) (3,5) (0,6) (5,7) (8,9)", "(1,4) 고름 → (5,7) 고름 → (8,9) 고름 = 3개"],
      },
    ],
  },
  {
    id: "math",
    title: "수학 · 비트",
    when: "약수 · 소수 · 나머지 · 부분집합 표현",
    explain: [
      "큰 수의 나머지는 pow(a, b, m)처럼 계산 중간마다 나머지를 취해요. 파이썬 정수는 커져도 오버플로가 없지만 느려져요.",
      "비트마스크는 '고른 원소 집합'을 정수 하나로 나타내요. i번째 비트가 1이면 i번 원소를 고른 거예요.",
    ],
    rows: group("수 계산 · 비트"),
    breaks: ["음수의 //는 내림이라 -7 // 2 = -4예요.", "실수(float) 비교는 오차가 있어요. 가능하면 정수로 계산해요."],
    examples: [
      {
        title: "에라토스테네스의 체로 소수 세기",
        code: `n = int(input())
is_prime = [True] * (n + 1)
is_prime[0] = is_prime[1] = False
for i in range(2, int(n ** 0.5) + 1):
    if is_prime[i]:
        for j in range(i * i, n + 1, i):
            is_prime[j] = False
print(sum(is_prime), [i for i in range(n + 1) if is_prime[i]][:5])`,
        input: "30\n",
        output: "10 [2, 3, 5, 7, 11]\n",
      },
      {
        title: "비트마스크로 모든 부분집합",
        code: `a = input().split()
n = len(a)
for mask in range(1 << n):
    print(mask, [a[i] for i in range(n) if mask >> i & 1])`,
        input: "x y z\n",
        output: "0 []\n1 ['x']\n2 ['y']\n3 ['x', 'y']\n4 ['z']\n5 ['x', 'z']\n6 ['y', 'z']\n7 ['x', 'y', 'z']\n",
      },
    ],
  },
];

/** Where to look first: from the wording of a problem to a chapter. */
const SIGNALS: PyCheatChapter = {
  id: "signals",
  title: "문제를 읽고 도구 고르기",
  when: "문제를 다 읽었는데 무엇부터 할지 모를 때",
  explain: [
    "① N의 최댓값으로 쓸 수 있는 복잡도를 정해요. ② 아래 단서를 찾아요. ③ 완전탐색이 시간 안에 되면 그것부터 써요. 가장 덜 틀려요.",
    "단서가 여러 개면 섞인 문제예요. 큰 줄기(탐색 · DP · 정렬)를 먼저 고르고, 안에서 쓸 자료구조를 정해요.",
  ],
  rows: [],
  signals: [
    { clue: "있는지 확인, 몇 번 나왔는지, 짝 찾기", tool: "set · Counter · dict", to: "hash" },
    { clue: "점수가 높은 순, 같으면 이름순", tool: "정렬 key", to: "sort" },
    { clue: "가장 최근 것과 짝 맞추기, 괄호", tool: "스택", to: "stack-queue" },
    { clue: "먼저 온 것부터, 맨 뒤로 다시 보내기", tool: "deque", to: "stack-queue" },
    { clue: "꺼내고 넣기를 반복하며 매번 가장 작은 것", tool: "힙", to: "heap" },
    { clue: "지도, 네 방향, 회전, 규칙이 긴 시뮬레이션", tool: "격자 구현", to: "grid" },
    { clue: "N이 20 이하, 순서를 정하거나 고르기", tool: "완전탐색 · 백트래킹", to: "recursion" },
    { clue: "최소 이동 횟수, 최소 몇 번 바꾸기", tool: "BFS", to: "bfs-dfs" },
    { clue: "이어진 덩어리의 개수", tool: "DFS · BFS", to: "bfs-dfs" },
    { clue: "구간의 합을 여러 번 묻기", tool: "누적 합", to: "window" },
    { clue: "연속한 구간의 최소 · 최대 길이", tool: "투 포인터", to: "window" },
    { clue: "'최대 길이', '최소 시간'이고 정하면 바로 검사 가능", tool: "답을 이분 탐색", to: "search" },
    { clue: "지금 가장 좋은 선택을 해도 손해가 없음", tool: "정렬 + 그리디", to: "greedy" },
    { clue: "작은 답으로 큰 답을 만들고 같은 계산이 반복", tool: "DP", to: "dp" },
    { clue: "길마다 비용이 다른 최단 거리", tool: "다익스트라", to: "shortest" },
    { clue: "먼저 해야 할 일의 순서, 그룹 합치기", tool: "위상 정렬 · 유니온 파인드", to: "dsu-topo" },
  ],
  breaks: ["그리디는 증명이 안 되면 의심해요. 작은 입력에서 완전탐색의 답과 비교해 봐요.", "예제만 맞을 때는 N = 1, 모두 같은 값, 정사각형이 아닌 격자부터 넣어 봐요."],
  examples: [],
};

/** Level 0, lesson c0-11: functions before the recursion chapter of level 1. */
const FUNCTION_CHAPTER: PyCheatChapter = {
  id: "function",
  title: "함수와 재귀의 뼈대",
  when: "같은 일을 여러 번 하거나, 큰 문제가 같은 모양의 작은 문제로 줄어들 때",
  explain: [
    "함수는 return 을 만나면 바로 끝나요. 이중 for문에서 한 번에 빠져나오거나, 답을 찾는 순간 멈출 때 편해요.",
    "재귀는 두 줄만 지키면 돼요. 첫째, 더 줄일 수 없으면 답을 바로 돌려준다(멈추는 조건). 둘째, 자기 자신은 더 작은 입력으로만 부른다.",
  ],
  rows: [
    { code: "def solve(a, k=1):\n    return ans", desc: "return 이 없으면 None 을 돌려줘요. k=1 은 안 넘기면 쓰는 기본값" },
    { code: "return lo, hi  /  lo, hi = solve(a)", desc: "값 여러 개를 튜플로 돌려주고 나눠 받기" },
    { code: "if n == 0: return 0", desc: "재귀의 멈추는 조건. 항상 맨 위에" },
    { code: "global cnt  /  nonlocal cnt", desc: "바깥 숫자를 다시 대입할 때만 필요. 리스트에 append 하는 건 없이도 돼요" },
    { code: "sys.setrecursionlimit(10**6)", desc: "재귀가 1000번보다 깊어질 때 맨 위에" },
  ],
  breaks: ["return 을 빼먹고 f(n - 1) 만 부르면 결과가 None 이 돼요.", "멈추는 조건이 없거나 입력이 줄지 않으면 RecursionError 가 나요."],
  examples: [
    {
      title: "찾는 순간 return 으로 끝내기",
      code: "def first_pair(a, target):\n    for i in range(len(a)):\n        for j in range(i + 1, len(a)):\n            if a[i] + a[j] == target:\n                return i, j\n    return -1, -1\n\nprint(*first_pair([1, 4, 6, 9], 10))\nprint(*first_pair([1, 2], 10))",
      output: "0 3\n-1 -1\n",
    },
    {
      title: "재귀: 자릿수의 합",
      code: "def digits(n):\n    if n == 0:\n        return 0\n    return n % 10 + digits(n // 10)\n\nprint(digits(507))",
      output: "12\n",
      trace: ["digits(507) = 7 + digits(50)", "digits(50) = 0 + digits(5)", "digits(5) = 5 + digits(0), digits(0)은 멈춤 → 0", "거꾸로 더해서 5 → 5 → 12"],
    },
  ],
};

/**
 * Chapters in the order shown, numbered from 1: how to pick a tool, time
 * complexity, Python in lesson order, then algorithms. Each comes with the
 * stages, bosses, concept lessons or practices that train it, in path order.
 */
export const PY_CHEAT_ORDER: [id: string, learn: string[]][] = [
  ["signals", ["b2", "b3", "b4", "c3-5", "c6-5", "c9-6", "c11-4"]],
  ["complexity", ["c0-13", "w4-1"]],
  ["io", ["c0-0a", "c0-0b", "s0-0", "c0-1", "s0-1", "c1-1", "c1-2", "w1-3"]],
  ["list", ["c0-2", "s0-1", "c1-3", "w1-2"]],
  ["functional", ["c0-3", "c0-5", "w5-1"]],
  ["string", ["c0-4", "s0-2", "c2-1", "w1-3", "w6-3"]],
  ["comprehension", ["c0-5", "s0-2", "w1-2"]],
  ["hash", ["c0-6", "c0-7", "s0-3", "w2-1", "c2-2", "c5-2"]],
  ["sort", ["c0-8", "s0-4", "w2-2", "c3-3", "w5-1"]],
  ["stack-queue", ["c0-9", "s0-5", "w2-3", "c5-1", "c5-3", "c5-4", "w5-3"]],
  ["heap", ["c0-10", "w2-3", "c7-3"]],
  ["function", ["c0-11"]],
  ["choose", ["c0-12", "s0-6", "w2-3"]],
  ["reference", ["w1-1", "w1-2"]],
  ["loops", ["w1-2", "w4-1"]],
  ["grid", ["w3-1", "c2-3"]],
  ["recursion", ["w3-2", "w5-2", "c6-1", "c6-2", "c6-3", "c6-4"]],
  ["graph", ["w3-3", "c8-1", "c8-5"]],
  ["bfs-dfs", ["w3-3", "c8-2", "c8-3", "c8-4"]],
  ["window", ["w4-2", "c3-2", "c3-4", "c7-2", "c11-1"]],
  ["search", ["w4-2", "c4-1", "c4-2", "c4-3", "c11-3"]],
  ["greedy", ["w4-3", "c7-1"]],
  ["dp", ["w4-3", "w5-2", "c9-1", "c9-2", "c9-3", "c9-4", "c9-5"]],
  ["shortest", ["c10-1", "c10-4", "c10-5"]],
  ["dsu-topo", ["c10-2", "c10-3"]],
  ["math", ["w6-1", "w6-2", "c11-2"]],
];

const ALL = [SIGNALS, FUNCTION_CHAPTER, ...ADV_CHAPTERS, ...PY_CHAPTERS_BASE, ...TOOL_CHAPTERS];
export const getPyChapter = (id: string): PyCheatChapter => ALL.find((c) => c.id === id)!;

/** Every chapter in the order shown. */
export const PY_CHAPTERS: PyCheatChapter[] = PY_CHEAT_ORDER.map(([id]) => getPyChapter(id));

/** Final checklist before submitting. */
export const PY_SUBMIT_CHECKLIST: string[] = [
  "입력이 많으면 input = sys.stdin.readline을 맨 위에 넣었나",
  "문자열 입력에 rstrip()을 했나, 숫자는 int로 바꿨나",
  "solution 함수 문제라면 print가 아니라 return 했나",
  "저장하는 리스트는 복사본인가 (path[:], [row[:] for row in g])",
  "행은 n, 열은 m으로 검사했나 (정사각형이 아닌 입력으로 확인)",
  "이상 · 초과, 이하 · 미만을 문제 문장과 맞춰 봤나",
  "N의 최대 크기로 시간 복잡도를 계산해 봤나",
  "반복문 안에 숨은 O(N)(x in list, pop(0), max(a))이 없나",
  "재귀가 깊으면 sys.setrecursionlimit을 올렸나",
  "출력 형식(공백 · 줄바꿈 · 소수점 자리)이 예시와 같나",
  "N = 1, 빈 결과, 모두 같은 값 같은 경계 입력을 넣어 봤나",
];
