/** Builders for the teaching steps: an everyday picture first, then small code with a note for every line. */
import type { InfoCard } from "../quiz";

/** A card without code. `hand` is worked out by hand with small values, one row per step. */
export const say = (title: string, body: string[], extra: Pick<InfoCard, "hand" | "viz"> = {}): InfoCard => ({ kind: "info", title, body, ...extra });

/** `code  ## note` per line → the code and one note per line. */
export function annotated(src: string): { code: string; notes: string[] } {
  const lines = src.replace(/^\n/, "").trimEnd().split("\n");
  return {
    code: lines.map((l) => l.replace(/\s+## .*$/, "")).join("\n"),
    notes: lines.map((l) => l.match(/\s## (.*)$/)?.[1] ?? ""),
  };
}

/** A card with code; `output` is its real stdout. */
export const show = (title: string, body: string[], src: string, output: string, extra: Pick<InfoCard, "hand" | "viz"> = {}): InfoCard => ({ kind: "info", title, body, ...annotated(src), output, ...extra });
