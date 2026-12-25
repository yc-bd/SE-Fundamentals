import type { Problem } from "../types";
import { lines, reader, rng, upperBound } from "../util";

/* ------------------------------------------------------------------ */
/* Level 4 · 이분 탐색                                                  */
/* ------------------------------------------------------------------ */

const countLE: Problem = {
  id: "4-1",
  level: 4,
  title: "x 이하인 수 세기",
  tags: ["이분 탐색", "정렬"],
  concept: {
    title: "이분 탐색 (Binary Search)",
    body: [
      "정렬된 배열에서 값을 찾을 때, 가운데를 보고 '왼쪽 절반'과 '오른쪽 절반' 중 하나를 버리면 매번 범위가 반으로 줄어요.",
      "10만 개면 약 17번, 10억 개여도 30번이면 끝나요. 이게 O(log N)이에요.",
      "'x 이하인 수의 개수'는 '처음으로 x보다 큰 수가 나오는 위치'와 같아요. 파이썬 bisect.bisect_right가 바로 그 위치를 돌려줘요.",
      "직접 짤 때는 lo, hi 범위와 '조건을 만족하는 경계'를 정확히 정하는 게 핵심이에요. 경계를 헷갈리면 무한 루프나 1 차이 오답이 나요.",
    ],
    code: `from bisect import bisect_right\na = [1, 3, 3, 5, 8]\nprint(bisect_right(a, 3))   # 3  (1, 3, 3)\nprint(bisect_right(a, 0))   # 0`,
  },
  statement: ["정수 N개와 질문 Q개가 주어집니다. 각 질문 x마다 N개의 수 중 x 이하인 수가 몇 개인지 출력하세요."],
  input: ["첫째 줄에 N과 Q가 주어집니다.", "둘째 줄에 N개의 정수가 주어집니다.", "셋째 줄에 Q개의 질문 x가 주어집니다."],
  output: ["각 질문의 답을 한 줄에 하나씩 출력합니다."],
  constraints: ["1 ≤ N, Q ≤ 100,000", "−1,000,000,000 ≤ 각 수, x ≤ 1,000,000,000"],
  examples: [{ input: "5 4\n5 1 8 3 3\n3 0 10 4\n", output: "3\n0\n5\n3\n" }],
  hints: [
    "질문마다 전부 세면 N×Q = 100억 번이에요. 먼저 정렬해 두면 무엇이 쉬워질까요?",
    "정렬된 배열에서 'x보다 큰 첫 위치'가 곧 x 이하인 수의 개수예요. 이분 탐색으로 찾으세요.",
    "a.sort()\nfor x in qs:\n    lo, hi = 0, n\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if a[mid] <= x: lo = mid + 1\n        else: hi = mid\n    out.append(lo)",
  ],
  solution: {
    explain: [
      "한 번 정렬(O(N log N))해 두면 각 질문은 이분 탐색 O(log N)으로 답할 수 있어요.",
      "a[mid] ≤ x이면 답은 mid보다 오른쪽이므로 lo = mid + 1, 아니면 hi = mid. 끝나면 lo가 'x보다 큰 첫 위치'예요.",
      "bisect_right(a, x)를 써도 똑같아요. 시험에서는 표준 라이브러리를 쓰는 게 실수가 적어요.",
    ],
    code: `import sys\nfrom bisect import bisect_right\ninput = sys.stdin.readline\n\nn, q = map(int, input().split())\na = sorted(map(int, input().split()))\nqs = list(map(int, input().split()))\nprint("\\n".join(str(bisect_right(a, x)) for x in qs))`,
    complexity: "O((N + Q) log N)",
    pitfalls: ["정렬하지 않고 이분 탐색하면 엉뚱한 답이 나와요.", "bisect_left는 'x 이상 첫 위치'라 x와 같은 수를 빼고 세요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, q = map(int, input().split())\na = list(map(int, input().split()))\nqs = list(map(int, input().split()))\n# 각 x마다 x 이하인 수의 개수를 출력하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(41);
    const make = (n: number, q: number, lo: number, hi: number) =>
      `${n} ${q}\n${Array.from({ length: n }, () => r.int(lo, hi)).join(" ")}\n${Array.from({ length: q }, () => r.int(lo - 2, hi + 2)).join(" ")}\n`;
    return [make(1, 3, 5, 5), make(10, 10, -3, 3), make(1000, 1000, -1e9, 1e9), make(100000, 100000, -1e9, 1e9), make(100000, 100000, 0, 10)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const q = rd.int();
    const a = Float64Array.from({ length: n }, () => rd.int()).sort();
    const out: number[] = [];
    for (let i = 0; i < q; i++) out.push(upperBound(a, rd.int()));
    return out.join("\n") + "\n";
  },
};

const cable: Problem = {
  id: "4-2",
  level: 4,
  title: "케이블 자르기",
  tags: ["매개변수 탐색", "이분 탐색"],
  concept: {
    title: "매개변수 탐색 (Parametric Search)",
    body: [
      "'최대 길이는?'처럼 최적값을 묻는 문제를 '길이가 L이면 가능한가?'라는 예/아니오 질문으로 바꿔 보세요.",
      "길이가 짧을수록 조각이 많이 나오니까, 어떤 길이까지는 '가능', 그보다 길면 '불가능'이에요. 이렇게 답이 한쪽으로 갈리면 이분 탐색할 수 있어요.",
      "가능한 L 범위(1 ~ 가장 긴 케이블)를 반씩 줄여가며 '가능한 가장 큰 L'을 찾아요. 판정 한 번은 O(N), 반복은 약 31번.",
      "SW마에스트로 같은 코딩테스트에서 자주 나오는 패턴이에요. '최솟값의 최대' '최댓값의 최소' 문장이 보이면 떠올리세요.",
    ],
    code: `def ok(L):\n    return sum(x // L for x in cables) >= k\n\nlo, hi = 1, max(cables)\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if ok(mid): lo = mid + 1   # 가능 → 더 길게\n    else: hi = mid - 1          # 불가능 → 더 짧게\n# hi가 가능한 최대 길이`,
  },
  statement: [
    "길이가 제각각인 케이블 N개가 있습니다. 모든 케이블을 같은 길이 L(정수)로 잘라서 K개 이상의 조각을 만들려고 합니다. 남는 자투리는 버립니다.",
    "만들 수 있는 L의 최댓값을 출력하세요. 길이 1로도 K개를 만들 수 없다면 0을 출력합니다.",
  ],
  input: ["첫째 줄에 N과 K가 주어집니다.", "둘째 줄에 N개의 케이블 길이가 주어집니다."],
  output: ["L의 최댓값을 출력합니다."],
  constraints: ["1 ≤ N ≤ 100,000", "1 ≤ K ≤ 1,000,000,000", "1 ≤ 케이블 길이 ≤ 1,000,000,000"],
  examples: [
    { input: "4 11\n802 743 457 539\n", output: "200\n", note: "200이면 4 + 3 + 2 + 2 = 11개가 나와요. 201이면 10개뿐이에요." },
    { input: "2 10\n3 4\n", output: "0\n" },
  ],
  hints: [
    "L을 1부터 하나씩 늘려 보면 최대 10억 번이에요. 'L이면 K개 이상 만들 수 있는가?'의 답이 L에 따라 어떻게 변하는지 생각해 보세요.",
    "L이 커질수록 조각 수는 줄어들어요. '가능'에서 '불가능'으로 한 번만 바뀌니 이분 탐색으로 경계를 찾으세요.",
    "lo, hi = 1, max(a)\nans = 0\nwhile lo <= hi:\n    mid = (lo+hi)//2\n    if sum(x//mid for x in a) >= k:\n        ans = mid; lo = mid+1\n    else:\n        hi = mid-1\nprint(ans)",
  ],
  solution: {
    explain: [
      "판정 함수 ok(L) = (각 케이블 // L의 합) ≥ K. L이 커질수록 결과가 True → False로 한 번만 바뀌어요.",
      "lo = 1, hi = 가장 긴 케이블로 시작해 가능하면 ans를 기록하고 오른쪽을, 불가능하면 왼쪽을 탐색해요.",
      "한 번도 가능하지 않았다면 ans는 0 그대로라서 '0 출력' 조건도 자연스럽게 처리돼요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nn, k = map(int, input().split())\na = list(map(int, input().split()))\n\nlo, hi, ans = 1, max(a), 0\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if sum(x // mid for x in a) >= k:\n        ans = mid\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(ans)`,
    complexity: "O(N log(max 길이))",
    pitfalls: ["lo를 0부터 시작하면 0으로 나누기 오류가 나요.", "while lo < hi와 lo <= hi를 섞어 쓰면 경계에서 1 차이가 나기 쉬워요. 한 가지 형태를 정해서 쓰세요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, k = map(int, input().split())\na = list(map(int, input().split()))\n# 가능한 최대 길이 L을 이분 탐색으로 찾으세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(42);
    const make = (n: number, maxLen: number, k: number) =>
      `${n} ${k}\n${Array.from({ length: n }, () => r.int(1, maxLen)).join(" ")}\n`;
    return [make(1, 1, 1), make(1, 1e9, 1), make(5, 100, 20), make(1000, 1e6, 5000), make(100000, 1e9, 1e9), make(100000, 1e9, 37), make(3, 5, 100)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const k = rd.int();
    const a = Array.from({ length: n }, () => rd.int());
    let lo = 1;
    let hi = Math.max(...a);
    let ans = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      let cnt = 0;
      for (const x of a) cnt += Math.floor(x / mid);
      if (cnt >= k) {
        ans = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    return `${ans}\n`;
  },
};

/* ------------------------------------------------------------------ */
/* Level 5 · 스택과 해시                                                */
/* ------------------------------------------------------------------ */

const brackets: Problem = {
  id: "5-1",
  level: 5,
  title: "올바른 괄호",
  tags: ["스택"],
  concept: {
    title: "스택 (Stack)",
    body: [
      "스택은 '나중에 넣은 것을 먼저 꺼내는' 자료구조예요. 접시를 쌓았다가 위에서부터 꺼내는 모습이에요.",
      "파이썬 리스트의 append(넣기)와 pop(꺼내기)이 둘 다 O(1)이라 그대로 스택으로 쓸 수 있어요.",
      "괄호는 '가장 최근에 열린 괄호'부터 닫혀야 해요. 여는 괄호는 스택에 넣고, 닫는 괄호가 오면 스택 맨 위와 짝이 맞는지 확인해요.",
      "끝까지 봤을 때 스택이 비어 있어야 모든 괄호가 닫힌 거예요.",
    ],
    code: `stack = []\nstack.append('(')\nstack.append('[')\nprint(stack.pop())   # '['  (나중에 넣은 것)\nprint(stack[-1])     # '('  (맨 위 보기)`,
  },
  statement: [
    "(, ), [, ], {, } 로만 이루어진 문자열 T개가 주어집니다. 각 문자열이 올바른 괄호 문자열이면 YES, 아니면 NO를 출력하세요.",
    "올바른 괄호 문자열은 모든 여는 괄호가 같은 종류의 닫는 괄호와 올바른 순서로 짝지어진 문자열입니다. 예: ([]{}) 는 올바르고, ([)] 는 올바르지 않습니다.",
  ],
  input: ["첫째 줄에 T가 주어집니다.", "다음 T개의 줄에 괄호 문자열이 하나씩 주어집니다."],
  output: ["각 문자열마다 YES 또는 NO를 출력합니다."],
  constraints: ["1 ≤ T ≤ 50", "1 ≤ 문자열 길이 ≤ 100,000"],
  examples: [{ input: "4\n([]{})\n([)]\n((\n}{\n", output: "YES\nNO\nNO\nNO\n" }],
  hints: [
    "닫는 괄호는 '가장 최근에 열렸지만 아직 안 닫힌' 괄호와 짝이 맞아야 해요. 이런 '최근 것 먼저' 구조에 맞는 자료구조는?",
    "여는 괄호는 스택에 push. 닫는 괄호가 오면 스택이 비었거나 맨 위가 짝이 아니면 실패, 맞으면 pop.",
    "pair = {')':'(', ']':'[', '}':'{'}\nst = []\nok = True\nfor ch in s:\n    if ch in '([{': st.append(ch)\n    elif not st or st.pop() != pair[ch]:\n        ok = False; break\nprint('YES' if ok and not st else 'NO')",
  ],
  solution: {
    explain: [
      "여는 괄호는 스택에 넣고, 닫는 괄호는 스택 맨 위와 짝을 맞춰 꺼내요.",
      "실패 조건은 세 가지: 닫을 때 스택이 비었거나, 짝이 다르거나, 끝났는데 스택에 남은 게 있거나.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\npair = {")": "(", "]": "[", "}": "{"}\nt = int(input())\nout = []\nfor _ in range(t):\n    s = input().strip()\n    st = []\n    ok = True\n    for ch in s:\n        if ch in "([{":\n            st.append(ch)\n        elif not st or st.pop() != pair[ch]:\n            ok = False\n            break\n    out.append("YES" if ok and not st else "NO")\nprint("\\n".join(out))`,
    complexity: "O(전체 길이)",
    pitfalls: ["개수만 세면 ([)] 같은 순서 오류를 못 잡아요.", "마지막에 스택이 비었는지 확인하는 걸 빠뜨리기 쉬워요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nt = int(input())\nfor _ in range(t):\n    s = input().strip()\n    # YES 또는 NO를 출력하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(51);
    const open = "([{";
    const close = ")]}";
    const valid = (len: number) => {
      const st: number[] = [];
      let s = "";
      while (s.length < len) {
        if (st.length && (r.next() < 0.5 || s.length + st.length >= len)) s += close[st.pop()!];
        else {
          const k = r.int(0, 2);
          st.push(k);
          s += open[k];
        }
      }
      while (st.length) s += close[st.pop()!];
      return s;
    };
    const breakIt = (s: string) => {
      const i = r.int(0, s.length - 1);
      return s.slice(0, i) + r.pick("()[]{}".split("")) + s.slice(i + 1);
    };
    const cases: string[] = [];
    for (const maxLen of [6, 50, 2000, 100000]) {
      const t = maxLen === 100000 ? 5 : 30;
      const ws: string[] = [];
      for (let i = 0; i < t; i++) {
        const w = valid(r.int(1, maxLen / 2));
        ws.push(r.next() < 0.5 ? w : breakIt(w));
      }
      cases.push(`${t}\n${ws.join("\n")}\n`);
    }
    return cases;
  },
  solve: (input) => {
    const ls = lines(input);
    const t = Number(ls[0]);
    const pair: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
    const out: string[] = [];
    for (let i = 1; i <= t; i++) {
      const s = ls[i].trim();
      const st: string[] = [];
      let ok = true;
      for (const ch of s) {
        if ("([{".includes(ch)) st.push(ch);
        else if (!st.length || st.pop() !== pair[ch]) {
          ok = false;
          break;
        }
      }
      out.push(ok && !st.length ? "YES" : "NO");
    }
    return out.join("\n") + "\n";
  },
};

const pairSum: Problem = {
  id: "5-2",
  level: 5,
  title: "합이 K인 쌍",
  tags: ["해시", "딕셔너리"],
  concept: {
    title: "해시 (딕셔너리)",
    body: [
      "딕셔너리(dict)는 '키 → 값'을 저장하고, 키로 찾는 데 평균 O(1)이 걸려요. 리스트에서 값을 찾는 O(N)과 비교하면 엄청 빨라요.",
      "모든 쌍을 보면 N²/2 = 50억 번(N=10만)이에요. 대신 왼쪽에서부터 수를 하나씩 보면서, '지금 수와 짝이 되는 수(K − 현재)'가 앞에서 몇 번 나왔는지 딕셔너리로 바로 찾을 수 있어요.",
      "이렇게 '앞에서 본 것을 기억해 두고 짝을 찾는' 방식은 쌍·부분배열 문제에서 계속 나와요.",
    ],
    code: `seen = {}\nfor x in [1, 5, 3, 3]:\n    seen[x] = seen.get(x, 0) + 1\nprint(seen)          # {1: 1, 5: 1, 3: 2}\nprint(seen.get(7, 0))  # 없으면 0`,
  },
  statement: [
    "정수 N개로 이루어진 수열과 정수 K가 주어집니다. i < j이면서 a[i] + a[j] = K인 (i, j) 쌍의 개수를 출력하세요.",
  ],
  input: ["첫째 줄에 N과 K가 주어집니다.", "둘째 줄에 N개의 정수가 주어집니다."],
  output: ["쌍의 개수를 출력합니다."],
  constraints: ["1 ≤ N ≤ 100,000", "−1,000,000,000 ≤ a[i], K ≤ 1,000,000,000"],
  examples: [
    { input: "5 6\n1 5 3 3 2\n", output: "2\n", note: "(1, 5)와 (3, 3) 두 쌍이에요." },
    { input: "4 2\n1 1 1 1\n", output: "6\n" },
  ],
  hints: [
    "모든 쌍을 확인하면 N이 10만일 때 약 50억 번이라 시간 초과예요.",
    "a[j]를 볼 때, 앞쪽에서 K − a[j]가 몇 번 나왔는지만 알면 a[j]가 만드는 쌍 수를 바로 알 수 있어요. 딕셔너리로 개수를 세 두세요.",
    "cnt = {}\nans = 0\nfor x in a:\n    ans += cnt.get(k - x, 0)\n    cnt[x] = cnt.get(x, 0) + 1\nprint(ans)",
  ],
  solution: {
    explain: [
      "왼쪽부터 보면서, 현재 수 x와 짝이 되는 K − x가 지금까지 몇 번 나왔는지 더해요. 그다음 x를 딕셔너리에 기록해요.",
      "'더한 다음 기록'하는 순서 덕분에 자기 자신과 짝을 짓지 않고, i < j인 쌍만 정확히 한 번씩 세요.",
      "답은 최대 약 50억이라 파이썬은 괜찮지만, C++/Java라면 long을 써야 해요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nn, k = map(int, input().split())\na = list(map(int, input().split()))\ncnt = {}\nans = 0\nfor x in a:\n    ans += cnt.get(k - x, 0)\n    cnt[x] = cnt.get(x, 0) + 1\nprint(ans)`,
    complexity: "O(N) (평균)",
    pitfalls: ["기록을 먼저 하고 더하면 K = 2x일 때 자기 자신과 짝을 지어 버려요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, k = map(int, input().split())\na = list(map(int, input().split()))\n# 합이 K인 쌍의 개수를 출력하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(52);
    const make = (n: number, lo: number, hi: number, k: number) =>
      `${n} ${k}\n${Array.from({ length: n }, () => r.int(lo, hi)).join(" ")}\n`;
    return [make(1, 3, 3, 6), make(10, -5, 5, 0), make(1000, 0, 50, 50), make(100000, -1e9, 1e9, 12345), make(100000, 0, 10, 10), make(100000, 7, 7, 14)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const k = rd.int();
    const cnt = new Map<number, number>();
    let ans = 0;
    for (let i = 0; i < n; i++) {
      const x = rd.int();
      ans += cnt.get(k - x) ?? 0;
      cnt.set(x, (cnt.get(x) ?? 0) + 1);
    }
    return `${ans}\n`;
  },
};

/* ------------------------------------------------------------------ */
/* Level 6 · 완전 탐색과 백트래킹                                       */
/* ------------------------------------------------------------------ */

const subsetSum: Problem = {
  id: "6-1",
  level: 6,
  title: "부분집합의 합",
  tags: ["완전 탐색", "재귀"],
  concept: {
    title: "완전 탐색과 재귀",
    body: [
      "경우의 수가 충분히 작으면 '모든 경우를 다 보는' 게 가장 확실한 방법이에요. 먼저 경우의 수를 계산해 보는 습관을 들이세요.",
      "원소 N개의 부분집합은 각 원소를 '넣는다/안 넣는다' 두 가지라 2^N개예요. N = 18이면 약 26만 개라 충분히 다 볼 수 있어요.",
      "재귀 함수 go(i, 합)은 'i번째 원소를 넣을지 말지' 결정하고 다음 원소로 넘어가요. i가 N에 닿으면 하나의 부분집합이 완성된 거예요.",
      "대략 1초에 파이썬은 1천만 번 정도 연산한다고 생각하면 돼요(브라우저에서는 더 느려요).",
    ],
    code: `def go(i, s):\n    if i == n:\n        # 부분집합 하나 완성, 합은 s\n        return\n    go(i + 1, s + a[i])  # a[i]를 넣는다\n    go(i + 1, s)         # a[i]를 안 넣는다`,
  },
  statement: ["정수 N개로 이루어진 수열이 주어집니다. 크기가 1 이상인 부분수열 중에서 원소의 합이 S인 것의 개수를 출력하세요."],
  input: ["첫째 줄에 N과 S가 주어집니다.", "둘째 줄에 N개의 정수가 주어집니다."],
  output: ["합이 S인 부분수열의 개수를 출력합니다."],
  constraints: ["1 ≤ N ≤ 18", "|S| ≤ 1,000,000", "|각 수| ≤ 100,000"],
  examples: [
    { input: "5 0\n-7 -3 -2 5 8\n", output: "1\n", note: "{−3, −2, 5} 하나뿐이에요." },
    { input: "3 3\n1 2 3\n", output: "2\n", note: "{1, 2}와 {3}이에요." },
  ],
  hints: [
    "N이 18 이하예요. 모든 부분집합의 수는 2^18 ≈ 26만 개로 다 확인할 수 있어요.",
    "재귀로 각 원소를 넣거나 빼며 끝까지 가세요. 주의: S = 0이면 아무것도 고르지 않은 '빈 부분집합'도 합이 0이라 빼야 해요.",
    "def go(i, s):\n    global ans\n    if i == n:\n        if s == S: ans += 1\n        return\n    go(i+1, s+a[i])\n    go(i+1, s)\ngo(0, 0)\nif S == 0: ans -= 1\nprint(ans)",
  ],
  solution: {
    explain: [
      "각 원소마다 넣는다/안 넣는다 두 갈래로 재귀를 뻗으면 2^N개의 부분집합을 모두 만나요.",
      "빈 부분집합은 '크기 1 이상' 조건에 어긋나는데 합이 0이에요. 그래서 S = 0일 때만 1을 빼요.",
      "비트마스크(0 ~ 2^N−1)로 돌려도 되지만, 재귀가 합을 누적하며 내려가서 더 빨라요.",
    ],
    code: `import sys\nsys.setrecursionlimit(10000)\n\nn, S = map(int, input().split())\na = list(map(int, input().split()))\nans = 0\n\ndef go(i, s):\n    global ans\n    if i == n:\n        if s == S:\n            ans += 1\n        return\n    go(i + 1, s + a[i])\n    go(i + 1, s)\n\ngo(0, 0)\nif S == 0:\n    ans -= 1\nprint(ans)`,
    complexity: "O(2^N)",
    pitfalls: ["S = 0일 때 빈 부분집합을 빼지 않으면 1이 더 나와요."],
  },
  starter: `n, S = map(int, input().split())\na = list(map(int, input().split()))\n# 합이 S인 부분수열(크기 1 이상)의 개수를 출력하세요\n`,
  timeLimitMs: 5000,
  tests: () => {
    const r = rng(61);
    const make = (n: number, v: number, s: number) =>
      `${n} ${s}\n${Array.from({ length: n }, () => r.int(-v, v)).join(" ")}\n`;
    return [make(1, 5, 0), make(1, 0, 0), make(10, 5, 0), make(15, 10, 3), make(18, 3, 0), make(18, 100000, 7), make(18, 0, 0)];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const S = rd.int();
    const a = Array.from({ length: n }, () => rd.int());
    let ans = 0;
    for (let mask = 1; mask < 1 << n; mask++) {
      let s = 0;
      for (let i = 0; i < n; i++) if (mask & (1 << i)) s += a[i];
      if (s === S) ans++;
    }
    return `${ans}\n`;
  },
};

const nQueen: Problem = {
  id: "6-2",
  level: 6,
  title: "N-Queen",
  tags: ["백트래킹", "가지치기"],
  concept: {
    title: "백트래킹 (Backtracking)",
    body: [
      "백트래킹은 완전 탐색을 하다가 '이 길은 어차피 안 된다'는 걸 알면 더 들어가지 않고 되돌아오는 방법이에요(가지치기).",
      "퀸은 같은 행·열·대각선을 공격해요. 한 행에 퀸은 딱 하나니까, 0행부터 한 행씩 '어느 열에 놓을지' 정하면 돼요.",
      "열, ↘ 대각선(행 − 열이 같음), ↗ 대각선(행 + 열이 같음)이 사용 중인지 배열로 기록하면 놓을 수 있는지 O(1)에 판단할 수 있어요.",
      "놓고 → 재귀 → 치우기. 이 '되돌리기'를 빠뜨리지 않는 게 백트래킹의 핵심이에요.",
    ],
    code: `def go(row):\n    if row == n:\n        count += 1; return\n    for c in range(n):\n        if 놓을 수 있다(row, c):\n            표시(row, c)\n            go(row + 1)\n            표시 해제(row, c)   # 되돌리기!`,
  },
  statement: ["N×N 체스판에 퀸 N개를 서로 공격할 수 없게 놓는 방법의 수를 출력하세요."],
  input: ["첫째 줄에 N이 주어집니다."],
  output: ["퀸을 놓는 방법의 수를 출력합니다."],
  constraints: ["1 ≤ N ≤ 10"],
  examples: [
    { input: "4\n", output: "2\n" },
    { input: "1\n", output: "1\n" },
  ],
  hints: [
    "한 행에는 퀸이 정확히 하나 있어야 해요. 행마다 퀸의 열을 하나씩 고르는 문제로 바꿔 보세요.",
    "열 사용 여부, (행+열) 대각선, (행−열+N−1) 대각선을 각각 불리언 배열로 기록하면 충돌 검사가 O(1)이에요.",
    "def go(r):\n    global cnt\n    if r == n: cnt += 1; return\n    for c in range(n):\n        if col[c] or d1[r+c] or d2[r-c+n-1]: continue\n        col[c] = d1[r+c] = d2[r-c+n-1] = True\n        go(r+1)\n        col[c] = d1[r+c] = d2[r-c+n-1] = False",
  ],
  solution: {
    explain: [
      "행 단위로 퀸을 놓으면 '같은 행' 충돌은 자동으로 사라지고 열·대각선만 검사하면 돼요.",
      "같은 ↗ 대각선은 행+열이 같고, 같은 ↘ 대각선은 행−열이 같아요. 음수가 되지 않게 N−1을 더해 인덱스로 써요.",
      "놓을 수 없는 칸에서 바로 continue하는 가지치기 덕분에 N = 10도 순식간에 끝나요.",
    ],
    code: `n = int(input())\ncol = [False] * n\nd1 = [False] * (2 * n)\nd2 = [False] * (2 * n)\ncnt = 0\n\ndef go(r):\n    global cnt\n    if r == n:\n        cnt += 1\n        return\n    for c in range(n):\n        if col[c] or d1[r + c] or d2[r - c + n - 1]:\n            continue\n        col[c] = d1[r + c] = d2[r - c + n - 1] = True\n        go(r + 1)\n        col[c] = d1[r + c] = d2[r - c + n - 1] = False\n\ngo(0)\nprint(cnt)`,
    complexity: "O(N!) 이하 (가지치기로 실제로는 훨씬 적음)",
    pitfalls: ["재귀에서 돌아온 뒤 표시를 해제하지 않으면 다음 경우가 막혀요."],
  },
  starter: `n = int(input())\n# 퀸 N개를 서로 공격하지 않게 놓는 방법의 수를 출력하세요\n`,
  timeLimitMs: 5000,
  tests: () => ["2\n", "3\n", "5\n", "6\n", "8\n", "10\n"],
  solve: (input) => {
    const n = reader(input).int();
    let cnt = 0;
    const col = new Array(n).fill(false);
    const d1 = new Array(2 * n).fill(false);
    const d2 = new Array(2 * n).fill(false);
    const go = (r: number) => {
      if (r === n) {
        cnt++;
        return;
      }
      for (let c = 0; c < n; c++) {
        if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;
        col[c] = d1[r + c] = d2[r - c + n - 1] = true;
        go(r + 1);
        col[c] = d1[r + c] = d2[r - c + n - 1] = false;
      }
    };
    go(0);
    return `${cnt}\n`;
  },
};

export const LEVEL_4_6: Problem[] = [countLE, cable, brackets, pairSum, subsetSum, nQueen];
