/**
 * Which animation explains which problem. Animations are built on first use
 * (each one simulates its algorithm on a tiny example) and cached.
 */
import type { Animation } from "./types";
import * as A from "./levels1to5";
import * as B from "./levels6to8";
import * as C from "./levels9to11";

const FACTORY: Record<string, () => Animation> = {
  "1-1": A.parseInput,
  "1-2": A.linearMax,
  "2-1": A.palindrome,
  "2-2": A.counting,
  "2-3": A.robotSim,
  "3-1": A.prefixSum,
  "3-2": A.multiKeySort,
  "3-3": A.prefix2d,
  "4-1": A.lowerBound,
  "4-2": A.parametric,
  "5-1": A.bracketStack,
  "5-2": A.twoPointerSum,
  "5-3": A.monotonicStack,
  "6-1": B.subsetSum,
  "6-2": B.nQueen,
  "6-3": B.quadTree,
  "7-1": B.meetings,
  "7-2": B.slidingWindow,
  "7-3": B.classrooms,
  "8-1": B.gridBfs,
  "8-2": B.floodFill,
  "8-3": B.multiSourceBfs,
  "8-4": B.wallBreakBfs,
  "9-1": C.stairsDp,
  "9-2": C.knapsack,
  "9-3": C.lcs,
  "9-4": C.gridMemo,
  "10-1": C.dijkstra,
  "10-2": C.topoSort,
  "10-3": C.kruskal,
  "10-4": C.floyd,
  "11-1": C.segmentTree,
  "11-2": C.bitmaskDp,
  "11-3": C.lisBisect,
};

const cache = new Map<string, Animation>();

export const VIZ_IDS = Object.keys(FACTORY);

export function hasViz(problemId: string): boolean {
  return problemId in FACTORY;
}

export function getViz(problemId: string): Animation | undefined {
  const make = FACTORY[problemId];
  if (!make) return undefined;
  let a = cache.get(problemId);
  if (!a) {
    a = make();
    cache.set(problemId, a);
  }
  return a;
}

export type { Animation, Frame, View, Tone } from "./types";
