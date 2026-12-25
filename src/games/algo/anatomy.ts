/**
 * "Anatomy" of each optimal solution: which data structures it uses, which
 * methods it calls (with their cost and why), and how the total time
 * complexity is derived step by step.
 */
import { GOLD_ANATOMY } from "./goldMeta";

export interface MethodUse {
  /** The call as written in the solution, e.g. "heapq.heappop(pq)". */
  call: string;
  cost: string;
  /** What it does here and why it costs that much. */
  how: string;
}

export interface StructureUse {
  name: string;
  /** Python type or module. */
  python: string;
  /** Why this structure fits the problem. */
  role: string;
  methods: MethodUse[];
}

export interface CostStep {
  step: string;
  cost: string;
  why: string;
}

export interface Anatomy {
  structures: StructureUse[];
  steps: CostStep[];
  total: string;
  /** How the steps combine into the total. */
  sum: string;
  space: string;
}

const FAST_IO: StructureUse = {
  name: "빠른 입출력",
  python: "sys.stdin / str.join",
  role: "입력·출력이 수만 줄 이상이면 input()과 print()를 줄마다 부르는 비용 자체가 커져요.",
  methods: [
    { call: "input = sys.stdin.readline", cost: "줄당 O(줄 길이)", how: "input()과 같은 일을 하지만 프롬프트·인코딩 처리 같은 부가 작업이 없어 훨씬 빨라요." },
    { call: '"\\n".join(map(str, out))', cost: "O(출력 전체 길이)", how: "답을 리스트에 모았다가 문자열 하나로 이어 붙여 print를 한 번만 불러요." },
  ],
};

const READLINE: StructureUse = { ...FAST_IO, role: "입력이 수만 줄이라 줄 단위 빠른 읽기를 써요.", methods: [FAST_IO.methods[0]] };

export const ANATOMY: Record<string, Anatomy> = {
  "1-1": {
    structures: [
      {
        name: "정수",
        python: "int",
        role: "파이썬 int는 크기 제한이 없어서(임의 정밀도) 10¹⁸도 오버플로 없이 정확히 계산해요.",
        methods: [
          { call: "input().split()", cost: "O(줄 길이)", how: "한 줄을 읽고 공백 기준으로 잘라 문자열 리스트 ['3', '5']를 만들어요." },
          { call: "map(int, …)", cost: "O(자릿수)", how: "각 문자열을 정수로 바꿔요. 자릿수가 10 남짓이라 사실상 상수예요." },
          { call: "a + b, a - b, a * b", cost: "O(1)", how: "수의 크기가 정해져 있으니(최대 10자리) 연산 한 번은 상수 시간이에요." },
        ],
      },
    ],
    steps: [
      { step: "입력 읽기", cost: "O(1)", why: "숫자 두 개, 길이가 정해진 한 줄이에요." },
      { step: "세 가지 계산", cost: "O(1)", why: "연산 3번, 입력 크기와 상관없어요." },
      { step: "출력", cost: "O(1)", why: "세 줄을 출력해요." },
    ],
    total: "O(1)",
    sum: "모든 단계가 입력 크기와 무관한 상수라 전체도 O(1)이에요.",
    space: "O(1)",
  },
  "1-2": {
    structures: [
      {
        name: "리스트 (동적 배열)",
        python: "list",
        role: "점수들을 순서대로 담고, 위치(번호)로 접근해야 해서 리스트가 맞아요.",
        methods: [
          { call: "list(map(int, input().split()))", cost: "O(N)", how: "N개의 문자열을 하나씩 정수로 바꿔 리스트에 담아요." },
          { call: "max(scores)", cost: "O(N)", how: "처음부터 끝까지 한 번 훑으며 가장 큰 값을 기억해요. 정렬돼 있지 않으니 다 봐야 해요." },
          { call: "scores.index(best)", cost: "O(N)", how: "앞에서부터 차례로 비교하다 처음 같은 값을 만나면 그 위치(0부터)를 돌려줘요. 그래서 '가장 앞 번호'가 저절로 나와요." },
        ],
      },
    ],
    steps: [
      { step: "점수 읽기", cost: "O(N)", why: "N개를 한 번씩 변환해요." },
      { step: "max로 최댓값", cost: "O(N)", why: "리스트를 한 번 훑어요." },
      { step: "index로 위치", cost: "O(N)", why: "최악의 경우 끝까지 훑어요." },
    ],
    total: "O(N)",
    sum: "O(N) + O(N) + O(N) = O(3N)이고, 빅오에서는 상수 배를 무시하니 O(N)이에요.",
    space: "O(N) — 점수 리스트",
  },
  "2-1": {
    structures: [
      {
        name: "문자열",
        python: "str",
        role: "파이썬 문자열은 글자들의 배열이라 인덱스·슬라이싱으로 뒤집기와 비교가 쉬워요.",
        methods: [
          { call: "input().strip()", cost: "O(L)", how: "양 끝의 공백·줄바꿈을 지운 새 문자열을 만들어요." },
          { call: "s[::-1]", cost: "O(L)", how: "끝에서 앞으로 한 칸씩 읽어 '새' 문자열을 만들어요. 글자 수만큼 복사하니 O(L)이에요." },
          { call: "s == s[::-1]", cost: "O(L)", how: "앞 글자부터 하나씩 비교하다 다르면 바로 멈춰요. 최악(회문)이면 끝까지 비교해요." },
        ],
      },
    ],
    steps: [
      { step: "단어 하나 판별", cost: "O(L)", why: "뒤집기 O(L) + 비교 O(L)이에요." },
      { step: "T개 단어", cost: "O(L₁ + L₂ + … + L_T)", why: "단어마다 자기 길이만큼만 일해요." },
    ],
    total: "O(전체 문자열 길이)",
    sum: "각 단어가 O(길이)라서 모두 더하면 입력 전체 글자 수에 비례해요. 최대 100 × 1,000 = 10만 번 정도예요.",
    space: "O(L) — 뒤집은 문자열 한 개",
  },
  "2-2": {
    structures: [
      {
        name: "카운팅 배열",
        python: "list (길이 26)",
        role: "값의 종류가 26개로 적고 정해져 있으면, 딕셔너리 대신 '값 = 칸 번호'인 배열이 가장 빠르고 간단해요.",
        methods: [
          { call: "ord(ch) - 97", cost: "O(1)", how: "글자의 문자 코드에서 'a'(97)를 빼서 0~25 칸 번호로 바꿔요." },
          { call: "cnt[i] += 1", cost: "O(1)", how: "리스트는 i번째 칸의 메모리 위치를 바로 계산할 수 있어서 인덱스 접근이 상수 시간이에요." },
          { call: "max(cnt), cnt.index(m)", cost: "O(26)", how: "26칸만 훑으니 입력 길이와 상관없는 상수예요. index는 처음 나온 칸 = 알파벳이 앞선 글자를 줘요." },
          { call: "chr(i + 97)", cost: "O(1)", how: "칸 번호를 다시 글자로 바꿔요." },
        ],
      },
    ],
    steps: [
      { step: "글자 세기", cost: "O(N)", why: "N글자를 한 번씩, 각 O(1)로 세요." },
      { step: "최댓값·위치 찾기", cost: "O(26)", why: "알파벳 수만큼만 봐요." },
    ],
    total: "O(N)",
    sum: "O(N) + O(26)에서 26은 상수라 O(N)이에요.",
    space: "O(1) — 칸 26개는 입력이 커져도 그대로예요.",
  },
  "3-1": {
    structures: [
      {
        name: "누적 합 배열",
        python: "list (길이 N+1)",
        role: "P[i] = 앞에서 i개의 합을 미리 저장해 두면 어떤 구간 합도 뺄셈 한 번으로 구할 수 있어요.",
        methods: [
          { call: "P = [0] * (n + 1)", cost: "O(N)", how: "0으로 채운 칸 N+1개를 만들어요. P[0] = 0 덕분에 l = 1도 같은 식으로 처리돼요." },
          { call: "P[i + 1] = P[i] + a[i]", cost: "O(1)", how: "바로 앞 칸의 합에 현재 수만 더해요. 처음부터 다시 더하지 않아요." },
          { call: "P[r] - P[l - 1]", cost: "O(1)", how: "인덱스 접근 두 번과 뺄셈 한 번이에요. 구간 길이와 상관없어요." },
        ],
      },
      FAST_IO,
    ],
    steps: [
      { step: "입력 읽기", cost: "O(N + Q)", why: "수 N개와 질문 Q줄을 읽어요." },
      { step: "누적 합 만들기", cost: "O(N)", why: "칸마다 덧셈 한 번이에요." },
      { step: "질문 Q개 답하기", cost: "O(Q)", why: "질문 하나가 O(1)이니 Q개면 O(Q)예요." },
      { step: "출력", cost: "O(Q)", why: "답 Q개를 join으로 한 번에 출력해요." },
    ],
    total: "O(N + Q)",
    sum: "모든 단계가 N 또는 Q에 비례해요. 직접 더하는 O(N × Q) = 100억과 달리 약 20만 번이에요.",
    space: "O(N + Q) — 누적 합과 답 리스트",
  },
  "3-2": {
    structures: [
      {
        name: "튜플 리스트",
        python: "list[tuple]",
        role: "(−점수, 이름) 튜플은 앞 원소부터 비교되므로 정렬 기준 두 개를 한 번에 표현해요.",
        methods: [
          { call: "rows.append((-int(s), name))", cost: "평균 O(1)", how: "리스트 끝에 추가해요. 가끔 공간을 두 배로 늘리지만 나눠 보면 한 번에 O(1)이에요(상환 분석)." },
          { call: "rows.sort()", cost: "O(N log N)", how: "파이썬의 Timsort예요. 튜플은 첫 원소(−점수)를 비교하고, 같으면 둘째(이름)를 사전 순으로 비교해요." },
        ],
      },
      FAST_IO,
    ],
    steps: [
      { step: "N줄 읽어 튜플 만들기", cost: "O(N)", why: "줄마다 split·int·append가 상수 시간이에요." },
      { step: "정렬", cost: "O(N log N)", why: "비교 기반 정렬은 약 N × log₂N번 비교해요. 이름이 10글자 이하라 비교 한 번은 상수예요." },
      { step: "이름 출력", cost: "O(N)", why: "한 번 훑으며 join해요." },
    ],
    total: "O(N log N)",
    sum: "O(N) + O(N log N) + O(N)에서 가장 큰 항이 전체를 결정해요. N = 10만이면 log₂N ≈ 17이라 약 170만 번이에요.",
    space: "O(N) — 튜플 리스트",
  },
  "4-1": {
    structures: [
      {
        name: "정렬된 리스트 + 이분 탐색",
        python: "list + bisect 모듈",
        role: "정렬해 두면 '어디부터 x보다 큰가'라는 경계를 반씩 줄여 가며 찾을 수 있어요.",
        methods: [
          { call: "sorted(map(int, …))", cost: "O(N log N)", how: "새 정렬 리스트를 만들어요. 한 번만 하면 이후 질문에 계속 쓸 수 있어요." },
          {
            call: "bisect_right(a, x)",
            cost: "O(log N)",
            how: "가운데 값과 x를 비교해 절반을 버리는 걸 반복해요. 범위가 N → N/2 → N/4 … → 1이 될 때까지 약 log₂N번(10만이면 17번)이에요. 'x보다 큰 첫 위치'를 돌려줘서 그 값이 곧 x 이하인 수의 개수예요.",
          },
        ],
      },
      FAST_IO,
    ],
    steps: [
      { step: "정렬", cost: "O(N log N)", why: "한 번만 해요." },
      { step: "질문 Q개", cost: "O(Q log N)", why: "질문마다 이분 탐색 한 번이에요." },
    ],
    total: "O((N + Q) log N)",
    sum: "O(N log N) + O(Q log N) = O((N + Q) log N). 약 20만 × 17 ≈ 340만 번이에요.",
    space: "O(N + Q)",
  },
  "4-2": {
    structures: [
      {
        name: "답에 대한 이분 탐색 (매개변수 탐색)",
        python: "정수 변수 lo, hi, mid",
        role: "자료구조보다는 '가능한 답의 범위'를 반씩 줄이는 기법이에요. 판정 결과가 가능 → 불가능으로 한 번만 바뀌어야 쓸 수 있어요.",
        methods: [
          { call: "max(a)", cost: "O(N)", how: "탐색 범위의 오른쪽 끝(가장 긴 케이블)을 구해요." },
          { call: "(lo + hi) // 2", cost: "O(1)", how: "범위의 가운데 L을 골라요." },
          {
            call: "sum(x // mid for x in a)",
            cost: "O(N)",
            how: "제너레이터 식으로 케이블마다 몇 조각 나오는지 더해요. 리스트를 따로 만들지 않아 메모리도 아껴요.",
          },
        ],
      },
    ],
    steps: [
      { step: "판정 한 번", cost: "O(N)", why: "모든 케이블을 L로 나눠 봐야 해요." },
      { step: "이분 탐색 반복 횟수", cost: "O(log M)", why: "범위 1 ~ M(최대 10억)을 반씩 줄이면 약 30번이에요." },
    ],
    total: "O(N log M)",
    sum: "반복 30번 × 판정 O(N) = O(N log M). 10만 × 30 ≈ 300만 번이에요. (M = 가장 긴 케이블)",
    space: "O(N) — 케이블 길이 리스트",
  },
  "5-1": {
    structures: [
      {
        name: "스택",
        python: "list (끝을 위로 사용)",
        role: "가장 최근에 연 괄호부터 닫혀야 해요. '나중에 넣은 것이 먼저 나오는(LIFO)' 구조가 정확히 맞아요.",
        methods: [
          { call: "st.append(ch)", cost: "평균 O(1)", how: "리스트 끝에 넣어요. 끝에서만 작업하니 다른 원소를 옮길 필요가 없어요." },
          { call: "st.pop()", cost: "O(1)", how: "리스트 끝에서 꺼내요. (pop(0)은 앞에서 꺼내 나머지를 다 당겨야 해서 O(N)이에요.)" },
          { call: "not st", cost: "O(1)", how: "리스트가 비었는지 확인해요. pop 전에 꼭 확인해야 에러가 안 나요." },
        ],
      },
      {
        name: "짝 사전",
        python: "dict",
        role: "닫는 괄호 → 여는 괄호 짝을 바로 찾으려고 써요.",
        methods: [{ call: 'pair[")"]', cost: "평균 O(1)", how: "키의 해시 값으로 저장 위치를 바로 계산해서 찾아요." }],
      },
    ],
    steps: [
      { step: "글자 하나 처리", cost: "O(1)", why: "push 또는 비교 + pop 한 번이에요." },
      { step: "문자열 하나", cost: "O(L)", why: "글자 L개를 한 번씩 봐요." },
      { step: "T개 문자열", cost: "O(ΣL)", why: "문자열마다 자기 길이만큼 일해요." },
    ],
    total: "O(전체 길이)",
    sum: "글자마다 상수 시간이니 전체 글자 수에 비례해요.",
    space: "O(L) — 최악은 여는 괄호만 있어 스택에 다 쌓일 때",
  },
  "5-2": {
    structures: [
      {
        name: "해시 맵 (딕셔너리)",
        python: "dict",
        role: "'앞에서 이 값이 몇 번 나왔나'를 값으로 바로 찾아야 해요. 리스트에서 찾으면 O(N)이지만 딕셔너리는 평균 O(1)이에요.",
        methods: [
          {
            call: "cnt.get(k - x, 0)",
            cost: "평균 O(1)",
            how: "키의 해시 값으로 칸을 바로 계산해 찾고, 없으면 기본값 0을 돌려줘요. cnt[k - x]로 쓰면 없을 때 KeyError가 나요.",
          },
          { call: "cnt[x] = cnt.get(x, 0) + 1", cost: "평균 O(1)", how: "x의 개수를 1 늘려요. 짝을 센 '다음에' 기록해야 자기 자신과 짝이 되지 않아요." },
        ],
      },
    ],
    steps: [
      { step: "수 하나 처리", cost: "평균 O(1)", why: "get 한 번 + 저장 한 번이에요." },
      { step: "N개 처리", cost: "O(N)", why: "왼쪽부터 한 번만 훑어요." },
    ],
    total: "O(N) (평균)",
    sum: "N번 × O(1) = O(N). 해시 충돌이 극단적으로 몰리면 이론상 느려질 수 있지만 실전에서는 무시해도 돼요.",
    space: "O(N) — 서로 다른 값의 개수만큼",
  },
  "6-1": {
    structures: [
      {
        name: "재귀 호출 (호출 스택)",
        python: "함수 go(i, s)",
        role: "'i번째 원소를 넣는다/안 넣는다'의 두 갈래를 자연스럽게 표현해요. 합 s를 인자로 넘겨 다시 더할 필요가 없어요.",
        methods: [
          { call: "go(i + 1, s + a[i])", cost: "호출 1번 O(1)", how: "a[i]를 넣은 경우로 내려가요." },
          { call: "go(i + 1, s)", cost: "호출 1번 O(1)", how: "a[i]를 안 넣은 경우로 내려가요." },
          { call: "global ans", cost: "O(1)", how: "함수 안에서 바깥 변수 ans를 고치기 위해 선언해요." },
        ],
      },
    ],
    steps: [
      { step: "호출 하나의 일", cost: "O(1)", why: "비교 한 번 또는 호출 두 번이에요." },
      { step: "전체 호출 수", cost: "O(2^N)", why: "깊이마다 두 배: 1 + 2 + 4 + … + 2^N = 2^(N+1) − 1개예요." },
    ],
    total: "O(2^N)",
    sum: "호출 약 2 × 2^N개 × O(1). N = 18이면 약 52만 번 호출이에요. 비트마스크로 매번 합을 다시 구하면 O(2^N × N)이 돼요.",
    space: "O(N) — 재귀 깊이",
  },
  "6-2": {
    structures: [
      {
        name: "사용 표시 배열 3개",
        python: "list[bool]",
        role: "열, ↗ 대각선(r + c), ↘ 대각선(r − c + N − 1)이 이미 쓰였는지 칸 하나로 기록해서 충돌 검사를 O(1)로 만들어요.",
        methods: [
          { call: "col[c] or d1[r + c] or d2[r - c + n - 1]", cost: "O(1)", how: "놓을 수 있는지 세 칸만 확인해요. 판 전체를 훑을 필요가 없어요." },
          { call: "col[c] = d1[…] = d2[…] = True / False", cost: "O(1)", how: "놓을 때 표시하고, 재귀에서 돌아오면 해제(되돌리기)해요." },
        ],
      },
      {
        name: "백트래킹 재귀",
        python: "함수 go(r)",
        role: "행마다 열을 하나씩 정하고, 막히면 바로 돌아와요(가지치기).",
        methods: [{ call: "go(r + 1)", cost: "호출 1번", how: "다음 행으로 내려가요. r == n이면 배치 하나 완성이에요." }],
      },
    ],
    steps: [
      { step: "노드(호출) 하나", cost: "O(N)", why: "열 N개를 시도하며 각각 O(1)로 검사해요." },
      { step: "방문하는 노드 수", cost: "O(N!) 이하", why: "0행은 N개, 1행은 최대 N−1개… 로 줄어들고, 가지치기로 실제로는 훨씬 적어요(N = 10에서 약 3.5만 개)." },
    ],
    total: "O(N!) 이하",
    sum: "노드 수 × O(N). 다항 시간 방법은 알려져 있지 않아 N이 작을 때만 가능한 문제예요.",
    space: "O(N) — 표시 배열과 재귀 깊이",
  },
  "7-1": {
    structures: [
      {
        name: "튜플 리스트 + 정렬 키",
        python: "list[tuple] + sort(key=lambda)",
        role: "그리디 선택 순서(끝나는 시각 → 시작 시각)대로 줄 세우는 게 핵심이에요.",
        methods: [
          { call: "ms.sort(key=lambda x: (x[1], x[0]))", cost: "O(N log N)", how: "각 회의에서 (끝, 시작) 튜플을 정렬 기준으로 만들어 비교해요. key 함수는 원소마다 한 번만 불려요." },
          { call: "for s, e in ms: if s >= end", cost: "O(N)", how: "정렬된 순서대로 한 번 훑으며 앞 회의가 끝난 뒤 시작하는 것만 골라요." },
        ],
      },
      READLINE,
    ],
    steps: [
      { step: "읽기", cost: "O(N)", why: "회의 N개를 튜플로 읽어요." },
      { step: "정렬", cost: "O(N log N)", why: "비교 기반 정렬이에요." },
      { step: "그리디 선택", cost: "O(N)", why: "한 번 훑어요." },
    ],
    total: "O(N log N)",
    sum: "선택 자체는 O(N)이고, 정렬 O(N log N)이 가장 커서 전체를 결정해요.",
    space: "O(N)",
  },
  "7-2": {
    structures: [
      {
        name: "투 포인터 (구간 [l, r])",
        python: "정수 변수 l, r, total",
        role: "구간을 오른쪽으로 늘리고 왼쪽에서 줄이며 '현재 구간의 합'을 유지해요. 구간을 매번 새로 더하지 않아요.",
        methods: [
          { call: "total += a[r]", cost: "O(1)", how: "구간 오른쪽 끝을 한 칸 늘리며 합에 더해요." },
          { call: "total -= a[l]; l += 1", cost: "O(1)", how: "왼쪽 끝을 한 칸 당기며 합에서 빼요." },
          { call: "min(best, r - l + 1)", cost: "O(1)", how: "값 두 개 비교예요. 리스트 전체의 min이 아니에요." },
        ],
      },
    ],
    steps: [
      { step: "r의 이동", cost: "O(N)", why: "for 문으로 0부터 N−1까지 한 번씩이에요." },
      {
        step: "l의 이동 (while)",
        cost: "전체 O(N)",
        why: "while이 for 안에 있어 O(N²)처럼 보이지만, l은 뒤로 가지 않고 끝까지 합쳐서 최대 N번만 증가해요. 이렇게 '전체 합으로 세는' 방법을 상환(amortized) 분석이라고 해요.",
      },
    ],
    total: "O(N)",
    sum: "r의 이동 N번 + l의 이동 최대 N번 = 2N = O(N)이에요.",
    space: "O(N) — 입력 리스트 (추가 공간은 O(1))",
  },
  "8-1": {
    structures: [
      {
        name: "큐 (덱)",
        python: "collections.deque",
        role: "BFS는 먼저 넣은 칸을 먼저 꺼내야(FIFO) 가까운 칸부터 퍼져 나가요.",
        methods: [
          { call: "q.append((nr, nc))", cost: "O(1)", how: "오른쪽 끝에 넣어요." },
          {
            call: "q.popleft()",
            cost: "O(1)",
            how: "왼쪽 끝에서 꺼내요. deque는 양쪽 끝을 블록으로 관리해서 상수 시간이에요. list.pop(0)은 나머지를 한 칸씩 당겨 O(N)이라 BFS에 쓰면 느려요.",
          },
        ],
      },
      {
        name: "거리 표 (2차원 리스트)",
        python: "list[list[int]]",
        role: "칸마다 시작점에서의 거리를 기록하고, −1이면 '아직 방문 안 함' 표시를 겸해요.",
        methods: [
          { call: "[[-1] * C for _ in range(R)]", cost: "O(R × C)", how: "행마다 새 리스트를 만들어요. [[-1] * C] * R로 쓰면 모든 행이 같은 리스트를 가리켜 버려요." },
          { call: "dist[nr][nc] = dist[r][c] + 1", cost: "O(1)", how: "큐에 넣을 때 거리를 기록해 같은 칸이 두 번 들어가지 않게 해요." },
        ],
      },
    ],
    steps: [
      { step: "각 칸이 큐에 들어가는 횟수", cost: "최대 1번", why: "넣을 때 dist를 기록하니 다시 들어갈 수 없어요." },
      { step: "칸 하나 처리", cost: "O(1)", why: "이웃 4방향(상수)만 확인해요." },
      { step: "전체", cost: "O(R × C)", why: "칸 수 × 4방향이에요." },
    ],
    total: "O(R × C)",
    sum: "300 × 300 = 9만 칸 × 4방향 ≈ 36만 번이에요.",
    space: "O(R × C) — 거리 표와 큐",
  },
  "8-2": {
    structures: [
      {
        name: "스택 (반복형 DFS)",
        python: "list",
        role: "재귀 대신 리스트로 DFS를 돌려서 재귀 깊이 제한(RecursionError)을 피해요.",
        methods: [
          { call: "st.append((nr, nc))", cost: "평균 O(1)", how: "방문할 칸을 위에 쌓아요." },
          { call: "st.pop()", cost: "O(1)", how: "맨 위 칸을 꺼내 처리하고 섬 크기를 1 늘려요." },
        ],
      },
      {
        name: "방문 표",
        python: "list[list[bool]]",
        role: "한 번 센 땅을 다시 세지 않게 해서, 칸마다 일을 딱 한 번만 하게 만들어요.",
        methods: [{ call: "seen[nr][nc] = True", cost: "O(1)", how: "스택에 넣을 때 표시해요." }],
      },
    ],
    steps: [
      { step: "격자 훑기", cost: "O(R × C)", why: "이중 for 문으로 모든 칸을 한 번 봐요." },
      { step: "DFS 전체", cost: "O(R × C)", why: "탐색을 여러 번 시작해도 각 땅 칸은 전체에서 한 번만 스택에 들어가요." },
    ],
    total: "O(R × C)",
    sum: "훑기 O(RC) + DFS 합계 O(RC) = O(RC). 칸마다 새로 BFS를 하면 O((RC)²)이 돼요.",
    space: "O(R × C)",
  },
  "9-1": {
    structures: [
      {
        name: "DP 표",
        python: "list (길이 N+1)",
        role: "dp[i] = i번 계단까지의 최소 비용을 저장해서 같은 계산을 반복하지 않아요(메모이제이션의 반복문 버전).",
        methods: [
          { call: "dp[i] = c[i] + min(dp[i-1], dp[i-2])", cost: "O(1)", how: "이미 계산된 바로 앞 두 칸만 읽어요. min에 값 두 개를 주는 거라 상수 시간이에요." },
        ],
      },
    ],
    steps: [
      { step: "칸 하나 채우기", cost: "O(1)", why: "앞 두 칸 비교 + 덧셈이에요." },
      { step: "N칸 채우기", cost: "O(N)", why: "앞에서부터 한 번씩 채워요." },
    ],
    total: "O(N)",
    sum: "상태 N개 × 전이 2가지(상수) = O(N). 메모 없는 재귀는 같은 칸을 지수적으로 반복해 O(2^N)이에요.",
    space: "O(N) — 직전 두 값만 변수로 들고 가면 O(1)로 줄일 수 있어요.",
  },
  "9-2": {
    structures: [
      {
        name: "1차원 DP 표",
        python: "list (길이 W+1)",
        role: "dp[w] = 무게 합 w 이하로 얻는 최대 가치. 물건을 하나씩 보며 같은 표를 덮어써서 공간을 아껴요.",
        methods: [
          {
            call: "range(W, wt - 1, -1)",
            cost: "O(W)",
            how: "w를 큰 값부터 작은 값으로 돌아요. 그래야 dp[w − wt]가 '이번 물건을 아직 안 넣은' 값이라 물건을 한 번만 쓰게 돼요.",
          },
          { call: "dp[w] = dp[w - wt] + v (더 크면)", cost: "O(1)", how: "이 물건을 넣는 경우와 안 넣는 경우 중 큰 값을 남겨요." },
        ],
      },
    ],
    steps: [
      { step: "물건 하나 반영", cost: "O(W)", why: "무게 칸 W개를 한 번씩 갱신해요." },
      { step: "물건 N개", cost: "O(N × W)", why: "물건마다 표 전체를 한 번 훑어요." },
    ],
    total: "O(N × W)",
    sum: "100 × 5,000 = 50만 번이에요. 시간이 W(값의 크기)에 비례해서 '의사 다항 시간'이라고 불러요.",
    space: "O(W) — 2차원 표 O(N × W) 대신 1차원",
  },
  "10-1": {
    structures: [
      {
        name: "인접 리스트",
        python: "list[list[tuple]]",
        role: "정점마다 나가는 간선 (도착, 길이)만 저장해요. 정점이 2만 개라 N × N 행렬(4억 칸)은 너무 커요.",
        methods: [
          { call: "adj[u].append((v, w))", cost: "평균 O(1)", how: "간선마다 한 번씩 넣어요." },
          { call: "for v, w in adj[u]", cost: "O(u의 간선 수)", how: "u에서 나가는 간선만 훑어요. 모든 정점에 대해 합치면 O(M)이에요." },
        ],
      },
      {
        name: "최소 힙 (우선순위 큐)",
        python: "heapq 모듈 (list 위에서 동작)",
        role: "'지금까지 거리가 가장 짧은 정점'을 빠르게 꺼내야 해요. 매번 전체에서 최솟값을 찾으면 O(N)이지만 힙은 O(log)예요.",
        methods: [
          {
            call: "heapq.heappush(pq, (nd, v))",
            cost: "O(log 힙 크기)",
            how: "완전 이진 트리의 맨 끝에 넣고, 부모보다 작으면 자리를 바꾸며 위로 올려요. 트리 높이가 log이라 최대 log번 바꿔요.",
          },
          {
            call: "heapq.heappop(pq)",
            cost: "O(log 힙 크기)",
            how: "맨 위(최솟값)를 꺼내고, 마지막 원소를 맨 위로 올린 뒤 아래로 내리며 정리해요. 역시 높이만큼이에요. 튜플은 첫 원소(거리)로 비교돼요.",
          },
        ],
      },
      {
        name: "한 번에 읽기",
        python: "sys.stdin.buffer.read().split()",
        role: "간선 10만 줄을 한 번에 읽어 토큰 리스트로 만들어요. 줄마다 읽는 것보다 빨라요.",
        methods: [
          { call: "sys.stdin.buffer.read().split()", cost: "O(입력 길이)", how: "입력 전체를 바이트로 한 번에 읽고 공백 기준으로 잘라요. 이후 data[idx]로 순서대로 꺼내 int()로 바꿔요." },
          FAST_IO.methods[1],
        ],
      },
    ],
    steps: [
      { step: "그래프 만들기", cost: "O(N + M)", why: "정점마다 빈 리스트, 간선마다 append 한 번이에요." },
      { step: "힙 연산 횟수", cost: "push·pop 각각 최대 M + 1번", why: "거리가 줄어든 간선마다 한 번 push하고, push된 만큼만 pop해요." },
      { step: "힙 연산 하나", cost: "O(log M)", why: "힙에 최대 M + 1개가 있으니 높이는 log M이에요." },
      { step: "간선 훑기", cost: "O(M)", why: "각 정점은 확정될 때 한 번만 이웃을 훑어요('d > dist[u]면 건너뛰기' 덕분)." },
    ],
    total: "O((N + M) log M)",
    sum: "힙 연산 O(M) × O(log M) + 그래프 O(N + M) = O((N + M) log M). 약 12만 × 17 ≈ 200만 번이에요.",
    space: "O(N + M) — 인접 리스트와 힙",
  },
  "10-2": {
    structures: [
      {
        name: "인접 리스트 + 진입 차수 배열",
        python: "list[list[int]], list[int]",
        role: "indeg[v] = v의 남은 선수 과목 수. 0이 되는 순간 들을 수 있게 돼요.",
        methods: [
          { call: "indeg[b] += 1", cost: "O(1)", how: "간선 a → b마다 b의 선수 과목 수를 1 늘려요." },
          { call: "indeg[v] -= 1", cost: "O(1)", how: "u를 들으면 u가 가리키는 과목들의 차수를 줄여요." },
        ],
      },
      {
        name: "최소 힙",
        python: "heapq",
        role: "들을 수 있는 과목 중 번호가 가장 작은 것을 항상 먼저 꺼내요. 일반 큐(deque)는 넣은 순서라 이 조건을 못 지켜요.",
        methods: [
          { call: "heapq.heapify(heap)", cost: "O(N)", how: "처음 후보 리스트를 힙 모양으로 정리해요. 하나씩 push하는 O(N log N)보다 빨라요(아래부터 정리하는 방식)." },
          { call: "heapq.heappop(heap)", cost: "O(log N)", how: "가장 작은 번호를 꺼내요." },
          { call: "heapq.heappush(heap, v)", cost: "O(log N)", how: "차수가 0이 된 과목을 후보에 넣어요." },
        ],
      },
    ],
    steps: [
      { step: "그래프·차수 만들기", cost: "O(N + M)", why: "간선마다 append와 덧셈 한 번이에요." },
      { step: "과목 꺼내기", cost: "O(N log N)", why: "각 과목은 정확히 한 번 push·pop돼요." },
      { step: "간선 처리", cost: "O(M)", why: "각 간선은 출발 과목이 꺼내질 때 한 번만 봐요." },
    ],
    total: "O(N log N + M)",
    sum: "O(N + M) + O(N log N) + O(M) = O(N log N + M)이고, 넉넉하게 O((N + M) log N)이라고도 써요.",
    space: "O(N + M)",
  },
  "10-3": {
    structures: [
      {
        name: "간선 리스트",
        python: "list[tuple]",
        role: "(비용, a, b) 튜플로 담으면 sort() 한 번에 비용 순으로 줄 세울 수 있어요.",
        methods: [{ call: "edges.sort()", cost: "O(M log M)", how: "튜플 첫 원소(비용) 기준으로 정렬돼요." }],
      },
      {
        name: "유니온 파인드 (서로소 집합)",
        python: "list parent",
        role: "'두 도시가 이미 같은 그룹인가'를 거의 상수 시간에 답해요. 간선마다 BFS로 확인하면 O(N)이에요.",
        methods: [
          {
            call: "find(x)",
            cost: "거의 O(1) (상환)",
            how: "부모를 따라 올라가 그룹 대표를 찾아요. 올라가면서 parent[x] = parent[parent[x]]로 길을 반씩 줄이는(경로 압축) 덕분에 트리가 거의 평평하게 유지돼요.",
          },
          { call: "parent[ra] = rb", cost: "O(1)", how: "한 그룹의 대표를 다른 그룹 대표 밑에 붙여 두 그룹을 합쳐요." },
        ],
      },
    ],
    steps: [
      { step: "정렬", cost: "O(M log M)", why: "간선 M개 비교 정렬이에요." },
      { step: "간선마다 find 두 번", cost: "O(M × 거의 1)", why: "경로 압축으로 find가 사실상 상수예요." },
      { step: "union", cost: "최대 N − 1번 × O(1)", why: "N − 1개를 고르면 바로 멈춰요." },
    ],
    total: "O(M log M)",
    sum: "유니온 파인드 부분은 거의 O(M)이라 정렬 O(M log M)이 전체를 결정해요. 약 170만 번이에요.",
    space: "O(N + M)",
  },
  "11-1": {
    structures: [
      {
        name: "펜윅 트리 (BIT)",
        python: "list tree (1번부터 사용)",
        role: "값 변경과 '1 ~ i 합'을 둘 다 O(log N)에 처리해요. 누적 합 배열은 변경에 O(N), 일반 배열은 합에 O(N)이 들어요.",
        methods: [
          {
            call: "update(i, d): i += i & -i",
            cost: "O(log N)",
            how: "i & −i는 i의 가장 낮은 1비트예요(예: 6 = 110₂ → 2). 그만큼 더하면 i를 포함하는 더 큰 구간 칸으로 올라가요. 올라갈 때마다 낮은 비트가 위로 밀려나 최대 log₂N번이면 N을 넘어요.",
          },
          {
            call: "query(i): i -= i & -i",
            cost: "O(log N)",
            how: "tree[i]는 i에서 (i & −i)개 앞까지의 합이에요. 낮은 1비트를 하나씩 지우며 내려가면 1이 켜진 비트 수(≤ log₂N)만큼만 더해서 1 ~ i의 합이 돼요.",
          },
          { call: "query(r) - query(l - 1)", cost: "O(log N)", how: "누적 합과 같은 원리로 구간 합을 구해요." },
        ],
      },
      {
        name: "현재 값 배열",
        python: "list a",
        role: "'x로 바꾸기'를 '차이 x − a[i] 더하기'로 바꾸려면 현재 값을 따로 기억해야 해요.",
        methods: [{ call: "update(x, y - a[x]); a[x] = y", cost: "O(log N)", how: "차이만큼만 트리에 반영해요." }],
      },
    ],
    steps: [
      { step: "초기화", cost: "O(N log N)", why: "N개를 update로 하나씩 넣어요." },
      { step: "명령 하나", cost: "O(log N)", why: "변경은 update 한 번, 질문은 query 두 번이에요." },
      { step: "명령 Q개", cost: "O(Q log N)", why: "명령마다 O(log N)이에요." },
    ],
    total: "O((N + Q) log N)",
    sum: "O(N log N) + O(Q log N) = O((N + Q) log N). 10만 × 16 ≈ 160만 번이에요.",
    space: "O(N)",
  },
  "11-2": {
    structures: [
      {
        name: "비트마스크",
        python: "int (비트를 집합처럼)",
        role: "도시 12개의 방문 여부를 정수 하나의 비트로 표현해요. 0 ~ 4095의 정수가 곧 모든 부분집합이에요.",
        methods: [
          { call: "mask >> j & 1", cost: "O(1)", how: "j번째 비트를 맨 오른쪽으로 옮겨 1인지 봐요. j번 도시를 방문했는지 확인이에요." },
          { call: "mask | (1 << j)", cost: "O(1)", how: "j번째 비트를 켜서 j번 도시를 방문 집합에 추가해요." },
          { call: "(1 << n) - 1", cost: "O(1)", how: "n개 비트가 모두 1인 수 = 모든 도시를 방문한 상태예요." },
        ],
      },
      {
        name: "2차원 DP 표",
        python: "list[list[float]] (2^N × N)",
        role: "dp[mask][i] = mask의 도시를 방문하고 지금 i에 있을 때의 최소 비용이에요.",
        methods: [
          { call: "dp[nm][j] = min(…)", cost: "O(1)", how: "i에서 j로 이동한 비용이 더 작으면 갱신해요." },
          { call: 'float("inf")', cost: "O(1)", how: "아직 도달하지 못한 상태를 무한대로 표시해요." },
        ],
      },
    ],
    steps: [
      { step: "상태 수", cost: "2^N × N", why: "방문 집합 2^N가지 × 현재 도시 N가지예요." },
      { step: "상태 하나의 전이", cost: "O(N)", why: "다음 도시 j를 N개 시도해요." },
      { step: "마지막 귀환 확인", cost: "O(N)", why: "모두 방문한 상태에서 0번으로 돌아가는 비용을 더해요." },
    ],
    total: "O(2^N × N²)",
    sum: "상태 2^N × N개 × 전이 N = 2^N × N². N = 12면 4096 × 144 ≈ 59만 번이에요. 모든 순서를 보는 N!(4억 이상)보다 훨씬 적어요.",
    space: "O(2^N × N) — 4096 × 12칸",
  },
  "11-3": {
    structures: [
      {
        name: "tails 배열 + 이분 탐색",
        python: "list + bisect_left",
        role: "tails[k] = 길이 k+1인 증가 수열의 가장 작은 끝 값. 이 배열은 항상 정렬된 상태라 이분 탐색할 수 있어요.",
        methods: [
          {
            call: "bisect_left(tails, x)",
            cost: "O(log N)",
            how: "x 이상인 첫 위치를 찾아요. 순증가라서 x와 같은 값 '앞'에 들어가야 하므로 bisect_left예요.",
          },
          { call: "tails.append(x)", cost: "평균 O(1)", how: "x가 모든 끝 값보다 크면 수열을 한 칸 늘려요." },
          { call: "tails[k] = x", cost: "O(1)", how: "같은 길이인데 끝이 더 작은 수열로 바꿔요. 바꿔도 정렬 상태가 유지돼요." },
        ],
      },
      READLINE,
    ],
    steps: [
      { step: "수 하나 처리", cost: "O(log N)", why: "이분 탐색 한 번 + 덮어쓰기 또는 추가예요." },
      { step: "N개 처리", cost: "O(N log N)", why: "왼쪽부터 한 번 훑어요." },
    ],
    total: "O(N log N)",
    sum: "N × log N. 이중 반복 DP O(N²) = 50억과 달리 약 170만 번이에요.",
    space: "O(N) — tails 배열",
  },
  ...GOLD_ANATOMY,
};
