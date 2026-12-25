/** Small helpers shared by the problem files of the roadmap. */
import type { ProblemLink } from "./schema";

type Kind = ProblemLink["kind"];

export const lc = (slug: string, title: string, kind: Kind = "원문"): ProblemLink => ({ site: "LeetCode", title, url: `https://leetcode.com/problems/${slug}/`, kind });
export const pg = (id: number, title: string, kind: Kind = "비슷한 문제"): ProblemLink => ({ site: "프로그래머스", title, url: `https://school.programmers.co.kr/learn/courses/30/lessons/${id}`, kind });
export const boj = (id: number, title: string, kind: Kind = "비슷한 문제"): ProblemLink => ({ site: "백준", title, url: `https://www.acmicpc.net/problem/${id}`, kind });

export const FAST = "import sys\ninput = sys.stdin.readline\n\n";
export const nums = (line: string) => line.trim().split(/\s+/).map(Number);
/** n values made by f. */
export const times = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
