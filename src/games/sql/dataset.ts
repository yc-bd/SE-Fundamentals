/**
 * The SQL game's practice database: a small neighbourhood library.
 *
 * Two variants are generated from fixed seeds:
 * - "sample": the tables the learner sees and runs queries on.
 * - "hidden": a larger, different set used only when grading, so a query
 *   that hard-codes the sample answer does not pass.
 * Generation is deterministic, so the same SQL text is produced everywhere
 * (browser, unit tests, scripts/verify-sql.check.ts).
 */
import { rng } from "../algo/util";

export type Cell = string | number | null;

export interface Column {
  name: string;
  type: "INT" | "VARCHAR(100)" | "DATE";
  desc: string;
}

export interface Table {
  name: string;
  desc: string;
  columns: Column[];
  rows: Cell[][];
}

export type Variant = "sample" | "hidden";

const SURNAMES = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오"];
const GIVEN = ["민준", "서연", "도윤", "하은", "지호", "수아", "예준", "지우", "시우", "하린", "주원", "유나", "건우", "서윤", "현우", "채원", "우진", "소율", "선우", "다은"];
const CITIES = ["서울", "부산", "대구", "인천", "광주", "대전"];
const CATEGORIES = ["소설", "과학", "역사", "경제", "IT", "만화"];
const COUNTRIES = ["한국", "미국", "일본", "영국", "프랑스"];
const AUTHOR_FIRST = ["한", "서", "윤", "문", "백", "류", "남", "송", "Kim", "Lee", "Park", "Mori", "Smith", "Brown", "Martin"];
const AUTHOR_LAST = ["지안", "다온", "태오", "Lena", "Owen", "Hana", "Yuki", "Noah", "Emma", "Leo"];
const ADJ = ["밤의", "작은", "푸른", "느린", "숨은", "처음 만나는", "모두의", "다정한", "거꾸로 읽는", "한 권으로 끝내는"];
const NOUN: Record<string, string[]> = {
  소설: ["정원", "기차", "편지", "바다", "도서관", "고양이"],
  과학: ["우주", "원자", "뇌과학", "진화", "빛", "기후"],
  역사: ["조선사", "로마", "실크로드", "근대사", "세계사", "왕국"],
  경제: ["돈의 흐름", "투자", "시장", "경제학", "회계", "부의 법칙"],
  IT: ["데이터베이스", "파이썬", "알고리즘", "SQL", "네트워크", "데이터 분석"],
  만화: ["모험", "요리왕", "탐정", "학교생활", "용사", "우주선"],
};

const pad = (n: number) => String(n).padStart(2, "0");
const date = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Adds days to a 2024 date, may spill into 2025 (enough for loans). */
function addDays(s: string, n: number) {
  const t = new Date(`${s}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

function generate(variant: Variant): Table[] {
  const big = variant === "hidden";
  const r = rng(big ? 20240917 : 7);
  const nMembers = big ? 46 : 30;
  const nAuthors = big ? 15 : 12;
  const nBooks = big ? 58 : 40;
  const nLoans = big ? 190 : 120;

  const members: Cell[][] = [];
  const usedNames = new Set<string>();
  for (let id = 1; id <= nMembers; id++) {
    let name = "";
    do name = r.pick(SURNAMES) + r.pick(GIVEN);
    while (usedNames.has(name) && usedNames.size < SURNAMES.length * GIVEN.length);
    usedNames.add(name);
    const year = r.int(2019, 2024);
    const phone = r.next() < 0.22 ? null : `010-${r.int(1000, 9999)}-${r.int(1000, 9999)}`;
    members.push([id, name, r.pick(["M", "F"]), r.int(1965, 2008), r.pick(big ? [...CITIES, "수원", "제주"] : CITIES), date(year, r.int(1, 12), r.int(1, 28)), phone]);
  }

  const authors: Cell[][] = [];
  for (let id = 1; id <= nAuthors; id++) {
    authors.push([id, `${r.pick(AUTHOR_FIRST)} ${r.pick(AUTHOR_LAST)}`, r.pick(COUNTRIES)]);
  }

  const books: Cell[][] = [];
  // The last two authors never get a book (LEFT JOIN practice).
  for (let id = 1; id <= nBooks; id++) {
    const cat = r.pick(CATEGORIES);
    const title = `${r.pick(ADJ)} ${r.pick(NOUN[cat])}`;
    books.push([id, title, cat, r.int(1, nAuthors - 2), r.int(16, 76) * 500, date(r.int(2005, 2024), r.int(1, 12), r.int(1, 28))]);
  }

  const loans: Cell[][] = [];
  // Members and books near the end are never borrowed (anti-join practice).
  const activeMembers = Math.floor(nMembers * 0.85);
  const activeBooks = Math.floor(nBooks * 0.85);
  const raw: { m: number; b: number; d: string }[] = [];
  for (let i = 0; i < nLoans; i++) {
    const month = r.int(1, 12);
    raw.push({ m: r.int(1, activeMembers), b: r.int(1, activeBooks), d: date(2024, month, r.int(1, DAYS[month - 1])) });
  }
  raw.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.m - b.m));
  raw.forEach((x, i) => {
    const roll = r.next();
    // ~12% still out (NULL), ~20% late (more than 14 days), rest on time.
    const ret = roll < 0.12 ? null : addDays(x.d, roll < 0.32 ? r.int(15, 40) : r.int(1, 14));
    loans.push([i + 1, x.m, x.b, x.d, ret]);
  });

  return [
    {
      name: "MEMBERS",
      desc: "도서관 회원",
      columns: [
        { name: "MEMBER_ID", type: "INT", desc: "회원 번호 (기본 키)" },
        { name: "NAME", type: "VARCHAR(100)", desc: "이름" },
        { name: "GENDER", type: "VARCHAR(100)", desc: "성별 'M' 또는 'F'" },
        { name: "BIRTH_YEAR", type: "INT", desc: "태어난 해" },
        { name: "CITY", type: "VARCHAR(100)", desc: "사는 도시" },
        { name: "JOINED_AT", type: "DATE", desc: "가입일 'YYYY-MM-DD'" },
        { name: "PHONE", type: "VARCHAR(100)", desc: "연락처, 없으면 NULL" },
      ],
      rows: members,
    },
    {
      name: "AUTHORS",
      desc: "작가",
      columns: [
        { name: "AUTHOR_ID", type: "INT", desc: "작가 번호 (기본 키)" },
        { name: "AUTHOR_NAME", type: "VARCHAR(100)", desc: "작가 이름" },
        { name: "COUNTRY", type: "VARCHAR(100)", desc: "국적" },
      ],
      rows: authors,
    },
    {
      name: "BOOKS",
      desc: "책",
      columns: [
        { name: "BOOK_ID", type: "INT", desc: "책 번호 (기본 키)" },
        { name: "TITLE", type: "VARCHAR(100)", desc: "제목 (같은 제목이 있을 수 있음)" },
        { name: "CATEGORY", type: "VARCHAR(100)", desc: "분야: 소설·과학·역사·경제·IT·만화" },
        { name: "AUTHOR_ID", type: "INT", desc: "작가 번호 (AUTHORS 참조)" },
        { name: "PRICE", type: "INT", desc: "가격(원)" },
        { name: "PUBLISHED_AT", type: "DATE", desc: "출간일 'YYYY-MM-DD'" },
      ],
      rows: books,
    },
    {
      name: "LOANS",
      desc: "2024년 대출 기록",
      columns: [
        { name: "LOAN_ID", type: "INT", desc: "대출 번호 (기본 키)" },
        { name: "MEMBER_ID", type: "INT", desc: "빌린 회원 (MEMBERS 참조)" },
        { name: "BOOK_ID", type: "INT", desc: "빌린 책 (BOOKS 참조)" },
        { name: "LOAN_DATE", type: "DATE", desc: "빌린 날 'YYYY-MM-DD'" },
        { name: "RETURN_DATE", type: "DATE", desc: "반납일, 아직 안 돌려줬으면 NULL" },
      ],
      rows: loans,
    },
  ];
}

const cache = new Map<Variant, Table[]>();

export function tables(variant: Variant = "sample"): Table[] {
  let t = cache.get(variant);
  if (!t) {
    t = generate(variant);
    cache.set(variant, t);
  }
  return t;
}

const lit = (v: Cell) => (v === null ? "NULL" : typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`);

/**
 * Statements that create and fill the database (MySQL column types; SQLite,
 * the fallback engine, accepts them too). `reverse` inserts rows in reverse
 * order: a correct answer must not depend on insertion order (used by the
 * verifier to catch ORDER BY ties that are not broken).
 */
export function setupStatements(variant: Variant = "sample", reverse = false): string[] {
  return tables(variant).flatMap((t) => {
    const cols = t.columns.map((c, i) => `${c.name} ${c.type}${i === 0 ? " PRIMARY KEY" : ""}`).join(", ");
    const rows = reverse ? [...t.rows].reverse() : t.rows;
    const values = rows.map((row) => `(${row.map(lit).join(", ")})`).join(",\n");
    return [`CREATE TABLE ${t.name} (${cols})`, `INSERT INTO ${t.name} VALUES\n${values}`];
  });
}

export const setupSql = (variant: Variant = "sample", reverse = false) =>
  setupStatements(variant, reverse)
    .map((s) => `${s};`)
    .join("\n");
