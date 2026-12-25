/** Core problems of topics 10-12: DP, greedy, implementation. */
import { lines, reader, rng } from "../util";
import { FAST, boj, lc, nums, pg, times } from "./kit";
import type { Problem } from "./schema";

const row = (a: readonly number[]) => a.join(" ");
const list = (a: readonly number[]) => `${a.length}\n${row(a)}\n`;

export const DP: Problem[] = [
  {
    id: "house-robber",
    topic: "dp",
    title: "이웃한 집은 털 수 없어요",
    original: "House Robber",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("house-robber", "198. House Robber"), pg(42897, "도둑질"), boj(2579, "2579 계단 오르기")],
    statement: ["한 줄로 선 집 N채에 돈이 있어요. 바로 옆에 붙은 두 집을 함께 고르면 경보가 울려요. 경보 없이 가져갈 수 있는 돈의 최댓값을 구하세요."],
    input: ["첫째 줄에 N", "둘째 줄에 집마다 있는 돈 N개"],
    output: ["가져갈 수 있는 돈의 최댓값"],
    constraints: ["1 ≤ N ≤ 100,000", "0 ≤ 돈 ≤ 10,000"],
    examples: [
      { input: "5\n2 7 9 3 1\n", output: "12", note: "2 + 9 + 1" },
      { input: "4\n5 1 1 5\n", output: "10", note: "한 칸씩만 건너뛰는 게 아니에요. 두 집을 건너뛰어도 돼요." },
    ],
    trigger: "‘고르거나 안 고르거나’ + 바로 옆은 안 됨. i번째 집까지의 답은 앞의 두 답만 알면 돼요.",
    pseudocode: "dp[i] = i번째 집까지 봤을 때의 최댓값\ndp[i] = max(dp[i-1], dp[i-2] + a[i])\n변수 두 개만 들고 가도 돼요",
    video: "NeetCode House Robber python",
    starter: FAST,
    answer: `${FAST}n = int(input())
a = list(map(int, input().split()))
prev2 = prev1 = 0
for x in a:
    prev2, prev1 = prev1, max(prev1, prev2 + x)
print(prev1)
`,
    explain: [
      "상태부터 말로 적어요. dp[i]는 ‘i번째 집까지만 있을 때 가져갈 수 있는 최댓값’이에요.",
      "마지막 집은 두 가지뿐이에요. 안 고르면 dp[i-1], 고르면 바로 앞집을 못 고르니 dp[i-2] + a[i]예요.",
      "바로 앞의 두 값만 쓰니 리스트 대신 변수 두 개면 충분해요. 처음에는 dp 리스트로 써도 괜찮아요.",
    ],
    complexity: { time: "O(N)", space: "O(1) (입력 제외)" },
    pitfalls: ["홀수 번째 합과 짝수 번째 합 중 큰 것은 답이 아니에요. 두 번째 예제에서 6이 나와요.", "dp[1] = max(a[0], a[1])이에요. a[1]만 넣으면 틀려요.", "재귀로 메모 없이 풀면 2^N번이에요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1301);
      return ["1\n0\n", "2\n3 8\n", ...times(8, () => list(times(r.int(3, 10), () => r.int(0, 20)))), list(times(100_000, () => r.int(0, 10_000))), list(times(100_000, (i) => (i % 3 ? 1 : 9000)))];
    },
    solve: (input) => {
      let take = 0;
      let skip = 0;
      for (const x of nums(lines(input)[1])) [take, skip] = [skip + x, Math.max(take, skip)];
      return String(Math.max(take, skip));
    },
  },
  {
    id: "coin-change",
    topic: "dp",
    title: "동전을 가장 적게 쓰기",
    original: "Coin Change",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("coin-change", "322. Coin Change"), boj(2294, "2294 동전 2")],
    statement: ["동전 N종류가 있고 종류마다 몇 개든 쓸 수 있어요. 정확히 T원을 만들 때 쓰는 동전 수의 최솟값을 구하세요. 만들 수 없으면 -1이에요."],
    input: ["첫째 줄에 N과 T", "둘째 줄에 동전의 금액 N개"],
    output: ["동전 수의 최솟값 또는 -1"],
    constraints: ["1 ≤ N ≤ 12", "0 ≤ T ≤ 50,000", "1 ≤ 동전 금액 ≤ 1,000,000,000"],
    examples: [
      { input: "3 6\n1 3 4\n", output: "2", note: "3 + 3. 큰 동전부터 쓰면 4 + 1 + 1로 3개예요." },
      { input: "1 3\n2\n", output: "-1" },
    ],
    trigger: "‘최소 개수’ + 큰 것부터 쓰는 방법이 통하지 않아요. T원의 답을 더 작은 금액의 답으로 만드는 DP예요.",
    pseudocode: "dp[0] = 0, 나머지는 무한대\ndp[x] = min(dp[x - 동전] + 1), 동전마다\ndp[T]가 무한대면 -1",
    video: "NeetCode Coin Change python",
    starter: FAST,
    answer: `${FAST}n, t = map(int, input().split())
coins = list(map(int, input().split()))
INF = float("inf")
dp = [0] + [INF] * t
for c in coins:
    for x in range(c, t + 1):
        if dp[x - c] + 1 < dp[x]:
            dp[x] = dp[x - c] + 1
print(dp[t] if dp[t] != INF else -1)
`,
    explain: [
      "dp[x]는 ‘x원을 만드는 동전 수의 최솟값’이에요. 마지막에 쓴 동전이 c라면 그 앞은 x - c원의 가장 좋은 답이에요.",
      "작은 금액부터 채우니 dp[x - c]는 이미 정해져 있어요. 같은 동전을 여러 번 쓰는 것도 저절로 돼요.",
      "금액 T칸에 동전 N개를 보니 O(N × T)예요.",
    ],
    complexity: { time: "O(N × T)", space: "O(T)" },
    pitfalls: ["큰 동전부터 쓰는 그리디는 1, 3, 4로 6원을 만들 때 틀려요. 동전끼리 배수 관계일 때만 통해요.", "T = 0이면 답은 0이에요.", "동전마다 하나씩만 쓸 수 있는 문제(배낭)라면 금액을 큰 쪽부터 거꾸로 돌아요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1302);
      const make = (n: number, t: number, lo: number, hi: number) => `${n} ${t}\n${row(times(n, () => r.int(lo, hi)))}\n`;
      return ["1 0\n7\n", "2 5\n1000000000 5\n", ...times(8, () => make(r.int(1, 4), r.int(1, 25), 2, 10)), make(12, 50_000, 100, 900), "12 49999\n2 4 6 8 10 12 14 16 18 20 22 24\n"];
    },
    solve: (input) => {
      const [[, t], coins] = lines(input).map(nums);
      // Amounts reachable with k coins, for k = 0, 1, 2, ...
      const seen = new Uint8Array(t + 1);
      seen[0] = 1;
      let now = [0];
      for (let k = 0; now.length; k++) {
        const next: number[] = [];
        for (const x of now) {
          if (x === t) return String(k);
          for (const c of coins)
            if (x + c <= t && !seen[x + c]) {
              seen[x + c] = 1;
              next.push(x + c);
            }
        }
        now = next;
      }
      return "-1";
    },
  },
  {
    id: "school-road",
    topic: "dp",
    title: "물웅덩이를 피해 학교 가기",
    original: "등굣길",
    difficulty: "보통",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(42898, "등굣길", "원문"), lc("unique-paths", "62. Unique Paths", "비슷한 문제")],
    statement: ["세로 N칸, 가로 M칸인 지도에서 맨 왼쪽 위 집에서 맨 오른쪽 아래 학교까지 가요. 오른쪽이나 아래로만 움직일 수 있고, 물웅덩이가 있는 칸은 지날 수 없어요.", "갈 수 있는 길의 수를 1,000,000,007로 나눈 나머지를 구하세요."],
    input: ["첫째 줄에 N, M, 물웅덩이 수 K", "다음 K줄에 물웅덩이가 있는 줄 번호와 칸 번호 (1부터 세요)"],
    output: ["길의 수를 1,000,000,007로 나눈 나머지"],
    constraints: ["1 ≤ N, M ≤ 300", "0 ≤ K ≤ 1,000", "집과 학교에는 물웅덩이가 없고, 같은 칸이 두 번 주어지지 않아요"],
    examples: [
      { input: "3 4 1\n2 2\n", output: "4" },
      { input: "2 2 2\n1 2\n2 1\n", output: "0" },
    ],
    trigger: "‘길의 수’ + 오른쪽과 아래로만. 어떤 칸에 오는 길은 위에서 온 길과 왼쪽에서 온 길뿐이에요.",
    pseudocode: "dp[1][1] = 1\n물웅덩이면 0, 아니면 dp[r][c] = dp[r-1][c] + dp[r][c-1]\n더할 때마다 1,000,000,007로 나눈 나머지",
    video: "프로그래머스 등굣길 DP 파이썬 풀이",
    starter: FAST,
    answer: `${FAST}n, m, k = map(int, input().split())
MOD = 1_000_000_007
water = set()
for _ in range(k):
    r, c = map(int, input().split())
    water.add((r, c))
dp = [[0] * (m + 1) for _ in range(n + 1)]
dp[1][1] = 1
for r in range(1, n + 1):
    for c in range(1, m + 1):
        if (r, c) == (1, 1) or (r, c) in water:
            continue
        dp[r][c] = (dp[r - 1][c] + dp[r][c - 1]) % MOD
print(dp[n][m])
`,
    explain: [
      "dp[r][c]는 ‘집에서 (r, c)까지 가는 길의 수’예요. 마지막 걸음은 위에서 왔거나 왼쪽에서 왔고, 두 경우는 겹치지 않아요.",
      "0번 줄과 0번 칸을 0으로 채워 두면 가장자리를 if로 따로 처리하지 않아도 돼요.",
      "DFS로 길을 하나씩 세면 길의 수만큼 걸려요. 300 × 300에서는 끝나지 않아요.",
    ],
    complexity: { time: "O(N × M)", space: "O(N × M)" },
    pitfalls: ["첫 줄과 첫 칸을 전부 1로 채우면 물웅덩이 뒤의 칸까지 1이 돼요.", "프로그래머스 원문은 물웅덩이를 (가로, 세로) 순서로 줘요. 줄과 칸을 바꿔 읽기 쉬워요.", "나머지는 더할 때마다 구해요. 파이썬은 수가 커져도 틀리지는 않지만 느려져요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1303);
      const make = (n: number, m: number, k: number) => {
        const s = new Set<string>();
        for (let i = 0; i < k; i++) {
          const [a, b] = [r.int(1, n), r.int(1, m)];
          if (a + b > 2 && a + b < n + m) s.add(`${a} ${b}`);
        }
        return `${[`${n} ${m} ${s.size}`, ...s].join("\n")}\n`;
      };
      return ["1 1 0\n", "1 4 1\n1 3\n", "1 5 0\n", ...times(8, () => make(r.int(2, 6), r.int(2, 6), r.int(0, 5))), make(300, 300, 0), make(300, 300, 1000), make(300, 1, 0)];
    },
    solve: (input) => {
      const t = reader(input);
      const [n, m, k] = [t.int(), t.int(), t.int()];
      const water = new Set(times(k, () => t.int() * 1000 + t.int()));
      const dp = new Array<number>(m + 1).fill(0);
      dp[1] = 1;
      for (let r = 1; r <= n; r++) for (let c = 1; c <= m; c++) dp[c] = water.has(r * 1000 + c) ? 0 : (dp[c] + dp[c - 1]) % 1_000_000_007;
      return String(dp[m]);
    },
  },
  {
    id: "lcs",
    topic: "dp",
    title: "순서대로 겹치는 글자",
    original: "Longest Common Subsequence",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("longest-common-subsequence", "1143. Longest Common Subsequence"), boj(9251, "9251 LCS")],
    statement: ["문자열 두 개에서 글자를 몇 개씩 지워 같은 문자열을 만들려고 해요. 남은 글자의 순서는 바꿀 수 없어요. 만들 수 있는 가장 긴 문자열의 길이를 구하세요."],
    input: ["첫째 줄과 둘째 줄에 문자열 (영문 소문자)"],
    output: ["가장 긴 공통 문자열의 길이. 없으면 0"],
    constraints: ["1 ≤ 문자열 길이 ≤ 1,000"],
    examples: [
      { input: "abcde\nace\n", output: "3", note: "ace" },
      { input: "abc\ndef\n", output: "0" },
    ],
    trigger: "‘두 문자열’ + ‘순서를 지키며 겹치는’ = 2차원 표. 두 앞부분의 답 dp[i][j]를 채워요.",
    pseudocode: "dp[i][j] = a의 앞 i글자와 b의 앞 j글자의 답\n마지막 글자가 같으면 dp[i-1][j-1] + 1\n다르면 max(dp[i-1][j], dp[i][j-1])",
    video: "NeetCode Longest Common Subsequence python",
    starter: FAST,
    answer: `${FAST}a = input().strip()
b = input().strip()
n, m = len(a), len(b)
dp = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    for j in range(1, m + 1):
        if a[i - 1] == b[j - 1]:
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
print(dp[n][m])
`,
    explain: [
      "마지막 글자가 같으면 둘을 짝지어도 손해가 없어요. 나머지 앞부분의 답에 1을 더해요.",
      "다르면 둘 중 적어도 하나는 쓰이지 않아요. a의 마지막을 버린 답과 b의 마지막을 버린 답 중 큰 것이에요.",
      "빈 문자열을 뜻하는 0번 줄과 0번 칸을 두면 가장자리를 따로 처리하지 않아도 돼요.",
    ],
    complexity: { time: "O(N × M)", space: "O(N × M)" },
    pitfalls: ["표는 1부터, 문자열은 0부터라 비교는 a[i - 1] == b[j - 1]이에요.", "연속으로 겹치는 구간(부분 문자열)과 다른 문제예요. 그때는 글자가 다르면 0이에요.", "공통으로 있는 글자 수를 세기만 하면 순서를 놓쳐요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1304);
      const make = (n: number, m: number, abc: string) => `${r.word(n, n, abc)}\n${r.word(m, m, abc)}\n`;
      return ["a\na\n", "ab\nba\n", ...times(8, () => make(r.int(1, 8), r.int(1, 8), "abc")), make(1000, 1000, "ab"), make(1000, 1000, "abcdefghijklmnopqrstuvwxyz"), make(1, 1000, "abc")];
    },
    solve: (input) => {
      const [a, b] = lines(input).map((s) => s.trim());
      // best[k]: shortest prefix of b that holds a common subsequence of length k.
      const best = [0];
      for (const c of a) {
        for (let k = best.length; k > 0; k--) {
          const at = b.indexOf(c, best[k - 1]);
          if (at >= 0 && (k === best.length || at + 1 < best[k])) best[k] = at + 1;
        }
      }
      return String(best.length - 1);
    },
  },
];

export const GREEDY: Problem[] = [
  {
    id: "max-subarray",
    topic: "greedy",
    title: "합이 가장 큰 연속 구간",
    original: "Maximum Subarray",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("maximum-subarray", "53. Maximum Subarray"), boj(1912, "1912 연속합")],
    statement: ["수 N개가 있어요. 하나 이상 이어진 구간을 골라 더한 값 중 가장 큰 값을 구하세요."],
    input: ["첫째 줄에 N", "둘째 줄에 수 N개"],
    output: ["가장 큰 합"],
    constraints: ["1 ≤ N ≤ 100,000", "수의 절댓값은 10,000 이하"],
    examples: [
      { input: "9\n-2 1 -3 4 -1 2 1 -5 4\n", output: "6", note: "4 - 1 + 2 + 1" },
      { input: "3\n-5 -2 -9\n", output: "-2", note: "하나는 꼭 골라야 해요." },
    ],
    trigger: "‘연속 구간의 최대 합’ + 음수가 있어요. 앞에서 모은 합이 음수면 끌고 갈 이유가 없으니 버리고 새로 시작해요.",
    pseudocode: "cur = 0, best = 아주 작은 수\n각 x마다 cur = max(cur, 0) + x\nbest = max(best, cur)",
    video: "NeetCode Maximum Subarray Kadane python",
    starter: FAST,
    answer: `${FAST}n = int(input())
a = list(map(int, input().split()))
cur = 0
best = float("-inf")
for x in a:
    cur = max(cur, 0) + x
    best = max(best, cur)
print(best)
`,
    explain: [
      "cur는 ‘지금 수에서 끝나는 구간의 최대 합’이에요. 앞의 합이 양수면 붙이고, 음수면 버려요.",
      "앞의 합이 음수일 때 버리는 선택은 뒤에 무엇이 와도 손해가 아니에요. 어떤 구간이든 음수인 앞부분을 떼면 더 커지니까요. 그래서 그리디가 통해요.",
      "이 풀이를 카데인 알고리즘이라고 불러요. dp[i] = max(dp[i-1], 0) + a[i]로 보면 DP이기도 해요.",
    ],
    complexity: { time: "O(N)", space: "O(1) (입력 제외)" },
    pitfalls: ["best를 0으로 시작하면 모두 음수인 입력에서 0이 나와요.", "음수를 만날 때마다 버리는 게 아니에요. 모은 합이 음수가 될 때 버려요.", "음수가 있으니 합이 커지면 줄이는 슬라이딩 윈도우는 쓸 수 없어요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1305);
      return ["1\n-7\n", "2\n0 -1\n", ...times(8, () => list(times(r.int(2, 10), () => r.int(-9, 9)))), list(times(3, () => r.int(-9, -1))), list(times(100_000, () => r.int(-10_000, 10_000))), list(times(100_000, () => r.int(-10_000, -1)))];
    },
    solve: (input) => {
      let sum = 0;
      let low = 0;
      let best = -Infinity;
      for (const x of nums(lines(input)[1])) {
        sum += x;
        best = Math.max(best, sum - low);
        low = Math.min(low, sum);
      }
      return String(best);
    },
  },
  {
    id: "jump-game",
    topic: "greedy",
    title: "끝까지 뛰어갈 수 있을까",
    original: "Jump Game",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("jump-game", "55. Jump Game"), lc("jump-game-ii", "45. Jump Game II", "비슷한 문제")],
    statement: ["칸 N개가 한 줄로 있고, 칸마다 그 자리에서 앞으로 뛸 수 있는 최대 칸 수가 적혀 있어요. 첫 칸에서 출발해 마지막 칸에 도착할 수 있으면 YES, 없으면 NO를 출력하세요."],
    input: ["첫째 줄에 N", "둘째 줄에 최대 칸 수 N개"],
    output: ["YES 또는 NO"],
    constraints: ["1 ≤ N ≤ 100,000", "0 ≤ 최대 칸 수 ≤ 100,000"],
    examples: [
      { input: "5\n2 3 1 1 4\n", output: "YES" },
      { input: "5\n3 2 1 0 4\n", output: "NO", note: "무엇을 골라도 0이 적힌 넷째 칸에서 멈춰요." },
    ],
    trigger: "‘도착할 수 있나?’만 물어요. 어디로 뛸지 고르지 말고, 지금까지 갈 수 있는 가장 먼 칸 하나만 들고 가요.",
    pseudocode: "far = 0\ni가 far보다 크면 NO\nfar = max(far, i + a[i])",
    video: "NeetCode Jump Game python",
    starter: FAST,
    answer: `${FAST}n = int(input())
a = list(map(int, input().split()))
far = 0
ok = True
for i in range(n):
    if i > far:
        ok = False
        break
    far = max(far, i + a[i])
print("YES" if ok else "NO")
`,
    explain: [
      "i번째 칸에 갈 수 있으면 그 앞의 모든 칸에도 갈 수 있어요. 덜 뛰면 되니까요. 그래서 갈 수 있는 곳은 항상 0번부터 far번까지로 이어져 있어요.",
      "어느 칸에서 뛰는 게 좋은지 고를 필요가 없고, 가장 먼 곳만 기억하면 잃는 정보가 없어요.",
      "far보다 뒤에 있는 칸을 만나면 거기는 갈 수 없고, 그 뒤도 갈 수 없어요.",
    ],
    complexity: { time: "O(N)", space: "O(1) (입력 제외)" },
    pitfalls: ["항상 최대로 뛰는 흉내를 내면 틀려요. 3 0 8 0 0 1에서 3칸을 뛰면 0에 걸리지만 2칸을 뛰면 도착해요.", "i > far를 확인하기 전에 far를 갱신하면 갈 수 없는 칸에서 뛰게 돼요.", "0이 있다고 바로 NO가 아니에요. 뛰어넘을 수 있어요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1306);
      const wall = times(100_000, (i) => (i < 99_990 ? Math.min(r.int(1, 50), 99_990 - i) : 0));
      return ["1\n0\n", "2\n0 5\n", "6\n3 0 8 0 0 1\n", ...times(9, () => list(times(r.int(3, 9), () => r.pick([0, 0, 1, 1, 2, 3])))), list(times(100_000, () => r.int(1, 9))), list(wall)];
    },
    solve: (input) => {
      const a = nums(lines(input)[1]);
      let goal = a.length - 1;
      for (let i = goal - 1; i >= 0; i--) if (i + a[i] >= goal) goal = i;
      return goal === 0 ? "YES" : "NO";
    },
  },
  {
    id: "rescue-boats",
    topic: "greedy",
    title: "두 명씩 타는 구명보트",
    original: "구명보트",
    difficulty: "보통",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(42885, "구명보트", "원문"), lc("boats-to-save-people", "881. Boats to Save People", "비슷한 문제"), pg(42862, "체육복")],
    statement: ["사람 N명을 보트로 구해요. 보트 하나에는 많아야 두 명이 타고, 몸무게의 합이 L을 넘으면 안 돼요. 모두 구하는 데 필요한 보트 수의 최솟값을 구하세요."],
    input: ["첫째 줄에 N과 L", "둘째 줄에 몸무게 N개"],
    output: ["보트 수의 최솟값"],
    constraints: ["1 ≤ N ≤ 100,000", "1 ≤ 몸무게 ≤ L ≤ 100,000"],
    examples: [
      { input: "4 100\n70 50 80 50\n", output: "3", note: "50과 50이 함께 타요." },
      { input: "3 100\n70 80 50\n", output: "3" },
    ],
    trigger: "‘둘씩 짝지어 최소 개수’ = 정렬하고 양 끝 보기. 가장 무거운 사람이 가장 가벼운 사람과도 못 타면 혼자 타야 해요.",
    pseudocode: "몸무게 정렬, l과 r은 양 끝\na[l] + a[r] <= L이면 함께 타니 l += 1\n어느 쪽이든 r은 타니 r -= 1, 보트 + 1",
    video: "프로그래머스 구명보트 그리디 파이썬 풀이",
    starter: FAST,
    answer: `${FAST}n, limit = map(int, input().split())
a = sorted(map(int, input().split()))
l, r = 0, n - 1
boats = 0
while l <= r:
    if a[l] + a[r] <= limit:
        l += 1
    r -= 1
    boats += 1
print(boats)
`,
    explain: [
      "가장 무거운 사람부터 태워요. 가장 가벼운 사람과도 함께 탈 수 없으면 누구와도 못 타니 혼자 타요.",
      "함께 탈 수 있다면 가장 가벼운 사람을 태워도 괜찮아요. 가장 가벼운 사람이 다른 사람과 짝인 최적 답이 있어도, 짝을 서로 바꾼 답이 똑같이 좋아요. 그리디가 맞는지 확인하는 ‘바꿔도 손해가 없다’ 논리예요.",
      "정렬한 뒤 양 끝에서 모이는 투 포인터라, 정렬 O(N log N)이 가장 큰 비용이에요.",
    ],
    complexity: { time: "O(N log N)", space: "O(N)" },
    pitfalls: ["while l < r로 쓰면 마지막에 남은 한 명을 빼먹어요.", "세 명 이상은 못 타요. 무게가 남아도 두 명까지예요.", "가벼운 사람끼리 먼저 태우면 무거운 사람들이 혼자 남아 보트가 늘어요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1307);
      const make = (n: number, limit: number, lo: number) => `${n} ${limit}\n${row(times(n, () => r.int(lo, limit)))}\n`;
      return ["1 5\n5\n", "3 6\n2 2 2\n", ...times(9, () => make(r.int(2, 8), r.int(5, 12), 1)), make(100_000, 100_000, 1), make(100_000, 1000, 300)];
    },
    solve: (input) => {
      const [[, limit], a] = lines(input).map(nums);
      a.sort((x, y) => y - x);
      // Most pairs: heaviest first, each with the lightest one left.
      let pairs = 0;
      for (let i = 0; i < a.length - 1 - pairs; i++) if (a[i] + a[a.length - 1 - pairs] <= limit) pairs++;
      return String(a.length - pairs);
    },
  },
];

const TURN = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const;

export const KOREAN: Problem[] = [
  {
    id: "best-album",
    topic: "korean-tests",
    title: "장르별 인기곡 모음",
    original: "베스트앨범",
    difficulty: "보통",
    badges: ["프로그래머스 고득점 Kit"],
    links: [pg(42579, "베스트앨범", "원문"), pg(42840, "모의고사")],
    statement: ["노래 N곡의 장르와 재생 수가 있어요. 노래의 번호는 0부터 차례로 매겨요. 다음 순서로 앨범에 담을 노래를 고르세요.", "① 재생 수의 합이 큰 장르부터 담아요. ② 장르 안에서는 재생 수가 많은 노래부터 최대 두 곡을 담아요. ③ 재생 수가 같으면 번호가 작은 노래가 먼저예요. 장르마다 재생 수의 합은 모두 달라요."],
    input: ["첫째 줄에 N", "다음 N줄에 장르와 재생 수"],
    output: ["담은 노래의 번호를 순서대로 공백으로 구분해 출력"],
    constraints: ["1 ≤ N ≤ 50,000", "장르는 영문 소문자 1~10자, 100가지 이하", "1 ≤ 재생 수 ≤ 10,000"],
    examples: [
      { input: "5\nclassic 500\npop 600\nclassic 150\nclassic 800\npop 2500\n", output: "4 1 3 0", note: "pop은 3100번, classic은 1450번이에요. classic의 150번짜리는 세 번째라 빠져요." },
      { input: "3\njazz 5\nrock 9\njazz 5\n", output: "0 2 1", note: "장르의 합은 jazz 10, rock 9예요." },
    ],
    trigger: "긴 지문은 규칙에 번호를 붙여 나눠요. ‘장르별로 모으기 → 합으로 정렬 → 안에서 정렬 → 두 개 자르기’ = defaultdict와 sort의 key예요.",
    pseudocode: "songs[장르]에 (재생 수, 번호), total[장르]에 합 모으기\n장르를 total이 큰 순서로 정렬\n장르마다 (-재생 수, 번호) 순서로 정렬해 앞의 두 곡",
    video: "프로그래머스 베스트앨범 해시 파이썬 풀이",
    starter: FAST,
    answer: `import sys
from collections import defaultdict
input = sys.stdin.readline

n = int(input())
songs = defaultdict(list)
total = defaultdict(int)
for i in range(n):
    genre, plays = input().split()
    songs[genre].append((-int(plays), i))
    total[genre] += int(plays)
ans = []
for genre in sorted(total, key=lambda g: -total[g]):
    for _, i in sorted(songs[genre])[:2]:
        ans.append(i)
print(*ans)
`,
    explain: [
      "규칙 세 개를 그대로 코드 세 줄로 옮겨요. 한꺼번에 처리하려 하면 꼬여요.",
      "재생 수는 큰 순서, 번호는 작은 순서라 방향이 달라요. 재생 수에 -를 붙이면 튜플 (-재생 수, 번호)를 그냥 정렬해도 돼요.",
      "[:2]는 노래가 한 곡뿐이어도 에러 없이 한 곡만 돌려줘요.",
    ],
    complexity: { time: "O(N log N)", space: "O(N)" },
    pitfalls: ["sort(reverse=True)로 한 번에 뒤집으면 재생 수가 같을 때 번호가 큰 노래가 먼저 나와요.", "가장 많이 재생된 노래가 있는 장르가 아니라, 합이 가장 큰 장르가 먼저예요.", "읽은 재생 수는 글자예요. int로 바꾸지 않으면 \"9\"가 \"10\"보다 커요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1308);
      const make = (n: number, names: string[], hi: number): string => {
        const s = times(n, () => [r.pick(names), r.int(1, hi)] as const);
        const total = new Map<string, number>();
        for (const [g, p] of s) total.set(g, (total.get(g) ?? 0) + p);
        if (new Set(total.values()).size < total.size) return make(n, names, hi);
        return `${n}\n${s.map((x) => x.join(" ")).join("\n")}\n`;
      };
      const many = times(100, (i) => `${"abcdefghij"[Math.floor(i / 10)]}${"klmnopqrst"[i % 10]}`);
      return ["1\npop 1\n", ...times(5, () => make(r.int(3, 8), ["pop", "jazz", "rock"], 4)), ...times(4, () => make(r.int(4, 9), ["a", "b"], 12)), make(50_000, many, 10_000), make(50_000, ["pop", "rock"], 20)];
    },
    solve: (input) => {
      const by = new Map<string, { sum: number; top: [number, number][] }>();
      lines(input).slice(1).forEach((l, i) => {
        const [g, p] = l.trim().split(/\s+/);
        const x = by.get(g) ?? { sum: 0, top: [] };
        by.set(g, x);
        x.sum += Number(p);
        x.top = [...x.top, [Number(p), i] as [number, number]].sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 2);
      });
      return [...by.values()].sort((a, b) => b.sum - a.sum).flatMap((x) => x.top.map((s) => s[1])).join(" ");
    },
  },
  {
    id: "spiral-matrix",
    topic: "korean-tests",
    title: "달팽이 모양으로 읽기",
    original: "Spiral Matrix",
    difficulty: "보통",
    badges: ["Blind 75", "NeetCode 150"],
    links: [lc("spiral-matrix", "54. Spiral Matrix"), boj(1913, "1913 달팽이")],
    statement: ["수가 적힌 세로 N칸, 가로 M칸의 표가 있어요. 맨 왼쪽 위에서 오른쪽으로 출발해, 시계 방향으로 돌며 안쪽으로 들어가면서 모든 수를 한 번씩 읽으세요."],
    input: ["첫째 줄에 N과 M", "다음 N줄에 수 M개"],
    output: ["읽은 순서대로 수를 공백으로 구분해 한 줄에 출력"],
    constraints: ["1 ≤ N, M ≤ 200", "수는 0 이상 100,000 이하"],
    examples: [
      { input: "3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n", output: "1 2 3 4 8 12 11 10 9 5 6 7" },
      { input: "3 1\n1\n2\n3\n", output: "1 2 3" },
    ],
    trigger: "‘격자를 돌며’ + 규칙대로 움직이기 = 시뮬레이션. 방향 배열을 두고, 벽이나 이미 간 칸을 만나면 오른쪽으로 돌아요.",
    pseudocode: "방향 = 오른쪽, 아래, 왼쪽, 위 순서\n칸을 읽고 방문 표시, 다음 칸이 밖이거나 간 칸이면 방향 바꾸기\nN × M번 반복",
    video: "NeetCode Spiral Matrix python",
    starter: FAST,
    answer: `${FAST}n, m = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
seen = [[False] * m for _ in range(n)]
dr = [0, 1, 0, -1]
dc = [1, 0, -1, 0]
r = c = d = 0
out = []
for _ in range(n * m):
    out.append(g[r][c])
    seen[r][c] = True
    nr, nc = r + dr[d], c + dc[d]
    if not (0 <= nr < n and 0 <= nc < m) or seen[nr][nc]:
        d = (d + 1) % 4
        nr, nc = r + dr[d], c + dc[d]
    r, c = nr, nc
print(*out)
`,
    explain: [
      "방향을 0, 1, 2, 3 번호로 두면 오른쪽으로 도는 것이 (d + 1) % 4 한 줄이에요. 로봇, 뱀, 달팽이 문제에 모두 쓰는 틀이에요.",
      "정확히 N × M번만 돌면 언제 끝나는지 따로 따질 필요가 없어요.",
      "위, 아래, 왼쪽, 오른쪽 경계 네 개를 두고 한 줄씩 읽으며 좁히는 방법도 있어요. 추가 메모리는 적지만 한 줄만 남았을 때를 조심해야 해요.",
    ],
    complexity: { time: "O(N × M)", space: "O(N × M)" },
    pitfalls: ["범위를 확인하기 전에 seen[nr][nc]를 보면 IndexError가 나거나, -1이 반대쪽 끝을 가리켜요.", "줄(r)은 아래로 갈수록 커져요. 수학 좌표의 위아래와 반대예요.", "경계를 좁히는 방법에서는 한 줄이나 한 칸만 남았을 때 같은 수를 두 번 읽기 쉬워요."],
    timeLimitMs: 3000,
    tests: () => {
      const r = rng(1309);
      const make = (n: number, m: number, hi = 99) => `${n} ${m}\n${times(n, () => row(times(m, () => r.int(0, hi)))).join("\n")}\n`;
      return ["1 1\n0\n", make(1, 6), make(6, 1), make(2, 2), make(3, 3), ...times(6, () => make(r.int(2, 6), r.int(2, 6))), make(200, 200, 100_000), make(200, 7, 100_000)];
    },
    solve: (input) => {
      const [, ...rows] = lines(input);
      let g = rows.map(nums);
      const out: number[] = [];
      while (g.length) {
        out.push(...g[0]);
        const rest = g.slice(1);
        // Turn the rest a quarter to the left, so its right column becomes the first row.
        g = rest.length ? times(rest[0].length, (i) => rest.map((x) => x[x.length - 1 - i])) : [];
      }
      return row(out);
    },
  },
  {
    id: "snake",
    topic: "korean-tests",
    title: "사과 먹는 뱀",
    original: "뱀",
    difficulty: "보통",
    badges: ["백준"],
    links: [boj(3190, "3190 뱀", "원문"), boj(14503, "14503 로봇 청소기")],
    statement: ["N × N 보드에서 길이 1인 뱀이 맨 왼쪽 위 칸(1, 1)에 있고 오른쪽을 봐요. 1초마다 다음 순서로 움직여요. ① 머리를 다음 칸에 둬요. ② 그 칸이 벽이거나 자기 몸이면 게임이 끝나요. ③ 그 칸에 사과가 있으면 사과가 없어지고 꼬리는 그대로예요. 사과가 없으면 꼬리가 있던 칸을 비워요.", "정해진 시간(초)이 지난 뒤 왼쪽(L)이나 오른쪽(D)으로 90도 돌아요. 게임이 몇 초에 끝나는지 구하세요."],
    input: ["첫째 줄에 N", "둘째 줄에 사과의 수 K", "다음 K줄에 사과가 있는 줄 번호와 칸 번호 (1부터 세요)", "다음 줄에 방향을 바꾸는 횟수 T", "다음 T줄에 시간 X와 방향 C (X가 작은 것부터)"],
    output: ["게임이 끝나는 시간(초)"],
    constraints: ["2 ≤ N ≤ 100", "0 ≤ K ≤ 100", "1 ≤ T ≤ 100", "1 ≤ X ≤ 10,000", "사과는 서로 다른 칸에 있고, (1, 1)에는 없어요"],
    examples: [
      { input: "4\n1\n1 2\n1\n2 D\n", output: "6", note: "2초에 (1, 3)에서 오른쪽으로 돌아 아래로 가요. 6초에 벽에 부딪혀요." },
      { input: "5\n4\n1 2\n1 3\n1 4\n1 5\n3\n4 D\n5 D\n6 D\n", output: "7", note: "사과 4개를 먹어 길이가 5예요. 작게 돌다가 자기 몸에 부딪혀요." },
    ],
    trigger: "‘1초마다’, ‘순서로 움직여요’ = 시뮬레이션. 뱀의 몸은 앞에 넣고 뒤에서 빼는 deque예요.",
    pseudocode: "매초 머리의 다음 칸 계산, 벽이나 몸이면 끝\n머리 추가, 사과가 없으면 꼬리 빼기\n지금 시간에 돌 방향이 있으면 d 바꾸기",
    video: "백준 3190 뱀 파이썬 풀이",
    starter: FAST,
    answer: `import sys
from collections import deque
input = sys.stdin.readline

n = int(input())
apples = set()
for _ in range(int(input())):
    r, c = map(int, input().split())
    apples.add((r, c))
turn = {}
for _ in range(int(input())):
    x, side = input().split()
    turn[int(x)] = side
dr = [0, 1, 0, -1]
dc = [1, 0, -1, 0]
r = c = 1
d = 0
snake = deque([(1, 1)])
time = 0
while True:
    time += 1
    r += dr[d]
    c += dc[d]
    if not (1 <= r <= n and 1 <= c <= n) or (r, c) in snake:
        break
    snake.append((r, c))
    if (r, c) in apples:
        apples.remove((r, c))
    else:
        snake.popleft()
    if time in turn:
        d = (d + 1) % 4 if turn[time] == "D" else (d - 1) % 4
print(time)
`,
    explain: [
      "지문에 적힌 순서를 그대로 옮기는 게 전부예요. 머리 이동 → 충돌 확인 → 사과 확인 → 꼬리 → 방향 바꾸기 순서를 주석으로 먼저 적어 두면 안전해요.",
      "몸은 머리 쪽에 하나 붙고 꼬리 쪽에서 하나 빠져요. 양 끝만 바뀌니 deque가 딱 맞아요.",
      "(r, c) in snake는 몸의 길이만큼 걸려요. 길이가 101 이하라 괜찮지만, 길어지면 몸 칸을 set으로도 들고 있어요.",
    ],
    complexity: { time: "O(걸린 시간 × 뱀의 길이)", space: "O(N²)" },
    pitfalls: ["충돌은 꼬리를 빼기 전에 확인해요. 꼬리가 있던 칸으로 들어가도 부딪힌 거예요.", "먹은 사과를 지우지 않으면 같은 칸에서 또 길어져요.", "방향은 X초의 움직임이 끝난 뒤에 바꿔요. 움직이기 전에 바꾸면 한 칸씩 어긋나요."],
    timeLimitMs: 4000,
    tests: () => {
      const r = rng(1310);
      const make = (n: number, k: number, turns: [number, string][]) => {
        const s = new Set<string>();
        while (s.size < k) {
          const [a, b] = [r.int(1, n), r.int(1, n)];
          if (a + b > 2) s.add(`${a} ${b}`);
        }
        return `${[n, k, ...s, turns.length, ...turns.map((t) => t.join(" "))].join("\n")}\n`;
      };
      const wander = (t: number, gap: number) => {
        let x = 0;
        return times(t, () => [(x += r.int(1, gap)), r.pick(["D", "D", "L"])] as [number, string]);
      };
      const loop = times(100, (i) => [(i + 1) * 99, "D"] as [number, string]);
      return [
        "2\n0\n1\n1 D\n", "3\n0\n4\n1 D\n2 D\n3 D\n4 D\n", "4\n3\n1 2\n1 3\n2 3\n3\n2 D\n3 D\n4 D\n",
        ...times(6, () => make(r.int(3, 5), r.int(2, 7), times(4, (i) => [2 * i + r.int(1, 2), "D"] as [number, string]))),
        ...times(4, () => make(r.int(4, 8), r.int(3, 9), wander(5, 3))),
        make(100, 100, loop), make(100, 5, wander(100, 40)), "100\n0\n1\n10000 L\n",
      ];
    },
    solve: (input) => {
      const t = reader(input);
      const n = t.int();
      const at = (r: number, c: number) => r * 1000 + c;
      const apples = new Set(times(t.int(), () => at(t.int(), t.int())));
      const turn = new Map(times(t.int(), () => [t.int(), t.str()] as const));
      // Every cell the head has been on; the body is its last `size` entries.
      const path = [at(1, 1)];
      let [r, c, d, size] = [1, 1, 0, 1];
      for (let time = 1; ; time++) {
        r += TURN[d][0];
        c += TURN[d][1];
        if (r < 1 || c < 1 || r > n || c > n || path.slice(-size).includes(at(r, c))) return String(time);
        path.push(at(r, c));
        if (apples.delete(at(r, c))) size++;
        const side = turn.get(time);
        if (side) d = (d + (side === "D" ? 1 : 3)) % 4;
      }
    },
  },
];
