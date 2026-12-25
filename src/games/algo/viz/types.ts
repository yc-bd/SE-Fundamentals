/**
 * Step-by-step algorithm animations (VisuAlgo-style), as plain data.
 *
 * An animation is a list of frames. Each frame is a snapshot: a one- or
 * two-sentence caption a high-school student can follow, the highlighted
 * pseudocode line, the pictures (views), and the variables at that moment.
 * The renderer (`src/components/algo/Visualizer.tsx`) only draws snapshots;
 * motion comes from CSS transitions between them (cells keep stable keys).
 */

/** Colour roles. The renderer maps them to the app's stone/amber palette. */
export type Tone =
  | "base" // untouched
  | "cur" // looking at this now
  | "cmp" // comparing / candidate
  | "done" // finished, final
  | "path" // part of the answer
  | "bad" // rejected / wall / conflict
  | "dim"; // out of range / ignored

/** A row of boxes, optionally with arrows (pointers) under it. */
export interface ArrayView {
  kind: "array";
  label?: string;
  items: (string | number)[];
  /** Stable ids so boxes slide when they are reordered. Defaults to index. */
  ids?: (string | number)[];
  tones?: Record<number, Tone>;
  pointers?: { at: number; label: string }[];
  /** Show the index above each box (default true). */
  index?: boolean;
  /** First index shown (e.g. 1 for 1-based arrays). */
  base?: number;
}

/** A 2D board. Tones are keyed "r,c". */
export interface GridView {
  kind: "grid";
  label?: string;
  cells: (string | number)[][];
  tones?: Record<string, Tone>;
  /** Small arrow or icon drawn in a cell, keyed "r,c". */
  marks?: Record<string, string>;
}

/** Nodes at fixed positions (0..100 × 0..60 box) and edges between them. */
export interface GraphView {
  kind: "graph";
  label?: string;
  nodes: { id: string; x: number; y: number; label?: string; sub?: string }[];
  edges: { a: string; b: string; w?: number; directed?: boolean }[];
  nodeTones?: Record<string, Tone>;
  /** Keyed "a-b" (same order as in `edges`). */
  edgeTones?: Record<string, Tone>;
}

/** A table with row headers, e.g. a DP table. Tones keyed "r,c". */
export interface TableView {
  kind: "table";
  label?: string;
  cols: string[];
  rows: { head: string; cells: (string | number)[] }[];
  tones?: Record<string, Tone>;
}

/** Intervals on a number line (meetings, lectures). */
export interface BarsView {
  kind: "bars";
  label?: string;
  min: number;
  max: number;
  bars: { s: number; e: number; label: string }[];
  tones?: Record<number, Tone>;
  /** A vertical line at this x (e.g. "current end time"). */
  cursor?: { at: number; label: string };
}

export type View = ArrayView | GridView | GraphView | TableView | BarsView;

export interface Frame {
  caption: string;
  /** 0-based line of `Animation.code` to highlight. */
  line?: number;
  views: View[];
  vars?: Record<string, string | number>;
}

export interface Animation {
  id: string;
  title: string;
  /** Plain-language idea, before pressing play (1–3 short paragraphs). */
  intro: string[];
  /** Korean pseudocode, one line per entry. */
  code: string[];
  frames: Frame[];
}

/** Collects frames while an algorithm runs on a small example. */
export class Rec {
  frames: Frame[] = [];
  add(caption: string, line: number | undefined, views: View[], vars?: Record<string, string | number>) {
    this.frames.push({ caption, line, views, vars: vars ? { ...vars } : undefined });
  }
}

/** Tones helper: {i: tone} for several indices at once. */
export function tones(...pairs: [number[] | number, Tone][]): Record<number, Tone> {
  const out: Record<number, Tone> = {};
  for (const [idx, t] of pairs) for (const i of Array.isArray(idx) ? idx : [idx]) out[i] = t;
  return out;
}

export const key = (r: number, c: number) => `${r},${c}`;
