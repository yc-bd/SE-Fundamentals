/**
 * Grammar dictionary for the solution tab: when an answer uses something the
 * learner has not met yet (REGEXP, INSERT(), LAG …), the explanation shows
 * what it is for and how to write it. Terms are found by scanning the query.
 * The PostgreSQL edition is in postgresSheet.ts.
 * Examples are run on MariaDB by scripts/verify-sql.check.ts.
 */
import type { Dialect } from "./dialect";
import { sqlSkeleton } from "./tokenize";

export interface SqlTerm {
  id: string;
  name: string;
  /** Matched against the upper-cased query without strings and comments. */
  match: RegExp;
  /** Level whose lesson teaches it; NEVER when no lesson does. */
  level: number;
  /** What it is for, one or two sentences. */
  role: string;
  /** How to write it, short lines. */
  usage: { code: string; desc: string }[];
  /** A complete query; `out` is its first cell when shown. */
  example: { sql: string; out?: string };
}

export const NEVER = 99;

export const SQL_TERMS: SqlTerm[] = [
  {
    id: "regexp",
    name: "REGEXP (정규식)",
    match: / (REGEXP|RLIKE) /,
    level: NEVER,
    role: "글자가 '어떤 모양'인지 검사하는 연산자예요. 맞으면 1(참), 아니면 0이에요. LIKE 는 % 와 _ 두 가지뿐이지만, REGEXP 는 '이 중 하나', '숫자만', '~로 시작' 같은 조건을 한 번에 써요. 앞뒤에 % 를 붙이지 않아도 일부에 들어 있으면 참이에요.",
    usage: [
      { code: "TITLE REGEXP '데이터|SQL'", desc: "| 는 '또는'. 데이터나 SQL 이 들어 있으면 참" },
      { code: "NAME REGEXP '^김'", desc: "^ 는 맨 앞. '김'으로 시작" },
      { code: "TITLE REGEXP '분석$'", desc: "$ 는 맨 끝. '분석'으로 끝남" },
      { code: "PHONE REGEXP '^010-[0-9]{4}'", desc: "[0-9] 는 숫자 한 글자, {4} 는 네 번 반복" },
      { code: "TITLE REGEXP '[A-Za-z]'", desc: "[ ] 는 '이 중 한 글자'. 영어가 하나라도 있으면 참" },
      { code: "TITLE NOT REGEXP '용사|탐정'", desc: "NOT 을 붙이면 둘 다 없는 것" },
    ],
    example: { sql: "SELECT '데이터 분석' REGEXP '데이터|SQL|파이썬';", out: "1" },
  },
  {
    id: "regexp-like",
    name: "REGEXP_LIKE(글자, 정규식)",
    match: /REGEXP_LIKE\(/,
    level: NEVER,
    role: "REGEXP 연산자를 함수 모양으로 쓴 거예요. MySQL 8 부터 돼요. 정규식 기호(| ^ $ [ ])는 REGEXP 와 같아요.",
    usage: [{ code: "WHERE REGEXP_LIKE(TITLE, '데이터|SQL')", desc: "TITLE REGEXP '데이터|SQL' 과 같은 뜻" }],
    example: { sql: "SELECT REGEXP_LIKE('느린 SQL', '데이터|SQL');", out: "1" },
  },
  {
    id: "regexp-replace",
    name: "REGEXP_REPLACE(글자, 정규식, 바꿀 글자)",
    match: /REGEXP_REPLACE\(/,
    level: NEVER,
    role: "정규식에 맞는 부분을 찾아 모두 다른 글자로 바꿔요. REPLACE 는 똑같은 글자만 찾지만 이 함수는 '모양'으로 찾아요.",
    usage: [
      { code: "REGEXP_REPLACE(PHONE, '-[0-9]{4}-', '-****-')", desc: "하이픈 사이 숫자 네 자리를 가리기" },
      { code: "REGEXP_REPLACE(s, '[^0-9]', '')", desc: "[^ ] 는 '이것만 빼고'. 숫자가 아닌 글자를 모두 지우기" },
    ],
    example: { sql: "SELECT REGEXP_REPLACE('010-1234-5678', '-[0-9]{4}-', '-****-');", out: "010-****-5678" },
  },
  {
    id: "like",
    name: "LIKE",
    match: / LIKE /,
    level: 2,
    role: "글자의 일부가 맞는지 봐요. % 는 '아무 글자 몇 개든(0개도 됨)', _ 는 '아무 글자 딱 하나'예요.",
    usage: [
      { code: "TITLE LIKE '%SQL%'", desc: "어디든 SQL 이 들어 있음" },
      { code: "NAME LIKE '김%'", desc: "'김'으로 시작" },
      { code: "NAME LIKE '김__'", desc: "'김' 뒤에 정확히 두 글자" },
    ],
    example: { sql: "SELECT '느린 SQL' LIKE '%SQL';", out: "1" },
  },
  {
    id: "instr",
    name: "INSTR(글자, 찾을 글자)",
    match: /INSTR\(/,
    level: NEVER,
    role: "찾는 글자가 처음 나오는 위치를 알려 줘요. 1부터 세고, 없으면 0이에요. 그래서 > 0 이면 '들어 있다'는 뜻이에요.",
    usage: [{ code: "WHERE INSTR(TITLE, '데이터') > 0", desc: "제목에 '데이터'가 들어 있는 행" }],
    example: { sql: "SELECT INSTR('느린 데이터베이스', '데이터');", out: "4" },
  },
  {
    id: "null-safe",
    name: "<=> (NULL 도 비교하는 =)",
    match: /<=>/,
    level: NEVER,
    role: "= 와 같지만 NULL 끼리 비교하면 참(1)이에요. 보통의 = 는 한쪽이 NULL 이면 결과도 NULL 이라 조건을 통과하지 못해요. MySQL 전용이에요.",
    usage: [
      { code: "PHONE <=> NULL", desc: "PHONE IS NULL 과 같음" },
      { code: "A.x <=> B.x", desc: "둘 다 NULL 이어도 '같다'로 보고 비교" },
    ],
    example: { sql: "SELECT NULL <=> NULL;", out: "1" },
  },
  {
    id: "in",
    name: "IN (목록)",
    match: / IN \((?! ?SELECT)/,
    level: 1,
    role: "목록 중 하나와 같으면 참이에요. = 을 여러 번 OR 로 잇는 것과 같아요.",
    usage: [
      { code: "CATEGORY IN ('IT', '과학')", desc: "IT 또는 과학" },
      { code: "CITY NOT IN ('서울', '부산')", desc: "둘 다 아닌 것" },
    ],
    example: { sql: "SELECT 'IT' IN ('IT', '과학');", out: "1" },
  },
  {
    id: "between",
    name: "BETWEEN a AND b",
    match: / BETWEEN /,
    level: 1,
    role: "a 이상 b 이하인지 봐요. 양 끝을 모두 포함해요.",
    usage: [{ code: "PRICE BETWEEN 10000 AND 20000", desc: "PRICE >= 10000 AND PRICE <= 20000 과 같음" }],
    example: { sql: "SELECT 20000 BETWEEN 10000 AND 20000;", out: "1" },
  },
  {
    id: "distinct",
    name: "DISTINCT",
    match: /SELECT DISTINCT /,
    level: 2,
    role: "결과에서 똑같은 행을 하나만 남겨요. 뒤에 적은 열 전체가 같아야 '똑같은 행'이에요.",
    usage: [{ code: "SELECT DISTINCT CITY, GENDER", desc: "도시와 성별의 서로 다른 조합" }],
    example: { sql: "SELECT DISTINCT CITY FROM MEMBERS ORDER BY CITY;" },
  },
  {
    id: "limit",
    name: "LIMIT",
    match: / LIMIT /,
    level: 2,
    role: "정렬이 끝난 결과에서 위에서부터 몇 행만 남겨요. 항상 쿼리 맨 끝에 와요.",
    usage: [
      { code: "LIMIT 5", desc: "위에서 5행" },
      { code: "LIMIT 5 OFFSET 10", desc: "10행을 건너뛰고 그다음 5행" },
    ],
    example: { sql: "SELECT TITLE FROM BOOKS ORDER BY PRICE DESC, BOOK_ID LIMIT 1;" },
  },
  {
    id: "having",
    name: "HAVING",
    match: / HAVING /,
    level: 3,
    role: "GROUP BY 로 묶은 '그룹'을 거르는 조건이에요. WHERE 는 묶기 전 행을, HAVING 은 묶은 뒤 그룹을 걸러요.",
    usage: [{ code: "GROUP BY CITY HAVING COUNT(*) >= 5", desc: "회원이 5명 이상인 도시만" }],
    example: { sql: "SELECT CITY, COUNT(*) FROM MEMBERS GROUP BY CITY HAVING COUNT(*) >= 5 ORDER BY CITY;" },
  },
  {
    id: "count-distinct",
    name: "COUNT(DISTINCT 열)",
    match: /COUNT\(DISTINCT /,
    level: 3,
    role: "그룹 안에서 서로 다른 값이 몇 개인지 세요. 같은 회원이 여러 번 나와도 한 번만 세고 싶을 때 써요. NULL 은 안 세요.",
    usage: [{ code: "COUNT(DISTINCT MEMBER_ID)", desc: "서로 다른 회원 수" }],
    example: { sql: "SELECT COUNT(DISTINCT GENDER) FROM MEMBERS;", out: "2" },
  },
  {
    id: "round",
    name: "ROUND(x, 자릿수)",
    match: /ROUND\(/,
    level: 3,
    role: "반올림해요. 자릿수를 빼면 정수가 돼요.",
    usage: [
      { code: "ROUND(x)", desc: "소수 첫째 자리에서 반올림해 정수로" },
      { code: "ROUND(x, 1)", desc: "소수 첫째 자리까지 남기기" },
      { code: "ROUND(x, -2)", desc: "백의 자리까지 남기기 (12345 → 12300)" },
    ],
    example: { sql: "SELECT ROUND(12.345, 1);", out: "12.3" },
  },
  {
    id: "floor-ceil",
    name: "FLOOR(x) · CEIL(x)",
    match: /(FLOOR|CEIL|CEILING)\(/,
    level: NEVER,
    role: "FLOOR 는 내림, CEIL 은 올림이에요. 값을 일정한 구간으로 나눌 때 자주 써요.",
    usage: [
      { code: "FLOOR(PRICE / 10000) * 10000", desc: "1만 원 단위 가격대 (23500 → 20000)" },
      { code: "CEIL(MONTH(d) / 3)", desc: "분기 (4월 → 2)" },
    ],
    example: { sql: "SELECT FLOOR(23500 / 10000) * 10000;", out: "20000" },
  },
  {
    id: "truncate",
    name: "TRUNCATE(x, 자릿수)",
    match: /TRUNCATE\(/,
    level: NEVER,
    role: "반올림하지 않고 그 아래 자리를 잘라 버려요. 자릿수를 꼭 적어야 해요.",
    usage: [
      { code: "TRUNCATE(3.789, 1)", desc: "소수 첫째 자리까지 → 3.7" },
      { code: "TRUNCATE(37, -1)", desc: "일의 자리 버리기 → 30" },
    ],
    example: { sql: "SELECT TRUNCATE(37, -1);", out: "30" },
  },
  {
    id: "greatest",
    name: "GREATEST(a, b, …) · LEAST(a, b, …)",
    match: /(GREATEST|LEAST)\(/,
    level: NEVER,
    role: "한 행 안에 있는 값들 중 가장 큰(작은) 값을 골라요. MAX 는 여러 행에서, GREATEST 는 한 행 안에서 고르는 것이 차이예요.",
    usage: [{ code: "GREATEST(x - 14, 0)", desc: "음수가 되면 0으로 막기" }],
    example: { sql: "SELECT GREATEST(-3, 0);", out: "0" },
  },
  {
    id: "quarter",
    name: "QUARTER(날짜)",
    match: /QUARTER\(/,
    level: NEVER,
    role: "날짜가 몇 분기인지(1~4) 알려 줘요. 1~3월이 1, 4~6월이 2예요.",
    usage: [{ code: "GROUP BY QUARTER(LOAN_DATE)", desc: "분기별로 묶기" }],
    example: { sql: "SELECT QUARTER('2024-08-01');", out: "3" },
  },
  {
    id: "date-part",
    name: "YEAR · MONTH · DAY(날짜)",
    match: /(YEAR|MONTH|DAY)\(/,
    level: 4,
    role: "날짜에서 연 · 월 · 일을 숫자로 꺼내요.",
    usage: [
      { code: "MONTH(LOAN_DATE) = 3", desc: "3월에 빌린 것 (연도는 안 봐요)" },
      { code: "GROUP BY YEAR(d), MONTH(d)", desc: "연도와 달로 묶기" },
    ],
    example: { sql: "SELECT MONTH('2024-03-05');", out: "3" },
  },
  {
    id: "date-format",
    name: "DATE_FORMAT(날짜, 형식)",
    match: /DATE_FORMAT\(/,
    level: 4,
    role: "날짜를 원하는 모양의 글자로 바꿔요. 출력 형식이 정해진 문제에 꼭 필요해요.",
    usage: [
      { code: "'%Y-%m-%d'", desc: "%Y 네 자리 연도, %m 두 자리 월, %d 두 자리 일" },
      { code: "'%H:%i'", desc: "%H 시(24시간), %i 분. 월은 %m, 분은 %i 예요" },
    ],
    example: { sql: "SELECT DATE_FORMAT('2024-03-05', '%Y년 %m월');", out: "2024년 03월" },
  },
  {
    id: "datediff",
    name: "DATEDIFF(끝, 시작)",
    match: /DATEDIFF\(/,
    level: 4,
    role: "두 날짜가 며칠 차이인지 구해요. 끝 날짜를 먼저 적어요. 시작한 날도 하루로 세야 하면 + 1 을 해요.",
    usage: [{ code: "DATEDIFF(RETURN_DATE, LOAN_DATE) > 14", desc: "14일을 넘겨 반납" }],
    example: { sql: "SELECT DATEDIFF('2024-03-10', '2024-03-01');", out: "9" },
  },
  {
    id: "date-add",
    name: "DATE_ADD(날짜, INTERVAL n 단위)",
    match: / INTERVAL |DATE_(ADD|SUB)\(/,
    level: NEVER,
    role: "날짜에 며칠 · 몇 달을 더해요. 달마다 날수가 달라도 알아서 계산해요. 빼려면 DATE_SUB 을 써요.",
    usage: [
      { code: "DATE_ADD(LOAN_DATE, INTERVAL 14 DAY)", desc: "14일 뒤" },
      { code: "DATE_SUB(d, INTERVAL 1 MONTH)", desc: "한 달 전" },
      { code: "단위: DAY · MONTH · YEAR · HOUR · MINUTE", desc: "끝에 S 를 붙이지 않아요" },
    ],
    example: { sql: "SELECT DATE_ADD('2024-02-20', INTERVAL 14 DAY);", out: "2024-03-05" },
  },
  {
    id: "ifnull",
    name: "IFNULL(값, 대신할 값)",
    match: /IFNULL\(/,
    level: 4,
    role: "값이 NULL 이면 다른 값으로 바꿔요. NULL 이 아니면 그대로예요.",
    usage: [{ code: "IFNULL(PHONE, 'NONE')", desc: "연락처가 없으면 'NONE'" }],
    example: { sql: "SELECT IFNULL(NULL, 'NONE');", out: "NONE" },
  },
  {
    id: "coalesce",
    name: "COALESCE(a, b, c, …)",
    match: /COALESCE\(/,
    level: NEVER,
    role: "왼쪽부터 보면서 처음으로 NULL 이 아닌 값을 골라요. 표준 함수라 어느 데이터베이스에서나 되고, 후보를 몇 개든 적을 수 있어요.",
    usage: [{ code: "COALESCE(PHONE, EMAIL, '없음')", desc: "전화 → 이메일 → '없음' 순서로 고르기" }],
    example: { sql: "SELECT COALESCE(NULL, NULL, '세 번째');", out: "세 번째" },
  },
  {
    id: "case",
    name: "CASE WHEN … THEN … ELSE … END",
    match: /CASE /,
    level: 4,
    role: "조건에 따라 다른 값을 내요. 위에서부터 처음 맞는 WHEN 하나만 쓰고 끝나요. ELSE 를 빼면 맞는 것이 없을 때 NULL 이에요.",
    usage: [
      { code: "CASE WHEN x >= 6 THEN 'VIP' ELSE '일반' END", desc: "조건을 하나씩 적는 모양" },
      { code: "CASE x WHEN 1 THEN 'GOLD' WHEN 2 THEN 'SILVER' END", desc: "값 하나를 비교하는 짧은 모양" },
    ],
    example: { sql: "SELECT CASE WHEN 7 >= 6 THEN 'VIP' ELSE '일반' END;", out: "VIP" },
  },
  {
    id: "if",
    name: "IF(조건, 참일 때, 거짓일 때)",
    match: /(^|[^A-Z_])IF\(/,
    level: NEVER,
    role: "두 갈래로 나누는 짧은 CASE 예요. MySQL 전용이고, 조건이 NULL 이면 '거짓일 때' 값이 나와요.",
    usage: [
      { code: "IF(PRICE >= 30000, '고가', '보통')", desc: "두 가지 중 하나" },
      { code: "COUNT(IF(조건, 1, NULL))", desc: "조건에 맞는 행만 세기 (NULL 은 안 셈)" },
    ],
    example: { sql: "SELECT IF(10 > 5, 'O', 'X');", out: "O" },
  },
  {
    id: "sum-bool",
    name: "SUM(조건식)",
    match: /SUM\((?!CASE|IF|DISTINCT|COUNT)[A-Z_.]+ ?(=|<|>|<=|>=|<>|!=|IS) ?[^)]*\)/,
    level: NEVER,
    role: "MySQL 은 조건식의 결과를 참 1, 거짓 0으로 다뤄요. 그래서 조건식을 더하면 '조건에 맞는 행 수'가 돼요. 조건식이 NULL 이면 더하지 않아요.",
    usage: [
      { code: "SUM(GENDER = 'F')", desc: "여성 수" },
      { code: "SUM(RETURN_DATE IS NULL)", desc: "미반납 수. IS NULL 은 항상 0이나 1이라 안전해요" },
    ],
    example: { sql: "SELECT SUM(GENDER = 'F') + SUM(GENDER = 'M') = COUNT(*) FROM MEMBERS;", out: "1" },
  },
  {
    id: "using",
    name: "JOIN … USING (열)",
    match: / USING \(/,
    level: NEVER,
    role: "두 표에서 이름이 같은 열로 이을 때 ON 을 짧게 쓰는 방법이에요. 그 열은 결과에서 하나로 합쳐져 별칭 없이 적어도 돼요.",
    usage: [{ code: "FROM LOANS JOIN BOOKS USING (BOOK_ID)", desc: "ON LOANS.BOOK_ID = BOOKS.BOOK_ID 와 같음" }],
    example: { sql: "SELECT TITLE, LOAN_DATE FROM LOANS JOIN BOOKS USING (BOOK_ID) ORDER BY LOAN_ID LIMIT 3;" },
  },
  {
    id: "left-join",
    name: "LEFT JOIN",
    match: / LEFT JOIN /,
    level: 5,
    role: "왼쪽 표의 행은 짝이 없어도 모두 남겨요. 짝이 없으면 오른쪽 표의 열이 NULL 이에요.",
    usage: [
      { code: "WHERE L.LOAN_ID IS NULL", desc: "짝이 없는 행만 고르기 (한 번도 ~하지 않은)" },
      { code: "COUNT(L.LOAN_ID)", desc: "짝이 없으면 0. COUNT(*) 는 1이 돼요" },
    ],
    example: { sql: "SELECT A.AUTHOR_NAME, COUNT(B.BOOK_ID) FROM AUTHORS A LEFT JOIN BOOKS B ON B.AUTHOR_ID = A.AUTHOR_ID GROUP BY A.AUTHOR_ID, A.AUTHOR_NAME ORDER BY 2, 1 LIMIT 3;" },
  },
  {
    id: "self-join",
    name: "셀프 조인",
    match: / FROM (\w+) A JOIN \1 B /,
    level: 5,
    role: "같은 표를 두 번 꺼내 별칭을 다르게 붙이고 서로 이어요. '같은 회원의 다른 기록'처럼 한 표 안의 행끼리 비교할 때 써요.",
    usage: [{ code: "FROM LOANS A JOIN LOANS B ON A.MEMBER_ID = B.MEMBER_ID AND A.LOAN_ID < B.LOAN_ID", desc: "같은 회원의 대출 두 건씩 짝짓기 (< 로 중복 짝 막기)" }],
    example: { sql: "SELECT COUNT(*) FROM LOANS A JOIN LOANS B ON A.MEMBER_ID = B.MEMBER_ID AND A.LOAN_ID < B.LOAN_ID;" },
  },
  {
    id: "not-exists",
    name: "EXISTS · NOT EXISTS",
    match: / EXISTS ?\(/,
    level: 6,
    role: "괄호 안 쿼리에 결과가 한 행이라도 있으면 EXISTS 가 참이에요. 값은 안 보니 SELECT 1 이라고 적어요. NOT EXISTS 는 하나도 없을 때 참이에요.",
    usage: [{ code: "NOT EXISTS (SELECT 1 FROM LOANS L WHERE L.BOOK_ID = B.BOOK_ID)", desc: "바깥 행(B)과 이어지는 대출이 하나도 없음" }],
    example: { sql: "SELECT EXISTS (SELECT 1 FROM BOOKS WHERE CATEGORY = 'IT');", out: "1" },
  },
  {
    id: "in-subquery",
    name: "IN (서브쿼리) · NOT IN",
    match: / IN \( ?SELECT /,
    level: 6,
    role: "서브쿼리가 돌려준 값 목록에 들어 있는지 봐요. NOT IN 은 목록에 NULL 이 하나라도 있으면 아무 행도 안 나오니 조심하세요.",
    usage: [
      { code: "MEMBER_ID IN (SELECT MEMBER_ID FROM LOANS)", desc: "대출 기록이 있는 회원" },
      { code: "(CATEGORY, PRICE) IN (SELECT CATEGORY, MAX(PRICE) …)", desc: "열 두 개를 짝으로 비교" },
    ],
    example: { sql: "SELECT NAME FROM MEMBERS WHERE MEMBER_ID IN (SELECT MEMBER_ID FROM LOANS) ORDER BY MEMBER_ID LIMIT 3;" },
  },
  {
    id: "all",
    name: ">= ALL (서브쿼리)",
    match: /(=|<|>) ALL ?\(/,
    level: NEVER,
    role: "서브쿼리의 모든 값과 비교해 전부 맞아야 참이에요. >= ALL 은 '가장 큰 값 이상', 곧 최댓값이라는 뜻이에요.",
    usage: [{ code: "PRICE >= ALL (SELECT PRICE FROM BOOKS)", desc: "가장 비싼 책 (동점 모두)" }],
    example: { sql: "SELECT 5 >= ALL (SELECT 3 UNION ALL SELECT 5);", out: "1" },
  },
  {
    id: "tuple-compare",
    name: "(a, b) < (c, d) 짝 비교",
    match: /\) (<|>|<=|>=) \([A-Z]/,
    level: NEVER,
    role: "앞의 값부터 비교하고, 같으면 다음 값으로 비교해요. '날짜가 같으면 번호로' 같은 동점 처리를 한 줄로 쓸 수 있어요.",
    usage: [{ code: "(X.LOAN_DATE, X.LOAN_ID) < (L.LOAN_DATE, L.LOAN_ID)", desc: "날짜가 이르거나, 같은 날이면 번호가 작음" }],
    example: { sql: "SELECT ('2024-03-01', 5) < ('2024-03-01', 9);", out: "1" },
  },
  {
    id: "with",
    name: "WITH 이름 AS (쿼리)",
    match: /WITH (?!RECURSIVE)/,
    level: 6,
    role: "중간 결과에 이름을 붙여 뒤에서 표처럼 써요. 여러 단계 문제를 위에서 아래로 읽게 만들고, 같은 서브쿼리를 두 번 적지 않아도 돼요. MySQL 8 부터 돼요.",
    usage: [{ code: "WITH A AS (…), B AS (SELECT … FROM A)\nSELECT … FROM B", desc: "쉼표로 단계를 이어요. WITH 는 맨 앞에 한 번만" }],
    example: { sql: "WITH C AS (SELECT CITY, COUNT(*) AS N FROM MEMBERS GROUP BY CITY) SELECT CITY, N FROM C ORDER BY N DESC, CITY LIMIT 3;" },
  },
  {
    id: "recursive",
    name: "WITH RECURSIVE",
    match: /WITH RECURSIVE /,
    level: 10,
    role: "자기 자신을 되풀이해 불러 1, 2, 3 … 같은 번호표를 만들어요. 데이터에 없는 달 · 시간까지 0으로 채울 때 써요.",
    usage: [
      { code: "SELECT 1 AS N", desc: "시작 행" },
      { code: "UNION ALL SELECT N + 1 FROM T WHERE N < 12", desc: "바로 앞 결과에 1을 더하기. WHERE 가 멈추는 조건" },
    ],
    example: { sql: "WITH RECURSIVE T AS (SELECT 1 AS N UNION ALL SELECT N + 1 FROM T WHERE N < 5) SELECT SUM(N) FROM T;", out: "15" },
  },
  {
    id: "union-all",
    name: "UNION ALL · UNION",
    match: / UNION /,
    level: 9,
    role: "두 결과를 위아래로 붙여요. UNION ALL 은 그대로, UNION 은 똑같은 행을 하나로 줄여요. 열 개수가 같아야 해요.",
    usage: [{ code: "SELECT … UNION ALL SELECT … ORDER BY …", desc: "ORDER BY 는 맨 끝에 한 번만" }],
    example: { sql: "SELECT COUNT(*) FROM (SELECT 1 AS X UNION ALL SELECT 1) T;", out: "2" },
  },
  {
    id: "row-number",
    name: "ROW_NUMBER() OVER (…)",
    match: /ROW_NUMBER\(/,
    level: 7,
    role: "정렬한 순서대로 1, 2, 3 … 번호를 붙여요. 동점이어도 번호가 모두 달라서 '그룹마다 딱 한 건'을 고를 때 써요.",
    usage: [
      { code: "PARTITION BY MEMBER_ID", desc: "회원마다 번호를 1부터 새로" },
      { code: "ORDER BY LOAN_DATE, LOAN_ID", desc: "번호를 매기는 순서. 동점 기준까지 적어요" },
      { code: "바깥에서 WHERE RN = 1", desc: "윈도 함수 결과는 한 겹 감싸야 거를 수 있어요" },
    ],
    example: { sql: "SELECT TITLE, ROW_NUMBER() OVER (ORDER BY PRICE DESC, BOOK_ID) AS RN FROM BOOKS ORDER BY RN LIMIT 3;" },
  },
  {
    id: "rank",
    name: "RANK() · DENSE_RANK() OVER (…)",
    match: /(^|[^A-Z_])(DENSE_)?RANK\(/,
    level: 7,
    role: "순위를 매겨요. 동점이면 같은 순위인데, RANK 는 다음 순위를 건너뛰고(1, 1, 3) DENSE_RANK 는 안 건너뛰어요(1, 1, 2).",
    usage: [{ code: "RANK() OVER (PARTITION BY CATEGORY ORDER BY PRICE DESC)", desc: "분야마다 비싼 순 순위" }],
    example: { sql: "SELECT TITLE, PRICE, DENSE_RANK() OVER (ORDER BY PRICE DESC) AS RNK FROM BOOKS ORDER BY RNK, BOOK_ID LIMIT 3;" },
  },
  {
    id: "agg-over",
    name: "SUM · AVG · COUNT(…) OVER (…)",
    match: /(SUM|AVG|COUNT|MAX|MIN)\((\*|[A-Z_.]+|COUNT\(\*\))\) OVER/,
    level: 7,
    role: "행을 합치지 않고 집계 결과를 각 행 옆에 붙여요. GROUP BY 는 그룹당 한 줄이 되지만 이건 원래 줄이 모두 남아요.",
    usage: [
      { code: "AVG(PRICE) OVER ()", desc: "전체 평균을 모든 행에" },
      { code: "AVG(PRICE) OVER (PARTITION BY CATEGORY)", desc: "자기 분야의 평균을 각 행에" },
      { code: "SUM(N) OVER (ORDER BY MONTH)", desc: "ORDER BY 를 넣으면 처음부터 그 행까지의 누적" },
      { code: "SUM(COUNT(*)) OVER (…)", desc: "GROUP BY 가 끝난 뒤 계산되니 집계의 집계도 돼요" },
    ],
    example: { sql: "SELECT TITLE, PRICE, AVG(PRICE) OVER () AS AVG_PRICE FROM BOOKS ORDER BY BOOK_ID LIMIT 3;" },
  },
  {
    id: "lag",
    name: "LAG(열) · LEAD(열) OVER (…)",
    match: /(LAG|LEAD)\(/,
    level: 7,
    role: "LAG 는 정렬했을 때 바로 앞 행의 값, LEAD 는 바로 다음 행의 값을 가져와요. 앞 행이 없으면 NULL 이에요. '직전과의 차이'를 구하는 문제에 써요.",
    usage: [
      { code: "LAG(LOAN_DATE) OVER (PARTITION BY MEMBER_ID ORDER BY LOAN_DATE)", desc: "같은 회원의 바로 앞 대출일" },
      { code: "N - LAG(N) OVER (ORDER BY MONTH)", desc: "지난달보다 늘어난 수" },
      { code: "LAG(N, 2, 0)", desc: "두 행 앞의 값, 없으면 0" },
    ],
    example: { sql: "SELECT LOAN_ID, LOAN_DATE, LAG(LOAN_DATE) OVER (ORDER BY LOAN_ID) AS PREV FROM LOANS ORDER BY LOAN_ID LIMIT 3;" },
  },
  {
    id: "ntile",
    name: "NTILE(n) OVER (…)",
    match: /NTILE\(/,
    level: 10,
    role: "정렬한 행을 n 묶음으로 똑같이 나누고 묶음 번호를 붙여요. 나누어떨어지지 않으면 앞 묶음이 하나씩 더 많아요.",
    usage: [{ code: "NTILE(4) OVER (ORDER BY LOAN_COUNT DESC)", desc: "상위 25%가 1번 묶음" }],
    example: { sql: "SELECT MEMBER_ID, NTILE(4) OVER (ORDER BY MEMBER_ID) AS T FROM MEMBERS ORDER BY MEMBER_ID LIMIT 3;" },
  },
  {
    id: "elt",
    name: "ELT(번호, 값1, 값2, …)",
    match: /ELT\(/,
    level: NEVER,
    role: "번호에 해당하는 값을 골라요. 1이면 첫 번째 값이에요. 범위를 벗어나면 NULL 이에요. MySQL 전용이에요.",
    usage: [{ code: "ELT(DAYOFWEEK(d), '일', '월', '화', '수', '목', '금', '토')", desc: "요일 번호를 이름으로" }],
    example: { sql: "SELECT ELT(2, 'GOLD', 'SILVER', 'BRONZE');", out: "SILVER" },
  },
  {
    id: "insert-fn",
    name: "INSERT(글자, 시작, 길이, 새 글자)",
    match: /INSERT\(/,
    level: NEVER,
    role: "글자의 '시작'번째부터 '길이'만큼을 새 글자로 바꿔 끼워요. 표에 행을 넣는 INSERT INTO 와 이름만 같은 문자열 함수예요.",
    usage: [
      { code: "INSERT(PHONE, 5, 4, '****')", desc: "5번째부터 4글자를 가리기" },
      { code: "INSERT(s, 4, 0, '-')", desc: "길이를 0으로 하면 지우지 않고 끼워 넣기" },
    ],
    example: { sql: "SELECT INSERT('010-1234-5678', 5, 4, '****');", out: "010-****-5678" },
  },
  {
    id: "left-right",
    name: "LEFT(글자, n) · RIGHT(글자, n)",
    match: /(LEFT|RIGHT)\(/,
    level: NEVER,
    role: "왼쪽 또는 오른쪽에서 n글자를 잘라요. 표를 잇는 LEFT JOIN 과는 상관없어요.",
    usage: [
      { code: "LEFT(PHONE, 3)", desc: "앞 세 글자 → 010" },
      { code: "RIGHT(PHONE, 4)", desc: "뒤 네 글자" },
    ],
    example: { sql: "SELECT RIGHT('010-1234-5678', 4);", out: "5678" },
  },
  {
    id: "substr",
    name: "SUBSTR(글자, 시작, 길이)",
    match: /SUBSTR(ING)?\(/,
    level: 9,
    role: "글자의 일부를 잘라요. 시작 위치는 1부터 세고, 길이를 빼면 끝까지예요.",
    usage: [
      { code: "SUBSTR(s, 1, 4)", desc: "앞 네 글자" },
      { code: "SUBSTR(s, -4)", desc: "음수면 뒤에서부터. 끝 네 글자" },
    ],
    example: { sql: "SELECT SUBSTR('010-1234-5678', 5, 4);", out: "1234" },
  },
  {
    id: "concat",
    name: "CONCAT(a, b, …)",
    match: /(^|[^_A-Z])CONCAT\(/,
    level: 9,
    role: "글자를 이어 붙여요. 하나라도 NULL 이면 결과가 NULL 이에요. MySQL 에서는 || 가 '또는'이라 글자를 이을 때 못 써요.",
    usage: [{ code: "CONCAT(CITY, ' ', NAME)", desc: "도시와 이름 사이에 빈칸 넣어 잇기" }],
    example: { sql: "SELECT CONCAT('서울', ' ', '도서관');", out: "서울 도서관" },
  },
];

export interface UsedTerms {
  /** Not taught yet at this point of the course: shown open. */
  fresh: SqlTerm[];
  /** Already met in an earlier (or this) level: shown folded. */
  known: SqlTerm[];
}

export function termsIn(sql: string, terms = SQL_TERMS, dialect: Dialect = "mysql"): SqlTerm[] {
  const text = ` ${sqlSkeleton(sql, dialect)} `;
  return terms.filter((t) => t.match.test(text));
}

/** Terms used by the answers of a problem. Mock exam problems (level 0) assume the whole course. */
export function usedTerms(queries: string[], level: number, terms = SQL_TERMS, dialect: Dialect = "mysql"): UsedTerms {
  const at = level === 0 ? 10 : level;
  const ids = new Set(queries.flatMap((q) => termsIn(q, terms, dialect).map((t) => t.id)));
  const used = terms.filter((t) => ids.has(t.id));
  return { fresh: used.filter((t) => t.level > at), known: used.filter((t) => t.level <= at) };
}
