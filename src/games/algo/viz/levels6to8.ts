/**
 * Animations for levels 6–8: brute force / backtracking, divide and conquer,
 * greedy, sliding window, BFS / DFS on grids.
 */
import { type Animation, type Tone, Rec, key, tones } from "./types";

// ---------------------------------------------------------------- 6-1
export function subsetSum(): Animation {
  const a = [2, 3, 5];
  const S = 5;
  const r = new Rec();
  let found = 0;
  const path: boolean[] = [];
  const v = (i: number, sum: number, tone?: Tone) => {
    const t: Record<number, Tone> = {};
    path.forEach((take, j) => (t[j] = take ? "path" : "dim"));
    if (i < a.length && tone) t[i] = tone;
    return [
      { kind: "array" as const, label: "수 (초록 = 골랐음, 회색 = 안 골랐음)", items: a, tones: t, pointers: i < a.length ? [{ at: i, label: "결정 중" }] : [] },
      { kind: "array" as const, label: "지금까지 고른 것", items: path.some(Boolean) ? a.filter((_, j) => path[j]) : ["—"], index: false },
    ];
  };
  const go = (i: number, sum: number) => {
    if (i === a.length) {
      const hit = sum === S && path.some(Boolean);
      if (hit) found++;
      r.add(`세 개 모두 결정했어요. 합 ${sum}${hit ? ` = ${S}! 찾았어요.` : `. ${S}가 아니에요.`} 이제 되돌아가서 다른 선택을 해 봐요.`, 1, v(i, sum), { 합: sum, 찾은수: found });
      return;
    }
    path.push(true);
    r.add(`${a[i]}를 고르는 길로 먼저 가 봐요.`, 3, v(i, sum, "cur"), { 합: sum + a[i], 찾은수: found });
    go(i + 1, sum + a[i]);
    path.pop();
    path.push(false);
    r.add(`이번엔 ${a[i]}를 안 고르는 길로 가 봐요.`, 4, v(i, sum, "bad"), { 합: sum, 찾은수: found });
    go(i + 1, sum);
    path.pop();
  };
  r.add(`수마다 '고른다 / 안 고른다' 두 갈래가 있어요. 수가 3개면 2 × 2 × 2 = 8가지를 모두 따라가 봐요. 목표 합은 ${S}.`, 0, v(0, 0), { 합: 0, 찾은수: 0 });
  go(0, 0);
  r.add(`8가지를 모두 봤고 합이 ${S}인 경우는 ${found}개예요. 수가 N개면 2ᴺ가지라 N ≤ 20 정도까지만 쓸 수 있어요.`, 5, [{ kind: "array", items: a }], { 답: found });
  return {
    id: "subset",
    title: "부분집합 완전 탐색 (재귀)",
    intro: [
      "옷 3벌로 코디를 만든다면 각 옷을 '입는다/안 입는다'로 정해서 2³ = 8가지가 나와요.",
      "재귀는 이 갈림길을 하나씩 내려가며 끝까지 가 보고, 끝나면 되돌아와 다른 길로 가요. 빠짐없이 모든 경우를 보는 '완전 탐색'의 기본이에요.",
    ],
    code: ["def go(i, 합):", "    if i == N: 합 == S면 개수 += 1; return", "    # i번째 수를", "    go(i + 1, 합 + a[i])   # 고른다", "    go(i + 1, 합)          # 안 고른다", "print(개수)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 6-2
export function nQueen(): Animation {
  const n = 4;
  const col: number[] = [];
  const r = new Rec();
  let shown = 0;
  const board = (tryR?: number, tryC?: number, bad?: boolean) => {
    const cells = Array.from({ length: n }, () => Array<string>(n).fill(""));
    const t: Record<string, Tone> = {};
    col.forEach((c, row) => {
      cells[row][c] = "♛";
      t[key(row, c)] = "path";
    });
    if (tryR !== undefined && tryC !== undefined) {
      cells[tryR][tryC] = "♛";
      t[key(tryR, tryC)] = bad ? "bad" : "cur";
      if (bad)
        col.forEach((c, row) => {
          if (c === tryC || Math.abs(c - tryC) === Math.abs(row - tryR)) t[key(row, c)] = "bad";
        });
    }
    return [{ kind: "grid" as const, label: "4×4 체스판", cells, tones: t }];
  };
  const ok = (row: number, c: number) => col.every((cc, rr) => cc !== c && Math.abs(cc - c) !== Math.abs(rr - row));
  let solved = false;
  const go = (row: number) => {
    if (solved) return;
    if (row === n) {
      solved = true;
      r.add("4개를 모두 놓았어요! 서로 공격하지 않는 배치 하나를 찾았어요.", 1, board());
      return;
    }
    for (let c = 0; c < n && !solved; c++) {
      if (!ok(row, c)) {
        if (shown < 14) r.add(`${row}행 ${c}열에 놓으면 이미 놓은 퀸과 같은 열이나 대각선이라 안 돼요. 다음 칸.`, 3, board(row, c, true), { 행: row, 열: c });
        shown++;
        continue;
      }
      col.push(c);
      r.add(`${row}행 ${c}열은 안전해요. 놓고 다음 행으로 내려가요.`, 4, board(), { 행: row, 열: c });
      go(row + 1);
      if (solved) return;
      col.pop();
      r.add(`아래 행에서 더 놓을 곳이 없었어요. ${row}행 ${c}열의 퀸을 치우고(되돌리기) 옆 칸을 시도해요.`, 6, board(), { 행: row });
    }
  };
  r.add("한 행에 퀸을 하나씩 놓아요. 위 행부터 내려가며 안전한 칸에만 놓고, 막히면 되돌아가요(백트래킹).", 0, board());
  go(0);
  return {
    id: "nqueen",
    title: "백트래킹: N-Queen",
    intro: [
      "퀸은 가로·세로·대각선으로 공격해요. N×N 판에 퀸 N개를 서로 공격하지 않게 놓는 방법을 찾아요.",
      "미로에서 막다른 길을 만나면 갈림길로 돌아가 다른 길을 고르죠. 놓을 수 없는 칸은 처음부터 안 가 보니(가지치기) 모든 경우를 다 보는 것보다 훨씬 빨라요.",
    ],
    code: ["def go(row):", "    if row == N: 개수 += 1; return", "    for c in 0..N-1:", "        같은 열·대각선에 퀸이 있으면 건너뛰기", "        퀸 놓기 (col[row] = c)", "        go(row + 1)", "        퀸 치우기 (되돌리기)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 6-3
export function quadTree(): Animation {
  const g = [
    "11110000",
    "11110000",
    "00011100",
    "00011100",
    "11110000",
    "11110000",
    "11110011",
    "11110011",
  ].map((row) => [...row].map(Number));
  const r = new Rec();
  let out = "";
  const view = (r0: number, c0: number, size: number, tone: Tone) => {
    const t: Record<string, Tone> = {};
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) t[key(i, j)] = "dim";
    for (let i = r0; i < r0 + size; i++) for (let j = c0; j < c0 + size; j++) t[key(i, j)] = tone;
    return [
      { kind: "grid" as const, label: "흑백 이미지 (1 = 검정)", cells: g, tones: t },
      { kind: "array" as const, label: "압축 결과", items: out ? [...out] : ["—"], index: false },
    ];
  };
  let shown = 0;
  const go = (r0: number, c0: number, size: number) => {
    const first = g[r0][c0];
    let same = true;
    for (let i = r0; i < r0 + size && same; i++) for (let j = c0; j < c0 + size; j++) if (g[i][j] !== first) same = false;
    if (same) {
      out += String(first);
      if (shown++ < 12) r.add(`${size}×${size} 칸이 전부 ${first}이에요. 한 글자 '${first}'로 압축!`, 2, view(r0, c0, size, "done"), { 크기: size });
      return;
    }
    out += "(";
    if (shown++ < 12) r.add(`${size}×${size} 칸에 0과 1이 섞여 있어요. 네 조각(왼쪽위, 오른쪽위, 왼쪽아래, 오른쪽아래)으로 나눠요.`, 4, view(r0, c0, size, "cur"), { 크기: size });
    const h = size / 2;
    go(r0, c0, h);
    go(r0, c0 + h, h);
    go(r0 + h, c0, h);
    go(r0 + h, c0 + h, h);
    out += ")";
  };
  go(0, 0, 8);
  r.add(`완성: ${out}. 같은 문제를 크기만 줄여서 반복하는 게 분할 정복이에요. 한 단계마다 전체를 한 번 보고 단계는 log N개라 O(N² log N).`, 6, [
    { kind: "grid", label: "흑백 이미지", cells: g, tones: {} },
    { kind: "array", label: "압축 결과", items: [...out], index: false, tones: tones([[...out].map((_, i) => i), "done"]) },
  ]);
  return {
    id: "quadtree",
    title: "분할 정복: 쿼드트리 압축",
    intro: [
      "흑백 그림이 한 가지 색이면 숫자 하나로 쓰고, 섞여 있으면 네 조각으로 나눠 각 조각을 똑같은 방법으로 처리해요.",
      "'큰 문제 = 똑같이 생긴 작은 문제 4개'로 쪼개는 걸 분할 정복이라고 해요. 재귀 함수 하나로 깔끔하게 써져요.",
    ],
    code: ["def go(r, c, size):", "    if 영역이 한 색:", "        그 색 출력; return", "    '(' 출력", "    네 조각으로 go(…, size // 2)", "    ')' 출력", "print(결과)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 7-1
export function meetings(): Animation {
  const ms = [
    { s: 1, e: 4 },
    { s: 3, e: 5 },
    { s: 0, e: 6 },
    { s: 5, e: 7 },
    { s: 3, e: 9 },
    { s: 6, e: 10 },
    { s: 8, e: 11 },
    { s: 12, e: 14 },
  ];
  ms.sort((a, b) => a.e - b.e || a.s - b.s);
  const bars = ms.map((m, i) => ({ s: m.s, e: m.e, label: `회의 ${i + 1}` }));
  const r = new Rec();
  const t: Record<number, Tone> = {};
  r.add("회의들을 '끝나는 시간'이 이른 순으로 정렬해요. 일찍 끝나는 회의를 고르면 남은 시간이 가장 많이 남아요.", 0, [{ kind: "bars", min: 0, max: 15, bars, tones: {} }], { 고른수: 0 });
  let end = 0;
  let cnt = 0;
  ms.forEach((m, i) => {
    if (m.s >= end) {
      t[i] = "path";
      cnt++;
      end = m.e;
      r.add(`회의 ${i + 1} (${m.s}~${m.e}시)는 지난 회의가 끝난 뒤 시작해요. 골라요! 이제 ${end}시까지는 회의실이 차 있어요.`, 3, [{ kind: "bars", min: 0, max: 15, bars, tones: { ...t }, cursor: { at: end, label: `${end}시` } }], { 고른수: cnt, 끝: end });
    } else {
      t[i] = "bad";
      r.add(`회의 ${i + 1} (${m.s}~${m.e}시)는 ${end}시 전에 시작해서 겹쳐요. 건너뛰어요.`, 2, [{ kind: "bars", min: 0, max: 15, bars, tones: { ...t }, cursor: { at: end, label: `${end}시` } }], { 고른수: cnt, 끝: end });
    }
  });
  r.add(`최대 ${cnt}개. 정렬 O(N log N) + 한 번 훑기 O(N). '지금 가장 좋아 보이는 것'을 고르는 걸 그리디(욕심쟁이) 방법이라고 해요.`, 4, [{ kind: "bars", min: 0, max: 15, bars, tones: { ...t } }], { 답: cnt });
  return {
    id: "meetings",
    title: "그리디: 끝나는 시간 순으로 고르기",
    intro: [
      "회의실 하나에 회의를 최대한 많이 넣고 싶어요. 짧은 회의부터? 일찍 시작하는 것부터? 둘 다 반례가 있어요.",
      "정답은 '가장 일찍 끝나는 회의부터'. 일찍 끝날수록 뒤에 남는 시간이 길어서 손해 볼 일이 없어요.",
    ],
    code: ["회의를 (끝, 시작) 순으로 정렬", "end = 0", "for 회의 in 회의들:", "    if 시작 >= end: 개수 += 1; end = 끝", "print(개수)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 7-2
export function slidingWindow(): Animation {
  const a = [5, 1, 3, 5, 10, 7, 4, 9, 2, 8];
  const S = 15;
  const r = new Rec();
  let lo = 0;
  let sum = 0;
  let best = Infinity;
  let bestAt: [number, number] = [0, 0];
  const v = (hi: number, t: Tone = "cmp") => {
    const tt: Record<number, Tone> = {};
    for (let i = lo; i <= hi; i++) tt[i] = t;
    return [{ kind: "array" as const, items: a, tones: tt, pointers: [{ at: lo, label: "l" }, ...(hi >= 0 ? [{ at: hi, label: "r" }] : [])] }];
  };
  r.add(`합이 ${S} 이상인 가장 짧은 연속 구간을 찾아요. 구간 [l, r]을 늘였다 줄였다 하는 '창문'처럼 움직여요.`, 0, v(-1), { 합: 0 });
  let frames = 0;
  for (let hi = 0; hi < a.length; hi++) {
    sum += a[hi];
    if (frames++ < 18) r.add(`r을 한 칸 늘려 ${a[hi]}를 더해요. 합 ${sum}.`, 2, v(hi), { 합: sum, 최소길이: best === Infinity ? "-" : best });
    while (sum >= S) {
      if (hi - lo + 1 < best) {
        best = hi - lo + 1;
        bestAt = [lo, hi];
      }
      if (frames++ < 18) r.add(`합 ${sum} ≥ ${S}. 길이 ${hi - lo + 1}짜리 후보! 더 짧게 만들 수 있나 l을 줄여 봐요(${a[lo]} 빼기).`, 4, v(hi, "path"), { 합: sum, 최소길이: best });
      sum -= a[lo];
      lo++;
    }
  }
  const tt: Record<number, Tone> = {};
  for (let i = bestAt[0]; i <= bestAt[1]; i++) tt[i] = "done";
  r.add(`가장 짧은 길이는 ${best}. l과 r은 각각 앞으로만 가니 둘이 합쳐 최대 2N번 움직여요. O(N).`, 6, [{ kind: "array", items: a, tones: tt }], { 답: best });
  return {
    id: "window",
    title: "슬라이딩 윈도우 (투 포인터)",
    intro: [
      "모든 구간을 다 보면 N²개예요. 대신 오른쪽 끝을 늘려 합을 키우고, 조건을 만족하면 왼쪽 끝을 줄여 더 짧게 만들어 봐요.",
      "모든 수가 양수라서 구간을 늘리면 합이 커지고 줄이면 작아져요. 그래서 l과 r이 뒤로 갈 일이 없어요.",
    ],
    code: ["l = 0; 합 = 0", "for r in 0..N-1:", "    합 += a[r]", "    while 합 >= S:", "        답 = min(답, r - l + 1)", "        합 -= a[l]; l += 1", "print(답)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 7-3
export function classrooms(): Animation {
  const lec = [
    { s: 1, e: 3 },
    { s: 2, e: 4 },
    { s: 3, e: 5 },
    { s: 4, e: 6 },
    { s: 2, e: 7 },
    { s: 6, e: 8 },
  ];
  const bars = lec.map((l, i) => ({ s: l.s, e: l.e, label: `강의 ${i + 1}` }));
  const heap: number[] = [];
  const r = new Rec();
  const t: Record<number, Tone> = {};
  const v = (cursor?: number) => [
    { kind: "bars" as const, label: "강의 (시작 순 정렬)", min: 0, max: 9, bars, tones: { ...t }, cursor: cursor !== undefined ? { at: cursor, label: `${cursor}시` } : undefined },
    { kind: "array" as const, label: "최소 힙: 강의실마다 끝나는 시간 (맨 앞이 가장 빨리 비는 방)", items: heap.length ? [...heap].sort((x, y) => x - y) : ["(없음)"], index: false, tones: heap.length ? { 0: "cmp" as Tone } : { 0: "dim" as Tone } },
  ];
  r.add("강의를 시작 시간 순으로 정렬하고, 강의실마다 '언제 비는지'를 최소 힙에 넣어 관리해요.", 0, v(), { 강의실: 0 });
  lec.forEach((l, i) => {
    t[i] = "cur";
    const min = heap.length ? Math.min(...heap) : Infinity;
    if (min <= l.s) {
      heap.splice(heap.indexOf(min), 1);
      heap.push(l.e);
      r.add(`강의 ${i + 1} (${l.s}~${l.e}시): 가장 빨리 비는 방이 ${min}시에 비어요. 그 방을 이어서 써요(꺼내고 ${l.e} 넣기).`, 3, v(l.s), { 강의실: heap.length });
    } else {
      heap.push(l.e);
      r.add(`강의 ${i + 1} (${l.s}~${l.e}시): 지금 빈 방이 없어요${heap.length > 1 ? ` (가장 빠른 방도 ${min}시에야 빔)` : ""}. 새 강의실을 열어요.`, 4, v(l.s), { 강의실: heap.length });
    }
    t[i] = "done";
  });
  r.add(`필요한 강의실은 힙의 크기 = ${heap.length}개. 강의마다 힙 연산 O(log N), 전체 O(N log N).`, 5, v(), { 답: heap.length });
  return {
    id: "classrooms",
    title: "우선순위 큐 그리디: 강의실 배정",
    intro: [
      "모든 강의를 겹치지 않게 넣으려면 강의실이 최소 몇 개 필요할까요?",
      "시작 순으로 강의를 보면서 '가장 빨리 비는 강의실'만 확인하면 돼요. 그 방도 안 비었으면 다른 방은 더 늦게 비니까 새 방이 필요해요. 가장 빠른 것만 꺼내 보는 데는 힙이 딱이에요.",
    ],
    code: ["강의를 시작 순 정렬", "heap = []", "for 시작, 끝 in 강의:", "    heap[0] <= 시작이면 heappop (방 재사용)", "    heappush(heap, 끝)", "print(len(heap))"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 8-1
export function gridBfs(): Animation {
  const g = ["..#..", ".##.#", "....#", "#.#..", "...#."];
  const n = g.length;
  const m = g[0].length;
  const dist = Array.from({ length: n }, () => Array<number | string>(m).fill(""));
  const r = new Rec();
  const q: [number, number][] = [[0, 0]];
  dist[0][0] = 1;
  const view = (cur?: [number, number], fresh: [number, number][] = []) => {
    const t: Record<string, Tone> = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (g[i][j] === "#") t[key(i, j)] = "bad";
      else if (dist[i][j] !== "") t[key(i, j)] = "done";
    for (const [a, b] of q) t[key(a, b)] = "cmp";
    for (const [a, b] of fresh) t[key(a, b)] = "path";
    if (cur) t[key(cur[0], cur[1])] = "cur";
    return [
      { kind: "grid" as const, label: "미로 (숫자 = 시작에서 몇 칸째)", cells: g.map((row, i) => [...row].map((ch, j) => (ch === "#" ? "■" : dist[i][j]))), tones: t },
      { kind: "array" as const, label: "큐 (앞에서 꺼내고 뒤에 넣기)", items: q.length ? q.map(([a, b]) => `${a},${b}`) : ["(비어 있음)"], ids: q.length ? q.map(([a, b]) => key(a, b)) : ["e"], index: false },
    ];
  };
  r.add("시작 칸 (0,0)에 1을 적고 큐에 넣어요. BFS는 물결처럼 가까운 칸부터 퍼져 나가요.", 0, view());
  let shown = 0;
  while (q.length) {
    const [a, b] = q.shift()!;
    const fresh: [number, number][] = [];
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const na = a + da;
      const nb = b + db;
      if (na < 0 || na >= n || nb < 0 || nb >= m || g[na][nb] === "#" || dist[na][nb] !== "") continue;
      dist[na][nb] = (dist[a][b] as number) + 1;
      q.push([na, nb]);
      fresh.push([na, nb]);
    }
    if (shown++ < 14)
      r.add(fresh.length ? `큐에서 (${a},${b}) 꺼내기. 상하좌우 중 처음 가는 칸 ${fresh.length}개에 ${(dist[a][b] as number) + 1}을 적고 큐 뒤에 넣어요.` : `큐에서 (${a},${b}) 꺼내기. 새로 갈 칸이 없어요.`, 3, view([a, b], fresh));
  }
  r.add(`도착 칸 (4,4)까지 ${dist[4][4]}칸. 먼저 도착한 길이 항상 가장 짧은 길이라 한 번 적은 칸은 다시 안 봐요. 칸마다 한 번씩, O(N×M).`, 5, view(), { 답: dist[4][4] });
  return {
    id: "bfs",
    title: "BFS: 물결처럼 퍼지는 최단 거리",
    intro: [
      "호수에 돌을 던지면 물결이 동그랗게 퍼지죠. 1걸음 칸을 모두 본 다음 2걸음 칸, 그다음 3걸음 칸… 순서로 퍼지면 처음 닿은 순간이 곧 최단 거리예요.",
      "'먼저 들어온 칸을 먼저 처리'하는 큐가 이 순서를 지켜 줘요.",
    ],
    code: ["dist[시작] = 1; 큐에 시작", "while 큐:", "    칸 = 큐.popleft()", "    상하좌우 중 벽 아니고 처음 가는 칸: dist = dist[칸] + 1, 큐에 넣기", "", "print(dist[도착])"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 8-2
export function floodFill(): Animation {
  const g = ["11000", "11011", "00010", "10000", "11011"].map((row) => [...row].map(Number));
  const n = 5;
  const id = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const r = new Rec();
  const colorOf = (k: number): Tone => (["path", "cmp", "done", "cur", "bad"] as Tone[])[(k - 1) % 5];
  const view = () => {
    const t: Record<string, Tone> = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) t[key(i, j)] = g[i][j] ? (id[i][j] ? colorOf(id[i][j]) : "base") : "dim";
    return [{ kind: "grid" as const, label: "지도 (1 = 땅)", cells: g.map((row, i) => row.map((v, j) => (v ? (id[i][j] ? `섬${id[i][j]}` : "1") : ""))), tones: t }];
  };
  r.add("격자를 왼쪽 위부터 훑다가 아직 색칠 안 된 땅을 만나면 새 섬을 찾은 거예요.", 0, view());
  let k = 0;
  const sizes: number[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (!g[i][j] || id[i][j]) continue;
      k++;
      const stack = [[i, j]];
      id[i][j] = k;
      let size = 0;
      while (stack.length) {
        const [a, b] = stack.pop()!;
        size++;
        for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const na = a + da;
          const nb = b + db;
          if (na >= 0 && na < n && nb >= 0 && nb < n && g[na][nb] && !id[na][nb]) {
            id[na][nb] = k;
            stack.push([na, nb]);
          }
        }
      }
      sizes.push(size);
      r.add(`(${i},${j}) 칸에서 새 섬 ${k}번을 찾았어요. 붙어 있는 땅을 DFS로 모두 같은 색으로 칠해요 → 넓이 ${size}.`, 3, view(), { 섬수: k, 가장큰섬: Math.max(...sizes) });
    }
  r.add(`섬 ${k}개, 가장 큰 섬 넓이 ${Math.max(...sizes)}. 칠한 칸은 다시 안 보니까 칸마다 한 번, O(N×M).`, 5, view(), { 섬수: k, 가장큰섬: Math.max(...sizes) });
  return {
    id: "flood",
    title: "DFS로 영역 칠하기 (섬의 개수)",
    intro: [
      "그림판의 '페인트 통'처럼, 한 칸을 칠하면 이어진 같은 색 칸이 모두 칠해져요.",
      "격자를 훑다가 아직 칠하지 않은 땅을 만나면 섬 하나 발견! 그 자리에서 페인트 통을 부어 이어진 땅을 모두 칠하면, 같은 섬을 두 번 세지 않아요.",
    ],
    code: ["for 모든 칸:", "    땅이고 아직 안 칠했으면:", "        섬 수 += 1", "        스택 DFS로 이어진 땅 칠하기 (넓이 세기)", "", "print(섬 수, 가장 큰 넓이)"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 8-3
export function multiSourceBfs(): Animation {
  const g = [
    [1, 0, 0, 0, -1],
    [0, 0, -1, 0, 0],
    [0, 0, 0, 0, 0],
    [-1, 0, 0, 0, 1],
  ];
  const n = g.length;
  const m = g[0].length;
  const day = g.map((row) => row.map((v): number => (v === 1 ? 0 : -1)));
  let q: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (g[i][j] === 1) q.push([i, j]);
  const r = new Rec();
  const view = (fresh: [number, number][] = []) => {
    const t: Record<string, Tone> = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) t[key(i, j)] = g[i][j] === -1 ? "dim" : day[i][j] >= 0 ? "done" : "base";
    for (const [a, b] of fresh) t[key(a, b)] = "cur";
    return [{ kind: "grid" as const, label: "창고 (숫자 = 익은 날)", cells: g.map((row, i) => row.map((v, j) => (v === -1 ? "✕" : day[i][j] >= 0 ? day[i][j] : "🟢"))), tones: t }];
  };
  r.add(`익은 토마토가 ${q.length}곳에 있어요. 하루마다 옆 칸으로 퍼져요. 핵심: 익은 토마토 '전부'를 처음부터 큐에 넣고 동시에 BFS를 시작해요.`, 0, view(q), { 날: 0 });
  let d = 0;
  while (q.length) {
    const next: [number, number][] = [];
    for (const [a, b] of q)
      for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const na = a + da;
        const nb = b + db;
        if (na >= 0 && na < n && nb >= 0 && nb < m && g[na][nb] === 0 && day[na][nb] < 0) {
          day[na][nb] = d + 1;
          next.push([na, nb]);
        }
      }
    if (!next.length) break;
    d++;
    r.add(`${d}일째: 어제 익은 토마토 옆의 ${next.length}개가 익었어요.`, 3, view(next), { 날: d });
    q = next;
  }
  const left = day.some((row, i) => row.some((v, j) => v < 0 && g[i][j] === 0));
  r.add(left ? "더 퍼질 수 없는데 안 익은 토마토가 남았어요 → −1." : `모두 익는 데 ${d}일. 시작점이 여러 개여도 큐에 한꺼번에 넣으면 BFS 한 번으로 끝나요. O(N×M).`, 4, view(), { 답: left ? -1 : d });
  return {
    id: "multibfs",
    title: "여러 곳에서 동시에 BFS (토마토)",
    intro: [
      "익은 토마토 옆의 토마토는 하루 뒤에 익어요. 여러 곳에서 동시에 퍼질 때, 각 시작점마다 BFS를 따로 돌리면 너무 느려요.",
      "시작점을 전부 큐에 넣고 '0일째'로 출발하면, 물결 여러 개가 동시에 퍼지는 걸 BFS 한 번으로 흉내 낼 수 있어요.",
    ],
    code: ["익은 칸 전부 큐에 (날 = 0)", "while 큐:", "    칸 = 큐.popleft()", "    옆의 안 익은 칸: 날 = 날[칸] + 1, 큐에", "남은 칸이 있으면 -1, 아니면 가장 큰 날"],
    frames: r.frames,
  };
}

// ---------------------------------------------------------------- 8-4
export function wallBreakBfs(): Animation {
  const g = ["0100", "0110", "0000", "0111", "0010"].map((row) => [...row].map(Number));
  const n = g.length;
  const m = g[0].length;
  const dist = [0, 1].map(() => g.map((row) => row.map(() => 0)));
  const r = new Rec();
  const q: [number, number, number][] = [[0, 0, 0]];
  dist[0][0][0] = 1;
  const layer = (b: number, cur?: [number, number, number]) => {
    const t: Record<string, Tone> = {};
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) t[key(i, j)] = dist[b][i][j] ? "done" : g[i][j] ? "bad" : "base";
    if (cur && cur[2] === b) t[key(cur[0], cur[1])] = "cur";
    return {
      kind: "grid" as const,
      label: b === 0 ? "층 0: 벽을 아직 안 부숨" : "층 1: 벽을 이미 한 번 부숨",
      cells: g.map((row, i) => row.map((v, j) => (dist[b][i][j] ? dist[b][i][j] : v ? "■" : ""))),
      tones: t,
    };
  };
  r.add("같은 칸이라도 '벽을 부쉈는지'에 따라 앞으로 갈 수 있는 곳이 달라요. 그래서 상태를 (행, 열, 부쉈나)로 두고, 격자를 두 층으로 생각해요.", 0, [layer(0), layer(1)]);
  let shown = 0;
  while (q.length) {
    const [a, b, w] = q.shift()!;
    const notes: string[] = [];
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const na = a + da;
      const nb = b + db;
      if (na < 0 || na >= n || nb < 0 || nb >= m) continue;
      if (g[na][nb] === 0 && !dist[w][na][nb]) {
        dist[w][na][nb] = dist[w][a][b] + 1;
        q.push([na, nb, w]);
      } else if (g[na][nb] === 1 && w === 0 && !dist[1][na][nb]) {
        dist[1][na][nb] = dist[0][a][b] + 1;
        q.push([na, nb, 1]);
        notes.push(`(${na},${nb}) 벽`);
      }
    }
    if (shown++ < 12)
      r.add(notes.length ? `층 ${w}, (${a},${b}) 칸에서: 빈칸은 같은 층으로, ${notes.join(", ")}은 부수고 층 1로 올라가요. 층 1에서는 더 못 부숴요.` : `층 ${w}, (${a},${b}) 칸에서 같은 층의 빈칸으로 퍼져요.`, 3, [layer(0, [a, b, w]), layer(1, [a, b, w])]);
  }
  const cand = [dist[0][n - 1][m - 1], dist[1][n - 1][m - 1]].filter((x) => x > 0);
  const ans = cand.length ? Math.min(...cand) : -1;
  r.add(`도착 칸은 두 층 중 더 짧은 쪽: ${ans}. 칸 수가 2배가 됐을 뿐 BFS 그대로라 O(2×N×M).`, 5, [layer(0), layer(1)], { 답: ans });
  return {
    id: "wallbfs",
    title: "상태를 넓힌 BFS (벽 부수고 이동하기)",
    intro: [
      "벽을 한 번 부술 수 있다면, 같은 칸에 '아직 부술 수 있는 나'와 '이미 부순 나'가 따로 있어야 해요. 둘은 앞으로 갈 수 있는 곳이 다르니까요.",
      "방문 배열을 visited[부쉈나][행][열]로 한 겹 더 만들면, 나머지는 평범한 BFS예요. '상태 = 위치 + 추가 정보'는 골드 BFS 문제의 공통 패턴이에요.",
    ],
    code: ["dist[0][0][0] = 1; 큐에 (0, 0, 0)", "while 큐:", "    (r, c, 부숨) = 큐.popleft()", "    빈칸 → 같은 층 / 벽이고 부숨 == 0 → 층 1로", "", "print(두 층 도착 중 작은 값)"],
    frames: r.frames,
  };
}
