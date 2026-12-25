/**
 * Chapter "시간 복잡도" of the Python cheatsheet: only what
 * https://www.bigocheatsheet.com/ lists (growth rates, data structure
 * operations, array sorting). `top` marks what coding tests need first.
 */
export const BIG_O_SOURCE = "https://www.bigocheatsheet.com/";

/** Fastest first. `tone`: 0 fast, 1 fine, 2 slow. */
export const BIG_O_SCALE: { o: string; name: string; when: string; tone: 0 | 1 | 2 }[] = [
  { o: "O(1)", name: "상수", when: "N이 커져도 그대로", tone: 0 },
  { o: "O(log N)", name: "로그", when: "매번 반으로 줄이기", tone: 0 },
  { o: "O(N)", name: "선형", when: "한 번 훑기", tone: 1 },
  { o: "O(N log N)", name: "선형 로그", when: "빠른 정렬", tone: 1 },
  { o: "O(N²)", name: "제곱", when: "이중 반복문", tone: 2 },
  { o: "O(2ᴺ)", name: "지수", when: "부분집합 전부", tone: 2 },
  { o: "O(N!)", name: "팩토리얼", when: "순서 전부", tone: 2 },
];

/** Average cost, or [average, worst] when the worst case is slower. "–": not supported. */
export type Cost = string | [average: string, worst: string];
export interface StructureCost {
  name: string;
  en: string;
  access: Cost;
  search: Cost;
  insert: Cost;
  remove: Cost;
  space: string;
  top?: boolean;
}

const LOG: Cost = "O(log N)";
const LOG_N: Cost = ["O(log N)", "O(N)"];
const ends = { access: "O(N)", search: "O(N)", insert: "O(1)", remove: "O(1)", space: "O(N)" };
const balanced = { access: LOG, search: LOG, insert: LOG, remove: LOG, space: "O(N)" };
const tree = { access: LOG_N, search: LOG_N, insert: LOG_N, remove: LOG_N, space: "O(N)" };

export const STRUCTURES: StructureCost[] = [
  { name: "배열 (list)", en: "Array", access: "O(1)", search: "O(N)", insert: "O(N)", remove: "O(N)", space: "O(N)", top: true },
  { name: "스택", en: "Stack", ...ends, top: true },
  { name: "큐 (deque)", en: "Queue", ...ends, top: true },
  { name: "해시 테이블 (dict · set)", en: "Hash Table", access: "–", search: ["O(1)", "O(N)"], insert: ["O(1)", "O(N)"], remove: ["O(1)", "O(N)"], space: "O(N)", top: true },
  { name: "단일 연결 리스트", en: "Singly-Linked List", ...ends },
  { name: "이중 연결 리스트", en: "Doubly-Linked List", ...ends },
  { name: "이진 탐색 트리", en: "Binary Search Tree", ...tree, top: true },
  { name: "AVL 트리", en: "AVL Tree", ...balanced },
  { name: "레드-블랙 트리", en: "Red-Black Tree", ...balanced },
  { name: "B-트리", en: "B-Tree", ...balanced },
  { name: "스플레이 트리", en: "Splay Tree", ...balanced, access: "–" },
  { name: "카르테시안 트리", en: "Cartesian Tree", ...tree, access: "–" },
  { name: "KD 트리", en: "KD Tree", ...tree },
  { name: "스킵 리스트", en: "Skip List", ...tree, space: "O(N log N)" },
];

export interface SortCost {
  name: string;
  en: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  top?: boolean;
}

const NLOG = "O(N log N)";
const SQ = "O(N²)";
export const SORTS: SortCost[] = [
  { name: "팀 정렬 (파이썬 sort)", en: "Timsort", best: "O(N)", average: NLOG, worst: NLOG, space: "O(N)", top: true },
  { name: "퀵 정렬", en: "Quicksort", best: NLOG, average: NLOG, worst: SQ, space: "O(log N)", top: true },
  { name: "병합 정렬", en: "Mergesort", best: NLOG, average: NLOG, worst: NLOG, space: "O(N)", top: true },
  { name: "힙 정렬", en: "Heapsort", best: NLOG, average: NLOG, worst: NLOG, space: "O(1)", top: true },
  { name: "버블 정렬", en: "Bubble Sort", best: "O(N)", average: SQ, worst: SQ, space: "O(1)", top: true },
  { name: "삽입 정렬", en: "Insertion Sort", best: "O(N)", average: SQ, worst: SQ, space: "O(1)", top: true },
  { name: "선택 정렬", en: "Selection Sort", best: SQ, average: SQ, worst: SQ, space: "O(1)", top: true },
  { name: "계수 정렬", en: "Counting Sort", best: "O(N + K)", average: "O(N + K)", worst: "O(N + K)", space: "O(K)", top: true },
  { name: "기수 정렬", en: "Radix Sort", best: "O(NK)", average: "O(NK)", worst: "O(NK)", space: "O(N + K)" },
  { name: "버킷 정렬", en: "Bucket Sort", best: "O(N + K)", average: "O(N + K)", worst: SQ, space: "O(N)" },
  { name: "트리 정렬", en: "Tree Sort", best: NLOG, average: NLOG, worst: SQ, space: "O(N)" },
  { name: "셸 정렬", en: "Shell Sort", best: NLOG, average: "O(N (log N)²)", worst: "O(N (log N)²)", space: "O(1)" },
  { name: "큐브 정렬", en: "Cubesort", best: "O(N)", average: NLOG, worst: NLOG, space: "O(N)" },
];
