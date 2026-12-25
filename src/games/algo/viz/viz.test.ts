import { describe, expect, it } from "vitest";
import { PROBLEMS } from "../levels";
import { VIZ_IDS, getViz } from ".";

describe("algorithm animations", () => {
  it("every problem has practice links", async () => {
    const { PRACTICE } = await import("../practice");
    for (const p of PROBLEMS) expect(PRACTICE[p.id]?.length, p.id).toBeGreaterThan(0);
  });

  it("every problem has an animation", () => {
    for (const p of PROBLEMS) expect(VIZ_IDS, p.id).toContain(p.id);
  });

  for (const id of VIZ_IDS) {
    it(`${id} frames are consistent`, () => {
      const a = getViz(id)!;
      expect(a.frames.length, "frames").toBeGreaterThanOrEqual(3);
      expect(a.intro.length).toBeGreaterThan(0);
      for (const [fi, f] of a.frames.entries()) {
        const at = `${id} frame ${fi}`;
        expect(f.caption.trim().length, at).toBeGreaterThan(5);
        expect(f.caption, at).not.toMatch(/undefined|NaN|\[object/);
        if (f.line !== undefined) expect(f.line, at).toBeLessThan(a.code.length);
        expect(f.views.length, at).toBeGreaterThan(0);
        for (const v of f.views) {
          if (v.kind === "array") {
            for (const k of Object.keys(v.tones ?? {})) expect(Number(k), at).toBeLessThan(v.items.length);
            for (const p of v.pointers ?? []) expect(p.at, at).toBeLessThan(v.items.length);
            if (v.ids) expect(new Set(v.ids).size, `${at} ids unique`).toBe(v.items.length);
          } else if (v.kind === "grid" || v.kind === "table") {
            const rows = v.kind === "grid" ? v.cells.length : v.rows.length;
            const cols = v.kind === "grid" ? v.cells[0].length : v.rows[0].cells.length;
            for (const k of Object.keys(v.tones ?? {})) {
              const [r, c] = k.split(",").map(Number);
              expect(r >= 0 && r < rows && c >= 0 && c < cols, `${at} tone ${k}`).toBe(true);
            }
          } else if (v.kind === "graph") {
            const ids = new Set(v.nodes.map((n) => n.id));
            for (const e of v.edges) expect(ids.has(e.a) && ids.has(e.b), at).toBe(true);
            const edgeKeys = new Set(v.edges.map((e) => `${e.a}-${e.b}`));
            for (const k of Object.keys(v.edgeTones ?? {})) expect(edgeKeys.has(k), `${at} edge ${k}`).toBe(true);
          } else if (v.kind === "bars") {
            for (const k of Object.keys(v.tones ?? {})) expect(Number(k), at).toBeLessThan(v.bars.length);
          }
        }
      }
    });
  }
});
