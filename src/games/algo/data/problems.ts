/** Core problems of the roadmap, by topic. Answers are checked against `solve` with real Python by `npm run verify:algo`. */
import { lines, rng } from "../util";
import { FAST, boj, lc, nums, pg } from "./kit";
import { BACKTRACKING, GRAPHS } from "./problems7to9";
import { BINARY, HEAPS, STACKS } from "./problems4to6";
import { DP, GREEDY, KOREAN } from "./problems10to12";
import type { Problem } from "./schema";

/**
 * n numbers where exactly one pair adds up to the target: the pair is 1 mod 3,
 * everything else a multiple of 3, so no other pair can be 2 mod 3.
 */
function onePair(r: ReturnType<typeof rng>, n: number, span: number) {
  const a = Array.from({ length: n - 2 }, () => 3 * r.int(-span, span));
  const x = 3 * r.int(-span, span) + 1;
  const y = r.int(0, 3) === 0 ? x : 3 * r.int(-span, span) + 1;
  a.splice(r.int(0, a.length), 0, x);
  a.splice(r.int(0, a.length), 0, y);
  return { a, t: x + y };
}

const ARRAYS: Problem[] = [
  {
    id: "two-sum",
    topic: "arrays-hashing",
    title: "합이 목표인 두 수",
    original: "Two Sum",
    difficulty: "쉬움",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("two-sum", "1. Two Sum"), boj(3273, "3273 두 수의 합")],
    statement: ["수 N개와 목표 T가 주어져요. 더해서 T가 되는 서로 다른 두 위치를 찾으세요.", "답이 되는 쌍은 정확히 하나예요. 위치는 0부터 세요."],
    input: ["첫째 줄에 N과 T", "둘째 줄에 수 N개"],
    output: ["두 위치를 작은 것부터 공백으로 구분해 출력"],
    constraints: ["2 ≤ N ≤ 100,000", "수와 T의 절댓값은 10억 이하"],
    examples: [
      { input: "4 9\n2 7 11 15\n", output: "0 1", note: "2 + 7 = 9" },
      { input: "3 6\n3 1 3\n", output: "0 2", note: "같은 값이 두 번 나올 수 있어요. 한 위치를 두 번 쓰면 안 돼요." },
    ],
    trigger: "‘더해서 T가 되는 짝’ + N이 10만. 짝을 다시 훑지 말고, 지금까지 본 수를 딕셔너리에 적어 두고 바로 찾아요.",
    pseudocode: "seen = {값: 위치}\n각 x를 보며 T - x가 seen에 있으면 두 위치 출력\n없으면 seen[x] = i",
    video: "NeetCode Two Sum python",
    starter: FAST,
    answer: `${FAST}n, t = map(int, input().split())
a = list(map(int, input().split()))
seen = {}
for i, x in enumerate(a):
    if t - x in seen:
        print(seen[t - x], i)
        break
    seen[x] = i
`,
    explain: [
      "두 수를 모두 짝지으면 N²/2 = 50억 번이라 시간 초과예요.",
      "x를 볼 때 필요한 짝은 T - x 하나로 정해져요. 앞에서 본 수를 딕셔너리에 넣어 두면 짝이 있는지 O(1)에 알 수 있어요.",
      "먼저 찾고 나중에 넣는 순서라서 같은 위치를 두 번 쓰는 일이 없어요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["seen[x] = i를 먼저 하면 T가 6일 때 3 하나로 0 0을 출력해요.", "리스트에서 T - x in a로 찾으면 한 번에 O(N)이라 전체가 O(N²)이에요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1001);
      const make = (n: number, span: number) => {
        const { a, t } = onePair(r, n, span);
        return `${n} ${t}\n${a.join(" ")}\n`;
      };
      return ["2 0\n-5 5\n", ...Array.from({ length: 8 }, () => make(r.int(2, 9), 8)), make(100_000, 1000), make(100_000, 150_000_000)];
    },
    solve: (input) => {
      const [h, l] = lines(input);
      const t = nums(h)[1];
      const at = new Map<number, number>();
      const a = nums(l);
      for (let i = 0; i < a.length; i++) {
        const j = at.get(t - a[i]);
        if (j !== undefined) return `${j} ${i}`;
        at.set(a[i], i);
      }
      return "";
    },
  },
  {
    id: "unfinished-runner",
    topic: "arrays-hashing",
    title: "들어오지 못한 한 사람",
    original: "완주하지 못한 선수",
    difficulty: "쉬움",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(42576, "완주하지 못한 선수", "원문"), pg(1845, "폰켓몬"), pg(42578, "의상")],
    statement: ["N명이 달리기에 나가 한 명만 빼고 모두 들어왔어요. 참가자 이름과 들어온 사람 이름을 보고, 들어오지 못한 사람을 찾으세요.", "이름이 같은 사람이 있을 수 있어요."],
    input: ["첫째 줄에 N", "다음 N줄에 참가자 이름", "다음 N - 1줄에 들어온 사람 이름"],
    output: ["들어오지 못한 사람의 이름"],
    constraints: ["1 ≤ N ≤ 100,000", "이름은 알파벳 소문자 1~20자"],
    examples: [
      { input: "3\nmina\njun\nsora\nsora\nmina\n", output: "jun" },
      { input: "4\nkim\nlee\nkim\npark\npark\nkim\nlee\n", output: "kim", note: "kim이 두 명인데 한 명만 들어왔어요." },
    ],
    trigger: "‘이름이 같은 사람이 있을 수 있다’ = 있는지가 아니라 몇 번인지. set이 아니라 Counter예요.",
    pseudocode: "cnt = Counter(참가자)\n들어온 이름마다 cnt[이름] -= 1\ncnt가 1로 남은 이름을 출력",
    video: "프로그래머스 완주하지 못한 선수 파이썬 풀이",
    starter: FAST,
    answer: `import sys
from collections import Counter
input = sys.stdin.readline

n = int(input())
cnt = Counter(input().strip() for _ in range(n))
for _ in range(n - 1):
    cnt[input().strip()] -= 1
for name, c in cnt.items():
    if c > 0:
        print(name)
`,
    explain: [
      "들어온 사람마다 참가자 리스트에서 찾아 지우면 한 번에 O(N), 전체 O(N²)이에요.",
      "이름마다 몇 명인지 세고, 들어온 만큼 빼면 딱 한 명만 1로 남아요.",
      "Counter끼리 바로 빼서 (Counter(참가자) - Counter(들어온 사람))으로 구해도 돼요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["set 차집합은 동명이인을 놓쳐요. 두 번째 예제에서 아무도 남지 않아요.", "readline은 줄 끝의 \\n까지 읽어요. strip()을 빼먹으면 마지막 줄 이름만 다르게 읽힐 수 있어요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1002);
      const make = (n: number, len: number, abc: string) => {
        const names = Array.from({ length: n }, () => r.word(1, len, abc));
        const done = names.map((s) => [r.next(), s] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
        done.pop();
        return `${[n, ...names, ...done].join("\n")}\n`;
      };
      return ["1\nmina\n", ...Array.from({ length: 8 }, () => make(r.int(1, 9), 2, "ab")), make(100_000, 3, "abcdef"), make(100_000, 20, "abcdefghij")];
    },
    solve: (input) => {
      const [n, ...rest] = lines(input);
      const c = new Map<string, number>();
      rest.forEach((s, i) => c.set(s, (c.get(s) ?? 0) + (i < Number(n) ? 1 : -1)));
      return [...c].find(([, k]) => k > 0)![0];
    },
  },
  {
    id: "longest-consecutive",
    topic: "arrays-hashing",
    title: "가장 긴 연속된 수",
    original: "Longest Consecutive Sequence",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("longest-consecutive-sequence", "128. Longest Consecutive Sequence")],
    statement: ["수 N개가 섞여 있어요. 골라서 줄 세웠을 때 1씩 커지는 가장 긴 묶음의 길이를 구하세요.", "예를 들어 100, 4, 200, 1, 3, 2에서는 1, 2, 3, 4를 골라 4예요. 정렬 없이 O(N)에 풀어 보세요."],
    input: ["첫째 줄에 N", "둘째 줄에 수 N개"],
    output: ["가장 긴 묶음의 길이"],
    constraints: ["1 ≤ N ≤ 100,000", "수의 절댓값은 10억 이하"],
    examples: [
      { input: "6\n100 4 200 1 3 2\n", output: "4" },
      { input: "5\n1 2 2 3 7\n", output: "3", note: "같은 수는 한 번만 세요." },
    ],
    trigger: "‘x + 1이 있나?’를 계속 묻는 문제. 있는지 묻기 = set.",
    pseudocode: "s = set(수들)\nx - 1이 s에 없는 x만 묶음의 시작\n시작부터 x + 1, x + 2 …가 있는 동안 세기",
    video: "NeetCode Longest Consecutive Sequence python",
    starter: FAST,
    answer: `${FAST}n = int(input())
s = set(map(int, input().split()))
best = 0
for x in s:
    if x - 1 not in s:
        y = x
        while y + 1 in s:
            y += 1
        best = max(best, y - x + 1)
print(best)
`,
    explain: [
      "모든 수에서 시작해 세어 보면 1, 2, …, N이 들어올 때 O(N²)이에요.",
      "x - 1이 있으면 x는 묶음의 중간이니 건너뛰어요. 묶음의 첫 수에서만 세면 각 수를 많아야 두 번 봐요.",
      "그래서 while이 for 안에 있어도 전체는 O(N)이에요. 정렬(O(N log N))로도 통과할 수 있지만, ‘시작점만 골라 세기’ 해시 발상은 더 빠르고 응용이 많아요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["if x - 1 not in s를 빼면 답은 맞지만 시간 초과예요.", "리스트를 돌면 같은 시작 수가 여러 번 나와 느려질 수 있어요. set을 돌아요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1003);
      const make = (a: number[]) => `${a.length}\n${a.join(" ")}\n`;
      const shuffled = (n: number) => Array.from({ length: n }, (_, i) => [r.next(), i - 40_000] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
      return [
        "1\n-7\n",
        "4\n5 5 5 5\n",
        ...Array.from({ length: 8 }, () => make(Array.from({ length: r.int(1, 10) }, () => r.int(-6, 6)))),
        make(shuffled(100_000)),
        make(Array.from({ length: 100_000 }, () => r.int(-120_000, 120_000))),
      ];
    },
    solve: (input) => {
      const a = [...new Set(nums(lines(input)[1]))].sort((x, y) => x - y);
      let best = 1;
      for (let i = 1, run = 1; i < a.length; i++) {
        run = a[i] === a[i - 1] + 1 ? run + 1 : 1;
        best = Math.max(best, run);
      }
      return String(best);
    },
  },
];

const POINTERS: Problem[] = [
  {
    id: "valid-palindrome",
    topic: "two-pointers",
    title: "기호를 무시한 회문",
    original: "Valid Palindrome",
    difficulty: "쉬움",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("valid-palindrome", "125. Valid Palindrome"), boj(10988, "10988 팰린드롬인지 확인하기")],
    statement: ["한 줄짜리 문장이 주어져요. 알파벳과 숫자만 남기고 대소문자를 무시했을 때, 앞에서 읽으나 뒤에서 읽으나 같으면 YES, 아니면 NO를 출력하세요.", "남는 글자가 하나도 없으면 YES예요."],
    input: ["첫째 줄에 문장 (영문자, 숫자, 공백, 기호)"],
    output: ["YES 또는 NO"],
    constraints: ["1 ≤ 문장 길이 ≤ 200,000"],
    examples: [
      { input: "Was it a car, or a cat I saw?\n", output: "YES" },
      { input: "race a car\n", output: "NO" },
    ],
    trigger: "‘앞뒤가 같다’ = 양 끝에서 하나씩 비교. 포인터 둘이 가운데로 모여요.",
    pseudocode: "l, r = 양 끝\n기호면 그쪽 포인터만 한 칸 안으로\n글자가 다르면 NO, 같으면 둘 다 안으로",
    video: "NeetCode Valid Palindrome python",
    starter: FAST,
    answer: `${FAST}s = input().rstrip("\\n")
l, r = 0, len(s) - 1
ok = True
while l < r:
    if not s[l].isalnum():
        l += 1
    elif not s[r].isalnum():
        r -= 1
    elif s[l].lower() != s[r].lower():
        ok = False
        break
    else:
        l += 1
        r -= 1
print("YES" if ok else "NO")
`,
    explain: [
      "l과 r이 양 끝에서 시작해 만날 때까지 움직여요. 매번 적어도 한 칸 줄어드니 O(N)이에요.",
      "기호를 만나면 그쪽만 움직이고 다음 바퀴에서 다시 확인해요. 이렇게 하면 범위를 벗어날 걱정이 없어요.",
      "t = [c.lower() for c in s if c.isalnum()]를 만든 뒤 t == t[::-1]로 비교해도 O(N)이에요. 대신 메모리를 O(N) 써요.",
    ],
    complexity: { time: "O(N)", space: "O(1) (입력 제외)" },
    pitfalls: ["기호를 건너뛰는 while 안에도 l < r 조건이 없으면 기호만 있는 문장에서 IndexError가 나요.", "isalpha()는 숫자를 버려요. 숫자도 남겨야 하니 isalnum()이에요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1004);
      const noise = ".,!? -";
      const make = (n: number, abc: string, sure: boolean) => {
        const half = Array.from({ length: n }, () => r.pick([...abc]));
        const body = sure || r.int(0, 1) ? [...half, ...[...half].reverse()] : [...half, ...Array.from({ length: n }, () => r.pick([...abc]))];
        return `x${body.map((c) => (r.int(0, 3) ? "" : r.pick([...noise])) + (r.int(0, 1) ? c.toUpperCase() : c)).join("")}X\n`;
      };
      const long = make(80_000, "abc012", true);
      const mid = long.length >> 1;
      return ["?!\n", "0P\n", "a.\n", "...a\n", ...Array.from({ length: 8 }, () => make(r.int(1, 3), "ab1", false)), long, `${long.slice(0, mid)}zq${long.slice(mid)}`];
    },
    solve: (input) => {
      const t = [...input.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()];
      return t.join("") === [...t].reverse().join("") ? "YES" : "NO";
    },
  },
  {
    id: "two-sum-sorted",
    topic: "two-pointers",
    title: "정렬된 수에서 두 수 찾기",
    original: "Two Sum II",
    difficulty: "보통",
    badges: ["NeetCode 150"],
    links: [lc("two-sum-ii-input-array-is-sorted", "167. Two Sum II"), boj(2470, "2470 두 용액")],
    statement: ["작은 것부터 정렬된 수 N개와 목표 T가 주어져요. 더해서 T가 되는 두 수의 위치를 찾으세요. 위치는 1부터 세요.", "답은 정확히 하나예요. 딕셔너리 같은 추가 메모리 없이 풀어 보세요."],
    input: ["첫째 줄에 N과 T", "둘째 줄에 오름차순으로 정렬된 수 N개"],
    output: ["두 위치를 작은 것부터 공백으로 구분해 출력"],
    constraints: ["2 ≤ N ≤ 100,000", "수와 T의 절댓값은 10억 이하"],
    examples: [
      { input: "4 9\n2 7 11 15\n", output: "1 2" },
      { input: "5 1\n-4 -1 0 2 9\n", output: "2 4", note: "-1 + 2 = 1" },
    ],
    trigger: "‘정렬된’ + ‘두 수의 합’. 합이 크면 오른쪽을, 작으면 왼쪽을 움직이면 돼요.",
    pseudocode: "l, r = 0, N - 1\n합 < T면 l += 1, 합 > T면 r -= 1\n합 == T면 l + 1, r + 1 출력",
    video: "NeetCode Two Sum II python",
    starter: FAST,
    answer: `${FAST}n, t = map(int, input().split())
a = list(map(int, input().split()))
l, r = 0, n - 1
while l < r:
    s = a[l] + a[r]
    if s == t:
        print(l + 1, r + 1)
        break
    if s < t:
        l += 1
    else:
        r -= 1
`,
    explain: [
      "가장 작은 수와 가장 큰 수에서 시작해요. 합이 T보다 작으면 a[l]은 남은 수 중 가장 큰 a[r]과 더해도 모자라니 버려도 돼요.",
      "합이 T보다 크면 같은 이유로 a[r]을 버려요. 한 번에 하나씩 확실히 버리니 많아야 N번이에요.",
      "정렬되어 있지 않다면 이 이유가 성립하지 않아요. 먼저 정렬하거나 딕셔너리를 써요.",
    ],
    complexity: { time: "O(N)", space: "O(1) (입력 제외)" },
    pitfalls: ["while l <= r로 쓰면 같은 수를 두 번 쓸 수 있어요.", "위치를 1부터 세라는 조건을 놓치기 쉬워요.", "정렬되지 않은 입력을 직접 정렬하면 원래 위치가 사라져요. (값, 위치)로 묶어 정렬해요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1005);
      const make = (n: number, span: number) => {
        const { a, t } = onePair(r, n, span);
        return `${n} ${t}\n${a.sort((x, y) => x - y).join(" ")}\n`;
      };
      return ["2 8\n4 4\n", ...Array.from({ length: 8 }, () => make(r.int(2, 9), 8)), make(100_000, 1000), make(100_000, 150_000_000)];
    },
    solve: (input) => {
      const [h, l] = lines(input);
      const t = nums(h)[1];
      const at = new Map<number, number>();
      const a = nums(l);
      for (let i = 0; i < a.length; i++) {
        const j = at.get(t - a[i]);
        if (j !== undefined) return `${j + 1} ${i + 1}`;
        at.set(a[i], i);
      }
      return "";
    },
  },
  {
    id: "most-water",
    topic: "two-pointers",
    title: "물을 가장 많이 담는 두 벽",
    original: "Container With Most Water",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("container-with-most-water", "11. Container With Most Water"), pg(42885, "구명보트")],
    statement: ["높이가 다른 벽 N개가 1칸 간격으로 서 있어요. 벽 두 개를 골라 그 사이에 물을 담을 때, 담을 수 있는 가장 많은 양을 구하세요.", "물의 양은 (두 벽 사이의 거리) × (둘 중 낮은 높이)예요. 사이에 있는 벽은 무시해요."],
    input: ["첫째 줄에 N", "둘째 줄에 벽의 높이 N개"],
    output: ["가장 많은 물의 양"],
    constraints: ["2 ≤ N ≤ 100,000", "0 ≤ 높이 ≤ 10,000"],
    examples: [
      { input: "9\n1 8 6 2 5 4 8 3 7\n", output: "49", note: "높이 8과 7, 거리 7 → 7 × 7" },
      { input: "2\n3 1\n", output: "1" },
    ],
    trigger: "‘두 개를 골라 최대’ + 거리와 높이가 함께 들어가요. 안으로 올수록 거리는 무조건 줄어드니, 낮은 쪽 벽을 바꿔야만 더 커질 기회가 생겨요.",
    pseudocode: "l, r = 양 끝, best = 0\nbest = max(best, (r - l) * min(h[l], h[r]))\n낮은 쪽 벽을 한 칸 안으로",
    video: "NeetCode Container With Most Water python",
    starter: FAST,
    answer: `${FAST}n = int(input())
h = list(map(int, input().split()))
l, r = 0, n - 1
best = 0
while l < r:
    best = max(best, (r - l) * min(h[l], h[r]))
    if h[l] < h[r]:
        l += 1
    else:
        r -= 1
print(best)
`,
    explain: [
      "가장 넓은 양 끝에서 시작해요. 안으로 움직이면 거리는 무조건 줄어요.",
      "높은 벽을 움직여도 물 높이는 낮은 벽에 막혀 늘지 않아요. 그러니 낮은 벽으로 만들 수 있는 최댓값은 이미 봤고, 버려도 돼요.",
      "한 번에 벽 하나를 버리니 O(N)이에요.",
    ],
    complexity: { time: "O(N)", space: "O(1) (입력 제외)" },
    pitfalls: ["높은 쪽을 움직이면 답을 지나칠 수 있어요.", "높이가 같으면 어느 쪽을 움직여도 돼요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1006);
      const make = (n: number, hi: number) => `${n}\n${Array.from({ length: n }, () => r.int(0, hi)).join(" ")}\n`;
      return ["2\n0 0\n", ...Array.from({ length: 9 }, () => make(r.int(2, 10), 9)), make(100_000, 10_000), `100000\n${Array.from({ length: 100_000 }, (_, i) => Math.min(i, 10_000)).join(" ")}\n`];
    },
    solve: (input) => {
      const h = nums(lines(input)[1]);
      let best = 0;
      for (let l = 0, r = h.length - 1; l < r; ) {
        best = Math.max(best, (r - l) * Math.min(h[l], h[r]));
        if (h[l] < h[r]) l++;
        else r--;
      }
      return String(best);
    },
  },
];

const WINDOWS: Problem[] = [
  {
    id: "best-time-stock",
    topic: "sliding-window",
    title: "한 번 사서 한 번 팔기",
    original: "Best Time to Buy and Sell Stock",
    difficulty: "쉬움",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("best-time-to-buy-and-sell-stock", "121. Best Time to Buy and Sell Stock")],
    statement: ["N일 동안의 주가가 주어져요. 하루를 골라 사고, 그 뒤의 다른 날에 팔아요. 얻을 수 있는 가장 큰 이익을 구하세요.", "이익을 낼 수 없으면 0이에요."],
    input: ["첫째 줄에 N", "둘째 줄에 주가 N개"],
    output: ["가장 큰 이익"],
    constraints: ["1 ≤ N ≤ 100,000", "0 ≤ 주가 ≤ 1,000,000"],
    examples: [
      { input: "6\n7 1 5 3 6 4\n", output: "5", note: "1에 사서 6에 팔아요." },
      { input: "4\n9 6 4 1\n", output: "0" },
    ],
    trigger: "‘앞에서 사고 뒤에서 판다’. 파는 날을 오른쪽 끝으로 두면 왼쪽 끝은 지금까지 가장 싼 날이에요.",
    pseudocode: "low = 첫날 주가, best = 0\n날마다 best = max(best, 오늘 - low)\nlow = min(low, 오늘)",
    video: "NeetCode Best Time to Buy and Sell Stock python",
    starter: FAST,
    answer: `${FAST}n = int(input())
p = list(map(int, input().split()))
low = p[0]
best = 0
for x in p:
    best = max(best, x - low)
    low = min(low, x)
print(best)
`,
    explain: [
      "오늘 판다면 지금까지 가장 싼 날에 산 것이 최선이에요. 앞의 날을 다시 볼 필요 없이 최솟값 하나만 들고 가요.",
      "창으로 보면 왼쪽 끝(산 날)은 더 싼 날이 나올 때 그 자리로 옮겨 가고, 오른쪽 끝(판 날)은 하루씩 늘어나요.",
    ],
    complexity: { time: "O(N)", space: "O(1) (입력 제외)" },
    pitfalls: ["max(p) - min(p)는 비싼 날이 먼저 오면 틀려요.", "계속 떨어지면 답은 음수가 아니라 0이에요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1007);
      const make = (n: number, hi: number) => `${n}\n${Array.from({ length: n }, () => r.int(0, hi)).join(" ")}\n`;
      return ["1\n5\n", "2\n3 3\n", ...Array.from({ length: 8 }, () => make(r.int(1, 9), 12)), make(100_000, 1_000_000), `100000\n${Array.from({ length: 100_000 }, (_, i) => 100_000 - i).join(" ")}\n`];
    },
    solve: (input) => {
      const p = nums(lines(input)[1]);
      let high = -Infinity;
      let best = 0;
      for (let i = p.length - 1; i >= 0; i--) {
        high = Math.max(high, p[i]);
        best = Math.max(best, high - p[i]);
      }
      return String(best);
    },
  },
  {
    id: "longest-unique",
    topic: "sliding-window",
    title: "겹치는 글자 없는 가장 긴 구간",
    original: "Longest Substring Without Repeating Characters",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("longest-substring-without-repeating-characters", "3. Longest Substring Without Repeating Characters"), boj(20922, "20922 겹치는 건 싫어"), pg(67258, "보석 쇼핑")],
    statement: ["문자열에서 같은 글자가 두 번 나오지 않는 가장 긴 연속 구간의 길이를 구하세요."],
    input: ["첫째 줄에 문자열 (영문 소문자와 숫자)"],
    output: ["가장 긴 구간의 길이"],
    constraints: ["1 ≤ 문자열 길이 ≤ 200,000"],
    examples: [
      { input: "abcabcbb\n", output: "3", note: "abc" },
      { input: "pwwkew\n", output: "3", note: "wke. pwke는 연속이 아니라서 안 돼요." },
    ],
    trigger: "‘연속 구간’ + ‘조건을 지키는 가장 긴’. 오른쪽을 늘리다 조건이 깨지면 왼쪽을 줄여요.",
    pseudocode: "r을 한 칸씩 늘리며 s[r]을 창에 넣기\ns[r]이 이미 창에 있으면 없어질 때까지 l을 줄이기\nbest = max(best, r - l + 1)",
    video: "NeetCode Longest Substring Without Repeating Characters python",
    starter: FAST,
    answer: `${FAST}s = input().strip()
window = set()
l = 0
best = 0
for r in range(len(s)):
    while s[r] in window:
        window.remove(s[l])
        l += 1
    window.add(s[r])
    best = max(best, r - l + 1)
print(best)
`,
    explain: [
      "[l, r]에 겹치는 글자가 있으면 r을 더 늘려도 계속 겹쳐요. 그래서 l을 줄이는 것 말고는 방법이 없고, l이 뒤로 돌아갈 일도 없어요.",
      "l과 r은 각각 많아야 N번 움직여요. while이 for 안에 있어도 O(N)이에요.",
      "글자마다 마지막 위치를 딕셔너리에 적어 두고 l을 한 번에 옮기는 방법도 있어요. 이때 l = max(l, 마지막 위치 + 1)이에요.",
    ],
    complexity: { time: "O(N)", space: "O(글자 종류)" },
    pitfalls: ["while 대신 if를 쓰면 한 글자만 빠져서 pwwkew 같은 입력에서 창이 깨져요.", "새 글자를 넣기 전에 줄여요. 먼저 넣으면 set이라 겹쳤는지 알 수 없어요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1008);
      const all = "abcdefghijklmnopqrstuvwxyz0123456789";
      return ["a\n", "aaaa\n", "abba\n", ...Array.from({ length: 8 }, () => `${r.word(1, 10, "abcd")}\n`), `${r.word(200_000, 200_000, all)}\n`, `${all.repeat(5555)}\n`];
    },
    solve: (input) => {
      const s = lines(input)[0].trim();
      const last = new Map<string, number>();
      let l = 0;
      let best = 0;
      for (let r = 0; r < s.length; r++) {
        l = Math.max(l, (last.get(s[r]) ?? -1) + 1);
        last.set(s[r], r);
        best = Math.max(best, r - l + 1);
      }
      return String(best);
    },
  },
  {
    id: "char-replacement",
    topic: "sliding-window",
    title: "K글자 바꿔 한 글자로 채우기",
    original: "Longest Repeating Character Replacement",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("longest-repeating-character-replacement", "424. Longest Repeating Character Replacement"), boj(16472, "16472 고냥이")],
    statement: ["대문자로 된 문자열에서 글자를 K개까지 다른 글자로 바꿀 수 있어요. 바꾼 뒤 같은 글자로만 이루어진 가장 긴 연속 구간의 길이를 구하세요."],
    input: ["첫째 줄에 K", "둘째 줄에 문자열 (영문 대문자)"],
    output: ["가장 긴 구간의 길이"],
    constraints: ["0 ≤ K ≤ 문자열 길이", "1 ≤ 문자열 길이 ≤ 100,000"],
    examples: [
      { input: "2\nABAB\n", output: "4", note: "A 두 개를 B로 바꿔요." },
      { input: "1\nAABABBA\n", output: "4", note: "가운데 A를 B로 바꾸면 BBBB가 돼요." },
    ],
    trigger: "‘K개까지 허용’ + ‘가장 긴 구간’. 창을 한 글자로 통일할 때 바꿔야 하는 글자 수 = (창 길이) - (창 안에서 가장 많이 나온 글자 수)예요.",
    pseudocode: "r을 늘리며 cnt[s[r]] += 1\n창 길이 - max(cnt) > K면 cnt[s[l]] -= 1, l += 1\nbest = max(best, 창 길이)",
    video: "NeetCode Longest Repeating Character Replacement python",
    starter: FAST,
    answer: `import sys
from collections import defaultdict
input = sys.stdin.readline

k = int(input())
s = input().strip()
cnt = defaultdict(int)
l = 0
top = 0
best = 0
for r in range(len(s)):
    cnt[s[r]] += 1
    top = max(top, cnt[s[r]])
    while (r - l + 1) - top > k:
        cnt[s[l]] -= 1
        l += 1
    best = max(best, r - l + 1)
print(best)
`,
    explain: [
      "창 안에서 가장 많은 글자는 그대로 두고 나머지를 바꾸는 게 가장 싸요. 그래서 바꿀 수는 창 길이 - 가장 많은 글자 수예요.",
      "그 수가 K를 넘으면 조건이 깨진 거라 왼쪽을 줄여요.",
      "top은 창이 줄어도 낮추지 않아요. 더 긴 답은 top이 커질 때만 나오니 예전 값이 남아 있어도 답은 맞아요. 헷갈리면 매번 max(cnt.values())를 써도 돼요. 글자가 26종이라 충분히 빨라요.",
    ],
    complexity: { time: "O(N)", space: "O(26)" },
    pitfalls: [
      "K = 0이면 바꾸지 않은 가장 긴 반복 구간이에요.",
      "창 길이는 r - l + 1이에요. + 1을 빼먹으면 K를 하나 더 쓴 셈이 돼요.",
      "l을 줄일 때 top을 낮추지 않아도 답이 맞지만, 헷갈리면 while 조건에 max(cnt.values())를 써도 O(26N)이라 안전해요.",
    ],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1009);
      const make = (lo: number, hi: number, abc: string, k: number) => {
        const s = r.word(lo, hi, abc);
        return `${Math.min(k, s.length)}\n${s}\n`;
      };
      return ["0\nA\n", "0\nAABBB\n", "3\nABC\n", ...Array.from({ length: 8 }, () => make(1, 11, "ABC", r.int(0, 3))), make(100_000, 100_000, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", 500), make(100_000, 100_000, "AB", 20_000)];
    },
    solve: (input) => {
      const [k, s] = lines(input);
      let best = 0;
      for (const c of new Set(s)) {
        for (let l = 0, r = 0, other = 0; r < s.length; r++) {
          if (s[r] !== c) other++;
          while (other > Number(k)) if (s[l++] !== c) other--;
          best = Math.max(best, r - l + 1);
        }
      }
      return String(best);
    },
  },
];

/** Overseas LeetCode-only trick problems omitted from the SW Maestro cramming roadmap. */
const SKIP_FOR_SWM = new Set(["char-replacement", "rotated-search", "running-median"]);
const keep = (list: Problem[]) => list.filter((p) => !SKIP_FOR_SWM.has(p.id));

export const PROBLEMS_BY_TOPIC: Record<string, Problem[]> = {
  "arrays-hashing": keep(ARRAYS),
  "two-pointers": keep(POINTERS),
  "sliding-window": keep(WINDOWS),
  stack: keep(STACKS),
  "binary-search": keep(BINARY),
  heap: keep(HEAPS),
  graphs: keep(GRAPHS),
  backtracking: keep(BACKTRACKING),
  dp: keep(DP),
  greedy: keep(GREEDY),
  "korean-tests": keep(KOREAN),
};
