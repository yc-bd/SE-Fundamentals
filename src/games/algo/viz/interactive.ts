/**
 * Animations built from the learner's own input (알고리즘-수련):
 * two pointers, sliding window and grid search. Pure: input in, frames out.
 */
import { type Animation, type Tone, Rec, key } from "./types";

export const PAIR_MAX = 10;
export const WINDOW_MAX = 14;

/** "1 3, 4" → [1, 3, 4] sorted, or a message about what is wrong. */
export function parseNumbers(text: string): number[] | string {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  const a = parts.map(Number);
  if (a.some((x) => !Number.isInteger(x) || Math.abs(x) > 999)) return "-999 ~ 999 사이의 정수만 넣어 주세요.";
  if (a.length < 2 || a.length > PAIR_MAX) return `수를 2~${PAIR_MAX}개 넣어 주세요.`;
  return a.sort((x, y) => x - y);
}

/** Two numbers of a sorted list that add up to the target, from both ends. */
export function pairSum(a: readonly number[], target: number): Animation {
  const rec = new Rec();
  let l = 0;
  let r = a.length - 1;
  const view = (tone: Tone = "cmp") => {
    const t: Record<number, Tone> = {};
    a.forEach((_, i) => (t[i] = i < l || i > r ? "dim" : i === l || i === r ? tone : "base"));
    return [{ kind: "array" as const, items: [...a], tones: t, pointers: [{ at: l, label: "l" }, { at: r, label: "r" }] }];
  };
  rec.add(`정렬된 수의 양 끝에서 시작해요. 목표는 ${target}.`, 0, view(), { l, r });
  let found = false;
  while (l < r) {
    const s = a[l] + a[r];
    const vars = { l, r, 합: s };
    if (s === target) {
      rec.add(`${a[l]} + ${a[r]} = ${target}. 찾았어요!`, 3, view("path"), vars);
      found = true;
      break;
    }
    if (s < target) {
      rec.add(`${a[l]} + ${a[r]} = ${s}, 모자라요. ${a[l]}은 가장 큰 수와 더해도 모자라니 버리고 l을 오른쪽으로.`, 4, view(), vars);
      l++;
    } else {
      rec.add(`${a[l]} + ${a[r]} = ${s}, 넘쳐요. ${a[r]}은 가장 작은 수와 더해도 넘치니 버리고 r을 왼쪽으로.`, 5, view(), vars);
      r--;
    }
  }
  if (!found) rec.add(`l과 r이 만났어요. 합이 ${target}인 두 수는 없어요.`, 1, view("bad"), { l, r });
  return {
    id: "pair",
    title: "양 끝에서 모으기",
    intro: ["한 번 움직일 때마다 수 하나를 버려요. 그래서 많아야 N번이면 끝나요."],
    code: ["l, r = 0, len(a) - 1", "while l < r:", "    s = a[l] + a[r]", "    if s == T: 찾음", "    if s < T: l += 1", "    else: r -= 1"],
    frames: rec.frames,
  };
}

/** Longest stretch without a repeated letter. */
export function uniqueWindow(text: string): Animation {
  const s = [...text];
  const rec = new Rec();
  let l = 0;
  let best = 0;
  let bestAt = [0, 0];
  const view = (r: number, tone: Tone, clash = -1) => {
    const t: Record<number, Tone> = {};
    for (let i = 0; i < s.length; i++) t[i] = i < l ? "dim" : i <= r ? tone : "base";
    if (clash >= 0) t[clash] = t[r] = "bad";
    return [{ kind: "array" as const, items: s, tones: t, pointers: [{ at: l, label: "l" }, { at: r, label: "r" }] }];
  };
  s.forEach((c, r) => {
    let clash = s.indexOf(c, l);
    while (clash < r) {
      rec.add(`'${c}'가 이미 창 안에 있어요. 빠질 때까지 왼쪽을 줄여요: '${s[l]}' 빼기.`, 2, view(r, "cmp", clash), { l, r, best });
      l++;
      clash = s.indexOf(c, l);
    }
    if (r - l + 1 > best) {
      best = r - l + 1;
      bestAt = [l, r];
      rec.add(`'${c}'를 넣었어요. 길이 ${best}, 지금까지 가장 길어요.`, 5, view(r, "path"), { l, r, best });
    } else rec.add(`'${c}'를 넣었어요. 길이 ${r - l + 1}, 최고 기록은 그대로 ${best}.`, 4, view(r, "cmp"), { l, r, best });
  });
  const t: Record<number, Tone> = {};
  for (let i = bestAt[0]; i <= bestAt[1]; i++) t[i] = "done";
  rec.add(`답은 ${best}. l과 r은 앞으로만 갔으니 O(N)이에요.`, 5, [{ kind: "array", items: s, tones: t }], { best });
  return {
    id: "unique-window",
    title: "늘렸다 줄이는 창",
    intro: ["오른쪽 끝 r을 한 칸씩 늘려요. 같은 글자가 겹치면 겹치지 않을 때까지 왼쪽 끝 l을 줄여요."],
    code: ["for r in range(len(s)):", "    while s[r] in window:", "        window.remove(s[l]); l += 1", "", "    window.add(s[r])", "    best = max(best, r - l + 1)"],
    frames: rec.frames,
  };
}

export const GRID_ROWS = 5;
export const GRID_COLS = 6;
const DIRS = [[-1, 0, "↑"], [0, 1, "→"], [1, 0, "↓"], [0, -1, "←"]] as const;

/**
 * Search from the top-left to the bottom-right cell. BFS writes the distance,
 * DFS the visiting order. `walls` holds "r,c" keys.
 */
export function gridSearch(walls: ReadonlySet<string>, mode: "bfs" | "dfs"): Animation {
  const rec = new Rec();
  const goal = key(GRID_ROWS - 1, GRID_COLS - 1);
  const bfs = mode === "bfs";
  const num: Record<string, number> = { "0,0": bfs ? 0 : 1 };
  const from: Record<string, string> = {};
  const done = new Set<string>();
  const box: string[] = ["0,0"];
  const at = (k: string) => `(${k.replace(",", ", ")})`;
  const view = (cur?: string, route: string[] = []) => {
    const tones: Record<string, Tone> = {};
    const cells = Array.from({ length: GRID_ROWS }, (_, r) =>
      Array.from({ length: GRID_COLS }, (_, c) => {
        const k = key(r, c);
        tones[k] = walls.has(k) ? "dim" : route.includes(k) ? "path" : k === cur ? "cur" : box.includes(k) ? "cmp" : done.has(k) ? "done" : "base";
        return walls.has(k) ? "■" : (num[k] ?? (k === goal ? "G" : ""));
      }),
    );
    return [
      { kind: "grid" as const, label: bfs ? "숫자 = 출발점에서의 거리" : "숫자 = 방문한 순서", cells, tones },
      { kind: "array" as const, label: bfs ? "큐: 왼쪽에서 꺼내고 오른쪽에 넣어요" : "스택: 오른쪽에서 넣고 꺼내요", items: box.length ? box.map((k) => k.replace(",", " ")) : ["비었음"], index: false, tones: box.length ? { [bfs ? 0 : box.length - 1]: "cur" as Tone } : { 0: "dim" as Tone } },
    ];
  };
  rec.add(`왼쪽 위에서 오른쪽 아래(G)까지 가요. 출발점을 ${bfs ? "큐" : "스택"}에 넣어요.`, 0, view(), { 방문: 0 });
  let reached = false;
  while (box.length) {
    const cur = bfs ? box.shift()! : box.pop()!;
    if (done.has(cur)) continue;
    done.add(cur);
    if (!bfs) num[cur] = done.size;
    if (cur === goal) {
      reached = true;
      const route = [goal];
      while (from[route[0]]) route.unshift(from[route[0]]);
      rec.add(
        bfs ? `도착! 거리는 ${num[goal]}. 가까운 칸부터 봤으니 처음 도착한 길이 가장 짧아요.` : `도착! 찾은 길은 ${route.length - 1}칸이에요. DFS가 먼저 찾은 길은 가장 짧은 길이 아닐 수 있어요.`,
        3,
        view(undefined, route),
        { 방문: done.size },
      );
      break;
    }
    const [r, c] = cur.split(",").map(Number);
    const put: string[] = [];
    // DFS pushes in reverse, so that ↑ → ↓ ← are also visited in that order.
    for (const [dr, dc, arrow] of bfs ? DIRS : [...DIRS].reverse()) {
      const k = key(r + dr, c + dc);
      if (r + dr < 0 || r + dr >= GRID_ROWS || c + dc < 0 || c + dc >= GRID_COLS || walls.has(k) || done.has(k) || (bfs && k in num)) continue;
      if (bfs) num[k] = num[cur] + 1;
      from[k] = cur;
      box.push(k);
      put.push(arrow);
    }
    rec.add(`${at(cur)}를 꺼냈어요. ${put.length ? `갈 수 있는 ${put.join(" ")} 칸을 넣어요.` : bfs ? "새로 갈 칸이 없어요." : "막다른 길이라 되돌아가요."}`, put.length ? 5 : 2, view(cur), { 방문: done.size });
  }
  if (!reached) rec.add(`${bfs ? "큐" : "스택"}가 비었어요. 갈 수 있는 칸을 다 봤지만 G에 닿지 못했어요.`, 1, view(), { 방문: done.size });
  return {
    id: `grid-${mode}`,
    title: bfs ? "BFS: 가까운 칸부터" : "DFS: 한 길로 끝까지",
    intro: [bfs ? "큐에 먼저 들어간 칸을 먼저 꺼내요. 그래서 거리 1, 2, 3 순서로 물결처럼 퍼져요." : "스택에 마지막에 들어간 칸을 먼저 꺼내요. 막힐 때까지 가고, 막히면 갈림길로 돌아와요."],
    code: bfs
      ? ["q = deque([시작]); dist[시작] = 0", "while q:", "    x = q.popleft()", "    if x == 도착: 끝", "    for 이웃 in 상하좌우:", "        처음 보는 칸이면 dist 적고 q.append"]
      : ["st = [시작]", "while st:", "    x = st.pop(); 방문했으면 넘기기", "    if x == 도착: 끝", "    for 이웃 in 상하좌우:", "        방문 안 한 칸이면 st.append"],
    frames: rec.frames,
  };
}
