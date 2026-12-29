/**
 * The roadmap of 알고리즘-수련: 12 topics in study order plus optional ones.
 * Order and categories follow the NeetCode roadmap, with a Korean coding-test
 * topic at the end. The 12 topics are complete; the optional ones have
 * `lesson: null` and no core problems yet. To finish one, write its lesson in
 * lessons.ts and its problems in a problem file listed in problems.ts: pages,
 * progress and checks pick them up.
 */
import { byDifficulty } from "../difficulty";
import * as L from "./lessons";
import { PROBLEMS_BY_TOPIC } from "./problems";
import type { Lecture, Lesson, Problem, Topic, Weapon, WeaponId } from "./schema";

export type { Badge, Difficulty, Lecture, Lesson, Problem, ProblemLink, Topic, TopicViz, Weapon, WeaponId } from "./schema";

const vis = (page: string, label: string) => ({ label, url: `https://visualgo.net/en/${page}` });

export const WEAPONS: Record<WeaponId, Weapon> = {
  deque: {
    name: "deque",
    when: "양 끝에서 넣고 뺄 때. 큐 · BFS · 창의 최댓값. list.pop(0)은 O(N), popleft()는 O(1)",
    code: "from collections import deque\nq = deque([1, 2])\nq.append(3)\nprint(q.popleft(), list(q))",
    output: "1 [2, 3]\n",
    notes: [
      "양쪽 끝에서 빠르게 넣고 뺄 수 있는 ‘덱(deque)’을 불러와요.",
      "[1, 2]가 들어 있는 줄(큐) q를 만들어요.",
      "줄의 맨 뒤에 3을 세워요 → [1, 2, 3]이 돼요.",
      "맨 앞의 1을 바로 꺼내고(popleft), 남은 줄 [2, 3]을 함께 출력해요.",
    ],
  },
  Counter: {
    name: "Counter",
    when: "몇 번 나왔는지 셀 때. 없는 값은 0. 많은 순서는 most_common(k)",
    code: "from collections import Counter\nc = Counter('banana')\nprint(c['a'], c['z'], c.most_common(1))",
    output: "3 0 [('a', 3)]\n",
    notes: [
      "개수를 자동으로 세어 주는 Counter 도구를 불러와요.",
      "'banana'의 글자별 개수를 세어 {'a': 3, 'n': 2, 'b': 1}처럼 저장해요.",
      "'a'는 3번, 없는 'z'는 에러 대신 0, 가장 많은 1개는 [('a', 3)]으로 출력해요.",
    ],
  },
  defaultdict: {
    name: "defaultdict",
    when: "같은 것끼리 묶을 때. 처음 보는 키도 if 없이 바로 append",
    code: "from collections import defaultdict\ng = defaultdict(list)\nfor w in ['ab', 'ba', 'cd']:\n    g[''.join(sorted(w))].append(w)\nprint(list(g.values()))",
    output: "[['ab', 'ba'], ['cd']]\n",
    notes: [
      "처음 보는 키가 와도 기본값을 자동 생성해 주는 defaultdict를 불러와요.",
      "키가 없으면 자동으로 빈 리스트 []를 만들어 주는 딕셔너리 g를 만들어요.",
      "단어 리스트에서 단어를 하나씩 w에 꺼내며 반복해요.",
      "글자를 알파벳순으로 정렬해 만든 대표 키('ab', 'cd') 칸에 원래 단어를 담아요.",
      "같은 키끼리 묶인 묶음들만 꺼내 출력해요 → [['ab', 'ba'], ['cd']].",
    ],
  },
  heapq: {
    name: "heapq",
    when: "가장 작은 것을 계속 꺼낼 때. 넣고 빼기 O(log N). 최대 힙은 -를 붙여서",
    code: "import heapq\nh = []\nfor x in [5, 1, 4]:\n    heapq.heappush(h, x)\nprint(heapq.heappop(h), h[0])",
    output: "1 4\n",
    notes: [
      "가장 작은 값을 빠르게 꺼내는 힙(heapq) 도구를 불러와요.",
      "힙으로 쓸 빈 리스트 h를 만들어요.",
      "5, 1, 4를 하나씩 꺼내 x에 담으며 반복해요.",
      "h에 x를 넣어요. 넣을 때마다 가장 작은 값이 맨 앞(h[0])으로 올라와요.",
      "가장 작은 1을 꺼내고(heappop), 그다음 작은 값 h[0](4)을 출력해요.",
    ],
  },
  bisect: {
    name: "bisect",
    when: "정렬된 리스트에서 위치나 개수를 찾을 때. O(log N)",
    code: "from bisect import bisect_left, bisect_right\na = [1, 2, 2, 2, 5]\nprint(bisect_right(a, 2) - bisect_left(a, 2))",
    output: "3\n",
    notes: [
      "정렬된 리스트에서 값이 시작/끝나는 위치를 찾는 이분 탐색 도구를 불러와요.",
      "오름차순으로 정렬된 숫자 리스트 a를 준비해요.",
      "2가 끝나는 위치(4)에서 2가 시작하는 위치(1)를 빼서 2의 개수(3)를 출력해요.",
    ],
  },
};

const arrays: Lesson = {
  sheet: ["hash", "count", "prefix"],
  points: [
    "해시(dict · set)는 ‘본 적 있나?’, ‘몇 번 나왔나?’에 한 번에 답해요. 있는지만 궁금하면 set, 값이나 위치도 적어야 하면 dict, 개수를 세려면 Counter예요.",
    "자료가 10만 개일 때 이중 반복문은 100억 번이라 시간 초과예요(파이썬은 1초에 약 2,000만 번). 안쪽 반복이 하는 일이 ‘찾기’라면 set이나 dict에 묻는 한 줄로 바꿔요.",
    "무엇을 이름표(키)로 적을지가 풀이의 절반이에요. ‘같은 것으로 보고 싶은 것끼리 같아지는 값’을 이름표로 골라요.",
  ],
  triggers: [
    { sign: "합이 T인 두 수, 짝 찾기", use: "dict에 {값: 위치}, T - x 조회" },
    { sign: "몇 번 나왔는지, 가장 많이 나온", use: "Counter" },
    { sign: "중복, 있는지 없는지", use: "set" },
    { sign: "같은 종류끼리 묶기", use: "defaultdict(list) + 대표 키" },
    { sign: "합이 K인 연속 구간의 개수", use: "누적 합 + dict" },
  ],
  costs: [
    { what: "dict · set 조회, 추가, 삭제", time: "O(1) 평균", space: "O(N)" },
    { what: "리스트에서 x in a", time: "O(N)", space: "O(1)" },
    { what: "정렬", time: "O(N log N)", space: "O(N)" },
  ],
  pitfalls: [
    "리스트는 dict의 키가 될 수 없어요. tuple이나 문자열로 바꿔요.",
    "x in list를 반복문 안에 쓰면 O(N²)이에요. set으로 바꿔요.",
    "없는 키를 d[k]로 바로 읽으면 KeyError가 나요. d.get(k, 0)이나 defaultdict를 써요.",
  ],
};

const pointers: Lesson = {
  sheet: ["pointers"],
  points: [
    "두 손가락으로 두 자리를 짚고, 한 번 옮길 때마다 볼 필요 없는 짝을 한꺼번에 버려요.",
    "양 끝에서 모으기: 작은 수부터 줄 서 있어야 해요. 그래야 왼손을 옮기면 합이 커지고 오른손을 옮기면 작아진다는 게 확실해요.",
    "같은 방향으로 가기: 두 손가락이 모두 오른쪽으로 가며 그 사이를 봐요. 다음 장의 슬라이딩 윈도우가 이 방법이에요.",
  ],
  triggers: [
    { sign: "정렬된 배열 + 두 수의 합", use: "양 끝에서 시작, 합을 보고 한쪽만 이동" },
    { sign: "세 수의 합", use: "하나를 고정하고 나머지를 투 포인터로. O(N²)" },
    { sign: "앞뒤가 같은지", use: "양 끝에서 하나씩 비교" },
    { sign: "양수 배열 + 합이 M인 연속 구간", use: "같은 방향 투 포인터 (3장 슬라이딩 윈도우)" },
    { sign: "추가 메모리 O(1)", use: "dict 대신 정렬 + 투 포인터" },
  ],
  costs: [
    { what: "정렬된 입력을 훑기", time: "O(N)", space: "O(1)" },
    { what: "정렬부터 해야 할 때", time: "O(N log N)", space: "O(N)" },
    { what: "하나 고정 + 투 포인터", time: "O(N²)", space: "O(1)" },
  ],
  pitfalls: [
    "정렬되지 않은 배열에 쓰면 버리면 안 되는 후보를 버려요.",
    "while l < r인지 l <= r인지: 서로 다른 두 개를 골라야 하면 <예요.",
    "정렬이 필요한데 원래 인덱스를 출력해야 하면, 정렬 전에 (값, 원래 위치)로 묶어 두세요.",
  ],
};

const windows: Lesson = {
  sheet: ["window"],
  points: [
    "이어진 구간을 창문으로 봐요. 크기가 정해져 있으면 하나 넣고 하나 빼고, 정해져 있지 않으면 오른쪽을 늘리다가 조건에 따라 왼쪽을 당겨요.",
    "창의 왼쪽 끝도 오른쪽 끝도 뒤로 가지 않아요. 둘이 합쳐 많아야 2N번 움직이니 빨라요.",
    "창 안의 합, 개수, 글자 수는 들어온 것과 나간 것만 반영해 고쳐요. 매번 다시 계산하지 않아요.",
  ],
  triggers: [
    { sign: "길이가 K인 연속 구간의 최대 · 최소", use: "고정 창: 하나 넣고 하나 빼기" },
    { sign: "조건을 지키는 가장 긴 구간", use: "깨지는 동안 l 줄이기 → 그다음 답 갱신" },
    { sign: "조건을 만족하는 가장 짧은 구간", use: "만족하는 동안 답 갱신하며 l 줄이기" },
    { sign: "K개까지 허용", use: "창 안의 위반 수를 세고 K를 넘으면 줄이기" },
  ],
  costs: [
    { what: "고정 창 · 늘었다 주는 창", time: "O(N)", space: "O(1) ~ O(종류 수)" },
    { what: "창의 최댓값 (deque)", time: "O(N)", space: "O(K)" },
    { what: "구간을 모두 확인", time: "O(N²) 이상", space: "O(1)" },
  ],
  pitfalls: [
    "합 조건의 창은 수가 모두 양수일 때만 통해요. 음수가 있으면 누적 합 + dict를 써요.",
    "가장 긴 구간은 while 밖에서(조건 복구 후), 가장 짧은 구간은 while 안에서(조건 만족 중) 답을 갱신해요.",
    "창 안의 ‘종류 수’를 len(cnt)로 셀 때는 cnt[x]가 0이 되면 반드시 del cnt[x]로 지워야 해요.",
    "가장 짧은 구간은 답이 없는 경우를 따로 처리해요.",
  ],
};

/** Problems always go 쉬움 → 보통 → 어려움, so the last core problem (the boss) is one of the hardest. */
const topic = (t: Omit<Topic, "problems">): Topic => ({ ...t, more: byDifficulty(t.more), problems: byDifficulty(PROBLEMS_BY_TOPIC[t.id] ?? []) });

export const TOPICS: Topic[] = [
  topic({
    id: "arrays-hashing", order: 1, name: "Arrays & Hashing", ko: "배열 · 해시",
    summary: "dict와 set으로 ‘찾기’를 O(1)로 바꿔요. 코테에서 가장 많이 쓰는 도구예요.",
    parents: [], at: { row: 0, x: 50 }, lesson: arrays, weapons: ["Counter", "defaultdict"], viz: { kind: "anim", id: "2-2" }, visualgo: vis("hashtable", "해시 테이블"),
    warmups: [{ id: "c2-2", title: "개수 세기" }, { id: "c5-2", title: "해시: 찾기를 O(1)로" }, { id: "c3-2", title: "누적 합" }],
    more: [{ id: "p2-1", title: "모음 세기" }, { id: "p4-1", title: "수 찾기" }, { id: "p2-2", title: "가장 많이 쓴 단어" }, { id: "n1-2", title: "단어 빈도 리포트" }, { id: "m1-2", title: "애너그램 묶기" }, { id: "d5-3", title: "차이가 K인 쌍" }, { id: "d5-5", title: "합이 K인 연속 구간 개수" }],
    lectures: [
      { channel: "Michael Sambol", videoId: "knV86FlSXJ8", title: "Hash tables in 4 minutes", length: "3:52", note: "해시 테이블이 왜 O(1)인지, 충돌은 어떻게 푸는지" },
      { channel: "NeetCode", videoId: "KLlXCFG5TnA", title: "Two Sum (HashMap)", length: "8:26", note: "짝을 dict에서 찾는 기본 틀" },
      { channel: "NeetCode", videoId: "P6RZZMu_maU", title: "Longest Consecutive Sequence", length: "9:24", note: "set으로 묶음의 시작만 세기" },
      { channel: "Abdul Bari", videoId: "mFY0J5W8Udk", title: "Hashing Technique - Simplified", length: "17:04", note: "해시 함수와 충돌 처리를 깊게" },
    ],
  }),
  topic({
    id: "two-pointers", order: 2, name: "Two Pointers", ko: "투 포인터",
    summary: "위치 두 개를 움직이며 볼 필요 없는 후보를 버려요.",
    parents: ["arrays-hashing"], at: { row: 1, x: 33 }, lesson: pointers, weapons: [], viz: { kind: "pair" }, visualgo: vis("array", "배열"),
    warmups: [{ id: "c2-1", title: "문자열은 글자들의 줄" }, { id: "c3-3", title: "정렬 기준 만들기" }, { id: "c7-2", title: "투 포인터와 슬라이딩 윈도" }],
    more: [{ id: "p7-2", title: "합이 M인 구간 세기" }, { id: "d7-2", title: "합이 X인 두 수" }, { id: "q11", title: "세 용액 섞기" }],
    lectures: [
      { channel: "NeetCode", videoId: "jJXJ16kPFWg", title: "Valid Palindrome", length: "14:58", note: "양 끝에서 비교하는 가장 쉬운 형태" },
      { channel: "NeetCode", videoId: "cQ1Oz4ckceM", title: "Two Sum II", length: "8:18", note: "정렬된 배열에서 왜 한쪽을 버려도 되는지" },
      { channel: "NeetCode", videoId: "UuiTKBwPgAo", title: "Container with Most Water", length: "12:37", note: "낮은 벽을 옮기는 이유" },
    ],
  }),
  topic({
    id: "sliding-window", order: 3, name: "Sliding Window", ko: "슬라이딩 윈도우",
    summary: "연속 구간을 창으로 보고 늘렸다 줄여요. O(N²)이 O(N)이 돼요.",
    parents: ["two-pointers"], at: { row: 2, x: 17 }, lesson: windows, weapons: ["defaultdict", "deque"], viz: { kind: "window" }, visualgo: vis("array", "배열"),
    warmups: [{ id: "c7-2", title: "투 포인터와 슬라이딩 윈도" }, { id: "c3-2", title: "누적 합" }],
    more: [{ id: "p3-1", title: "연속 K일 최고 기온 합" }, { id: "d7-8", title: "가장 따뜻한 K일" }, { id: "d7-4", title: "글자 K종류 이하 최장 구간" }, { id: "m2-4", title: "가장 짧은 구간" }, { id: "d7-9", title: "창 안의 최댓값" }],
    lectures: [
      { channel: "NeetCode", videoId: "1pkOgXD63yU", title: "Best Time to Buy and Sell Stock", length: "8:46", note: "창의 두 끝을 처음 잡아 보기" },
      { channel: "NeetCode", videoId: "wiGpQwVHdE0", title: "Longest Substring Without Repeating Characters", length: "6:46", note: "조건이 깨지면 왼쪽을 줄이는 틀" },
      { channel: "NeetCode", videoId: "gqXU1UyA8pk", title: "Longest Repeating Character Replacement", length: "20:44", note: "K개까지 허용하는 창" },
    ],
  }),
  topic({
    id: "stack", order: 4, name: "Stack", ko: "스택 · 단조 스택",
    summary: "가장 최근 것부터 짝을 맞추거나, 다음에 나올 큰 수를 한 번에 찾아요.",
    parents: ["arrays-hashing"], at: { row: 1, x: 83 }, lesson: L.stack, weapons: ["deque"], viz: { kind: "anim", id: "5-3" }, visualgo: vis("list", "스택 · 큐"),
    warmups: [{ id: "c5-1", title: "스택: 마지막에 넣은 것부터" }, { id: "c5-3", title: "큐와 deque" }, { id: "c5-4", title: "단조 스택" }],
    more: [{ id: "p5-1", title: "잘못 부른 수 지우기" }, { id: "p5-3", title: "카드 버리기" }, { id: "d5-6", title: "괄호의 값" }, { id: "d5-1", title: "문자열 폭발" }, { id: "m2-3", title: "신호탑" }, { id: "d5-2", title: "히스토그램 속 가장 큰 직사각형" }],
    lectures: [
      { channel: "Michael Sambol", videoId: "KcT3aVgrrpU", title: "Stacks in 3 minutes", length: "2:59", note: "push와 pop을 그림으로" },
      { channel: "NeetCode", videoId: "WTzjTskDFMg", title: "Valid Parentheses", length: "10:43", note: "괄호 짝 맞추기" },
      { channel: "NeetCode", videoId: "cTBiBSnjO3c", title: "Daily Temperatures (Monotonic Stack)", length: "11:52", note: "단조 스택으로 다음 큰 값 찾기" },
    ],
  }),
  topic({
    id: "binary-search", order: 5, name: "Binary Search", ko: "이분 탐색 · 파라메트릭 서치",
    summary: "후보를 반씩 버려요. 답 자체를 이분 탐색하는 문제가 국내 코테에 자주 나와요.",
    parents: ["two-pointers"], at: { row: 2, x: 50 }, lesson: L.binary, weapons: ["bisect"], viz: { kind: "anim", id: "4-2" }, visualgo: vis("array", "배열과 이분 탐색"),
    warmups: [{ id: "c4-1", title: "반씩 줄이는 탐색" }, { id: "c4-2", title: "bisect로 위치와 개수 찾기" }, { id: "c4-3", title: "답을 이분 탐색하기" }],
    more: [{ id: "d4-1", title: "숫자 카드 몇 장" }, { id: "d4-2", title: "나무 자르기" }, { id: "d4-3", title: "입국 심사" }, { id: "m1-4", title: "와이파이 공유기" }],
    lectures: [
      { channel: "Michael Sambol", videoId: "fDKIpRe8GW4", title: "Binary search in 4 minutes", length: "4:00", note: "반씩 버리는 과정을 빠르게" },
      { channel: "Abdul Bari", videoId: "C2apEw9pgtw", title: "Binary Search Iterative Method", length: "19:36", note: "low, high, mid의 움직임과 O(log N)인 이유" },
      { channel: "NeetCode", videoId: "U2SozAs9RzA", title: "Koko Eating Bananas", length: "15:12", note: "답을 이분 탐색하는 파라메트릭 서치" },
    ],
  }),
  topic({
    id: "heap", order: 6, name: "Heap / Priority Queue", ko: "힙 · 우선순위 큐",
    summary: "가장 작은(큰) 것을 계속 꺼내야 할 때 써요.",
    parents: ["stack"], at: { row: 2, x: 83 }, lesson: L.heap, weapons: ["heapq"], viz: { kind: "anim", id: "7-3" }, visualgo: vis("heap", "이진 힙"),
    warmups: [{ id: "c7-3", title: "우선순위 큐 (heapq)" }],
    more: [{ id: "p7-3", title: "최소 힙 명령" }, { id: "d7-6", title: "마감 있는 과제 고르기" }, { id: "d7-1", title: "보석 가방 채우기" }, { id: "q05", title: "중앙값 합계" }],
    lectures: [
      { channel: "Michael Sambol", videoId: "0wPlzMU-k00", title: "Heaps in 3 minutes — Intro", length: "3:29", note: "힙의 모양과 배열로 저장하는 법" },
      { channel: "NeetCode", videoId: "hOjcdrqMoQ8", title: "Kth Largest Element in a Stream", length: "11:18", note: "크기 K인 힙 유지하기" },
      { channel: "Abdul Bari", videoId: "HqPJF2L5h9U", title: "Heap - Heap Sort - Heapify - Priority Queues", length: "51:08", note: "넣고 빼는 비용이 O(log N)인 이유" },
    ],
  }),
  topic({
    id: "graphs", order: 7, name: "Graphs", ko: "그래프 · DFS/BFS",
    summary: "격자 탐색이 핵심이에요. 최단 거리는 BFS, 연결된 덩어리는 DFS · BFS 둘 다 돼요.",
    parents: ["binary-search"], at: { row: 3, x: 33 }, lesson: L.graphs, weapons: ["deque", "defaultdict"], viz: { kind: "grid" }, visualgo: vis("dfsbfs", "DFS · BFS"),
    warmups: [{ id: "c8-1", title: "그래프를 코드로 옮기기" }, { id: "c8-2", title: "BFS: 가까운 곳부터" }, { id: "c8-3", title: "DFS와 연결 요소" }, { id: "c8-4", title: "BFS 응용: 여러 출발점과 상태" }],
    more: [{ id: "p8-1", title: "1번 정점에서의 거리" }, { id: "p8-2", title: "연결 요소의 개수" }, { id: "d8-1", title: "단지 번호 붙이기" }, { id: "m1-3", title: "열람실 탈출" }, { id: "q06", title: "섬 지도" }, { id: "h1-5", title: "불길 속 탈출" }],
    lectures: [
      { channel: "Michael Sambol", videoId: "HZ5YTanv5QE", title: "Breadth-first search in 4 minutes", length: "3:59", note: "큐가 어떻게 바뀌는지" },
      { channel: "Michael Sambol", videoId: "Urx87-NMm6c", title: "Depth-first search in 4 minutes", length: "4:01", note: "BFS와 순서 비교하기" },
      { channel: "NeetCode", videoId: "pV2kpPD66nE", title: "Number of Islands", length: "11:41", note: "격자 탐색의 기본 틀" },
      { channel: "Abdul Bari", videoId: "pcKY4hjDrxk", title: "Graph Traversals - BFS & DFS", length: "18:31", note: "두 탐색의 원리를 차근차근" },
    ],
  }),
  topic({
    id: "backtracking", order: 8, name: "Backtracking", ko: "백트래킹",
    summary: "하나 고르고, 들어가고, 되돌려요. 안 되는 길은 일찍 그만둬요.",
    parents: ["binary-search"], at: { row: 3, x: 67 }, lesson: L.backtracking, weapons: [], viz: { kind: "anim", id: "6-1" }, visualgo: vis("recursion", "재귀 트리"),
    warmups: [{ id: "c6-1", title: "경우의 수 세어 보기" }, { id: "c6-2", title: "재귀로 고르기 / 안 고르기" }, { id: "c6-3", title: "백트래킹: 안 되면 되돌아가기" }],
    more: [{ id: "p6-1", title: "블랙잭" }, { id: "p6-2", title: "N과 M: 조합 출력" }, { id: "d6-4", title: "비밀번호 후보 만들기" }, { id: "d6-7", title: "올바른 괄호 모두 만들기" }, { id: "d6-1", title: "연산자 끼워 넣기" }, { id: "n1-6", title: "카드 K장 고르기" }],
    lectures: [
      { channel: "Abdul Bari", videoId: "DKCbsiDBN6c", title: "Introduction to Backtracking", length: "8:15", note: "상태 트리와 가지치기의 뜻" },
      { channel: "NeetCode", videoId: "REOH22Xwdkk", title: "Subsets", length: "8:47", note: "고르고, 들어가고, 되돌리는 틀" },
      { channel: "Abdul Bari", videoId: "xFv_Hl4B83A", title: "N Queens Problem using Backtracking", length: "13:41", note: "안 되는 자리를 일찍 거르기" },
    ],
  }),
  topic({
    id: "dp", order: 9, name: "1-D & 2-D DP", ko: "동적 계획법",
    summary: "작은 답을 적어 두고 다시 써요. 상태와 점화식을 먼저 말로 적어요.",
    parents: ["graphs", "backtracking"], at: { row: 4, x: 50 }, lesson: L.dp, weapons: [], viz: { kind: "anim", id: "9-1" }, visualgo: vis("recursion", "재귀와 메모이제이션"),
    warmups: [{ id: "c9-1", title: "DP: 같은 계산을 두 번 하지 않기" }, { id: "c9-2", title: "점화식 세우는 4단계" }, { id: "c9-3", title: "배낭 DP: 넣을까 말까" }, { id: "c9-4", title: "2차원 DP: 표 채우기" }],
    more: [{ id: "p9-1", title: "1, 2, 3 더하기" }, { id: "p9-2", title: "막힌 칸이 있는 격자 경로" }, { id: "d9-1", title: "계단 오르기 (세 칸 연속 금지)" }, { id: "d9-2", title: "숫자 삼각형 내려가기" }, { id: "m1-5", title: "출장 가방 싸기" }, { id: "h1-6", title: "글자 고치기 (편집 거리)" }],
    lectures: [
      { channel: "NeetCode", videoId: "mBNrRy2_hVs", title: "Top 5 Dynamic Programming Patterns", length: "28:39", note: "자주 나오는 DP 유형 다섯 가지" },
      { channel: "Abdul Bari", videoId: "5dRGRueKU3M", title: "Principle of Optimality - Dynamic Programming introduction", length: "14:52", note: "메모이제이션과 표 채우기의 차이" },
      { channel: "Abdul Bari", videoId: "nLmhmB6NzcM", title: "0/1 Knapsack - Two Methods", length: "28:24", note: "배낭 표를 손으로 채우기" },
      { channel: "Abdul Bari", videoId: "sSno9rV8Rhg", title: "Longest Common Subsequence (LCS)", length: "23:35", note: "문자열 두 개의 2차원 DP" },
    ],
  }),
  topic({
    id: "greedy", order: 10, name: "Greedy", ko: "그리디",
    summary: "지금 가장 좋은 선택이 끝까지 좋은지 확인해요. 대개 정렬로 시작해요.",
    parents: ["heap"], at: { row: 4, x: 83 }, lesson: L.greedy, weapons: ["heapq"], viz: { kind: "anim", id: "7-1" }, visualgo: vis("sorting", "정렬"),
    warmups: [{ id: "c7-1", title: "그리디: 지금 최선이 정답일 때" }, { id: "c3-3", title: "정렬 기준 만들기" }],
    more: [{ id: "p7-1", title: "동전 최소 개수" }, { id: "d7-3", title: "가장 싸게 주유하기" }, { id: "q10", title: "풍선 터뜨리기" }, { id: "d7-7", title: "수 묶어서 최대 합" }, { id: "h1-3", title: "강연 일정 짜기" }],
    lectures: [
      { channel: "Abdul Bari", videoId: "ARvQcqJ_-NY", title: "Greedy Method - Introduction", length: "12:02", note: "그리디가 통하는 문제의 조건" },
      { channel: "Abdul Bari", videoId: "zPtI8q9gvX8", title: "Job Sequencing with Deadlines", length: "13:29", note: "마감이 있는 일 고르기" },
      { channel: "NeetCode", videoId: "lJwbPZGo05A", title: "Gas Station", length: "15:47", note: "한 번 훑어 답을 정하는 이유" },
    ],
  }),
  topic({
    id: "korean-tests", order: 11, name: "Implementation", ko: "국내 코테 특화 · 구현",
    summary: "긴 지문을 그대로 코드로 옮겨요. 시뮬레이션과 문자열 파싱이 중심이에요.",
    parents: ["dp", "greedy"], at: { row: 5, x: 67 }, lesson: L.korean, weapons: ["deque", "Counter"], viz: { kind: "anim", id: "2-3" },
    warmups: [{ id: "c1-1", title: "문장을 코드로 옮기기" }, { id: "c2-3", title: "시뮬레이션: 규칙을 그대로 옮기기" }, { id: "c3-5", title: "종합 복습 1: 제약 보고 방법 고르기" }],
    more: [{ id: "p2-3", title: "상하좌우 이동" }, { id: "p2-4", title: "출입 기록 정리하기" }, { id: "m1-1", title: "열람실 좌석 요금" }, { id: "m2-1", title: "청소 로봇" }, { id: "d2-4", title: "태그는 두고 단어 뒤집기" }, { id: "d2-5", title: "접속 로그 집계" }, { id: "h1-1", title: "구슬 기울이기" }],
    lectures: [
      { channel: "NeetCode", videoId: "0K_eZGS5NsU", title: "Python for Coding Interviews - Everything you need to Know", length: "26:18", note: "구현에 쓰는 파이썬 문법 한 번에 훑기" },
      { channel: "NeetCode", videoId: "BJnMZNwUk1M", title: "Spiral Matrix", length: "16:46", note: "격자 경계를 줄이며 도는 시뮬레이션" },
      { channel: "NeetCode", videoId: "fMSJSS7eO1w", title: "Rotate Image", length: "15:46", note: "2차원 배열 돌리기" },
    ],
  }),
  topic({
    id: "advanced-graphs", order: 0, name: "Advanced Graphs", ko: "그래프 심화", optional: true,
    summary: "중요도 낮음 · 여유 있을 때만 보세요. 다익스트라·위상 정렬·MST는 1~11장을 끝낸 뒤 2차 고난도 대비로 봐요.",
    parents: [], lesson: null, weapons: ["heapq", "deque"], viz: { kind: "anim", id: "10-1" }, visualgo: vis("sssp", "최단 경로"),
    warmups: [{ id: "c10-1", title: "다익스트라: 가중치가 있는 최단 거리" }, { id: "c10-2", title: "위상 정렬: 순서가 있는 일" }, { id: "c10-3", title: "유니온 파인드와 최소 스패닝 트리" }],
    more: [{ id: "p10-1", title: "집합 합치기와 확인" }, { id: "q17", title: "두 곳 들르기" }, { id: "d10-3", title: "사전 순으로 가장 빠른 작업 순서" }, { id: "m2-5", title: "도로 정비" }, { id: "d10-6", title: "처음 고리가 생긴 순간" }],
    lectures: [
      { channel: "Michael Sambol", videoId: "_lHSawdgXpI", title: "Dijkstra's algorithm in 3 minutes", length: "2:46", note: "거리 표가 바뀌는 과정" },
      { channel: "Abdul Bari", videoId: "XB4MIexjvY0", title: "Dijkstra Algorithm - Single Source Shortest Path", length: "18:35", note: "음수 간선에서 왜 틀리는지까지" },
      { channel: "Abdul Bari", videoId: "4ZlRH0eK-qQ", title: "Prims and Kruskals Algorithms", length: "20:12", note: "최소 스패닝 트리 두 가지 방법" },
      { channel: "NeetCode", videoId: "Akt3glAwyfY", title: "Course Schedule II - Topological Sort", length: "17:09", note: "위상 정렬로 순서 정하기" },
    ],
  }),
];

export const MAIN_TOPICS = TOPICS.filter((t) => !t.optional);
export const OPTIONAL_TOPICS = TOPICS.filter((t) => t.optional);

/** Every core problem in study order. */
export const TRAIN_PROBLEMS: Problem[] = TOPICS.flatMap((t) => t.problems);

export const lectureUrl = (l: Lecture) => `https://www.youtube.com/watch?v=${l.videoId}`;

export const getTopic = (id: string) => TOPICS.find((t) => t.id === id);
export const getTrainProblem = (id: string) => TRAIN_PROBLEMS.find((p) => p.id === id);

export const trainHref = (id: string) => `/dsa/train/${id}`;
export const topicHref = (id: string) => `/dsa/topic/${id}`;
/** Stored in `AlgoProgress.lessons` once the learner finishes reading a topic's concept card. */
export const topicLearnKey = (id: string) => `topic:${id}`;
/** The final core problem of a chapter acts as its boss. */
export const topicBoss = (t: Topic): Problem | undefined => t.problems.at(-1);
/** A chapter is mastered once its boss problem is solved. */
export const isTopicMastered = (t: Topic, p: Pick<TrainProgress, "trainSolved">): boolean => {
  const boss = topicBoss(t);
  return !!boss && p.trainSolved.includes(boss.id);
};
/** `Topic.more` holds practices (p…), drills (d…) and mock problems. */
const isPractice = (id: string) => /^p\d/.test(id);
export const moreHref = (id: string) => (isPractice(id) ? `/dsa/practice/${id}` : /^d\d/.test(id) ? `/dsa/drill/${id}` : `/dsa/mock/${id}`);
export const isMoreDone = (id: string, p: Pick<TrainProgress, "basics" | "mockSolved">) => (isPractice(id) ? p.basics.includes(id) : p.mockSolved.includes(`mock:${id}`));

export interface TrainProgress {
  trainSolved: readonly string[];
  /** Passed practices. */
  basics: readonly string[];
  /** Solved drills and mock problems, as "mock:<id>". */
  mockSolved: readonly string[];
}

/** Core problems and the same-pattern ones both count towards the bar. */
export function topicProgress(t: Topic, p: TrainProgress): { done: number; total: number } {
  const done = t.problems.filter((x) => p.trainSolved.includes(x.id)).length + t.more.filter((x) => isMoreDone(x.id, p)).length;
  return { done, total: t.problems.length + t.more.length };
}

/** The next core problem not solved yet, after `from` if given (then from the top). */
export function nextTrain(p: Pick<TrainProgress, "trainSolved">, from?: string): Problem | undefined {
  const i = from ? TRAIN_PROBLEMS.findIndex((x) => x.id === from) + 1 : 0;
  return [...TRAIN_PROBLEMS.slice(i), ...TRAIN_PROBLEMS.slice(0, i)].find((x) => x.id !== from && !p.trainSolved.includes(x.id));
}
