import { describe, expect, it } from "vitest";
import { rankedAnswers } from "./answers";
import { answersIn, levelIn, problemIn, sheetIn, termsOf, usedTermsIn, vizIn } from "./content";
import { explainPgError } from "./enginePg";
import { SQL_LEVELS, SQL_PROBLEMS } from "./levels";
import { SQL_MOCK_PROBLEMS } from "./mockProblems";
import { stalePatches, toPostgres } from "./postgres";
import { PG_TERMS, staleSheetPatches } from "./postgresSheet";
import { termsIn, SQL_TERMS } from "./terms";
import { splitStatements, tokenizeSql } from "./tokenize";

const PROBLEMS = [...SQL_PROBLEMS, ...SQL_MOCK_PROBLEMS];
/** Words that do not exist, or mean something else, in PostgreSQL. */
const MYSQL_ONLY = /MySQL|MariaDB|IFNULL|DATE_FORMAT|DATEDIFF|DATE_ADD|DATE_SUB|REGEXP(?!_)|GROUP_CONCAT|SEPARATOR|TRUNCATE|INSTR|\bELT\b|\bDIV\b|<=>|(?<![A-Z_])(YEAR|MONTH|DAY|QUARTER|IF)\(|별칭을 쓸 수 있어 |%Y|%m/;

/** Every string inside a value, with where it was found. */
function strings(v: unknown, path: string): [string, string][] {
  if (typeof v === "string") return [[path, v]];
  if (v instanceof RegExp || v === null || typeof v !== "object") return [];
  return Object.entries(v).flatMap(([k, x]) => strings(x, `${path}.${k}`));
}

describe("toPostgres", () => {
  it("rewrites calls with nested arguments, also inside a sentence", () => {
    expect(toPostgres("ROUND(AVG(DATEDIFF(L.RETURN_DATE, L.LOAN_DATE)), 1)")).toBe("ROUND(AVG(L.RETURN_DATE - L.LOAN_DATE), 1)");
    expect(toPostgres("달은 MONTH(LOAN_DATE) 로 꺼내고 IFNULL(PHONE, 'a, (b')")).toBe("달은 EXTRACT(MONTH FROM LOAN_DATE) 로 꺼내고 COALESCE(PHONE, 'a, (b')");
    expect(toPostgres("DATE_FORMAT(D, '%Y년 %m월')")).toBe(`TO_CHAR(D, 'YYYY"년" MM"월"')`);
    expect(toPostgres("COUNT(IF(X IS NULL, 1, NULL)) + SUM(GENDER = 'M')")).toBe("COUNT(*) FILTER (WHERE X IS NULL) + COUNT(*) FILTER (WHERE GENDER = 'M')");
    expect(toPostgres("INSERT(PHONE, 5, 4, '****')")).toBe("OVERLAY(PHONE PLACING '****' FROM 5 FOR 4)");
  });
  it("leaves other text alone", () => {
    for (const s of ["SELECT MONTH + 1 FROM MONTHS", "SUM(CASE WHEN X = 1 THEN 1 ELSE 0 END)", "닫히지 않은 MONTH(", "NULLIF(A, 0)"]) expect(toPostgres(s)).toBe(s);
  });
});

describe("PostgreSQL edition", () => {
  const everything = [
    ...SQL_LEVELS.flatMap((l) => strings(levelIn(l, "postgres"), `level ${l.level}`)),
    ...PROBLEMS.flatMap((p) => [
      ...strings({ ...problemIn(p, "postgres"), practice: null }, p.id),
      ...answersIn(p, "postgres").flatMap((a) => strings(a, `${p.id} ${a.title}`)),
    ]),
    ...strings(sheetIn("postgres"), "sheet"),
    ...strings(PG_TERMS, "terms"),
    ...SQL_LEVELS.flatMap((l) => strings(vizIn(l.level, "postgres"), `viz ${l.level}`)),
  ];
  it("has no MySQL-only words left, except where it warns about MySQL", () => {
    const left = everything.filter(([, s]) => MYSQL_ONLY.test(s) && !/MySQL 표기는 안 되고|ILIKE '%sql%'/.test(s));
    expect(left).toEqual([]);
  });
  it("keeps the MySQL text untouched", () => {
    for (const p of PROBLEMS) {
      expect(problemIn(p, "mysql")).toBe(p);
      expect(answersIn(p, "mysql")).toEqual(rankedAnswers(p.id, p.answer));
    }
  });
  it("lists different answers with different titles", () => {
    for (const p of PROBLEMS) {
      const all = answersIn(p, "postgres");
      expect(new Set(all.map((a) => a.sql)).size, p.id).toBe(all.length);
      expect(new Set(all.map((a) => a.title)).size, p.id).toBe(all.length);
    }
  });
  it("patches only things that exist", () => {
    const titles = (id: string) => {
      const p = PROBLEMS.find((x) => x.id === id);
      return p ? rankedAnswers(p.id, p.answer).map((a) => a.title) : null;
    };
    expect(stalePatches(titles)).toEqual([]);
    expect(staleSheetPatches()).toEqual([]);
  });
  it("explains the grammar of its own answers", () => {
    expect(new Set(PG_TERMS.map((t) => t.id)).size).toBe(PG_TERMS.length);
    for (const t of PG_TERMS) {
      const found = [t.example.sql, ...t.usage.map((u) => u.code)].some((q) => termsIn(q, PG_TERMS, "postgres").some((x) => x.id === t.id));
      expect(found, t.id).toBe(true);
    }
    const ids = (id: string) => {
      const p = PROBLEMS.find((x) => x.id === id)!;
      const t = usedTermsIn(answersIn(p, "postgres").map((a) => a.sql), p.level, "postgres");
      return [...t.fresh, ...t.known].map((x) => x.id);
    };
    expect(ids("2-4")).toContain("regexp");
    expect(ids("4-2")).toEqual(expect.arrayContaining(["datediff", "date-trunc", "case"]));
    expect(ids("8-2")).toContain("sum-bool");
    expect(ids("10-3")).toContain("array");
    expect(termsOf("mysql")).toBe(SQL_TERMS);
  });
});

describe("PostgreSQL tokenizer", () => {
  const kinds = (s: string) => tokenizeSql(s, "postgres").filter((t) => t.kind !== "space").map((t) => `${t.kind}:${t.text}`);
  it("gives back the input unchanged", () => {
    for (const s of [...PROBLEMS.flatMap((p) => answersIn(p, "postgres").map((a) => a.sql)), `SELECT '\\', "a b", x::TEXT, $$a;b$$ --c\n!~* ~* /* d`, "'열린", ""])
      expect(tokenizeSql(s, "postgres").map((t) => t.text).join("")).toBe(s);
  });
  it("reads names, casts and operators the PostgreSQL way", () => {
    expect(kinds(`"도시"::TEXT !~ '\\'`)).toEqual(['ident:"도시"', "op:::", "ident:TEXT", "op:!~", "string:'\\'"]);
    expect(kinds("COUNT(*) FILTER (WHERE X) --끝")).toContain("keyword:FILTER");
    expect(splitStatements("SELECT ';' --a;b\n; SELECT $$;$$", "postgres").map((x) => x.text)).toEqual(["SELECT ';' --a;b", "SELECT $$;$$"]);
  });
});

describe("PostgreSQL error messages", () => {
  it("puts the line and a Korean explanation first", () => {
    expect(explainPgError('syntax error at or near "FRM"', "42601", 5, "FRM BOOKS")).toMatch(/^5번째 줄: "FRM" 근처/);
    expect(explainPgError("something new", "XX000", null)).toBe("something new");
  });
});
