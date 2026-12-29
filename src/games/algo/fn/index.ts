import { CORE } from "./data/core";
import { DRILL } from "./data/drill";
import { MOCK } from "./data/mock";
import { PRACTICE } from "./data/practice";
import { TRAIN } from "./data/train";
import type { FnSpec } from "./types";

export type { FnCase, FnSpec } from "./types";
export { demoOf, starterOf, toCalls, toCases, toReturn } from "./adapter";
export { hintFor, verdictOf, type CallOutput, type CaseVerdict } from "./feedback";
export { notesOf } from "./notes";
export { wordsOf } from "./words";
export { pretty, toJson, toPython } from "./value";

export const FN_SPECS: FnSpec[] = [...CORE, ...TRAIN, ...PRACTICE, ...DRILL, ...MOCK];
const BY_ID = new Map(FN_SPECS.map((s) => [s.id, s]));

/** The `solution()` version of a Python problem. */
export function getFn(id: string): FnSpec {
  const spec = BY_ID.get(id);
  if (!spec) throw new Error(`no solution() version of ${id}`);
  return spec;
}

export { fnDraftKey } from "./key";
