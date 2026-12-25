/** Everything the SQL pages show, in the dialect the learner picked. */
import { rankedAnswers, type RankedAnswer } from "./answers";
import { MYSQL_FUNCS, ORDER_RULES, SQL_CHAPTERS, SUBMIT_CHECKLIST } from "./cheatsheet";
import type { Dialect } from "./dialect";
import { getSqlLevel, getSqlProblem, type SqlLevel, type SqlProblem } from "./levels";
import { getSqlMockProblem } from "./mockProblems";
import { answersToPostgres, levelToPostgres, problemToPostgres, toPostgres } from "./postgres";
import { PG_CHAPTERS, PG_CHECKLIST, PG_FUNCS, PG_ORDER_RULES, PG_TERMS } from "./postgresSheet";
import { SQL_TERMS, usedTerms, type UsedTerms } from "./terms";
import { getSqlViz } from "./viz";

export const problemIn = (p: SqlProblem, d: Dialect): SqlProblem => (d === "postgres" ? problemToPostgres(p) : p);
export const levelIn = (l: SqlLevel, d: Dialect): SqlLevel => (d === "postgres" ? levelToPostgres(l) : l);

/** Course problem (`mock` false) or random-mock problem. */
export const getProblem = (id: string, mock: boolean) => (mock ? getSqlMockProblem(id) : getSqlProblem(id));
export const getLevelIn = (level: number, d: Dialect) => levelIn(getSqlLevel(level)!, d);

/** All answers, best first; `p` is the original (MySQL) problem. */
export function answersIn(p: SqlProblem, d: Dialect): Required<RankedAnswer>[] {
  const mysql = rankedAnswers(p.id, p.answer);
  return d === "postgres" ? answersToPostgres(p.id, mysql, p.answer, problemToPostgres(p).answer) : mysql;
}

export const termsOf = (d: Dialect) => (d === "postgres" ? PG_TERMS : SQL_TERMS);
export const usedTermsIn = (queries: string[], level: number, d: Dialect): UsedTerms => usedTerms(queries, level, termsOf(d), d);

const MYSQL_SHEET = { chapters: SQL_CHAPTERS, rules: ORDER_RULES, funcs: MYSQL_FUNCS, checklist: SUBMIT_CHECKLIST };
const PG_SHEET = { chapters: PG_CHAPTERS, rules: PG_ORDER_RULES, funcs: PG_FUNCS, checklist: PG_CHECKLIST };
export const sheetIn = (d: Dialect) => (d === "postgres" ? PG_SHEET : MYSQL_SHEET);

export function vizIn(level: number, d: Dialect) {
  const anim = getSqlViz(level);
  if (!anim || d === "mysql") return anim;
  return {
    ...anim,
    intro: anim.intro.map((t) => toPostgres(t).replace("시작 는", "시작 은")),
    code: anim.code.map(toPostgres),
    frames: anim.frames.map((f) => ({ ...f, caption: toPostgres(f.caption) })),
  };
}
