import { describe, expect, it } from "vitest";
import { SQL_ANSWERS, rankedAnswers } from "./answers";
import { explainError } from "./engine";
import { SQL_PROBLEMS } from "./levels";
import { SQL_MOCK_PROBLEMS } from "./mockProblems";
import { SQL_TERMS, termsIn, usedTerms } from "./terms";
import { splitStatements, tokenizeSql } from "./tokenize";

const PROBLEMS = [...SQL_PROBLEMS, ...SQL_MOCK_PROBLEMS];
const kinds = (sql: string) =>
  tokenizeSql(sql)
    .filter((t) => t.kind !== "space")
    .map((t) => `${t.kind}:${t.text}`);

describe("ranked answers", () => {
  it("covers every problem, with the reference answer listed exactly once", () => {
    expect(Object.keys(SQL_ANSWERS).sort()).toEqual(PROBLEMS.map((p) => p.id).sort());
    for (const p of PROBLEMS) {
      const list = SQL_ANSWERS[p.id];
      expect(list.filter((a) => !a.sql).length, p.id).toBe(1);
      const all = rankedAnswers(p.id, p.answer);
      expect(new Set(all.map((a) => a.sql)).size, p.id).toBe(all.length);
      expect(new Set(all.map((a) => a.title)).size, p.id).toBe(all.length);
      for (const a of all) expect(a.why.length, `${p.id} ${a.title}`).toBeGreaterThan(20);
    }
  });

  it("puts REGEXP first for 2-4 and explains it", () => {
    const p = PROBLEMS.find((x) => x.id === "2-4")!;
    const all = rankedAnswers(p.id, p.answer);
    expect(all[0].sql).toContain("REGEXP '데이터|SQL|파이썬'");
    expect(usedTerms(all.map((a) => a.sql), p.level).fresh.map((t) => t.id)).toEqual(["regexp", "regexp-like"]);
  });
});

describe("grammar terms", () => {
  it("have unique ids and are found in their own example or usage", () => {
    expect(new Set(SQL_TERMS.map((t) => t.id)).size).toBe(SQL_TERMS.length);
    for (const t of SQL_TERMS) {
      const found = [t.example.sql, ...t.usage.map((u) => u.code)].some((q) => termsIn(q).some((x) => x.id === t.id));
      expect(found, t.id).toBe(true);
    }
  });
  it("does not confuse look-alikes", () => {
    const ids = (q: string) => termsIn(q).map((t) => t.id);
    expect(ids("SELECT 1 FROM A LEFT JOIN B ON A.X = B.X")).toEqual(["left-join"]);
    expect(ids("SELECT IFNULL(X, 'LIKE REGEXP') FROM A")).toEqual(["ifnull"]);
    expect(ids("SELECT SUM(PRICE) FROM A")).toEqual([]);
    expect(ids("SELECT SUM(CASE WHEN X = 1 THEN 1 ELSE 0 END) FROM A")).toEqual(["case"]);
    expect(ids("SELECT DENSE_RANK() OVER (ORDER BY X) FROM A")).toEqual(["rank"]);
  });
});

describe("tokenizer", () => {
  it("gives back the input unchanged", () => {
    for (const s of [...PROBLEMS.flatMap((p) => rankedAnswers(p.id, p.answer).map((a) => a.sql)), "SELECT 'it''s \\' ok', `a b`, 1.5e3, @x := 2 /* c", "'열린 문자열\nSELECT", ""])
      expect(tokenizeSql(s).map((t) => t.text).join("")).toBe(s);
  });
  it("tells keywords, functions and names apart", () => {
    expect(kinds("SELECT LEFT(NAME, 1) FROM A LEFT JOIN B")).toEqual(["keyword:SELECT", "function:LEFT", "op:(", "ident:NAME", "op:,", "number:1", "op:)", "keyword:FROM", "ident:A", "keyword:LEFT", "keyword:JOIN", "ident:B"]);
    expect(kinds("MONTH(D) AS MONTH -- 달")).toEqual(["function:MONTH", "op:(", "ident:D", "op:)", "keyword:AS", "ident:MONTH", "comment:-- 달"]);
    expect(kinds("A, ROUND(B)")).toContain("function:ROUND");
    expect(kinds("INTERVAL 1 MONTH")).toEqual(["keyword:INTERVAL", "number:1", "keyword:MONTH"]);
  });
  it("splits statements outside strings and comments, keeping start lines", () => {
    expect(splitStatements("SELECT ';'; -- a;b\n\nSELECT 2\n;")).toEqual([
      { text: "SELECT ';'", line: 0 },
      { text: "-- a;b\n\nSELECT 2", line: 0 },
    ]);
    expect(splitStatements(" ;; -- x")).toEqual([]);
  });
});

describe("error messages", () => {
  it("adds a Korean explanation and the script line", () => {
    const raw = "You have an error in your SQL syntax; check the manual that corresponds to your MariaDB server version for the right syntax to use near 'FRM BOOKS' at line 2";
    expect(explainError(raw, 3)).toMatch(/^5번째 줄 "FRM BOOKS"/);
    expect(explainError("something new")).toBe("something new");
  });
});
