/** Deterministic PRNG (mulberry32) so hidden tests are the same every time. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)];
  const word = (min: number, max: number, alphabet = "abcdefghijklmnopqrstuvwxyz") =>
    Array.from({ length: int(min, max) }, () => pick(alphabet.split(""))).join("");
  return { next, int, pick, word };
}

/** Whitespace-separated token reader for reference solvers. */
export function reader(input: string) {
  const tokens = input.split(/\s+/).filter(Boolean);
  let i = 0;
  return {
    int: () => Number(tokens[i++]),
    big: () => BigInt(tokens[i++]),
    str: () => tokens[i++],
  };
}

/** Lines of the input, without the trailing empty line. */
export const lines = (input: string) => input.replace(/\r/g, "").replace(/\n+$/, "").split("\n");

/** Normalizes output for comparison: trailing spaces per line and trailing blank lines are ignored. */
export function normalize(output: string): string {
  return output
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

export const sameOutput = (a: string, b: string) => normalize(a) === normalize(b);

/** Binary search: first index with xs[i] > x (xs sorted). */
export function upperBound(xs: ArrayLike<number>, x: number) {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] <= x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Binary search: first index with xs[i] >= x (xs sorted). */
export function lowerBound(xs: ArrayLike<number>, x: number) {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Binary min-heap of [key, value] pairs. */
export class MinHeap {
  private a: [number, number][] = [];
  get size() {
    return this.a.length;
  }
  push(item: [number, number]) {
    const a = this.a;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] < a[i][0] || (a[p][0] === a[i][0] && a[p][1] <= a[i][1])) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop(): [number, number] | undefined {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        const less = (x: number, y: number) => a[x][0] < a[y][0] || (a[x][0] === a[y][0] && a[x][1] < a[y][1]);
        if (l < a.length && less(l, m)) m = l;
        if (r < a.length && less(r, m)) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}
