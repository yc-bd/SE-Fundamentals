/**
 * Animations for levels 1–5: scanning, two pointers, counting, simulation,
 * prefix sums, sorting, binary search, stacks.
 */
import { type Animation, type ArrayView, type GridView, type Tone, type View, Rec, key, tones } from "./types";

// ---------------------------------------------------------------- 1-1
export function parseInput(): Animation {
  const r = new Rec();
  const line = "7 3";
  const toks = line.split(" ");
  r.add("입력은 처음에 그냥 글자 한 줄이에요. '7'과 '3' 사이에 공백이 있어요.", 0, [
    { kind: "array", label: "input()", items: [...line].map((c) => (c === " " ? "␣" : c)), index: false },
  ]);
  r.add("split()은 공백마다 잘라서 조각(문자열) 리스트를 만들어요. 아직은 글자라서 더하면 '73'이 돼요.", 1, [
    { kind: "array", label: "split()", items: toks.map((t) => `'${t}'`), tones: tones([[0, 1], "cmp"]) },
  ]);
  r.add("map(int, …)이 조각마다 int()를 적용해 진짜 숫자로 바꿔요.", 1, [
    { kind: "array", label: "map(int, …)", items: toks.map(Number), tones: tones([[0, 1], "done"]) },
  ], { a: 7, b: 3 });
  r.add("이제 숫자 계산이 돼요. 합 10, 차 4, 곱 21. 출력은 print로 한 줄씩.", 2, [
    { kind: "array", label: "결과", items: [7 + 3, 7 - 3, 7 * 3], tones: tones([[0, 1, 2], "path"]) },
  ], { a: 7, b: 3, "a+b": 10, "a-b": 4, "a*b": 21 });
  return {
    id: "parse",
    title: "입력 한 줄을 숫자로 바꾸기",
    intro: [
      "컴퓨터가 받는 입력은 항상 '글자'예요. 숫자처럼 보여도 계산하려면 숫자로 바꿔야 해요.",
      "자르고(split) → 바꾸고(map int) → 계산하기. 거의 모든 문제가 이 세 단계로 시작해요.",
    ],
    code: ["line = input()", "a, b = map(int, line.split())", "print(a + b, a - b, a * b)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 1-2
export function linearMax(): Animation {
  const a = [62, 85, 71, 93, 58, 93];
  const r = new Rec();
  let best = a[0];
  let at = 0;
  r.add("첫 번째 점수를 '지금까지 최고'로 정해 두고 시작해요.", 0, [
    { kind: "array", items: a, tones: tones([0, "path"]), pointers: [{ at: 0, label: "최고" }] },
  ], { best });
  for (let i = 1; i < a.length; i++) {
    const t: Record<number, Tone> = { [at]: "path", [i]: "cur" };
    for (let j = 0; j < i; j++) if (j !== at) t[j] = "dim";
    r.add(`${a[i]}점을 지금까지 최고 ${best}점과 비교해요.`, 2, [
      { kind: "array", items: a, tones: t, pointers: [{ at: i, label: "i" }, { at, label: "최고" }] },
    ], { i, best });
    if (a[i] > best) {
      best = a[i];
      at = i;
      r.add(`${a[i]}점이 더 커요. 최고를 바꿔요.`, 3, [
        { kind: "array", items: a, tones: { ...t, [i]: "path" }, pointers: [{ at: i, label: "i, 최고" }] },
      ], { i, best });
    } else if (a[i] === best) {
      r.add("같은 점수는 바꾸지 않아요. 그래서 '처음 나온' 최고 점수의 위치가 남아요.", 2, [
        { kind: "array", items: a, tones: { ...t, [i]: "cmp" }, pointers: [{ at: i, label: "i" }, { at, label: "최고" }] },
      ], { i, best });
    }
  }
  r.add(`끝까지 한 번만 훑었어요. 최고 점수 ${best}, 위치 ${at + 1}번. 비교는 N−1번이라 O(N)이에요.`, 4, [
    { kind: "array", items: a, base: 1, tones: tones([at, "done"]), pointers: [{ at, label: "답" }] },
  ], { best, 위치: at + 1 });
  return {
    id: "max",
    title: "한 번 훑으며 최댓값 찾기",
    intro: [
      "줄 서 있는 사람들 중 가장 키 큰 사람을 찾는다고 해 봐요. 앞에서부터 한 명씩 보면서 '지금까지 가장 큰 사람'만 기억하면 돼요.",
      "모든 원소를 딱 한 번씩만 보니까 걸리는 시간은 원소 수 N에 비례해요. 이걸 O(N)이라고 써요.",
    ],
    code: ["best = a[0]", "for i in 1 .. N-1:", "    if a[i] > best:", "        best = a[i] (위치 기억)", "print(best, 위치)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 2-1
export function palindrome(): Animation {
  const s = [..."level"];
  const r = new Rec();
  let lo = 0;
  let hi = s.length - 1;
  r.add("양 끝에 손가락을 하나씩 올려요. 왼쪽 l, 오른쪽 r.", 0, [
    { kind: "array", items: s, pointers: [{ at: lo, label: "l" }, { at: hi, label: "r" }] },
  ], { l: lo, r: hi });
  const done: number[] = [];
  while (lo < hi) {
    const ok = s[lo] === s[hi];
    r.add(`'${s[lo]}'와 '${s[hi]}'를 비교해요. ${ok ? "같아요!" : "달라요."}`, 2, [
      { kind: "array", items: s, tones: { ...tones([done, "done"]), [lo]: ok ? "cmp" : "bad", [hi]: ok ? "cmp" : "bad" }, pointers: [{ at: lo, label: "l" }, { at: hi, label: "r" }] },
    ], { l: lo, r: hi });
    done.push(lo, hi);
    lo++;
    hi--;
    if (lo < hi)
      r.add("같으니 두 손가락을 한 칸씩 안쪽으로 옮겨요.", 3, [
        { kind: "array", items: s, tones: tones([done, "done"]), pointers: [{ at: lo, label: "l" }, { at: hi, label: "r" }] },
      ], { l: lo, r: hi });
  }
  r.add("두 손가락이 만났어요. 모든 짝이 같았으니 거꾸로 읽어도 같은 말이에요. 비교는 N/2번, O(N).", 4, [
    { kind: "array", items: s, tones: tones([[...s.keys()], "done"]) },
  ]);
  return {
    id: "palindrome",
    title: "양 끝에서 좁혀 오는 투 포인터",
    intro: [
      "'level'을 거꾸로 써도 'level'이에요. 확인하려면 첫 글자와 끝 글자, 둘째와 끝에서 둘째… 를 짝지어 비교하면 돼요.",
      "양쪽에서 한 칸씩 안으로 들어오니, 글자 수의 절반만 비교하면 끝나요.",
    ],
    code: ["l, r = 0, N-1", "while l < r:", "    if s[l] != s[r]: 아니다", "    l += 1; r -= 1", "맞다"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 2-2
export function counting(): Animation {
  const s = [..."banana"];
  const letters = ["a", "b", "n"];
  const cnt = [0, 0, 0];
  const r = new Rec();
  const view = (i: number, hit: number) => [
    { kind: "array" as const, label: "글자", items: s, tones: i >= 0 ? { ...tones([[...Array(i).keys()], "dim"]), [i]: "cur" as Tone } : {}, pointers: i >= 0 ? [{ at: i, label: "i" }] : [] },
    { kind: "array" as const, label: "개수 표", items: cnt.slice(), ids: letters, index: false, tones: hit >= 0 ? { [hit]: "cur" as Tone } : {} },
  ];
  r.add("글자마다 칸이 하나씩 있는 '개수 표'를 0으로 준비해요. (실제로는 a~z 26칸)", 0, view(-1, -1));
  s.forEach((ch, i) => {
    const k = letters.indexOf(ch);
    cnt[k]++;
    r.add(`'${ch}'가 나왔어요. ${ch} 칸에 1을 더해요 → ${cnt[k]}.`, 2, view(i, k), { [ch]: cnt[k] });
  });
  const best = cnt.indexOf(Math.max(...cnt));
  r.add(`표에서 가장 큰 칸을 찾아요. '${letters[best]}'가 ${cnt[best]}번. 글자를 한 번, 표를 한 번 훑으니 O(N + 26).`, 3, [
    { kind: "array", label: "글자", items: s, tones: tones([[...s.keys()].filter((i) => s[i] === letters[best]), "path"]) },
    { kind: "array", label: "개수 표", items: cnt.slice(), ids: letters, index: false, tones: { [best]: "done" } },
  ]);
  return {
    id: "counting",
    title: "개수 표로 세기",
    intro: [
      "투표 결과를 셀 때 칠판에 후보 이름을 쓰고 표가 나올 때마다 바를 정(正)을 긋죠. 컴퓨터도 똑같이 '칸마다 개수'를 적는 표를 만들어요.",
      "글자 하나를 볼 때마다 해당 칸에 +1만 하면 되니, 전체를 한 번 훑으면 끝이에요.",
    ],
    code: ["cnt = [0] * 26", "for ch in s:", "    cnt[ch] += 1", "가장 큰 칸 찾기"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 2-3
export function robotSim(): Animation {
  const g = ["....", ".#..", "....", "#..."];
  const n = 4;
  const m = 4;
  const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const arrow = ["↑", "→", "↓", "←"];
  const cmds = "FFRFFLFRF";
  let r0 = 3;
  let c0 = 1;
  let d = 0;
  const trail = new Set<string>([key(r0, c0)]);
  const r = new Rec();
  const draw = (bump?: string): [GridView, ArrayView] => {
    const t: Record<string, Tone> = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (g[i][j] === "#") t[key(i, j)] = "bad";
    for (const k of trail) t[k] = "path";
    t[key(r0, c0)] = "cur";
    if (bump) t[bump] = "bad";
    return [
      { kind: "grid" as const, cells: g.map((row) => [...row].map((ch) => (ch === "#" ? "■" : ""))), tones: t, marks: { [key(r0, c0)]: arrow[d] } },
      { kind: "array" as const, label: "명령", items: [...cmds], index: false },
    ];
  };
  r.add("로봇은 (3, 1) 칸에서 위쪽(↑)을 보고 있어요. 방향은 0 위, 1 오른쪽, 2 아래, 3 왼쪽 번호로 기억해요.", 0, draw(), { r: r0, c: c0, d });
  [...cmds].forEach((cmd, i) => {
    const hl = (views: ReturnType<typeof draw>) => {
      views[1] = { ...views[1], tones: { ...tones([[...Array(i).keys()], "dim"]), [i]: "cur" as Tone }, pointers: [{ at: i, label: "지금" }] };
      return views;
    };
    if (cmd === "R") {
      d = (d + 1) % 4;
      r.add("R: 오른쪽으로 돌아요. 방향 번호 d = (d + 1) % 4. 4가 되면 다시 0으로.", 3, hl(draw()), { r: r0, c: c0, d });
    } else if (cmd === "L") {
      d = (d + 3) % 4;
      r.add("L: 왼쪽으로 돌아요. d = (d + 3) % 4. (−1 대신 +3을 하면 음수가 안 생겨요)", 4, hl(draw()), { r: r0, c: c0, d });
    } else {
      const nr = r0 + dirs[d][0];
      const nc = c0 + dirs[d][1];
      if (nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] === "#") {
        r.add(`F: 앞 칸 (${nr}, ${nc}) → ${nr < 0 || nr >= n || nc < 0 || nc >= m ? "격자 밖" : "벽"}. 가지 않고 제자리에 있어요.`, 6, hl(draw(nr >= 0 && nr < n && nc >= 0 && nc < m ? key(nr, nc) : undefined)), { r: r0, c: c0, d });
      } else {
        r0 = nr;
        c0 = nc;
        trail.add(key(r0, c0));
        r.add(`F: 보는 방향으로 한 칸 이동 → (${r0}, ${c0}).`, 7, hl(draw()), { r: r0, c: c0, d });
      }
    }
  });
  r.add(`명령을 모두 실행했어요. 마지막 위치 (${r0}, ${c0}), 방향 ${arrow[d]}. 시뮬레이션은 '규칙을 그대로 한 줄씩' 옮기는 게 핵심이에요.`, 8, draw(), { r: r0, c: c0, d });
  return {
    id: "robot",
    title: "격자 시뮬레이션: 방향 배열",
    intro: [
      "구현 문제는 '문제에 쓰인 규칙대로 그대로 움직이기'예요. 어려운 알고리즘은 없지만 실수하기 쉬워요.",
      "방향을 0~3 번호로 두고, 번호마다 (행 변화, 열 변화)를 표로 적어 두면 회전은 번호 더하기, 이동은 표 보기로 끝나요.",
    ],
    code: [
      "dr = [-1, 0, 1, 0]; dc = [0, 1, 0, -1]",
      "for cmd in 명령:",
      "    if cmd == 'R':",
      "        d = (d + 1) % 4",
      "    elif cmd == 'L': d = (d + 3) % 4",
      "    else:",
      "        앞 칸이 밖이거나 벽이면 그대로",
      "        아니면 r, c = r + dr[d], c + dc[d]",
      "print(r, c)",
    ],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 3-1
export function prefixSum(): Animation {
  const a = [3, 1, 4, 1, 5, 9];
  const p = [0];
  const r = new Rec();
  const views = (hlA: Record<number, Tone>, hlP: Record<number, Tone>) => [
    { kind: "array" as const, label: "a (1번부터)", items: a, base: 1, tones: hlA },
    { kind: "array" as const, label: "prefix (0번부터)", items: [...p, ...Array(a.length + 1 - p.length).fill("")], tones: hlP },
  ];
  r.add("prefix[i]는 '처음부터 i번째까지의 합'이에요. 맨 앞에 0을 하나 두고 시작해요.", 0, views({}, { 0: "done" }));
  for (let i = 1; i <= a.length; i++) {
    p.push(p[i - 1] + a[i - 1]);
    r.add(`prefix[${i}] = prefix[${i - 1}] + a[${i}] = ${p[i - 1]} + ${a[i - 1]} = ${p[i]}`, 2, views({ [i - 1]: "cur" }, { [i - 1]: "cmp", [i]: "cur" }));
  }
  const L = 2;
  const R = 5;
  r.add(`이제 2번부터 5번까지의 합을 물으면? 더하지 않고 prefix[5] − prefix[1]로 바로 구해요.`, 4, views(tones([[1, 2, 3, 4], "path"]), { [R]: "path", [L - 1]: "bad" }));
  r.add(`${p[R]} − ${p[L - 1]} = ${p[R] - p[L - 1]}. 앞부분(1번까지)을 통째로 빼면 원하는 구간만 남아요. 질문마다 O(1)!`, 4, views(tones([[1, 2, 3, 4], "done"]), { [R]: "done", [L - 1]: "done" }), { 답: p[R] - p[L - 1] });
  return {
    id: "prefix",
    title: "누적 합: 미리 더해 두기",
    intro: [
      "'3번부터 7번까지 합은?'이라는 질문이 10만 번 온다면, 매번 더하면 너무 느려요.",
      "처음부터 i번까지의 합을 표로 만들어 두면, 구간 합은 '큰 누적 합 − 작은 누적 합' 뺄셈 한 번이에요. 버스 정류장 사이 거리를 '출발점에서의 거리' 두 개로 빼서 구하는 것과 같아요.",
    ],
    code: ["prefix = [0]", "for i in 1..N:", "    prefix[i] = prefix[i-1] + a[i]", "질문 (L, R):", "    답 = prefix[R] - prefix[L-1]"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 3-2
export function multiKeySort(): Animation {
  type S = { id: string; name: string; score: number };
  const st: S[] = [
    { id: "a", name: "민준", score: 85 },
    { id: "b", name: "서연", score: 92 },
    { id: "c", name: "지호", score: 85 },
    { id: "d", name: "가은", score: 92 },
    { id: "e", name: "하준", score: 70 },
  ];
  const r = new Rec();
  const show = (list: S[], label: string, t: Record<number, Tone> = {}) => ({
    kind: "array" as const,
    label,
    items: list.map((s) => `${s.name} ${s.score}`),
    ids: list.map((s) => s.id),
    tones: t,
    index: false,
  });
  r.add("규칙: 점수가 높은 순, 점수가 같으면 이름 가나다순.", 0, [show(st, "처음")]);
  r.add("정렬 기준을 (−점수, 이름) 짝으로 만들어요. 점수에 −를 붙이면 큰 점수가 '작은 값'이 되어 앞으로 와요.", 0, [
    { kind: "array", label: "정렬 기준 key", items: st.map((s) => `(${-s.score}, ${s.name})`), ids: st.map((s) => s.id), index: false },
  ]);
  const sorted = [...st].sort((x, y) => y.score - x.score || (x.name < y.name ? -1 : 1));
  const tie = sorted.map((s, i) => (sorted.filter((t) => t.score === s.score).length > 1 ? i : -1)).filter((i) => i >= 0);
  r.add("짝은 첫 값부터 비교해요. 첫 값(−점수)이 다르면 그걸로 끝.", 1, [show(sorted, "정렬 후", tones([[...sorted.keys()], "cmp"]))]);
  r.add("첫 값이 같은 92점끼리, 85점끼리는 둘째 값(이름)으로 순서를 정해요.", 1, [show(sorted, "정렬 후", tones([tie, "cur"]))]);
  r.add("완성! 비교 기준만 정해 주면 정렬 자체는 파이썬이 O(N log N)에 해 줘요.", 2, [show(sorted, "결과", tones([[...sorted.keys()], "done"]))]);
  return {
    id: "multisort",
    title: "여러 기준으로 정렬하기",
    intro: [
      "성적표를 '점수 높은 순, 같으면 이름순'으로 줄 세우는 문제예요. 사전에서 단어를 찾을 때 첫 글자가 같으면 둘째 글자를 보는 것과 같은 방식이에요.",
      "파이썬은 튜플을 앞에서부터 비교하니까, key를 (첫 기준, 둘째 기준) 튜플로 주면 끝나요.",
    ],
    code: ["key = (-점수, 이름)", "students.sort(key=...)", "출력"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 3-3
export function prefix2d(): Animation {
  const a = [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [3, 4, 5, 6],
    [4, 5, 6, 7],
  ];
  const n = 4;
  const P = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
  const r = new Rec();
  const pView = (t: Record<string, Tone>, upto: number) => ({
    kind: "grid" as const,
    label: "P (0행·0열은 0)",
    cells: P.map((row, i) => row.map((v, j) => (i * (n + 1) + j <= upto ? v : ""))),
    tones: t,
  });
  r.add("P[i][j] = (1,1)부터 (i,j)까지 직사각형 안의 합. 맨 위·맨 왼쪽에 0줄을 깔아 두면 경계 처리가 사라져요.", 0, [
    { kind: "grid", label: "a", cells: a, tones: {} },
    pView({}, (n + 1) * 1 - 1),
  ]);
  const show = [
    [1, 1],
    [1, 2],
    [2, 1],
    [2, 2],
  ];
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= n; j++) {
      P[i][j] = a[i - 1][j - 1] + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
      if (show.some(([x, y]) => x === i && y === j))
        r.add(`P[${i}][${j}] = a + 위 + 왼쪽 − 왼쪽위 = ${a[i - 1][j - 1]} + ${P[i - 1][j]} + ${P[i][j - 1]} − ${P[i - 1][j - 1]} = ${P[i][j]}. 왼쪽위는 두 번 더해져서 한 번 빼요.`, 2, [
          { kind: "grid", label: "a", cells: a, tones: { [key(i - 1, j - 1)]: "cur" } },
          pView({ [key(i, j)]: "cur", [key(i - 1, j)]: "cmp", [key(i, j - 1)]: "cmp", [key(i - 1, j - 1)]: "bad" }, i * (n + 1) + j),
        ]);
    }
  r.add("같은 방식으로 표를 끝까지 채웠어요. 한 칸에 O(1), 전체 O(N²).", 2, [
    { kind: "grid", label: "a", cells: a, tones: {} },
    pView({}, 99),
  ]);
  const [x1, y1, x2, y2] = [2, 2, 3, 4];
  const ans = P[x2][y2] - P[x1 - 1][y2] - P[x2][y1 - 1] + P[x1 - 1][y1 - 1];
  const inside: Record<string, Tone> = {};
  for (let i = x1; i <= x2; i++) for (let j = y1; j <= y2; j++) inside[key(i - 1, j - 1)] = "path";
  r.add(`(2,2)~(3,4) 직사각형 합 = P[3][4] − P[1][4] − P[3][1] + P[1][1]. 위쪽 띠와 왼쪽 띠를 빼고, 두 번 빠진 모서리를 다시 더해요.`, 4, [
    { kind: "grid", label: "a", cells: a, tones: inside },
    pView({ [key(x2, y2)]: "path", [key(x1 - 1, y2)]: "bad", [key(x2, y1 - 1)]: "bad", [key(x1 - 1, y1 - 1)]: "cmp" }, 99),
  ], { 답: ans });
  return {
    id: "prefix2d",
    title: "2차원 누적 합",
    intro: [
      "1차원 누적 합을 격자로 넓힌 거예요. 표의 각 칸에 '왼쪽 위 모서리부터 여기까지의 직사각형 합'을 적어 둬요.",
      "어떤 직사각형의 합이든 큰 직사각형에서 위 띠, 왼쪽 띠를 빼고 겹쳐서 두 번 빠진 모서리를 한 번 더하면 돼요(포함-배제).",
    ],
    code: [
      "P = (N+1)×(N+1) 0 표",
      "for i, j:",
      "    P[i][j] = a[i][j] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]",
      "질문 (x1, y1, x2, y2):",
      "    P[x2][y2] - P[x1-1][y2] - P[x2][y1-1] + P[x1-1][y1-1]",
    ],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 4-1
export function lowerBound(): Animation {
  const a = [1, 3, 3, 5, 7, 8, 10, 12];
  const x = 6;
  let lo = 0;
  let hi = a.length;
  const r = new Rec();
  const v = (mid?: number) => {
    const t: Record<number, Tone> = {};
    a.forEach((_, i) => {
      if (i < lo || i >= hi) t[i] = "dim";
    });
    if (mid !== undefined) t[mid] = "cur";
    const ps = [{ at: lo, label: "lo" }];
    if (hi < a.length) ps.push({ at: hi, label: "hi" });
    if (mid !== undefined) ps.push({ at: mid, label: "mid" });
    return [{ kind: "array" as const, items: a, tones: t, pointers: ps }];
  };
  r.add(`정렬된 수들에서 '${x} 이하인 수의 개수'는 '${x}보다 큰 수가 처음 나오는 위치'와 같아요. 그 위치를 찾아요.`, 0, v(), { lo, hi });
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    r.add(`가운데 mid = ${mid}의 값 ${a[mid]}를 봐요.`, 2, v(mid), { lo, hi, mid });
    if (a[mid] <= x) {
      lo = mid + 1;
      r.add(`${a[mid]} ≤ ${x}이니 답은 mid보다 오른쪽이에요. 왼쪽 절반을 통째로 버려요.`, 3, v(), { lo, hi });
    } else {
      hi = mid;
      r.add(`${a[mid]} > ${x}이니 답은 mid이거나 그 왼쪽이에요. 오른쪽 절반을 버려요.`, 4, v(), { lo, hi });
    }
  }
  r.add(`lo = hi = ${lo}. ${x} 이하인 수는 ${lo}개예요. 8개를 3번 만에! 매번 반씩 줄어서 O(log N).`, 5, [
    { kind: "array", items: a, tones: { ...tones([[...Array(lo).keys()], "path"]) }, pointers: [{ at: lo, label: "답" }] },
  ], { 답: lo });
  return {
    id: "lowerbound",
    title: "이분 탐색: 반씩 버리기",
    intro: [
      "업다운 숫자 맞히기 게임에서 1~100 사이 숫자를 맞힐 때 50부터 부르죠. '더 커요'라고 하면 절반이 한 번에 사라져요.",
      "정렬된 배열에서도 가운데를 보고 절반을 버리면, 100만 개도 20번이면 찾아요.",
    ],
    code: ["lo, hi = 0, N", "while lo < hi:", "    mid = (lo + hi) // 2", "    if a[mid] <= x: lo = mid + 1", "    else: hi = mid", "답 = lo  (= bisect_right(a, x))"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 4-2
export function parametric(): Animation {
  const cables = [802, 743, 457, 539];
  const need = 11;
  let lo = 1;
  let hi = Math.max(...cables);
  const r = new Rec();
  const pieces = (L: number) => cables.reduce((s, c) => s + Math.floor(c / L), 0);
  const bar = (mid?: number) => ({
    kind: "bars" as const,
    label: "길이 후보 (1 ~ 802)",
    min: 0,
    max: 820,
    bars: [{ s: lo, e: hi, label: "답이 있는 범위" }],
    tones: { 0: "cmp" as Tone },
    cursor: mid ? { at: mid, label: `mid ${mid}` } : undefined,
  });
  r.add(`랜선 4개를 같은 길이로 잘라 ${need}개 이상 만들 때, 가능한 가장 긴 길이를 찾아요. 답을 직접 찾는 대신 '길이 L로 자르면 ${need}개가 되나?'를 묻는 문제로 바꿔요.`, 0, [bar()], { lo, hi });
  let best = 0;
  let steps = 0;
  while (lo <= hi && steps < 6) {
    const mid = (lo + hi) >> 1;
    const k = pieces(mid);
    steps++;
    const ok = k >= need;
    r.add(`L = ${mid}로 자르면 ${cables.map((c) => Math.floor(c / mid)).join(" + ")} = ${k}개. ${ok ? `${need}개 이상이에요 → 더 길게 해 볼 수 있어요.` : `${need}개가 안 돼요 → 더 짧게.`}`, 2, [bar(mid)], { lo, hi, mid, 개수: k });
    if (ok) {
      best = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (pieces(mid) >= need) {
      best = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  r.add(`범위가 다 줄어들면 마지막으로 '가능했던' 길이가 답: ${best}. 길이 범위 802를 약 10번 질문으로 끝냈어요. O(N log 최대길이).`, 4, [
    { kind: "bars", label: "결과", min: 0, max: 820, bars: [{ s: 1, e: best, label: "가능" }, { s: best + 1, e: 802, label: "불가능" }], tones: { 0: "done", 1: "bad" }, cursor: { at: best, label: `답 ${best}` } },
  ], { 답: best });
  return {
    id: "parametric",
    title: "답을 이분 탐색 (파라메트릭 서치)",
    intro: [
      "'최대 길이는?'처럼 답을 직접 구하기 어려울 때, 질문을 '길이 L이면 가능해?'라는 예/아니오로 바꿔요.",
      "길이가 짧을수록 조각이 많아지니, 어느 지점까지는 '예', 그 뒤로는 '아니오'예요. 그 경계를 이분 탐색으로 찾아요.",
    ],
    code: ["lo, hi = 1, 최대 길이", "while lo <= hi:", "    mid = (lo+hi)//2; 조각 수 세기", "    가능하면 답=mid, lo=mid+1 / 아니면 hi=mid-1", "print(답)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 5-1
export function bracketStack(): Animation {
  const s = [..."(()(()))"];
  const st: string[] = [];
  const r = new Rec();
  const v = (i: number, t: Tone = "cur") => [
    { kind: "array" as const, label: "괄호", items: s, tones: i >= 0 ? { ...tones([[...Array(i).keys()], "dim"]), [i]: t } : {}, pointers: i >= 0 ? [{ at: i, label: "i" }] : [] },
    { kind: "array" as const, label: "스택 (오른쪽이 맨 위)", items: st.length ? st.slice() : ["(비어 있음)"], index: false, tones: st.length ? { [st.length - 1]: "cur" as Tone } : { 0: "dim" as Tone } },
  ];
  r.add("접시 쌓기처럼 '마지막에 넣은 것을 먼저 꺼내는' 스택을 준비해요.", 0, v(-1));
  s.forEach((ch, i) => {
    if (ch === "(") {
      st.push("(");
      r.add("'('는 짝을 기다리니 스택에 넣어요.", 2, v(i), { 높이: st.length });
    } else {
      st.pop();
      r.add("')'가 오면 가장 최근의 '('와 짝이 맞아요. 스택에서 하나 꺼내요. (비어 있으면 실패)", 4, v(i, "done"), { 높이: st.length });
    }
  });
  r.add("끝났을 때 스택이 비어 있으면 모든 괄호가 짝을 찾은 거예요 → YES. 남아 있으면 NO.", 5, v(-1));
  return {
    id: "stack",
    title: "스택으로 괄호 짝 맞추기",
    intro: [
      "괄호는 '가장 최근에 열린 것'이 먼저 닫혀야 해요. 이건 접시를 쌓고 맨 위부터 꺼내는 것과 같아요.",
      "여는 괄호는 쌓고, 닫는 괄호는 맨 위를 꺼내요. 중간에 꺼낼 게 없거나 끝에 남으면 틀린 괄호예요.",
    ],
    code: ["stack = []", "for ch in s:", "    if ch == '(': stack.append(ch)", "    else:", "        비었으면 NO, 아니면 stack.pop()", "stack이 비었으면 YES"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 5-2
export function twoPointerSum(): Animation {
  const a = [1, 2, 4, 5, 7, 9, 11];
  const K = 13;
  let lo = 0;
  let hi = a.length - 1;
  let count = 0;
  const found: number[] = [];
  const r = new Rec();
  const v = (t: Tone) => [{ kind: "array" as const, items: a, tones: { ...tones([found, "done"]), [lo]: t, [hi]: t }, pointers: [{ at: lo, label: "l" }, { at: hi, label: "r" }] }];
  r.add(`정렬된 수에서 합이 ${K}인 쌍을 찾아요. 가장 작은 수(l)와 가장 큰 수(r)부터 더해 봐요.`, 0, v("cmp"), { l: lo, r: hi });
  while (lo < hi) {
    const s = a[lo] + a[hi];
    if (s === K) {
      count++;
      r.add(`${a[lo]} + ${a[hi]} = ${K}! 쌍을 찾았어요. 두 쪽 다 안으로 한 칸씩.`, 2, v("path"), { l: lo, r: hi, 합: s, 개수: count });
      found.push(lo, hi);
      lo++;
      hi--;
    } else if (s < K) {
      r.add(`${a[lo]} + ${a[hi]} = ${s} < ${K}. 합을 키워야 해요. 가장 큰 수와 더해도 작으니 l은 더 볼 필요 없어요 → l 오른쪽으로.`, 3, v("bad"), { l: lo, r: hi, 합: s });
      lo++;
    } else {
      r.add(`${a[lo]} + ${a[hi]} = ${s} > ${K}. 합을 줄여야 해요. 가장 작은 수와 더해도 크니 r은 버려요 → r 왼쪽으로.`, 4, v("bad"), { l: lo, r: hi, 합: s });
      hi--;
    }
  }
  r.add(`두 포인터가 만났어요. 쌍 ${count}개. 매번 한 칸씩만 움직여서 전체 O(N). 이중 for문(O(N²))과 비교해 보세요.`, 5, [{ kind: "array", items: a, tones: tones([found, "done"]) }], { 개수: count });
  return {
    id: "twopointer",
    title: "투 포인터로 합 찾기",
    intro: [
      "정렬된 수에서 합이 K인 두 수를 찾을 때, 모든 쌍을 다 더해 보면 N²번이에요.",
      "양 끝에서 시작해 합이 작으면 왼쪽을, 크면 오른쪽을 한 칸씩 움직여요. 정렬돼 있어서 버린 칸에는 답이 없다는 게 보장돼요.",
    ],
    code: ["l, r = 0, N-1", "while l < r:", "    합 == K: 개수 += 1; l += 1; r -= 1", "    합 < K: l += 1", "    합 > K: r -= 1", "print(개수)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 5-3
export function monotonicStack(): Animation {
  const a = [3, 5, 2, 7, 4, 6];
  const ans = Array<number | string>(a.length).fill("?");
  const st: number[] = [];
  const r = new Rec();
  const v = (i: number, t: Record<number, Tone> = {}): View[] => [
    { kind: "array" as const, label: "수열", items: a, tones: { ...t, ...(i >= 0 && i < a.length ? { [i]: "cur" as Tone } : {}) }, pointers: i >= 0 && i < a.length ? [{ at: i, label: "i" }] : [] },
    { kind: "array" as const, label: "스택 (아직 답을 못 찾은 위치)", items: st.length ? st.map((j) => `${a[j]} (${j})`) : ["(비어 있음)"], ids: st.length ? st.slice() : ["e"], index: false, tones: st.length ? {} : { 0: "dim" as Tone } },
    { kind: "array" as const, label: "오큰수 (오른쪽에서 처음 나오는 더 큰 수)", items: ans.slice() },
  ];
  r.add("각 수의 '오른쪽에서 처음 만나는 더 큰 수'를 찾아요. 아직 답을 못 찾은 수들을 스택에 기다리게 해요.", 0, v(-1));
  a.forEach((x, i) => {
    while (st.length && a[st[st.length - 1]] < x) {
      const j = st.pop()!;
      ans[j] = x;
      r.add(`${x}는 스택 맨 위 ${a[j]}보다 커요. ${a[j]}의 오큰수는 ${x}! 꺼내요.`, 2, v(i, { [j]: "done" }), { i });
    }
    st.push(i);
    r.add(`${x}도 아직 더 큰 수를 못 만났으니 스택에 넣고 기다려요. 스택은 항상 위로 갈수록 작은 수(내림차순)예요.`, 4, v(i), { i });
  });
  for (const j of st) ans[j] = -1;
  r.add("끝까지 남은 수는 오른쪽에 더 큰 수가 없어요 → −1. 모든 수가 스택에 한 번 들어가고 한 번 나오니 O(N).", 5, v(-1, tones([[...a.keys()], "done"])));
  return {
    id: "monostack",
    title: "단조 스택: 오른쪽 첫 번째 큰 수",
    intro: [
      "줄 선 사람들이 각자 '내 오른쪽에서 처음 보이는 나보다 키 큰 사람'을 찾는다고 해 봐요. 모두가 오른쪽을 끝까지 훑으면 N²번이에요.",
      "대신 아직 답을 못 찾은 사람들을 스택에 세워 두고, 새로 키 큰 사람이 오면 스택에서 작은 사람들을 한꺼번에 해결해요. 각자 한 번씩만 들어가고 나와서 O(N)이에요.",
    ],
    code: ["stack = []", "for i, x in enumerate(a):", "    while stack and a[stack[-1]] < x:", "        ans[stack.pop()] = x", "    stack.append(i)", "남은 위치는 -1"],
    frames: r.frames,
  };
}
