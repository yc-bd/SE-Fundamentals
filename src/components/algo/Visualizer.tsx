"use client";

import { useEffect, useState } from "react";
import type { Animation, Tone } from "@/games/algo/viz";
import type { ArrayView, BarsView, GraphView, GridView, TableView, View } from "@/games/algo/viz/types";

/**
 * Plays an algorithm animation: pictures, a plain-language caption,
 * the matching pseudocode line and the variables, frame by frame.
 * Motion is CSS transitions between snapshots (boxes keep stable keys).
 */

const BOX: Record<Tone, string> = {
  base: "bg-stone-800 border-stone-600 text-stone-100",
  cur: "bg-amber-500 border-amber-300 text-stone-950",
  cmp: "bg-sky-800/70 border-sky-400 text-sky-50",
  done: "bg-emerald-900/70 border-emerald-600 text-emerald-100",
  path: "bg-emerald-500 border-emerald-300 text-stone-950",
  bad: "bg-rose-900/70 border-rose-500 text-rose-100",
  dim: "bg-stone-900 border-stone-800 text-stone-600",
};

const FILL: Record<Tone, string> = {
  base: "fill-stone-800 stroke-stone-500",
  cur: "fill-amber-500 stroke-amber-200",
  cmp: "fill-sky-800 stroke-sky-400",
  done: "fill-emerald-900 stroke-emerald-500",
  path: "fill-emerald-500 stroke-emerald-200",
  bad: "fill-rose-900 stroke-rose-500",
  dim: "fill-stone-900 stroke-stone-700",
};

const LINE: Record<Tone, string> = {
  base: "stroke-stone-500",
  cur: "stroke-amber-400",
  cmp: "stroke-sky-400",
  done: "stroke-emerald-600",
  path: "stroke-emerald-400",
  bad: "stroke-rose-500",
  dim: "stroke-stone-800",
};

const SPEEDS = [
  { label: "0.5×", ms: 3600 },
  { label: "1×", ms: 2200 },
  { label: "2×", ms: 1100 },
];

export function Visualizer({ anim }: { anim: Animation }) {
  const [i, setI] = useState(0);
  const [playRequested, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = anim.frames.length - 1;
  const frame = anim.frames[Math.min(i, last)];
  const playing = playRequested && i < last;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setI((x) => Math.min(x + 1, last)), SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [playing, i, last, speed]);

  const go = (n: number) => {
    setPlaying(false);
    setI(Math.max(0, Math.min(last, n)));
  };

  return (
    <section className="space-y-3 rounded-xl border border-stone-700 bg-stone-900/70 p-4" aria-label={`${anim.title} 애니메이션`}>
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-amber-400">🎬 {anim.title}</h3>
        <span className="text-xs text-stone-500 tabular-nums">
          {i + 1} / {last + 1}
        </span>
      </header>

      {i === 0 ? (
        <div className="space-y-1.5 text-sm leading-6 text-stone-300">
          {anim.intro.map((p, k) => (
            <p key={k}>{p}</p>
          ))}
        </div>
      ) : null}

      <div className="space-y-3 overflow-x-auto overflow-y-hidden rounded-lg bg-stone-950/60 p-3 pt-4">
        {frame.views.map((v, k) => (
          <ViewBox key={k} view={v} />
        ))}
      </div>

      <p className="min-h-[3.5rem] rounded-lg border-l-4 border-amber-500 bg-stone-800/60 px-3 py-2 text-[15px] leading-7 text-stone-100" aria-live="polite">
        {frame.caption}
      </p>

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <ol className="overflow-x-auto rounded-lg bg-stone-950/60 p-2 font-mono text-[13px] leading-6">
          {anim.code.map((ln, k) => (
            <li
              key={k}
              className={`whitespace-pre rounded px-2 transition-colors duration-300 ${frame.line === k ? "bg-amber-500/20 text-amber-200" : "text-stone-400"}`}
            >
              {ln || " "}
            </li>
          ))}
        </ol>
        {frame.vars ? (
          <dl className="flex flex-wrap content-start gap-1.5 md:w-44">
            {Object.entries(frame.vars).map(([k, v]) => (
              <div key={k} className="rounded-md border border-stone-700 bg-stone-800 px-2 py-1 text-xs">
                <dt className="inline text-stone-400">{k} </dt>
                <dd className="inline font-mono text-amber-300 tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Btn label="처음으로" onClick={() => go(0)} disabled={i === 0}>
          ⏮
        </Btn>
        <Btn label="이전 단계" onClick={() => go(i - 1)} disabled={i === 0}>
          ◀
        </Btn>
        <button
          type="button"
          onClick={() => {
            if (i >= last) setI(0);
            setPlaying(!playing);
          }}
          className="rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-semibold text-stone-950 hover:bg-amber-400"
        >
          {playing ? "⏸ 멈춤" : i >= last ? "↺ 다시 보기" : "▶ 재생"}
        </button>
        <Btn label="다음 단계" onClick={() => go(i + 1)} disabled={i >= last}>
          ▶
        </Btn>
        <Btn label="마지막으로" onClick={() => go(last)} disabled={i >= last}>
          ⏭
        </Btn>
        <input
          type="range"
          min={0}
          max={last}
          value={i}
          onChange={(e) => go(Number(e.target.value))}
          aria-label="단계 이동"
          className="min-w-24 flex-1 accent-amber-500"
        />
        <div className="flex overflow-hidden rounded-lg border border-stone-700 text-xs" role="group" aria-label="재생 속도">
          {SPEEDS.map((s, k) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setSpeed(k)}
              className={`px-2 py-1 tabular-nums ${speed === k ? "bg-stone-700 text-amber-300" : "text-stone-400 hover:bg-stone-800"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Btn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg border border-stone-700 px-2.5 py-1 text-sm text-stone-300 hover:bg-stone-800 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function ViewBox({ view }: { view: View }) {
  return (
    <figure className="space-y-1">
      {view.label ? <figcaption className="text-xs text-stone-400">{view.label}</figcaption> : null}
      {view.kind === "array" ? <ArrayBox v={view} /> : null}
      {view.kind === "grid" ? <GridBox v={view} /> : null}
      {view.kind === "graph" ? <GraphBox v={view} /> : null}
      {view.kind === "table" ? <TableBox v={view} /> : null}
      {view.kind === "bars" ? <BarsBox v={view} /> : null}
    </figure>
  );
}

function ArrayBox({ v }: { v: ArrayView }) {
  const longest = Math.max(1, ...v.items.map((x) => String(x).length));
  const w = Math.max(38, Math.min(120, longest * 9 + 18));
  const gap = 6;
  const showIndex = v.index !== false;
  const base = v.base ?? 0;
  const pointerRows: Record<number, number> = {};
  const pointers = (v.pointers ?? []).map((p) => {
    const row = pointerRows[p.at] ?? 0;
    pointerRows[p.at] = row + 1;
    return { ...p, row };
  });
  const rows = Math.max(0, ...Object.values(pointerRows));
  const width = v.items.length * (w + gap);
  return (
    <div className="relative" style={{ width, height: (showIndex ? 16 : 0) + 40 + rows * 18 + (rows ? 4 : 0) }}>
      {v.items.map((x, k) => {
        const id = v.ids?.[k] ?? k;
        return (
          <div key={String(id)} className="absolute transition-[left] duration-500 ease-out" style={{ left: k * (w + gap), top: 0, width: w }}>
            {showIndex ? <div className="h-4 text-center text-[10px] text-stone-500 tabular-nums">{k + base}</div> : null}
            <div
              className={`flex h-10 items-center justify-center rounded-md border text-sm font-medium tabular-nums transition-colors duration-500 ${BOX[v.tones?.[k] ?? "base"]}`}
            >
              {x}
            </div>
          </div>
        );
      })}
      {pointers.map((p) => (
        <div
          key={p.label}
          className="absolute text-center text-[11px] font-semibold text-amber-300 transition-[left] duration-500 ease-out"
          style={{ left: p.at * (w + gap), top: (showIndex ? 16 : 0) + 42 + p.row * 18, width: w }}
        >
          ▲ {p.label}
        </div>
      ))}
    </div>
  );
}

function GridBox({ v }: { v: GridView }) {
  const cols = v.cells[0]?.length ?? 0;
  const size = cols > 6 ? 30 : 40;
  return (
    <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)` }}>
      {v.cells.flatMap((row, r) =>
        row.map((x, c) => {
          const k = `${r},${c}`;
          const mark = v.marks?.[k];
          return (
            <div
              key={k}
              className={`flex items-center justify-center rounded border text-xs font-medium tabular-nums transition-colors duration-500 ${BOX[v.tones?.[k] ?? "base"]}`}
              style={{ height: size }}
            >
              {mark ? <span className="text-base leading-none">{mark}</span> : x}
            </div>
          );
        }),
      )}
    </div>
  );
}

function GraphBox({ v }: { v: GraphView }) {
  const pos = new Map(v.nodes.map((n) => [n.id, n]));
  const R = 5;
  return (
    <svg viewBox="-2 -4 104 70" className="w-full max-w-xl" role="img" aria-label="그래프">
      <defs>
        <marker id="viz-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-stone-400" />
        </marker>
      </defs>
      {v.edges.map((e) => {
        const a = pos.get(e.a)!;
        const b = pos.get(e.b)!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const tone = v.edgeTones?.[`${e.a}-${e.b}`] ?? "base";
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        return (
          <g key={`${e.a}-${e.b}`}>
            <line
              x1={a.x + ux * R}
              y1={a.y + uy * R}
              x2={b.x - ux * (R + (e.directed ? 0.8 : 0))}
              y2={b.y - uy * (R + (e.directed ? 0.8 : 0))}
              strokeWidth={tone === "path" || tone === "cur" ? 1.4 : 0.7}
              className={`transition-[stroke] duration-500 ${LINE[tone]}`}
              markerEnd={e.directed ? "url(#viz-arrow)" : undefined}
            />
            {e.w !== undefined ? (
              <text x={mx - uy * 3} y={my + ux * 3 + 1.2} textAnchor="middle" className="fill-stone-300 text-[3.4px] tabular-nums">
                {e.w}
              </text>
            ) : null}
          </g>
        );
      })}
      {v.nodes.map((n) => {
        const tone = v.nodeTones?.[n.id] ?? "base";
        return (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={R} strokeWidth={0.6} className={`transition-[fill,stroke] duration-500 ${FILL[tone]}`} />
            <text x={n.x} y={n.y + 1.4} textAnchor="middle" className={`text-[4px] font-semibold ${tone === "cur" || tone === "path" ? "fill-stone-950" : "fill-stone-100"}`}>
              {n.label ?? n.id}
            </text>
            {n.sub !== undefined ? (
              <text x={n.x + R * 0.75} y={n.y - R * 0.85} textAnchor="start" className="fill-amber-300 stroke-stone-950 text-[3.8px] font-semibold tabular-nums [paint-order:stroke] [stroke-width:0.8px]">
                {n.sub}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function TableBox({ v }: { v: TableView }) {
  return (
    <table className="border-separate border-spacing-1 text-xs tabular-nums">
      <thead>
        <tr>
          <th />
          {v.cols.map((c, k) => (
            <th key={k} className="px-1 font-medium text-stone-400">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {v.rows.map((row, r) => (
          <tr key={r}>
            <th className="whitespace-nowrap pr-1 text-right font-medium text-stone-400">{row.head}</th>
            {row.cells.map((x, c) => (
              <td
                key={c}
                className={`h-8 min-w-9 whitespace-nowrap rounded border px-1.5 text-center transition-colors duration-500 ${BOX[v.tones?.[`${r},${c}`] ?? "base"]}`}
              >
                {x}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BarsBox({ v }: { v: BarsView }) {
  const span = v.max - v.min || 1;
  const pct = (x: number) => `${((x - v.min) / span) * 100}%`;
  const ticks = span <= 16 ? Array.from({ length: span + 1 }, (_, k) => v.min + k) : Array.from({ length: 5 }, (_, k) => Math.round(v.min + (span * k) / 4));
  return (
    <div className="relative w-full min-w-[320px] max-w-xl">
      <div className="relative" style={{ height: v.bars.length * 26 }}>
        {v.bars.map((b, k) => (
          <div
            key={k}
            className={`absolute flex h-5 items-center overflow-hidden whitespace-nowrap rounded border px-1.5 text-[11px] transition-colors duration-500 ${BOX[v.tones?.[k] ?? "base"]}`}
            style={{ top: k * 26, left: pct(b.s), width: `calc(${pct(b.e)} - ${pct(b.s)})` }}
          >
            {b.label}
          </div>
        ))}
        {v.cursor ? (
          <div className="absolute inset-y-0 border-l-2 border-dashed border-amber-400 transition-[left] duration-500" style={{ left: pct(v.cursor.at) }}>
            <span className="absolute -top-0.5 left-1 whitespace-nowrap rounded bg-stone-950/80 px-1 text-[10px] font-semibold text-amber-300 tabular-nums">{v.cursor.label}</span>
          </div>
        ) : null}
      </div>
      <div className="relative mt-1 h-5 border-t border-stone-700 leading-4">
        {ticks.map((t) => (
          <span key={t} className="absolute -translate-x-1/2 text-[10px] text-stone-500 tabular-nums" style={{ left: pct(t) }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
