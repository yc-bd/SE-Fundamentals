import type { Problem } from "../types";
import { lines, reader, rng } from "../util";

/* ------------------------------------------------------------------ */
/* Level 1 · 기초 입출력                                                */
/* ------------------------------------------------------------------ */

const sumDiff: Problem = {
  id: "1-1",
  level: 1,
  title: "두 수의 합, 차, 곱",
  tags: ["입출력", "정수"],
  concept: {
    title: "표준 입력과 출력",
    body: [
      "코딩테스트 문제는 대부분 '표준 입력'으로 데이터를 받고 '표준 출력'으로 답을 냅니다. 화면에 입력한다고 생각하면 돼요.",
      "input()은 한 줄을 문자열로 읽어요. 공백으로 나뉜 숫자는 split()으로 쪼갠 뒤 int로 바꿉니다.",
      "map(int, input().split())은 '한 줄의 숫자들을 정수로' 읽는 가장 흔한 패턴이에요. 꼭 외워 두세요.",
      "파이썬 정수는 크기 제한이 없어서 10억 × 10억도 그대로 계산돼요.",
    ],
    code: `a, b = map(int, input().split())   # "3 5" → a=3, b=5\nprint(a + b)                        # 8`,
  },
  statement: ["두 정수 A와 B가 주어집니다. A+B, A−B, A×B를 차례대로 한 줄에 하나씩 출력하세요."],
  input: ["첫째 줄에 정수 A와 B가 공백 하나를 사이에 두고 주어집니다."],
  output: ["첫째 줄에 A+B, 둘째 줄에 A−B, 셋째 줄에 A×B를 출력합니다."],
  constraints: ["−1,000,000,000 ≤ A, B ≤ 1,000,000,000"],
  examples: [
    { input: "3 5\n", output: "8\n-2\n15\n" },
    { input: "-1000000000 1000000000\n", output: "0\n-2000000000\n-1000000000000000000\n" },
  ],
  hints: [
    "한 줄에 숫자 두 개가 있어요. 문자열을 공백으로 나눠서 정수 두 개로 만드세요.",
    "a, b = map(int, input().split())로 읽고, print()를 세 번 호출하면 돼요.",
    "print(a + b)\nprint(a - b)\nprint(a * b)",
  ],
  solution: {
    explain: [
      "입력 한 줄을 split()으로 나누고 int로 바꾸면 두 정수를 얻어요.",
      "print는 호출할 때마다 줄을 바꾸므로 세 번 호출하면 세 줄이 출력돼요.",
    ],
    code: `a, b = map(int, input().split())\nprint(a + b)\nprint(a - b)\nprint(a * b)`,
    complexity: "O(1)",
    pitfalls: ["input()은 문자열이라 int로 바꾸지 않으면 '3' + '5' = '35'가 돼요."],
  },
  starter: `a, b = map(int, input().split())\n# A+B, A-B, A*B를 한 줄에 하나씩 출력하세요\n`,
  timeLimitMs: 3000,
  tests: () => {
    const r = rng(11);
    const cases = ["0 0\n", "1000000000 -1000000000\n", "-7 -3\n"];
    for (let i = 0; i < 7; i++) cases.push(`${r.int(-1e9, 1e9)} ${r.int(-1e9, 1e9)}\n`);
    return cases;
  },
  solve: (input) => {
    const rd = reader(input);
    const a = rd.big();
    const b = rd.big();
    return `${a + b}\n${a - b}\n${a * b}\n`;
  },
};

const maxScore: Problem = {
  id: "1-2",
  level: 1,
  title: "가장 높은 점수",
  tags: ["리스트", "반복문"],
  concept: {
    title: "리스트와 반복문",
    body: [
      "여러 개의 값은 리스트에 담아요. list(map(int, input().split()))로 한 줄의 숫자를 리스트로 읽을 수 있어요.",
      "for 문으로 리스트를 처음부터 끝까지 보면서 '지금까지의 최댓값'을 갱신하면 최댓값과 그 위치를 함께 찾을 수 있어요.",
      "파이썬의 max(리스트)와 리스트.index(값)을 써도 돼요. index는 '처음' 나온 위치(0부터)를 돌려줘요.",
    ],
    code: `scores = [70, 95, 80, 95]\nbest = max(scores)            # 95\npos = scores.index(best) + 1  # 2 (1번부터 셀 때)`,
  },
  statement: [
    "학생 N명의 점수가 순서대로 주어집니다. 가장 높은 점수와, 그 점수를 받은 학생 중 가장 앞 번호를 출력하세요. 학생 번호는 1번부터 시작합니다.",
  ],
  input: ["첫째 줄에 N이 주어집니다.", "둘째 줄에 N개의 점수가 공백으로 구분되어 주어집니다."],
  output: ["가장 높은 점수와 학생 번호를 공백으로 구분해 출력합니다."],
  constraints: ["1 ≤ N ≤ 1,000", "0 ≤ 점수 ≤ 100"],
  examples: [
    { input: "5\n70 95 80 95 60\n", output: "95 2\n", note: "95점이 2번과 4번에 있지만 앞 번호인 2번을 출력해요." },
    { input: "1\n0\n", output: "0 1\n" },
  ],
  hints: [
    "점수를 리스트로 읽은 뒤, 최댓값과 그 최댓값이 처음 나오는 위치를 찾으면 돼요.",
    "위치는 0부터 세므로 출력할 때 1을 더해야 해요.",
    "n = int(input())\nscores = list(map(int, input().split()))\nbest = max(scores)\nprint(best, scores.index(best) + 1)",
  ],
  solution: {
    explain: [
      "max로 최댓값을 구하고, index로 처음 등장 위치를 구해요. 파이썬 리스트는 0번부터 세니 +1을 해요.",
      "직접 구현한다면: best = -1에서 시작해 점수가 best보다 '클 때만' 갱신하면 같은 점수일 때 앞 번호가 유지돼요.",
    ],
    code: `n = int(input())\nscores = list(map(int, input().split()))\nbest = max(scores)\nprint(best, scores.index(best) + 1)`,
    complexity: "O(N)",
    pitfalls: ["'크거나 같을 때' 갱신하면 같은 점수의 마지막 학생이 답이 되어 버려요."],
  },
  starter: `n = int(input())\nscores = list(map(int, input().split()))\n# 가장 높은 점수와 그 학생 번호(1부터)를 출력하세요\n`,
  timeLimitMs: 3000,
  tests: () => {
    const r = rng(12);
    const cases = ["3\n100 100 100\n", "4\n0 0 0 1\n"];
    for (let i = 0; i < 6; i++) {
      const n = r.int(1, 1000);
      cases.push(`${n}\n${Array.from({ length: n }, () => r.int(0, 100)).join(" ")}\n`);
    }
    return cases;
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    let best = -1;
    let pos = 0;
    for (let i = 1; i <= n; i++) {
      const s = rd.int();
      if (s > best) {
        best = s;
        pos = i;
      }
    }
    return `${best} ${pos}\n`;
  },
};

/* ------------------------------------------------------------------ */
/* Level 2 · 문자열과 구현                                              */
/* ------------------------------------------------------------------ */

const palindrome: Problem = {
  id: "2-1",
  level: 2,
  title: "거꾸로 읽어도 같은 말",
  tags: ["문자열", "투 포인터"],
  concept: {
    title: "문자열 다루기",
    body: [
      "파이썬 문자열은 리스트처럼 s[i]로 한 글자씩 볼 수 있고, s[::-1]은 문자열을 뒤집은 결과예요.",
      "회문(앞뒤가 같은 문자열)은 '뒤집은 것과 같은지'로 판별할 수 있어요.",
      "다른 방법: 양 끝에서 하나씩 가운데로 오면서 s[i]와 s[n-1-i]를 비교해요(투 포인터). 다른 글자를 만나면 바로 멈출 수 있어요.",
    ],
    code: `s = "level"\nprint(s[::-1])        # "level"\nprint(s == s[::-1])   # True`,
  },
  statement: ["문자열 T개가 주어집니다. 각 문자열이 앞에서 읽으나 뒤에서 읽으나 같으면 YES, 아니면 NO를 출력하세요."],
  input: ["첫째 줄에 T가 주어집니다.", "다음 T개의 줄에 알파벳 소문자로 된 문자열이 하나씩 주어집니다."],
  output: ["각 문자열마다 한 줄에 YES 또는 NO를 출력합니다."],
  constraints: ["1 ≤ T ≤ 100", "1 ≤ 문자열 길이 ≤ 1,000"],
  examples: [{ input: "3\nlevel\nabca\nx\n", output: "YES\nNO\nYES\n" }],
  hints: [
    "문자열을 뒤집은 것과 원래 문자열을 비교해 보세요.",
    "파이썬에서 s[::-1]은 뒤집힌 문자열이에요. 입력 줄 끝의 공백이 섞이지 않게 strip()을 쓰면 안전해요.",
    "t = int(input())\nfor _ in range(t):\n    s = input().strip()\n    print('YES' if s == s[::-1] else 'NO')",
  ],
  solution: {
    explain: ["각 문자열을 뒤집어서 원본과 같은지만 보면 돼요.", "투 포인터로 직접 비교해도 같은 결과이고, 다른 글자를 만나는 즉시 멈출 수 있어요."],
    code: `t = int(input())\nfor _ in range(t):\n    s = input().strip()\n    print("YES" if s == s[::-1] else "NO")`,
    complexity: "O(전체 문자열 길이)",
    pitfalls: ["입력 끝의 공백이나 줄바꿈 문자가 남아 있으면 회문 판별이 틀려요. strip()으로 지우세요."],
  },
  starter: `t = int(input())\nfor _ in range(t):\n    s = input().strip()\n    # YES 또는 NO를 출력하세요\n`,
  timeLimitMs: 3000,
  tests: () => {
    const r = rng(21);
    const cases: string[] = [];
    for (let c = 0; c < 6; c++) {
      const t = r.int(1, 100);
      const words: string[] = [];
      for (let i = 0; i < t; i++) {
        const half = r.word(0, 499, "ab");
        const mid = r.next() < 0.5 ? r.word(0, 1, "abc") : "";
        let w = half + mid + half.split("").reverse().join("");
        if (r.next() < 0.4 && w.length > 1) w = w.slice(0, -1) + (w.endsWith("a") ? "b" : "a");
        words.push(w || "z");
      }
      cases.push(`${t}\n${words.join("\n")}\n`);
    }
    return cases;
  },
  solve: (input) => {
    const ls = lines(input);
    const t = Number(ls[0]);
    const out: string[] = [];
    for (let i = 1; i <= t; i++) {
      const s = ls[i].trim();
      out.push(s === s.split("").reverse().join("") ? "YES" : "NO");
    }
    return out.join("\n") + "\n";
  },
};

const freqChar: Problem = {
  id: "2-2",
  level: 2,
  title: "가장 많이 쓰인 글자",
  tags: ["문자열", "빈도 세기"],
  concept: {
    title: "빈도 세기 (카운팅)",
    body: [
      "어떤 값이 몇 번 나오는지 세려면, 값마다 칸이 하나씩 있는 '세는 표'를 만들어요.",
      "알파벳 소문자는 26개뿐이라 길이 26짜리 리스트면 충분해요. ord(ch) - ord('a')가 칸 번호예요.",
      "파이썬의 collections.Counter를 쓰면 딕셔너리로 한 번에 셀 수도 있어요.",
      "중요: 문자열 길이가 10만이어도 한 번만 훑으면 되므로 O(N)이에요. 글자마다 s.count()를 부르면 26번 훑게 되지만 그래도 괜찮은 크기예요.",
    ],
    code: `cnt = [0] * 26\nfor ch in "banana":\n    cnt[ord(ch) - ord('a')] += 1\nprint(cnt[0])   # 'a'는 3번`,
  },
  statement: [
    "알파벳 소문자로 이루어진 문자열이 주어집니다. 가장 많이 등장한 글자와 그 횟수를 출력하세요. 가장 많이 등장한 글자가 여러 개라면 알파벳 순서로 가장 앞선 글자를 출력합니다.",
  ],
  input: ["첫째 줄에 문자열 S가 주어집니다."],
  output: ["가장 많이 등장한 글자와 등장 횟수를 공백으로 구분해 출력합니다."],
  constraints: ["1 ≤ S의 길이 ≤ 100,000"],
  examples: [
    { input: "banana\n", output: "a 3\n" },
    { input: "abcabc\n", output: "a 2\n", note: "a, b, c가 모두 2번이므로 알파벳이 가장 앞선 a를 출력해요." },
  ],
  hints: [
    "26칸짜리 리스트를 만들어 글자마다 개수를 세 보세요.",
    "다 센 뒤에 최댓값을 찾고, 앞에서부터 처음으로 최댓값과 같은 칸이 답이에요.",
    "cnt = [0]*26\nfor ch in s: cnt[ord(ch)-97] += 1\nm = max(cnt)\ni = cnt.index(m)\nprint(chr(i+97), m)",
  ],
  solution: {
    explain: [
      "문자열을 한 번 훑으며 26칸 리스트에 개수를 세요.",
      "cnt.index(max(cnt))는 최댓값이 처음 나오는 칸, 즉 알파벳이 가장 앞선 글자예요. chr(i + 97)로 다시 글자로 바꿉니다.",
    ],
    code: `s = input().strip()\ncnt = [0] * 26\nfor ch in s:\n    cnt[ord(ch) - 97] += 1\nm = max(cnt)\ni = cnt.index(m)\nprint(chr(i + 97), m)`,
    complexity: "O(N)",
    pitfalls: ["Counter.most_common(1)은 동점일 때 알파벳 순서를 보장하지 않아요."],
  },
  starter: `s = input().strip()\n# 가장 많이 등장한 글자와 횟수를 출력하세요\n`,
  timeLimitMs: 3000,
  tests: () => {
    const r = rng(22);
    const cases = ["z\n", "zzzyyy\n"];
    for (let i = 0; i < 5; i++) cases.push(r.word(1, 100000, i % 2 ? "abcdefghijklmnopqrstuvwxyz" : "xyz") + "\n");
    return cases;
  },
  solve: (input) => {
    const s = lines(input)[0].trim();
    const cnt = new Array(26).fill(0);
    for (let i = 0; i < s.length; i++) cnt[s.charCodeAt(i) - 97]++;
    const m = Math.max(...cnt);
    return `${String.fromCharCode(97 + cnt.indexOf(m))} ${m}\n`;
  },
};

/* ------------------------------------------------------------------ */
/* Level 3 · 누적 합과 정렬                                             */
/* ------------------------------------------------------------------ */

const prefixSum: Problem = {
  id: "3-1",
  level: 3,
  title: "구간 합 구하기",
  tags: ["누적 합", "빠른 입출력", "시간 복잡도"],
  concept: {
    title: "누적 합 (Prefix Sum) + 시간 복잡도",
    body: [
      "질문이 10만 개이고 매번 구간을 직접 더하면 최악 10만 × 10만 = 100억 번 덧셈이에요. 컴퓨터도 몇 분이 걸려요. 이게 '시간 복잡도'를 따지는 이유예요.",
      "미리 P[i] = a[1] + … + a[i]를 만들어 두면, l~r의 합은 P[r] − P[l−1] 한 번의 뺄셈으로 끝나요.",
      "P는 P[i] = P[i−1] + a[i]로 한 번 훑어서 만들어요. 전체 O(N + Q).",
      "입력·출력이 많으면 input()과 print()도 느려요. sys.stdin.readline으로 읽고, 답은 리스트에 모았다가 '\\n'.join으로 한 번에 출력하세요.",
    ],
    code: `a = [3, 1, 4, 1, 5]\nP = [0]\nfor x in a:\n    P.append(P[-1] + x)   # P = [0, 3, 4, 8, 9, 14]\nprint(P[4] - P[1])        # 2~4번 합: 1+4+1 = 6`,
  },
  statement: ["길이 N인 수열과 질문 Q개가 주어집니다. 각 질문 (l, r)마다 l번째부터 r번째 수까지의 합을 출력하세요."],
  input: [
    "첫째 줄에 N과 Q가 주어집니다.",
    "둘째 줄에 N개의 정수가 주어집니다.",
    "다음 Q개의 줄에 l과 r이 주어집니다. (1 ≤ l ≤ r ≤ N)",
  ],
  output: ["각 질문의 답을 한 줄에 하나씩 출력합니다."],
  constraints: ["1 ≤ N, Q ≤ 100,000", "−10,000 ≤ 각 수 ≤ 10,000"],
  examples: [{ input: "5 3\n3 1 4 1 5\n1 5\n2 4\n3 3\n", output: "14\n6\n4\n" }],
  hints: [
    "질문마다 반복문으로 더하면 시간 초과예요. 질문이 오기 전에 미리 계산해 둘 수 있는 게 뭘까요?",
    "P[i] = 처음부터 i번째까지의 합을 만들어 두면, 구간 합 = P[r] − P[l−1]이에요.",
    "import sys\ninput = sys.stdin.readline\nn, q = map(int, input().split())\na = list(map(int, input().split()))\nP = [0]*(n+1)\nfor i in range(n): P[i+1] = P[i] + a[i]\nout = []\nfor _ in range(q):\n    l, r = map(int, input().split())\n    out.append(P[r] - P[l-1])\nprint('\\n'.join(map(str, out)))",
  ],
  solution: {
    explain: [
      "누적 합 배열 P를 O(N)에 만들고, 각 질문은 P[r] − P[l−1]로 O(1)에 답해요.",
      "P[0] = 0을 두면 l = 1일 때도 같은 식으로 처리돼서 경계 처리가 필요 없어요.",
      "출력이 최대 10만 줄이라 '\\n'.join으로 한 번에 출력하는 게 중요해요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nn, q = map(int, input().split())\na = list(map(int, input().split()))\nP = [0] * (n + 1)\nfor i in range(n):\n    P[i + 1] = P[i] + a[i]\n\nout = []\nfor _ in range(q):\n    l, r = map(int, input().split())\n    out.append(P[r] - P[l - 1])\nprint("\\n".join(map(str, out)))`,
    complexity: "O(N + Q)",
    pitfalls: ["sum(a[l-1:r])도 결국 구간을 다 더하므로 O(N)이에요. 질문마다 쓰면 시간 초과예요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn, q = map(int, input().split())\na = list(map(int, input().split()))\n# 누적 합을 만들고 질문에 답하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(31);
    const make = (n: number, q: number) => {
      const a = Array.from({ length: n }, () => r.int(-10000, 10000));
      const qs: string[] = [];
      for (let i = 0; i < q; i++) {
        const l = r.int(1, n);
        qs.push(`${l} ${r.int(l, n)}`);
      }
      return `${n} ${q}\n${a.join(" ")}\n${qs.join("\n")}\n`;
    };
    const big = () => {
      const n = 100000;
      const a = Array.from({ length: n }, () => r.int(-10000, 10000));
      const qs = Array.from({ length: n }, () => `1 ${n}`);
      return `${n} ${n}\n${a.join(" ")}\n${qs.join("\n")}\n`;
    };
    return [make(1, 1), make(10, 10), make(1000, 1000), make(100000, 100000), big()];
  },
  solve: (input) => {
    const rd = reader(input);
    const n = rd.int();
    const q = rd.int();
    const P = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) P[i + 1] = P[i] + rd.int();
    const out: number[] = [];
    for (let i = 0; i < q; i++) {
      const l = rd.int();
      const r = rd.int();
      out.push(P[r] - P[l - 1]);
    }
    return out.join("\n") + "\n";
  },
};

const multiSort: Problem = {
  id: "3-2",
  level: 3,
  title: "성적표 정렬",
  tags: ["정렬", "정렬 기준"],
  concept: {
    title: "여러 기준으로 정렬하기",
    body: [
      "파이썬 sort는 key 함수가 돌려주는 값 기준으로 정렬해요. 튜플을 돌려주면 첫째 값, 같으면 둘째 값… 순서로 비교해요.",
      "내림차순이 필요한 숫자는 부호를 뒤집어(−점수) 오름차순 정렬에 넣으면 돼요.",
      "정렬은 O(N log N)이라 10만 개도 빠르게 끝나요.",
    ],
    code: `people = [("kim", 90), ("lee", 95), ("ahn", 90)]\npeople.sort(key=lambda p: (-p[1], p[0]))\n# [("lee", 95), ("ahn", 90), ("kim", 90)]`,
  },
  statement: [
    "학생 N명의 이름과 점수가 주어집니다. 점수가 높은 순서로, 점수가 같으면 이름의 사전 순서로 학생 이름을 출력하세요.",
  ],
  input: ["첫째 줄에 N이 주어집니다.", "다음 N개의 줄에 이름(알파벳 소문자)과 점수가 공백으로 구분되어 주어집니다."],
  output: ["정렬된 순서대로 이름을 한 줄에 하나씩 출력합니다."],
  constraints: ["1 ≤ N ≤ 100,000", "1 ≤ 이름 길이 ≤ 10", "0 ≤ 점수 ≤ 100"],
  examples: [{ input: "4\nkim 90\nlee 95\nahn 90\npark 70\n", output: "lee\nahn\nkim\npark\n" }],
  hints: [
    "이름과 점수를 (이름, 점수) 튜플 리스트로 모은 뒤 한 번에 정렬하세요.",
    "key=lambda x: (-x[1], x[0])이면 점수 내림차순, 같으면 이름 오름차순이에요.",
    "import sys\ninput = sys.stdin.readline\nn = int(input())\nrows = []\nfor _ in range(n):\n    name, s = input().split()\n    rows.append((-int(s), name))\nrows.sort()\nprint('\\n'.join(name for _, name in rows))",
  ],
  solution: {
    explain: [
      "(−점수, 이름) 튜플을 만들면 기본 정렬만으로 '점수 내림차순, 이름 오름차순'이 돼요.",
      "점수를 int로 바꾸는 걸 잊으면 문자열 비교가 되어 '100'이 '95'보다 작다고 판단돼요.",
    ],
    code: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\nrows = []\nfor _ in range(n):\n    name, s = input().split()\n    rows.append((-int(s), name))\nrows.sort()\nprint("\\n".join(name for _, name in rows))`,
    complexity: "O(N log N)",
    pitfalls: ["점수를 문자열로 비교하면 '100' < '95'가 돼요.", "출력이 많으니 '\\n'.join으로 한 번에 출력하세요."],
  },
  starter: `import sys\ninput = sys.stdin.readline\n\nn = int(input())\n# (이름, 점수)를 읽어 정렬하고 이름을 출력하세요\n`,
  timeLimitMs: 4000,
  tests: () => {
    const r = rng(32);
    const make = (n: number, scoreMax: number) => {
      const rows = Array.from({ length: n }, () => `${r.word(1, 10, "abcde")} ${r.int(0, scoreMax)}`);
      return `${n}\n${rows.join("\n")}\n`;
    };
    return [make(1, 100), make(5, 3), make(100, 100), make(100000, 100), make(100000, 1)];
  },
  solve: (input) => {
    const ls = lines(input);
    const n = Number(ls[0]);
    const rows: [string, number][] = [];
    for (let i = 1; i <= n; i++) {
      const [name, s] = ls[i].trim().split(/\s+/);
      rows.push([name, Number(s)]);
    }
    rows.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    return rows.map((x) => x[0]).join("\n") + "\n";
  },
};

export const LEVEL_1_3: Problem[] = [sumDiff, maxScore, palindrome, freqChar, prefixSum, multiSort];
