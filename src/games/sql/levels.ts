/**
 * SQL game curriculum: 10 levels in the order coding tests use them
 * (Programmers SQL Kit style: SELECT → ORDER BY → GROUP BY → functions →
 * JOIN → subqueries → window functions → CASE pivots → multi-JOIN/strings →
 * recursive WITH and mock exams). The fourth or fifth problem of a level is
 * exam-style; the ones after it are extra practice that never blocks the next
 * level. All problems run on the library database in ./dataset.ts and are
 * graded by comparing result rows with the reference answer on the sample and
 * the hidden data. Outside links live in ./practice.ts with the level they need.
 */
import { opensNext } from "../path/units";
import { lc, pg, type PracticeLink } from "./practice";

export interface SqlLevel {
  level: number;
  title: string;
  goal: string;
  /** Plain-language explanation, a few short paragraphs. */
  concept: string[];
  /** Syntax skeleton shown under the explanation. */
  syntax: string;
  /** Common mistakes, incl. MySQL specifics. */
  pitfalls: string[];
}

export interface SqlProblem {
  id: string;
  level: number;
  number: number;
  title: string;
  prompt: string[];
  /** Expected output columns, in order. */
  columns: string[];
  /** True when the row order is part of the answer (an ORDER BY is asked). */
  ordered: boolean;
  tables: string[];
  hints: string[];
  answer: string;
  explain: string[];
  practice: PracticeLink[];
  /** Chapter-end coding-test style problem (several concepts at once). */
  exam?: boolean;
  /** Extra practice after the exam-style one: counts for progress, not for opening the next level. */
  extra?: boolean;
}

export const SQL_LEVELS: SqlLevel[] = [
  {
    level: 1,
    title: "SELECT · WHERE",
    goal: "표에서 필요한 열만 꺼내고, 조건에 맞는 행만 남기기",
    concept: [
      "데이터베이스의 표(테이블)는 엑셀 시트와 같아요. 세로줄이 열(column), 가로줄 하나가 행(row)이에요.",
      "SELECT 뒤에는 '보여 줄 열', FROM 뒤에는 '어느 표에서', WHERE 뒤에는 '어떤 행만'을 적어요. 컴퓨터는 FROM → WHERE → SELECT 순서로 읽어요. 먼저 표를 펴고, 조건에 맞는 줄에 형광펜을 칠한 다음, 필요한 열만 옮겨 적는 셈이에요.",
      "조건은 =, <>, <, >=, AND, OR, IN (…), BETWEEN a AND b, LIKE '김%'로 만들어요. 값이 비어 있는 칸(NULL)은 = 로 비교할 수 없고 IS NULL / IS NOT NULL을 써야 해요.",
      "SELECT 에는 PRICE * 0.9 같은 계산식도 쓸 수 있고, AS 로 새 열의 이름을 붙여요.",
    ],
    syntax: "SELECT 열1, 열2\nFROM 테이블\nWHERE 조건1 AND 조건2\nORDER BY 열1;",
    pitfalls: [
      "문자열은 작은따옴표 '서울'로 감싸요. 큰따옴표는 열 이름으로 읽힐 수 있어요.",
      "PHONE = NULL 은 항상 거짓이에요. PHONE IS NULL 로 써요.",
      "AND가 OR보다 먼저 계산돼요. 섞어 쓸 땐 괄호로 묶어요.",
    ],
  },
  {
    level: 2,
    title: "정렬 · LIMIT · DISTINCT · LIKE",
    goal: "원하는 순서로 줄 세우고, 위에서 몇 개만 자르고, 중복 없애기",
    concept: [
      "ORDER BY 열 DESC 는 큰 것부터, ASC(기본값)는 작은 것부터 줄을 세워요. 값이 같은 행이 생길 수 있으니 문제에서 말한 두 번째 기준을 쉼표 뒤에 꼭 붙여요.",
      "LIMIT n 은 정렬된 결과에서 위의 n줄만 남겨요. '가장 비싼 3권'은 ORDER BY PRICE DESC LIMIT 3 이에요. LIMIT 5 OFFSET 5 는 5줄을 건너뛰고 그다음 5줄을 가져와요.",
      "DISTINCT 는 똑같은 행을 하나만 남기고, LIKE 는 글자 패턴으로 찾아요. % 는 '아무 글자 여러 개', _ 는 '아무 글자 하나'예요.",
    ],
    syntax: "SELECT DISTINCT 열\nFROM 테이블\nWHERE 제목 LIKE '%SQL%'\nORDER BY 기준1 DESC, 기준2 ASC\nLIMIT 3;",
    pitfalls: [
      "정렬 기준이 하나뿐이면 같은 값끼리 순서가 매번 달라질 수 있어요. 동점 처리 기준(보통 ID)을 붙여요.",
      "LIMIT 은 맨 마지막(ORDER BY 다음)에 써요. 정렬하기 전에 자르면 엉뚱한 행이 남아요.",
      "LIKE '%데이터%' 는 앞뒤에 무엇이 붙어도 찾고, LIKE '데이터%' 는 '데이터'로 시작하는 것만 찾아요.",
    ],
  },
  {
    level: 3,
    title: "GROUP BY · 집계 · HAVING",
    goal: "같은 값끼리 묶어서 개수·합계·평균 구하기",
    concept: [
      "GROUP BY 분야 는 같은 분야의 행들을 한 바구니에 담아요. 바구니마다 COUNT(*)(개수), SUM, AVG, MAX, MIN 으로 한 줄 요약을 만들어요.",
      "WHERE 는 바구니에 담기 전에 행을 거르고, HAVING 은 바구니를 만든 뒤 '요약 값'으로 바구니를 걸러요. 'COUNT(*) >= 6 인 회원만'은 HAVING 이에요.",
      "SELECT 에는 GROUP BY 에 쓴 열이나 집계 함수만 올 수 있어요. 바구니 안에 여러 값이 있는 열을 그냥 쓰면 어느 값을 보여 줄지 정할 수 없거든요.",
    ],
    syntax: "SELECT CATEGORY, COUNT(*) AS CNT, ROUND(AVG(PRICE)) AS AVG_PRICE\nFROM BOOKS\nWHERE 조건\nGROUP BY CATEGORY\nHAVING COUNT(*) >= 3\nORDER BY CNT DESC;",
    pitfalls: [
      "COUNT(*) 는 행 수, COUNT(열) 은 그 열이 NULL 이 아닌 행 수, COUNT(DISTINCT 열) 은 서로 다른 값의 수예요.",
      "집계 결과로 거르려면 WHERE 가 아니라 HAVING 이에요.",
      "ROUND(AVG(x)) 는 소수 첫째 자리에서 반올림해요. 둘째 자리까지면 ROUND(AVG(x), 2) 예요.",
    ],
  },
  {
    level: 4,
    title: "날짜·문자 함수 · CASE · NULL 처리",
    goal: "값을 가공해서 새 열 만들기 (MySQL 함수 그대로)",
    concept: [
      "YEAR(날짜), MONTH(날짜) 는 연·월 숫자를 꺼내고, DATE_FORMAT(날짜, '%Y-%m') 은 원하는 모양의 글자로 바꿔요. DATEDIFF(끝, 시작) 은 두 날짜 사이 날 수예요.",
      "CASE WHEN 조건1 THEN 값1 WHEN 조건2 THEN 값2 ELSE 값3 END 는 '만약 ~라면' 표를 SQL 안에 넣는 방법이에요. 위에서부터 처음 맞는 조건 하나만 써요.",
      "IFNULL(열, '대신 값') 또는 COALESCE(열, '대신 값') 은 NULL 칸을 다른 값으로 채워요.",
    ],
    syntax: "SELECT LOAN_ID,\n       DATE_FORMAT(LOAN_DATE, '%Y-%m-%d') AS DAY,\n       CASE WHEN RETURN_DATE IS NULL THEN '대출 중'\n            WHEN DATEDIFF(RETURN_DATE, LOAN_DATE) > 14 THEN '연체'\n            ELSE '정상' END AS STATUS\nFROM LOANS;",
    pitfalls: [
      "DATE_FORMAT 의 월은 %m(두 자리), 분은 %i 예요. %M 은 영어 달 이름이에요.",
      "CASE 는 위에서부터 검사해요. NULL 확인을 먼저 두지 않으면 NULL 행이 엉뚱한 칸으로 가요.",
      "이 게임은 MySQL 호환 데이터베이스(MariaDB)로 채점해요. 정수끼리 나눠도 7/2 = 3.5000 처럼 소수가 나오고, 몫만 필요하면 7 DIV 2 를 써요. 글자를 이을 때는 || 가 아니라 CONCAT 을 써요.",
    ],
  },
  {
    level: 5,
    title: "JOIN (INNER · LEFT)",
    goal: "두 표를 공통 열로 이어 붙이기, 짝이 없는 행 찾기",
    concept: [
      "대출 기록에는 BOOK_ID 숫자만 있고 제목은 BOOKS 표에 있어요. JOIN 은 두 표에서 BOOK_ID 가 같은 행끼리 옆으로 이어 붙여 한 줄로 만들어요.",
      "INNER JOIN(그냥 JOIN)은 양쪽에 짝이 있는 행만 남겨요. LEFT JOIN 은 왼쪽 표의 행을 전부 남기고, 짝이 없으면 오른쪽 칸을 NULL 로 채워요.",
      "그래서 'LEFT JOIN 한 뒤 오른쪽 키가 NULL 인 행'이 곧 '한 번도 짝이 없었던 행'이에요. 대출된 적 없는 책, 책이 없는 작가를 이렇게 찾아요.",
      "같은 표를 두 번 펴서 A, B 로 이름을 달리 붙이면 한 표 안의 행끼리도 이을 수 있어요(셀프 조인). 같은 도시에 사는 두 사람 찾기가 그런 문제예요.",
    ],
    syntax: "SELECT A.AUTHOR_NAME, COUNT(B.BOOK_ID) AS CNT\nFROM AUTHORS A\nLEFT JOIN BOOKS B ON A.AUTHOR_ID = B.AUTHOR_ID\nGROUP BY A.AUTHOR_ID, A.AUTHOR_NAME;",
    pitfalls: [
      "ON 조건을 빼먹으면 모든 행끼리 짝지어져(곱집합) 결과가 폭발해요.",
      "LEFT JOIN 뒤에 오른쪽 표 조건을 WHERE 에 쓰면 NULL 행이 사라져 INNER JOIN 처럼 돼요. 그런 조건은 ON 에 넣어요.",
      "LEFT JOIN 으로 개수를 셀 땐 COUNT(*) 가 아니라 COUNT(오른쪽 키) 여야 짝 없는 행이 0 이 돼요.",
    ],
  },
  {
    level: 6,
    title: "서브쿼리 · WITH",
    goal: "쿼리 결과를 다른 쿼리의 재료로 쓰기",
    concept: [
      "'평균보다 비싼 책'을 찾으려면 먼저 평균을 알아야 해요. 괄호 안의 쿼리(서브쿼리)가 평균을 먼저 계산하고, 바깥 쿼리가 그 값으로 걸러요.",
      "서브쿼리는 값 하나(= 평균), 목록(IN (…)), 표(FROM (…) AS T) 자리에 모두 올 수 있어요. (분야, 가격) IN (SELECT 분야, MAX(가격) …) 처럼 두 열을 한 번에 비교할 수도 있어요.",
      "WITH 이름 AS (쿼리) 는 서브쿼리에 이름표를 붙여 맨 위로 빼는 방법이에요. 단계가 여러 개일 때 위에서 아래로 읽히게 정리돼요.",
    ],
    syntax: "WITH CNT AS (\n  SELECT MEMBER_ID, COUNT(*) AS N\n  FROM LOANS GROUP BY MEMBER_ID\n)\nSELECT * FROM CNT\nWHERE N >= (SELECT AVG(N) FROM CNT);",
    pitfalls: [
      "= (서브쿼리) 는 결과가 한 줄일 때만 써요. 여러 줄이면 IN 이에요.",
      "NOT IN (서브쿼리) 안에 NULL 이 하나라도 있으면 결과가 비어요. NOT EXISTS 나 LEFT JOIN … IS NULL 이 더 안전해요.",
      "FROM 안의 서브쿼리에는 별칭(AS T)을 붙여요. MySQL 은 별칭이 없으면 오류예요.",
    ],
  },
  {
    level: 7,
    title: "윈도 함수",
    goal: "행을 합치지 않고 그룹 안 순위·누적 값 붙이기",
    concept: [
      "GROUP BY 는 바구니를 한 줄로 줄이지만, 윈도 함수는 모든 행을 그대로 두고 옆에 '내 그룹 안에서의 값'을 적어 줘요.",
      "RANK() OVER (PARTITION BY 분야 ORDER BY 가격 DESC) 는 분야마다 가격 순위를 매겨요. 동점이면 같은 순위, 그다음 순위는 건너뛰어요(1, 1, 3). DENSE_RANK 는 건너뛰지 않고(1, 1, 2), ROW_NUMBER 는 동점이어도 1, 2, 3 이에요.",
      "SUM(값) OVER (ORDER BY 월) 은 위에서부터 차곡차곡 더한 누적 합이에요. '그룹별 첫 기록'은 ROW_NUMBER 를 매기고 바깥에서 = 1 만 고르면 돼요.",
      "LAG(값) OVER (ORDER BY 월) 은 바로 앞 행의 값을, LEAD 는 바로 뒤 행의 값을 옆에 붙여요. '지난달보다 얼마나 늘었나'를 구할 때 써요.",
    ],
    syntax: "SELECT *\nFROM (\n  SELECT MEMBER_ID, BOOK_ID,\n         ROW_NUMBER() OVER (PARTITION BY MEMBER_ID\n                            ORDER BY LOAN_DATE, LOAN_ID) AS RN\n  FROM LOANS\n) T\nWHERE RN = 1;",
    pitfalls: [
      "윈도 함수 결과는 같은 SELECT 의 WHERE 에서 쓸 수 없어요. 서브쿼리나 WITH 로 한 겹 감싸요.",
      "RANK 와 ROW_NUMBER 는 동점 처리 방식이 달라요. 문제의 '공동 순위' 문구를 꼭 확인해요.",
      "MySQL 8.0 이상에서만 윈도 함수가 돼요. (코딩테스트 환경은 보통 8.0)",
    ],
  },
  {
    level: 8,
    title: "CASE 심화 · 조건부 집계 · 피벗",
    goal: "구간 나누기, 한 줄에 여러 개수 세기(가로로 펼치기)",
    concept: [
      "CASE WHEN 조건 THEN 값 … ELSE 값 END 는 행마다 '이름표'를 붙여요. 그 이름표로 GROUP BY 하면 가격대·나이대처럼 구간별로 셀 수 있어요.",
      "SUM(CASE WHEN 조건 THEN 1 ELSE 0 END) 는 '조건에 맞는 행의 개수'예요. 이걸 여러 개 나란히 쓰면 세로로 길던 결과를 가로로 펼친 표(피벗)가 돼요.",
      "COUNT(열) 은 NULL 을 세지 않으니 COUNT(CASE WHEN 조건 THEN 1 END) 도 같은 뜻이에요. 대출이 0건인 회원까지 등급을 매기려면 LEFT JOIN 후 COUNT(L.LOAN_ID) 처럼 오른쪽 표의 열을 세요.",
    ],
    syntax: "SELECT CITY,\n       SUM(CASE WHEN GENDER = 'M' THEN 1 ELSE 0 END) AS MALE,\n       SUM(CASE WHEN GENDER = 'F' THEN 1 ELSE 0 END) AS FEMALE\nFROM MEMBERS\nGROUP BY CITY;",
    pitfalls: [
      "CASE 는 위에서부터 처음 맞는 WHEN 만 써요. 구간은 작은 값부터 차례로 적으면 '이상·미만' 경계가 깔끔해요.",
      "ELSE 를 빼면 NULL 이 돼요. SUM 안에서는 ELSE 0 을 꼭 적어요.",
      "SELECT 에서 만든 별칭으로 GROUP BY 하는 건 MySQL 에서 돼요. 헷갈리면 CASE 식을 그대로 GROUP BY 에 다시 적어요.",
    ],
  },
  {
    level: 9,
    title: "다중 JOIN · 문자열 · 날짜 심화",
    goal: "표 세 개 이상 잇기, 문자열 가공, 날짜 차이로 계산하기",
    concept: [
      "JOIN 은 몇 번이든 이어 붙일 수 있어요. LOANS → BOOKS → AUTHORS 처럼 '열쇠(ID)를 따라' 한 칸씩 건너가면 돼요.",
      "문자열은 SUBSTR(문자열, 시작, 길이) 로 자르고 CONCAT(a, b, …) 으로 붙여요. 위치는 1부터 세요. 전화번호 가리기, 앞 글자 따기 같은 문제가 자주 나와요.",
      "DATEDIFF(끝, 시작) 은 두 날짜 사이의 일수예요. '연체 일수 = 걸린 일수 − 14' 처럼 계산식에 바로 쓸 수 있어요. 날짜 문자열 'YYYY-MM-DD' 는 크기 비교(<, >=)도 그대로 돼요.",
      "UNION ALL 은 두 결과를 위아래로 이어 붙여요. 열의 개수와 순서가 같아야 하고, ORDER BY 는 맨 끝에 한 번만 써요.",
    ],
    syntax: "SELECT A.COUNTRY, COUNT(*) AS N\nFROM LOANS L\nJOIN BOOKS B   ON L.BOOK_ID = B.BOOK_ID\nJOIN AUTHORS A ON B.AUTHOR_ID = A.AUTHOR_ID\nWHERE DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) > 14\nGROUP BY A.COUNTRY;",
    pitfalls: [
      "JOIN 을 여러 번 하면 같은 이름의 열(BOOK_ID 등)이 여러 표에 생겨요. 항상 별칭.열 로 적어요.",
      "SUBSTR 의 위치는 0이 아니라 1부터예요. MySQL 의 SUBSTRING 도 같아요.",
      "RETURN_DATE 가 NULL 이면 DATEDIFF 도 NULL 이라 > 14 조건에서 빠져요. 아직 반납 안 한 대출을 따로 셀지 문제를 꼭 읽어요.",
    ],
  },
  {
    level: 10,
    title: "WITH RECURSIVE · 실전 모의고사",
    goal: "없는 값까지 0으로 채우고, 여러 단계를 WITH 로 쌓아 실전 문제 풀기",
    concept: [
      "WITH RECURSIVE 는 '자기 자신을 다시 부르는' 표예요. 시작 행(1) 하나에서 '이전 값 + 1' 을 조건이 맞을 때까지 반복해 1, 2, …, 12 같은 번호표를 만들어요.",
      "데이터에 없는 달·시간도 0으로 출력하라는 문제는 이 번호표를 왼쪽에 두고 LEFT JOIN 한 뒤 COUNT 하면 돼요. 없는 달은 짝이 없어 0이 돼요.",
      "실전 문제는 대개 '집계 → 순위/등급 → 필터' 처럼 여러 단계예요. 단계마다 WITH 로 이름을 붙여 위에서 아래로 쌓으면 읽기 쉽고 틀린 곳도 찾기 쉬워요.",
    ],
    syntax: "WITH RECURSIVE MONTHS AS (\n  SELECT 1 AS MONTH\n  UNION ALL\n  SELECT MONTH + 1 FROM MONTHS WHERE MONTH < 12\n)\nSELECT MO.MONTH, COUNT(L.LOAN_ID) AS N\nFROM MONTHS MO\nLEFT JOIN LOANS L ON MONTH(L.LOAN_DATE) = MO.MONTH\nGROUP BY MO.MONTH;",
    pitfalls: [
      "재귀 부분에 멈추는 조건(WHERE MONTH < 12)이 없으면 끝없이 돌아요.",
      "LEFT JOIN 뒤 COUNT(*) 는 짝이 없는 행도 1로 세요. 0을 원하면 COUNT(오른쪽 표의 열) 이에요.",
      "LEFT JOIN 의 오른쪽 표 조건을 WHERE 에 쓰면 짝 없는 행이 사라져요. 그런 조건은 ON 에 적어요.",
    ],
  },
];

export const SQL_PROBLEMS: SqlProblem[] = [
  // ── Level 1 ──────────────────────────────────────────────
  {
    id: "1-1",
    level: 1,
    number: 1,
    title: "서울에 사는 회원",
    prompt: ["MEMBERS 테이블에서 CITY 가 '서울'인 회원의 MEMBER_ID, NAME 을 조회하세요.", "결과는 MEMBER_ID 오름차순으로 정렬하세요."],
    columns: ["MEMBER_ID", "NAME"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: ["필요한 열은 SELECT 뒤에, 조건은 WHERE 뒤에 적어요.", "문자열 비교는 CITY = '서울' 처럼 작은따옴표를 써요.", "마지막에 ORDER BY MEMBER_ID 를 붙여요."],
    answer: "SELECT MEMBER_ID, NAME\nFROM MEMBERS\nWHERE CITY = '서울'\nORDER BY MEMBER_ID;",
    explain: ["FROM MEMBERS 로 표를 펴고, WHERE CITY = '서울' 로 서울 행만 남긴 뒤, 두 열만 골라 ID 순으로 정렬해요."],
    practice: [pg("59036"), pg("59037")],
  },
  {
    id: "1-2",
    level: 1,
    number: 2,
    title: "연락처가 없는 회원",
    prompt: ["PHONE 이 비어 있는(NULL) 회원의 MEMBER_ID, NAME, CITY 를 조회하세요.", "MEMBER_ID 오름차순으로 정렬하세요."],
    columns: ["MEMBER_ID", "NAME", "CITY"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: ["NULL 은 '값이 없음'이라서 = 로 비교하면 항상 거짓이에요.", "PHONE IS NULL 을 써요."],
    answer: "SELECT MEMBER_ID, NAME, CITY\nFROM MEMBERS\nWHERE PHONE IS NULL\nORDER BY MEMBER_ID;",
    explain: ["NULL 은 비교 연산의 결과도 NULL(모름)이 되어 WHERE 를 통과하지 못해요. 그래서 전용 문법 IS NULL 을 써요."],
    practice: [pg("59039"), pg("59407")],
  },
  {
    id: "1-3",
    level: 1,
    number: 3,
    title: "IT·과학 분야의 2만 원 이하 책",
    prompt: [
      "BOOKS 테이블에서 CATEGORY 가 'IT' 또는 '과학'이고 PRICE 가 20000 이하인 책의 BOOK_ID, TITLE, CATEGORY, PRICE 를 조회하세요.",
      "PRICE 내림차순, 가격이 같으면 BOOK_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["BOOK_ID", "TITLE", "CATEGORY", "PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["'A 또는 B' 는 CATEGORY IN ('IT', '과학') 으로 짧게 쓸 수 있어요.", "OR 를 쓴다면 (CATEGORY = 'IT' OR CATEGORY = '과학') AND PRICE <= 20000 처럼 괄호가 꼭 필요해요.", "ORDER BY PRICE DESC, BOOK_ID"],
    answer: "SELECT BOOK_ID, TITLE, CATEGORY, PRICE\nFROM BOOKS\nWHERE CATEGORY IN ('IT', '과학') AND PRICE <= 20000\nORDER BY PRICE DESC, BOOK_ID;",
    explain: [
      "괄호 없이 CATEGORY = 'IT' OR CATEGORY = '과학' AND PRICE <= 20000 이라고 쓰면 AND 가 먼저 묶여 'IT 책 전부 + 2만 원 이하 과학 책'이 돼요. IN 을 쓰면 이 실수를 피할 수 있어요.",
    ],
    practice: [pg("59046"), pg("276013")],
  },
  {
    id: "1-4",
    level: 1,
    number: 4,
    title: "조건 여러 개 한 번에",
    prompt: [
      "MEMBERS 테이블에서 1995년 이후(1995 포함)에 태어난 여성(GENDER = 'F') 회원 중 연락처(PHONE)가 있는 회원의 MEMBER_ID, NAME, BIRTH_YEAR 를 조회하세요.",
      "BIRTH_YEAR 내림차순, 같으면 MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "BIRTH_YEAR"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: [
      "조건이 세 개예요: 나이, 성별, 연락처 있음. 모두 AND 로 이어요.",
      "'있음'은 IS NOT NULL 이에요.",
      "ORDER BY BIRTH_YEAR DESC, MEMBER_ID",
    ],
    answer: "SELECT MEMBER_ID, NAME, BIRTH_YEAR\nFROM MEMBERS\nWHERE BIRTH_YEAR >= 1995\n  AND GENDER = 'F'\n  AND PHONE IS NOT NULL\nORDER BY BIRTH_YEAR DESC, MEMBER_ID;",
    explain: [
      "코딩테스트 1번 문제는 대개 이런 '조건 여러 개 + 정렬 두 단계' 형태예요. 조건을 한 줄씩 나눠 적으면 빠뜨리기 어렵고, '이후(포함)'는 >= 인지 > 인지 꼭 확인해요.",
    ],
    practice: [pg("133024"), pg("131112")],
    exam: true,
  },
  {
    id: "1-5",
    level: 1,
    number: 5,
    title: "할인가 계산하기",
    prompt: [
      "BOOKS 테이블에서 '만화'가 아닌 책을 10% 할인해서 팔려고 해요. 할인가 SALE_PRICE 는 PRICE * 0.9 입니다.",
      "할인가가 30000 이상인 책의 BOOK_ID, TITLE, SALE_PRICE 를 조회하세요. SALE_PRICE 내림차순, 같으면 BOOK_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["BOOK_ID", "TITLE", "SALE_PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: [
      "SELECT 에는 열 이름뿐 아니라 계산식도 쓸 수 있어요: PRICE * 0.9 AS SALE_PRICE",
      "'만화가 아닌'은 CATEGORY <> '만화' 예요.",
      "WHERE 에서는 별칭 SALE_PRICE 를 못 써요. PRICE * 0.9 >= 30000 처럼 식을 다시 적어요.",
    ],
    answer: "SELECT BOOK_ID, TITLE, PRICE * 0.9 AS SALE_PRICE\nFROM BOOKS\nWHERE CATEGORY <> '만화' AND PRICE * 0.9 >= 30000\nORDER BY SALE_PRICE DESC, BOOK_ID;",
    explain: [
      "AS 는 계산한 열에 이름을 붙여요. 실행 순서가 WHERE → SELECT → ORDER BY 라서, SELECT 에서 만든 이름은 WHERE 에서는 아직 없고 ORDER BY 에서는 쓸 수 있어요.",
      "+, -, *, / 와 나머지 % 도 그대로 써요. 'ID 가 홀수'는 BOOK_ID % 2 = 1 이에요.",
    ],
    practice: [lc("620")],
    extra: true,
  },
  // ── Level 2 ──────────────────────────────────────────────
  {
    id: "2-1",
    level: 2,
    number: 1,
    title: "가장 비싼 책 3권",
    prompt: ["가격이 가장 비싼 책 3권의 BOOK_ID, TITLE, PRICE 를 조회하세요.", "PRICE 내림차순, 같으면 BOOK_ID 오름차순으로 정렬한 뒤 위에서 3권만 출력하세요."],
    columns: ["BOOK_ID", "TITLE", "PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["먼저 비싼 순으로 줄 세우고, 그다음 위에서 자르면 돼요.", "ORDER BY PRICE DESC, BOOK_ID LIMIT 3"],
    answer: "SELECT BOOK_ID, TITLE, PRICE\nFROM BOOKS\nORDER BY PRICE DESC, BOOK_ID\nLIMIT 3;",
    explain: ["LIMIT 은 정렬이 끝난 결과에 적용돼요. 동점 기준(BOOK_ID)이 없으면 3번째 자리에 어떤 책이 올지 정해지지 않아요."],
    practice: [pg("59405"), pg("59404")],
  },
  {
    id: "2-2",
    level: 2,
    number: 2,
    title: "회원이 사는 도시 목록",
    prompt: ["회원들이 사는 CITY 를 중복 없이 조회하세요.", "CITY 오름차순(가나다순)으로 정렬하세요."],
    columns: ["CITY"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: ["같은 값이 여러 번 나오면 하나만 남기는 키워드가 있어요.", "SELECT DISTINCT CITY"],
    answer: "SELECT DISTINCT CITY\nFROM MEMBERS\nORDER BY CITY;",
    explain: ["DISTINCT 는 SELECT 한 열 조합이 똑같은 행을 하나로 합쳐요. GROUP BY CITY 로 써도 같은 결과예요."],
    practice: [lc("1148")],
  },
  {
    id: "2-3",
    level: 2,
    number: 3,
    title: "제목에 '데이터'가 들어간 책",
    prompt: ["TITLE 에 '데이터'라는 글자가 들어간 책의 BOOK_ID, TITLE, PUBLISHED_AT 을 조회하세요.", "PUBLISHED_AT 이 최근인 순, 같으면 BOOK_ID 오름차순으로 정렬하세요."],
    columns: ["BOOK_ID", "TITLE", "PUBLISHED_AT"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["'어디에든 들어간'은 앞뒤에 % 를 붙여요.", "TITLE LIKE '%데이터%'", "날짜 글자 'YYYY-MM-DD' 는 글자 순서가 곧 날짜 순서라서 DESC 로 정렬하면 최근 순이에요."],
    answer: "SELECT BOOK_ID, TITLE, PUBLISHED_AT\nFROM BOOKS\nWHERE TITLE LIKE '%데이터%'\nORDER BY PUBLISHED_AT DESC, BOOK_ID;",
    explain: ["% 는 0글자 이상 아무 글자예요. '%데이터%' 는 '데이터베이스', '데이터 분석' 모두 찾아요."],
    practice: [pg("59047"), lc("1527")],
  },
  {
    id: "2-4",
    level: 2,
    number: 4,
    title: "최근 IT 책 상위 5권",
    prompt: [
      "BOOKS 테이블에서 CATEGORY 가 'IT' 이고, 제목(TITLE)에 '데이터', 'SQL', '파이썬' 중 하나가 들어가며, 2015-01-01 이후(포함)에 출간된 책을 찾으세요.",
      "그중 PRICE 가 높은 순(같으면 BOOK_ID 오름차순)으로 최대 5권의 BOOK_ID, TITLE, PUBLISHED_AT, PRICE 를 조회하세요.",
    ],
    columns: ["BOOK_ID", "TITLE", "PUBLISHED_AT", "PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: [
      "제목 조건 세 개는 OR 로 묶고 괄호로 감싸요.",
      "날짜 문자열 'YYYY-MM-DD' 는 PUBLISHED_AT >= '2015-01-01' 처럼 바로 비교할 수 있어요.",
      "ORDER BY PRICE DESC, BOOK_ID LIMIT 5",
    ],
    answer: "SELECT BOOK_ID, TITLE, PUBLISHED_AT, PRICE\nFROM BOOKS\nWHERE CATEGORY = 'IT'\n  AND (TITLE LIKE '%데이터%' OR TITLE LIKE '%SQL%' OR TITLE LIKE '%파이썬%')\n  AND PUBLISHED_AT >= '2015-01-01'\nORDER BY PRICE DESC, BOOK_ID\nLIMIT 5;",
    explain: [
      "LIKE 조건 세 개를 괄호 없이 AND 와 섞으면 'IT 이면서 데이터' OR 'SQL 들어간 모든 책' … 처럼 묶여 버려요. OR 묶음은 항상 괄호로 감싸요.",
      "'최대 5권'이라 결과가 5권보다 적어도 정답이에요.",
    ],
    practice: [pg("157343"), pg("298517")],
    exam: true,
  },
  {
    id: "2-5",
    level: 2,
    number: 5,
    title: "새로 나온 책 두 번째 쪽",
    prompt: [
      "책을 최근에 나온 순서(PUBLISHED_AT 내림차순, 같으면 BOOK_ID 오름차순)로 한 쪽에 5권씩 보여 주는 화면이 있어요.",
      "두 번째 쪽에 나올 책, 곧 6번째부터 10번째 책의 BOOK_ID, TITLE, PUBLISHED_AT 을 같은 순서로 조회하세요.",
    ],
    columns: ["BOOK_ID", "TITLE", "PUBLISHED_AT"],
    ordered: true,
    tables: ["BOOKS"],
    hints: [
      "정렬한 다음 앞의 5권은 건너뛰고 5권을 가져와요.",
      "LIMIT 가져올 수 OFFSET 건너뛸 수",
      "LIMIT 5 OFFSET 5",
    ],
    answer: "SELECT BOOK_ID, TITLE, PUBLISHED_AT\nFROM BOOKS\nORDER BY PUBLISHED_AT DESC, BOOK_ID\nLIMIT 5 OFFSET 5;",
    explain: [
      "OFFSET 은 '건너뛸 행 수'예요. 6번째부터니까 6이 아니라 5를 적어요.",
      "'두 번째로 비싼 책'처럼 딱 한 줄을 고를 때도 LIMIT 1 OFFSET 1 로 풀 수 있어요.",
    ],
    practice: [pg("59405"), pg("298517")],
    extra: true,
  },
  {
    id: "2-6",
    level: 2,
    number: 6,
    title: "이름 두 번째 글자 찾기",
    prompt: [
      "NAME 의 두 번째 글자가 '지'이거나 '서'인 회원 중 '우'로 끝나지 않는 회원의 MEMBER_ID, NAME 을 조회하세요.",
      "NAME 오름차순, 같으면 MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: [
      "_ 는 '아무 글자 딱 하나'예요. '_지%' 는 두 번째 글자가 '지'인 글자예요.",
      "'우'로 끝나지 않는: NAME NOT LIKE '%우'",
      "두 LIKE 는 OR 로 잇고 괄호로 감싸요.",
    ],
    answer: "SELECT MEMBER_ID, NAME\nFROM MEMBERS\nWHERE (NAME LIKE '_지%' OR NAME LIKE '_서%')\n  AND NAME NOT LIKE '%우'\nORDER BY NAME, MEMBER_ID;",
    explain: [
      "% 는 글자 수가 자유롭고 _ 는 정확히 한 글자예요. '%지%' 로 쓰면 세 번째 글자가 '지'인 사람까지 나와요.",
      "반대 조건은 NOT LIKE 예요.",
    ],
    practice: [pg("59047"), lc("1527")],
    extra: true,
  },
  // ── Level 3 ──────────────────────────────────────────────
  {
    id: "3-1",
    level: 3,
    number: 1,
    title: "분야별 책 수",
    prompt: ["BOOKS 테이블에서 CATEGORY 별 책의 수를 조회하세요. 열 이름은 CATEGORY, BOOKS 로 하세요.", "CATEGORY 오름차순으로 정렬하세요."],
    columns: ["CATEGORY", "BOOKS"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["같은 분야끼리 묶는 것이 GROUP BY 예요.", "COUNT(*) AS BOOKS"],
    answer: "SELECT CATEGORY, COUNT(*) AS BOOKS\nFROM BOOKS\nGROUP BY CATEGORY\nORDER BY CATEGORY;",
    explain: ["GROUP BY CATEGORY 로 분야마다 바구니를 만들고, COUNT(*) 로 바구니 안 행 수를 세요."],
    practice: [pg("59040"), pg("59406")],
  },
  {
    id: "3-2",
    level: 3,
    number: 2,
    title: "분야별 평균 가격",
    prompt: [
      "CATEGORY 별 평균 가격을 소수 첫째 자리에서 반올림해 조회하세요. 열 이름은 CATEGORY, AVG_PRICE 로 하세요.",
      "AVG_PRICE 내림차순, 같으면 CATEGORY 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "AVG_PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["평균은 AVG, 반올림은 ROUND 예요.", "ROUND(AVG(PRICE)) AS AVG_PRICE", "ORDER BY 에서는 SELECT 에서 붙인 별칭 AVG_PRICE 를 그대로 쓸 수 있어요."],
    answer: "SELECT CATEGORY, ROUND(AVG(PRICE)) AS AVG_PRICE\nFROM BOOKS\nGROUP BY CATEGORY\nORDER BY AVG_PRICE DESC, CATEGORY;",
    explain: ["집계 함수는 겹쳐 쓸 수 있어요. AVG 로 평균을 내고 ROUND 로 정수로 맞춰요. ORDER BY 는 SELECT 다음에 실행되므로 별칭을 쓸 수 있어요."],
    practice: [pg("151136"), pg("131697")],
  },
  {
    id: "3-3",
    level: 3,
    number: 3,
    title: "6번 이상 빌린 회원",
    prompt: [
      "LOANS 테이블에서 2024년에 책을 6번 이상 빌린 회원의 MEMBER_ID 와 대출 횟수를 조회하세요. 열 이름은 MEMBER_ID, LOAN_COUNT 로 하세요.",
      "LOAN_COUNT 내림차순, 같으면 MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "LOAN_COUNT"],
    ordered: true,
    tables: ["LOANS"],
    hints: ["회원별로 묶고 개수를 세요.", "'개수가 6 이상'은 묶은 다음에 거르는 조건이라 WHERE 가 아니에요.", "HAVING COUNT(*) >= 6"],
    answer: "SELECT MEMBER_ID, COUNT(*) AS LOAN_COUNT\nFROM LOANS\nGROUP BY MEMBER_ID\nHAVING COUNT(*) >= 6\nORDER BY LOAN_COUNT DESC, MEMBER_ID;",
    explain: ["WHERE 는 묶기 전 한 행씩, HAVING 은 묶은 뒤 바구니 요약 값으로 걸러요. COUNT(*) 는 묶은 뒤에야 알 수 있으니 HAVING 이에요."],
    practice: [pg("59041"), lc("1050")],
  },
  {
    id: "3-4",
    level: 3,
    number: 4,
    title: "책이 많은 분야의 평균 가격",
    prompt: [
      "BOOKS 테이블에서 분야(CATEGORY)별 책 수 BOOK_COUNT 와 평균 가격 AVG_PRICE(소수 첫째 자리에서 반올림한 정수)를 구하세요.",
      "책이 6권 이상인 분야만 출력하고, AVG_PRICE 내림차순, 같으면 CATEGORY 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "BOOK_COUNT", "AVG_PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: [
      "그룹별 개수·평균은 GROUP BY CATEGORY 와 COUNT(*), AVG(PRICE).",
      "'그룹에 대한 조건'은 WHERE 가 아니라 HAVING 이에요.",
      "ROUND(AVG(PRICE)) AS AVG_PRICE … HAVING COUNT(*) >= 6",
    ],
    answer: "SELECT CATEGORY, COUNT(*) AS BOOK_COUNT, ROUND(AVG(PRICE)) AS AVG_PRICE\nFROM BOOKS\nGROUP BY CATEGORY\nHAVING COUNT(*) >= 6\nORDER BY AVG_PRICE DESC, CATEGORY;",
    explain: [
      "WHERE 는 묶기 전의 행을, HAVING 은 묶은 뒤의 그룹을 걸러요. '6권 이상인 분야'는 묶어 봐야 알 수 있으니 HAVING 이에요.",
      "ROUND(x) 는 소수 첫째 자리에서 반올림해 정수로 만들어요. ROUND(x, 1) 이면 소수 첫째 자리까지 남겨요.",
    ],
    practice: [pg("151137"), lc("596")],
    exam: true,
  },
  {
    id: "3-5",
    level: 3,
    number: 5,
    title: "분야별 작가 수",
    prompt: [
      "분야(CATEGORY)마다 책 수 BOOK_COUNT 와, 그 분야 책을 쓴 서로 다른 작가 수 AUTHOR_COUNT 를 조회하세요.",
      "AUTHOR_COUNT 내림차순, 같으면 CATEGORY 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "BOOK_COUNT", "AUTHOR_COUNT"],
    ordered: true,
    tables: ["BOOKS"],
    hints: [
      "한 작가가 같은 분야에 여러 권을 썼으면 작가 수에서는 한 번만 세요.",
      "중복을 빼고 세기: COUNT(DISTINCT 열)",
      "COUNT(DISTINCT AUTHOR_ID) AS AUTHOR_COUNT",
    ],
    answer: "SELECT CATEGORY, COUNT(*) AS BOOK_COUNT, COUNT(DISTINCT AUTHOR_ID) AS AUTHOR_COUNT\nFROM BOOKS\nGROUP BY CATEGORY\nORDER BY AUTHOR_COUNT DESC, CATEGORY;",
    explain: [
      "COUNT(*) 는 행 수, COUNT(DISTINCT 열) 은 서로 다른 값의 수예요. '몇 명', '몇 종류'를 물으면 DISTINCT 가 필요한지 꼭 확인해요.",
    ],
    practice: [pg("59408"), lc("2356")],
    extra: true,
  },
  {
    id: "3-6",
    level: 3,
    number: 6,
    title: "대출 기록 한 줄 요약",
    prompt: [
      "LOANS 테이블 전체를 한 줄로 요약하세요.",
      "전체 대출 수 TOTAL, 반납이 끝난 대출 수 RETURNED(RETURN_DATE 가 있는 행), 책을 빌린 서로 다른 회원 수 MEMBER_COUNT, 가장 늦은 대출일 LAST_LOAN 을 조회하세요.",
    ],
    columns: ["TOTAL", "RETURNED", "MEMBER_COUNT", "LAST_LOAN"],
    ordered: false,
    tables: ["LOANS"],
    hints: [
      "GROUP BY 가 없으면 표 전체가 바구니 하나예요. 결과는 한 줄이에요.",
      "COUNT(열) 은 NULL 이 아닌 행만 세요.",
      "가장 늦은 날짜는 MAX(LOAN_DATE) 예요.",
    ],
    answer: "SELECT COUNT(*) AS TOTAL,\n       COUNT(RETURN_DATE) AS RETURNED,\n       COUNT(DISTINCT MEMBER_ID) AS MEMBER_COUNT,\n       MAX(LOAN_DATE) AS LAST_LOAN\nFROM LOANS;",
    explain: [
      "세 가지 COUNT 가 서로 다른 것을 세요. COUNT(*) 는 모든 행, COUNT(열) 은 그 열이 비어 있지 않은 행, COUNT(DISTINCT 열) 은 서로 다른 값이에요.",
      "MIN 과 MAX 는 날짜와 글자에도 쓸 수 있어요.",
    ],
    practice: [pg("131528"), pg("273709")],
    extra: true,
  },
  // ── Level 4 ──────────────────────────────────────────────
  {
    id: "4-1",
    level: 4,
    number: 1,
    title: "월별 대출 수",
    prompt: ["2024년 대출 기록을 월별로 세어 조회하세요. 열 이름은 MONTH 와 LOAN_COUNT 로 하고, MONTH 는 1~12 숫자로 하세요.", "MONTH 오름차순으로 정렬하세요. (대출이 없는 달은 출력하지 않아요.)"],
    columns: ["MONTH", "LOAN_COUNT"],
    ordered: true,
    tables: ["LOANS"],
    hints: ["날짜에서 달 숫자만 꺼내는 함수는 MONTH(날짜) 예요.", "꺼낸 달로 GROUP BY 해요.", "SELECT MONTH(LOAN_DATE) AS MONTH, COUNT(*) AS LOAN_COUNT … GROUP BY MONTH(LOAN_DATE)"],
    answer: "SELECT MONTH(LOAN_DATE) AS MONTH, COUNT(*) AS LOAN_COUNT\nFROM LOANS\nGROUP BY MONTH(LOAN_DATE)\nORDER BY MONTH;",
    explain: ["GROUP BY 에는 열뿐 아니라 계산식도 쓸 수 있어요. '2024-03-17' → 3 으로 바꾼 값끼리 묶여요."],
    practice: [pg("293260"), pg("59412")],
  },
  {
    id: "4-2",
    level: 4,
    number: 2,
    title: "3월 대출의 반납 상태",
    prompt: [
      "2024년 3월에 빌린 대출 기록의 LOAN_ID, MEMBER_ID, STATUS 를 조회하세요.",
      "STATUS 는 RETURN_DATE 가 NULL 이면 '대출 중', 반납까지 걸린 날 수(DATEDIFF(RETURN_DATE, LOAN_DATE))가 14보다 크면 '연체', 나머지는 '정상'입니다.",
      "LOAN_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["LOAN_ID", "MEMBER_ID", "STATUS"],
    ordered: true,
    tables: ["LOANS"],
    hints: ["3월만 고르는 방법: MONTH(LOAN_DATE) = 3, 또는 LOAN_DATE LIKE '2024-03%', 또는 BETWEEN '2024-03-01' AND '2024-03-31'.", "세 갈래로 나누는 건 CASE WHEN … THEN … WHEN … ELSE … END 예요.", "NULL 검사를 가장 먼저 두세요."],
    answer:
      "SELECT LOAN_ID, MEMBER_ID,\n       CASE WHEN RETURN_DATE IS NULL THEN '대출 중'\n            WHEN DATEDIFF(RETURN_DATE, LOAN_DATE) > 14 THEN '연체'\n            ELSE '정상' END AS STATUS\nFROM LOANS\nWHERE LOAN_DATE BETWEEN '2024-03-01' AND '2024-03-31'\nORDER BY LOAN_ID;",
    explain: [
      "CASE 는 위에서부터 처음 맞는 조건 하나만 써요. NULL 인 행은 DATEDIFF 결과도 NULL 이라 '> 14' 가 거짓 → ELSE '정상' 으로 빠져요. 그래서 IS NULL 검사를 맨 위에 둬야 해요.",
    ],
    practice: [pg("151138"), pg("59409")],
  },
  {
    id: "4-3",
    level: 4,
    number: 3,
    title: "2022년 이후 가입자 명단",
    prompt: [
      "2022년 이후(2022-01-01 포함)에 가입한 회원의 MEMBER_ID, NAME, JOINED, PHONE 을 조회하세요.",
      "JOINED 는 가입일을 'YYYY년 MM월' 형식(예: 2023년 04월)으로 바꾼 값이고, PHONE 이 NULL 이면 'NONE' 으로 출력하세요.",
      "MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "JOINED", "PHONE"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: ["연도만 비교하려면 YEAR(JOINED_AT) >= 2022.", "DATE_FORMAT(JOINED_AT, '%Y년 %m월') — 형식 문자열 안에 한글도 그대로 써요.", "IFNULL(PHONE, 'NONE') AS PHONE"],
    answer: "SELECT MEMBER_ID, NAME,\n       DATE_FORMAT(JOINED_AT, '%Y년 %m월') AS JOINED,\n       IFNULL(PHONE, 'NONE') AS PHONE\nFROM MEMBERS\nWHERE YEAR(JOINED_AT) >= 2022\nORDER BY MEMBER_ID;",
    explain: ["DATE_FORMAT 의 %Y 는 네 자리 연도, %m 은 두 자리 달이에요. IFNULL 은 NULL 일 때만 두 번째 값으로 바꾸고, 값이 있으면 그대로 둬요."],
    practice: [pg("59410"), pg("59414")],
  },
  {
    id: "4-4",
    level: 4,
    number: 4,
    title: "상반기 월별 연체 건수",
    prompt: [
      "LOANS 테이블에서 1~6월에 빌린 대출 중 반납까지 15일 이상 걸린(DATEDIFF(RETURN_DATE, LOAN_DATE) > 14) 연체 대출의 수를 월별로 구하세요.",
      "열 이름은 MONTH, LATE_COUNT 이고 MONTH 오름차순으로 정렬하세요. 아직 반납하지 않은 대출은 세지 않습니다.",
    ],
    columns: ["MONTH", "LATE_COUNT"],
    ordered: true,
    tables: ["LOANS"],
    hints: [
      "빌린 달은 MONTH(LOAN_DATE), 걸린 일수는 DATEDIFF(RETURN_DATE, LOAN_DATE).",
      "미반납(NULL)은 DATEDIFF 도 NULL 이라 > 14 조건에서 저절로 빠져요.",
      "WHERE MONTH(LOAN_DATE) <= 6 AND DATEDIFF(…) > 14 GROUP BY MONTH(LOAN_DATE)",
    ],
    answer: "SELECT MONTH(LOAN_DATE) AS MONTH, COUNT(*) AS LATE_COUNT\nFROM LOANS\nWHERE MONTH(LOAN_DATE) <= 6\n  AND DATEDIFF(RETURN_DATE, LOAN_DATE) > 14\nGROUP BY MONTH(LOAN_DATE)\nORDER BY MONTH;",
    explain: [
      "날짜 함수(MONTH, DATEDIFF)를 WHERE 와 GROUP BY 에 함께 쓰는 문제예요. NULL 은 어떤 비교에서도 참이 아니라는 점 덕분에 미반납 대출이 자연스럽게 빠져요.",
      "DATEDIFF 는 MySQL 함수예요. 이 연습장에서도 같은 이름으로 쓸 수 있어요.",
    ],
    practice: [pg("157342"), pg("132202")],
    exam: true,
  },
  {
    id: "4-5",
    level: 4,
    number: 5,
    title: "10년 단위로 묶기",
    prompt: [
      "책을 출간 연도의 10년 단위 DECADE(2005년 → 2000, 2013년 → 2010)로 나눠 책 수 BOOK_COUNT 와 평균 가격 AVG_PRICE(소수 첫째 자리에서 반올림)를 조회하세요.",
      "DECADE 오름차순으로 정렬하세요.",
    ],
    columns: ["DECADE", "BOOK_COUNT", "AVG_PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: [
      "연도는 YEAR(PUBLISHED_AT) 이에요.",
      "끝자리를 0으로 만들려면 10으로 나눈 나머지를 빼요: 2013 - 2013 % 10 = 2010",
      "YEAR(PUBLISHED_AT) - YEAR(PUBLISHED_AT) % 10 AS DECADE, 그리고 GROUP BY DECADE",
    ],
    answer: "SELECT YEAR(PUBLISHED_AT) - YEAR(PUBLISHED_AT) % 10 AS DECADE,\n       COUNT(*) AS BOOK_COUNT,\n       ROUND(AVG(PRICE)) AS AVG_PRICE\nFROM BOOKS\nGROUP BY DECADE\nORDER BY DECADE;",
    explain: [
      "간격이 일정한 구간은 CASE 를 줄줄이 쓰지 않아도 계산식 하나로 묶을 수 있어요. 만 원 단위 가격대는 PRICE - PRICE % 10000 이에요.",
      "MySQL 은 GROUP BY 에 SELECT 의 별칭을 쓸 수 있어요.",
    ],
    practice: [pg("131530")],
    extra: true,
  },
  // ── Level 5 ──────────────────────────────────────────────
  {
    id: "5-1",
    level: 5,
    number: 1,
    title: "12월 대출 기록에 제목 붙이기",
    prompt: [
      "2024년 12월 대출 기록마다 LOAN_ID, TITLE(책 제목), LOAN_DATE 를 조회하세요.",
      "LOAN_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["LOAN_ID", "TITLE", "LOAN_DATE"],
    ordered: true,
    tables: ["LOANS", "BOOKS"],
    hints: ["제목은 BOOKS 에, 대출 날짜는 LOANS 에 있어요. 공통 열은 BOOK_ID 예요.", "FROM LOANS L JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID", "WHERE L.LOAN_DATE LIKE '2024-12%'"],
    answer: "SELECT L.LOAN_ID, B.TITLE, L.LOAN_DATE\nFROM LOANS L\nJOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\nWHERE L.LOAN_DATE LIKE '2024-12%'\nORDER BY L.LOAN_ID;",
    explain: ["JOIN … ON 은 두 표에서 BOOK_ID 가 같은 행끼리 옆으로 붙여요. 표에 짧은 별칭(L, B)을 붙이면 어느 표의 열인지 분명해져요."],
    practice: [pg("144854"), pg("131533")],
  },
  {
    id: "5-2",
    level: 5,
    number: 2,
    title: "도시별 대출 수",
    prompt: [
      "회원이 사는 CITY 별로 2024년 대출 횟수를 조회하세요. 열 이름은 CITY, LOAN_COUNT 로 하세요. (대출이 한 번도 없는 도시는 출력하지 않아요.)",
      "LOAN_COUNT 내림차순, 같으면 CITY 오름차순으로 정렬하세요.",
    ],
    columns: ["CITY", "LOAN_COUNT"],
    ordered: true,
    tables: ["LOANS", "MEMBERS"],
    hints: ["대출 기록에는 도시가 없어요. MEMBERS 와 MEMBER_ID 로 이어 붙여요.", "붙인 뒤 M.CITY 로 GROUP BY 해요."],
    answer: "SELECT M.CITY, COUNT(*) AS LOAN_COUNT\nFROM LOANS L\nJOIN MEMBERS M ON L.MEMBER_ID = M.MEMBER_ID\nGROUP BY M.CITY\nORDER BY LOAN_COUNT DESC, M.CITY;",
    explain: ["JOIN 으로 대출 한 건마다 회원 정보(도시)를 붙인 다음, 평소처럼 GROUP BY 로 세요. JOIN → WHERE → GROUP BY → SELECT → ORDER BY 순서예요."],
    practice: [pg("164668"), pg("144855")],
  },
  {
    id: "5-3",
    level: 5,
    number: 3,
    title: "작가별 책 수 (0권 포함)",
    prompt: [
      "모든 작가의 AUTHOR_ID, AUTHOR_NAME, 그 작가가 쓴 책 수를 조회하세요. 열 이름은 AUTHOR_ID, AUTHOR_NAME, BOOK_COUNT 이고, 책이 없는 작가도 0 으로 출력해야 해요.",
      "BOOK_COUNT 내림차순, 같으면 AUTHOR_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["AUTHOR_ID", "AUTHOR_NAME", "BOOK_COUNT"],
    ordered: true,
    tables: ["AUTHORS", "BOOKS"],
    hints: ["INNER JOIN 은 짝이 없는 작가를 지워 버려요. 왼쪽 표를 전부 남기는 JOIN 이 필요해요.", "AUTHORS A LEFT JOIN BOOKS B ON A.AUTHOR_ID = B.AUTHOR_ID", "COUNT(*) 는 짝 없는 행도 1 로 세요. COUNT(B.BOOK_ID) 로 세야 0 이 나와요."],
    answer: "SELECT A.AUTHOR_ID, A.AUTHOR_NAME, COUNT(B.BOOK_ID) AS BOOK_COUNT\nFROM AUTHORS A\nLEFT JOIN BOOKS B ON A.AUTHOR_ID = B.AUTHOR_ID\nGROUP BY A.AUTHOR_ID, A.AUTHOR_NAME\nORDER BY BOOK_COUNT DESC, A.AUTHOR_ID;",
    explain: ["LEFT JOIN 은 책이 없는 작가도 한 줄(오른쪽은 NULL)로 남겨요. COUNT(열) 은 NULL 을 세지 않으니 그 작가는 0 이 돼요. COUNT(*) 로 쓰면 1 이 되는 함정이 있어요."],
    practice: [lc("1407")],
  },
  {
    id: "5-4",
    level: 5,
    number: 4,
    title: "한 번도 대출되지 않은 책",
    prompt: ["2024년에 한 번도 대출되지 않은 책의 BOOK_ID, TITLE, CATEGORY 를 조회하세요.", "BOOK_ID 오름차순으로 정렬하세요."],
    columns: ["BOOK_ID", "TITLE", "CATEGORY"],
    ordered: true,
    tables: ["BOOKS", "LOANS"],
    hints: ["책을 전부 남기고 대출 기록을 붙이면, 대출이 없던 책은 오른쪽이 NULL 이에요.", "BOOKS B LEFT JOIN LOANS L ON B.BOOK_ID = L.BOOK_ID WHERE L.LOAN_ID IS NULL"],
    answer: "SELECT B.BOOK_ID, B.TITLE, B.CATEGORY\nFROM BOOKS B\nLEFT JOIN LOANS L ON B.BOOK_ID = L.BOOK_ID\nWHERE L.LOAN_ID IS NULL\nORDER BY B.BOOK_ID;",
    explain: ["'짝이 없는 행 찾기'(안티 조인)의 정석이에요. NOT IN (SELECT BOOK_ID FROM LOANS) 나 NOT EXISTS 로도 풀 수 있어요."],
    practice: [pg("59042"), pg("59044")],
  },
  {
    id: "5-5",
    level: 5,
    number: 5,
    title: "작가 국적별 대출 통계",
    prompt: [
      "작가 국적(COUNTRY)별로 2024년 대출 수 LOAN_COUNT 와, 그 국적 작가의 책을 빌린 서로 다른 회원 수 MEMBER_COUNT 를 구하세요.",
      "LOAN_COUNT 내림차순, 같으면 COUNTRY 오름차순으로 정렬하세요.",
    ],
    columns: ["COUNTRY", "LOAN_COUNT", "MEMBER_COUNT"],
    ordered: true,
    tables: ["LOANS", "BOOKS", "AUTHORS"],
    hints: [
      "대출 → 책 → 작가 순서로 열쇠를 따라 JOIN 두 번이에요.",
      "서로 다른 회원 수는 COUNT(DISTINCT L.MEMBER_ID).",
      "GROUP BY A.COUNTRY",
    ],
    answer: "SELECT A.COUNTRY, COUNT(*) AS LOAN_COUNT, COUNT(DISTINCT L.MEMBER_ID) AS MEMBER_COUNT\nFROM LOANS L\nJOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\nJOIN AUTHORS A ON B.AUTHOR_ID = A.AUTHOR_ID\nGROUP BY A.COUNTRY\nORDER BY LOAN_COUNT DESC, A.COUNTRY;",
    explain: [
      "LOANS 에는 국적이 없고 AUTHORS 에는 대출이 없어요. 둘을 잇는 다리가 BOOKS 예요. 한 회원이 같은 국적 책을 여러 번 빌릴 수 있으니 회원 수는 DISTINCT 로 세요.",
    ],
    practice: [pg("144856"), pg("131532")],
    exam: true,
  },
  {
    id: "5-6",
    level: 5,
    number: 6,
    title: "같은 도시 또래 짝짓기",
    prompt: [
      "같은 CITY 에 살고 태어난 해가 1년 이하로 차이 나는 회원 두 명씩 짝지어 MEMBER_A, MEMBER_B, CITY 를 조회하세요.",
      "MEMBER_A 는 회원 번호가 작은 쪽, MEMBER_B 는 큰 쪽이에요. 한 짝은 한 번만 나와야 해요. MEMBER_A, MEMBER_B 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_A", "MEMBER_B", "CITY"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: [
      "같은 표를 두 번 펴고 별칭을 A, B 로 달리 붙여요: MEMBERS A JOIN MEMBERS B",
      "ON A.CITY = B.CITY 만 쓰면 자기 자신과도 짝이 되고, (1, 2)와 (2, 1)이 둘 다 나와요.",
      "A.MEMBER_ID < B.MEMBER_ID 하나로 두 문제가 함께 풀려요. 나이 차는 ABS(A.BIRTH_YEAR - B.BIRTH_YEAR) <= 1",
    ],
    answer: "SELECT A.MEMBER_ID AS MEMBER_A, B.MEMBER_ID AS MEMBER_B, A.CITY\nFROM MEMBERS A\nJOIN MEMBERS B ON A.CITY = B.CITY AND A.MEMBER_ID < B.MEMBER_ID\nWHERE ABS(A.BIRTH_YEAR - B.BIRTH_YEAR) <= 1\nORDER BY A.MEMBER_ID, B.MEMBER_ID;",
    explain: [
      "한 표 안의 행끼리 비교할 때는 같은 표를 두 번 JOIN 해요(셀프 조인). '상사보다 많이 버는 직원', '부모와 자식'처럼 같은 표를 가리키는 열이 있을 때도 같은 방법이에요.",
    ],
    practice: [pg("299305"), lc("181")],
    extra: true,
  },
  {
    id: "5-7",
    level: 5,
    number: 7,
    title: "서울 회원의 하반기 대출 (0 포함)",
    prompt: [
      "CITY 가 '서울'인 모든 회원의 MEMBER_ID, NAME 과 하반기(LOAN_DATE 가 2024-07-01 이후, 포함) 대출 수 LOAN_COUNT 를 조회하세요. 하반기에 빌리지 않은 회원은 0으로 나와야 해요.",
      "MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "LOAN_COUNT"],
    ordered: true,
    tables: ["MEMBERS", "LOANS"],
    hints: [
      "모든 서울 회원을 남겨야 하니 MEMBERS 를 왼쪽에 둔 LEFT JOIN 이에요.",
      "하반기 조건을 WHERE 에 쓰면 0명인 회원이 사라져요. LEFT JOIN 의 ON 에 함께 적어요.",
      "ON M.MEMBER_ID = L.MEMBER_ID AND L.LOAN_DATE >= '2024-07-01', 도시 조건은 WHERE",
    ],
    answer: "SELECT M.MEMBER_ID, M.NAME, COUNT(L.LOAN_ID) AS LOAN_COUNT\nFROM MEMBERS M\nLEFT JOIN LOANS L\n  ON M.MEMBER_ID = L.MEMBER_ID\n AND L.LOAN_DATE >= '2024-07-01'\nWHERE M.CITY = '서울'\nGROUP BY M.MEMBER_ID, M.NAME\nORDER BY M.MEMBER_ID;",
    explain: [
      "왼쪽 표의 조건(도시)은 WHERE 에, 오른쪽 표의 조건(기간)은 ON 에 둬요. 짝이 없는 행의 LOAN_DATE 는 NULL 이라, WHERE 에 두면 비교가 거짓이 되어 지워져요.",
    ],
    practice: [lc("577"), lc("1407")],
    extra: true,
  },
  // ── Level 6 ──────────────────────────────────────────────
  {
    id: "6-1",
    level: 6,
    number: 1,
    title: "평균보다 비싼 책",
    prompt: ["전체 책의 평균 가격보다 비싼 책의 BOOK_ID, TITLE, PRICE 를 조회하세요.", "PRICE 내림차순, 같으면 BOOK_ID 오름차순으로 정렬하세요."],
    columns: ["BOOK_ID", "TITLE", "PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["WHERE PRICE > AVG(PRICE) 는 오류예요. WHERE 에서는 집계 함수를 쓸 수 없어요.", "평균을 먼저 구하는 쿼리를 괄호로 넣어요: (SELECT AVG(PRICE) FROM BOOKS)"],
    answer: "SELECT BOOK_ID, TITLE, PRICE\nFROM BOOKS\nWHERE PRICE > (SELECT AVG(PRICE) FROM BOOKS)\nORDER BY PRICE DESC, BOOK_ID;",
    explain: ["괄호 안 쿼리가 값 하나(평균)를 먼저 계산하고, 바깥 WHERE 가 그 값과 각 행을 비교해요."],
    practice: [pg("131115")],
  },
  {
    id: "6-2",
    level: 6,
    number: 2,
    title: "분야별 가장 비싼 책",
    prompt: [
      "CATEGORY 마다 가장 비싼 책의 CATEGORY, BOOK_ID, TITLE, PRICE 를 조회하세요. 가장 비싼 가격이 같은 책이 여러 권이면 모두 출력하세요.",
      "CATEGORY 오름차순, 같으면 BOOK_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "BOOK_ID", "TITLE", "PRICE"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["먼저 분야별 최고가를 구하는 쿼리를 생각해요: SELECT CATEGORY, MAX(PRICE) FROM BOOKS GROUP BY CATEGORY", "(CATEGORY, PRICE) 두 값이 그 목록에 있는 책만 고르면 돼요.", "WHERE (CATEGORY, PRICE) IN (SELECT CATEGORY, MAX(PRICE) FROM BOOKS GROUP BY CATEGORY)"],
    answer:
      "SELECT CATEGORY, BOOK_ID, TITLE, PRICE\nFROM BOOKS\nWHERE (CATEGORY, PRICE) IN (\n  SELECT CATEGORY, MAX(PRICE) FROM BOOKS GROUP BY CATEGORY\n)\nORDER BY CATEGORY, BOOK_ID;",
    explain: [
      "SELECT CATEGORY, TITLE, MAX(PRICE) … GROUP BY CATEGORY 는 흔한 오답이에요. TITLE 은 바구니 안 아무 행의 값이 나와 최고가 책과 짝이 안 맞을 수 있어요. 최고가를 먼저 구하고 다시 찾아가는 두 단계가 필요해요.",
    ],
    practice: [pg("131123"), pg("131116")],
  },
  {
    id: "6-3",
    level: 6,
    number: 3,
    title: "평균보다 많이 빌린 회원",
    prompt: [
      "대출 기록이 있는 회원들의 1인당 평균 대출 횟수 이상으로 빌린 회원의 MEMBER_ID, NAME, LOAN_COUNT 를 조회하세요.",
      "LOAN_COUNT 내림차순, 같으면 MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "LOAN_COUNT"],
    ordered: true,
    tables: ["LOANS", "MEMBERS"],
    hints: ["1단계: 회원별 대출 횟수 표를 만들어요. 2단계: 그 표의 평균을 구해요. 3단계: 평균 이상만 고르고 이름을 붙여요.", "WITH CNT AS (SELECT MEMBER_ID, COUNT(*) AS LOAN_COUNT FROM LOANS GROUP BY MEMBER_ID)", "… WHERE C.LOAN_COUNT >= (SELECT AVG(LOAN_COUNT) FROM CNT)"],
    answer:
      "WITH CNT AS (\n  SELECT MEMBER_ID, COUNT(*) AS LOAN_COUNT\n  FROM LOANS\n  GROUP BY MEMBER_ID\n)\nSELECT C.MEMBER_ID, M.NAME, C.LOAN_COUNT\nFROM CNT C\nJOIN MEMBERS M ON C.MEMBER_ID = M.MEMBER_ID\nWHERE C.LOAN_COUNT >= (SELECT AVG(LOAN_COUNT) FROM CNT)\nORDER BY C.LOAN_COUNT DESC, C.MEMBER_ID;",
    explain: ["WITH 로 '회원별 대출 횟수' 표에 CNT 라는 이름을 붙이면, 아래에서 그 표를 두 번(평균 계산, 비교) 재사용할 수 있어요."],
    practice: [pg("77487"), pg("284527")],
  },
  {
    id: "6-4",
    level: 6,
    number: 4,
    title: "비싼데 아무도 안 빌린 책",
    prompt: [
      "자기 분야(CATEGORY) 평균 가격보다 비싸면서, 2024년에 한 번도 대출되지 않은 책의 CATEGORY, BOOK_ID, TITLE, PRICE 를 조회하세요.",
      "CATEGORY 오름차순, PRICE 내림차순, BOOK_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "BOOK_ID", "TITLE", "PRICE"],
    ordered: true,
    tables: ["BOOKS", "LOANS"],
    hints: [
      "'자기 분야 평균'은 바깥 행의 CATEGORY 를 쓰는 서브쿼리예요: (SELECT AVG(PRICE) FROM BOOKS X WHERE X.CATEGORY = B.CATEGORY)",
      "'한 번도 대출되지 않음'은 NOT EXISTS (SELECT 1 FROM LOANS L WHERE L.BOOK_ID = B.BOOK_ID)",
      "두 조건을 AND 로 이어요.",
    ],
    answer: "SELECT B.CATEGORY, B.BOOK_ID, B.TITLE, B.PRICE\nFROM BOOKS B\nWHERE B.PRICE > (SELECT AVG(PRICE) FROM BOOKS X WHERE X.CATEGORY = B.CATEGORY)\n  AND NOT EXISTS (SELECT 1 FROM LOANS L WHERE L.BOOK_ID = B.BOOK_ID)\nORDER BY B.CATEGORY, B.PRICE DESC, B.BOOK_ID;",
    explain: [
      "바깥 행마다 다시 계산되는 서브쿼리(상관 서브쿼리)는 '내 그룹과 비교'할 때 써요. 분야별 평균을 WITH 로 먼저 구해 JOIN 해도 같은 답이에요.",
      "NOT EXISTS 는 짝이 하나도 없을 때 참이에요. NOT IN 과 달리 NULL 에 안전해요.",
    ],
    practice: [lc("1978"), pg("273711")],
    exam: true,
  },
  {
    id: "6-5",
    level: 6,
    number: 5,
    title: "소설과 만화를 모두 빌린 회원",
    prompt: [
      "'소설' 분야 책과 '만화' 분야 책을 모두 한 번 이상 빌린 회원의 MEMBER_ID, NAME 을 조회하세요.",
      "MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME"],
    ordered: true,
    tables: ["MEMBERS", "LOANS", "BOOKS"],
    hints: [
      "대출 한 건은 소설이거나 만화예요. WHERE CATEGORY = '소설' AND CATEGORY = '만화' 는 항상 비어요.",
      "소설을 빌린 회원 목록과 만화를 빌린 회원 목록을 따로 만들어요.",
      "WHERE MEMBER_ID IN (소설 빌린 회원) AND MEMBER_ID IN (만화 빌린 회원)",
    ],
    answer: "SELECT MEMBER_ID, NAME\nFROM MEMBERS\nWHERE MEMBER_ID IN (\n  SELECT L.MEMBER_ID\n  FROM LOANS L JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\n  WHERE B.CATEGORY = '소설'\n)\n  AND MEMBER_ID IN (\n  SELECT L.MEMBER_ID\n  FROM LOANS L JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\n  WHERE B.CATEGORY = '만화'\n)\nORDER BY MEMBER_ID;",
    explain: [
      "WHERE 는 한 행씩 봐요. '두 가지를 모두'는 여러 행에 걸친 조건이라 목록 두 개에 모두 있는지 보거나, 회원별로 묶어서 확인해야 해요.",
    ],
    practice: [pg("62284")],
    extra: true,
  },
  // ── Level 7 ──────────────────────────────────────────────
  {
    id: "7-1",
    level: 7,
    number: 1,
    title: "분야 안 가격 순위",
    prompt: [
      "모든 책에 대해 CATEGORY, BOOK_ID, PRICE, 그리고 같은 분야 안에서의 가격 순위 RNK 를 조회하세요.",
      "비쌀수록 순위가 높고(1위), 가격이 같으면 같은 순위이며 다음 순위는 그 수만큼 건너뜁니다(1, 1, 3).",
      "CATEGORY 오름차순, RNK 오름차순, BOOK_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "BOOK_ID", "PRICE", "RNK"],
    ordered: true,
    tables: ["BOOKS"],
    hints: ["'건너뛰는 공동 순위'는 RANK() 예요.", "분야마다 따로 순위를 매기려면 PARTITION BY CATEGORY.", "RANK() OVER (PARTITION BY CATEGORY ORDER BY PRICE DESC) AS RNK"],
    answer: "SELECT CATEGORY, BOOK_ID, PRICE,\n       RANK() OVER (PARTITION BY CATEGORY ORDER BY PRICE DESC) AS RNK\nFROM BOOKS\nORDER BY CATEGORY, RNK, BOOK_ID;",
    explain: ["PARTITION BY 는 GROUP BY 처럼 나누지만 행을 줄이지 않아요. 분야별로 따로 줄 세운 뒤 각 행 옆에 순위를 적어 줘요."],
    practice: [lc("178"), pg("299310")],
  },
  {
    id: "7-2",
    level: 7,
    number: 2,
    title: "월별 누적 대출 수",
    prompt: [
      "월별 대출 수와, 1월부터 그 달까지의 누적 대출 수를 조회하세요. 열 이름은 MONTH, LOAN_COUNT, TOTAL 입니다.",
      "MONTH 오름차순으로 정렬하세요.",
    ],
    columns: ["MONTH", "LOAN_COUNT", "TOTAL"],
    ordered: true,
    tables: ["LOANS"],
    hints: ["먼저 4-1 처럼 월별 개수를 구해요.", "그 결과에 SUM(LOAN_COUNT) OVER (ORDER BY MONTH) 를 붙이면 누적 합이에요.", "집계 위에 바로 윈도 함수를 쓸 수도 있어요: SUM(COUNT(*)) OVER (ORDER BY MONTH(LOAN_DATE))"],
    answer:
      "WITH M AS (\n  SELECT MONTH(LOAN_DATE) AS MONTH, COUNT(*) AS LOAN_COUNT\n  FROM LOANS\n  GROUP BY MONTH(LOAN_DATE)\n)\nSELECT MONTH, LOAN_COUNT,\n       SUM(LOAN_COUNT) OVER (ORDER BY MONTH) AS TOTAL\nFROM M\nORDER BY MONTH;",
    explain: ["OVER (ORDER BY MONTH) 안의 SUM 은 '첫 행부터 지금 행까지'를 더해요. 행 수는 그대로이고 옆에 누적 값만 붙어요."],
    practice: [lc("1204")],
  },
  {
    id: "7-3",
    level: 7,
    number: 3,
    title: "회원별 첫 대출 책",
    prompt: [
      "대출 기록이 있는 회원마다 2024년에 처음 빌린 책의 MEMBER_ID, BOOK_ID, LOAN_DATE 를 조회하세요.",
      "같은 날 여러 권을 빌렸다면 LOAN_ID 가 작은 것이 먼저입니다.",
      "MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "BOOK_ID", "LOAN_DATE"],
    ordered: true,
    tables: ["LOANS"],
    hints: ["회원마다 날짜 순으로 번호(1, 2, 3, …)를 매기면, 번호 1 이 첫 대출이에요.", "ROW_NUMBER() OVER (PARTITION BY MEMBER_ID ORDER BY LOAN_DATE, LOAN_ID) AS RN", "윈도 함수 결과는 같은 단계의 WHERE 에서 못 써요. 서브쿼리로 감싸고 바깥에서 RN = 1."],
    answer:
      "SELECT MEMBER_ID, BOOK_ID, LOAN_DATE\nFROM (\n  SELECT MEMBER_ID, BOOK_ID, LOAN_DATE,\n         ROW_NUMBER() OVER (PARTITION BY MEMBER_ID ORDER BY LOAN_DATE, LOAN_ID) AS RN\n  FROM LOANS\n) T\nWHERE RN = 1\nORDER BY MEMBER_ID;",
    explain: [
      "'그룹별 첫 번째/최신 1건'은 ROW_NUMBER + 바깥 WHERE RN = 1 이 정석이에요. MIN(LOAN_DATE) 로 날짜만 구하면 그 날의 BOOK_ID 를 다시 찾아야 하고, 같은 날 두 권이면 두 줄이 나와요.",
    ],
    practice: [lc("511")],
  },
  {
    id: "7-4",
    level: 7,
    number: 4,
    title: "분야별 인기 책 2위까지",
    prompt: [
      "책마다 2024년 대출 수 LOAN_COUNT 를 구하고, 같은 분야 안에서 대출 수 순위 RNK 를 매기세요. 대출 수가 같으면 같은 순위이고 다음 순위는 건너뛰지 않습니다(1, 1, 2).",
      "RNK 가 2 이하인 책의 CATEGORY, RNK, BOOK_ID, TITLE, LOAN_COUNT 를 CATEGORY, RNK, BOOK_ID 오름차순으로 조회하세요. 대출이 없는 책은 제외합니다.",
    ],
    columns: ["CATEGORY", "RNK", "BOOK_ID", "TITLE", "LOAN_COUNT"],
    ordered: true,
    tables: ["LOANS", "BOOKS"],
    hints: [
      "1단계 WITH: 책별 대출 수 (LOANS JOIN BOOKS, GROUP BY 책).",
      "2단계: DENSE_RANK() OVER (PARTITION BY CATEGORY ORDER BY LOAN_COUNT DESC)",
      "3단계: 바깥에서 WHERE RNK <= 2",
    ],
    answer: "WITH C AS (\n  SELECT B.CATEGORY, B.BOOK_ID, B.TITLE, COUNT(*) AS LOAN_COUNT\n  FROM LOANS L\n  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\n  GROUP BY B.CATEGORY, B.BOOK_ID, B.TITLE\n), R AS (\n  SELECT C.*, DENSE_RANK() OVER (PARTITION BY CATEGORY ORDER BY LOAN_COUNT DESC) AS RNK\n  FROM C\n)\nSELECT CATEGORY, RNK, BOOK_ID, TITLE, LOAN_COUNT\nFROM R\nWHERE RNK <= 2\nORDER BY CATEGORY, RNK, BOOK_ID;",
    explain: [
      "'건너뛰지 않는 공동 순위'는 DENSE_RANK 예요. 집계 → 순위 → 필터, 세 단계를 WITH 로 나누면 각 단계를 따로 실행해 확인할 수 있어요.",
      "윈도 함수 결과(RNK)는 같은 SELECT 의 WHERE 에서 못 써서, 한 겹 감싼 뒤 바깥에서 걸러요.",
    ],
    practice: [lc("185"), pg("131124")],
    exam: true,
  },
  {
    id: "7-5",
    level: 7,
    number: 5,
    title: "전달과 비교하기",
    prompt: [
      "월별 대출 수 LOAN_COUNT 와, 바로 앞 달보다 얼마나 늘었는지 DIFF(이번 달 − 앞 달)를 조회하세요. 첫 달의 DIFF 는 비교할 달이 없으니 NULL 입니다.",
      "열 이름은 MONTH, LOAN_COUNT, DIFF 이고 MONTH 오름차순으로 정렬하세요. (데이터에는 모든 달의 대출이 있어요.)",
    ],
    columns: ["MONTH", "LOAN_COUNT", "DIFF"],
    ordered: true,
    tables: ["LOANS"],
    hints: [
      "먼저 WITH 로 월별 대출 수를 만들어요.",
      "바로 앞 행의 값은 LAG(열) OVER (ORDER BY …) 로 가져와요.",
      "LOAN_COUNT - LAG(LOAN_COUNT) OVER (ORDER BY MONTH) AS DIFF",
    ],
    answer: "WITH M AS (\n  SELECT MONTH(LOAN_DATE) AS MONTH, COUNT(*) AS LOAN_COUNT\n  FROM LOANS\n  GROUP BY MONTH(LOAN_DATE)\n)\nSELECT MONTH, LOAN_COUNT,\n       LOAN_COUNT - LAG(LOAN_COUNT) OVER (ORDER BY MONTH) AS DIFF\nFROM M\nORDER BY MONTH;",
    explain: [
      "LAG 은 줄 세운 다음 앞 행의 값을, LEAD 는 뒤 행의 값을 옆에 붙여요. 첫 행에는 앞 행이 없어 NULL 이고, NULL 이 낀 뺄셈도 NULL 이에요.",
      "LAG 은 '앞 달'이 아니라 '앞 행'이에요. 빠진 달이 있으면 그 전 달과 비교하게 돼요.",
    ],
    practice: [lc("197"), lc("180")],
    extra: true,
  },
  // ── Level 8 ──────────────────────────────────────────────
  {
    id: "8-1",
    level: 8,
    number: 1,
    title: "가격대별 책 수",
    prompt: [
      "책을 가격대 PRICE_BAND 로 나눠 가격대별 책 수 BOOK_COUNT 를 구하세요.",
      "가격대는 PRICE 가 20000 미만이면 '2만 원 미만', 30000 미만이면 '2만~3만 원', 그 외는 '3만 원 이상' 입니다.",
      "싼 가격대부터 정렬하세요.",
    ],
    columns: ["PRICE_BAND", "BOOK_COUNT"],
    ordered: true,
    tables: ["BOOKS"],
    hints: [
      "CASE WHEN PRICE < 20000 THEN '2만 원 미만' WHEN PRICE < 30000 THEN … ELSE … END",
      "그 CASE 식으로 GROUP BY 해요.",
      "'싼 가격대부터'는 문자열 순서가 아니에요. ORDER BY MIN(PRICE) 처럼 가격으로 정렬해요.",
    ],
    answer: "SELECT CASE WHEN PRICE < 20000 THEN '2만 원 미만'\n            WHEN PRICE < 30000 THEN '2만~3만 원'\n            ELSE '3만 원 이상' END AS PRICE_BAND,\n       COUNT(*) AS BOOK_COUNT\nFROM BOOKS\nGROUP BY PRICE_BAND\nORDER BY MIN(PRICE);",
    explain: [
      "CASE 는 위에서부터 처음 맞는 WHEN 을 써요. 그래서 두 번째 줄은 PRICE < 30000 만 적어도 '2만 이상 3만 미만'이 돼요.",
      "가격대 이름은 글자라서 ORDER BY PRICE_BAND 로 하면 가나다순이 돼요. 그룹 안의 최저가로 정렬하면 구간 순서가 지켜져요.",
    ],
    practice: [pg("131530"), pg("299307")],
  },
  {
    id: "8-2",
    level: 8,
    number: 2,
    title: "도시별 성별 회원 수 (피벗)",
    prompt: [
      "도시(CITY)마다 남성 회원 수 MALE, 여성 회원 수 FEMALE, 전체 TOTAL 을 한 줄에 조회하세요.",
      "TOTAL 내림차순, 같으면 CITY 오름차순으로 정렬하세요.",
    ],
    columns: ["CITY", "MALE", "FEMALE", "TOTAL"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: [
      "세로로 GROUP BY CITY, GENDER 하면 한 도시가 두 줄이 돼요. 한 줄에 펼치려면 GROUP BY CITY 만 해요.",
      "SUM(CASE WHEN GENDER = 'M' THEN 1 ELSE 0 END) AS MALE",
      "TOTAL 은 COUNT(*).",
    ],
    answer: "SELECT CITY,\n       SUM(CASE WHEN GENDER = 'M' THEN 1 ELSE 0 END) AS MALE,\n       SUM(CASE WHEN GENDER = 'F' THEN 1 ELSE 0 END) AS FEMALE,\n       COUNT(*) AS TOTAL\nFROM MEMBERS\nGROUP BY CITY\nORDER BY TOTAL DESC, CITY;",
    explain: [
      "조건이 맞으면 1, 아니면 0을 더하면 '조건에 맞는 행 수'가 돼요. 이렇게 값마다 열을 하나씩 만들면 세로 결과가 가로로 펼쳐져요(피벗).",
      "여성 회원이 없는 도시는 FEMALE 이 0으로 나와요. GROUP BY CITY, GENDER 방식에선 그 줄 자체가 사라져요.",
    ],
    practice: [lc("1179"), pg("157340")],
  },
  {
    id: "8-3",
    level: 8,
    number: 3,
    title: "월별 반납 상태 표",
    prompt: [
      "월별로 정상 반납 ON_TIME(14일 이내), 연체 반납 LATE(15일 이상), 미반납 NOT_RETURNED 대출 수를 한 줄에 조회하세요.",
      "빌린 달 MONTH(LOAN_DATE) 기준이며 MONTH 오름차순으로 정렬하세요.",
    ],
    columns: ["MONTH", "ON_TIME", "LATE", "NOT_RETURNED"],
    ordered: true,
    tables: ["LOANS"],
    hints: [
      "세 가지 상태마다 SUM(CASE …) 열을 하나씩 만들어요.",
      "미반납: RETURN_DATE IS NULL / 연체: DATEDIFF(RETURN_DATE, LOAN_DATE) > 14",
      "정상: 반납했고(IS NOT NULL) 14일 이내",
    ],
    answer: "SELECT MONTH(LOAN_DATE) AS MONTH,\n       SUM(CASE WHEN DATEDIFF(RETURN_DATE, LOAN_DATE) <= 14 THEN 1 ELSE 0 END) AS ON_TIME,\n       SUM(CASE WHEN DATEDIFF(RETURN_DATE, LOAN_DATE) > 14 THEN 1 ELSE 0 END) AS LATE,\n       SUM(CASE WHEN RETURN_DATE IS NULL THEN 1 ELSE 0 END) AS NOT_RETURNED\nFROM LOANS\nGROUP BY MONTH(LOAN_DATE)\nORDER BY MONTH;",
    explain: [
      "미반납이면 DATEDIFF 가 NULL 이라 <= 14 와 > 14 둘 다 거짓이에요. 그래서 세 열의 합이 그 달 대출 수와 같아져요. 이렇게 '합이 맞는지'로 검산하는 습관을 들여요.",
    ],
    practice: [lc("1193"), pg("131113")],
  },
  {
    id: "8-4",
    level: 8,
    number: 4,
    title: "회원 등급 매기기",
    prompt: [
      "모든 회원의 MEMBER_ID, NAME, 2024년 대출 수 LOAN_COUNT, 등급 GRADE 를 조회하세요.",
      "GRADE 는 대출 6회 이상이면 'VIP', 1~5회면 '일반', 0회면 '휴면' 입니다. 대출이 없는 회원도 반드시 포함하세요.",
      "MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "LOAN_COUNT", "GRADE"],
    ordered: true,
    tables: ["MEMBERS", "LOANS"],
    hints: [
      "대출 0회 회원까지 나오려면 MEMBERS 를 왼쪽에 두고 LEFT JOIN LOANS.",
      "COUNT(*) 는 짝 없는 회원도 1로 세요. COUNT(L.LOAN_ID) 를 써요.",
      "CASE WHEN COUNT(L.LOAN_ID) >= 6 THEN 'VIP' WHEN COUNT(L.LOAN_ID) >= 1 THEN '일반' ELSE '휴면' END",
    ],
    answer: "SELECT M.MEMBER_ID, M.NAME, COUNT(L.LOAN_ID) AS LOAN_COUNT,\n       CASE WHEN COUNT(L.LOAN_ID) >= 6 THEN 'VIP'\n            WHEN COUNT(L.LOAN_ID) >= 1 THEN '일반'\n            ELSE '휴면' END AS GRADE\nFROM MEMBERS M\nLEFT JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID\nGROUP BY M.MEMBER_ID, M.NAME\nORDER BY M.MEMBER_ID;",
    explain: [
      "LEFT JOIN + COUNT(오른쪽 열) + CASE 를 한 번에 쓰는 코딩테스트 단골 조합이에요. CASE 안에도 집계 함수를 그대로 쓸 수 있어요.",
      "INNER JOIN 으로 하면 '휴면' 회원이 통째로 빠져 행 수가 모자라요.",
    ],
    practice: [pg("284528")],
    exam: true,
  },
  {
    id: "8-5",
    level: 8,
    number: 5,
    title: "분야별 연체율",
    prompt: [
      "책 분야(CATEGORY)마다 전체 대출 가운데 반납까지 15일 이상 걸린 연체 대출의 비율을 백분율 LATE_RATE 로 구하세요. 소수 둘째 자리에서 반올림해 첫째 자리까지 나타내세요. 아직 반납하지 않은 대출도 전체에는 넣어요.",
      "LATE_RATE 내림차순, 같으면 CATEGORY 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "LATE_RATE"],
    ordered: true,
    tables: ["LOANS", "BOOKS"],
    hints: [
      "비율 = 조건에 맞는 수 ÷ 전체 수 × 100 이에요.",
      "조건에 맞는 수: SUM(CASE WHEN DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) > 14 THEN 1 ELSE 0 END)",
      "ROUND(100.0 * SUM(CASE …) / COUNT(*), 1) AS LATE_RATE",
    ],
    answer: "SELECT B.CATEGORY,\n       ROUND(100.0 * SUM(CASE WHEN DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) > 14 THEN 1 ELSE 0 END) / COUNT(*), 1) AS LATE_RATE\nFROM LOANS L\nJOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\nGROUP BY B.CATEGORY\nORDER BY LATE_RATE DESC, B.CATEGORY;",
    explain: [
      "분자를 WHERE 로 거르면 분모까지 줄어들어 모두 100% 가 돼요. 분모는 COUNT(*) 로 그대로 두고 분자만 CASE 로 세요.",
      "100.0 을 먼저 곱하면 정수 나눗셈을 하는 DB 에서도 소수가 살아 있어요.",
    ],
    practice: [lc("1211"), pg("131534")],
    extra: true,
  },
  // ── Level 9 ──────────────────────────────────────────────
  {
    id: "9-1",
    level: 9,
    number: 1,
    title: "전화번호 가운데 가리기",
    prompt: [
      "CITY 가 '서울'이고 연락처가 있는 회원의 MEMBER_ID, NAME, MASKED_PHONE 을 조회하세요.",
      "MASKED_PHONE 은 PHONE '010-1234-5678' 의 가운데 네 자리를 가려 '010-****-5678' 처럼 만든 값입니다.",
      "MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "MASKED_PHONE"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: [
      "'010-' 은 앞 4글자, '5678' 은 9번째 글자부터 끝까지예요.",
      "SUBSTR(PHONE, 1, 4) 와 SUBSTR(PHONE, 9)",
      "CONCAT(SUBSTR(PHONE, 1, 4), '****', SUBSTR(PHONE, 9))",
    ],
    answer: "SELECT MEMBER_ID, NAME,\n       CONCAT(SUBSTR(PHONE, 1, 4), '****', SUBSTR(PHONE, 9)) AS MASKED_PHONE\nFROM MEMBERS\nWHERE CITY = '서울' AND PHONE IS NOT NULL\nORDER BY MEMBER_ID;",
    explain: [
      "SUBSTR(문자열, 시작, 길이) 에서 시작 위치는 1부터 세요. 길이를 빼면 끝까지 잘라요.",
      "CONCAT 은 여러 문자열을 이어 붙여요. 하나라도 NULL 이면 결과가 NULL 이라 연락처 없는 회원은 미리 걸렀어요.",
    ],
    practice: [pg("164670"), pg("164671")],
  },
  {
    id: "9-2",
    level: 9,
    number: 2,
    title: "연체 일수가 많은 회원 5명",
    prompt: [
      "반납까지 14일을 넘긴 대출마다 연체 일수 = DATEDIFF(RETURN_DATE, LOAN_DATE) − 14 를 구하고, 회원별 연체 일수 합 LATE_DAYS 를 구하세요.",
      "LATE_DAYS 가 큰 순서(같으면 MEMBER_ID 오름차순)로 상위 5명의 MEMBER_ID, NAME, LATE_DAYS 를 조회하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "LATE_DAYS"],
    ordered: true,
    tables: ["LOANS", "MEMBERS"],
    hints: [
      "연체된 대출만 남기는 조건: DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) > 14",
      "SUM(DATEDIFF(…) - 14) AS LATE_DAYS",
      "이름이 필요하니 MEMBERS 와 JOIN, GROUP BY L.MEMBER_ID, M.NAME",
    ],
    answer: "SELECT L.MEMBER_ID, M.NAME, SUM(DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) - 14) AS LATE_DAYS\nFROM LOANS L\nJOIN MEMBERS M ON L.MEMBER_ID = M.MEMBER_ID\nWHERE DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) > 14\nGROUP BY L.MEMBER_ID, M.NAME\nORDER BY LATE_DAYS DESC, L.MEMBER_ID\nLIMIT 5;",
    explain: [
      "날짜 차이를 계산식 안에서 바로 쓰는 문제예요. WHERE 로 연체 대출만 남긴 뒤 SUM 하면 '14일을 넘긴 날만' 더해져요.",
      "동점(LATE_DAYS 같은 회원)이 있을 수 있어 MEMBER_ID 로 순서를 정해야 상위 5명이 하나로 정해져요.",
    ],
    practice: [pg("151141"), pg("157342")],
  },
  {
    id: "9-3",
    level: 9,
    number: 3,
    title: "같은 책을 다시 빌린 회원",
    prompt: [
      "같은 회원이 같은 책을 2번 이상 빌린 경우의 MEMBER_ID, BOOK_ID, 빌린 횟수 LOAN_COUNT 를 조회하세요.",
      "MEMBER_ID 오름차순, 같으면 BOOK_ID 내림차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "BOOK_ID", "LOAN_COUNT"],
    ordered: true,
    tables: ["LOANS"],
    hints: [
      "'회원과 책의 짝'마다 묶으려면 GROUP BY 에 열 두 개를 적어요.",
      "GROUP BY MEMBER_ID, BOOK_ID HAVING COUNT(*) >= 2",
      "정렬 방향이 열마다 달라요: ORDER BY MEMBER_ID, BOOK_ID DESC",
    ],
    answer: "SELECT MEMBER_ID, BOOK_ID, COUNT(*) AS LOAN_COUNT\nFROM LOANS\nGROUP BY MEMBER_ID, BOOK_ID\nHAVING COUNT(*) >= 2\nORDER BY MEMBER_ID, BOOK_ID DESC;",
    explain: [
      "GROUP BY 에 열을 여러 개 적으면 그 값들의 조합마다 바구니가 생겨요. ASC/DESC 는 열마다 따로 적어야 해요. BOOK_ID DESC 의 DESC 는 BOOK_ID 에만 붙어요.",
    ],
    practice: [pg("131536")],
  },
  {
    id: "9-4",
    level: 9,
    number: 4,
    title: "하반기에 뜸해진 회원",
    prompt: [
      "대출 기록이 있는 회원마다 상반기(1~6월) 대출 수 FIRST_HALF 와 하반기(7~12월) 대출 수 SECOND_HALF 를 구하세요.",
      "하반기 대출이 상반기의 절반 이하(SECOND_HALF * 2 <= FIRST_HALF)인 회원의 MEMBER_ID, NAME, FIRST_HALF, SECOND_HALF 를 조회하세요.",
      "줄어든 수(FIRST_HALF − SECOND_HALF)가 큰 순, 같으면 MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME", "FIRST_HALF", "SECOND_HALF"],
    ordered: true,
    tables: ["MEMBERS", "LOANS"],
    hints: [
      "상반기·하반기 개수는 8레벨의 피벗: SUM(CASE WHEN L.LOAN_DATE < '2024-07-01' THEN 1 ELSE 0 END)",
      "회원별로 묶고 이름을 붙이려면 JOIN + GROUP BY M.MEMBER_ID, M.NAME",
      "WITH 로 먼저 집계하고, 바깥에서 조건과 정렬을 걸면 깔끔해요.",
    ],
    answer: "WITH H AS (\n  SELECT M.MEMBER_ID, M.NAME,\n         SUM(CASE WHEN L.LOAN_DATE < '2024-07-01' THEN 1 ELSE 0 END) AS FIRST_HALF,\n         SUM(CASE WHEN L.LOAN_DATE >= '2024-07-01' THEN 1 ELSE 0 END) AS SECOND_HALF\n  FROM MEMBERS M\n  JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID\n  GROUP BY M.MEMBER_ID, M.NAME\n)\nSELECT MEMBER_ID, NAME, FIRST_HALF, SECOND_HALF\nFROM H\nWHERE SECOND_HALF * 2 <= FIRST_HALF\nORDER BY FIRST_HALF - SECOND_HALF DESC, MEMBER_ID;",
    explain: [
      "JOIN · 날짜 비교 · 조건부 집계 · WITH 를 모두 쓰는 문제예요. 집계한 값끼리 비교하는 조건은 WITH 로 한 번 감싸면 WHERE 에 쓸 수 있어요(HAVING 으로 써도 돼요).",
      "'절반 이하'를 SECOND_HALF <= FIRST_HALF / 2 로 써도 MySQL 은 3 / 2 = 1.5 라 맞아요. 다만 정수 나눗셈을 하는 DB 에서는 1 이 되니, 곱셈으로 바꾼 식이 어디서나 안전해요.",
    ],
    practice: [pg("131534"), pg("157339")],
    exam: true,
  },
  {
    id: "9-5",
    level: 9,
    number: 5,
    title: "12월의 대출·반납 일지",
    prompt: [
      "2024년 12월에 일어난 대출과 반납을 한 목록으로 조회하세요. 열은 EVENT_DATE(그 일이 일어난 날), KIND('대출' 또는 '반납'), LOAN_ID 입니다.",
      "반납은 RETURN_DATE 가 12월이면 넣고, 빌린 날이 12월이 아니어도 돼요. EVENT_DATE 오름차순, 같으면 LOAN_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["EVENT_DATE", "KIND", "LOAN_ID"],
    ordered: true,
    tables: ["LOANS"],
    hints: [
      "대출 목록과 반납 목록을 따로 만들면 열 모양이 같아요.",
      "두 결과를 위아래로 붙이는 것은 UNION ALL 이에요. KIND 에는 '대출' 같은 글자를 그대로 적어요.",
      "ORDER BY 는 맨 끝에 한 번만 써요.",
    ],
    answer: "SELECT LOAN_DATE AS EVENT_DATE, '대출' AS KIND, LOAN_ID\nFROM LOANS\nWHERE LOAN_DATE BETWEEN '2024-12-01' AND '2024-12-31'\nUNION ALL\nSELECT RETURN_DATE, '반납', LOAN_ID\nFROM LOANS\nWHERE RETURN_DATE BETWEEN '2024-12-01' AND '2024-12-31'\nORDER BY EVENT_DATE, LOAN_ID;",
    explain: [
      "JOIN 은 옆으로, UNION ALL 은 아래로 붙여요. 열의 개수와 순서가 같아야 하고 이름은 첫 SELECT 것을 따라요.",
      "UNION 은 똑같은 행을 하나로 합치고, UNION ALL 은 그대로 둬요. 합쳐도 되는지 문제에 없으면 UNION ALL 이 안전하고 빨라요.",
    ],
    practice: [pg("131537")],
    extra: true,
  },
  {
    id: "9-6",
    level: 9,
    number: 6,
    title: "많은 성씨",
    prompt: [
      "NAME 의 첫 글자를 성씨 SURNAME 으로 보고 성씨별 회원 수 MEMBER_COUNT 를 구하세요.",
      "3명 이상인 성씨만 MEMBER_COUNT 내림차순, 같으면 SURNAME 오름차순으로 조회하세요.",
    ],
    columns: ["SURNAME", "MEMBER_COUNT"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: [
      "첫 글자는 SUBSTR(NAME, 1, 1) 이에요.",
      "잘라 낸 글자로 GROUP BY 할 수 있어요.",
      "3명 이상은 HAVING COUNT(*) >= 3",
    ],
    answer: "SELECT SUBSTR(NAME, 1, 1) AS SURNAME, COUNT(*) AS MEMBER_COUNT\nFROM MEMBERS\nGROUP BY SUBSTR(NAME, 1, 1)\nHAVING COUNT(*) >= 3\nORDER BY MEMBER_COUNT DESC, SURNAME;",
    explain: [
      "'코드의 앞 두 글자가 분류'처럼 글자 일부에 뜻이 숨어 있는 표가 자주 나와요. 잘라서 이름을 붙인 뒤 평소처럼 묶으면 돼요.",
    ],
    practice: [pg("131529")],
    extra: true,
  },
  // ── Level 10 ─────────────────────────────────────────────
  {
    id: "10-1",
    level: 10,
    number: 1,
    title: "월별 만화책 대출 (없는 달은 0)",
    prompt: [
      "2024년 1월부터 12월까지 모든 달에 대해, 그 달에 빌린 '만화' 분야 책의 대출 수 LOAN_COUNT 를 조회하세요.",
      "대출이 없는 달도 0으로 출력해야 합니다. MONTH 오름차순으로 정렬하세요.",
    ],
    columns: ["MONTH", "LOAN_COUNT"],
    ordered: true,
    tables: ["LOANS", "BOOKS"],
    hints: [
      "데이터에 없는 달까지 나오려면 1~12 번호표가 필요해요: WITH RECURSIVE MONTHS AS (SELECT 1 AS MONTH UNION ALL SELECT MONTH + 1 FROM MONTHS WHERE MONTH < 12)",
      "만화 대출만 먼저 골라 둔 표(C)를 만들고, MONTHS 를 왼쪽에 두고 LEFT JOIN 해요.",
      "COUNT(C.LOAN_ID) 는 짝이 없는 달에 0이에요.",
    ],
    answer: "WITH RECURSIVE MONTHS AS (\n  SELECT 1 AS MONTH\n  UNION ALL\n  SELECT MONTH + 1 FROM MONTHS WHERE MONTH < 12\n), C AS (\n  SELECT L.LOAN_ID, MONTH(L.LOAN_DATE) AS MONTH\n  FROM LOANS L\n  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\n  WHERE B.CATEGORY = '만화'\n)\nSELECT MO.MONTH, COUNT(C.LOAN_ID) AS LOAN_COUNT\nFROM MONTHS MO\nLEFT JOIN C ON C.MONTH = MO.MONTH\nGROUP BY MO.MONTH\nORDER BY MO.MONTH;",
    explain: [
      "GROUP BY 는 데이터에 있는 값만 그룹으로 만들어요. 그래서 대출이 없는 달은 아예 줄이 안 생겨요. 1~12 번호표를 왼쪽에 두고 LEFT JOIN 하면 빈 달도 줄이 남고 COUNT 가 0이 돼요.",
      "LOANS LEFT JOIN BOOKS 에 WHERE CATEGORY = '만화' 를 바로 걸면 짝 없는 달이 다시 사라져요. 만화 대출을 먼저 걸러 둔 뒤 붙이는 게 안전해요.",
    ],
    practice: [pg("59413")],
  },
  {
    id: "10-2",
    level: 10,
    number: 2,
    title: "월별 신규 가입 (2023~2024년)",
    prompt: [
      "2023년과 2024년에 가입한 회원을 가입한 달(1~12월)별로 합쳐 세어 JOIN_COUNT 로 조회하세요. 연도는 구분하지 않습니다.",
      "가입자가 없는 달도 0으로 출력하고, MONTH 오름차순으로 정렬하세요.",
    ],
    columns: ["MONTH", "JOIN_COUNT"],
    ordered: true,
    tables: ["MEMBERS"],
    hints: [
      "10-1 처럼 1~12 번호표 MONTHS 를 재귀로 만들어요.",
      "가입 연도 조건은 LEFT JOIN 의 ON 에 함께 적어요: ON MONTH(M.JOINED_AT) = MO.MONTH AND YEAR(M.JOINED_AT) IN (2023, 2024)",
      "WHERE 에 연도 조건을 쓰면 빈 달이 사라져요.",
    ],
    answer: "WITH RECURSIVE MONTHS AS (\n  SELECT 1 AS MONTH\n  UNION ALL\n  SELECT MONTH + 1 FROM MONTHS WHERE MONTH < 12\n)\nSELECT MO.MONTH, COUNT(M.MEMBER_ID) AS JOIN_COUNT\nFROM MONTHS MO\nLEFT JOIN MEMBERS M\n  ON MONTH(M.JOINED_AT) = MO.MONTH\n AND YEAR(M.JOINED_AT) IN (2023, 2024)\nGROUP BY MO.MONTH\nORDER BY MO.MONTH;",
    explain: [
      "LEFT JOIN 에서 오른쪽 표 조건의 위치가 결과를 바꿔요. ON 에 쓰면 '짝을 찾을 때의 조건'이라 왼쪽 행(달)은 남고, WHERE 에 쓰면 '다 붙인 뒤 거르기'라 짝 없는 달(NULL)이 지워져요.",
    ],
    practice: [pg("59413"), pg("301651")],
  },
  {
    id: "10-3",
    level: 10,
    number: 3,
    title: "대출 수로 네 등급 나누기",
    prompt: [
      "모든 회원을 2024년 대출 수 LOAN_COUNT 가 많은 순(같으면 MEMBER_ID 오름차순)으로 줄 세워 네 묶음으로 똑같이 나누고, 위에서부터 'GOLD', 'SILVER', 'BRONZE', 'BASIC' 등급 TIER 를 붙이세요.",
      "인원이 4로 나누어떨어지지 않으면 앞 묶음이 한 명씩 더 많습니다. 대출이 없는 회원도 포함하고, MEMBER_ID 오름차순으로 MEMBER_ID, LOAN_COUNT, TIER 를 조회하세요.",
    ],
    columns: ["MEMBER_ID", "LOAN_COUNT", "TIER"],
    ordered: true,
    tables: ["MEMBERS", "LOANS"],
    hints: [
      "'N 묶음으로 똑같이 나누기'는 NTILE(4) OVER (ORDER BY …) 예요. 앞 묶음부터 한 명씩 더 가져가요.",
      "1단계 WITH: 회원별 대출 수 (MEMBERS LEFT JOIN LOANS).",
      "CASE NTILE(4) OVER (ORDER BY LOAN_COUNT DESC, MEMBER_ID) WHEN 1 THEN 'GOLD' … END",
    ],
    answer: "WITH C AS (\n  SELECT M.MEMBER_ID, COUNT(L.LOAN_ID) AS LOAN_COUNT\n  FROM MEMBERS M\n  LEFT JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID\n  GROUP BY M.MEMBER_ID\n)\nSELECT MEMBER_ID, LOAN_COUNT,\n       CASE NTILE(4) OVER (ORDER BY LOAN_COUNT DESC, MEMBER_ID)\n            WHEN 1 THEN 'GOLD'\n            WHEN 2 THEN 'SILVER'\n            WHEN 3 THEN 'BRONZE'\n            ELSE 'BASIC' END AS TIER\nFROM C\nORDER BY MEMBER_ID;",
    explain: [
      "NTILE(n) 은 정렬된 행을 n 묶음으로 나눠 1~n 번호를 줘요. 순위가 아니라 '몇 번째 묶음'이라서 동점이어도 묶음이 갈릴 수 있으니, 동점 기준(MEMBER_ID)까지 ORDER BY 에 넣어야 답이 하나로 정해져요.",
      "윈도 함수의 정렬(OVER 안)과 결과의 정렬(맨 끝 ORDER BY)은 서로 따로예요.",
    ],
    practice: [pg("301649")],
  },
  {
    id: "10-4",
    level: 10,
    number: 4,
    title: "모의고사 · 분야별 대여료 1위 작가",
    prompt: [
      "이 도서관은 대출 1회마다 책 가격의 10%를 대여료로 받습니다(PRICE / 10, 가격은 항상 500의 배수).",
      "분야(CATEGORY)와 작가별 2024년 대여료 합 FEE 를 구하고, 분야마다 FEE 가 가장 큰 작가(동점이면 모두)의 CATEGORY, AUTHOR_ID, AUTHOR_NAME, FEE 를 조회하세요.",
      "CATEGORY 오름차순, AUTHOR_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["CATEGORY", "AUTHOR_ID", "AUTHOR_NAME", "FEE"],
    ordered: true,
    tables: ["LOANS", "BOOKS", "AUTHORS"],
    hints: [
      "1단계: LOANS → BOOKS → AUTHORS JOIN 후 GROUP BY CATEGORY, AUTHOR_ID, AUTHOR_NAME 으로 SUM(PRICE / 10).",
      "2단계: RANK() OVER (PARTITION BY CATEGORY ORDER BY FEE DESC)",
      "3단계: 바깥에서 RNK = 1 만. 동점을 모두 남기려면 ROW_NUMBER 가 아니라 RANK 예요.",
    ],
    answer: "WITH FEE AS (\n  SELECT B.CATEGORY, A.AUTHOR_ID, A.AUTHOR_NAME, SUM(B.PRICE / 10) AS FEE\n  FROM LOANS L\n  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID\n  JOIN AUTHORS A ON B.AUTHOR_ID = A.AUTHOR_ID\n  GROUP BY B.CATEGORY, A.AUTHOR_ID, A.AUTHOR_NAME\n), R AS (\n  SELECT FEE.*, RANK() OVER (PARTITION BY CATEGORY ORDER BY FEE DESC) AS RNK\n  FROM FEE\n)\nSELECT CATEGORY, AUTHOR_ID, AUTHOR_NAME, FEE\nFROM R\nWHERE RNK = 1\nORDER BY CATEGORY, AUTHOR_ID;",
    explain: [
      "실전 문제의 전형적인 3단계(다중 JOIN 집계 → 그룹 안 순위 → 1위 필터)예요. 각 WITH 단계를 따로 SELECT 해 보며 중간 결과를 확인하면 실수가 줄어요.",
      "'가장 큰 값을 가진 행'은 MAX 서브쿼리와 비교해도 되지만(6-2), 그룹·동점이 섞이면 RANK 가 더 간단해요.",
    ],
    practice: [pg("144856"), lc("184")],
    exam: true,
  },
  {
    id: "10-5",
    level: 10,
    number: 5,
    title: "세 달 연속 빌린 회원",
    prompt: [
      "2024년에 세 달 이상 연속으로(예: 3월, 4월, 5월) 매달 한 번 이상 책을 빌린 회원의 MEMBER_ID, NAME 을 중복 없이 조회하세요.",
      "MEMBER_ID 오름차순으로 정렬하세요.",
    ],
    columns: ["MEMBER_ID", "NAME"],
    ordered: true,
    tables: ["LOANS", "MEMBERS"],
    hints: [
      "먼저 '회원, 빌린 달'을 중복 없이 뽑아요: SELECT DISTINCT MEMBER_ID, MONTH(LOAN_DATE)",
      "회원마다 달을 줄 세우고 두 칸 앞의 달을 가져와요: LAG(MONTH, 2) OVER (PARTITION BY MEMBER_ID ORDER BY MONTH)",
      "두 칸 앞의 달이 정확히 2 작으면 세 달 연속이에요.",
    ],
    answer: "WITH D AS (\n  SELECT DISTINCT MEMBER_ID, MONTH(LOAN_DATE) AS MONTH\n  FROM LOANS\n), P AS (\n  SELECT MEMBER_ID, MONTH,\n         LAG(MONTH, 2) OVER (PARTITION BY MEMBER_ID ORDER BY MONTH) AS PREV2\n  FROM D\n)\nSELECT DISTINCT M.MEMBER_ID, M.NAME\nFROM P\nJOIN MEMBERS M ON P.MEMBER_ID = M.MEMBER_ID\nWHERE P.MONTH - P.PREV2 = 2\nORDER BY M.MEMBER_ID;",
    explain: [
      "달의 중복을 먼저 없앴기 때문에 두 칸 앞이 2 작으면 그 사이 달도 반드시 있어요. 같은 달에 두 번 빌린 기록이 남아 있으면 이 비교가 어긋나요.",
      "네 달 이상 연속이면 조건에 여러 번 걸리니 마지막에 DISTINCT 가 필요해요.",
    ],
    practice: [lc("180")],
    extra: true,
  },
];

export const SQL_LEVEL_COUNT = SQL_LEVELS.length;

export function getSqlProblem(id: string): SqlProblem | undefined {
  return SQL_PROBLEMS.find((p) => p.id === id);
}

export function sqlProblemsOf(level: number): SqlProblem[] {
  return SQL_PROBLEMS.filter((p) => p.level === level);
}

export function getSqlLevel(level: number): SqlLevel | undefined {
  return SQL_LEVELS.find((l) => l.level === level);
}

/** The problems that decide when the next level opens. */
export const sqlCoreOf = (level: number) => sqlProblemsOf(level).filter((p) => !p.extra);

/** Level 1 is always open; level n opens when at most one core problem of level n-1 is left. */
export function sqlLevelUnlocked(level: number, solved: readonly string[]): boolean {
  if (level <= 1) return true;
  return opensNext(sqlCoreOf(level - 1).map((p) => p.id), solved);
}

export const sqlSolveXp = (level: number) => 10 + 2 * level;
