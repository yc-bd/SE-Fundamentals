/**
 * PostgreSQL edition of the lessons, problems and answers. The MySQL texts
 * (levels.ts, mock*.ts, answers.ts) stay the only full copy:
 *  1. toPostgres() rewrites MySQL function calls in queries and in prose;
 *  2. the patches below replace what a rewrite cannot say well.
 * scripts/verify-sql.check.ts runs every result on PostgreSQL and compares it
 * with MySQL; dialect.test.ts fails when a MySQL-only word is left over.
 */
import type { RankedAnswer } from "./answers";
import type { SqlLevel, SqlProblem } from "./levels";

/** End of a quoted string or balanced "(…)" group starting at `i`; -1 when it never closes. */
function skip(s: string, i: number): number {
  if (s[i] === "'") {
    const end = s.indexOf("'", i + 1);
    return end === -1 ? -1 : end + 1;
  }
  let j = i + 1;
  while (j < s.length) {
    if (s[j] === ")") return j + 1;
    if (s[j] === "'" || s[j] === "(") {
      j = skip(s, j);
      if (j === -1) return -1;
    } else j++;
  }
  return -1;
}

function splitArgs(s: string): string[] {
  const out: string[] = [];
  let from = 0;
  for (let i = 0; i < s.length; ) {
    if (s[i] === "'" || s[i] === "(") {
      const j = skip(s, i);
      i = j === -1 ? s.length : j;
    } else if (s[i++] === ",") {
      out.push(s.slice(from, i - 1).trim());
      from = i;
    }
  }
  out.push(s.slice(from).trim());
  return out;
}

const FORMAT: Record<string, string> = { "%Y": "YYYY", "%y": "YY", "%m": "MM", "%d": "DD", "%H": "HH24", "%i": "MI", "%s": "SS" };
/** '%Y년 %m월' → 'YYYY"년" MM"월"' */
const formatOf = (f: string) => f.replace(/%[a-zA-Z]/g, (m) => FORMAT[m] ?? m).replace(/[가-힣]+/g, '"$&"');

const part = (unit: string) => (a: string[]) => `EXTRACT(${unit} FROM ${a[0] || "날짜"})`;
const CALLS: Record<string, (args: string[]) => string> = {
  YEAR: part("YEAR"),
  MONTH: part("MONTH"),
  DAY: part("DAY"),
  QUARTER: part("QUARTER"),
  DATEDIFF: (a) => (a.length === 2 ? `${a[0]} - ${a[1]}` : "날짜 차이"),
  DATE_FORMAT: (a) => (a.length === 2 ? `TO_CHAR(${a[0]}, ${formatOf(a[1])})` : "TO_CHAR(…)"),
  IFNULL: (a) => `COALESCE(${a.join(", ")})`,
  TRUNCATE: (a) => `TRUNC(${(a[1] === "0" ? a.slice(0, 1) : a).join(", ")})`,
  INSTR: (a) => `STRPOS(${a.join(", ")})`,
  INSERT: (a) => `OVERLAY(${a[0]} PLACING ${a[3]} FROM ${a[1]} FOR ${a[2]})`,
  IF: (a) => `CASE WHEN ${a[0]} THEN ${a[1]} ELSE ${a[2]} END`,
};
const CALL = new RegExp(`(?<![\\w.가-힣])(${Object.keys(CALLS).join("|")})\\(`);

/** Rewrites MySQL function calls and operators, in a query or inside a sentence. */
export function toPostgres(text: string): string {
  let out = "";
  let rest = text;
  for (let m = CALL.exec(rest); m; m = CALL.exec(rest)) {
    const open = m.index + m[1].length;
    const end = skip(rest, open);
    if (end === -1) break;
    out += rest.slice(0, m.index) + CALLS[m[1]](splitArgs(rest.slice(open + 1, end - 1)).map(toPostgres));
    rest = rest.slice(end);
  }
  return (out + rest)
    .replace(/COUNT\(CASE WHEN ((?:(?! THEN )[\s\S])+) THEN 1 ELSE NULL END\)/g, "COUNT(*) FILTER (WHERE $1)")
    .replace(/SUM\((?!CASE|DISTINCT)([A-Z_.]+ (?:=|<>|<=|>=|<|>|IS)(?: NOT)? (?:NULL|'[^']*'|\d+))\)/g, "COUNT(*) FILTER (WHERE $1)")
    .replace(/ NOT REGEXP /g, " !~ ")
    .replace(/ REGEXP '/g, " ~ '");
}

type Patch<T> = Partial<T>;

/** Lists replace the whole list, so each entry reads on its own. */
const LEVEL_PATCH: Record<number, Patch<SqlLevel>> = {
  1: {
    pitfalls: [
      "문자열은 작은따옴표 '서울'로 감싸요. PostgreSQL 에서 큰따옴표 \"서울\" 은 열 이름이라 '그런 열이 없다'는 오류가 나요.",
      "PHONE = NULL 은 항상 거짓이에요. PHONE IS NULL 로 써요.",
      "AND가 OR보다 먼저 계산돼요. 섞어 쓸 땐 괄호로 묶어요.",
      "PostgreSQL 은 따옴표 없는 이름을 소문자로 바꿔요. 결과의 열 이름이 member_id 처럼 보여도 정상이고, 채점에도 영향이 없어요.",
    ],
  },
  2: {
    pitfalls: [
      "정렬 기준이 하나뿐이면 같은 값끼리 순서가 매번 달라질 수 있어요. 동점 처리 기준(보통 ID)을 붙여요.",
      "LIMIT 은 맨 마지막(ORDER BY 다음)에 써요. LIMIT 5, 5 같은 MySQL 표기는 안 되고 LIMIT 5 OFFSET 5 로 써요.",
      "LIKE '%데이터%' 는 앞뒤에 무엇이 붙어도 찾고, LIKE '데이터%' 는 '데이터'로 시작하는 것만 찾아요.",
      "LIKE 는 영어 대소문자를 구분해요. 구분 없이 찾으려면 ILIKE 를 써요. NULL 은 오름차순에서 맨 뒤에 와요.",
    ],
  },
  3: {
    pitfalls: [
      "COUNT(*) 는 행 수, COUNT(열) 은 그 열이 NULL 이 아닌 행 수, COUNT(DISTINCT 열) 은 서로 다른 값의 수예요.",
      "집계 결과로 거르려면 WHERE 가 아니라 HAVING 이에요. HAVING 에서는 별칭을 못 쓰니 COUNT(*) 를 그대로 다시 적어요.",
      "ROUND(AVG(x)) 는 소수 첫째 자리에서 반올림해요. 둘째 자리까지면 ROUND(AVG(x), 2) 예요.",
      "GROUP BY 에 없는 열을 SELECT 에 그냥 쓰면 PostgreSQL 은 오류로 막아 줘요.",
    ],
  },
  4: {
    goal: "값을 가공해서 새 열 만들기 (PostgreSQL 함수 그대로)",
    concept: [
      "EXTRACT(YEAR FROM 날짜), EXTRACT(MONTH FROM 날짜) 는 연·월 숫자를 꺼내고, TO_CHAR(날짜, 'YYYY-MM') 은 원하는 모양의 글자로 바꿔요. 두 날짜를 그냥 빼면(끝 - 시작) 사이의 날 수가 나와요.",
      "CASE WHEN 조건1 THEN 값1 WHEN 조건2 THEN 값2 ELSE 값3 END 는 '만약 ~라면' 표를 SQL 안에 넣는 방법이에요. 위에서부터 처음 맞는 조건 하나만 써요.",
      "COALESCE(열, '대신 값') 은 NULL 칸을 다른 값으로 채워요. 두 값의 자료형이 같아야 해서, 날짜 열에 글자를 넣으려면 COALESCE(RETURN_DATE::TEXT, '미반납') 처럼 바꿔요.",
    ],
    pitfalls: [
      "TO_CHAR 의 월은 MM, 분은 MI 예요. 형식 안에 한글을 넣을 때는 'YYYY\"년\"' 처럼 큰따옴표로 감싸요.",
      "CASE 는 위에서부터 검사해요. NULL 확인을 먼저 두지 않으면 NULL 행이 엉뚱한 칸으로 가요.",
      "정수끼리 나누면 몫만 남아요. 7 / 2 = 3 이고, 소수가 필요하면 7 / 2.0 이나 7::NUMERIC / 2 로 써요.",
      "날짜는 글자가 아니라서 LOAN_DATE LIKE '2024-12%' 는 오류예요. 범위로 비교하거나 TO_CHAR 로 바꿔요.",
    ],
  },
  6: {
    pitfalls: [
      "= (서브쿼리) 는 결과가 한 줄일 때만 써요. 여러 줄이면 IN 이에요.",
      "NOT IN (서브쿼리) 안에 NULL 이 하나라도 있으면 결과가 비어요. NOT EXISTS 나 LEFT JOIN … IS NULL 이 더 안전해요.",
      "FROM 안의 서브쿼리에는 별칭(AS T)을 붙여요. PostgreSQL 16 부터는 없어도 되지만, 옛 버전에서는 오류예요.",
    ],
  },
  7: {
    pitfalls: [
      "윈도 함수 결과는 같은 SELECT 의 WHERE 에서 쓸 수 없어요. 서브쿼리나 WITH 로 한 겹 감싸요.",
      "RANK 와 ROW_NUMBER 는 동점 처리 방식이 달라요. 문제의 '공동 순위' 문구를 꼭 확인해요.",
      "ORDER BY 열 DESC 로 순위를 매기면 NULL 이 1위가 돼요. PostgreSQL 은 NULL 을 가장 큰 값으로 보거든요. NULLS LAST 를 붙이면 맨 뒤로 가요.",
    ],
  },
  8: {
    concept: [
      "CASE WHEN 조건 THEN 값 … ELSE 값 END 는 행마다 '이름표'를 붙여요. 그 이름표로 GROUP BY 하면 가격대·나이대처럼 구간별로 셀 수 있어요.",
      "SUM(CASE WHEN 조건 THEN 1 ELSE 0 END) 는 '조건에 맞는 행의 개수'예요. 이걸 여러 개 나란히 쓰면 세로로 길던 결과를 가로로 펼친 표(피벗)가 돼요.",
      "PostgreSQL 에는 더 짧은 방법도 있어요. COUNT(*) FILTER (WHERE 조건) 은 조건에 맞는 행만 세요. SUM 이나 AVG 뒤에도 붙일 수 있어요.",
      "COUNT(열) 은 NULL 을 세지 않으니 COUNT(CASE WHEN 조건 THEN 1 END) 도 같은 뜻이에요. 대출이 0건인 회원까지 등급을 매기려면 LEFT JOIN 후 COUNT(L.LOAN_ID) 처럼 오른쪽 표의 열을 세요.",
    ],
    pitfalls: [
      "CASE 는 위에서부터 처음 맞는 WHEN 만 써요. 구간은 작은 값부터 차례로 적으면 '이상·미만' 경계가 깔끔해요.",
      "ELSE 를 빼면 NULL 이 돼요. SUM 안에서는 ELSE 0 을 꼭 적어요.",
      "PostgreSQL 도 SELECT 에서 만든 별칭으로 GROUP BY 할 수 있어요. 다만 표에 같은 이름의 열이 있으면 그 열이 먼저예요.",
      "SUM(GENDER = 'M') 은 오류예요. 참 · 거짓은 더할 수 없으니 FILTER 나 CASE 를 써요.",
    ],
  },
  9: {
    concept: [
      "JOIN 은 몇 번이든 이어 붙일 수 있어요. LOANS → BOOKS → AUTHORS 처럼 '열쇠(ID)를 따라' 한 칸씩 건너가면 돼요.",
      "문자열은 SUBSTR(문자열, 시작, 길이) 로 자르고 CONCAT(a, b, …) 이나 a || b 로 붙여요. 위치는 1부터 세요. 전화번호 가리기, 앞 글자 따기 같은 문제가 자주 나와요.",
      "날짜끼리 빼면(끝 - 시작) 두 날짜 사이의 일수예요. '연체 일수 = 걸린 일수 − 14' 처럼 계산식에 바로 쓸 수 있어요. LOAN_DATE + 14 는 14일 뒤예요.",
      "UNION ALL 은 두 결과를 위아래로 이어 붙여요. 열의 개수와 순서, 자료형이 같아야 하고, ORDER BY 는 맨 끝에 한 번만 써요.",
    ],
    pitfalls: [
      "JOIN 을 여러 번 하면 같은 이름의 열(BOOK_ID 등)이 여러 표에 생겨요. 항상 별칭.열 로 적어요.",
      "SUBSTR 의 위치는 0이 아니라 1부터예요. SUBSTRING 도 같아요.",
      "a || b 는 하나라도 NULL 이면 NULL 이고, CONCAT 은 NULL 을 빈 글자로 봐요.",
      "RETURN_DATE 가 NULL 이면 빼기 결과도 NULL 이라 > 14 조건에서 빠져요. 아직 반납 안 한 대출을 따로 셀지 문제를 꼭 읽어요.",
    ],
  },
};

const PROBLEM_PATCH: Record<string, Patch<SqlProblem>> = {
  "4-1": {
    hints: ["날짜에서 달 숫자만 꺼낼 때는 EXTRACT(MONTH FROM 날짜) 를 써요.", "꺼낸 달로 GROUP BY 해요.", "SELECT EXTRACT(MONTH FROM LOAN_DATE) AS MONTH, COUNT(*) AS LOAN_COUNT … GROUP BY EXTRACT(MONTH FROM LOAN_DATE)"],
  },
  "4-2": {
    hints: [
      "3월만 고르는 방법: EXTRACT(MONTH FROM LOAN_DATE) = 3, 또는 BETWEEN '2024-03-01' AND '2024-03-31'. 날짜에는 LIKE 를 못 써요.",
      "세 갈래로 나누는 건 CASE WHEN … THEN … WHEN … ELSE … END 예요.",
      "NULL 검사를 가장 먼저 두세요.",
    ],
    explain: ["CASE 는 위에서부터 처음 맞는 조건 하나만 써요. NULL 인 행은 날짜를 뺀 결과도 NULL 이라 '> 14' 가 거짓 → ELSE '정상' 으로 빠져요. 그래서 IS NULL 검사를 맨 위에 둬야 해요."],
  },
  "4-3": {
    hints: [
      "연도만 비교하려면 EXTRACT(YEAR FROM JOINED_AT) >= 2022.",
      "TO_CHAR(JOINED_AT, 'YYYY\"년\" MM\"월\"'): 형식 안의 한글은 큰따옴표로 감싸요.",
      "COALESCE(PHONE, 'NONE') AS PHONE",
    ],
    explain: ["TO_CHAR 의 YYYY 는 네 자리 연도, MM 은 두 자리 달이에요. COALESCE 는 NULL 일 때만 두 번째 값으로 바꾸고, 값이 있으면 그대로 둬요."],
  },
  "4-4": {
    hints: [
      "빌린 달은 EXTRACT(MONTH FROM LOAN_DATE), 걸린 일수는 RETURN_DATE - LOAN_DATE.",
      "미반납(NULL)은 빼기 결과도 NULL 이라 > 14 조건에서 저절로 빠져요.",
      "WHERE EXTRACT(MONTH FROM LOAN_DATE) <= 6 AND RETURN_DATE - LOAN_DATE > 14 GROUP BY EXTRACT(MONTH FROM LOAN_DATE)",
    ],
    explain: [
      "EXTRACT 와 날짜 빼기를 WHERE 와 GROUP BY 에 함께 쓰는 문제예요. NULL 은 어떤 비교에서도 참이 아니라는 점 덕분에 미반납 대출이 자연스럽게 빠져요.",
      "DATE 끼리 빼면 정수(일 수)가 나와요. 시간이 있는 TIMESTAMP 끼리 빼면 '3 days 02:00:00' 같은 기간(INTERVAL)이 나오니 주의하세요.",
    ],
  },
  "4-5": {
    explain: [
      "간격이 일정한 구간은 CASE 를 줄줄이 쓰지 않아도 계산식 하나로 묶을 수 있어요. 만 원 단위 가격대는 PRICE - PRICE % 10000 이에요.",
      "PostgreSQL 도 GROUP BY 에 SELECT 의 별칭을 쓸 수 있어요.",
    ],
  },
  "5-1": {
    hints: ["제목은 BOOKS 에, 대출 날짜는 LOANS 에 있어요. 공통 열은 BOOK_ID 예요.", "FROM LOANS L JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID", "WHERE TO_CHAR(L.LOAN_DATE, 'YYYY-MM') = '2024-12'"],
    answer: "SELECT L.LOAN_ID, B.TITLE, L.LOAN_DATE\nFROM LOANS L\nJOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\nWHERE TO_CHAR(L.LOAN_DATE, 'YYYY-MM') = '2024-12'\nORDER BY L.LOAN_ID;",
  },
  "8-3": {
    explain: ["미반납이면 날짜 차이가 NULL 이라 <= 14 와 > 14 둘 다 거짓이에요. 그래서 세 열의 합이 그 달 대출 수와 같아져요. 이렇게 '합이 맞는지'로 검산하는 습관을 들여요."],
  },
  "9-1": {
    explain: [
      "SUBSTR(문자열, 시작, 길이) 에서 시작 위치는 1부터 세요. 길이를 빼면 끝까지 잘라요.",
      "CONCAT 은 여러 문자열을 이어 붙여요. PostgreSQL 의 CONCAT 은 NULL 을 빈 글자로 보니, 연락처 없는 회원을 거르지 않으면 '****' 만 남아요.",
    ],
  },
  "9-4": {
    explain: [
      "JOIN · 날짜 비교 · 조건부 집계 · WITH 를 모두 쓰는 문제예요. 집계한 값끼리 비교하는 조건은 WITH 로 한 번 감싸면 WHERE 에 쓸 수 있어요.",
      "'절반 이하'를 SECOND_HALF <= FIRST_HALF / 2 로 쓰면 3 / 2 가 1 이 되어 틀릴 수 있어요. PostgreSQL 은 정수끼리 나누면 몫만 남기니, 곱셈으로 바꾼 식이 안전해요.",
    ],
  },
  "s4-3": {
    hints: ["'하나 이상 있다' → EXISTS, '하나도 없다' → NOT EXISTS.", "NOT EXISTS (SELECT 1 FROM LOANS L WHERE L.MEMBER_ID = M.MEMBER_ID AND L.RETURN_DATE IS NULL)", "또는 GROUP BY 후 HAVING COUNT(*) FILTER (WHERE RETURN_DATE IS NULL) = 0 도 가능해요."],
  },
  "s7-1": { explain: ["PostgreSQL 은 정수끼리 나누면 몫만 남으니 (2024 - BIRTH_YEAR) / 10 만으로도 내림이 돼요. TRUNC 나 FLOOR 를 쓰면 뜻이 더 분명해요."] },
  "s9-4": { explain: ["PREV_DATE 가 NULL 이면 날짜 차이도 NULL 이라 조건에서 저절로 빠져요."] },
};

/** By title of the MySQL answer; null leaves it out. A `sql` for the reference answer goes in PROBLEM_PATCH. */
const ANSWER_PATCH: Record<string, Record<string, Patch<RankedAnswer> | null>> = {
  "1-2": {
    "NULL-안전 비교 <=>": {
      title: "IS NOT DISTINCT FROM",
      sql: "SELECT MEMBER_ID, NAME, CITY\nFROM MEMBERS\nWHERE PHONE IS NOT DISTINCT FROM NULL\nORDER BY MEMBER_ID;",
      why: "NULL 끼리도 '같다'로 보는 비교예요. 두 열을 비교하는데 둘 다 NULL 일 수 있을 때 쓸모가 있고, 여기서는 IS NULL 이면 충분해요.",
    },
  },
  "2-3": {
    REGEXP: { title: "정규식 ~", why: "% 없이 써도 '들어 있으면' 참이에요. 단어가 여러 개로 늘어나면 '데이터|SQL' 처럼 이어 쓸 수 있어 이때부터 LIKE 보다 편해요." },
    "INSTR 로 위치 찾기": { title: "STRPOS 로 위치 찾기" },
  },
  "2-4": {
    "REGEXP 로 단어 세 개를 한 번에": { title: "정규식 ~ 로 단어 세 개를 한 번에" },
    "REGEXP_LIKE 함수": { why: "첫 번째 답을 함수로 쓴 것뿐이에요. PostgreSQL 15 부터 되고, 뜻이 같으니 읽을 줄만 알면 돼요." },
  },
  "2-5": {
    "LIMIT 건너뛸 수, 가져올 수": {
      title: "OFFSET … FETCH FIRST",
      sql: "SELECT BOOK_ID, TITLE, PUBLISHED_AT\nFROM BOOKS\nORDER BY PUBLISHED_AT DESC, BOOK_ID\nOFFSET 5 ROWS FETCH FIRST 5 ROWS ONLY;",
      why: "LIMIT 과 같은 일을 하는 표준 SQL 표기예요. 길어서 잘 안 쓰지만 남의 코드를 읽을 때 알아보면 돼요.",
    },
  },
  "2-6": { "REGEXP 하나로": { title: "정규식 하나로" } },
  "3-2": {
    "합계 ÷ 개수로 직접 계산": {
      sql: "SELECT CATEGORY, ROUND(1.0 * SUM(PRICE) / COUNT(*)) AS AVG_PRICE\nFROM BOOKS\nGROUP BY CATEGORY\nORDER BY AVG_PRICE DESC, CATEGORY;",
      why: "AVG 가 하는 일을 풀어 쓴 거예요. PostgreSQL 은 정수끼리 나누면 소수를 버리니 1.0 을 먼저 곱해야 해요. NULL 도 0으로 쳐서 나눠야 하는 문제에 이 모양을 써요.",
    },
  },
  "3-4": {
    "HAVING 에 별칭 쓰기": {
      title: "서브쿼리로 감싸고 WHERE",
      sql: "SELECT CATEGORY, BOOK_COUNT, AVG_PRICE\nFROM (\n  SELECT CATEGORY, COUNT(*) AS BOOK_COUNT, ROUND(AVG(PRICE)) AS AVG_PRICE\n  FROM BOOKS\n  GROUP BY CATEGORY\n) T\nWHERE BOOK_COUNT >= 6\nORDER BY AVG_PRICE DESC, CATEGORY;",
      why: "PostgreSQL 은 HAVING 에 별칭을 못 써요. 긴 집계식을 다시 적기 싫으면 이렇게 한 겹 감싸서 별칭으로 걸러요.",
    },
  },
  "4-1": {
    "MONTH() 로 묶기": { title: "EXTRACT 로 묶기" },
    "GROUP BY 에 별칭 쓰기": { why: "같은 식을 되풀이하지 않아도 돼요. 채점은 값으로 하지만 실제 시험에서는 열 이름을 문제와 똑같이 맞춰야 해요." },
  },
  "4-2": {
    "IF 를 겹쳐 쓰기": {
      title: "DATE_TRUNC 로 3월만 고르기",
      sql: "SELECT LOAN_ID, MEMBER_ID,\n       CASE WHEN RETURN_DATE IS NULL THEN '대출 중'\n            WHEN RETURN_DATE - LOAN_DATE > 14 THEN '연체'\n            ELSE '정상' END AS STATUS\nFROM LOANS\nWHERE DATE_TRUNC('month', LOAN_DATE) = '2024-03-01'\nORDER BY LOAN_ID;",
      why: "DATE_TRUNC('month', 날짜) 는 그 달의 1일로 맞춰 줘요. 연도와 달을 한 번에 비교할 수 있어 해가 섞이지 않아요.",
    },
  },
  "4-3": { "YEAR() 로 거르기": { title: "EXTRACT 로 거르기" }, "COALESCE 로 NULL 바꾸기": null },
  "4-4": {
    "날짜 함수로 거르고 묶기": { why: "문제의 문장을 그대로 옮긴 답이에요. 미반납은 날짜 차이가 NULL 이라 저절로 빠져요." },
    "DATE_ADD 로 기한과 비교": {
      title: "빌린 날 + 14 와 비교",
      sql: "SELECT EXTRACT(MONTH FROM LOAN_DATE) AS MONTH, COUNT(*) AS LATE_COUNT\nFROM LOANS\nWHERE LOAN_DATE < '2024-07-01'\n  AND RETURN_DATE > LOAN_DATE + 14\nGROUP BY EXTRACT(MONTH FROM LOAN_DATE)\nORDER BY MONTH;",
      why: "DATE 에 숫자를 더하면 그만큼 뒤의 날짜예요. '기한 날짜'를 직접 출력해야 하는 문제라면 이 방식이 더 어울려요.",
    },
  },
  "5-1": {
    "LIKE '2024-12%'": { title: "TO_CHAR 로 연 · 월 비교", why: "날짜를 '2024-12' 모양의 글자로 바꿔 비교해요. 읽기 쉽지만 열을 함수로 감싸 인덱스를 못 써요. PostgreSQL 에서 날짜에 바로 LIKE 를 쓰면 오류예요." },
    "YEAR · MONTH + USING": { title: "EXTRACT + USING" },
  },
  "6-3": { "HAVING + 중첩 서브쿼리": { why: "WITH 없이 서브쿼리만으로 쓴 답이에요. 같은 집계를 두 번 적어야 해서 첫 번째 답이 읽기 쉬워요." } },
  "8-2": { "SUM(조건식)": { title: "COUNT(*) FILTER (WHERE …)", why: "조건에 맞는 행만 세요. 뜻이 그대로 읽혀서 PostgreSQL 에서 피벗을 쓰는 가장 깔끔한 방법이에요." } },
  "8-3": { "COUNT(IF(조건, 1, NULL))": { title: "COUNT(*) FILTER (WHERE …)", why: "더 짧고, 조건이 NULL 인 행은 세지 않으니 모두 미반납인 달도 0이 나와요." } },
  "8-4": { "먼저 세고 IFNULL 로 0 채우기": { title: "먼저 세고 COALESCE 로 0 채우기" } },
  "9-1": { "INSERT 함수로 그 자리만 바꾸기": { title: "OVERLAY 로 그 자리만 바꾸기", why: "'5번째부터 4글자를 ****로'를 함수 하나로 끝내요. 가리기 문제에 딱 맞아요." } },
  "9-2": {
    "GREATEST 로 0 아래 막기": {
      sql: "SELECT L.MEMBER_ID, M.NAME,\n       SUM(GREATEST(L.RETURN_DATE - L.LOAN_DATE - 14, 0)) AS LATE_DAYS\nFROM LOANS L\nJOIN MEMBERS M ON L.MEMBER_ID = M.MEMBER_ID\nWHERE L.RETURN_DATE IS NOT NULL\nGROUP BY L.MEMBER_ID, M.NAME\nHAVING SUM(GREATEST(L.RETURN_DATE - L.LOAN_DATE - 14, 0)) > 0\nORDER BY LATE_DAYS DESC, L.MEMBER_ID\nLIMIT 5;",
    },
  },
  "9-4": {
    "SUM(조건식) + HAVING": {
      title: "FILTER + HAVING",
      sql: "SELECT M.MEMBER_ID, M.NAME,\n       COUNT(*) FILTER (WHERE L.LOAN_DATE < '2024-07-01') AS FIRST_HALF,\n       COUNT(*) FILTER (WHERE L.LOAN_DATE >= '2024-07-01') AS SECOND_HALF\nFROM MEMBERS M\nJOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID\nGROUP BY M.MEMBER_ID, M.NAME\nHAVING COUNT(*) FILTER (WHERE L.LOAN_DATE >= '2024-07-01') * 2 <= COUNT(*) FILTER (WHERE L.LOAN_DATE < '2024-07-01')\nORDER BY COUNT(*) FILTER (WHERE L.LOAN_DATE < '2024-07-01') - COUNT(*) FILTER (WHERE L.LOAN_DATE >= '2024-07-01') DESC, M.MEMBER_ID;",
      why: "WITH 없이 한 번에 끝나요. 대신 HAVING 과 ORDER BY 의 계산식에서는 별칭을 못 써서 같은 집계를 되풀이해요. 길어지면 WITH 쪽이 읽기 쉬워요.",
    },
  },
  "9-6": {
    "LEFT(글자, n)": {
      sql: "SELECT LEFT(NAME, 1) AS SURNAME, COUNT(*) AS MEMBER_COUNT\nFROM MEMBERS\nGROUP BY SURNAME\nHAVING COUNT(*) >= 3\nORDER BY MEMBER_COUNT DESC, SURNAME;",
      why: "앞에서 n글자는 LEFT 가 가장 짧아요. GROUP BY 에는 별칭을 써도 되지만 HAVING 에는 COUNT(*) 를 다시 적어요.",
    },
  },
  "10-2": { "먼저 세고 IFNULL 로 채우기": { title: "먼저 세고 COALESCE 로 채우기" } },
  "10-3": {
    "ELT 로 번호를 이름으로": {
      title: "배열에서 번호로 꺼내기",
      sql: "WITH C AS (\n  SELECT M.MEMBER_ID, COUNT(L.LOAN_ID) AS LOAN_COUNT\n  FROM MEMBERS M\n  LEFT JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID\n  GROUP BY M.MEMBER_ID\n)\nSELECT MEMBER_ID, LOAN_COUNT,\n       (ARRAY['GOLD', 'SILVER', 'BRONZE', 'BASIC'])[NTILE(4) OVER (ORDER BY LOAN_COUNT DESC, MEMBER_ID)] AS TIER\nFROM C\nORDER BY MEMBER_ID;",
      why: "PostgreSQL 의 배열은 1번부터 세서 묶음 번호와 딱 맞아요. 짧지만 구간이 규칙적이지 않으면 CASE 가 나아요.",
    },
  },
  "s1-1": { "YEAR() 로 비교": { title: "EXTRACT 로 비교" } },
  "s1-2": {
    "YEAR 로 묶기": { title: "연도로 묶기" },
    "HAVING 으로 연도 거르기": {
      sql: "SELECT EXTRACT(YEAR FROM PUBLISHED_AT) AS YEAR, COUNT(*) AS BOOK_COUNT\nFROM BOOKS\nGROUP BY EXTRACT(YEAR FROM PUBLISHED_AT)\nHAVING EXTRACT(YEAR FROM PUBLISHED_AT) >= 2018\nORDER BY YEAR;",
    },
  },
  "s2-1": {
    "REGEXP 로 분야 고르기": { title: "정규식 ~ 로 분야 고르기", why: "되지만 권하지 않아요. 값이 정확히 같은지 볼 때는 IN 이 더 짧고 빨라요. ~ 는 '일부에 들어 있는지' 볼 때 쓰세요." },
  },
  "s2-4": {
    "QUARTER + LAG": { title: "EXTRACT(QUARTER) + LAG", why: "분기를 바로 꺼낼 수 있어 CASE 가 필요 없어요. 집계 결과를 LAG 에 바로 넣어 한 번에 끝나요." },
    "CASE 로 분기 만들기 + WITH": { why: "EXTRACT(QUARTER …) 를 몰라도 풀 수 있어요. '12~2월은 겨울'처럼 달력 분기와 다른 구간은 CASE 로만 돼요." },
  },
  "s3-1": {
    "SUM(조건식) + HAVING": {
      title: "FILTER + HAVING",
      sql: "SELECT CITY, COUNT(*) FILTER (WHERE GENDER = 'F') AS FEMALE_COUNT\nFROM MEMBERS\nGROUP BY CITY\nHAVING COUNT(*) FILTER (WHERE GENDER = 'F') > 0\nORDER BY FEMALE_COUNT DESC, CITY;",
    },
  },
  "s3-2": {
    "COUNT(열) 로 NULL 빼고 세기": {
      sql: "SELECT M.CITY, COUNT(L.RETURN_DATE) AS LOAN_COUNT,\n       ROUND(AVG(L.RETURN_DATE - L.LOAN_DATE), 1) AS AVG_DAYS\nFROM LOANS L\nJOIN MEMBERS M ON L.MEMBER_ID = M.MEMBER_ID\nGROUP BY M.CITY\nHAVING COUNT(L.RETURN_DATE) > 0\nORDER BY M.CITY;",
    },
  },
  "s4-1": {
    "DATE_FORMAT '%Y-%m'": { title: "TO_CHAR 'YYYY-MM'" },
    "LEFT 로 앞 7글자 자르기": {
      sql: "SELECT LEFT(LOAN_DATE::TEXT, 7) AS LOAN_MONTH, COUNT(*) AS OPEN_COUNT\nFROM LOANS\nWHERE RETURN_DATE IS NULL\nGROUP BY LOAN_MONTH\nORDER BY LOAN_MONTH;",
      why: "날짜를 ::TEXT 로 글자로 바꾸고 '2024-03'까지만 잘라요. 날짜 모양에 기대는 방법이라 TO_CHAR 가 더 분명해요.",
    },
  },
  "s4-3": { "미반납 수가 0인지 보기": { why: "'하나도 없는' 조건에 두루 쓰는 모양이에요. FILTER 로 미반납만 세서 0인지 봐요." } },
  "s5-4": { "LAG 결과를 바로 DATEDIFF 에": { title: "LAG 결과를 바로 빼기" } },
  "s7-1": {
    "TRUNCATE 로 버리기": { title: "TRUNC 로 버리기", why: "PostgreSQL 은 정수끼리 나누면 이미 몫만 남아서 TRUNC 를 빼도 답이 같아요. 소수가 섞인 식이라면 꼭 필요해요." },
    "TRUNCATE(값, -1)": { title: "TRUNC(값, -1)" },
  },
  "s8-1": { "SUM(조건식)": { title: "COUNT(*) FILTER (WHERE …)" } },
  "s8-3": { "WITH 로 기간을 한 번만 계산": { why: "날짜 빼기와 NULL 조건을 한 번만 적어요. 고칠 때도 한 곳만 고치면 돼요." } },
  "s9-1": { "YEAR 로 비교": { title: "연도로 비교" } },
  "s10-1": { "MONTH 로 묶기": { title: "달로 묶기", why: "연도와 상관없이 달만 보니 EXTRACT(MONTH …) 하나로 충분해요. 빈 달까지 0으로 나오라고 하면 10-2 처럼 번호표가 필요해요." } },
  "s10-4": { "QUARTER 함수 + ROW_NUMBER": { title: "EXTRACT(QUARTER) + ROW_NUMBER" } },
};

export function levelToPostgres(l: SqlLevel): SqlLevel {
  return { ...l, goal: toPostgres(l.goal), concept: l.concept.map(toPostgres), syntax: toPostgres(l.syntax), pitfalls: l.pitfalls.map(toPostgres), ...LEVEL_PATCH[l.level] };
}

export function problemToPostgres(p: SqlProblem): SqlProblem {
  return { ...p, prompt: p.prompt.map(toPostgres), hints: p.hints.map(toPostgres), answer: toPostgres(p.answer), explain: p.explain.map(toPostgres), ...PROBLEM_PATCH[p.id] };
}

/** `ranked`: the MySQL list; `reference`: its reference query; `pgReference`: the PostgreSQL one. */
export function answersToPostgres(id: string, ranked: Required<RankedAnswer>[], reference: string, pgReference: string): Required<RankedAnswer>[] {
  return ranked.flatMap((a) => {
    const patch = ANSWER_PATCH[id]?.[a.title];
    if (patch === null) return [];
    const sql = a.sql === reference ? pgReference : toPostgres(a.sql);
    return [{ title: toPostgres(a.title), sql, why: toPostgres(a.why), ...patch }];
  });
}

/** Patches whose problem or answer title no longer exists (checked by dialect.test.ts). */
export function stalePatches(titlesOf: (id: string) => string[] | null): string[] {
  const out = Object.keys(PROBLEM_PATCH).filter((id) => !titlesOf(id));
  for (const [id, byTitle] of Object.entries(ANSWER_PATCH)) for (const t of Object.keys(byTitle)) if (!titlesOf(id)?.includes(t)) out.push(`${id} ${t}`);
  return out;
}
