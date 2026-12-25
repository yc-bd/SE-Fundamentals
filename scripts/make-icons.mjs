// Generates the PWA icons (public/icons/*.png) from code: a wood board with
// two stones on the app's dark stone background. Run: node scripts/make-icons.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

function draw(size, { maskable, round }) {
  const px = new Float64Array(size * size * 4);
  const blend = (x, y, [r, g, b], a) => {
    if (a <= 0) return;
    const i = (y * size + x) * 4;
    const ia = px[i + 3];
    const oa = a + ia * (1 - a);
    for (let k = 0; k < 3; k++) px[i + k] = ([r, g, b][k] * a + px[i + k] * ia * (1 - a)) / (oa || 1);
    px[i + 3] = oa;
  };
  const cover = (d) => Math.max(0, Math.min(1, 0.5 - d)); // signed distance → coverage
  const S = size;
  const bg = hex("#1c1917");
  const wood = hex("#c98a3d");
  const line = hex("#5b3a17");
  const pad = maskable ? 0.2 : 0.14; // maskable keeps content inside the safe zone
  const b0 = S * pad;
  const b1 = S * (1 - pad);
  const rad = round ? S * 0.2 : 0;
  const cell = (0.75 * (1 - 2 * pad)) / 4;
  const stones = [
    { cx: 0.5, cy: 0.5, c: hex("#0c0a09"), ring: hex("#57534e") },
    { cx: 0.5 + cell, cy: 0.5 - cell, c: hex("#f5f5f4"), ring: hex("#d6d3d1") },
  ];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const fx = x + 0.5;
      const fy = y + 0.5;
      // background (rounded square unless maskable / full-bleed)
      let dBg = -1;
      if (rad) {
        const qx = Math.max(Math.abs(fx - S / 2) - (S / 2 - rad), 0);
        const qy = Math.max(Math.abs(fy - S / 2) - (S / 2 - rad), 0);
        dBg = Math.hypot(qx, qy) - rad;
      }
      blend(x, y, bg, rad ? cover(dBg) : 1);
      // board
      const br = S * 0.04;
      const qx = Math.max(Math.abs(fx - S / 2) - ((b1 - b0) / 2 - br), 0);
      const qy = Math.max(Math.abs(fy - S / 2) - ((b1 - b0) / 2 - br), 0);
      blend(x, y, wood, cover(Math.hypot(qx, qy) - br));
      // grid 4×4 cells
      const inner0 = b0 + (b1 - b0) * 0.125;
      const inner1 = b1 - (b1 - b0) * 0.125;
      const lw = Math.max(1, S * 0.008);
      if (fx >= inner0 - lw && fx <= inner1 + lw && fy >= inner0 - lw && fy <= inner1 + lw)
        for (let k = 0; k <= 4; k++) {
          const p = inner0 + ((inner1 - inner0) * k) / 4;
          blend(x, y, line, cover(Math.abs(fx - p) - lw / 2) * 0.9);
          blend(x, y, line, cover(Math.abs(fy - p) - lw / 2) * 0.9);
        }
      // stones
      for (const s of stones) {
        const r = S * cell * 0.44;
        const d = Math.hypot(fx - S * s.cx, fy - S * s.cy) - r;
        blend(x, y, s.ring, cover(d));
        blend(x, y, s.c, cover(d + S * cell * 0.06));
      }
    }
  const raw = Buffer.alloc(S * (S * 4 + 1));
  for (let y = 0; y < S; y++) {
    raw[y * (S * 4 + 1)] = 0;
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      const o = y * (S * 4 + 1) + 1 + x * 4;
      for (let k = 0; k < 3; k++) raw[o + k] = Math.round(px[i + k]);
      raw[o + 3] = Math.round(px[i + 3] * 255);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(S, 0);
  ihdr.writeUInt32BE(S, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

mkdirSync("public/icons", { recursive: true });
writeFileSync("public/icons/icon-192.png", draw(192, { round: true }));
writeFileSync("public/icons/icon-512.png", draw(512, { round: true }));
writeFileSync("public/icons/maskable-512.png", draw(512, { maskable: true }));
writeFileSync("public/icons/apple-touch-icon.png", draw(180, { maskable: true }));
console.log("icons written");
