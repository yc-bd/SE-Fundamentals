/** Core problems of topics 4-6: stack, binary search, heap. */
import { MinHeap, lines, reader, rng } from "../util";
import { FAST, boj, lc, nums, pg, times } from "./kit";
import type { Problem } from "./schema";

const row = (a: readonly number[]) => a.join(" ");
/** n different numbers in ascending order. */
function ascending(r: ReturnType<typeof rng>, n: number, from: number, gap: number) {
  let x = from;
  return times(n, () => (x += r.int(1, gap)));
}

export const STACKS: Problem[] = [
  {
    id: "valid-parentheses",
    topic: "stack",
    title: "세 가지 괄호 짝 맞추기",
    original: "Valid Parentheses",
    difficulty: "쉬움",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("valid-parentheses", "20. Valid Parentheses"), pg(12909, "올바른 괄호"), boj(9012, "9012 괄호")],
    statement: ["(), [], {} 세 가지 괄호로만 된 문자열이 주어져요. 모든 괄호가 같은 종류끼리, 올바른 순서로 닫히면 YES, 아니면 NO를 출력하세요."],
    input: ["첫째 줄에 괄호 문자열"],
    output: ["YES 또는 NO"],
    constraints: ["1 ≤ 문자열 길이 ≤ 200,000"],
    examples: [
      { input: "{[]()}\n", output: "YES" },
      { input: "([)]\n", output: "NO", note: "개수는 맞지만 (가 [보다 먼저 닫혔어요." },
    ],
    trigger: "‘가장 최근에 연 것부터 닫는다’ = 나중에 들어온 것이 먼저 나가는 스택이에요.",
    pseudocode: "여는 괄호면 stack에 넣기\n닫는 괄호면 stack 맨 위가 짝인지 확인하고 빼기, 아니면 NO\n끝났을 때 stack이 비어 있으면 YES",
    video: "NeetCode Valid Parentheses python",
    starter: FAST,
    answer: `${FAST}s = input().strip()
pair = {")": "(", "]": "[", "}": "{"}
stack = []
ok = True
for c in s:
    if c not in pair:
        stack.append(c)
    elif stack and stack[-1] == pair[c]:
        stack.pop()
    else:
        ok = False
        break
print("YES" if ok and not stack else "NO")
`,
    explain: [
      "닫는 괄호는 아직 안 닫힌 것 중 가장 최근에 연 괄호와 짝이어야 해요. 그 괄호가 항상 스택 맨 위에 있어요.",
      "NO가 되는 경우는 세 가지예요. 맨 위와 종류가 다를 때, 닫을 괄호가 없을 때, 끝났는데 안 닫힌 괄호가 남았을 때.",
      "글자마다 한 번 넣고 많아야 한 번 빼니 O(N)이에요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["stack이 비었는지 먼저 확인하지 않으면 )로 시작하는 입력에서 IndexError가 나요.", "마지막에 stack이 비었는지 보지 않으면 (( 를 YES로 답해요.", "여는 괄호와 닫는 괄호의 개수만 세면 ([)]를 걸러 내지 못해요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1101);
      const kinds = ["()", "[]", "{}"];
      const good = (n: number) => {
        const open: string[] = [];
        let s = "";
        for (let left = n; left || open.length; ) {
          if (left && (!open.length || r.int(0, 1))) {
            const k = r.pick(kinds);
            s += k[0];
            open.push(k[1]);
            left--;
          } else s += open.pop();
        }
        return s;
      };
      const deep = `${"([{".repeat(33_000)}${"}])".repeat(33_000)}`;
      return [
        ")\n", "((\n", "(]\n", "()[]{}\n",
        ...times(4, () => `${good(r.int(1, 6))}\n`),
        ...times(4, () => `${r.word(2, 6, "()[]{}")}\n`),
        `${good(100_000)}\n`, `${deep}\n`, `${deep.slice(0, -1)})\n`, `${good(50_000)}(\n`,
      ];
    },
    solve: (input) => {
      const close: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
      const want: string[] = [];
      for (const c of lines(input)[0].trim()) {
        if (close[c]) want.push(close[c]);
        else if (want.pop() !== c) return "NO";
      }
      return want.length ? "NO" : "YES";
    },
  },
  {
    id: "daily-temperatures",
    topic: "stack",
    title: "며칠 뒤에 더 따뜻해질까",
    original: "Daily Temperatures",
    difficulty: "보통",
    badges: ["NeetCode 150"],
    links: [lc("daily-temperatures", "739. Daily Temperatures"), pg(42584, "주식가격"), boj(17298, "17298 오큰수")],
    statement: ["N일 동안의 기온이 주어져요. 날마다, 그날보다 기온이 높은 날이 처음 나올 때까지 며칠을 기다려야 하는지 구하세요.", "그런 날이 없으면 0이에요."],
    input: ["첫째 줄에 N", "둘째 줄에 기온 N개"],
    output: ["N개의 답을 공백으로 구분해 한 줄에 출력"],
    constraints: ["1 ≤ N ≤ 100,000", "기온은 -100 이상 100 이하의 정수"],
    examples: [
      { input: "8\n73 74 75 71 69 72 76 73\n", output: "1 1 4 2 1 1 0 0", note: "75도인 날은 4일 뒤 76도가 처음이에요." },
      { input: "3\n30 30 20\n", output: "0 0 0", note: "같은 기온은 더 따뜻한 날이 아니에요." },
    ],
    trigger: "‘오른쪽에서 처음 나오는 더 큰 값’ = 단조 스택. 아직 답을 못 찾은 날을 스택에서 기다리게 해요.",
    pseudocode: "날짜 i를 차례로 보며\nstack 맨 위 날보다 오늘이 더 따뜻하면 꺼내서 답 = i - 꺼낸 날 (반복)\ni를 stack에 넣기",
    video: "NeetCode Daily Temperatures python",
    starter: FAST,
    answer: `${FAST}n = int(input())
t = list(map(int, input().split()))
ans = [0] * n
stack = []
for i in range(n):
    while stack and t[stack[-1]] < t[i]:
        j = stack.pop()
        ans[j] = i - j
    stack.append(i)
print(*ans)
`,
    explain: [
      "날마다 뒤를 훑으면 기온이 계속 떨어지는 입력에서 O(N²)이에요.",
      "스택에는 답을 기다리는 날의 번호가 들어 있고, 기온은 아래에서 위로 갈수록 높아지지 않아요. 그래서 맨 위부터 꺼내다 멈추면 그 아래는 볼 필요가 없어요.",
      "날마다 한 번 들어가고 많아야 한 번 나와요. while이 for 안에 있어도 전체는 O(N)이에요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["값이 아니라 위치(날짜 번호)를 넣어야 며칠인지 계산할 수 있어요.", "<=로 비교하면 같은 기온도 더 따뜻한 날로 세요.", "끝까지 스택에 남은 날은 답이 없는 날이에요. ans를 0으로 시작하면 따로 처리할 필요가 없어요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1102);
      const make = (a: number[]) => `${a.length}\n${row(a)}\n`;
      return [
        "1\n5\n",
        ...times(8, () => make(times(r.int(2, 10), () => r.int(-3, 6)))),
        make(times(100_000, () => r.int(-100, 100))),
        make(times(100_000, (i) => (i === 99_999 ? 100 : 99 - Math.floor(i / 600)))),
      ];
    },
    solve: (input) => {
      const t = nums(lines(input)[1]);
      const ans = t.map(() => 0);
      for (let i = t.length - 2; i >= 0; i--) {
        let j = i + 1;
        while (t[j] <= t[i] && ans[j]) j += ans[j];
        if (t[j] > t[i]) ans[i] = j - i;
      }
      return row(ans);
    },
  },
  {
    id: "feature-release",
    topic: "stack",
    title: "순서대로 배포하기",
    original: "기능개발",
    difficulty: "보통",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(42586, "기능개발", "원문"), pg(42587, "프로세스"), pg(42583, "다리를 지나는 트럭")],
    statement: ["기능 N개를 동시에 개발해요. 기능마다 지금 진도(%)와 하루에 늘어나는 진도가 정해져 있고, 100% 이상이 되면 그날 끝에 배포할 수 있어요.", "단, 앞에 있는 기능이 배포되어야 뒤의 기능도 배포할 수 있어요. 먼저 끝난 뒤 기능은 기다렸다가 앞 기능과 함께 나가요. 배포할 때마다 몇 개씩 나가는지 구하세요."],
    input: ["첫째 줄에 N", "둘째 줄에 진도 N개", "셋째 줄에 하루에 늘어나는 진도 N개"],
    output: ["배포 순서대로 기능 수를 공백으로 구분해 출력"],
    constraints: ["1 ≤ N ≤ 100,000", "0 ≤ 진도 ≤ 99", "1 ≤ 하루 진도 ≤ 100"],
    examples: [
      { input: "3\n93 30 55\n1 30 5\n", output: "2 1", note: "7일, 3일, 9일 걸려요. 둘째 기능은 첫째를 기다려 7일째에 함께 나가요." },
      { input: "4\n99 99 99 99\n1 1 1 1\n", output: "4" },
    ],
    trigger: "‘앞의 것이 나가야 뒤의 것도 나간다’ = 먼저 들어온 것이 먼저 나가는 큐. 기능마다 걸리는 날부터 구해요.",
    pseudocode: "각 기능의 걸리는 날 = 올림((100 - 진도) / 속도)\n걸리는 날이 현재 묶음의 기준 날보다 크면 새 묶음 시작\n아니면 현재 묶음에 1 더하기",
    video: "프로그래머스 기능개발 파이썬 풀이",
    starter: FAST,
    answer: `import sys
from collections import deque
input = sys.stdin.readline

n = int(input())
p = list(map(int, input().split()))
s = list(map(int, input().split()))
q = deque((100 - x + v - 1) // v for x, v in zip(p, s))
ans = []
while q:
    day = q.popleft()
    count = 1
    while q and q[0] <= day:
        q.popleft()
        count += 1
    ans.append(count)
print(*ans)
`,
    explain: [
      "하루씩 진도를 더해 볼 필요 없이, 기능마다 며칠 걸리는지 나눗셈으로 바로 구해요.",
      "맨 앞 기능이 나가는 날에, 그 뒤로 이어지는 이미 끝난 기능들이 함께 나가요. 덜 끝난 기능을 만나면 거기서 멈춰요.",
      "기능마다 큐에서 한 번만 나오니 O(N)이에요.",
    ],
    complexity: { time: "O(N)", space: "O(N)" },
    pitfalls: ["(100 - 진도) // 속도로 내림하면 하루가 모자라요. 올림은 (a + b - 1) // b예요.", "바로 앞 기능이 아니라 묶음의 첫 기능과 비교해요. 걸리는 날이 7, 3, 5면 셋이 함께 나가요.", "list.pop(0)은 O(N)이에요. deque의 popleft()를 쓰거나 위치만 옮겨요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1103);
      const make = (n: number, lo: number, v: number) => `${n}\n${row(times(n, () => r.int(lo, 99)))}\n${row(times(n, () => r.int(1, v)))}\n`;
      const slow = `100000\n${row(times(100_000, (i) => 99 - Math.floor(i / 1010)))}\n${row(times(100_000, () => 1))}\n`;
      return ["1\n0\n100\n", "3\n93 97 95\n1 1 1\n", ...times(8, () => make(r.int(2, 8), 60, 12)), make(100_000, 0, 100), slow];
    },
    solve: (input) => {
      const [, a, b] = lines(input).map(nums);
      const out: number[] = [];
      let day = -1;
      a.forEach((x, i) => {
        const need = Math.ceil((100 - x) / b[i]);
        if (need > day) {
          day = need;
          out.push(0);
        }
        out[out.length - 1]++;
      });
      return row(out);
    },
  },
];

export const BINARY: Problem[] = [
  {
    id: "binary-search",
    topic: "binary-search",
    title: "정렬된 수에서 위치 찾기",
    original: "Binary Search",
    difficulty: "쉬움",
    badges: ["NeetCode 150"],
    links: [lc("binary-search", "704. Binary Search"), boj(1920, "1920 수 찾기")],
    statement: ["작은 것부터 정렬된 서로 다른 수 N개와 질문 Q개가 주어져요. 질문마다 그 수의 위치를 출력하세요. 위치는 0부터 세고, 없으면 -1이에요.", "bisect 없이 직접 짜 보세요. 원문은 질문이 하나인데, 여기서는 느린 풀이를 걸러 내려고 여러 번 물어요."],
    input: ["첫째 줄에 N과 Q", "둘째 줄에 오름차순으로 정렬된 수 N개", "셋째 줄에 질문 Q개"],
    output: ["질문마다 위치를 한 줄에 하나씩"],
    constraints: ["1 ≤ N, Q ≤ 100,000", "수의 절댓값은 10억 이하"],
    examples: [
      { input: "6 2\n-1 0 3 5 9 12\n9 2\n", output: "4\n-1" },
      { input: "1 2\n5\n5 -5\n", output: "0\n-1" },
    ],
    trigger: "‘정렬된’ + ‘찾기’. 가운데를 보면 절반을 버릴 수 있어요.",
    pseudocode: "lo, hi = 0, N - 1\nmid 값이 찾는 수보다 작으면 lo = mid + 1, 크면 hi = mid - 1\n같으면 mid, lo > hi가 되면 -1",
    video: "NeetCode Binary Search Leetcode 704 python",
    starter: FAST,
    answer: `${FAST}n, q = map(int, input().split())
a = list(map(int, input().split()))

def find(x):
    lo, hi = 0, n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

for x in map(int, input().split()):
    print(find(x))
`,
    explain: [
      "a[mid]가 찾는 수보다 작으면 mid와 그 왼쪽은 전부 더 작아요. 한 번에 절반을 버려요.",
      "10만 개도 17번이면 끝나요. 질문이 10만 개여도 170만 번이에요.",
      "답이 있다면 항상 [lo, hi] 안에 있다는 약속을 지키는 게 핵심이에요. mid는 이미 확인했으니 다음 범위에서 빼요.",
    ],
    complexity: { time: "O((N + Q) log N)", space: "O(N)" },
    pitfalls: ["lo = mid로 쓰면 범위가 줄지 않아 무한 반복에 빠져요.", "while lo < hi로 쓰면 후보가 하나 남았을 때 확인하지 않고 끝나요.", "a.index(x)나 x in a는 O(N)이라 질문이 많으면 시간 초과예요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1104);
      const make = (n: number, q: number, gap: number) => {
        const a = ascending(r, n, -Math.floor((n * gap) / 4), gap);
        return `${n} ${q}\n${row(a)}\n${row(times(q, () => (r.int(0, 2) ? r.pick(a) : r.int(a[0] - 2, a[n - 1] + 2))))}\n`;
      };
      return ["1 1\n3\n4\n", "2 4\n1 3\n1 3 0 4\n", ...times(8, () => make(r.int(1, 9), r.int(1, 5), 3)), make(100_000, 100_000, 3), make(100_000, 100_000, 9000)];
    },
    solve: (input) => {
      const [, a, q] = lines(input).map(nums);
      const at = new Map(a.map((x, i) => [x, i]));
      return q.map((x) => at.get(x) ?? -1).join("\n");
    },
  },
  {
    id: "koko-bananas",
    topic: "binary-search",
    title: "제시간에 바나나 다 먹기",
    original: "Koko Eating Bananas",
    difficulty: "보통",
    badges: ["NeetCode 150"],
    links: [lc("koko-eating-bananas", "875. Koko Eating Bananas"), pg(43238, "입국심사"), boj(1654, "1654 랜선 자르기")],
    statement: ["바나나 더미 N개를 H시간 안에 모두 먹어야 해요. 한 시간에 더미 하나를 골라 최대 K개를 먹어요. 더미에 K개보다 적게 남았으면 그것만 먹고, 그 시간에는 다른 더미로 가지 않아요.", "H시간 안에 다 먹을 수 있는 가장 작은 K를 구하세요."],
    input: ["첫째 줄에 N과 H", "둘째 줄에 더미마다 있는 바나나 수 N개"],
    output: ["가장 작은 K"],
    constraints: ["1 ≤ N ≤ 50,000", "N ≤ H ≤ 1,000,000,000", "1 ≤ 바나나 수 ≤ 1,000,000,000"],
    examples: [
      { input: "4 8\n3 6 7 11\n", output: "4", note: "1 + 2 + 2 + 3 = 8시간" },
      { input: "5 5\n30 11 23 4 20\n", output: "30", note: "더미마다 한 시간뿐이라 가장 큰 더미를 한 번에 먹어야 해요." },
    ],
    trigger: "‘~할 수 있는 가장 작은 값’ + K가 커지면 무조건 쉬워져요. 답 K를 이분 탐색하는 파라메트릭 서치예요.",
    pseudocode: "lo, hi = 1, 가장 큰 더미\nmid로 걸리는 시간 = 더미마다 올림(p / mid)의 합\nH 이하면 답 후보, hi = mid - 1 / 넘으면 lo = mid + 1",
    video: "NeetCode Koko Eating Bananas python",
    starter: FAST,
    answer: `${FAST}n, h = map(int, input().split())
piles = list(map(int, input().split()))
lo, hi = 1, max(piles)
ans = hi
while lo <= hi:
    mid = (lo + hi) // 2
    hours = sum((p + mid - 1) // mid for p in piles)
    if hours <= h:
        ans = mid
        hi = mid - 1
    else:
        lo = mid + 1
print(ans)
`,
    explain: [
      "K를 1부터 하나씩 올리면 최대 10억 번이에요. 대신 ‘K로 되나?’를 묻는 함수를 만들어요. 한 번 묻는 데 O(N)이에요.",
      "K가 되면 K보다 큰 값도 다 돼요. 안 됨 … 안 됨, 됨 … 됨으로 나뉘니 경계를 이분 탐색으로 찾을 수 있어요.",
      "10억 범위도 30번이면 끝나요. 전체는 30 × N이에요.",
    ],
    complexity: { time: "O(N log(최대 더미))", space: "O(N)" },
    pitfalls: ["lo를 0으로 두면 0으로 나눠요. 속도는 1부터예요.", "시간은 더미마다 따로 올림해요. sum(piles) / K를 올림하면 틀려요.", "가장 작은 값을 찾을 때는 되면 hi를 줄이고, 가장 큰 값을 찾을 때는 되면 lo를 늘려요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1105);
      const make = (n: number, hi: number, h: number) => `${n} ${h}\n${row(times(n, () => r.int(1, hi)))}\n`;
      return ["1 1\n1\n", "1 1000000000\n1000000000\n", "2 3\n1000000000 1\n", ...times(8, () => { const n = r.int(1, 7); return make(n, 20, n + r.int(0, 12)); }), make(50_000, 1_000_000_000, 60_000), make(50_000, 1_000_000_000, 1_000_000_000)];
    },
    solve: (input) => {
      const [[, h], p] = lines(input).map(nums);
      let lo = 0;
      let hi = p.reduce((a, b) => Math.max(a, b));
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (p.reduce((s, x) => s + Math.ceil(x / mid), 0) <= h) hi = mid;
        else lo = mid;
      }
      return String(hi);
    },
  },
  {
    id: "rotated-search",
    topic: "binary-search",
    title: "돌려 놓은 배열에서 찾기",
    original: "Search in Rotated Sorted Array",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("search-in-rotated-sorted-array", "33. Search in Rotated Sorted Array"), lc("find-minimum-in-rotated-sorted-array", "153. Find Minimum in Rotated Sorted Array", "비슷한 문제")],
    statement: ["서로 다른 수를 작은 것부터 정렬한 뒤, 앞의 몇 개를 그대로 떼어 맨 뒤에 붙였어요. 예를 들어 0 1 2 4 5가 4 5 0 1 2가 돼요. 하나도 떼지 않았을 수도 있어요.", "질문 Q개마다 그 수의 위치를 출력하세요. 위치는 0부터 세고, 없으면 -1이에요. 질문 하나를 O(log N)에 답해 보세요."],
    input: ["첫째 줄에 N과 Q", "둘째 줄에 돌려 놓은 수 N개", "셋째 줄에 질문 Q개"],
    output: ["질문마다 위치를 한 줄에 하나씩"],
    constraints: ["1 ≤ N ≤ 100,000", "1 ≤ Q ≤ 20,000", "수의 절댓값은 10억 이하"],
    examples: [
      { input: "7 2\n4 5 6 7 0 1 2\n0 3\n", output: "4\n-1" },
      { input: "2 1\n3 1\n1\n", output: "1" },
    ],
    trigger: "‘정렬된 배열을 돌렸다’ + O(log N). 어디를 잘라도 왼쪽 절반과 오른쪽 절반 중 하나는 정렬되어 있어요.",
    pseudocode: "a[lo] <= a[mid]면 왼쪽 절반이 정렬됨, 아니면 오른쪽 절반이 정렬됨\n찾는 수가 정렬된 절반의 범위 안이면 그쪽으로\n아니면 반대쪽으로",
    video: "NeetCode Search in Rotated Sorted Array python",
    starter: FAST,
    answer: `${FAST}n, q = map(int, input().split())
a = list(map(int, input().split()))

def find(x):
    lo, hi = 0, n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[lo] <= a[mid]:
            if a[lo] <= x < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if a[mid] < x <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1

for x in map(int, input().split()):
    print(find(x))
`,
    explain: [
      "꺾이는 곳은 하나뿐이라 mid로 나눈 두 쪽 중 적어도 한쪽은 정렬되어 있어요. a[lo] <= a[mid]면 왼쪽이에요.",
      "정렬된 쪽은 양 끝 값만 보면 찾는 수가 들어 있을 수 있는지 바로 알 수 있어요. 들어 있을 수 없으면 반대쪽이에요.",
      "꺾이는 곳(가장 작은 수의 위치)을 먼저 이분 탐색으로 찾고, 두 구간 중 하나에서 평범하게 이분 탐색해도 돼요.",
    ],
    complexity: { time: "O(N + Q log N)", space: "O(N)" },
    pitfalls: ["a[lo] < a[mid]로 쓰면 lo와 mid가 같을 때(후보가 두 개일 때) 왼쪽이 정렬된 것을 놓쳐요.", "정렬된 절반의 바깥쪽 끝 값도 답일 수 있어요. a[lo] <= x, x <= a[hi]처럼 등호를 넣어요.", "다시 정렬하면 원래 위치가 사라져요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1106);
      const make = (n: number, q: number, gap: number, cut = r.int(0, n - 1)) => {
        const s = ascending(r, n, -Math.floor((n * gap) / 4), gap);
        const a = [...s.slice(cut), ...s.slice(0, cut)];
        return `${n} ${q}\n${row(a)}\n${row(times(q, () => (r.int(0, 3) ? r.pick(a) : r.int(s[0] - 2, s[n - 1] + 2))))}\n`;
      };
      return ["1 2\n5\n5 4\n", "2 3\n3 1\n3 1 2\n", "3 3\n1 2 3\n1 2 3\n", ...times(8, () => make(r.int(2, 9), r.int(2, 6), 3)), make(100_000, 20_000, 3), make(100_000, 20_000, 9000, 99_999)];
    },
    solve: (input) => {
      const [, a, q] = lines(input).map(nums);
      const at = new Map(a.map((x, i) => [x, i]));
      return q.map((x) => at.get(x) ?? -1).join("\n");
    },
  },
  {
    id: "stepping-stones",
    topic: "binary-search",
    title: "징검다리 바위 치우기",
    original: "징검다리",
    difficulty: "어려움",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(43236, "징검다리", "원문"), boj(2110, "2110 공유기 설치")],
    statement: ["출발 지점 0과 도착 지점 D 사이에 바위 N개가 있어요. 바위 K개를 치운 뒤, 이웃한 지점(출발, 남은 바위, 도착) 사이 거리 중 가장 짧은 것을 재요.", "가장 짧은 거리가 최대가 되도록 치웠을 때, 그 거리를 구하세요."],
    input: ["첫째 줄에 D, N, K", "둘째 줄에 바위의 위치 N개 (정렬되어 있지 않아요)"],
    output: ["가장 짧은 거리의 최댓값"],
    constraints: ["1 ≤ N ≤ 50,000", "0 ≤ K ≤ N", "N < D ≤ 1,000,000,000", "바위의 위치는 1 이상 D - 1 이하, 서로 달라요"],
    examples: [
      { input: "25 5 2\n2 14 11 21 17\n", output: "4", note: "2와 14를 치우면 남은 바위는 11, 17, 21이고 거리는 11, 6, 4, 4예요." },
      { input: "10 1 1\n5\n", output: "10" },
    ],
    trigger: "‘가장 짧은 것의 최댓값’은 파라메트릭 서치의 대표 문구예요. ‘모든 거리를 X 이상으로 만들 수 있나?’로 바꿔 물어요.",
    pseudocode: "바위 정렬, 거리 X를 이분 탐색\n앞에서부터 이전 지점과의 거리가 X보다 짧으면 치우기\n치운 수가 K 이하면 답 후보, X를 키우기",
    video: "프로그래머스 징검다리 이분탐색 파이썬 풀이",
    starter: FAST,
    answer: `${FAST}d, n, k = map(int, input().split())
points = sorted(map(int, input().split())) + [d]
lo, hi = 1, d
ans = 1
while lo <= hi:
    mid = (lo + hi) // 2
    removed = 0
    prev = 0
    for x in points:
        if x - prev < mid:
            removed += 1
        else:
            prev = x
    if removed <= k:
        ans = mid
        lo = mid + 1
    else:
        hi = mid - 1
print(ans)
`,
    explain: [
      "치울 바위를 고르는 방법은 너무 많아요. 거꾸로 거리 X를 정하고, 모든 거리를 X 이상으로 만들려면 몇 개를 치워야 하는지 세요.",
      "앞에서부터 보며 이전 지점과 너무 가까운 바위만 치우면 가장 적게 치워요. 둘 중 하나는 치워야 하는데, 뒤의 것을 치워야 그다음 바위와 더 멀어지니까요.",
      "도착 지점은 치울 수 없지만, 도착 지점이 가까우면 바로 앞에 남긴 바위를 대신 치우면 돼요. 치운 수는 똑같이 1개라 같이 세도 답이 맞아요.",
      "X가 커지면 치울 수가 늘기만 하니 이분 탐색할 수 있어요.",
    ],
    complexity: { time: "O(N log N + N log D)", space: "O(N)" },
    pitfalls: ["바위 위치를 정렬하지 않으면 거리가 엉망이 돼요.", "마지막 바위와 도착 지점 사이 거리를 빼먹기 쉬워요.", "removed == k일 때만 답으로 치면 틀려요. 덜 치우고도 되면 나머지는 아무거나 치워도 거리가 줄지 않아요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1107);
      const make = (d: number, n: number, k: number) => {
        const s = new Set<number>();
        while (s.size < n) s.add(r.int(1, d - 1));
        return `${d} ${n} ${k}\n${row([...s])}\n`;
      };
      return ["2 1 0\n1\n", "5 4 0\n4 3 2 1\n", ...times(9, () => { const n = r.int(1, 7); return make(r.int(n + 2, 40), n, r.int(0, n)); }), make(1_000_000_000, 50_000, 20_000), make(100_000, 50_000, 49_990), make(1_000_000_000, 50_000, 50_000)];
    },
    solve: (input) => {
      const [[d, , k], a] = lines(input).map(nums);
      a.sort((x, y) => x - y);
      let lo = 1;
      let hi = d + 1;
      while (hi - lo > 1) {
        const x = Math.floor((lo + hi) / 2);
        let kept = 0;
        let prev = 0;
        for (const p of a) {
          if (p - prev >= x && d - p >= x) {
            prev = p;
            kept++;
          }
        }
        if (a.length - kept <= k) lo = x;
        else hi = x;
      }
      return String(lo);
    },
  },
];

export const HEAPS: Problem[] = [
  {
    id: "more-spicy",
    topic: "heap",
    title: "모두 맵게 섞기",
    original: "더 맵게",
    difficulty: "보통",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(42626, "더 맵게", "원문"), boj(1715, "1715 카드 정렬하기")],
    statement: ["음식 N개의 맵기가 주어져요. 모든 음식의 맵기를 K 이상으로 만들고 싶어요. 한 번 섞을 때 가장 안 매운 음식과 두 번째로 안 매운 음식을 합쳐 새 음식 하나를 만들어요.", "새 맵기 = 가장 안 매운 맵기 + (두 번째로 안 매운 맵기 × 2). 몇 번 섞어야 하는지 구하고, 만들 수 없으면 -1을 출력하세요."],
    input: ["첫째 줄에 N과 K", "둘째 줄에 맵기 N개"],
    output: ["섞는 횟수의 최솟값 또는 -1"],
    constraints: ["1 ≤ N ≤ 100,000", "0 ≤ K ≤ 1,000,000,000", "0 ≤ 맵기 ≤ 1,000,000"],
    examples: [
      { input: "6 7\n1 2 3 9 10 12\n", output: "2", note: "1 + 2 × 2 = 5, 그다음 3 + 5 × 2 = 13" },
      { input: "2 10\n1 1\n", output: "-1", note: "섞으면 3 하나만 남아요." },
    ],
    trigger: "‘가장 작은 것’을 꺼내고 새 값을 다시 넣기를 반복해요. 매번 정렬하지 말고 힙을 써요.",
    pseudocode: "맵기를 힙으로 만들기\n가장 작은 값이 K보다 작은 동안: 하나뿐이면 -1\n두 개를 꺼내 섞어 넣고 횟수 + 1",
    video: "프로그래머스 더 맵게 heapq 파이썬 풀이",
    starter: FAST,
    answer: `import sys
import heapq
input = sys.stdin.readline

n, k = map(int, input().split())
h = list(map(int, input().split()))
heapq.heapify(h)
count = 0
while h[0] < k:
    if len(h) == 1:
        count = -1
        break
    a = heapq.heappop(h)
    b = heapq.heappop(h)
    heapq.heappush(h, a + b * 2)
    count += 1
print(count)
`,
    explain: [
      "섞을 때마다 가장 작은 두 개가 필요하고 새 음식이 들어와요. 매번 정렬하면 O(N² log N)이에요.",
      "힙은 가장 작은 값을 h[0]에 두고, 넣고 빼는 데 O(log N)이에요. 섞을 때마다 음식이 하나 줄어 많아야 N - 1번 섞어요.",
      "가장 작은 값이 K 이상이면 전부 K 이상이니 h[0]만 확인하면 돼요.",
    ],
    complexity: { time: "O(N log N)", space: "O(N)" },
    pitfalls: ["음식이 하나 남았는데 두 개를 꺼내려 하면 IndexError가 나요.", "heapify를 하지 않은 리스트에 heappop을 쓰면 가장 작은 값이 나온다는 보장이 없어요.", "처음부터 모두 K 이상이면 답은 0이에요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1108);
      const make = (n: number, k: number, hi: number) => `${n} ${k}\n${row(times(n, () => r.int(0, hi)))}\n`;
      return ["1 5\n5\n", "1 5\n4\n", "3 1\n0 0 0\n", "3 1\n0 0 3\n", ...times(8, () => make(r.int(2, 9), r.int(1, 40), 9)), make(100_000, 1_000_000, 1000), make(100_000, 1_000_000_000, 1_000_000)];
    },
    solve: (input) => {
      const t = reader(input);
      const n = t.int();
      const k = t.int();
      const h = new MinHeap();
      for (let i = 0; i < n; i++) h.push([t.int(), 0]);
      for (let count = 0; ; count++) {
        const [a] = h.pop()!;
        if (a >= k) return String(count);
        const b = h.pop();
        if (!b) return "-1";
        h.push([a + b[0] * 2, 0]);
      }
    },
  },
  {
    id: "kth-largest-stream",
    topic: "heap",
    title: "들어올 때마다 K번째로 큰 수",
    original: "Kth Largest Element in a Stream",
    difficulty: "쉬움",
    badges: ["NeetCode 150"],
    links: [lc("kth-largest-element-in-a-stream", "703. Kth Largest Element in a Stream"), boj(2075, "2075 N번째 큰 수")],
    statement: ["수 N개가 차례로 들어와요. K번째 수가 들어온 때부터, 하나 들어올 때마다 지금까지 들어온 수 중 K번째로 큰 수를 출력하세요.", "같은 수가 여러 번 나오면 각각 세요."],
    input: ["첫째 줄에 N과 K", "둘째 줄에 들어오는 순서대로 수 N개"],
    output: ["N - K + 1개의 답을 한 줄에 하나씩"],
    constraints: ["1 ≤ K ≤ N ≤ 100,000", "수의 절댓값은 10억 이하"],
    examples: [
      { input: "8 3\n4 5 8 2 3 5 10 9\n", output: "4\n4\n4\n5\n5\n8", note: "4 5 8이 들어왔을 때 3번째로 큰 수는 4예요." },
      { input: "3 1\n1 3 2\n", output: "1\n3\n3" },
    ],
    trigger: "‘K번째로 큰 수’를 계속 묻기 = 가장 큰 K개만 최소 힙에 남겨요. 그중 가장 작은 h[0]이 답이에요.",
    pseudocode: "x를 최소 힙에 넣기\n힙 크기가 K를 넘으면 가장 작은 것 버리기\n크기가 K면 h[0] 출력",
    video: "NeetCode Kth Largest Element in a Stream python",
    starter: FAST,
    answer: `import sys
import heapq
input = sys.stdin.readline

n, k = map(int, input().split())
h = []
out = []
for x in map(int, input().split()):
    heapq.heappush(h, x)
    if len(h) > k:
        heapq.heappop(h)
    if len(h) == k:
        out.append(h[0])
print("\\n".join(map(str, out)))
`,
    explain: [
      "K번째보다 작은 수는 앞으로 더 큰 수가 들어와도 다시 답이 될 수 없어요. 그래서 바로 버려도 돼요.",
      "힙에는 항상 가장 큰 K개만 있고, 그중 가장 작은 h[0]이 K번째로 큰 수예요. 큰 수를 찾는데 최소 힙을 쓰는 이유예요.",
      "하나 들어올 때 O(log K)라 전체는 O(N log K)예요.",
    ],
    complexity: { time: "O(N log K)", space: "O(K)" },
    pitfalls: ["최대 힙으로 하면 K번째를 보려고 매번 K개를 꺼내야 해요.", "h[K - 1]은 K번째 값이 아니에요. 힙에서 순서가 보장되는 건 h[0]뿐이에요.", "줄마다 print를 10만 번 부르면 느려요. 모아서 한 번에 출력해요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1109);
      const make = (n: number, k: number, span: number) => `${n} ${k}\n${row(times(n, () => r.int(-span, span)))}\n`;
      return ["1 1\n-3\n", "3 3\n2 2 2\n", ...times(8, () => { const n = r.int(2, 10); return make(n, r.int(1, n), 9); }), make(100_000, 50_000, 1_000_000_000), `100000 100\n${row(times(100_000, (i) => i))}\n`];
    },
    solve: (input) => {
      const t = reader(input);
      const n = t.int();
      const k = t.int();
      const h = new MinHeap();
      const out: number[] = [];
      for (let i = 0; i < n; i++) {
        h.push([t.int(), 0]);
        if (h.size < k) continue;
        if (h.size > k) h.pop();
        const top = h.pop()!;
        out.push(top[0]);
        h.push(top);
      }
      return out.join("\n");
    },
  },
  {
    id: "running-median",
    topic: "heap",
    title: "들어올 때마다 가운데 값",
    original: "Find Median from Data Stream",
    difficulty: "어려움",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("find-median-from-data-stream", "295. Find Median from Data Stream"), boj(1655, "1655 가운데를 말해요")],
    statement: ["수 N개가 차례로 들어와요. 하나 들어올 때마다 지금까지 들어온 수의 가운데 값을 출력하세요.", "지금까지 들어온 수가 짝수 개면 가운데 두 수 중 작은 쪽이에요. (원문은 두 수의 평균을 물어요.)"],
    input: ["첫째 줄에 N", "둘째 줄에 들어오는 순서대로 수 N개"],
    output: ["N개의 답을 한 줄에 하나씩"],
    constraints: ["1 ≤ N ≤ 100,000", "수의 절댓값은 10억 이하"],
    examples: [
      { input: "7\n1 5 2 10 -99 7 5\n", output: "1\n1\n2\n2\n2\n2\n5" },
      { input: "2\n9 4\n", output: "9\n4", note: "4와 9 중 작은 쪽" },
    ],
    trigger: "‘계속 들어오는데 매번 가운데 값’. 작은 절반은 최대 힙, 큰 절반은 최소 힙에 나눠 담으면 가운데가 두 힙의 맨 위에 있어요.",
    pseudocode: "x를 작은 쪽(최대 힙)에 넣고, 그중 가장 큰 것을 큰 쪽(최소 힙)으로 옮기기\n큰 쪽이 더 많아지면 가장 작은 것을 작은 쪽으로 되돌리기\n작은 쪽의 맨 위 출력",
    video: "NeetCode Find Median from Data Stream python",
    starter: FAST,
    answer: `import sys
import heapq
input = sys.stdin.readline

n = int(input())
small = []  # 작은 절반. 최대 힙이라 부호를 바꿔 넣기
large = []  # 큰 절반. 최소 힙
out = []
for x in map(int, input().split()):
    heapq.heappush(small, -x)
    heapq.heappush(large, -heapq.heappop(small))
    if len(large) > len(small):
        heapq.heappush(small, -heapq.heappop(large))
    out.append(-small[0])
print("\\n".join(map(str, out)))
`,
    explain: [
      "정렬된 리스트에 끼워 넣으면 한 번에 O(N)이에요. 우리가 필요한 건 전체 순서가 아니라 가운데뿐이에요.",
      "작은 쪽의 모든 수 ≤ 큰 쪽의 모든 수, 그리고 작은 쪽이 같거나 하나 더 많게 유지해요. 그러면 작은 쪽에서 가장 큰 수가 항상 답이에요.",
      "새 수를 작은 쪽에 넣었다가 가장 큰 것을 큰 쪽으로 넘기면, 어디에 들어갈지 비교하는 if 없이도 첫째 약속이 지켜져요.",
    ],
    complexity: { time: "O(N log N)", space: "O(N)" },
    pitfalls: ["파이썬 heapq는 최소 힙뿐이에요. 최대 힙은 넣을 때와 꺼낼 때 모두 부호를 바꿔요.", "크기만 맞추고 값을 비교하지 않으면 작은 쪽에 큰 수가 섞여요.", "짝수 개일 때 어느 쪽을 답하는지 문제마다 달라요. 평균이면 두 힙의 맨 위를 더해 2로 나눠요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1110);
      const make = (a: number[]) => `${a.length}\n${row(a)}\n`;
      return ["1\n0\n", "4\n3 3 3 3\n", ...times(8, () => make(times(r.int(2, 11), () => r.int(-9, 9)))), make(times(100_000, () => r.int(-1_000_000_000, 1_000_000_000))), make(times(100_000, (i) => 100_000 - i))];
    },
    solve: (input) => {
      const a = nums(lines(input)[1]);
      const lo = new MinHeap();
      const hi = new MinHeap();
      let mid = a[0];
      const out = [mid];
      for (let i = 1; i < a.length; i++) {
        if (a[i] < mid) lo.push([-a[i], 0]);
        else hi.push([a[i], 0]);
        // After i + 1 numbers, floor(i / 2) of them are before the middle one.
        if (lo.size > i >> 1) {
          hi.push([mid, 0]);
          mid = -lo.pop()![0];
        } else if (lo.size < i >> 1) {
          lo.push([-mid, 0]);
          mid = hi.pop()![0];
        }
        out.push(mid);
      }
      return out.join("\n");
    },
  },
];
