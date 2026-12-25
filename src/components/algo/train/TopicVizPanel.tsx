"use client";

import { useMemo, useState } from "react";
import type { Topic } from "@/games/algo/data/curriculum";
import { getViz } from "@/games/algo/viz";
import { GRID_COLS, GRID_ROWS, PAIR_MAX, WINDOW_MAX, gridSearch, pairSum, parseNumbers, uniqueWindow } from "@/games/algo/viz/interactive";
import { Visualizer } from "../Visualizer";

const INPUT = "w-full rounded-lg border border-stone-700 bg-stone-950 px-2.5 py-1.5 font-mono text-sm text-stone-100 tabular-nums outline-none focus:border-amber-500";

/** The picture of a topic: your own input where there is an interactive one, else an animation, a text picture, and VisuAlgo. */
export default function TopicVizPanel({ topic }: { topic: Topic }) {
  const viz = topic.viz;
  const anim = viz?.kind === "anim" ? getViz(viz.id) : undefined;
  return (
    <div className="space-y-4">
      {viz?.kind === "pair" ? <PairViz /> : null}
      {viz?.kind === "window" ? <WindowViz /> : null}
      {viz?.kind === "grid" ? <GridViz /> : null}
      {anim ? <Visualizer key={topic.id} anim={anim} /> : null}
      {topic.ascii ? <pre className="overflow-x-auto rounded-xl border border-stone-800 bg-stone-950 p-4 font-mono text-[13px] leading-6 text-stone-200">{topic.ascii}</pre> : null}
      {topic.visualgo ? (
        <a href={topic.visualgo.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-stone-700 px-4 py-3 text-sm text-stone-200 hover:border-amber-500 hover:text-amber-300">
          <span>
            VisuAlgo에서 더 보기 <span className="text-stone-500">· {topic.visualgo.label}</span>
          </span>
          <span aria-hidden>↗</span>
        </a>
      ) : null}
    </div>
  );
}

function PairViz() {
  const [text, setText] = useState("1 3 4 6 9 12");
  const [target, setTarget] = useState("13");
  const a = parseNumbers(text);
  const t = Number(target);
  const problem = typeof a === "string" ? a : target.trim() === "" || !Number.isInteger(t) || Math.abs(t) > 9999 ? "목표는 -9999 ~ 9999 사이의 정수로 넣어 주세요." : null;
  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
        <label className="space-y-1 text-xs text-stone-400">
          수 (최대 {PAIR_MAX}개, 자동으로 정렬해요)
          <input value={text} onChange={(e) => setText(e.target.value)} className={INPUT} />
        </label>
        <label className="space-y-1 text-xs text-stone-400">
          목표 합
          <input value={target} onChange={(e) => setTarget(e.target.value)} inputMode="numeric" className={INPUT} />
        </label>
      </div>
      {problem ? <p className="text-sm text-rose-300">{problem}</p> : <Visualizer key={`${text}|${target}`} anim={pairSum(a as number[], t)} />}
    </>
  );
}

function WindowViz() {
  const [text, setText] = useState("abcabcbb");
  const s = text.replace(/\s/g, "");
  return (
    <>
      <label className="block space-y-1 text-xs text-stone-400">
        문자열 (최대 {WINDOW_MAX}자)
        <input value={text} maxLength={WINDOW_MAX} onChange={(e) => setText(e.target.value)} className={INPUT} />
      </label>
      {s ? <Visualizer key={s} anim={uniqueWindow(s)} /> : <p className="text-sm text-rose-300">글자를 하나 이상 넣어 주세요.</p>}
    </>
  );
}

const START = "0,0";
const GOAL = `${GRID_ROWS - 1},${GRID_COLS - 1}`;

function GridViz() {
  const [mode, setMode] = useState<"bfs" | "dfs">("bfs");
  const [walls, setWalls] = useState<ReadonlySet<string>>(new Set(["0,3", "1,1", "2,1", "2,3", "2,4", "4,2"]));
  const anim = useMemo(() => gridSearch(walls, mode), [walls, mode]);
  const toggle = (k: string) => {
    const next = new Set(walls);
    if (!next.delete(k)) next.add(k);
    setWalls(next);
  };
  return (
    <>
      <div className="flex flex-wrap items-start gap-4">
        <div className="space-y-2">
          <div className="inline-flex overflow-hidden rounded-lg border border-stone-700 text-sm" role="group" aria-label="탐색 방법">
            {(["bfs", "dfs"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`px-3 py-1 font-semibold uppercase ${mode === m ? "bg-amber-500 text-stone-950" : "text-stone-400 hover:bg-stone-800"}`}>
                {m}
              </button>
            ))}
          </div>
          <p className="max-w-48 text-xs leading-5 text-stone-400">칸을 눌러 벽을 세우거나 없애 보세요. 같은 미로에서 BFS와 DFS를 비교할 수 있어요.</p>
        </div>
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 1.75rem)` }} role="group" aria-label="벽 편집">
          {Array.from({ length: GRID_ROWS * GRID_COLS }, (_, i) => {
            const r = Math.floor(i / GRID_COLS);
            const c = i % GRID_COLS;
            const k = `${r},${c}`;
            const wall = walls.has(k);
            const fixed = k === START || k === GOAL;
            return (
              <button
                key={k}
                type="button"
                disabled={fixed}
                aria-pressed={fixed ? undefined : wall}
                aria-label={k === START ? "출발" : k === GOAL ? "도착" : `${r}행 ${c}열 벽`}
                onClick={() => toggle(k)}
                className={`h-7 rounded border text-xs font-semibold ${fixed ? "border-amber-600 text-amber-300" : wall ? "border-stone-500 bg-stone-500" : "border-stone-700 bg-stone-900 hover:border-amber-500"}`}
              >
                {k === START ? "S" : k === GOAL ? "G" : ""}
              </button>
            );
          })}
        </div>
      </div>
      <Visualizer key={`${mode}|${[...walls].sort().join(" ")}`} anim={anim} />
    </>
  );
}
