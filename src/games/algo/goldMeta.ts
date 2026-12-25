/**
 * Guide ("막혔어요"), naive-vs-optimal and anatomy entries for the
 * gold-level problems in `problems/gold.ts`. Spread into GUIDES, OPTIMAL
 * and ANATOMY so every problem id has all three.
 */
import type { Anatomy, StructureUse } from "./anatomy";
import type { Guide } from "./guides";
import type { Optimal } from "./optimal";
import { rng } from "./util";

type Rng = ReturnType<typeof rng>;

const body = (head: string, rows: string[]) => `${head}\n${rows.join("\n")}${rows.length ? "\n" : ""}`;
const cells = (r: Rng, R: number, C: number, p: number, yes: string, no: string) =>
  Array.from({ length: R }, () => Array.from({ length: C }, () => (r.next() < p ? yes : no)).join(""));

const READLINE: StructureUse = {
  name: "빠른 입력",
  python: "sys.stdin.readline",
  role: "입력이 수만 줄 이상이라 줄 단위 빠른 읽기를 써요.",
  methods: [{ call: "input = sys.stdin.readline", cost: "줄당 O(줄 길이)", how: "input()과 같은 일을 하지만 부가 처리가 없어 훨씬 빨라요." }],
};

const DEQUE_BFS = (what: string): StructureUse => ({
  name: "큐 (BFS)",
  python: "collections.deque",
  role: `${what}을 가까운 순서대로 처리하려고 먼저 넣은 것을 먼저 꺼내는 큐를 써요.`,
  methods: [
    { call: "q.popleft()", cost: "O(1)", how: "deque는 양쪽 끝 넣기·빼기가 O(1)이에요. list.pop(0)은 O(N)이라 쓰면 안 돼요." },
    { call: "q.append(...)", cost: "O(1)", how: "새로 닿은 칸을 큐 뒤에 넣어요." },
  ],
});

export const GOLD_GUIDES: Record<string, Guide> = {
  "2-3": {
    restate: "격자 위 로봇에게 L·R·F·B 명령을 차례로 내려요. 벽이나 격자 밖으로는 안 움직이고, 마지막 위치와 머문 칸 수를 구해요.",
    trace: ["(3,1) 위쪽 시작. F → (2,1), F → (1,1) 벽이라 그대로", "R로 오른쪽을 보고 F, F → (2,2), (2,3)", "…끝까지 따라가면 (1,3), 머문 칸 5개"],
    steps: [
      { q: "방향 d(0 위, 1 오른쪽, 2 아래, 3 왼쪽)에서 왼쪽으로 돌면?", choices: ["(d + 3) % 4", "(d + 1) % 4", "d - 1"], answer: 0, why: "−1 대신 +3을 하면 0에서 3으로 자연스럽게 넘어가요. 음수가 안 생겨요." },
      { q: "이동할 칸을 정하기 전에 먼저 할 일은?", choices: ["격자 안인지, 벽이 아닌지 확인", "방향 바꾸기", "칸 수 세기"], answer: 0, why: "막히면 제자리라는 규칙이에요. 파이썬은 음수 인덱스가 에러 없이 반대편을 가리켜서 검사가 꼭 필요해요." },
      { q: "서로 다른 머문 칸 수를 세려면?", choices: ["(r, c)를 set에 넣고 len", "이동 횟수 세기", "명령 길이"], answer: 0, why: "같은 칸을 여러 번 지날 수 있어서 set으로 중복을 없애요." },
    ],
    edges: ["1×1 격자", "모든 명령이 벽에 막힘", "B 이동 뒤 방향 유지"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 4);
      const m = r.int(1, 4);
      const g = cells(r, n, m, 0.25, "#", ".").map((x) => x.split(""));
      const sr = r.int(0, n - 1);
      const sc = r.int(0, m - 1);
      g[sr][sc] = ".";
      const k = r.int(1, 8);
      return `${n} ${m}\n${sr} ${sc} ${r.int(0, 3)}\n${g.map((x) => x.join("")).join("\n")}\n${k}\n${Array.from({ length: k }, () => r.pick(["F", "L", "R", "B"])).join("")}\n`;
    },
  },
  "3-3": {
    restate: "N×N 표에서 직사각형 (x1, y1)~(x2, y2)의 합을 질문마다 빠르게 답해요.",
    trace: ["P[i][j] = (1,1)~(i,j) 합 표를 만듦", "(2,2)~(3,4): P[3][4] − P[1][4] − P[3][1] + P[1][1] = 42 − 10 − 6 + 1 = 27", "질문마다 네 칸만 보면 끝"],
    steps: [
      { q: "질문마다 직사각형을 직접 더하면 최악 연산 수는?", choices: ["25만 × 10만 = 250억", "10만", "25만"], answer: 0, why: "N = 500이면 직사각형 하나가 최대 25만 칸이에요. 미리 계산이 필요해요." },
      { q: "P[i][j]를 채우는 식은?", choices: ["a + P[i−1][j] + P[i][j−1] − P[i−1][j−1]", "a + P[i−1][j] + P[i][j−1]", "P[i−1][j−1] + a"], answer: 0, why: "위·왼쪽 직사각형을 더하면 왼쪽 위가 두 번 들어가서 한 번 빼요." },
      { q: "질문 답에서 마지막에 더하는 칸은?", choices: ["P[x1−1][y1−1]", "P[x2][y2]", "P[x1][y1]"], answer: 0, why: "위 띠와 왼쪽 띠를 빼면 왼쪽 위 모서리가 두 번 빠져서 한 번 더해요(포함-배제)." },
    ],
    edges: ["x1 = x2, y1 = y2 (한 칸)", "전체 표", "0만 있는 표"],
    scale: 1e5,
    small: (r) => {
      const n = r.int(1, 4);
      const m = r.int(1, 4);
      const rows = Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(0, 9)).join(" "));
      const qs = Array.from({ length: m }, () => {
        const x1 = r.int(1, n);
        const y1 = r.int(1, n);
        return `${x1} ${y1} ${r.int(x1, n)} ${r.int(y1, n)}`;
      });
      return `${n} ${m}\n${rows.join("\n")}\n${qs.join("\n")}\n`;
    },
  },
  "5-3": {
    restate: "각 수마다 오른쪽에서 처음 나오는 더 큰 수를 찾아요. 없으면 −1.",
    trace: ["3: 스택에 넣음 [3]", "5: 3 < 5라 3의 답 5, 꺼내고 5를 넣음 [5]. 2: 넣음 [5, 2]", "7: 2와 5의 답이 7, 꺼냄. 남은 7은 −1 → 5 7 7 −1"],
    steps: [
      { q: "스택에 남아 있는 것은 어떤 위치들인가요?", choices: ["아직 오큰수를 못 찾은 위치", "이미 답을 찾은 위치", "가장 큰 수의 위치"], answer: 0, why: "더 큰 수를 만나기를 기다리는 위치들이에요. 위로 갈수록 값이 작아요." },
      { q: "새 수 x가 오면 스택에서 꺼내는 조건은?", choices: ["맨 위의 값 < x", "맨 위의 값 ≤ x", "맨 위의 값 > x"], answer: 0, why: "같은 값은 '더 큰 수'가 아니라서 <예요." },
      { q: "while이 안쪽에 있는데도 O(N)인 이유는?", choices: ["각 위치가 한 번 들어가고 한 번만 나와서", "while이 한 번만 돌아서", "N이 작아서"], answer: 0, why: "꺼내는 총 횟수가 N을 넘을 수 없어요(분할 상환 분석)." },
    ],
    edges: ["모두 같은 수 → 전부 −1", "오름차순 → 다음 수가 답", "내림차순 → 전부 −1"],
    scale: 5e5,
    small: (r) => {
      const n = r.int(1, 7);
      return `${n}\n${Array.from({ length: n }, () => r.int(1, 5)).join(" ")}\n`;
    },
  },
  "6-3": {
    restate: "흑백 이미지를 한 색이면 한 글자로, 섞여 있으면 네 조각으로 나눠 괄호로 묶는 쿼드트리 문자열로 바꿔요.",
    trace: ["8×8 전체는 섞여 있음 → '(' 열고 네 조각", "왼쪽 위 4×4도 섞여 있음 → 다시 네 조각 '(110(0101))'", "모든 조각을 처리하고 ')'로 닫기"],
    steps: [
      { q: "재귀가 멈추는 조건은?", choices: ["영역이 한 색", "크기가 2", "괄호가 4개"], answer: 0, why: "크기 1이면 반드시 한 색이라 재귀는 꼭 끝나요." },
      { q: "나누는 순서는?", choices: ["왼쪽 위 → 오른쪽 위 → 왼쪽 아래 → 오른쪽 아래", "왼쪽 위 → 왼쪽 아래 → 오른쪽 위 → 오른쪽 아래", "아무 순서"], answer: 0, why: "문제의 출력 형식이 이 순서예요. 행을 먼저, 열을 나중에 움직여요." },
      { q: "각 영역이 단색인지 매번 끝까지 훑는다. 체스판처럼 색이 번갈아 나타나 끝까지 분할할 때, 모든 검사에서 읽는 칸 수는?", choices: ["각 깊이에서 총 N²칸이므로 Θ(N² log N)", "분할한 영역이 겹치지 않으므로 Θ(N²)", "자식이 넷이므로 깊이마다 읽는 총 칸 수가 네 배"], answer: 0, why: "같은 깊이 안에서는 칸이 겹치지 않지만 다음 깊이에서 그 칸을 다시 읽어요. 이 분석은 단색 검사를 조기에 끝내지 않는 구현에 해당해요." },
    ],
    edges: ["N = 1", "전체가 한 색", "체크무늬(모두 쪼개짐)"],
    scale: 64,
    small: (r) => {
      const n = r.pick([1, 2, 4]);
      return body(String(n), cells(r, n, n, 0.5, "1", "0"));
    },
  },
  "7-3": {
    restate: "모든 강의를 겹치지 않게 넣을 때 필요한 최소 강의실 수를 구해요. 끝나자마자 같은 방에서 시작할 수 있어요.",
    trace: ["시작 순: (1,3) (2,4) (3,5)", "(1,3) 방1, (2,4)는 방1이 3시에 비어서 새 방2", "(3,5): 가장 빨리 비는 방1(3시)을 이어 씀 → 방 2개"],
    steps: [
      { q: "강의를 어떤 순서로 볼까요?", choices: ["시작 시각 순", "끝나는 시각 순", "길이 순"], answer: 0, why: "시간 순서대로 강의실을 배정해야 '지금 빈 방'을 정확히 알 수 있어요." },
      { q: "확인해야 할 방은?", choices: ["가장 빨리 비는 방 하나", "모든 방", "가장 최근에 연 방"], answer: 0, why: "그 방도 안 비었다면 다른 방은 더 늦게 비어요. 그래서 최소 힙의 맨 앞만 보면 돼요." },
      { q: "rooms[0] ≤ s일 때 할 일은?", choices: ["꺼내고 t를 넣기 (방 재사용)", "t만 넣기", "아무것도 안 함"], answer: 0, why: "그 방을 이어 쓰니 그 방의 끝나는 시각이 t로 바뀌어요. heapreplace 한 번이에요." },
    ],
    edges: ["강의 1개", "끝 = 다음 시작", "모두 겹침 → N개"],
    scale: 2e5,
    small: (r) => {
      const n = r.int(1, 6);
      return body(
        String(n),
        Array.from({ length: n }, () => {
          const s = r.int(0, 8);
          return `${s} ${s + r.int(1, 4)}`;
        }),
      );
    },
  },
  "8-3": {
    restate: "익은 토마토가 하루마다 상하좌우로 퍼질 때 모두 익는 최소 날짜를 구해요. 다 익을 수 없으면 −1, 처음부터 다 익었으면 0.",
    trace: ["익은 토마토 위치를 모두 큐에 넣음 (1일째 표시)", "BFS로 퍼지며 g = g[이전] + 1을 적음", "0이 남았으면 −1, 아니면 최댓값 − 1"],
    steps: [
      { q: "익은 토마토마다 빈 거리표에서 BFS한 뒤 칸별 최소 거리를 취하면 날짜는 맞는다. 시작점이 K개인 열린 격자에서 같은 답을 한 번에 구하려면?", choices: ["시작점 K개를 모두 거리 0으로 넣고 한 큐를 처리한다", "첫 BFS가 끝난 뒤 다음 시작점을 같은 방문표로 처리한다", "맨 가운데 시작점만 거리 0으로 두고 최대 거리를 반으로 줄인다"], answer: 0, why: "거리 0인 칸을 모두 먼저 처리하면 이후 각 층이 가장 가까운 시작점까지의 거리예요. 격자 전체를 K번 훑는 비용도 줄어요." },
      { q: "답이 −1인 경우는?", choices: ["BFS 후에도 0이 남음", "−1 칸이 있음", "익은 토마토가 하나"], answer: 0, why: "빈칸(−1)에 막혀 닿지 못한 토마토가 있다는 뜻이에요." },
      { q: "탐색이 끝나면 기록한 최대 날짜만 반환하는 구현이 있다. 어떤 한 줄 상자에서 실패할까? −1은 빈칸이다.", choices: ["[1, 0, −1, 0]", "[1, 0, −1, 1]", "[1, 0, 0, 0]"], answer: 0, why: "첫 상자의 맨 오른쪽 토마토는 끝까지 익지 않아요. 방문한 칸의 마지막 날짜만으로는 미방문 토마토를 알아낼 수 없어요." },
    ],
    edges: ["처음부터 모두 익음 → 0", "막힌 토마토 → −1", "빈칸이 많은 창고"],
    scale: 2.5e5,
    small: (r) => {
      const m = r.int(2, 4);
      const n = r.int(2, 4);
      const g = Array.from({ length: n }, () => Array.from({ length: m }, () => r.pick([0, 0, 0, -1, 1])));
      g[r.int(0, n - 1)][r.int(0, m - 1)] = 1;
      return body(`${m} ${n}`, g.map((x) => x.join(" ")));
    },
  },
  "8-4": {
    restate: "벽을 최대 한 개 부술 수 있을 때 (1,1)에서 (N,M)까지 최단 경로의 칸 수를 구해요.",
    trace: ["상태 (r, c, 부쉈나)로 BFS 시작: (0,0,0) 거리 1", "빈칸은 같은 층, 벽은 부순 적 없을 때만 층 1로", "도착 칸이 큐에서 처음 나오면 그 거리가 답"],
    steps: [
      { q: "visited를 칸마다 하나만 두면 생기는 문제는?", choices: ["벽을 부순 경로가 먼저 칸을 차지해 안 부순 경로를 막음", "시간 초과", "문제없음"], answer: 0, why: "같은 칸이라도 '아직 부술 수 있는' 상태가 더 멀리 갈 수 있어요. 상태가 다르면 따로 방문해야 해요." },
      { q: "벽 칸으로 이동할 수 있는 조건은?", choices: ["아직 벽을 부순 적 없음", "항상", "거리가 짝수일 때"], answer: 0, why: "한 번만 부술 수 있으니 b == 0일 때만 b = 1 층으로 올라가요." },
      { q: "이 BFS의 시간 복잡도는?", choices: ["O(2 × N × M)", "O((N × M)²)", "O(N × M × 4ᴺ)"], answer: 0, why: "상태가 칸 수의 2배일 뿐이에요. 벽마다 따로 BFS를 하면 O((NM)²)예요." },
    ],
    edges: ["1×1 지도 → 1", "벽 없이 도착 가능", "벽을 두 개 부숴야 함 → −1"],
    scale: 9e4,
    small: (r) => {
      const n = r.int(1, 4);
      const m = r.int(1, 4);
      const g = cells(r, n, m, 0.45, "1", "0").map((x) => x.split(""));
      g[0][0] = "0";
      g[n - 1][m - 1] = "0";
      return body(`${n} ${m}`, g.map((x) => x.join("")));
    },
  },
  "9-3": {
    restate: "두 문자열에서 순서를 지키며 공통으로 고를 수 있는 가장 긴 글자열의 길이를 구해요.",
    trace: ["dp[i][j] = A 앞 i글자, B 앞 j글자의 LCS", "글자가 같으면 왼쪽 위 + 1, 다르면 위와 왼쪽 중 큰 값", "ACAYKP / CAPCAK → dp[6][6] = 4 (ACAK)"],
    steps: [
      { q: "A[i−1] == B[j−1]일 때 dp[i][j]는?", choices: ["dp[i−1][j−1] + 1", "dp[i−1][j] + 1", "max(dp[i−1][j], dp[i][j−1])"], answer: 0, why: "두 마지막 글자를 짝지으면 둘 다 빼고 남은 앞부분의 LCS에 1을 더해요." },
      { q: "글자가 다를 때 dp[i][j]는?", choices: ["max(dp[i−1][j], dp[i][j−1])", "dp[i−1][j−1]", "0"], answer: 0, why: "둘 중 적어도 하나는 답에 못 쓰여요. A 글자를 빼 본 경우와 B 글자를 빼 본 경우 중 큰 쪽이에요." },
      { q: "LCS 길이만 구하려고 한 행을 왼쪽부터 덮어쓴다. 글자가 같을 때 쓸 왼쪽 위 값을 어떻게 보존할까?", choices: ["각 칸을 덮기 전 원래 값을 저장해 다음 열로 넘긴다", "바로 왼쪽의 새 값을 그대로 쓴다", "이전 행의 같은 열 값에 항상 1을 더한다"], answer: 0, why: "직전 열을 갱신하기 전의 값이 지금 칸에서 본 이전 행·이전 열이에요. 새 왼쪽 값을 쓰면 같은 글자를 여러 번 짝지을 수 있어요." },
    ],
    edges: ["공통 글자 없음 → 0", "같은 문자열 → 길이", "한 글자짜리"],
    scale: 1e6,
    small: (r) => `${r.word(1, 6, "ABC")}\n${r.word(1, 6, "ABC")}\n`,
  },
  "9-4": {
    restate: "판다가 더 큰 칸으로만 옮길 때 가장 오래 머물 수 있는 칸 수를 구해요. 시작 칸은 자유예요.",
    trace: ["dp[칸] = 1 + max(dp[더 큰 이웃])", "값이 큰 칸부터 계산하면 이웃 답이 항상 먼저 있음", "예제: 가장 긴 길은 4칸"],
    steps: [
      { q: "dp[칸]을 계산하려면 어떤 칸의 답이 먼저 필요할까요?", choices: ["대나무가 더 많은 이웃", "더 적은 이웃", "왼쪽 위 칸"], answer: 0, why: "판다는 더 많은 칸으로만 가니까 그 칸들의 답을 써요." },
      { q: "그래서 계산 순서는?", choices: ["대나무 양 내림차순", "행 순서", "오름차순"], answer: 0, why: "큰 값부터 처리하면 필요한 답이 항상 이미 계산돼 있어요." },
      { q: "재귀 + @cache 풀이의 위험은?", choices: ["깊이가 N²까지 가서 RecursionError", "답이 틀림", "느림"], answer: 0, why: "N = 300이면 9만 단계 재귀가 될 수 있어요. 정렬 순서 DP는 재귀가 없어요." },
    ],
    edges: ["모두 같은 값 → 1", "N = 1", "뱀처럼 이어지는 증가 경로"],
    scale: 9e4,
    small: (r) => {
      const n = r.int(1, 4);
      return body(String(n), Array.from({ length: n }, () => Array.from({ length: n }, () => r.int(1, 6)).join(" ")));
    },
  },
  "10-4": {
    restate: "한 방향 버스 노선들로 모든 도시 쌍의 최소 비용을 표로 구해요. 갈 수 없으면 0.",
    trace: ["d를 직행 비용(여러 노선이면 최소)으로 채움, 자기 자신은 0", "k = 1..N마다 d[i][j] = min(d[i][j], d[i][k] + d[k][j])", "∞는 0으로 바꿔 출력"],
    steps: [
      { q: "세 반복문 중 맨 바깥은?", choices: ["거쳐 가는 도시 k", "출발 i", "도착 j"], answer: 0, why: "k단계가 끝나야 '1~k번만 거치는 최단 거리'가 완성돼요. 순서를 바꾸면 틀려요." },
      { q: "같은 (a, b) 노선이 여러 번 나오면?", choices: ["가장 싼 비용만 남긴다", "마지막 것으로 덮어쓴다", "더한다"], answer: 0, why: "다른 노선이 따로 있는 거라 더 싼 걸 타면 돼요." },
      { q: "정점 수와 간선 수가 각각 두 배가 됐다. 플로이드의 거리 행렬 공간과 세 겹 루프 반복 횟수는 각각 어떻게 변할까?", choices: ["약 4배와 8배", "약 2배와 4배", "약 4배와 4배"], answer: 0, why: "행과 열이 두 배씩 늘고, 출발·도착 쌍마다 시도하는 중간 정점 수도 두 배로 늘어요. 간선 수는 세 겹 루프의 범위를 정하지 않아요." },
    ],
    edges: ["갈 수 없는 쌍 → 0", "중복 노선", "자기 자신 → 0"],
    scale: 100,
    small: (r) => {
      const n = r.int(2, 4);
      const m = r.int(1, 6);
      return body(
        `${n}\n${m}`,
        Array.from({ length: m }, () => {
          const a = r.int(1, n);
          let b = r.int(1, n);
          while (b === a) b = r.int(1, n);
          return `${a} ${b} ${r.int(1, 9)}`;
        }),
      );
    },
  },
};

export const GOLD_OPTIMAL: Record<string, Optimal> = {
  "2-3": {
    naive: { idea: "방향마다 if문 네 개로 이동 처리, 머문 칸은 리스트에 넣고 in으로 중복 확인", complexity: "O(K²)", ops: "최악 약 100억 번 (리스트 in)" },
    best: { idea: "방향 표 dr/dc + set으로 머문 칸 관리", complexity: "O(N × M + K)", ops: "약 11만 번" },
    why: "명령을 모두 실행해야 하니 O(K)가 하한이에요. set 덕분에 중복 확인이 O(1)이에요.",
  },
  "3-3": {
    naive: { idea: "질문마다 직사각형 안의 수를 모두 더하기", complexity: "O(M × N²)", ops: "약 250억 번" },
    best: { idea: "2차원 누적 합 표를 만들고 포함-배제로 O(1) 답", complexity: "O(N² + M)", ops: "약 35만 번" },
    why: "표를 한 번은 읽어야 하니 O(N²), 질문을 한 번은 읽어야 하니 O(M)이 하한이에요.",
  },
  "5-3": {
    naive: { idea: "각 원소마다 오른쪽을 훑어 처음 나오는 큰 수 찾기", complexity: "O(N²)", ops: "최악 약 1,250억 번" },
    best: { idea: "답을 기다리는 위치를 단조 스택에 쌓고, 큰 수가 오면 꺼내며 답 적기", complexity: "O(N)", ops: "약 100만 번 (넣기 50만 + 빼기 50만)" },
    why: "모든 원소를 한 번은 읽어야 하니 O(N)이 하한이에요.",
  },
  "6-3": {
    naive: { idea: "크기마다 모든 칸을 새로 검사하며 쪼개기 (문자 하나씩 비교)", complexity: "O(N² log N)", ops: "약 2.5만 번 (N = 64)" },
    best: { idea: "같은 분할 정복이지만 행 단위 문자열 비교로 한 색 검사", complexity: "O(N² log N)", ops: "약 2.5만 번, 비교가 C 속도" },
    why: "출력 자체가 쪼개진 구조를 따라가니 분할 정복이 표준 풀이예요. N이 작아 어느 쪽이든 빨라요.",
  },
  "7-3": {
    naive: { idea: "강의마다 열려 있는 모든 방을 훑어 빈 방 찾기", complexity: "O(N × 방 수) = 최악 O(N²)", ops: "최악 약 400억 번" },
    best: { idea: "시작 순 정렬 + 끝나는 시각 최소 힙에서 가장 빨리 비는 방만 확인", complexity: "O(N log N)", ops: "약 350만 번" },
    why: "시작 순서를 알려면 정렬이 필요하니 O(N log N)이 사실상 하한이에요.",
  },
  "8-3": {
    naive: { idea: "하루마다 격자 전체를 훑어 익은 토마토 옆을 익히기", complexity: "O(날짜 × N × M)", ops: "최악 약 1,250억 번" },
    best: { idea: "익은 토마토 전부를 큐에 넣고 다중 시작 BFS 한 번", complexity: "O(N × M)", ops: "약 100만 번 (25만 칸 × 4방향)" },
    why: "모든 칸의 익는 날을 알아야 하니 칸 수만큼은 봐야 해요.",
  },
  "8-4": {
    naive: { idea: "벽을 하나씩 부순 지도마다 BFS", complexity: "O((N × M)²)", ops: "약 80억 번" },
    best: { idea: "상태 (r, c, 부쉈나)로 넓힌 BFS 한 번", complexity: "O(N × M)", ops: "약 72만 번 (상태 18만 × 4방향)" },
    why: "상태 수가 2NM이고 각 상태를 한 번만 처리하니 더 줄일 수 없어요.",
  },
  "9-3": {
    naive: { idea: "A의 모든 부분 수열이 B에 있는지 확인", complexity: "O(2ᴺ × M)", ops: "사실상 불가능" },
    best: { idea: "앞부분끼리의 LCS를 표로 채우는 DP (두 줄만 유지)", complexity: "O(N × M)", ops: "약 100만 번" },
    why: "일반적인 두 문자열의 LCS는 O(N × M)보다 크게 빠른 방법이 알려져 있지 않아요.",
  },
  "9-4": {
    naive: { idea: "모든 칸에서 DFS로 모든 증가 경로를 따라가기", complexity: "지수 시간", ops: "사실상 불가능" },
    best: { idea: "값 내림차순으로 dp[칸] = 1 + max(dp[더 큰 이웃])", complexity: "O(N² log N)", ops: "약 150만 번" },
    why: "모든 칸의 답이 필요하니 O(N²)이 하한이고, 정렬이 log를 더해요. 메모이제이션 DFS도 같은 O(N²)이에요.",
  },
  "10-4": {
    naive: { idea: "모든 쌍마다 DFS로 모든 경로를 따라가 최소 찾기", complexity: "지수 시간", ops: "사실상 불가능" },
    best: { idea: "거쳐 갈 도시 k를 늘려 가는 플로이드–워셜", complexity: "O(N³)", ops: "100만 번" },
    why: "N이 100으로 작아 O(N³)이 가장 간단하고 충분해요. (출발점마다 다익스트라 O(N × M log M)는 M이 커서 더 느려요.)",
  },
};

export const GOLD_ANATOMY: Record<string, Anatomy> = {
  "2-3": {
    structures: [
      { name: "방향 표", python: "list (dr, dc)", role: "방향 번호를 (행 변화, 열 변화)로 바꿔 네 방향을 한 줄로 처리해요.", methods: [{ call: "d = (d + 1) % 4", cost: "O(1)", how: "오른쪽 회전. 4가 되면 0으로 돌아가요." }, { call: "r + dr[d] * s", cost: "O(1)", how: "s = 1이면 앞으로, −1이면 뒤로 한 칸이에요." }] },
      { name: "머문 칸 집합", python: "set[tuple]", role: "같은 칸을 여러 번 지나도 한 번만 세요.", methods: [{ call: "seen.add((r, c))", cost: "O(1)", how: "튜플은 해시가 되어 집합에 넣을 수 있어요." }, { call: "len(seen)", cost: "O(1)", how: "집합 크기는 저장돼 있어요." }] },
      READLINE,
    ],
    steps: [
      { step: "격자 읽기", cost: "O(N × M)", why: "N줄을 읽어요." },
      { step: "명령 실행", cost: "O(K)", why: "명령마다 상수 번 계산이에요." },
    ],
    total: "O(N × M + K)",
    sum: "읽기와 실행이 각각 한 번씩이라 둘을 더해요.",
    space: "O(N × M) — 격자와 집합",
  },
  "3-3": {
    structures: [
      { name: "2차원 누적 합 표", python: "list[list[int]] (N+1)×(N+1)", role: "직사각형 합을 O(1)에 꺼내려고 미리 더해 둔 표예요. 0번 행·열이 경계 검사를 없애요.", methods: [{ call: "P[i][j] = P[i - 1][j] + s", cost: "O(1)", how: "s는 이번 행의 왼쪽부터 j열까지 합이에요. 위 직사각형에 이번 행 조각을 더해요." }, { call: "P[x2][y2] - P[x1-1][y2] - P[x2][y1-1] + P[x1-1][y1-1]", cost: "O(1)", how: "표에서 네 칸만 읽는 포함-배제예요." }] },
      READLINE,
      { name: "출력 모으기", python: "list + str.join", role: "답 10만 줄을 한 번에 출력해요.", methods: [{ call: '"\\n".join(map(str, out))', cost: "O(M)", how: "print를 10만 번 부르지 않아요." }] },
    ],
    steps: [
      { step: "표 채우기", cost: "O(N²)", why: "칸마다 한 번 더해요." },
      { step: "질문 답하기", cost: "O(M)", why: "질문마다 네 칸을 읽어요." },
    ],
    total: "O(N² + M)",
    sum: "25만 + 10만. 질문마다 직접 더하면 250억 번이에요.",
    space: "O(N²) — 누적 합 표",
  },
  "5-3": {
    structures: [
      { name: "단조 스택", python: "list (append / pop)", role: "아직 오큰수를 못 찾은 위치를 쌓아요. 위로 갈수록 값이 작아요.", methods: [{ call: "stack.pop()", cost: "O(1)", how: "맨 위 위치를 꺼내 그 답을 x로 적어요." }, { call: "stack.append(i)", cost: "O(1)", how: "x의 위치를 넣고 다음 수를 기다려요." }, { call: "a[stack[-1]] < x", cost: "O(1)", how: "맨 위만 보면 돼요. 그 아래는 더 크니까요." }] },
      READLINE,
    ],
    steps: [
      { step: "넣기", cost: "O(N)", why: "위치마다 한 번 넣어요." },
      { step: "꺼내기 (while 전체)", cost: "O(N)", why: "넣은 것보다 많이 꺼낼 수 없어요." },
      { step: "출력", cost: "O(N)", why: "join으로 한 번에 출력해요." },
    ],
    total: "O(N)",
    sum: "while이 for 안에 있어도 꺼내는 총 횟수가 N 이하라 O(N)이에요(분할 상환).",
    space: "O(N) — 스택과 답 배열",
  },
  "6-3": {
    structures: [
      { name: "재귀 (분할 정복)", python: "def go(r, c, size)", role: "같은 모양의 작은 문제 네 개로 쪼개요.", methods: [{ call: "go(r, c, h) … 4번", cost: "T(N) = 4T(N/2) + O(N²)", how: "크기가 반이 되는 네 조각을 같은 함수로 처리해요." }, { call: "g[i][c:c + size] == first * size", cost: "O(size)", how: "행 조각을 문자열로 한 번에 비교해요." }] },
      { name: "결과 조각 모으기", python: "list + str.join", role: "문자열을 매번 이어 붙이지 않고 마지막에 한 번 합쳐요.", methods: [{ call: 'out.append("(")', cost: "O(1)", how: "리스트 끝에 넣기예요." }, { call: '"".join(out)', cost: "O(결과 길이)", how: "한 번에 이어 붙여요." }] },
    ],
    steps: [
      { step: "한 깊이의 한 색 검사", cost: "O(N²)", why: "같은 깊이 조각들이 전체를 한 번 덮어요." },
      { step: "깊이 수", cost: "O(log N)", why: "크기가 매번 반이 돼요." },
    ],
    total: "O(N² log N)",
    sum: "깊이 log N × 깊이마다 N². N = 64면 약 2.5만 번이에요.",
    space: "O(N²) — 결과 문자열 (재귀 깊이는 log N)",
  },
  "7-3": {
    structures: [
      { name: "최소 힙", python: "heapq (list)", role: "강의실마다 끝나는 시각을 넣어 '가장 빨리 비는 방'을 O(1)에 봐요.", methods: [{ call: "rooms[0]", cost: "O(1)", how: "힙의 맨 앞이 최솟값이에요." }, { call: "heapq.heapreplace(rooms, t)", cost: "O(log N)", how: "꺼내기와 넣기를 한 번에 해서 방을 재사용해요." }, { call: "heapq.heappush(rooms, t)", cost: "O(log N)", how: "새 방을 열어요." }] },
      { name: "정렬", python: "sorted(list[tuple])", role: "강의를 시작 시각 순으로 봐요.", methods: [{ call: "sorted(...)", cost: "O(N log N)", how: "튜플은 첫 값(시작)부터 비교돼요." }] },
      READLINE,
    ],
    steps: [
      { step: "정렬", cost: "O(N log N)", why: "강의 20만 개 정렬이에요." },
      { step: "힙 처리", cost: "O(N log N)", why: "강의마다 힙 연산 한 번이에요." },
    ],
    total: "O(N log N)",
    sum: "정렬과 힙 처리가 같은 크기라 둘을 더해도 O(N log N)이에요.",
    space: "O(N) — 강의 목록과 힙",
  },
  "8-3": {
    structures: [
      DEQUE_BFS("익는 날이 빠른 칸"),
      { name: "격자에 날짜 적기", python: "list[list[int]]", role: "방문 배열 대신 격자 값을 날짜로 바꿔 써요. 0이면 아직 안 익은 칸이에요.", methods: [{ call: "g[nr][nc] = g[r][c] + 1", cost: "O(1)", how: "이웃은 하루 뒤에 익어요." }, { call: "any(0 in row for row in g)", cost: "O(N × M)", how: "남은 0이 있으면 −1이에요." }] },
    ],
    steps: [
      { step: "익은 칸을 큐에", cost: "O(N × M)", why: "격자를 한 번 훑어요." },
      { step: "BFS", cost: "O(N × M)", why: "칸마다 한 번 꺼내고 4방향을 봐요." },
      { step: "확인", cost: "O(N × M)", why: "0이 남았는지와 최댓값을 봐요." },
    ],
    total: "O(N × M)",
    sum: "세 단계 모두 격자 크기에 비례해요.",
    space: "O(N × M) — 격자와 큐",
  },
  "8-4": {
    structures: [
      DEQUE_BFS("(행, 열, 부쉈나) 상태"),
      { name: "두 겹 거리 배열", python: "list[list[list[int]]] 2×N×M", role: "같은 칸도 벽을 부쉈는지에 따라 다른 상태로 기록해요.", methods: [{ call: "dist[b][nr][nc] = dist[b][r][c] + 1", cost: "O(1)", how: "빈칸은 같은 층으로 이동해요." }, { call: "dist[1][nr][nc] = dist[0][r][c] + 1", cost: "O(1)", how: "벽은 층 0에서만, 층 1로 올라가며 부숴요." }] },
    ],
    steps: [
      { step: "상태 수", cost: "2 × N × M", why: "칸마다 두 상태예요." },
      { step: "BFS", cost: "O(N × M)", why: "상태마다 한 번 꺼내고 4방향을 봐요." },
    ],
    total: "O(N × M)",
    sum: "상태가 두 배일 뿐 BFS 그대로라 O(2NM) = O(NM)이에요.",
    space: "O(N × M) — 두 겹 거리 배열",
  },
  "9-3": {
    structures: [
      { name: "DP 줄 두 개", python: "list[int] prev, cur", role: "dp[i][j]는 바로 윗줄만 필요해서 두 줄만 들고 다녀요.", methods: [{ call: "cur[j] = prev[j - 1] + 1", cost: "O(1)", how: "글자가 같으면 왼쪽 위 + 1이에요." }, { call: "cur[j] = max(cur[j - 1], prev[j])", cost: "O(1)", how: "다르면 왼쪽과 위 중 큰 값이에요. 비교식으로 쓰면 max()보다 빨라요." }] },
    ],
    steps: [
      { step: "칸 채우기", cost: "O(N × M)", why: "(N + 1) × (M + 1) 칸, 칸마다 O(1)이에요." },
    ],
    total: "O(N × M)",
    sum: "1000 × 1000 = 100만 칸이에요.",
    space: "O(M) — 두 줄",
  },
  "9-4": {
    structures: [
      { name: "값 순서 정렬", python: "sorted(list[tuple], reverse=True)", role: "더 큰 칸의 답이 먼저 계산되도록 DP 순서를 정해요.", methods: [{ call: "sorted(((g[i][j], i, j) …), reverse=True)", cost: "O(N² log N)", how: "칸 9만 개를 대나무 양 내림차순으로 줄 세워요." }] },
      { name: "DP 표", python: "list[list[int]]", role: "dp[r][c] = (r, c)에서 출발하면 머물 수 있는 최대 칸 수예요.", methods: [{ call: "max(best, dp[nr][nc] + 1)", cost: "O(1)", how: "더 큰 이웃의 답에 1을 더해요." }, { call: "max(map(max, dp))", cost: "O(N²)", how: "모든 칸이 시작 후보라 전체 최댓값이 답이에요." }] },
      READLINE,
    ],
    steps: [
      { step: "정렬", cost: "O(N² log N)", why: "칸 N²개 정렬이에요." },
      { step: "DP", cost: "O(N²)", why: "칸마다 이웃 4개를 봐요." },
    ],
    total: "O(N² log N)",
    sum: "정렬이 가장 커요. N = 300이면 약 150만 번이에요.",
    space: "O(N²) — 칸 목록과 DP 표",
  },
  "10-4": {
    structures: [
      { name: "거리 표", python: "list[list[float]] N×N", role: "모든 쌍의 현재 최단 거리예요. 길이 없으면 float('inf').", methods: [{ call: "d[a-1][b-1] = min(d[a-1][b-1], c)", cost: "O(1)", how: "중복 노선 중 가장 싼 것만 남겨요." }, { call: "dik + dk[j] < di[j]", cost: "O(1)", how: "k를 거쳐 가는 게 더 싸면 바꿔요. 행을 변수로 빼 두면 인덱싱이 줄어요." }] },
      READLINE,
    ],
    steps: [
      { step: "노선 읽기", cost: "O(M)", why: "10만 줄이에요." },
      { step: "삼중 반복", cost: "O(N³)", why: "k, i, j 각각 N번이에요." },
      { step: "출력", cost: "O(N²)", why: "표를 한 번 출력해요." },
    ],
    total: "O(N³ + M)",
    sum: "N³ = 100만이 가장 커요.",
    space: "O(N²) — 거리 표",
  },
};
