/**
 * Naive vs optimal approach per problem, with operation counts at the
 * maximum constraints. The optimal code itself is `problem.solution.code`.
 */
import { GOLD_OPTIMAL } from "./goldMeta";
export interface Approach {
  idea: string;
  complexity: string;
  /** Rough operation count at the maximum constraints. */
  ops: string;
}

export interface Optimal {
  naive: Approach;
  best: Approach;
  /** Why the best approach cannot be beaten (or is the standard answer). */
  why: string;
}

export const OPTIMAL: Record<string, Optimal> = {
  "1-1": {
    naive: { idea: "곱셈을 반복문으로 A를 |B|번 더해서 구하기", complexity: "O(|B|)", ops: "최대 10억 번" },
    best: { idea: "연산자 +, −, *를 한 번씩 바로 계산", complexity: "O(1)", ops: "3번" },
    why: "입력 두 개를 읽고 세 줄을 출력하는 것 자체가 필요한 최소 작업이라 더 줄일 게 없어요.",
  },
  "1-2": {
    naive: { idea: "학생마다 '나보다 높은 점수가 있는지' 전원과 비교", complexity: "O(N²)", ops: "약 100만 번" },
    best: { idea: "한 번 훑으며 최댓값과 처음 위치를 함께 기록", complexity: "O(N)", ops: "1,000번" },
    why: "점수를 하나라도 안 보면 그게 최댓값일 수 있으니, 모든 점수를 한 번은 봐야 해요. 그래서 O(N)이 하한이에요.",
  },
  "2-1": {
    naive: { idea: "양 끝 글자를 비교하고 s[1:-1]로 잘라 재귀 (자를 때마다 복사)", complexity: "O(L²)", ops: "문자열당 약 25만 번" },
    best: { idea: "뒤집은 문자열과 비교하거나 투 포인터로 양 끝에서 가운데로", complexity: "O(L)", ops: "전체 약 10만 번" },
    why: "어느 한 글자라도 안 보면 그 글자가 달라서 회문이 아닐 수 있어요. 모든 글자를 한 번은 봐야 하니 O(L)이 하한이에요.",
  },
  "2-2": {
    naive: { idea: "위치마다 그 글자가 전체에 몇 번 있는지 다시 세기", complexity: "O(N²)", ops: "약 100억 번" },
    best: { idea: "26칸 리스트에 한 번 훑으며 세고, 최댓값의 첫 칸 찾기", complexity: "O(N + 26)", ops: "약 10만 번" },
    why: "모든 글자를 한 번은 봐야 개수를 알 수 있으니 O(N)이 하한이에요.",
  },
  "3-1": {
    naive: { idea: "질문마다 l부터 r까지 직접 더하기", complexity: "O(N × Q)", ops: "최악 100억 번" },
    best: { idea: "누적 합 P를 미리 만들고 P[r] − P[l−1]", complexity: "O(N + Q)", ops: "약 20만 번" },
    why: "입력 크기 자체가 N + Q라서, 그걸 읽는 시간보다 빠를 수는 없어요.",
  },
  "3-2": {
    naive: { idea: "선택 정렬처럼 매번 남은 학생 중 1등을 찾아 꺼내기", complexity: "O(N²)", ops: "약 50억 번" },
    best: { idea: "(−점수, 이름) 튜플로 내장 정렬 한 번", complexity: "O(N log N)", ops: "약 170만 번" },
    why: "비교로 정렬하는 방법은 O(N log N)보다 빠를 수 없다는 게 증명돼 있어요. 내장 정렬(Timsort)이 그 하한에 닿아요.",
  },
  "4-1": {
    naive: { idea: "질문마다 N개를 모두 보며 x 이하인 수 세기", complexity: "O(N × Q)", ops: "최악 100억 번" },
    best: { idea: "한 번 정렬한 뒤 질문마다 bisect_right", complexity: "O((N + Q) log N)", ops: "약 340만 번" },
    why: "질문이 순서대로 온다면 각 질문에 답하려면 정렬된 정보가 필요해요. 정렬 O(N log N) + 질문당 O(log N)이 표준 최적이에요.",
  },
  "4-2": {
    naive: { idea: "L = 1, 2, 3 … 가장 긴 케이블까지 모두 시도", complexity: "O(N × max 길이)", ops: "최악 10¹⁴번" },
    best: { idea: "'L로 K개 이상 가능한가'를 이분 탐색 (매개변수 탐색)", complexity: "O(N log(max 길이))", ops: "약 300만 번" },
    why: "판정 한 번에 모든 케이블을 봐야 하니 O(N), 가능한 L의 범위를 반씩 줄이는 데 약 30번. 이보다 적게 판정하고 답을 확정할 방법이 없어요.",
  },
  "5-1": {
    naive: { idea: "문자열에서 (), [], {}를 더 이상 없을 때까지 반복해서 지우기", complexity: "O(L²)", ops: "최악 수십억 번" },
    best: { idea: "여는 괄호는 스택에 넣고, 닫는 괄호는 맨 위와 짝 맞추기", complexity: "O(L)", ops: "문자열당 10만 번" },
    why: "모든 괄호를 한 번은 봐야 하니 O(L)이 하한이에요.",
  },
  "5-2": {
    naive: { idea: "모든 (i, j) 쌍을 이중 반복문으로 확인", complexity: "O(N²)", ops: "약 50억 번" },
    best: { idea: "왼쪽부터 보며 딕셔너리에서 K − x의 개수를 바로 찾기", complexity: "O(N) 평균", ops: "약 10만 번" },
    why: "모든 수를 한 번은 읽어야 하니 O(N)이 하한이에요. (정렬 + 투 포인터 O(N log N)도 정답이에요.)",
  },
  "6-1": {
    naive: { idea: "비트마스크마다 고른 원소의 합을 처음부터 다시 계산", complexity: "O(2^N × N)", ops: "약 470만 번" },
    best: { idea: "재귀로 넣는다/안 넣는다를 고르며 합을 누적", complexity: "O(2^N)", ops: "약 26만 번" },
    why: "부분집합 2^N개를 하나씩 세는 문제라 N = 18에서는 이게 표준이에요. N이 40쯤으로 커지면 반씩 나눠 합치는 '중간에서 만나기'(O(2^(N/2) × N))가 다음 단계 최적해예요.",
  },
  "6-2": {
    naive: { idea: "100칸 중 10칸을 고르는 모든 배치를 만들고 검사", complexity: "O(C(N², N))", ops: "약 1.7 × 10¹³번" },
    best: { idea: "행마다 하나씩, 열·대각선 배열로 O(1) 검사하며 백트래킹", complexity: "O(N!) 이하", ops: "N = 10에서 약 3.5만 노드" },
    why: "N-Queen 경우의 수를 세는 다항 시간 공식은 알려져 있지 않아요. 가지치기 백트래킹(+비트마스크)이 표준 최적해예요.",
  },
  "7-1": {
    naive: { idea: "회의의 모든 부분집합 중 겹치지 않는 가장 큰 것 찾기", complexity: "O(2^N × N)", ops: "사실상 불가능" },
    best: { idea: "끝나는 시각 → 시작 시각 순으로 정렬하고 겹치지 않으면 선택", complexity: "O(N log N)", ops: "약 170만 번" },
    why: "선택 자체는 O(N)이고, 끝나는 시각 순서를 알기 위한 정렬 O(N log N)이 전체를 결정해요.",
  },
  "7-2": {
    naive: { idea: "모든 시작점마다 오른쪽으로 더해 가며 S 이상이 되는 곳 찾기", complexity: "O(N²)", ops: "약 50억 번" },
    best: { idea: "오른쪽 끝을 늘리고 합이 S 이상인 동안 왼쪽 끝을 당기는 투 포인터", complexity: "O(N)", ops: "약 20만 번" },
    why: "모든 수를 한 번은 읽어야 하니 O(N)이 하한이에요. (누적 합 + 이분 탐색 O(N log N)도 통과하는 중간 단계 풀이예요.)",
  },
  "8-1": {
    naive: { idea: "DFS로 가능한 모든 경로를 만들어 가장 짧은 것 찾기", complexity: "지수 시간", ops: "사실상 불가능" },
    best: { idea: "BFS로 가까운 칸부터 방문, 처음 도착한 거리가 최단", complexity: "O(R × C)", ops: "약 36만 번 (9만 칸 × 4방향)" },
    why: "어느 칸이든 길의 일부일 수 있으니 모든 칸을 볼 수 있어야 해요. 칸마다 상수 번만 처리하므로 O(R × C)가 하한이에요.",
  },
  "8-2": {
    naive: { idea: "땅 칸마다 새로 BFS를 돌려 같은 섬인지 확인", complexity: "O((R × C)²)", ops: "약 81억 번" },
    best: { idea: "방문 표시를 공유하며 새 땅을 만날 때만 스택 DFS", complexity: "O(R × C)", ops: "약 36만 번" },
    why: "모든 칸을 한 번은 봐야 땅인지 알 수 있으니 O(R × C)가 하한이에요.",
  },
  "9-1": {
    naive: { idea: "재귀로 1칸/2칸 모든 오르는 방법을 시도 (메모 없음)", complexity: "O(2^N)", ops: "사실상 불가능" },
    best: { idea: "dp[i] = cost[i] + min(dp[i−1], dp[i−2])를 앞에서부터 채우기", complexity: "O(N)", ops: "약 10만 번" },
    why: "모든 계단 비용을 한 번은 봐야 하니 O(N)이 하한이에요. 직전 두 값만 쓰니 공간은 변수 두 개(O(1))로도 충분해요.",
  },
  "9-2": {
    naive: { idea: "물건마다 넣는다/안 넣는다 모든 조합", complexity: "O(2^N)", ops: "2¹⁰⁰ — 불가능" },
    best: { idea: "dp[w]를 무게 큰 쪽부터 갱신하는 1차원 배낭 DP", complexity: "O(N × W)", ops: "약 50만 번" },
    why: "0/1 배낭은 NP-hard라 N과 W 모두에 대해 빠른 방법은 알려져 있지 않아요. W가 작을 때 O(N × W) DP가 표준 최적해예요.",
  },
  "10-1": {
    naive: { idea: "벨만-포드 (모든 간선을 V−1번 완화)", complexity: "O(V × E)", ops: "약 20억 번" },
    best: { idea: "힙(heapq)을 쓰는 다익스트라", complexity: "O((V + E) log E)", ops: "약 200만 번" },
    why: "음수 간선이 없는 일반 그래프의 단일 출발 최단 경로에서는 힙 다익스트라가 표준 최적해예요. (정점을 배열로 찾는 O(V²) 다익스트라는 4억 번이라 느려요.)",
  },
  "10-2": {
    naive: { idea: "매번 처음부터 진입 차수 0인 가장 작은 번호를 찾아 꺼내기", complexity: "O(N² + M)", ops: "약 25억 번" },
    best: { idea: "진입 차수 0인 정점을 최소 힙에 넣고 꺼내는 칸 알고리즘", complexity: "O((N + M) log N)", ops: "약 240만 번" },
    why: "모든 정점과 간선을 한 번은 봐야 하고(O(N + M)), '가장 작은 번호 먼저' 조건 때문에 힙의 log N이 붙어요.",
  },
  "10-3": {
    naive: { idea: "간선을 넣을 때마다 BFS로 두 도시가 이미 연결됐는지 확인", complexity: "O(M × N)", ops: "약 50억 번" },
    best: { idea: "간선 정렬 + 유니온 파인드(경로 압축)로 크루스칼", complexity: "O(M log M)", ops: "약 170만 번" },
    why: "가장 싼 간선부터 고르려면 정렬이 필요해서 O(M log M)이 지배적이에요. 유니온 파인드 연산은 거의 O(1)이에요.",
  },
  "11-1": {
    naive: { idea: "질문마다 구간을 직접 더하거나, 값이 바뀔 때마다 누적 합을 다시 만들기", complexity: "O(N × Q)", ops: "약 25억 번" },
    best: { idea: "펜윅 트리로 변경·구간 합 모두 O(log N)", complexity: "O((N + Q) log N)", ops: "약 160만 번" },
    why: "변경과 질문이 섞여 오면 두 연산을 모두 log 시간에 처리하는 자료구조가 필요해요. 펜윅 트리와 세그먼트 트리가 표준 최적해예요.",
  },
  "11-2": {
    naive: { idea: "출발 도시를 고정하고 나머지 도시의 모든 방문 순서를 시도", complexity: "O(N!)", ops: "11! × 12 ≈ 4.8억 번" },
    best: { idea: "dp[방문 집합][현재 도시] 비트마스크 DP", complexity: "O(2^N × N²)", ops: "약 59만 번" },
    why: "외판원 순회는 NP-hard라 다항 시간 정확해는 알려져 있지 않아요. 비트마스크 DP(Held–Karp)가 알려진 정확해 중 표준 최적해예요.",
  },
  "11-3": {
    naive: { idea: "dp[i] = 1 + max(dp[j]) (j < i, a[j] < a[i])를 이중 반복으로", complexity: "O(N²)", ops: "약 50억 번" },
    best: { idea: "길이별 가장 작은 끝 값 tails를 bisect_left로 갱신", complexity: "O(N log N)", ops: "약 170만 번" },
    why: "비교만으로 LIS 길이를 구하는 방법은 O(N log N)보다 빠를 수 없다는 게 알려져 있어요.",
  },
  ...GOLD_OPTIMAL,
};
