/**
 * How the game talks to MariaDB (MySQL-compatible), independent of where the
 * engine runs: the browser client (src/components/sql/sqlRunner.ts, engine in
 * public/mariadb) and the native check (scripts/verify-sql.check.ts) share it.
 */
import { setupStatements, type Cell, type Variant } from "./dataset";
import type { QueryResult } from "./judge";
import { splitStatements } from "./tokenize";

/** Close to MySQL 8 defaults: utf8mb4, case-insensitive text, case-insensitive table names. */
export const SERVER_OPTIONS = ["--character-set-server=utf8mb4", "--collation-server=utf8mb4_uca1400_nopad_ai_ci", "--lower-case-table-names=1"];

export const DATABASES: Variant[] = ["sample", "hidden"];

export interface EngineConnection {
  run(sql: string): Promise<{ rows: (unknown[] | Record<string, unknown>)[]; fields: { name: string; type: number }[] }>;
}

/** Creates one practice database. MySQL 8 functions MariaDB lacks are added as stored functions. */
export function createDatabase(name: string, variant: Variant, reverse = false): string[] {
  return [
    `CREATE DATABASE ${name}`,
    `USE ${name}`,
    ...setupStatements(variant, reverse),
    "CREATE FUNCTION REGEXP_LIKE(s TEXT, p TEXT) RETURNS INT DETERMINISTIC NO SQL RETURN s REGEXP p",
  ];
}

/** Enforced by the caller, which terminates the worker (the wasm build has no statement timer). */
export const STATEMENT_LIMIT_S = 5;
const LONGLONG = 8;

function cell(v: unknown, type: number): Cell {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return v;
  if (v instanceof Uint8Array) return new TextDecoder().decode(v);
  const s = String(v);
  // COUNT(*) and friends are BIGINT: show and compare them as numbers when exact.
  if (type === LONGLONG && Number.isSafeInteger(Number(s))) return Number(s);
  return s;
}

/**
 * Runs a learner's script on a fresh connection and returns the last result
 * table. The session is read-only, so the practice data never changes.
 */
export async function runScript(conn: EngineConnection, script: string, limit: number): Promise<QueryResult> {
  const fail = (error: string): QueryResult => ({ columns: [], rows: [], error, truncated: false });
  const statements = splitStatements(script);
  if (!statements.length) return fail("실행할 쿼리가 없어요.");
  await conn.run(`SET SESSION sql_select_limit = ${limit + 1}, group_concat_max_len = 1048576`);
  await conn.run("SET SESSION TRANSACTION READ ONLY");
  let last: QueryResult | null = null;
  for (const st of statements) {
    try {
      const r = await conn.run(st.text);
      if (!r.fields.length) continue;
      const rows = r.rows.slice(0, limit).map((row) => r.fields.map((f, i) => cell(Array.isArray(row) ? row[i] : row[f.name], f.type)));
      last = { columns: r.fields.map((f) => f.name), rows, error: null, truncated: r.rows.length > limit };
    } catch (e) {
      return fail(explainError(e instanceof Error ? e.message : String(e), st.line));
    }
  }
  return last ?? fail("SELECT 문만 결과가 나와요.");
}

const RULES: [RegExp, (m: RegExpExecArray, line: number) => string][] = [
  [/Table '(?:\w+\.)?(.+?)' doesn't exist/, (m) => `테이블 ${m[1].toUpperCase()} 이(가) 없어요. 테이블 이름의 철자를 확인하세요.`],
  [/Unknown column '(.+?)' in/, (m) => `열 ${m[1]} 이(가) 없어요. 철자나 테이블 별칭을 확인하세요. 문자열이라면 작은따옴표로 감싸요. SELECT 에서 만든 별칭은 WHERE 에서 못 써요.`],
  [/Unknown table '(.+?)'/, (m) => `별칭이나 테이블 ${m[1]} 이(가) 없어요. FROM · JOIN 에 적은 이름을 확인하세요.`],
  [/Column '(.+?)' in .* is ambiguous/, (m) => `열 ${m[1]} 이(가) 여러 테이블에 있어요. 별칭.열 (예: B.${m[1]}) 로 써 주세요.`],
  [/FUNCTION (?:\w+\.)?ANY_VALUE does not exist/i, () => "ANY_VALUE 는 MySQL 8 전용이라 이 실행기(MariaDB)에는 없어요. MAX(열) 로 바꿔 써 보세요."],
  [/FUNCTION (?:\w+\.)?(\S+) does not exist/i, (m) => `함수 ${m[1].toUpperCase()} 이(가) 없어요. 철자를 확인하세요. 함수 이름과 ( 사이는 붙여 써요.`],
  [/Incorrect parameter count in the call to native function '(.+?)'/, (m) => `함수 ${m[1].toUpperCase()} 의 인자 개수가 맞지 않아요.`],
  [/near '' at line (\d+)/, () => "쿼리가 중간에 끝났어요. 괄호나 따옴표가 닫혔는지, 마지막 절이 비어 있지 않은지 확인하세요."],
  [
    /near '([\s\S]*)' at line (\d+)/,
    (m, line) => {
      const near = m[1].split("\n")[0].slice(0, 40);
      return `${line + Number(m[2])}번째 줄 "${near}" 근처에 문법 오류가 있어요. 바로 앞의 쉼표 · 괄호 · 따옴표 · 절 순서를 확인하세요.`;
    },
  ],
  [/Invalid use of group function/, () => "집계 함수(COUNT, AVG …)는 WHERE 에 쓸 수 없어요. HAVING 이나 서브쿼리를 쓰세요."],
  [/Window function is allowed only/, () => "윈도 함수는 SELECT 와 ORDER BY 에만 쓸 수 있어요. 결과로 거르려면 서브쿼리나 WITH 로 한 번 감싸세요."],
  [/Every derived table must have its own alias/, () => "FROM 절의 서브쿼리에는 별칭이 꼭 필요해요. 닫는 괄호 뒤에 AS T 처럼 이름을 붙이세요."],
  [/Subquery returns more than 1 row/, () => "값 하나가 필요한 자리에서 서브쿼리가 여러 행을 돌려줬어요. = 대신 IN 을 쓰거나 한 행만 나오게 고치세요."],
  [/Operand should contain (\d+) column/, (m) => `열 ${m[1]}개가 필요한 자리인데 열 개수가 달라요. 서브쿼리의 SELECT 를 확인하세요.`],
  [/different number of columns/, () => "UNION 으로 붙이는 두 SELECT 의 열 개수가 달라요."],
  [/Regex error/i, () => "정규식(REGEXP) 문법이 잘못됐어요. 괄호 ( ) [ ] 의 짝과 특수문자를 확인하세요."],
  [/Reference '(.+?)' not supported/, (m) => `집계로 만든 별칭 ${m[1]} 을(를) 다시 계산식에 넣을 수 없어요. 집계 함수를 그대로 다시 적거나 WITH 로 한 번 감싸세요.`],
  [/READ ONLY transaction/, () => "이 연습장은 조회(SELECT) 전용이에요. 데이터를 바꾸는 쿼리는 실행되지 않아요."],
];

/** A Korean explanation in front of the engine's own message. */
export function explainError(message: string, line = 0): string {
  for (const [re, say] of RULES) {
    const m = re.exec(message);
    if (m) return `${say(m, line)}\n(${message.replace(/check the manual that corresponds to your MariaDB server version for the right syntax to use /, "")})`;
  }
  return message;
}
