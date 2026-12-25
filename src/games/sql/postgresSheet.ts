/**
 * PostgreSQL edition of the cheatsheet (cheatsheet.ts) and the grammar
 * dictionary (terms.ts): the MySQL text rewritten by toPostgres(), with the
 * rows that differ replaced here. Every example runs on PostgreSQL in
 * scripts/verify-sql.check.ts.
 */
import { ORDER_RULES, SQL_CHAPTERS, SUBMIT_CHECKLIST, type SqlCheatChapter, type SqlCheatExample, type SqlCheatRow, type SqlFunc } from "./cheatsheet";
import { toPostgres } from "./postgres";
import { NEVER, SQL_TERMS, type SqlTerm } from "./terms";

const PG = "PostgreSQL";

interface ChapterPatch {
  /** By `code` of the MySQL row; an empty list drops it, several add rows. */
  rows?: Record<string, SqlCheatRow[]>;
  /** By the first words of the tip. */
  tips?: Record<string, string>;
  /** Replacement query by example title. */
  examples?: Record<string, string>;
  /** Extra examples at the end. */
  more?: SqlCheatExample[];
}

const CHAPTER_PATCH: Record<string, ChapterPatch> = {
  "lv-1": {
    tips: { "문자열 비교는 대소문자를": "글자 비교는 영어 대소문자를 구분해요. 'it' = 'IT' 는 거짓이에요. 구분하지 않으려면 LOWER(열) = 'it' 처럼 맞춰요." },
  },
  "lv-2": {
    rows: {
      "LIMIT 3": [{ code: "LIMIT 3", desc: "앞에서 3행" }],
      "LIMIT 5 OFFSET 10\nLIMIT 10, 5": [{ code: "LIMIT 5 OFFSET 10", desc: "10행을 건너뛰고 11번째부터 5행" }],
      "WHERE NAME LIKE '김_'": [
        { code: "WHERE NAME LIKE '김_'", desc: "_ = 정확히 한 글자" },
        { code: "WHERE TITLE ILIKE '%sql%'", desc: "영어 대소문자를 구분하지 않는 LIKE", tag: PG },
      ],
      "ORDER BY PHONE IS NULL, PHONE": [{ code: "ORDER BY PRICE DESC NULLS LAST", desc: "NULL을 맨 뒤로. ASC에서는 원래 맨 뒤, DESC에서는 맨 앞에 와요", tag: PG }],
    },
  },
  "lv-3": {
    tips: { "WHERE와 HAVING 둘 다": "WHERE와 HAVING 둘 다 쓸 수 있으면 WHERE가 먼저 행을 줄여서 빨라요. HAVING에서는 별칭을 못 쓰니 COUNT(*)를 다시 적어요." },
  },
  "lv-4": {
    rows: {
      "YEAR(d) · MONTH(d) · DAY(d)": [
        { code: "EXTRACT(YEAR FROM d)\nEXTRACT(MONTH FROM d)", desc: "날짜에서 숫자 꺼내기 (DAY · QUARTER · DOW 도 됨)" },
        { code: "DATE_TRUNC('month', d)", desc: "그 달의 1일로 맞추기. 연-월로 묶을 때", tag: PG },
      ],
      "DATE_FORMAT(d, '%Y-%m-%d')": [{ code: "TO_CHAR(d, 'YYYY-MM-DD')", desc: "날짜를 문자열로. 출력 형식 맞출 때 필수", tag: PG }],
      "DATEDIFF(끝, 시작)": [{ code: "RETURN_DATE - LOAN_DATE", desc: "DATE끼리 빼면 며칠 차이. 대여 기간은 + 1 하는지 확인", tag: PG }],
      "d BETWEEN '2024-01-01' AND '2024-03-31'": [{ code: "d BETWEEN '2024-01-01' AND '2024-03-31'", desc: "날짜 범위 (DATE 열). TIMESTAMP 열이면 끝날 0시 이후가 빠져요", tag: "주의" }],
      "IFNULL(PHONE, '없음')\nCOALESCE(a, b, c)": [{ code: "COALESCE(PHONE, '없음')\nCOALESCE(RETURN_DATE::TEXT, '미반납')", desc: "첫 번째 NULL 아닌 값. 자료형이 같아야 해서 날짜는 ::TEXT로 바꿔요" }],
      "IF(조건, 참일 때, 거짓일 때)": [{ code: "x::INTEGER · x::NUMERIC · x::TEXT", desc: "형 바꾸기 (CAST(x AS 형)과 같음)", tag: PG }],
      "ROUND(x, 1) · TRUNCATE(x, 1)\nCEIL(x) · FLOOR(x) · ABS(x)": [{ code: "ROUND(x, 1) · TRUNC(x, 1)\nCEIL(x) · FLOOR(x) · ABS(x)", desc: "반올림 · 버림 · 올림 · 내림 · 절댓값" }],
      "CONCAT(a, '-', b)": [{ code: "a || '-' || b · CONCAT(a, '-', b)", desc: "문자열 잇기. ||는 하나라도 NULL이면 NULL, CONCAT은 NULL을 빈 글자로" }],
      "LENGTH(s) · CHAR_LENGTH(s)": [{ code: "LENGTH(s)", desc: "글자 수 (한글도 한 글자에 1)" }],
    },
    tips: {
      "DATE_FORMAT 형식": "TO_CHAR 형식: YYYY 2024, YY 24, MM 01, DD 05, HH24 시(24), MI 분, SS 초. 월(MM)과 분(MI)을 헷갈리지 말아요. 앞의 0을 빼려면 FMMM처럼 FM을 붙여요.",
      "MySQL에서 7 / 2": "정수끼리 나누면 몫만 남아요. 7 / 2 = 3이고, 소수가 필요하면 7 / 2.0으로 써요. 0으로 나누면 오류라서 NULLIF(b, 0)으로 막아요.",
      "'~월별'이면": "'~월별'이면 EXTRACT(MONTH FROM d)로 묶고, '~년 ~월별'이면 TO_CHAR(d, 'YYYY-MM')으로 묶어야 연도가 섞이지 않아요.",
    },
    examples: {
      "대여 기간(일)과 반납 상태":
        "SELECT LOAN_ID,\n       TO_CHAR(LOAN_DATE, 'MM/DD') AS LOANED,\n       COALESCE(RETURN_DATE::TEXT, '미반납') AS RETURNED,\n       RETURN_DATE - LOAN_DATE AS DAYS\nFROM LOANS\nORDER BY LOAN_ID\nLIMIT 8;",
    },
  },
  "lv-5": {
    tips: { "RIGHT JOIN은": "RIGHT JOIN은 테이블 순서를 바꾼 LEFT JOIN으로 쓰면 읽기 쉬워요. 양쪽을 다 남기려면 FULL OUTER JOIN을 써요. PostgreSQL에는 있어요." },
  },
  "lv-6": {
    rows: { "FROM (SELECT …) AS T": [{ code: "FROM (SELECT …) AS T", desc: "인라인 뷰: 결과를 테이블처럼. 별칭을 붙이는 습관을 들여요" }] },
  },
  "lv-7": {
    tips: { "윈도 함수는 MySQL 8.0부터": "PostgreSQL에는 '그룹마다 첫 한 행'만 뽑는 SELECT DISTINCT ON (그룹) … ORDER BY 그룹, 기준도 있어요. ROW_NUMBER() = 1과 같은 결과예요." },
    more: [
      {
        title: "DISTINCT ON: 분야별 가장 비싼 책 1권씩",
        sql: "SELECT DISTINCT ON (CATEGORY) CATEGORY, TITLE, PRICE\nFROM BOOKS\nORDER BY CATEGORY, PRICE DESC, BOOK_ID;",
      },
    ],
  },
  "lv-8": {
    rows: {
      "SUM(GENDER = 'F')": [
        { code: "COUNT(*) FILTER (WHERE GENDER = 'F')", desc: "조건에 맞는 행만 세기. SUM · AVG 뒤에도 붙어요", tag: PG },
      ],
    },
    tips: { "비율을 %로": "비율을 %로: ROUND(100.0 * COUNT(*) FILTER (WHERE …) / COUNT(*), 1). 100.0을 먼저 곱하지 않으면 정수 나눗셈이라 0이 나와요." },
    more: [
      {
        title: "같은 피벗을 FILTER로",
        sql: "SELECT CITY,\n       COUNT(*) FILTER (WHERE GENDER = 'M') AS MALE,\n       COUNT(*) FILTER (WHERE GENDER = 'F') AS FEMALE,\n       COUNT(*) AS TOTAL\nFROM MEMBERS\nGROUP BY CITY\nORDER BY TOTAL DESC, CITY;",
      },
    ],
  },
  "lv-9": {
    rows: {
      "GROUP_CONCAT(TITLE ORDER BY TITLE SEPARATOR ', ')": [{ code: "STRING_AGG(TITLE, ', ' ORDER BY TITLE)", desc: "그룹 안 문자열 합치기", tag: PG }],
      "DATE_ADD(d, INTERVAL 7 DAY)\nDATE_SUB(d, INTERVAL 1 MONTH)": [{ code: "d + 7\nd - INTERVAL '1 month'", desc: "날짜 더하기 · 빼기. INTERVAL을 쓰면 결과에 시각이 붙어요", tag: PG }],
      "LPAD(ID, 5, '0')": [{ code: "LPAD(ID::TEXT, 5, '0')", desc: "왼쪽 채우기 (00042). 숫자는 글자로 바꿔서", tag: PG }],
      "SUBSTRING_INDEX(EMAIL, '@', -1)": [{ code: "SPLIT_PART(EMAIL, '@', 2)", desc: "구분자로 나눈 n번째 조각 (도메인)", tag: PG }],
      "INSTR(s, '-') · LOCATE('-', s)": [{ code: "STRPOS(s, '-') · POSITION('-' IN s)", desc: "문자 위치 (없으면 0)" }],
      "WHERE d >= '2024-03-01' AND d < '2024-04-01'": [{ code: "WHERE d >= '2024-03-01' AND d < '2024-04-01'", desc: "한 달 범위는 반열린 구간이 가장 안전 (TIMESTAMP도 OK)" }],
    },
    examples: {
      "회원별 빌린 분야 목록":
        "SELECT M.NAME, STRING_AGG(DISTINCT B.CATEGORY, ', ' ORDER BY B.CATEGORY) AS CATEGORIES\nFROM LOANS L\nJOIN MEMBERS M ON M.MEMBER_ID = L.MEMBER_ID\nJOIN BOOKS B ON B.BOOK_ID = L.BOOK_ID\nGROUP BY M.MEMBER_ID, M.NAME\nORDER BY M.MEMBER_ID\nLIMIT 8;",
    },
  },
  "lv-10": {
    rows: {
      "COALESCE(T.CNT, 0)": [
        { code: "COALESCE(T.CNT, 0)", desc: "빈 칸을 0으로" },
        { code: "SELECT N FROM GENERATE_SERIES(0, 23) AS N", desc: "숫자표를 한 줄로. 재귀 없이 0~23", tag: PG },
      ],
    },
    tips: { "MySQL은 8.0부터": "PostgreSQL에는 GENERATE_SERIES(1, 12)가 있어 재귀 없이도 번호표를 만들어요. 다른 데이터베이스에서도 통하는 WITH RECURSIVE도 익혀 두세요." },
    more: [
      {
        title: "GENERATE_SERIES로 1~12월 채우기",
        sql: "SELECT MON AS MONTH, COUNT(L.LOAN_ID) AS LOANS\nFROM GENERATE_SERIES(1, 12) AS MON\nLEFT JOIN LOANS L ON EXTRACT(MONTH FROM L.LOAN_DATE) = MON\nGROUP BY MON\nORDER BY MON;",
      },
    ],
  },
};

export const PG_CHAPTERS: SqlCheatChapter[] = SQL_CHAPTERS.map((c) => {
  const p = CHAPTER_PATCH[c.id] ?? {};
  const tip = (t: string) => Object.entries(p.tips ?? {}).find(([start]) => t.startsWith(start))?.[1] ?? toPostgres(t);
  return {
    ...c,
    summary: toPostgres(c.summary),
    rows: c.rows.flatMap((r) => p.rows?.[r.code] ?? [{ ...r, code: toPostgres(r.code), desc: toPostgres(r.desc) }]),
    tips: c.tips.map(tip),
    examples: [...c.examples.map((e) => ({ ...e, sql: p.examples?.[e.title] ?? toPostgres(e.sql) })), ...(p.more ?? [])],
  };
});

/** Keys of the patches above that match nothing any more (checked by dialect.test.ts). */
export function staleSheetPatches(): string[] {
  return Object.entries(CHAPTER_PATCH).flatMap(([id, p]) => {
    const c = SQL_CHAPTERS.find((x) => x.id === id);
    if (!c) return [id];
    return [
      ...Object.keys(p.rows ?? {}).filter((k) => !c.rows.some((r) => r.code === k)),
      ...Object.keys(p.tips ?? {}).filter((k) => !c.tips.some((t) => t.startsWith(k))),
      ...Object.keys(p.examples ?? {}).filter((k) => !c.examples.some((e) => e.title === k)),
    ].map((k) => `${id}: ${k}`);
  });
}

export const PG_ORDER_RULES = ORDER_RULES.map((r) => {
  if (r.rule.startsWith("ORDER BY에서는")) return { ...r, why: `${r.why} 다만 별칭끼리 계산한 식(A - B)은 안 되고 별칭 하나만 돼요.` };
  if (r.rule.startsWith("GROUP BY 뒤")) return { ...r, why: "그룹마다 한 행이 나오니 묶지 않은 열은 값이 여러 개예요. PostgreSQL은 이런 쿼리를 오류로 막아요." };
  return r;
});

export const PG_CHECKLIST = SUBMIT_CHECKLIST.map((s) => s.replace("DATE_FORMAT '%Y-%m-%d'", "TO_CHAR 'YYYY-MM-DD'").replace("TRUNCATE", "TRUNC"));

/** PostgreSQL function dictionary, by kind. */
export const PG_FUNCS: { group: string; items: SqlFunc[] }[] = [
  {
    group: "NULL 처리",
    items: [
      { fn: "COALESCE(a, b, …)", desc: "처음으로 NULL이 아닌 값. 자료형이 같아야 해요", ex: "COALESCE(NULL, '없음')", out: "'없음'", top: true },
      { fn: "NULLIF(a, b)", desc: "a = b면 NULL, 아니면 a. 0으로 나누기 오류 방지", ex: "10 / NULLIF(0, 0)", out: "NULL", top: true },
      { fn: "x IS NULL / IS NOT NULL", desc: "WHERE · CASE 안의 NULL 검사", ex: "CASE WHEN PHONE IS NULL THEN 'N' ELSE 'Y' END", out: "'N' 또는 'Y'", top: true },
      { fn: "a IS NOT DISTINCT FROM b", desc: "NULL끼리도 같다고 보는 비교", ex: "NULL IS NOT DISTINCT FROM NULL", out: "'true'" },
    ],
  },
  {
    group: "조건",
    items: [
      { fn: "CASE WHEN … THEN … ELSE … END", desc: "여러 갈래 분기 (표준 SQL)", ex: "CASE WHEN 85 >= 90 THEN 'A' WHEN 85 >= 80 THEN 'B' END", out: "'B'", top: true },
      { fn: "CASE x WHEN 1 THEN … END", desc: "값 비교형 CASE", ex: "CASE 'M' WHEN 'M' THEN '남' ELSE '여' END", out: "'남'" },
      { fn: "GREATEST(a, b, …) · LEAST(…)", desc: "여러 값 중 최대 · 최소 (행 안에서). NULL은 무시", ex: "GREATEST(3, 9, 5)", out: "9" },
    ],
  },
  {
    group: "날짜 · 시간",
    items: [
      { fn: "TO_CHAR(d, 형식)", desc: "날짜 → 문자열. YYYY MM DD HH24 MI SS", ex: "TO_CHAR(TIMESTAMP '2024-03-05 14:07:00', 'YYYY-MM-DD')", out: "'2024-03-05'", top: true },
      { fn: "EXTRACT(YEAR · MONTH · DAY FROM d)", desc: "연 · 월 · 일 숫자", ex: "EXTRACT(MONTH FROM DATE '2024-03-05')", out: "3", top: true },
      { fn: "EXTRACT(HOUR · MINUTE FROM t)", desc: "시 · 분", ex: "EXTRACT(HOUR FROM TIMESTAMP '2024-03-05 14:07:00')", out: "14", top: true },
      { fn: "EXTRACT(QUARTER · DOW FROM d)", desc: "분기 1~4 · 요일 (일=0 … 토=6)", ex: "EXTRACT(DOW FROM DATE '2024-03-03')", out: "0" },
      { fn: "끝 - 시작", desc: "DATE끼리 빼면 날짜 차이(일)", ex: "DATE '2024-03-10' - DATE '2024-03-01'", out: "9", top: true },
      { fn: "d + n", desc: "DATE에 n일 더하기", ex: "DATE '2024-02-20' + 14", out: "'2024-03-05'", top: true },
      { fn: "d + INTERVAL 'n 단위'", desc: "달 · 시간 더하기. 결과는 TIMESTAMP라 ::DATE로 되돌려요", ex: "(DATE '2024-01-31' + INTERVAL '1 month')::DATE", out: "'2024-02-29'", top: true },
      { fn: "DATE_TRUNC(단위, d)", desc: "달 · 주 · 시의 시작으로 맞추기", ex: "DATE_TRUNC('month', DATE '2024-03-17')::DATE", out: "'2024-03-01'", top: true },
      { fn: "AGE(끝, 시작)", desc: "몇 년 몇 달 며칠인지 기간으로", ex: "AGE(DATE '2024-04-14', DATE '2024-01-15')", out: "'2 mons 30 days'" },
      { fn: "CURRENT_DATE · NOW()", desc: "오늘 날짜 · 지금 시각", ex: "CURRENT_DATE", out: "'2026-12-23' (실행한 날)" },
      { fn: "t::DATE", desc: "TIMESTAMP에서 날짜만", ex: "(TIMESTAMP '2024-03-05 14:07:00')::DATE", out: "'2024-03-05'", top: true },
      { fn: "TO_DATE(s, 형식)", desc: "문자열 → 날짜", ex: "TO_DATE('05/03/2024', 'DD/MM/YYYY')", out: "'2024-03-05'" },
    ],
  },
  {
    group: "문자열",
    items: [
      { fn: "a || b", desc: "잇기. 하나라도 NULL이면 NULL", ex: "'SQL' || '-' || 101", out: "'SQL-101'", top: true },
      { fn: "CONCAT(a, b, …)", desc: "잇기. NULL은 빈 글자로 봐요", ex: "CONCAT('SQL', NULL, 101)", out: "'SQL101'", top: true },
      { fn: "CONCAT_WS(구분자, a, b, …)", desc: "구분자로 잇기. NULL은 건너뜀", ex: "CONCAT_WS('-', '010', NULL, '1234')", out: "'010-1234'" },
      { fn: "SUBSTRING(s, 시작, 길이)", desc: "부분 문자열 (1부터). SUBSTR 같음", ex: "SUBSTRING('2024-03-05', 6, 2)", out: "'03'", top: true },
      { fn: "LEFT(s, n) · RIGHT(s, n)", desc: "왼쪽 · 오른쪽 n글자", ex: "LEFT('서울특별시', 2)", out: "'서울'", top: true },
      { fn: "SPLIT_PART(s, 구분자, n)", desc: "구분자로 나눈 n번째 조각", ex: "SPLIT_PART('a@b.com', '@', 2)", out: "'b.com'" },
      { fn: "LENGTH(s)", desc: "글자 수 (한글도 1)", ex: "LENGTH('도서관')", out: "3" },
      { fn: "REPLACE(s, 찾기, 바꾸기)", desc: "모두 바꾸기", ex: "REPLACE('010-1234-5678', '-', '')", out: "'01012345678'" },
      { fn: "OVERLAY(s PLACING 새 FROM 시작 FOR 길이)", desc: "그 자리만 바꿔 끼우기 (가리기)", ex: "OVERLAY('010-1234-5678' PLACING '****' FROM 5 FOR 4)", out: "'010-****-5678'" },
      { fn: "LPAD(s, n, 채움) · RPAD", desc: "길이 n까지 채우기. 숫자는 ::TEXT로", ex: "LPAD(7::TEXT, 3, '0')", out: "'007'" },
      { fn: "STRPOS(s, 찾기)", desc: "처음 나오는 위치 (없으면 0)", ex: "STRPOS('apple', 'p')", out: "2" },
      { fn: "UPPER · LOWER · TRIM · LTRIM · RTRIM", desc: "대소문자 · 앞뒤 공백 제거", ex: "TRIM('  hi  ')", out: "'hi'" },
      { fn: "s ILIKE '%a%'", desc: "대소문자 구분 없는 LIKE", ex: "'MySQL Book' ILIKE '%sql%'", out: "'true'" },
      { fn: "s ~ '^[0-9]+$' · s ~* '…'", desc: "정규식 일치 (~*는 대소문자 무시)", ex: "'A12' ~ '^A[0-9]+'", out: "'true'" },
      { fn: "STRING_AGG(x, ', ' ORDER BY x)", desc: "그룹 안 값을 한 문자열로", ex: "STRING_AGG(TITLE, ', ')", out: "'책1, 책2'", top: true },
    ],
  },
  {
    group: "숫자",
    items: [
      { fn: "ROUND(x, n)", desc: "소수 n자리 반올림 (n 음수면 십의 자리 …)", ex: "ROUND(12345.678, -2)", out: "12300", top: true },
      { fn: "TRUNC(x, n)", desc: "소수 n자리 버림", ex: "TRUNC(3.789, 1)", out: "3.7", top: true },
      { fn: "CEIL(x) · FLOOR(x)", desc: "올림 · 내림 (정수)", ex: "CEIL(3.1)", out: "4" },
      { fn: "MOD(a, b) · a % b", desc: "나머지 (홀짝 판별)", ex: "MOD(7, 2)", out: "1" },
      { fn: "a / b (정수끼리)", desc: "몫만 남아요. 소수가 필요하면 a / 2.0", ex: "7 / 2", out: "3", top: true },
      { fn: "ABS · POWER(x, y) · SQRT", desc: "절댓값 · 거듭제곱 · 제곱근", ex: "POWER(2, 10)", out: "1024" },
      { fn: "TO_CHAR(x, 'FM999,999')", desc: "천 단위 쉼표 문자열", ex: "TO_CHAR(123456, 'FM999,999')", out: "'123,456'" },
    ],
  },
  {
    group: "형 변환 · 기타",
    items: [
      { fn: "x::형 · CAST(x AS 형)", desc: "형 바꾸기 (INTEGER · NUMERIC · TEXT · DATE)", ex: "'42'::INTEGER", out: "42", top: true },
      { fn: "COUNT(DISTINCT x)", desc: "서로 다른 값 개수", ex: "COUNT(DISTINCT CITY)", out: "서로 다른 도시 수", top: true },
      { fn: "COUNT(*) FILTER (WHERE 조건)", desc: "조건에 맞는 행만 세기", ex: "COUNT(*) FILTER (WHERE GENDER = 'F')", out: "여성 수", top: true },
      { fn: "GENERATE_SERIES(a, b)", desc: "a부터 b까지 행으로 만들기", ex: "GENERATE_SERIES(1, 12)", out: "1, 2, …, 12 (12행)" },
    ],
  },
];

const TERM_PATCH: Record<string, Partial<SqlTerm> | null> = {
  regexp: {
    name: "~ (정규식)",
    match: / (~|!~|~\*) /,
    role: "글자가 '어떤 모양'인지 검사하는 연산자예요. LIKE 는 % 와 _ 두 가지뿐이지만, ~ 는 '이 중 하나', '숫자만', '~로 시작' 같은 조건을 한 번에 써요. 앞뒤에 % 를 붙이지 않아도 일부에 들어 있으면 참이에요. 대소문자를 무시하려면 ~* 를 써요.",
    example: { sql: "SELECT '데이터 분석' ~ '데이터|SQL|파이썬';", out: "true" },
  },
  "regexp-like": {
    role: "정규식 연산자 ~ 를 함수 모양으로 쓴 거예요. PostgreSQL 15 부터 돼요. 정규식 기호(| ^ $ [ ])는 ~ 와 같아요.",
    example: { sql: "SELECT REGEXP_LIKE('느린 SQL', '데이터|SQL');", out: "true" },
  },
  "regexp-replace": {
    role: "정규식에 맞는 부분을 찾아 다른 글자로 바꿔요. 처음 하나만 바꾸고, 모두 바꾸려면 끝에 'g' 를 더 적어요.",
    usage: [
      { code: "REGEXP_REPLACE(PHONE, '-[0-9]{4}-', '-****-')", desc: "하이픈 사이 숫자 네 자리를 가리기" },
      { code: "REGEXP_REPLACE(s, '[^0-9]', '', 'g')", desc: "[^ ] 는 '이것만 빼고'. 숫자가 아닌 글자를 모두 지우기" },
    ],
  },
  like: { example: { sql: "SELECT '느린 SQL' LIKE '%SQL';", out: "true" } },
  instr: { name: "STRPOS(글자, 찾을 글자)", match: /STRPOS\(/ },
  "null-safe": {
    name: "IS NOT DISTINCT FROM (NULL 도 비교하는 =)",
    match: / DISTINCT FROM /,
    role: "= 와 같지만 NULL 끼리 비교하면 참이에요. 보통의 = 는 한쪽이 NULL 이면 결과도 NULL 이라 조건을 통과하지 못해요. NOT 을 빼면 '서로 다르다'예요.",
    usage: [
      { code: "PHONE IS NOT DISTINCT FROM NULL", desc: "PHONE IS NULL 과 같음" },
      { code: "A.x IS NOT DISTINCT FROM B.x", desc: "둘 다 NULL 이어도 '같다'로 보고 비교" },
    ],
    example: { sql: "SELECT NULL IS NOT DISTINCT FROM NULL;", out: "true" },
  },
  in: { example: { sql: "SELECT 'IT' IN ('IT', '과학');", out: "true" } },
  between: { example: { sql: "SELECT 20000 BETWEEN 10000 AND 20000;", out: "true" } },
  truncate: { name: "TRUNC(x, 자릿수)", match: /TRUNC\(/, role: "반올림하지 않고 그 아래 자리를 잘라 버려요. 자릿수를 빼면 정수만 남겨요." },
  quarter: null,
  "date-part": {
    name: "EXTRACT(부분 FROM 날짜)",
    match: /EXTRACT\(/,
    role: "날짜에서 연 · 월 · 일 · 분기 같은 부분을 숫자로 꺼내요. 표준 SQL 이에요.",
    usage: [
      { code: "EXTRACT(MONTH FROM LOAN_DATE) = 3", desc: "3월에 빌린 것 (연도는 안 봐요)" },
      { code: "EXTRACT(QUARTER FROM LOAN_DATE)", desc: "분기 1~4" },
      { code: "YEAR · MONTH · DAY · HOUR · MINUTE · DOW", desc: "꺼낼 수 있는 부분. DOW 는 요일(일요일이 0)" },
    ],
    example: { sql: "SELECT EXTRACT(MONTH FROM DATE '2024-03-05');", out: "3" },
  },
  "date-format": {
    name: "TO_CHAR(날짜, 형식)",
    match: /TO_CHAR\(/,
    usage: [
      { code: "'YYYY-MM-DD'", desc: "YYYY 네 자리 연도, MM 두 자리 월, DD 두 자리 일" },
      { code: "'HH24:MI'", desc: "HH24 시(24시간), MI 분. 월은 MM, 분은 MI 예요" },
      { code: "'YYYY\"년\" MM\"월\"'", desc: "형식 안의 한글은 큰따옴표로 감싸요" },
    ],
    example: { sql: "SELECT TO_CHAR(DATE '2024-03-05', 'YYYY\"년\" MM\"월\"');", out: "2024년 03월" },
  },
  datediff: {
    name: "끝 날짜 - 시작 날짜",
    match: /_(DATE|AT) - [A-Z]/,
    role: "DATE 끼리 빼면 며칠 차이인지 정수로 나와요. 끝 날짜를 먼저 적어요. 시작한 날도 하루로 세야 하면 + 1 을 해요.",
    usage: [{ code: "RETURN_DATE - LOAN_DATE > 14", desc: "14일을 넘겨 반납" }],
    example: { sql: "SELECT DATE '2024-03-10' - DATE '2024-03-01';", out: "9" },
  },
  "date-add": {
    name: "날짜 + n · 날짜 + INTERVAL",
    match: / INTERVAL |_DATE \+ \d/,
    role: "DATE 에 숫자를 더하면 그만큼 뒤의 날짜예요. 달이나 시간을 더할 때는 INTERVAL 을 써요.",
    usage: [
      { code: "LOAN_DATE + 14", desc: "14일 뒤" },
      { code: "LOAN_DATE - INTERVAL '1 month'", desc: "한 달 전. 결과에 시각이 붙으니 ::DATE 로 되돌려요" },
    ],
    example: { sql: "SELECT DATE '2024-02-20' + 14;", out: "2024-03-05" },
  },
  ifnull: null,
  coalesce: { level: 4, role: "왼쪽부터 보면서 처음으로 NULL 이 아닌 값을 골라요. NULL 을 다른 값으로 바꿀 때 써요. 값들의 자료형이 같아야 해요.", usage: [{ code: "COALESCE(PHONE, 'NONE')", desc: "연락처가 없으면 'NONE'" }, { code: "COALESCE(RETURN_DATE::TEXT, '미반납')", desc: "날짜와 글자를 섞을 때는 글자로 맞추기" }] },
  if: null,
  "sum-bool": {
    name: "집계 FILTER (WHERE 조건)",
    match: / FILTER \(WHERE /,
    level: 8,
    role: "집계 함수가 조건에 맞는 행만 보게 해요. 조건별 개수를 나란히 놓는 피벗에 딱 맞아요. 맞는 행이 없으면 COUNT 는 0, SUM 은 NULL 이에요.",
    usage: [
      { code: "COUNT(*) FILTER (WHERE GENDER = 'F')", desc: "여성 수" },
      { code: "SUM(PRICE) FILTER (WHERE CATEGORY = 'IT')", desc: "IT 책 가격의 합" },
    ],
    example: { sql: "SELECT COUNT(*) FILTER (WHERE GENDER = 'F') + COUNT(*) FILTER (WHERE GENDER = 'M') = COUNT(*) FROM MEMBERS;", out: "true" },
  },
  "not-exists": { example: { sql: "SELECT EXISTS (SELECT 1 FROM BOOKS WHERE CATEGORY = 'IT');", out: "true" } },
  all: { example: { sql: "SELECT 5 >= ALL (SELECT 3 UNION ALL SELECT 5);", out: "true" } },
  "tuple-compare": { example: { sql: "SELECT ('2024-03-01', 5) < ('2024-03-01', 9);", out: "true" } },
  with: { role: "중간 결과에 이름을 붙여 뒤에서 표처럼 써요. 여러 단계 문제를 위에서 아래로 읽게 만들고, 같은 서브쿼리를 두 번 적지 않아도 돼요." },
  elt: {
    id: "array",
    name: "(ARRAY[…])[번호]",
    match: /ARRAY\[/,
    role: "값을 줄 세운 배열에서 번호로 하나를 꺼내요. 1번부터 세고, 범위를 벗어나면 NULL 이에요.",
    usage: [{ code: "(ARRAY['일', '월', '화', '수', '목', '금', '토'])[EXTRACT(DOW FROM d)::INTEGER + 1]", desc: "요일 번호(일요일이 0)를 이름으로" }],
    example: { sql: "SELECT (ARRAY['GOLD', 'SILVER', 'BRONZE'])[2];", out: "SILVER" },
  },
  "insert-fn": {
    id: "overlay",
    name: "OVERLAY(글자 PLACING 새 글자 FROM 시작 FOR 길이)",
    match: /OVERLAY\(/,
    role: "글자의 '시작'번째부터 '길이'만큼을 새 글자로 바꿔 끼워요. 인자 사이에 쉼표 대신 PLACING · FROM · FOR 를 써요.",
  },
  substr: { usage: [{ code: "SUBSTR(s, 1, 4)", desc: "앞 네 글자" }, { code: "RIGHT(s, 4)", desc: "끝 네 글자. SUBSTR 에 음수는 안 통해요" }] },
  concat: { role: "글자를 이어 붙여요. NULL 은 빈 글자로 봐요. a || b 로도 이을 수 있는데, 이때는 하나라도 NULL 이면 결과가 NULL 이에요." },
};

const EXTRA_TERMS: SqlTerm[] = [
  {
    id: "cast",
    name: "값::형 (형 바꾸기)",
    match: /::/,
    level: NEVER,
    role: "값의 자료형을 바꿔요. CAST(값 AS 형) 을 짧게 쓴 PostgreSQL 표기예요. 숫자나 날짜를 글자 함수에 넣을 때 필요해요.",
    usage: [
      { code: "LOAN_DATE::TEXT", desc: "날짜를 '2024-03-05' 같은 글자로" },
      { code: "CNT::NUMERIC / 3", desc: "정수 나눗셈을 피하고 소수로 나누기" },
    ],
    example: { sql: "SELECT LEFT('2024-03-05'::DATE::TEXT, 7);", out: "2024-03" },
  },
  {
    id: "date-trunc",
    name: "DATE_TRUNC(단위, 날짜)",
    match: /DATE_TRUNC\(/,
    level: NEVER,
    role: "날짜를 달 · 주 · 해의 첫날로 맞춰요. 연도와 달을 한 번에 비교하거나 묶을 때 편해요. 결과에는 시각(00:00:00)이 붙어요.",
    usage: [
      { code: "DATE_TRUNC('month', LOAN_DATE) = '2024-03-01'", desc: "2024년 3월에 빌린 것" },
      { code: "GROUP BY DATE_TRUNC('month', LOAN_DATE)", desc: "연-월별로 묶기" },
    ],
    example: { sql: "SELECT DATE_TRUNC('month', DATE '2024-03-17')::DATE;", out: "2024-03-01" },
  },
  {
    id: "fetch-first",
    name: "OFFSET … FETCH FIRST … ROWS ONLY",
    match: / FETCH FIRST /,
    level: NEVER,
    role: "LIMIT … OFFSET 과 같은 일을 하는 표준 SQL 표기예요.",
    usage: [{ code: "OFFSET 5 ROWS FETCH FIRST 5 ROWS ONLY", desc: "LIMIT 5 OFFSET 5 와 같음" }],
    example: { sql: "SELECT TITLE FROM BOOKS ORDER BY BOOK_ID OFFSET 5 ROWS FETCH FIRST 1 ROW ONLY;" },
  },
];

export const PG_TERMS: SqlTerm[] = [
  ...SQL_TERMS.flatMap((t): SqlTerm[] => {
    const patch = TERM_PATCH[t.id];
    if (patch === null) return [];
    return [
      {
        ...t,
        name: toPostgres(t.name),
        role: toPostgres(t.role),
        usage: t.usage.map((u) => ({ code: toPostgres(u.code), desc: toPostgres(u.desc) })),
        example: { ...t.example, sql: toPostgres(t.example.sql) },
        ...patch,
      },
    ];
  }),
  ...EXTRA_TERMS,
];
