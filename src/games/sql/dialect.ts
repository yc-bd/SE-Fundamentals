/**
 * The two SQL dialects a learner can study with. MySQL is the source text of
 * all lessons; PostgreSQL texts and answers are derived in postgres.ts and
 * postgresSheet.ts. Components read everything through content.ts.
 */
export type Dialect = "mysql" | "postgres";

export const DIALECTS: Dialect[] = ["mysql", "postgres"];

export const DIALECT_LABEL: Record<Dialect, string> = { mysql: "MySQL", postgres: "PostgreSQL" };
