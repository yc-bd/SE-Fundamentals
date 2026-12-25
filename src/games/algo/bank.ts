/**
 * One view over the two Python problem banks outside the main path:
 * - MOCK_PROBLEMS (랜덤 모의고사 문제), reviewed at /algo/mock/<id>
 * - DRILL_PROBLEMS (단계별 추가 문제), reviewed at /algo/drill/<id>
 * Both are graded by the same hidden-test JSON (public/practice/<id>.json)
 * and share the solved key `mock:<id>` (ids never collide: drills start with "d").
 */
import { DRILL_PROBLEMS, type DrillProblem } from "./drillProblems";
import { MOCK_PROBLEMS, type MockProblem } from "./mockProblems";

export const isDrill = (id: string) => /^d\d/.test(id);

/** Mock problems plus the coding-test level drills (level 4+, not the easiest band). */
export const EXAM_MOCK_POOL: MockProblem[] = [...MOCK_PROBLEMS, ...DRILL_PROBLEMS.filter((p) => p.level >= 4 && p.band >= 2)];

export const findBankProblem = (id: string): MockProblem | DrillProblem | undefined =>
  (isDrill(id) ? DRILL_PROBLEMS : MOCK_PROBLEMS).find((p) => p.id === id);

export const bankHref = (id: string) => (isDrill(id) ? `/dsa/drill/${id}` : `/dsa/mock/${id}`);

export const drillsOfLevel = (level: number) => DRILL_PROBLEMS.filter((p) => p.level === level);

export const getDrill = (id: string) => DRILL_PROBLEMS.find((p) => p.id === id);
