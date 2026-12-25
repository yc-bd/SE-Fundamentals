/**
 * How the game talks to PostgreSQL (PGlite), independent of where the engine
 * runs: the browser client (sqlRunner.ts, engine in public/postgres) and the
 * native check (scripts/verify-sql.check.ts) share it. The MySQL side is
 * engine.ts. Both practice databases are schemas of one PostgreSQL database.
 */
import { setupStatements, type Cell, type Variant } from "./dataset";
import type { EngineConnection } from "./engine";
import type { QueryResult } from "./judge";
import { splitStatements } from "./tokenize";

export function createSchema(name: string, variant: Variant, reverse = false): string[] {
  return [`CREATE SCHEMA ${name}`, `SET search_path = ${name}`, ...setupStatements(variant, reverse), "ANALYZE"];
}

/** int8, int2, int4, oid, float4, float8 */
const NUMBER_TYPES = new Set([20, 21, 23, 26, 700, 701]);
const BOOL = 16;

function cell(v: unknown, type: number): Cell {
  if (v === null || v === undefined) return null;
  const s = String(v);
  if (type === BOOL) return s === "t" || s === "true" ? "true" : "false";
  if (NUMBER_TYPES.has(type)) {
    const n = Number(s);
    if (Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER) return n;
  }
  return s;
}

const IS_QUERY = /^\s*(?:--[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*(?:SELECT|WITH|VALUES|TABLE|\()/i;
const CURSOR = "DECLARE learner CURSOR FOR ";

/**
 * Runs a learner's script and returns the last result table. Queries go
 * through a cursor so a huge result stops at the limit; the transaction is
 * read-only and always rolled back, so the practice data never changes.
 */
export async function runPgScript(conn: EngineConnection, schema: string, script: string, limit: number): Promise<QueryResult> {
  const fail = (error: string): QueryResult => ({ columns: [], rows: [], error, truncated: false });
  const statements = splitStatements(script, "postgres");
  if (!statements.length) return fail("실행할 쿼리가 없어요.");
  let last: QueryResult | null = null;
  for (const st of statements) {
    const query = IS_QUERY.test(st.text);
    try {
      await conn.run("ROLLBACK");
      await conn.run("DISCARD ALL");
      await conn.run(`SET search_path = ${schema}`);
      await conn.run("BEGIN READ ONLY");
      let r = await conn.run(query ? CURSOR + st.text : st.text);
      if (query) r = await conn.run(`FETCH ${limit + 1} FROM learner`);
      if (!r.fields.length) continue;
      const rows = r.rows.slice(0, limit).map((row) => r.fields.map((f, i) => cell((row as unknown[])[i], f.type)));
      last = { columns: r.fields.map((f) => f.name), rows, error: null, truncated: r.rows.length > limit };
    } catch (e) {
      const err = e as Error & { code?: string; position?: string | number };
      // PostgreSQL counts characters (not UTF-16 units) from 1.
      const at = err.position ? Number(err.position) - 1 - (query ? CURSOR.length : 0) : -1;
      const before = at >= 0 ? [...st.text].slice(0, at).join("") : null;
      const rest = before === null ? "" : st.text.slice(before.length);
      return fail(explainPgError(err.message ?? String(e), err.code, before === null ? null : st.line + before.split("\n").length, rest));
    } finally {
      await conn.run("ROLLBACK").catch(() => {});
    }
  }
  return last ?? fail("SELECT 문만 결과가 나와요.");
}

/** MySQL habits that do not work here, and what to write instead. */
const FROM_MYSQL: Record<string, string> = {
  ifnull: "COALESCE(값, 대신할 값)",
  isnull: "값 IS NULL",
  if: "CASE WHEN 조건 THEN a ELSE b END",
  date_format: "TO_CHAR(날짜, 'YYYY-MM-DD')",
  str_to_date: "TO_DATE(글자, 'YYYY-MM-DD')",
  datediff: "끝 날짜 - 시작 날짜",
  timestampdiff: "끝 - 시작 또는 AGE(끝, 시작)",
  year: "EXTRACT(YEAR FROM 날짜)",
  month: "EXTRACT(MONTH FROM 날짜)",
  day: "EXTRACT(DAY FROM 날짜)",
  hour: "EXTRACT(HOUR FROM 시각)",
  minute: "EXTRACT(MINUTE FROM 시각)",
  quarter: "EXTRACT(QUARTER FROM 날짜)",
  dayofweek: "EXTRACT(DOW FROM 날짜)",
  curdate: "CURRENT_DATE",
  truncate: "TRUNC(값, 자릿수)",
  instr: "STRPOS(글자, 찾을 글자)",
  locate: "STRPOS(글자, 찾을 글자)",
  group_concat: "STRING_AGG(값, ', ')",
  substring_index: "SPLIT_PART(글자, 구분자, 번호)",
  elt: "CASE 번호 WHEN 1 THEN … END",
  insert: "OVERLAY(글자 PLACING 새 글자 FROM 시작 FOR 길이)",
  rand: "RANDOM()",
};

const SYNTAX_FROM_MYSQL: [RegExp, string][] = [
  [/^(REGEXP|RLIKE)\b/i, "REGEXP 는 MySQL 문법이에요. PostgreSQL 에서는 TITLE ~ '데이터|SQL' 처럼 ~ 를 써요."],
  [/^DIV\b/i, "DIV 는 MySQL 문법이에요. PostgreSQL 은 정수끼리 / 로 나누면 바로 몫이 나와요."],
  [/^`/, "` (백틱)은 MySQL 문법이에요. 그냥 이름만 적거나 큰따옴표를 써요."],
  [/^SEPARATOR\b/i, "GROUP_CONCAT … SEPARATOR 는 MySQL 문법이에요. PostgreSQL 에서는 STRING_AGG(값, ', ' ORDER BY 값) 을 써요."],
];

type Say = (message: string, near: string) => string;
const quoted = (message: string, i = 0) => [...message.matchAll(/"([^"]*)"/g)][i]?.[1] ?? "";
/** `function month(date) does not exist` → "month" */
const fnName = (message: string) => /function (?:\w+\.)?([^\s(]+)\(/.exec(message)?.[1] ?? "";

/** By SQLSTATE: https://www.postgresql.org/docs/current/errcodes-appendix.html */
const RULES: Record<string, Say> = {
  "42P01": (m) =>
    /missing FROM-clause/.test(m)
      ? `별칭이나 테이블 ${quoted(m)} 이(가) FROM · JOIN 에 없어요. 적은 이름을 확인하세요.`
      : /invalid reference/.test(m)
        ? `${quoted(m)} 을(를) 여기서는 그 이름으로 부를 수 없어요. 별칭을 붙였다면 별칭으로 적어요.`
        : `테이블 ${quoted(m).toUpperCase()} 이(가) 없어요. 테이블 이름의 철자를 확인하세요.`,
  "42703": (m) => {
    const name = quoted(m) || (/column (\S+) does/.exec(m)?.[1] ?? "");
    return `열 ${name} 이(가) 없어요. 철자나 테이블 별칭을 확인하세요. 문자열이라면 큰따옴표가 아니라 작은따옴표로 감싸요. SELECT 에서 만든 별칭은 WHERE · HAVING 에서 못 써요.`;
  },
  "42702": (m) => `열 ${quoted(m)} 이(가) 여러 테이블에 있어요. 별칭.열 (예: B.${quoted(m)}) 로 써 주세요.`,
  "42803": (m) =>
    /must appear in the GROUP BY/.test(m)
      ? `열 ${quoted(m)} 은(는) GROUP BY 에 없어요. SELECT 에는 GROUP BY 에 적은 열과 집계 함수만 쓸 수 있어요.`
      : "집계 함수(COUNT, AVG …)는 WHERE 에 쓸 수 없어요. HAVING 이나 서브쿼리를 쓰세요.",
  "42P20": () => "윈도 함수는 SELECT 와 ORDER BY 에만 쓸 수 있어요. 결과로 거르려면 서브쿼리나 WITH 로 한 번 감싸세요.",
  "21000": () => "값 하나가 필요한 자리에서 서브쿼리가 여러 행을 돌려줬어요. = 대신 IN 을 쓰거나 한 행만 나오게 고치세요.",
  "42883": (m) => {
    if (/^operator/.test(m)) {
      if (/~~/.test(m)) return "LIKE 는 글자에만 쓸 수 있어요. 날짜라면 LOAN_DATE >= '2024-12-01' 처럼 범위로 비교하세요.";
      return "서로 다른 자료형끼리는 바로 계산하거나 비교할 수 없어요. 필요하면 값::INTEGER, 값::TEXT 처럼 형을 바꿔요.";
    }
    const name = fnName(m);
    const instead = FROM_MYSQL[name];
    if (instead) return `${name.toUpperCase()} 은(는) MySQL 함수예요. PostgreSQL 에서는 ${instead} (으)로 써요.`;
    if (/^function sum\(boolean\)/.test(m)) return "PostgreSQL 은 참 · 거짓을 더할 수 없어요. COUNT(*) FILTER (WHERE 조건) 이나 SUM(CASE WHEN 조건 THEN 1 ELSE 0 END) 를 써요.";
    if (/^function round\(double precision/.test(m)) return "소수(double)는 자릿수를 정해 반올림할 수 없어요. ROUND(값::NUMERIC, 1) 처럼 써요.";
    return `함수 ${name.toUpperCase()} 이(가) 없거나 넣은 값의 자료형 · 개수가 맞지 않아요.`;
  },
  "25006": () => "이 연습장은 조회(SELECT) 전용이에요. 데이터를 바꾸는 쿼리는 실행되지 않아요.",
  "22012": () => "0으로 나눴어요. PostgreSQL 에서는 오류예요. 나누는 값을 NULLIF(값, 0) 으로 감싸면 NULL 이 돼요.",
  "22P02": (m) => `값 ${quoted(m)} 을(를) 필요한 자료형으로 바꿀 수 없어요. 숫자 자리에 글자를 넣지 않았는지 확인하세요.`,
  "22007": (m) => `${quoted(m)} 은(는) 날짜로 읽을 수 없어요. 날짜 자리에 다른 글자를 섞으려면 LOAN_DATE::TEXT 처럼 글자로 바꿔요.`,
  "42804": () => "자료형이 서로 달라요. CASE · COALESCE · UNION 의 값은 모두 같은 형이어야 해요. 값::TEXT 처럼 형을 맞춰 주세요.",
  "42P10": () => "SELECT DISTINCT 를 쓰면 ORDER BY 에는 SELECT 에 적은 열만 올 수 있어요.",
  "2201B": () => "정규식(~) 문법이 잘못됐어요. 괄호 ( ) [ ] 의 짝과 특수문자를 확인하세요.",
};

/** A Korean explanation in front of the engine's own message. `line` is 1-based in the script. */
export function explainPgError(message: string, code: string | undefined, line: number | null, near = ""): string {
  const where = line ? `${line}번째 줄: ` : "";
  const tail = `\n(${message})`;
  if (code === "42601" || code === "42P18") {
    if (/LIMIT #,#/.test(message)) return `${where}LIMIT 5, 10 은 MySQL 표기예요. PostgreSQL 에서는 LIMIT 10 OFFSET 5 로 써요.${tail}`;
    if (/UNION .*same number of columns/.test(message)) return `${where}UNION 으로 붙이는 두 SELECT 의 열 개수가 달라요.${tail}`;
    if (/end of input|unterminated/.test(message)) return `쿼리가 중간에 끝났어요. 괄호나 따옴표가 닫혔는지, 마지막 절이 비어 있지 않은지 확인하세요.${tail}`;
    for (const [re, say] of SYNTAX_FROM_MYSQL) if (re.test(near)) return `${where}${say}${tail}`;
    if (/subquery (must|has)/.test(message)) return `${where}서브쿼리의 열 개수가 비교하는 쪽과 달라요. 서브쿼리의 SELECT 를 확인하세요.${tail}`;
    return `${where}"${quoted(message) || near.split("\n")[0].slice(0, 40)}" 근처에 문법 오류가 있어요. 바로 앞의 쉼표 · 괄호 · 따옴표 · 절 순서를 확인하세요.${tail}`;
  }
  const say = code ? RULES[code] : undefined;
  return say ? `${where}${say(message, near)}${tail}` : message;
}
