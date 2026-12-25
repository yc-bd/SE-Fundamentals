/**
 * SQL Cheatsheet (shown above level 1 at /sql/cheatsheet).
 * Pure data: the order SQL is written vs run, then one chapter per SQL level
 * (syntax rows + tips + runnable examples on the library database), then the
 * coding-test checklist and the MySQL / PostgreSQL differences.
 * The PostgreSQL edition is built from this one in postgresSheet.ts.
 * Every `examples[].sql` runs on the sample database and returns rows
 * (checked natively by scripts/verify-sql.check.ts).
 */

export const SQL_CHEATSHEET_ID = "cheatsheet";
export const SQL_CHEATSHEET_TITLE = "SQL Cheatsheet";

export interface SqlCheatRow {
  code: string;
  desc: string;
  /** Short badge, e.g. "MySQL", "주의". */
  tag?: string;
}

export interface SqlCheatExample {
  title: string;
  sql: string;
}

export interface SqlCheatChapter {
  /** Anchor id: "lv-1" … "lv-10" for level chapters. */
  id: string;
  title: string;
  /** SQL level this chapter matches (links to its problems). */
  level?: number;
  summary: string;
  rows: SqlCheatRow[];
  tips: string[];
  examples: SqlCheatExample[];
}

/** Clause order as written, with what each clause does. */
export const WRITE_ORDER: { clause: string; role: string }[] = [
  { clause: "SELECT", role: "보여 줄 열 · 계산식 · 별칭" },
  { clause: "FROM", role: "어느 테이블에서" },
  { clause: "JOIN … ON", role: "다른 테이블 붙이기" },
  { clause: "WHERE", role: "행 거르기 (묶기 전)" },
  { clause: "GROUP BY", role: "같은 값끼리 묶기" },
  { clause: "HAVING", role: "그룹 거르기 (묶은 뒤)" },
  { clause: "ORDER BY", role: "정렬" },
  { clause: "LIMIT", role: "앞에서 몇 행만" },
];

/** Logical processing order: the step number is what runs first. */
export const RUN_ORDER: { clause: string; role: string }[] = [
  { clause: "FROM · JOIN … ON", role: "테이블을 붙여 큰 표 하나를 만든다" },
  { clause: "WHERE", role: "행 하나씩 보고 조건에 안 맞으면 버린다" },
  { clause: "GROUP BY", role: "남은 행을 그룹으로 묶는다" },
  { clause: "HAVING", role: "그룹 단위 조건 (집계 함수 사용 가능)" },
  { clause: "SELECT", role: "열 계산 · 별칭 만들기 · 윈도 함수 계산" },
  { clause: "DISTINCT", role: "중복 행 제거" },
  { clause: "ORDER BY", role: "정렬 (SELECT 별칭 사용 가능)" },
  { clause: "LIMIT / OFFSET", role: "잘라내기" },
];

/** What the run order explains, as "증상 → 이유 → 해결". */
export const ORDER_RULES: { rule: string; why: string }[] = [
  { rule: "WHERE에서 SELECT 별칭을 못 쓴다", why: "WHERE(2단계)가 SELECT(5단계)보다 먼저 실행돼서 별칭이 아직 없어요. 식을 다시 쓰거나 서브쿼리로 감싸요." },
  { rule: "ORDER BY에서는 별칭을 쓸 수 있다", why: "ORDER BY(7단계)는 SELECT 뒤라서 별칭이 이미 있어요. ORDER BY 2처럼 열 번호도 돼요." },
  { rule: "WHERE에 COUNT · SUM 같은 집계 함수 금지", why: "WHERE 시점엔 아직 묶지 않아서 집계할 그룹이 없어요. 그룹 조건은 HAVING에 써요." },
  { rule: "윈도 함수 결과로 거르려면 서브쿼리가 필요", why: "ROW_NUMBER()는 SELECT(5단계)에서 계산돼요. WHERE rn = 1은 바깥 쿼리에서 걸어요." },
  { rule: "GROUP BY 뒤 SELECT에는 묶은 열과 집계만", why: "그룹마다 한 행이 나오니 묶지 않은 열은 값이 여러 개예요. MySQL은 막지 않지만 아무 값이나 나와서 오답이 돼요." },
  { rule: "LEFT JOIN의 오른쪽 조건은 ON에 쓴다", why: "WHERE는 JOIN이 끝난 뒤라서 오른쪽이 NULL인 행이 지워지고 INNER JOIN과 같아져요." },
  { rule: "DISTINCT는 ORDER BY 전에 적용된다", why: "SELECT DISTINCT에 없는 열로 정렬하면 어떤 행 기준인지 모호해서 DB에 따라 에러가 나요." },
];

/** Steps for reading and solving a coding-test SQL problem. */
export const SOLVE_STEPS: string[] = [
  "출력 열과 순서, 열 이름(별칭)을 먼저 적는다. 문제의 예시 결과 표가 정답 형식이에요.",
  "필요한 테이블과 연결 키(어떤 ID로 JOIN?)를 표시한다. 1:N 관계면 JOIN 뒤 행 수가 불어나요.",
  "행 조건(WHERE)과 그룹 조건(HAVING)을 나눈다. '~별'이라는 말이 나오면 GROUP BY.",
  "정렬 조건을 끝까지 읽는다. '같으면 ~ 순으로'가 있으면 ORDER BY에 두 번째 열까지.",
  "NULL이 나오는 열이 있는지 본다. 없는 값을 0이나 '없음'으로 바꾸라는 말이 있는지 확인해요.",
  "작게 쪼개서 실행한다. FROM/JOIN만 → WHERE 추가 → GROUP BY 추가 순으로 결과를 확인해요.",
];

export const SQL_CHAPTERS: SqlCheatChapter[] = [
  {
    id: "lv-1",
    level: 1,
    title: "SELECT · WHERE",
    summary: "열 고르기와 행 거르기. 비교 · 논리 연산과 NULL 검사가 핵심이에요.",
    rows: [
      { code: "SELECT *\nFROM BOOKS;", desc: "모든 열. 코테 제출 답에는 열을 직접 적어요" },
      { code: "SELECT TITLE AS 제목, PRICE * 0.9 AS SALE", desc: "AS 별칭 · 계산 열 (AS는 생략 가능)" },
      { code: "WHERE PRICE >= 20000 AND CATEGORY = 'IT'", desc: "문자열은 작은따옴표. = 하나가 같다" },
      { code: "WHERE A <> B   -- 또는 A != B", desc: "같지 않다" },
      { code: "WHERE CITY IN ('서울', '부산')", desc: "여러 값 중 하나 (OR 여러 개 대신)" },
      { code: "WHERE PRICE BETWEEN 10000 AND 20000", desc: "양 끝 포함 (>= AND <=)" },
      { code: "WHERE PHONE IS NULL\nWHERE PHONE IS NOT NULL", desc: "NULL 검사는 IS만. = NULL은 항상 거짓", tag: "주의" },
      { code: "WHERE (A OR B) AND C", desc: "AND가 OR보다 먼저 묶여요. 괄호로 의도를 고정" },
      { code: "WHERE NOT CATEGORY = '만화'", desc: "부정" },
    ],
    tips: [
      "NULL과의 비교(=, <>, >)는 결과가 '모름'이라 행이 남지 않아요. CITY <> '서울'에는 CITY가 NULL인 행이 빠져요.",
      "NOT IN (…) 목록에 NULL이 하나라도 있으면 결과가 0행이 돼요. 서브쿼리면 NOT EXISTS가 안전해요.",
      "문자열 비교는 대소문자를 구분하는지 DB마다 달라요 (MySQL 기본은 구분 안 함).",
    ],
    examples: [
      { title: "연락처가 없는 회원", sql: "SELECT MEMBER_ID, NAME, CITY\nFROM MEMBERS\nWHERE PHONE IS NULL;" },
      { title: "IT · 과학 분야의 2만 원 이하 책", sql: "SELECT TITLE, CATEGORY, PRICE\nFROM BOOKS\nWHERE CATEGORY IN ('IT', '과학')\n  AND PRICE <= 20000;" },
    ],
  },
  {
    id: "lv-2",
    level: 2,
    title: "정렬 · LIMIT · DISTINCT · LIKE",
    summary: "결과 순서를 정하고, 위에서 몇 개만, 중복 없이, 패턴으로 찾기.",
    rows: [
      { code: "ORDER BY PRICE DESC, BOOK_ID ASC", desc: "여러 기준. 앞 기준이 같을 때만 다음 기준을 봐요" },
      { code: "ORDER BY 2 DESC", desc: "SELECT 두 번째 열 기준 (가독성은 떨어져요)" },
      { code: "LIMIT 3", desc: "앞에서 3행", tag: "MySQL" },
      { code: "LIMIT 5 OFFSET 10\nLIMIT 10, 5", desc: "11번째부터 5행 (두 줄은 같은 뜻)", tag: "MySQL" },
      { code: "SELECT DISTINCT CITY", desc: "중복 제거 (선택한 열 조합 전체 기준)" },
      { code: "WHERE TITLE LIKE '%데이터%'", desc: "% = 0글자 이상 아무거나" },
      { code: "WHERE NAME LIKE '김_'", desc: "_ = 정확히 한 글자" },
      { code: "ORDER BY PHONE IS NULL, PHONE", desc: "NULL을 맨 뒤로 (MySQL은 ASC에서 NULL이 앞)" },
    ],
    tips: [
      "정답 판정은 행 순서까지 봐요. '같으면 ID 오름차순'처럼 두 번째 기준이 있으면 꼭 넣어요. 동점인데 기준이 없으면 실행할 때마다 순서가 바뀔 수 있어요.",
      "최댓값 하나를 구할 때 ORDER BY … LIMIT 1은 동점이 여러 개면 하나만 나와요. '모두'를 구하라면 WHERE x = (SELECT MAX(x) …).",
      "COUNT(DISTINCT CITY)는 서로 다른 도시 수. SELECT DISTINCT와 섞어 헷갈리지 말아요.",
    ],
    examples: [
      { title: "가장 비싼 책 3권 (같으면 번호순)", sql: "SELECT BOOK_ID, TITLE, PRICE\nFROM BOOKS\nORDER BY PRICE DESC, BOOK_ID\nLIMIT 3;" },
      { title: "제목에 '데이터'가 들어간 책", sql: "SELECT TITLE\nFROM BOOKS\nWHERE TITLE LIKE '%데이터%'\nORDER BY TITLE;" },
    ],
  },
  {
    id: "lv-3",
    level: 3,
    title: "GROUP BY · 집계 · HAVING",
    summary: "'~별 개수 · 합계 · 평균'은 GROUP BY + 집계 함수. 그룹 조건은 HAVING.",
    rows: [
      { code: "COUNT(*)", desc: "행 개수 (NULL 포함)" },
      { code: "COUNT(PHONE)", desc: "NULL이 아닌 값 개수" },
      { code: "COUNT(DISTINCT MEMBER_ID)", desc: "서로 다른 값 개수" },
      { code: "SUM(x) · AVG(x) · MIN(x) · MAX(x)", desc: "NULL은 계산에서 빠져요 (AVG 분모도)" },
      { code: "SELECT CATEGORY, COUNT(*) AS CNT\nFROM BOOKS\nGROUP BY CATEGORY", desc: "분야별 책 수" },
      { code: "HAVING COUNT(*) >= 5", desc: "묶은 뒤 그룹 거르기" },
      { code: "GROUP BY CATEGORY, YEAR(PUBLISHED_AT)", desc: "여러 열로 묶기 (조합마다 한 행)" },
      { code: "ROUND(AVG(PRICE), 1)", desc: "소수 첫째 자리까지 반올림" },
      { code: "SELECT COUNT(*) FROM BOOKS", desc: "GROUP BY 없이 집계하면 전체가 한 그룹 → 1행" },
    ],
    tips: [
      "WHERE와 HAVING 둘 다 쓸 수 있으면 WHERE가 먼저 행을 줄여서 빨라요. 집계 결과로 거를 때만 HAVING.",
      "AVG(x)는 NULL 행을 빼고 나눠요. NULL을 0으로 치려면 AVG(COALESCE(x, 0)).",
      "그룹이 0개인 카테고리는 결과에 안 나와요. 0도 보여 주려면 기준 테이블에서 LEFT JOIN (5장).",
    ],
    examples: [
      { title: "분야별 책 수 · 평균 가격", sql: "SELECT CATEGORY, COUNT(*) AS CNT, ROUND(AVG(PRICE), 0) AS AVG_PRICE\nFROM BOOKS\nGROUP BY CATEGORY\nORDER BY CNT DESC, CATEGORY;" },
      { title: "5번 이상 빌린 회원", sql: "SELECT MEMBER_ID, COUNT(*) AS LOANS\nFROM LOANS\nGROUP BY MEMBER_ID\nHAVING COUNT(*) >= 5\nORDER BY LOANS DESC, MEMBER_ID;" },
    ],
  },
  {
    id: "lv-4",
    level: 4,
    title: "날짜 · 문자 · 숫자 함수 · CASE · NULL 처리",
    summary: "코테 단골 함수 모음. 날짜 꺼내기 · 형식 바꾸기 · NULL 대체 · 조건 분기.",
    rows: [
      { code: "YEAR(d) · MONTH(d) · DAY(d)", desc: "날짜에서 숫자 꺼내기", tag: "MySQL" },
      { code: "DATE_FORMAT(d, '%Y-%m-%d')", desc: "날짜를 문자열로. 출력 형식 맞출 때 필수", tag: "MySQL" },
      { code: "DATEDIFF(끝, 시작)", desc: "며칠 차이 (끝 − 시작). 대여 기간은 + 1 하는지 확인", tag: "MySQL" },
      { code: "d BETWEEN '2024-01-01' AND '2024-03-31'", desc: "날짜 범위 (DATE 열). DATETIME 열이면 끝날 23:59:59 이후가 빠져요", tag: "주의" },
      { code: "IFNULL(PHONE, '없음')\nCOALESCE(a, b, c)", desc: "NULL 대체. COALESCE는 첫 번째 NULL 아닌 값" },
      { code: "IF(조건, 참일 때, 거짓일 때)", desc: "간단한 분기", tag: "MySQL" },
      { code: "CASE WHEN PRICE >= 30000 THEN '고가'\n     WHEN PRICE >= 15000 THEN '중가'\n     ELSE '저가' END", desc: "여러 분기. 위에서부터 처음 맞는 것 하나" },
      { code: "ROUND(x, 1) · TRUNCATE(x, 1)\nCEIL(x) · FLOOR(x) · ABS(x)", desc: "반올림 · 버림 · 올림 · 내림 · 절댓값" },
      { code: "CONCAT(a, '-', b)", desc: "문자열 잇기. 하나라도 NULL이면 결과 NULL", tag: "MySQL" },
      { code: "SUBSTR(s, 1, 3) · LEFT(s, 3) · RIGHT(s, 4)", desc: "부분 문자열 (1부터 셈)" },
      { code: "LENGTH(s) · CHAR_LENGTH(s)", desc: "MySQL LENGTH는 바이트 수 (한글 3), 글자 수는 CHAR_LENGTH", tag: "주의" },
      { code: "UPPER · LOWER · TRIM · REPLACE(s, 'a', 'b')", desc: "대소문자 · 공백 제거 · 바꾸기" },
    ],
    tips: [
      "DATE_FORMAT 형식: %Y 2024, %y 24, %m 01, %c 1, %d 05, %e 5, %H 시(24), %i 분, %s 초. 월(%m)과 분(%i)을 헷갈리지 말아요.",
      "MySQL에서 7 / 2 는 3.5000이에요(정수끼리 나눠도 소수). 몫만 필요하면 7 DIV 2 = 3, 0으로 나누면 오류가 아니라 NULL이에요.",
      "CASE에 ELSE가 없으면 맞지 않는 행은 NULL이에요.",
      "'~월별'이면 MONTH(d)로 묶고, '~년 ~월별'이면 DATE_FORMAT(d, '%Y-%m')으로 묶어야 연도가 섞이지 않아요.",
    ],
    examples: [
      { title: "출간 연도 · 가격대 · 연락처 표시", sql: "SELECT TITLE,\n       YEAR(PUBLISHED_AT) AS PUB_YEAR,\n       CASE WHEN PRICE >= 30000 THEN '고가'\n            WHEN PRICE >= 15000 THEN '중가'\n            ELSE '저가' END AS PRICE_BAND\nFROM BOOKS\nORDER BY BOOK_ID\nLIMIT 8;" },
      { title: "대여 기간(일)과 반납 상태", sql: "SELECT LOAN_ID,\n       DATE_FORMAT(LOAN_DATE, '%m/%d') AS LOANED,\n       IFNULL(RETURN_DATE, '미반납') AS RETURNED,\n       DATEDIFF(RETURN_DATE, LOAN_DATE) AS DAYS\nFROM LOANS\nORDER BY LOAN_ID\nLIMIT 8;" },
    ],
  },
  {
    id: "lv-5",
    level: 5,
    title: "JOIN (INNER · LEFT)",
    summary: "두 테이블을 키로 이어 붙이기. 짝이 없는 행을 남길지(LEFT) 버릴지(INNER)가 핵심이에요.",
    rows: [
      { code: "FROM BOOKS B\nJOIN AUTHORS A ON B.AUTHOR_ID = A.AUTHOR_ID", desc: "INNER JOIN: 양쪽 다 짝이 있는 행만" },
      { code: "FROM AUTHORS A\nLEFT JOIN BOOKS B ON A.AUTHOR_ID = B.AUTHOR_ID", desc: "왼쪽은 전부 남기고, 짝이 없으면 오른쪽이 NULL" },
      { code: "LEFT JOIN … WHERE B.BOOK_ID IS NULL", desc: "안티 조인: 짝이 없는 행만 (예: 책이 없는 작가)" },
      { code: "COUNT(B.BOOK_ID)", desc: "LEFT JOIN 뒤 개수는 오른쪽 열로 세야 0이 나와요 (COUNT(*)은 1)", tag: "주의" },
      { code: "JOIN … USING (AUTHOR_ID)", desc: "같은 이름 열로 잇기" },
      { code: "FROM A, B WHERE A.ID = B.ID", desc: "옛 문법 (INNER JOIN과 같음). 조건을 빼먹으면 곱집합" },
      { code: "B.TITLE, A.AUTHOR_NAME", desc: "열 이름이 겹치면 별칭.열로 (ambiguous 에러 방지)" },
    ],
    tips: [
      "1:N JOIN은 행이 늘어나요. 회원 1명이 대출 5건이면 5행. SUM이 부풀면 JOIN 순서와 COUNT(DISTINCT)를 의심해요.",
      "LEFT JOIN 오른쪽 테이블 조건(예: 2024년 대출만)은 ON에 붙여요. WHERE에 쓰면 짝 없는 행이 사라져요.",
      "RIGHT JOIN은 테이블 순서를 바꾼 LEFT JOIN으로 쓰면 읽기 쉬워요. FULL OUTER JOIN은 MySQL에 없어서 LEFT ∪ RIGHT(UNION)로 만들어요.",
    ],
    examples: [
      { title: "책 제목과 작가 이름", sql: "SELECT B.TITLE, A.AUTHOR_NAME\nFROM BOOKS B\nJOIN AUTHORS A ON B.AUTHOR_ID = A.AUTHOR_ID\nORDER BY B.BOOK_ID\nLIMIT 8;" },
      { title: "작가별 책 수 (0권 포함)", sql: "SELECT A.AUTHOR_NAME, COUNT(B.BOOK_ID) AS BOOKS\nFROM AUTHORS A\nLEFT JOIN BOOKS B ON A.AUTHOR_ID = B.AUTHOR_ID\nGROUP BY A.AUTHOR_ID, A.AUTHOR_NAME\nORDER BY BOOKS, A.AUTHOR_ID;" },
      { title: "한 번도 대출되지 않은 책", sql: "SELECT B.BOOK_ID, B.TITLE\nFROM BOOKS B\nLEFT JOIN LOANS L ON B.BOOK_ID = L.BOOK_ID\nWHERE L.LOAN_ID IS NULL\nORDER BY B.BOOK_ID;" },
    ],
  },
  {
    id: "lv-6",
    level: 6,
    title: "서브쿼리 · WITH",
    summary: "쿼리 안의 쿼리. 값 하나 · 목록 · 임시 테이블로 쓰고, 길어지면 WITH로 이름을 붙여요.",
    rows: [
      { code: "WHERE PRICE > (SELECT AVG(PRICE) FROM BOOKS)", desc: "스칼라 서브쿼리: 값 하나와 비교" },
      { code: "WHERE MEMBER_ID IN (SELECT MEMBER_ID FROM LOANS)", desc: "목록 서브쿼리" },
      { code: "WHERE EXISTS (SELECT 1 FROM LOANS L\n              WHERE L.MEMBER_ID = M.MEMBER_ID)", desc: "상관 서브쿼리: 바깥 행마다 존재 여부" },
      { code: "WHERE NOT EXISTS (…)", desc: "없는 것 찾기. NOT IN보다 NULL에 안전" },
      { code: "FROM (SELECT …) AS T", desc: "인라인 뷰: 결과를 테이블처럼 (MySQL은 별칭 필수)" },
      { code: "WITH T AS (\n  SELECT …\n)\nSELECT … FROM T", desc: "CTE: 이름 붙인 서브쿼리. 여러 개는 쉼표로" },
      { code: "WHERE (CATEGORY, PRICE) IN\n  (SELECT CATEGORY, MAX(PRICE) FROM BOOKS GROUP BY CATEGORY)", desc: "그룹별 최댓값 행 (동점 모두)" },
      { code: "SELECT TITLE, (SELECT COUNT(*) FROM LOANS L\n               WHERE L.BOOK_ID = B.BOOK_ID) AS CNT", desc: "SELECT 안의 상관 서브쿼리" },
    ],
    tips: [
      "'평균보다 큰', '가장 ~한' 문제는 스칼라 서브쿼리가 가장 짧아요.",
      "'그룹별 최댓값을 가진 행 전체'는 (그룹, 값) IN 서브쿼리나 윈도 함수 RANK()로 풀어요. GROUP BY만으로 다른 열을 같이 뽑으면 틀려요.",
      "WITH는 위에서 아래로 읽히니 단계별로 나눠 디버깅하기 좋아요. 코테에서 복잡한 문제는 WITH부터 써요.",
    ],
    examples: [
      { title: "평균보다 비싼 책", sql: "SELECT TITLE, PRICE\nFROM BOOKS\nWHERE PRICE > (SELECT AVG(PRICE) FROM BOOKS)\nORDER BY PRICE DESC, BOOK_ID;" },
      { title: "분야별 가장 비싼 책 (동점 포함)", sql: "SELECT CATEGORY, TITLE, PRICE\nFROM BOOKS\nWHERE (CATEGORY, PRICE) IN (\n  SELECT CATEGORY, MAX(PRICE) FROM BOOKS GROUP BY CATEGORY\n)\nORDER BY CATEGORY, BOOK_ID;" },
      { title: "WITH: 회원별 대출 수 → 3건 이상", sql: "WITH CNT AS (\n  SELECT MEMBER_ID, COUNT(*) AS N\n  FROM LOANS\n  GROUP BY MEMBER_ID\n)\nSELECT M.NAME, C.N\nFROM CNT C\nJOIN MEMBERS M ON M.MEMBER_ID = C.MEMBER_ID\nWHERE C.N >= 3\nORDER BY C.N DESC, M.MEMBER_ID;" },
    ],
  },
  {
    id: "lv-7",
    level: 7,
    title: "윈도 함수",
    summary: "행을 줄이지 않고 그룹 안 순위 · 누적합 · 이전 값을 옆에 붙여요. OVER(PARTITION BY … ORDER BY …).",
    rows: [
      { code: "ROW_NUMBER() OVER (ORDER BY PRICE DESC)", desc: "1, 2, 3, 4 (동점도 다른 번호)" },
      { code: "RANK() OVER (…)", desc: "1, 2, 2, 4 (동점 같은 순위, 다음은 건너뜀)" },
      { code: "DENSE_RANK() OVER (…)", desc: "1, 2, 2, 3 (건너뛰지 않음)" },
      { code: "… OVER (PARTITION BY CATEGORY ORDER BY PRICE DESC)", desc: "분야마다 순위를 1부터 다시" },
      { code: "SUM(x) OVER (ORDER BY d)", desc: "누적 합 (같은 d는 한꺼번에 더해져요)" },
      { code: "SUM(x) OVER (PARTITION BY g)", desc: "그룹 합계를 각 행 옆에 (비율 계산에)" },
      { code: "LAG(x) OVER (ORDER BY d)\nLEAD(x) OVER (ORDER BY d)", desc: "이전 행 값 / 다음 행 값 (없으면 NULL)" },
      { code: "AVG(x) OVER (ORDER BY d\n  ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)", desc: "이동 평균 (최근 3행)" },
      { code: "NTILE(4) OVER (ORDER BY x)", desc: "4등분 (사분위)" },
    ],
    tips: [
      "그룹별 TOP N: 서브쿼리 안에서 ROW_NUMBER()/RANK() → 바깥에서 WHERE RN <= N. 동점을 다 넣으라면 RANK.",
      "윈도 함수는 MySQL 8.0부터 돼요. 프로그래머스 MySQL은 8.0이라 사용 가능해요.",
      "GROUP BY는 행을 줄이고, 윈도 함수는 행 수를 그대로 둬요. '각 행 옆에 그룹 평균'은 윈도 함수.",
    ],
    examples: [
      { title: "분야별 가격 순위", sql: "SELECT CATEGORY, TITLE, PRICE,\n       RANK() OVER (PARTITION BY CATEGORY ORDER BY PRICE DESC) AS RNK\nFROM BOOKS\nORDER BY CATEGORY, RNK, BOOK_ID\nLIMIT 12;" },
      { title: "분야별 가장 비싼 책 1권씩 (TOP 1)", sql: "SELECT CATEGORY, TITLE, PRICE\nFROM (\n  SELECT CATEGORY, TITLE, PRICE,\n         ROW_NUMBER() OVER (PARTITION BY CATEGORY\n                            ORDER BY PRICE DESC, BOOK_ID) AS RN\n  FROM BOOKS\n) T\nWHERE RN = 1\nORDER BY CATEGORY;" },
      { title: "월별 대출 수와 누적, 전월 대비", sql: "WITH M AS (\n  SELECT MONTH(LOAN_DATE) AS MON, COUNT(*) AS CNT\n  FROM LOANS\n  GROUP BY MONTH(LOAN_DATE)\n)\nSELECT MON, CNT,\n       SUM(CNT) OVER (ORDER BY MON) AS RUNNING,\n       CNT - LAG(CNT) OVER (ORDER BY MON) AS DIFF\nFROM M\nORDER BY MON;" },
    ],
  },
  {
    id: "lv-8",
    level: 8,
    title: "조건부 집계 · 피벗",
    summary: "집계 함수 안에 CASE를 넣으면 조건별 개수 · 합계를 한 행에 펼칠 수 있어요.",
    rows: [
      { code: "SUM(CASE WHEN GENDER = 'F' THEN 1 ELSE 0 END)", desc: "조건에 맞는 행 수" },
      { code: "COUNT(CASE WHEN … THEN 1 END)", desc: "같은 뜻 (ELSE 없음 → NULL은 안 셈)" },
      { code: "SUM(GENDER = 'F')", desc: "MySQL은 참이 1이라 이렇게도 돼요", tag: "MySQL" },
      { code: "AVG(CASE WHEN RETURN_DATE IS NULL THEN 1.0 ELSE 0 END)", desc: "비율 (0~1)" },
      { code: "SUM(CASE WHEN CATEGORY = 'IT' THEN PRICE END)", desc: "조건에 맞는 값만 합 (없으면 NULL)" },
      { code: "GROUP BY CITY\n-- 열마다 SUM(CASE …) 하나씩", desc: "피벗: 행 값을 열로 펼치기" },
    ],
    tips: [
      "'~별 ○○ 수와 △△ 수'처럼 한 행에 여러 조건 개수가 나오면 조건부 집계예요. 쿼리를 여러 번 JOIN하지 않아도 돼요.",
      "비율을 %로: ROUND(100.0 * SUM(…) / COUNT(*), 1). MySQL의 / 는 소수로 나눠지니 자릿수만 ROUND로 맞추면 돼요.",
      "SUM(CASE … END)는 해당 행이 없으면 NULL이에요. 0이 필요하면 ELSE 0을 넣거나 COALESCE.",
    ],
    examples: [
      { title: "도시별 성별 회원 수 (피벗)", sql: "SELECT CITY,\n       SUM(CASE WHEN GENDER = 'M' THEN 1 ELSE 0 END) AS MALE,\n       SUM(CASE WHEN GENDER = 'F' THEN 1 ELSE 0 END) AS FEMALE,\n       COUNT(*) AS TOTAL\nFROM MEMBERS\nGROUP BY CITY\nORDER BY TOTAL DESC, CITY;" },
      { title: "월별 대출 수 · 미반납 비율(%)", sql: "SELECT MONTH(LOAN_DATE) AS MON,\n       COUNT(*) AS LOANS,\n       ROUND(100.0 * SUM(CASE WHEN RETURN_DATE IS NULL THEN 1 ELSE 0 END) / COUNT(*), 1) AS OPEN_PCT\nFROM LOANS\nGROUP BY MONTH(LOAN_DATE)\nORDER BY MON;" },
    ],
  },
  {
    id: "lv-9",
    level: 9,
    title: "다중 JOIN · 문자열 · 날짜 심화",
    summary: "테이블 셋 이상을 잇고, 문자열을 합치거나 날짜 구간을 계산해요.",
    rows: [
      { code: "FROM LOANS L\nJOIN MEMBERS M ON M.MEMBER_ID = L.MEMBER_ID\nJOIN BOOKS B   ON B.BOOK_ID = L.BOOK_ID", desc: "사실(대출) 테이블을 가운데 두고 양쪽을 붙여요" },
      { code: "GROUP_CONCAT(TITLE ORDER BY TITLE SEPARATOR ', ')", desc: "그룹 안 문자열 합치기", tag: "MySQL" },
      { code: "DATE_ADD(d, INTERVAL 7 DAY)\nDATE_SUB(d, INTERVAL 1 MONTH)", desc: "날짜 더하기 · 빼기", tag: "MySQL" },
      { code: "LPAD(ID, 5, '0')", desc: "왼쪽 채우기 (00042)", tag: "MySQL" },
      { code: "SUBSTRING_INDEX(EMAIL, '@', -1)", desc: "구분자 기준 자르기 (도메인)", tag: "MySQL" },
      { code: "INSTR(s, '-') · LOCATE('-', s)", desc: "문자 위치 (없으면 0)" },
      { code: "WHERE d >= '2024-03-01' AND d < '2024-04-01'", desc: "한 달 범위는 반열린 구간이 가장 안전 (DATETIME도 OK)" },
      { code: "UNION / UNION ALL", desc: "결과 위아래로 붙이기. UNION은 중복 제거, ALL은 그대로 (빠름)" },
    ],
    tips: [
      "JOIN을 하나씩 추가하면서 행 수를 확인해요. 행 수가 갑자기 커지면 ON 조건이 빠졌거나 1:N이 겹친 거예요.",
      "같은 테이블을 두 번 JOIN(셀프 조인)할 땐 별칭을 다르게: FROM LOANS A JOIN LOANS B ON …",
      "UNION 하는 쿼리들은 열 개수와 순서가 같아야 해요. ORDER BY는 맨 끝에 한 번만.",
    ],
    examples: [
      { title: "대출 기록 + 회원 이름 + 책 제목", sql: "SELECT L.LOAN_DATE, M.NAME, B.TITLE\nFROM LOANS L\nJOIN MEMBERS M ON M.MEMBER_ID = L.MEMBER_ID\nJOIN BOOKS B ON B.BOOK_ID = L.BOOK_ID\nWHERE L.LOAN_DATE >= '2024-03-01' AND L.LOAN_DATE < '2024-04-01'\nORDER BY L.LOAN_DATE, L.LOAN_ID;" },
      { title: "회원별 빌린 분야 목록", sql: "SELECT M.NAME, GROUP_CONCAT(DISTINCT B.CATEGORY ORDER BY B.CATEGORY SEPARATOR ', ') AS CATEGORIES\nFROM LOANS L\nJOIN MEMBERS M ON M.MEMBER_ID = L.MEMBER_ID\nJOIN BOOKS B ON B.BOOK_ID = L.BOOK_ID\nGROUP BY M.MEMBER_ID, M.NAME\nORDER BY M.MEMBER_ID\nLIMIT 8;" },
    ],
  },
  {
    id: "lv-10",
    level: 10,
    title: "WITH RECURSIVE",
    summary: "빠진 숫자 · 시간대 · 날짜를 만들어 0인 칸까지 채울 때 써요.",
    rows: [
      { code: "WITH RECURSIVE H AS (\n  SELECT 0 AS N\n  UNION ALL\n  SELECT N + 1 FROM H WHERE N < 23\n)\nSELECT N FROM H", desc: "0~23 숫자 만들기 (시작 행 + 반복 규칙 + 멈춤 조건)" },
      { code: "FROM H\nLEFT JOIN (집계) T ON T.HOUR = H.N", desc: "만든 숫자표에 LEFT JOIN → 없는 칸은 0으로" },
      { code: "COALESCE(T.CNT, 0)", desc: "빈 칸을 0으로" },
    ],
    tips: [
      "프로그래머스 '입양 시각 구하기(2)' 같은 문제가 이 패턴이에요: 숫자표 만들기 → LEFT JOIN → COALESCE.",
      "멈춤 조건(WHERE N < 23)을 빼먹으면 끝없이 돌아요. 실행기가 5초 뒤 멈춰요.",
      "MySQL은 8.0부터 WITH RECURSIVE를 지원해요.",
    ],
    examples: [
      { title: "1~12월 대출 수 (0인 달도 표시)", sql: "WITH RECURSIVE MON AS (\n  SELECT 1 AS M\n  UNION ALL\n  SELECT M + 1 FROM MON WHERE M < 12\n)\nSELECT MON.M AS MONTH, COUNT(L.LOAN_ID) AS LOANS\nFROM MON\nLEFT JOIN LOANS L ON MONTH(L.LOAN_DATE) = MON.M\nGROUP BY MON.M\nORDER BY MON.M;" },
    ],
  },
];

/** Final checklist before submitting. */
export const SUBMIT_CHECKLIST: string[] = [
  "열 순서 · 개수 · 별칭이 예시 결과와 같은가",
  "ORDER BY가 문제에 적힌 기준을 전부 담았나 (동점 처리 포함)",
  "NULL 행을 어떻게 다루라고 했나 (제외? 0? '없음'?)",
  "날짜 출력 형식이 맞나 (DATE_FORMAT '%Y-%m-%d', 시간 포함 여부)",
  "LEFT JOIN 뒤 WHERE에 오른쪽 열 조건을 걸지 않았나",
  "GROUP BY 없이 SELECT에 집계와 일반 열을 섞지 않았나",
  "반올림 자릿수(ROUND, TRUNCATE)가 문제와 맞나",
  "세미콜론 하나 · 쿼리 하나만 제출했나",
];

/** Same job in MySQL and PostgreSQL. */
export const DIALECT_DIFFS: { job: string; mysql: string; postgres: string }[] = [
  { job: "NULL 대체", mysql: "IFNULL(a, b)", postgres: "COALESCE(a, b)" },
  { job: "날짜 → 문자열", mysql: "DATE_FORMAT(d, '%Y-%m')", postgres: "TO_CHAR(d, 'YYYY-MM')" },
  { job: "연 · 월 꺼내기", mysql: "YEAR(d), MONTH(d)", postgres: "EXTRACT(YEAR FROM d)" },
  { job: "날짜 차이(일)", mysql: "DATEDIFF(a, b)", postgres: "a - b" },
  { job: "14일 뒤", mysql: "DATE_ADD(d, INTERVAL 14 DAY)", postgres: "d + 14" },
  { job: "날짜에 LIKE", mysql: "d LIKE '2024-12%' (됨)", postgres: "오류. 범위나 TO_CHAR 로" },
  { job: "두 갈래 분기", mysql: "IF(c, a, b) · CASE", postgres: "CASE 만" },
  { job: "조건에 맞는 행 수", mysql: "SUM(c)", postgres: "COUNT(*) FILTER (WHERE c)" },
  { job: "정규식", mysql: "s REGEXP '데이터|SQL'", postgres: "s ~ '데이터|SQL'" },
  { job: "그룹 글자 합치기", mysql: "GROUP_CONCAT(x SEPARATOR ', ')", postgres: "STRING_AGG(x, ', ')" },
  { job: "문자열 잇기", mysql: "CONCAT(a, b)", postgres: "a || b · CONCAT(a, b)" },
  { job: "정수 나눗셈 7 / 2", mysql: "3.5000 (몫은 7 DIV 2)", postgres: "3 (소수는 7 / 2.0)" },
  { job: "0으로 나누기", mysql: "NULL", postgres: "오류. NULLIF(b, 0) 로 막기" },
  { job: "버림", mysql: "TRUNCATE(x, 1)", postgres: "TRUNC(x, 1)" },
  { job: "HAVING 에 별칭", mysql: "됨", postgres: "안 됨 (식을 다시 적기)" },
  { job: "ASC 정렬에서 NULL", mysql: "맨 앞", postgres: "맨 뒤 (NULLS FIRST 로 바꾸기)" },
  { job: "글자 비교의 대소문자", mysql: "구분 안 함 (기본)", postgres: "구분함 (ILIKE 는 안 함)" },
  { job: "큰따옴표 \"서울\"", mysql: "글자", postgres: "열 이름 (글자는 '서울')" },
];

/** One query with the run step of each clause, shown in the order chapter. */
export const ORDER_DEMO: { step: number; line: string }[] = [
  { step: 5, line: "SELECT CATEGORY, COUNT(*) AS CNT" },
  { step: 1, line: "FROM BOOKS" },
  { step: 2, line: "WHERE PRICE >= 15000" },
  { step: 3, line: "GROUP BY CATEGORY" },
  { step: 4, line: "HAVING COUNT(*) >= 3" },
  { step: 6, line: "ORDER BY CNT DESC, CATEGORY" },
  { step: 7, line: "LIMIT 3;" },
];
export const ORDER_DEMO_SQL = ORDER_DEMO.map((l) => l.line).join("\n");

export interface SqlFunc {
  fn: string;
  desc: string;
  /** Example call and its result. */
  ex: string;
  out: string;
  /** Often needed in Programmers-style SQL problems. */
  top?: boolean;
}

/** MySQL function dictionary, by kind. Results are MySQL 8.0's. */
export const MYSQL_FUNCS: { group: string; items: SqlFunc[] }[] = [
  {
    group: "NULL 처리",
    items: [
      { fn: "IFNULL(a, b)", desc: "a가 NULL이면 b", ex: "IFNULL(NULL, '없음')", out: "'없음'", top: true },
      { fn: "COALESCE(a, b, …)", desc: "처음으로 NULL이 아닌 값 (표준 SQL)", ex: "COALESCE(NULL, NULL, 3)", out: "3", top: true },
      { fn: "NULLIF(a, b)", desc: "a = b면 NULL, 아니면 a. 0으로 나누기 방지", ex: "10 / NULLIF(0, 0)", out: "NULL" },
      { fn: "ISNULL(a)", desc: "NULL이면 1, 아니면 0", ex: "ISNULL(NULL)", out: "1" },
      { fn: "x IS NULL / IS NOT NULL", desc: "WHERE · CASE 안의 NULL 검사", ex: "CASE WHEN PHONE IS NULL THEN 'N' ELSE 'Y' END", out: "'N' 또는 'Y'", top: true },
    ],
  },
  {
    group: "조건",
    items: [
      { fn: "IF(조건, a, b)", desc: "참이면 a, 거짓이면 b", ex: "IF(10 > 5, 'O', 'X')", out: "'O'", top: true },
      { fn: "CASE WHEN … THEN … ELSE … END", desc: "여러 갈래 분기 (표준 SQL)", ex: "CASE WHEN 85 >= 90 THEN 'A' WHEN 85 >= 80 THEN 'B' END", out: "'B'", top: true },
      { fn: "CASE x WHEN 1 THEN … END", desc: "값 비교형 CASE", ex: "CASE 'M' WHEN 'M' THEN '남' ELSE '여' END", out: "'남'" },
      { fn: "GREATEST(a, b, …) · LEAST(…)", desc: "여러 값 중 최대 · 최소 (행 안에서)", ex: "GREATEST(3, 9, 5)", out: "9" },
    ],
  },
  {
    group: "날짜 · 시간",
    items: [
      { fn: "DATE_FORMAT(d, 형식)", desc: "날짜 → 문자열. %Y %m %d %H %i %s", ex: "DATE_FORMAT('2024-03-05 14:07:00', '%Y-%m-%d')", out: "'2024-03-05'", top: true },
      { fn: "YEAR · MONTH · DAY(d)", desc: "연 · 월 · 일 숫자", ex: "MONTH('2024-03-05')", out: "3", top: true },
      { fn: "HOUR · MINUTE · SECOND(d)", desc: "시 · 분 · 초", ex: "HOUR('2024-03-05 14:07:00')", out: "14", top: true },
      { fn: "DATEDIFF(끝, 시작)", desc: "날짜 차이(일). 시간은 무시", ex: "DATEDIFF('2024-03-10', '2024-03-01')", out: "9", top: true },
      { fn: "TIMESTAMPDIFF(단위, 시작, 끝)", desc: "단위별 차이 (DAY · MONTH · YEAR · HOUR · MINUTE)", ex: "TIMESTAMPDIFF(MONTH, '2024-01-15', '2024-04-14')", out: "2" },
      { fn: "DATE_ADD(d, INTERVAL n 단위)", desc: "날짜 더하기 (DATE_SUB은 빼기)", ex: "DATE_ADD('2024-01-31', INTERVAL 1 MONTH)", out: "'2024-02-29'", top: true },
      { fn: "CURDATE() · NOW()", desc: "오늘 날짜 · 지금 시각", ex: "CURDATE()", out: "'2026-12-21' (실행한 날)" },
      { fn: "DATE(dt)", desc: "DATETIME에서 날짜만", ex: "DATE('2024-03-05 14:07:00')", out: "'2024-03-05'", top: true },
      { fn: "STR_TO_DATE(s, 형식)", desc: "문자열 → 날짜", ex: "STR_TO_DATE('05/03/2024', '%d/%m/%Y')", out: "'2024-03-05'" },
      { fn: "LAST_DAY(d)", desc: "그 달의 마지막 날", ex: "LAST_DAY('2024-02-10')", out: "'2024-02-29'" },
      { fn: "DAYOFWEEK(d) · WEEKDAY(d)", desc: "요일 (일=1…토=7) · (월=0…일=6)", ex: "DAYOFWEEK('2024-03-03')", out: "1 (일요일)" },
      { fn: "QUARTER(d) · WEEK(d)", desc: "분기 1~4 · 주차", ex: "QUARTER('2024-08-01')", out: "3" },
      { fn: "EXTRACT(단위 FROM d)", desc: "표준 SQL식 꺼내기 (PostgreSQL도 됨)", ex: "EXTRACT(YEAR FROM '2024-03-05')", out: "2024" },
    ],
  },
  {
    group: "문자열",
    items: [
      { fn: "CONCAT(a, b, …)", desc: "잇기. 하나라도 NULL이면 NULL", ex: "CONCAT('SQL', '-', 101)", out: "'SQL-101'", top: true },
      { fn: "CONCAT_WS(구분자, a, b, …)", desc: "구분자로 잇기. NULL은 건너뜀", ex: "CONCAT_WS('-', '010', NULL, '1234')", out: "'010-1234'" },
      { fn: "SUBSTRING(s, 시작, 길이)", desc: "부분 문자열 (1부터). SUBSTR · MID 같음", ex: "SUBSTRING('2024-03-05', 6, 2)", out: "'03'", top: true },
      { fn: "LEFT(s, n) · RIGHT(s, n)", desc: "왼쪽 · 오른쪽 n글자", ex: "LEFT('서울특별시', 2)", out: "'서울'", top: true },
      { fn: "SUBSTRING_INDEX(s, 구분자, n)", desc: "구분자 n번째까지 (음수면 뒤에서)", ex: "SUBSTRING_INDEX('a@b.com', '@', -1)", out: "'b.com'" },
      { fn: "LENGTH(s) · CHAR_LENGTH(s)", desc: "바이트 수 · 글자 수 (한글은 다름)", ex: "CHAR_LENGTH('도서관')", out: "3 (LENGTH는 9)" },
      { fn: "REPLACE(s, 찾기, 바꾸기)", desc: "모두 바꾸기", ex: "REPLACE('010-1234-5678', '-', '')", out: "'01012345678'" },
      { fn: "LPAD(s, n, 채움) · RPAD", desc: "길이 n까지 왼쪽 · 오른쪽 채우기", ex: "LPAD(7, 3, '0')", out: "'007'" },
      { fn: "INSTR(s, 찾기) · LOCATE(찾기, s)", desc: "처음 나오는 위치 (없으면 0)", ex: "INSTR('apple', 'p')", out: "2" },
      { fn: "UPPER · LOWER · TRIM · LTRIM · RTRIM", desc: "대소문자 · 앞뒤 공백 제거", ex: "TRIM('  hi  ')", out: "'hi'" },
      { fn: "REVERSE(s) · REPEAT(s, n)", desc: "뒤집기 · 반복", ex: "REPEAT('*', 3)", out: "'***'" },
      { fn: "s LIKE '%a%' · s REGEXP '^[0-9]+$'", desc: "패턴 · 정규식 일치", ex: "'A12' REGEXP '^A[0-9]+'", out: "1" },
      { fn: "GROUP_CONCAT(x ORDER BY x SEPARATOR ',')", desc: "그룹 안 값을 한 문자열로 (기본 구분자 ,)", ex: "GROUP_CONCAT(TITLE SEPARATOR ', ')", out: "'책1, 책2'", top: true },
    ],
  },
  {
    group: "숫자",
    items: [
      { fn: "ROUND(x, n)", desc: "소수 n자리 반올림 (n 음수면 십의 자리 …)", ex: "ROUND(12345.678, -2)", out: "12300", top: true },
      { fn: "TRUNCATE(x, n)", desc: "소수 n자리 버림 (n 필수)", ex: "TRUNCATE(3.789, 1)", out: "3.7", top: true },
      { fn: "CEIL(x) · FLOOR(x)", desc: "올림 · 내림 (정수)", ex: "CEIL(3.1)", out: "4" },
      { fn: "MOD(a, b) · a % b", desc: "나머지 (홀짝 판별)", ex: "MOD(7, 2)", out: "1" },
      { fn: "a DIV b", desc: "정수 몫", ex: "7 DIV 2", out: "3" },
      { fn: "ABS · POW(x, y) · SQRT", desc: "절댓값 · 거듭제곱 · 제곱근", ex: "POW(2, 10)", out: "1024" },
      { fn: "FORMAT(x, n)", desc: "천 단위 쉼표 문자열", ex: "FORMAT(1234567.8, 0)", out: "'1,234,568'" },
    ],
  },
  {
    group: "형 변환 · 기타",
    items: [
      { fn: "CAST(x AS 형)", desc: "형 바꾸기 (SIGNED · UNSIGNED · CHAR · DATE · DECIMAL(10,2))", ex: "CAST('42' AS SIGNED)", out: "42" },
      { fn: "CONVERT(x, 형)", desc: "CAST와 같음", ex: "CONVERT('2024-03-05', DATE)", out: "'2024-03-05'" },
      { fn: "COUNT(DISTINCT x)", desc: "서로 다른 값 개수", ex: "COUNT(DISTINCT CITY)", out: "서로 다른 도시 수", top: true },
      { fn: "ANY_VALUE(x)", desc: "그룹 안 아무 값 (ONLY_FULL_GROUP_BY 에러 피할 때)", ex: "ANY_VALUE(NAME)", out: "그룹의 한 값" },
    ],
  },
];
