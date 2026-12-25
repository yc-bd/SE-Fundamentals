/**
 * Runs every SQL answer on the engine the site uses (MariaDB in WebAssembly,
 * here its Node build) through the same code (src/games/sql/engine.ts):
 *  - the reference answer returns the promised columns and at least one row;
 *  - inserting rows in reverse order gives the same result (so the ORDER BY
 *    in the statement fully decides the order, no unbroken ties);
 *  - hidden results differ from sample results (hard-coding cannot pass);
 *  - every alternative answer (answers.ts) equals the reference on all data;
 *  - dictionary examples (terms.ts) and cheatsheet examples run;
 *  - the PostgreSQL edition (content.ts) gives the same results on PGlite,
 *    through src/games/sql/enginePg.ts;
 *  - the reference answers also work on the SQLite fallback (needs python).
 * Run with `npm run verify:algo` (all scripts/*.check.ts).
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { rankedAnswers } from "../src/games/sql/answers";
import { MYSQL_FUNCS, ORDER_DEMO_SQL, SQL_CHAPTERS, type SqlFunc } from "../src/games/sql/cheatsheet";
import { answersIn, problemIn } from "../src/games/sql/content";
import { setupSql, type Variant } from "../src/games/sql/dataset";
import { SERVER_OPTIONS, createDatabase, runScript, type EngineConnection } from "../src/games/sql/engine";
import { createSchema, runPgScript } from "../src/games/sql/enginePg";
import { compare, type QueryResult } from "../src/games/sql/judge";
import { SQL_PROBLEMS } from "../src/games/sql/levels";
import { SQL_MOCK_PROBLEMS } from "../src/games/sql/mockProblems";
import { PG_CHAPTERS, PG_FUNCS, PG_TERMS } from "../src/games/sql/postgresSheet";
import { SQL_TERMS } from "../src/games/sql/terms";

interface Server {
  connect(o?: { database?: string }): Promise<EngineConnection & { close(): Promise<void> }>;
  close(): Promise<void>;
}

let server: Server;

beforeAll(async () => {
  const { createServer } = await import("@adrianfalleiro/mariadb-wasm");
  // The package imports its module by path, which fails for "C:\…" on Windows.
  // A path relative to its own folder works for both the import and the files.
  const cwd = process.cwd();
  process.chdir(resolve(__dirname, "../node_modules/@adrianfalleiro/mariadb-wasm/lib/node"));
  try {
    server = (await createServer({ bigIntMode: "string", serverOptions: SERVER_OPTIONS, modulePath: "../../dist/mariadb.mjs" })) as unknown as Server;
  } finally {
    process.chdir(cwd);
  }
  const admin = await server.connect();
  for (const v of ["sample", "hidden"] as Variant[]) {
    for (const reverse of [false, true]) for (const sql of createDatabase(reverse ? `${v}_reverse` : v, v, reverse)) await admin.run(sql);
  }
  await admin.close();
}, 120_000);

afterAll(async () => {
  await server?.close();
}, 60_000);

async function run(sql: string, database = "sample", limit = 2000): Promise<QueryResult> {
  const conn = await server.connect({ database });
  try {
    return await runScript(conn, sql, limit);
  } finally {
    await conn.close();
  }
}

async function ok(sql: string, database = "sample") {
  const r = await run(sql, database);
  expect(r.error, sql).toBeNull();
  return r;
}

const PROBLEMS = [...SQL_PROBLEMS, ...SQL_MOCK_PROBLEMS];

function checkFunctions(groups: { items: SqlFunc[] }[], exec: (sql: string) => Promise<QueryResult>) {
  for (const f of groups.flatMap((g) => g.items)) {
    // Results written with a note ("'N' 또는 'Y'", "3 (LENGTH는 9)") or on columns are only for reading.
    if (!/^('[^']*'|-?[\d.]+|NULL)$/.test(f.out) || /PHONE|TITLE/.test(f.ex)) continue;
    it(`function ${f.ex}`, async () => {
      const got = (await exec(`SELECT ${f.ex}`)).rows[0][0];
      const want = f.out === "NULL" ? null : f.out.replace(/^'|'$/g, "");
      if (typeof want === "string" && /^-?[\d.]+$/.test(want) && !f.out.startsWith("'")) expect(Number(got)).toBe(Number(want));
      else expect(got === null ? null : String(got)).toBe(want);
    });
  }
}

describe("sql answers on MariaDB", () => {
  for (const p of PROBLEMS) {
    it(`${p.id} ${p.title}`, async () => {
      const sample = await ok(p.answer, "sample");
      const hidden = await ok(p.answer, "hidden");
      expect(sample.columns.map((c) => c.toUpperCase())).toEqual(p.columns);
      expect(sample.rows.length, "sample rows").toBeGreaterThan(0);
      expect(hidden.rows.length, "hidden rows").toBeGreaterThan(0);
      expect(compare(hidden, sample, p.ordered).ok, "hidden differs from sample").toBe(false);
      for (const a of rankedAnswers(p.id, p.answer)) {
        for (const [db, expected] of [["sample", sample], ["sample_reverse", sample], ["hidden", hidden], ["hidden_reverse", hidden]] as const) {
          expect(compare(await ok(a.sql, db), expected, p.ordered), `${a.title} on ${db}`).toEqual({ ok: true });
        }
      }
    });
  }
});

describe("sql examples on MariaDB", () => {
  for (const t of SQL_TERMS) {
    it(`term ${t.id}`, async () => {
      const r = await ok(t.example.sql);
      expect(r.rows.length).toBeGreaterThan(0);
      if (t.example.out !== undefined) expect(String(r.rows[0][0])).toBe(t.example.out);
    });
  }
  it("order demo", async () => {
    expect((await ok(ORDER_DEMO_SQL)).rows.length).toBeGreaterThan(0);
  });
  for (const ch of SQL_CHAPTERS) {
    for (const ex of ch.examples) {
      it(`${ch.id} ${ex.title}`, async () => {
        expect((await ok(ex.sql)).rows.length, "sample rows").toBeGreaterThan(0);
      });
    }
  }
  checkFunctions(MYSQL_FUNCS, ok);
});

describe("learner scripts on MariaDB", () => {
  it("limits rows without touching inner queries", async () => {
    const r = await run("SELECT LOAN_ID FROM LOANS", "sample", 5);
    expect(r.rows.length).toBe(5);
    expect(r.truncated).toBe(true);
    const all = (await ok("SELECT COUNT(*) FROM LOANS")).rows[0][0];
    expect((await run("SELECT COUNT(*) FROM (SELECT LOAN_ID FROM LOANS) T", "sample", 5)).rows[0][0]).toBe(all);
    expect((await run("WITH C AS (SELECT LOAN_ID FROM LOANS) SELECT COUNT(*) FROM C", "sample", 5)).rows[0][0]).toBe(all);
  });
  it("runs several statements with user variables and keeps the last table", async () => {
    const r = await ok("SET @n := 2; -- half; done\nSELECT @n + 1 AS X, ';' AS Y;");
    expect(r.columns).toEqual(["X", "Y"]);
    expect(Number(r.rows[0][0])).toBe(3);
  });
  it("never changes the data", async () => {
    for (const sql of ["DELETE FROM LOANS", "UPDATE BOOKS SET PRICE = 0", "DROP TABLE BOOKS", "INSERT INTO AUTHORS VALUES (99, 'a', 'b')", "CREATE TABLE X (A INT)"]) {
      expect((await run(sql)).error, sql).toMatch(/조회\(SELECT\) 전용/);
    }
    expect((await ok("SELECT COUNT(*) FROM LOANS")).rows[0][0]).toBe(120);
  });
  it("explains errors in Korean", async () => {
    const cases: [string, RegExp][] = [
      ["SELECT * FROM BOOKZ", /테이블 BOOKZ/],
      ["SELECT PRIZE FROM BOOKS", /열 PRIZE/],
      ["SELECT BOOK_ID FROM BOOKS JOIN LOANS ON BOOKS.BOOK_ID = LOANS.BOOK_ID", /열 BOOK_ID .*여러 테이블/],
      ["SELECT BOOK_ID\nFROM BOOKS\nWHER PRICE > 1", /3번째 줄/],
      ["SELECT 1;\n\nSELECT BOOK_ID\nFRM BOOKS", /4번째 줄/],
      ["SELECT (1 + 2", /중간에 끝났어요/],
      ["SELECT NOPE(1)", /함수 NOPE/],
      ["SELECT ANY_VALUE(TITLE) FROM BOOKS", /MAX\(열\)/],
      ["SELECT * FROM BOOKS WHERE COUNT(*) > 1", /집계 함수/],
      ["SELECT * FROM BOOKS WHERE RANK() OVER (ORDER BY PRICE) = 1", /윈도 함수/],
      ["SELECT * FROM (SELECT 1)", /./],
      ["SELECT * FROM BOOKS WHERE PRICE = (SELECT PRICE FROM BOOKS)", /여러 행/],
      ["SELECT 'a' REGEXP '('", /정규식/],
      ["", /실행할 쿼리/],
      ["-- only a comment", /실행할 쿼리/],
    ];
    for (const [sql, want] of cases) expect((await run(sql)).error, sql).toMatch(want);
  });
  it("accepts lower-case table names", async () => {
    expect((await ok("select title, price from books order by book_id limit 1")).columns.map((c) => c.toUpperCase())).toEqual(["TITLE", "PRICE"]);
  });
});

describe("PostgreSQL edition", () => {
  let conn: EngineConnection;
  beforeAll(async () => {
    const { PGlite } = await import("@electric-sql/pglite");
    const db = await PGlite.create();
    // Same as scripts/pglite-worker.mjs: every value as PostgreSQL's own text.
    const text = (v: string) => v;
    const parsers = Object.fromEntries([16, 20, 21, 23, 700, 701, 1082, 1114, 1184, 1186, 1700].map((oid) => [oid, text]));
    conn = {
      run: async (sql) => {
        const r = await db.query<unknown[]>(sql, [], { rowMode: "array", parsers });
        return { rows: r.rows, fields: r.fields.map((f) => ({ name: f.name, type: f.dataTypeID })) };
      },
    };
    for (const v of ["sample", "hidden"] as Variant[]) for (const reverse of [false, true]) for (const sql of createSchema(reverse ? `${v}_reverse` : v, v, reverse)) await conn.run(sql);
  }, 60_000);
  const pg = (sql: string, schema = "sample", limit = 2000) => runPgScript(conn, schema, sql, limit);
  const pgOk = async (sql: string, schema = "sample") => {
    const r = await pg(sql, schema);
    expect(r.error, sql).toBeNull();
    return r;
  };

  for (const p of PROBLEMS) {
    it(`${p.id} ${p.title}`, async () => {
      const sample = await ok(p.answer, "sample");
      const hidden = await ok(p.answer, "hidden");
      const edition = problemIn(p, "postgres");
      expect((await pgOk(edition.answer)).columns.map((c) => c.toUpperCase())).toEqual(p.columns);
      const answers = answersIn(p, "postgres");
      expect(answers.filter((a) => a.sql === edition.answer).length, "reference listed once").toBe(1);
      for (const a of answers) {
        for (const [db, expected] of [["sample", sample], ["sample_reverse", sample], ["hidden", hidden], ["hidden_reverse", hidden]] as const) {
          expect(compare(await pgOk(a.sql, db), expected, p.ordered), `${a.title} on ${db}`).toEqual({ ok: true });
        }
      }
    });
  }
  for (const t of PG_TERMS) {
    it(`term ${t.id}`, async () => {
      const r = await pgOk(t.example.sql);
      expect(r.rows.length).toBeGreaterThan(0);
      if (t.example.out !== undefined) expect(String(r.rows[0][0])).toBe(t.example.out);
    });
  }
  for (const ch of PG_CHAPTERS) {
    for (const ex of ch.examples) {
      it(`${ch.id} ${ex.title}`, async () => {
        const got = await pgOk(ex.sql);
        expect(got.rows.length, "sample rows").toBeGreaterThan(0);
        const mysql = SQL_CHAPTERS.find((c) => c.id === ch.id)!.examples.find((e) => e.title === ex.title);
        if (mysql && /ORDER BY/.test(mysql.sql)) expect(compare(got, await ok(mysql.sql), true)).toEqual({ ok: true });
      });
    }
  }
  it("order demo", async () => {
    expect(compare(await pgOk(ORDER_DEMO_SQL), await ok(ORDER_DEMO_SQL), true)).toEqual({ ok: true });
  });
  checkFunctions(PG_FUNCS, pgOk);

  it("limits rows, keeps the last table and tolerates comments", async () => {
    const r = await pg("SELECT A.LOAN_ID FROM LOANS A, LOANS B, LOANS C, LOANS D", "sample", 5);
    expect([r.rows.length, r.truncated]).toEqual([5, true]);
    expect((await pgOk("-- 첫 줄\nSELECT 1 AS X; /* 둘째 */ SELECT ';' AS Y, 2 AS Y;")).rows).toEqual([[";", 2]]);
    expect((await pgOk("SELECT 1 --끝")).rows).toEqual([[1]]);
  });
  it("shows dates, booleans and numbers plainly", async () => {
    expect((await pgOk("SELECT DATE '2024-03-05', TRUE, COUNT(*), 7 / 2, 1.50 FROM LOANS")).rows).toEqual([["2024-03-05", "true", 120, 3, "1.50"]]);
  });
  it("never changes the data", async () => {
    for (const sql of ["DELETE FROM LOANS", "UPDATE BOOKS SET PRICE = 0", "DROP TABLE BOOKS", "INSERT INTO AUTHORS VALUES (99, 'a', 'b')", "CREATE TABLE X (A INT)", "COMMIT; DELETE FROM LOANS"]) {
      expect((await pg(sql)).error, sql).toMatch(/조회\(SELECT\) 전용/);
    }
    expect((await pgOk("SELECT COUNT(*) FROM LOANS")).rows[0][0]).toBe(120);
  });
  it("explains errors in Korean", async () => {
    const cases: [string, RegExp][] = [
      ["SELECT * FROM BOOKZ", /테이블 BOOKZ/],
      ["SELECT PRIZE FROM BOOKS", /열 prize/],
      ['SELECT * FROM MEMBERS WHERE CITY = "서울"', /열 서울.*작은따옴표/],
      ["SELECT B.TITLE FROM BOOKS", /별칭이나 테이블 b/],
      ["SELECT BOOK_ID FROM BOOKS JOIN LOANS ON BOOKS.BOOK_ID = LOANS.BOOK_ID", /열 book_id .*여러 테이블/],
      ["SELECT '가나다', BOOK_ID\nFROM BOOKS\nWHER PRICE > 1", /^3번째 줄/],
      ["SELECT 1;\n\nSELECT BOOK_ID\nFRM BOOKS", /^4번째 줄/],
      ["SELECT (1 + 2", /중간에 끝났어요/],
      ["SELECT NOPE(1)", /함수 NOPE/],
      ["SELECT YEAR(LOAN_DATE) FROM LOANS", /YEAR .*MySQL 함수.*EXTRACT/],
      ["SELECT IFNULL(PHONE, 'x') FROM MEMBERS", /COALESCE/],
      ["SELECT IF(1 > 0, 1, 2)", /CASE WHEN/],
      ["SELECT GROUP_CONCAT(NAME) FROM MEMBERS", /STRING_AGG/],
      ["SELECT * FROM BOOKS WHERE TITLE REGEXP 'a'", /~ 를 써요/],
      ["SELECT * FROM BOOKS LIMIT 5, 5", /LIMIT 10 OFFSET 5/],
      ["SELECT * FROM LOANS WHERE LOAN_DATE LIKE '2024%'", /범위로 비교/],
      ["SELECT SUM(GENDER = 'F') FROM MEMBERS", /FILTER/],
      ["SELECT CITY, COUNT(*) AS N FROM MEMBERS GROUP BY CITY HAVING N > 1", /HAVING 에서 못/],
      ["SELECT CITY, NAME FROM MEMBERS GROUP BY CITY", /GROUP BY 에 없어요/],
      ["SELECT * FROM BOOKS WHERE COUNT(*) > 1", /집계 함수/],
      ["SELECT * FROM BOOKS WHERE RANK() OVER (ORDER BY PRICE) = 1", /윈도 함수/],
      ["SELECT * FROM BOOKS WHERE PRICE = (SELECT PRICE FROM BOOKS)", /여러 행/],
      ["SELECT 1 / 0", /NULLIF/],
      ["SELECT COALESCE(RETURN_DATE, '미반납') FROM LOANS", /::TEXT/],
      ["SELECT 1 UNION ALL SELECT 1, 2", /열 개수/],
      ["SELECT 'a' ~ '('", /정규식/],
      ["", /실행할 쿼리/],
      ["-- only a comment", /실행할 쿼리/],
    ];
    for (const [sql, want] of cases) expect((await pg(sql)).error, sql).toMatch(want);
  });
});

const hasPython = spawnSync("python", ["--version"]).status === 0;

describe.skipIf(!hasPython)("sqlite fallback", () => {
  it("runs every reference answer with the same result", async () => {
    const dir = mkdtempSync(join(tmpdir(), "sql-"));
    writeFileSync(
      join(dir, "run.py"),
      `
import json, sqlite3, sys
sys.path.insert(0, sys.argv[1])
import sql_compat
con = sqlite3.connect(":memory:")
sql_compat.install(con)
con.executescript(open(sys.argv[2], encoding="utf-8").read())
out = []
for q in json.load(open(sys.argv[3], encoding="utf-8")):
    cur = con.execute(q.strip().rstrip(";"))
    out.append({"columns": [d[0] for d in cur.description], "rows": cur.fetchall(), "error": None})
print(json.dumps(out, ensure_ascii=False))
`,
    );
    writeFileSync(join(dir, "setup.sql"), setupSql("hidden"));
    writeFileSync(join(dir, "q.json"), JSON.stringify(PROBLEMS.map((p) => p.answer)));
    const res = spawnSync("python", ["-I", "-X", "utf8", join(dir, "run.py"), resolve(__dirname, "../public"), join(dir, "setup.sql"), join(dir, "q.json")], { encoding: "utf8", maxBuffer: 1e8 });
    expect(res.stderr).toBe("");
    const results = JSON.parse(res.stdout) as QueryResult[];
    for (const [i, p] of PROBLEMS.entries()) expect(compare(results[i], await ok(p.answer, "hidden"), p.ordered), p.id).toEqual({ ok: true });
  });
});
