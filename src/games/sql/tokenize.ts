/**
 * Small tokenizer for MySQL and PostgreSQL: syntax colours for the SQL editor and code blocks,
 * splitting a script into statements, and finding which grammar an answer
 * uses. Joining the token texts always gives back the input unchanged.
 */

import type { Dialect } from "./dialect";

export type SqlTokenKind = "keyword" | "function" | "string" | "number" | "comment" | "ident" | "op" | "space";

export interface SqlToken {
  kind: SqlTokenKind;
  text: string;
}

const KEYWORDS = new Set(
  (
    "SELECT DISTINCT FROM WHERE AND OR NOT XOR IN IS NULL LIKE ESCAPE REGEXP RLIKE BETWEEN EXISTS ANY ALL SOME AS ON USING JOIN INNER LEFT RIGHT FULL OUTER CROSS NATURAL " +
    "GROUP ORDER BY HAVING LIMIT OFFSET ASC DESC UNION INTERSECT EXCEPT WITH RECURSIVE CASE WHEN THEN ELSE END OVER PARTITION WINDOW ROWS RANGE UNBOUNDED PRECEDING " +
    "FOLLOWING CURRENT ROW TRUE FALSE INTERVAL DAY MONTH YEAR HOUR MINUTE SECOND WEEK QUARTER DIV MOD SEPARATOR ROLLUP SET INSERT INTO VALUES UPDATE DELETE CREATE TABLE " +
    "DROP ALTER VIEW INDEX PRIMARY KEY FOREIGN REFERENCES DEFAULT IF SIGNED UNSIGNED CHAR DATE DATETIME DECIMAL BINARY COLLATE FETCH FIRST NEXT ONLY FOR EXPLAIN SHOW DESCRIBE USE " +
    "ILIKE SIMILAR FILTER WITHIN NULLS LAST LATERAL PLACING INTEGER NUMERIC TEXT TIMESTAMP"
  ).split(" "),
);

/** Keywords that are also functions when a "(" follows: LEFT(s, 2), MONTH(d). */
const ALSO_FUNCTION = new Set("LEFT RIGHT IF DAY MONTH YEAR HOUR MINUTE SECOND WEEK QUARTER DATE CHAR MOD VALUES INSERT".split(" "));

/** Keywords people also use as plain column names or aliases: `AS MONTH`, `M.YEAR`. */
const SOFT = new Set("DAY MONTH YEAR HOUR MINUTE SECOND WEEK QUARTER DATE FIRST NEXT LAST TEXT TIMESTAMP CHAR".split(" "));

const PATTERN = /(\s+)|(--(?=\s|$)[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^'\\]|\\[\s\S]|'')*'?|"(?:[^"\\]|\\[\s\S]|"")*"?)|(`[^`]*`?)|((?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?(?![\w가-힣]))|([@\w$\u0080-\uffff]+)|(<=>|<>|!=|<=|>=|:=|\|\||&&|[\s\S])/g;

/** PostgreSQL: no backslash escapes, "x" is a name, -- needs no space after it, :: and ~* are operators. */
const PATTERN_PG = /(\s+)|(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*'?|\$\$[\s\S]*?(?:\$\$|$))|("(?:[^"]|"")*"?)|((?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?(?![\w가-힣]))|([\w$\u0080-\uffff]+)|(::|<>|!=|<=|>=|\|\||!~~?\*?|~~?\*|[\s\S])/g;

export function tokenizeSql(sql: string, dialect: Dialect = "mysql"): SqlToken[] {
  const out: SqlToken[] = [];
  let prev = "";
  let beforePrev = "";
  let depthInterval = false;
  for (const m of sql.matchAll(dialect === "postgres" ? PATTERN_PG : PATTERN)) {
    const text = m[0];
    let kind: SqlTokenKind = "op";
    if (m[1]) kind = "space";
    else if (m[2]) kind = "comment";
    else if (m[3]) kind = "string";
    else if (m[4]) kind = "ident";
    else if (m[5]) kind = "number";
    else if (m[6]) {
      const up = text.toUpperCase();
      const call = /^\s*\(/.test(sql.slice(m.index + text.length));
      const calledTight = sql[m.index + text.length] === "(";
      if (prev === ".") kind = "ident";
      else if (KEYWORDS.has(up)) {
        if (ALSO_FUNCTION.has(up) && calledTight) kind = "function";
        else if (SOFT.has(up) && !depthInterval) kind = "ident";
        else kind = "keyword";
      } else if (call && !/^(AS|JOIN|FROM|WITH|RECURSIVE|INTO)$/.test(prev) && !text.startsWith("@")) kind = "function";
      else kind = "ident";
    }
    out.push({ kind, text });
    if (kind !== "space" && kind !== "comment") {
      beforePrev = prev;
      prev = text.toUpperCase();
      // INTERVAL 1 MONTH, TIMESTAMPDIFF(MONTH, …), EXTRACT(YEAR FROM …): units, not columns.
      if (prev === "INTERVAL") depthInterval = true;
      else if (prev === "(" && /^(TIMESTAMPDIFF|EXTRACT|TIMESTAMPADD)$/.test(beforePrev)) depthInterval = true;
      else if (depthInterval && (kind === "keyword" || prev === ")" || prev === ",")) depthInterval = false;
    }
  }
  return out;
}

export interface SqlStatement {
  text: string;
  /** Line of the script (0-based) the statement starts on. */
  line: number;
}

/** Splits at ";" outside strings and comments. Statements with only comments are dropped. */
export function splitStatements(sql: string, dialect: Dialect = "mysql"): SqlStatement[] {
  const out: SqlStatement[] = [];
  let text = "";
  let real = false;
  let line = 0;
  let start = 0;
  const flush = () => {
    if (real) out.push({ text: text.trim(), line: start });
    text = "";
    real = false;
  };
  for (const t of tokenizeSql(sql, dialect)) {
    if (t.kind === "op" && t.text === ";") {
      flush();
      continue;
    }
    if (!real && t.kind === "space") {
      line += t.text.split("\n").length - 1;
      if (text) text += t.text;
      continue;
    }
    if (!text) start = line;
    text += t.text;
    line += t.text.split("\n").length - 1;
    if (t.kind !== "space" && t.kind !== "comment") real = true;
  }
  flush();
  return out;
}

/** Upper-case words and operators of a query, without strings and comments, single-spaced. */
export function sqlSkeleton(sql: string, dialect: Dialect = "mysql"): string {
  return tokenizeSql(sql, dialect)
    .map((t) => (t.kind === "space" || t.kind === "comment" ? " " : t.kind === "string" ? "''" : t.text.toUpperCase()))
    .join("")
    .replace(/\s+/g, " ");
}
