/**
 * Rules every learning path shares (알고리즘 · SQL · 오목 and later pages):
 * when the next unit opens, and which units are unfolded at first.
 */

/** A unit opens once at most this many steps of the unit before are left, so a hard last step never blocks the way. */
export const MAY_WAIT = 1;

export const opensNext = <T>(steps: readonly T[], done: readonly T[]) => steps.filter((s) => !done.includes(s)).length <= MAY_WAIT;

export interface FoldUnit {
  name: string;
  /** Steps not done yet. */
  left: number;
  /** Only the last step is left. Default: `left` is 1. */
  almost?: boolean;
}

/**
 * Names of the units unfolded at first: the lowest unfinished one, and the one
 * after it when only the last step is left. Leave optional units out.
 */
export function unfoldedAtFirst(units: readonly FoldUnit[]): string[] {
  const i = units.findIndex((u) => u.left > 0);
  if (i < 0) return [];
  const [unit, next] = units.slice(i);
  return next && next.left > 0 && (unit.almost ?? unit.left <= MAY_WAIT) ? [unit.name, next.name] : [unit.name];
}
