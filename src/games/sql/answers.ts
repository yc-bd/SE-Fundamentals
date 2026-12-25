/**
 * Several ways to solve each problem, best first. "Best" means: short, easy
 * to read, hard to get wrong, and not needlessly slow, in MySQL.
 *
 * An entry without `sql` stands for the problem's reference `answer`
 * (levels.ts, mockProblems.ts, mockMore.ts), so that query lives in one place.
 * scripts/verify-sql.check.ts runs every query on MariaDB and compares it with
 * the reference on the sample and the hidden data.
 */

export interface RankedAnswer {
  title: string;
  /** Omitted for the reference answer. */
  sql?: string;
  /** Why it is placed here: what it does well, when to pick it, what to watch. */
  why: string;
}

export const SQL_ANSWERS: Record<string, RankedAnswer[]> = {
  // ── Level 1 ──────────────────────────────────────────────
  "1-1": [{ title: "WHERE 로 거르기", why: "조건이 하나뿐이라 이 답이 정석이에요. 더 줄일 곳이 없어요." }],
  "1-2": [
    { title: "IS NULL", why: "표준 문법이라 어느 데이터베이스에서나 통해요. NULL 검사는 항상 이걸로 쓰세요." },
    {
      title: "NULL-안전 비교 <=>",
      sql: `SELECT MEMBER_ID, NAME, CITY
FROM MEMBERS
WHERE PHONE <=> NULL
ORDER BY MEMBER_ID;`,
      why: "MySQL 전용이라 알아만 두면 돼요. = NULL 은 항상 거짓이지만 <=> NULL 은 NULL 인 행을 찾아요.",
    },
  ],
  "1-3": [
    { title: "IN 목록", why: "'A 또는 B'를 괄호 실수 없이 한 번에 써요. 값이 늘어나도 목록에 더하기만 하면 돼요." },
    {
      title: "OR + 괄호",
      sql: `SELECT BOOK_ID, TITLE, CATEGORY, PRICE
FROM BOOKS
WHERE (CATEGORY = 'IT' OR CATEGORY = '과학')
  AND PRICE <= 20000
ORDER BY PRICE DESC, BOOK_ID;`,
      why: "뜻은 같지만 괄호를 빼먹으면 AND 가 먼저 묶여 틀려요. 서로 다른 열을 '또는'으로 이을 때만 OR 를 쓰세요.",
    },
  ],
  "1-4": [{ title: "조건을 한 줄에 하나씩 AND", why: "조건 셋이 모두 필요하니 AND 로 잇는 이 답이 정석이에요. 줄을 나눠 쓰면 빠뜨린 조건이 바로 보여요." }],
  "1-5": [
    { title: "식을 WHERE 에 다시 적기", why: "가장 짧고 표준이에요. 별칭을 WHERE 에 쓰면 '그런 열이 없다'는 오류가 나는 것만 기억하세요." },
    {
      title: "원래 가격으로 바꿔 비교",
      sql: `SELECT BOOK_ID, TITLE, PRICE * 0.9 AS SALE_PRICE
FROM BOOKS
WHERE CATEGORY <> '만화' AND PRICE >= 30000 / 0.9
ORDER BY SALE_PRICE DESC, BOOK_ID;`,
      why: "열을 그대로 두고 숫자 쪽을 바꿨어요. 열에 계산을 걸지 않아 인덱스를 쓸 수 있지만 식이 덜 직관적이에요.",
    },
  ],

  // ── Level 2 ──────────────────────────────────────────────
  "2-1": [
    { title: "ORDER BY + LIMIT", why: "'상위 N개'의 정석이에요. 동점 기준까지 ORDER BY 에 넣었기 때문에 답이 하나로 정해져요." },
    {
      title: "ROW_NUMBER 로 번호 매기기",
      sql: `SELECT BOOK_ID, TITLE, PRICE
FROM (
  SELECT BOOK_ID, TITLE, PRICE,
         ROW_NUMBER() OVER (ORDER BY PRICE DESC, BOOK_ID) AS RN
  FROM BOOKS
) T
WHERE RN <= 3
ORDER BY RN;`,
      why: "여기서는 길기만 해요. 하지만 '분야마다 3권'처럼 그룹별 상위 N개가 되면 LIMIT 으로는 안 되고 이 방법이 필요해요(레벨 7).",
    },
  ],
  "2-2": [
    { title: "DISTINCT", why: "중복만 없애면 되니 가장 짧고 뜻이 분명해요." },
    {
      title: "GROUP BY",
      sql: `SELECT CITY
FROM MEMBERS
GROUP BY CITY
ORDER BY CITY;`,
      why: "결과는 같아요. '도시별 회원 수'처럼 집계가 붙을 때는 이쪽으로 바꾸면 돼요.",
    },
  ],
  "2-3": [
    { title: "LIKE '%단어%'", why: "찾는 단어가 하나면 LIKE 가 가장 단순하고 익숙해요." },
    {
      title: "REGEXP",
      sql: `SELECT BOOK_ID, TITLE, PUBLISHED_AT
FROM BOOKS
WHERE TITLE REGEXP '데이터'
ORDER BY PUBLISHED_AT DESC, BOOK_ID;`,
      why: "% 없이 써도 '들어 있으면' 참이에요. 단어가 여러 개로 늘어나면 '데이터|SQL' 처럼 이어 쓸 수 있어 이때부터 LIKE 보다 편해요.",
    },
    {
      title: "INSTR 로 위치 찾기",
      sql: `SELECT BOOK_ID, TITLE, PUBLISHED_AT
FROM BOOKS
WHERE INSTR(TITLE, '데이터') > 0
ORDER BY PUBLISHED_AT DESC, BOOK_ID;`,
      why: "찾는 글자에 % 나 _ 가 들어 있어도 그대로 찾는다는 장점이 있어요. 평소에는 LIKE 로 충분해요.",
    },
  ],
  "2-4": [
    {
      title: "REGEXP 로 단어 세 개를 한 번에",
      sql: `SELECT BOOK_ID, TITLE, PUBLISHED_AT, PRICE
FROM BOOKS
WHERE CATEGORY = 'IT'
  AND TITLE REGEXP '데이터|SQL|파이썬'
  AND PUBLISHED_AT >= '2015-01-01'
ORDER BY PRICE DESC, BOOK_ID
LIMIT 5;`,
      why: "'이 중 하나라도 들어 있음'을 조건 하나로 끝내요. OR 가 없으니 괄호를 빼먹을 일도 없고, 단어가 늘어나도 | 뒤에 더하면 돼요.",
    },
    { title: "LIKE 를 OR 로 잇고 괄호로 묶기", why: "정규식을 몰라도 되고 어느 데이터베이스에서나 통해요. 대신 길고, OR 묶음의 괄호를 빼먹으면 바로 틀려요." },
    {
      title: "REGEXP_LIKE 함수",
      sql: `SELECT BOOK_ID, TITLE, PUBLISHED_AT, PRICE
FROM BOOKS
WHERE CATEGORY = 'IT'
  AND REGEXP_LIKE(TITLE, '데이터|SQL|파이썬')
  AND PUBLISHED_AT >= '2015-01-01'
ORDER BY PRICE DESC, BOOK_ID
LIMIT 5;`,
      why: "첫 번째 답을 함수로 쓴 것뿐이에요. MySQL 8 부터 되고, 뜻이 같으니 읽을 줄만 알면 돼요.",
    },
  ],
  "2-5": [
    { title: "LIMIT … OFFSET", why: "읽는 그대로 '5개를, 5개 건너뛰고'예요. 숫자의 뜻이 분명해서 가장 덜 헷갈려요." },
    {
      title: "LIMIT 건너뛸 수, 가져올 수",
      sql: `SELECT BOOK_ID, TITLE, PUBLISHED_AT
FROM BOOKS
ORDER BY PUBLISHED_AT DESC, BOOK_ID
LIMIT 5, 5;`,
      why: "MySQL 의 짧은 표기예요. 앞의 숫자가 건너뛸 수라서 순서를 바꿔 쓰기 쉬워요. 남의 코드를 읽을 때 알아보면 충분해요.",
    },
  ],
  "2-6": [
    { title: "LIKE 두 개 + NOT LIKE", why: "레벨 2에서 배운 것만으로 풀려요. OR 를 괄호로 묶지 않으면 NOT LIKE 조건이 '_서%' 쪽에만 붙어요." },
    {
      title: "REGEXP 하나로",
      sql: `SELECT MEMBER_ID, NAME
FROM MEMBERS
WHERE NAME REGEXP '^.[지서]' AND NAME NOT LIKE '%우'
ORDER BY NAME, MEMBER_ID;`,
      why: "^ 는 맨 앞, . 은 아무 글자 하나예요. 후보 글자가 늘어도 대괄호 안에 더 적기만 하면 돼요.",
    },
  ],

  // ── Level 3 ──────────────────────────────────────────────
  "3-1": [{ title: "GROUP BY + COUNT(*)", why: "'~별 개수'의 정석이에요. 다른 방법으로 돌아갈 이유가 없어요." }],
  "3-2": [
    { title: "ROUND(AVG(…))", why: "평균을 내고 한 번에 반올림해요. 정렬에 별칭 AVG_PRICE 를 그대로 쓸 수 있어 깔끔해요." },
    {
      title: "합계 ÷ 개수로 직접 계산",
      sql: `SELECT CATEGORY, ROUND(SUM(PRICE) / COUNT(PRICE)) AS AVG_PRICE
FROM BOOKS
GROUP BY CATEGORY
ORDER BY AVG_PRICE DESC, CATEGORY;`,
      why: "AVG 가 하는 일을 풀어 쓴 거예요. AVG 는 NULL 을 빼고 나누니, NULL 도 0으로 쳐서 나눠야 하는 문제라면 SUM(…) / COUNT(*) 로 쓰면 돼요.",
    },
  ],
  "3-3": [
    { title: "HAVING 으로 그룹 거르기", why: "묶은 결과에 거는 조건이니 HAVING 이 정석이고 가장 짧아요." },
    {
      title: "서브쿼리로 감싸고 WHERE",
      sql: `SELECT MEMBER_ID, LOAN_COUNT
FROM (
  SELECT MEMBER_ID, COUNT(*) AS LOAN_COUNT
  FROM LOANS
  GROUP BY MEMBER_ID
) T
WHERE LOAN_COUNT >= 6
ORDER BY LOAN_COUNT DESC, MEMBER_ID;`,
      why: "HAVING 이 하는 일을 두 단계로 나눈 모양이에요. 집계 결과로 순위나 다른 계산을 더 할 때 이렇게 감싸요.",
    },
  ],
  "3-4": [
    { title: "HAVING COUNT(*)", why: "개수 조건은 HAVING, 평균은 SELECT. 한 번의 GROUP BY 로 끝나요." },
    {
      title: "HAVING 에 별칭 쓰기",
      sql: `SELECT CATEGORY, COUNT(*) AS BOOK_COUNT, ROUND(AVG(PRICE)) AS AVG_PRICE
FROM BOOKS
GROUP BY CATEGORY
HAVING BOOK_COUNT >= 6
ORDER BY AVG_PRICE DESC, CATEGORY;`,
      why: "MySQL 은 HAVING 에서 SELECT 별칭을 쓸 수 있어 같은 식을 두 번 안 적어도 돼요. 안 되는 데이터베이스도 있으니 첫 번째 답이 더 안전해요.",
    },
  ],
  "3-5": [
    { title: "COUNT(DISTINCT 열)", why: "한 번 묶어서 두 숫자를 같이 얻어요. '서로 다른 ~의 수'를 물으면 바로 이걸 떠올리면 돼요." },
    {
      title: "중복을 먼저 없애고 다시 세기",
      sql: `SELECT CATEGORY, SUM(N) AS BOOK_COUNT, COUNT(*) AS AUTHOR_COUNT
FROM (
  SELECT CATEGORY, AUTHOR_ID, COUNT(*) AS N
  FROM BOOKS
  GROUP BY CATEGORY, AUTHOR_ID
) T
GROUP BY CATEGORY
ORDER BY AUTHOR_COUNT DESC, CATEGORY;`,
      why: "분야·작가로 먼저 묶으면 작가마다 한 줄이 돼요. 길지만 COUNT(DISTINCT) 가 하는 일을 눈으로 확인할 수 있어요.",
    },
  ],
  "3-6": [
    { title: "집계 함수 네 개를 나란히", why: "표를 한 번만 읽고 네 값을 모두 얻어요. WHERE 로 반납된 행만 남기면 TOTAL 이 틀어지니 COUNT(열) 로 세는 게 핵심이에요." },
    {
      title: "전체에서 미반납 빼기",
      sql: `SELECT COUNT(*) AS TOTAL,
       COUNT(*) - SUM(CASE WHEN RETURN_DATE IS NULL THEN 1 ELSE 0 END) AS RETURNED,
       COUNT(DISTINCT MEMBER_ID) AS MEMBER_COUNT,
       MAX(LOAN_DATE) AS LAST_LOAN
FROM LOANS;`,
      why: "조건에 맞는 행만 세는 CASE 방식이에요(레벨 8). NULL 여부가 아닌 다른 조건으로 셀 때 필요해요.",
    },
  ],

  // ── Level 4 ──────────────────────────────────────────────
  "4-1": [
    { title: "MONTH() 로 묶기", why: "데이터가 2024년 한 해뿐이라 달 숫자만 꺼내 묶으면 돼요." },
    {
      title: "GROUP BY 에 별칭 쓰기",
      sql: `SELECT MONTH(LOAN_DATE) AS MON, COUNT(*) AS LOAN_COUNT
FROM LOANS
GROUP BY MON
ORDER BY MON;`,
      why: "MySQL 에서는 같은 식을 되풀이하지 않아도 돼요. 채점은 값으로 하지만 실제 시험에서는 열 이름을 문제와 똑같이 맞춰야 해요.",
    },
  ],
  "4-2": [
    { title: "CASE 세 갈래", why: "위에서부터 읽으면 그대로 문제의 문장이에요. 갈래가 셋 이상이면 CASE 가 가장 읽기 쉬워요." },
    {
      title: "IF 를 겹쳐 쓰기",
      sql: `SELECT LOAN_ID, MEMBER_ID,
       IF(RETURN_DATE IS NULL, '대출 중',
          IF(DATEDIFF(RETURN_DATE, LOAN_DATE) > 14, '연체', '정상')) AS STATUS
FROM LOANS
WHERE LOAN_DATE >= '2024-03-01' AND LOAN_DATE < '2024-04-01'
ORDER BY LOAN_ID;`,
      why: "두 갈래까지는 IF 가 짧지만, 겹치기 시작하면 괄호를 세기 어려워요. 날짜를 '3월 1일 이상, 4월 1일 미만'으로 쓴 것은 시간까지 있는 열에서도 안전한 방법이에요.",
    },
  ],
  "4-3": [
    {
      title: "날짜 범위로 거르기",
      sql: `SELECT MEMBER_ID, NAME,
       DATE_FORMAT(JOINED_AT, '%Y년 %m월') AS JOINED,
       IFNULL(PHONE, 'NONE') AS PHONE
FROM MEMBERS
WHERE JOINED_AT >= '2022-01-01'
ORDER BY MEMBER_ID;`,
      why: "WHERE 에서 열을 함수로 감싸지 않아서, 실무처럼 행이 많고 인덱스가 있을 때 훨씬 빨라요. 뜻도 문제의 '2022-01-01 포함'과 그대로 맞아요.",
    },
    { title: "YEAR() 로 거르기", why: "짧고 읽기 쉬워요. 코딩테스트 데이터 크기에서는 속도 차이가 없으니 이 답도 충분해요." },
    {
      title: "COALESCE 로 NULL 바꾸기",
      sql: `SELECT MEMBER_ID, NAME,
       DATE_FORMAT(JOINED_AT, '%Y년 %m월') AS JOINED,
       COALESCE(PHONE, 'NONE') AS PHONE
FROM MEMBERS
WHERE JOINED_AT >= '2022-01-01'
ORDER BY MEMBER_ID;`,
      why: "IFNULL 자리에 표준 함수 COALESCE 를 썼어요. 후보가 셋 이상일 때(집 전화 → 휴대폰 → '없음')는 COALESCE 만 돼요.",
    },
  ],
  "4-4": [
    { title: "날짜 함수로 거르고 묶기", why: "문제의 문장을 그대로 옮긴 답이에요. 미반납은 DATEDIFF 가 NULL 이라 저절로 빠져요." },
    {
      title: "DATE_ADD 로 기한과 비교",
      sql: `SELECT MONTH(LOAN_DATE) AS MONTH, COUNT(*) AS LATE_COUNT
FROM LOANS
WHERE LOAN_DATE < '2024-07-01'
  AND RETURN_DATE > DATE_ADD(LOAN_DATE, INTERVAL 14 DAY)
GROUP BY MONTH(LOAN_DATE)
ORDER BY MONTH;`,
      why: "'빌린 날 + 14일보다 늦게 돌려줌'이라고 읽혀요. '기한 날짜'를 직접 출력해야 하는 문제라면 이 방식이 더 어울려요.",
    },
  ],
  "4-5": [
    { title: "나머지 빼기", why: "'n 단위로 내림'을 뺄셈 한 번으로 끝내요. 나이대·가격대 문제에 숫자만 바꿔 그대로 써요." },
    {
      title: "FLOOR 로 내림",
      sql: `SELECT FLOOR(YEAR(PUBLISHED_AT) / 10) * 10 AS DECADE,
       COUNT(*) AS BOOK_COUNT,
       ROUND(AVG(PRICE)) AS AVG_PRICE
FROM BOOKS
GROUP BY DECADE
ORDER BY DECADE;`,
      why: "10으로 나눠 소수를 버린 뒤 다시 10을 곱해요. 많은 풀이가 이렇게 쓰니 읽을 줄 알아야 해요.",
    },
  ],

  // ── Level 5 ──────────────────────────────────────────────
  "5-1": [
    {
      title: "날짜 범위로 거르기",
      sql: `SELECT L.LOAN_ID, B.TITLE, L.LOAN_DATE
FROM LOANS L
JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
WHERE L.LOAN_DATE >= '2024-12-01' AND L.LOAN_DATE < '2025-01-01'
ORDER BY L.LOAN_ID;`,
      why: "DATE 열을 날짜로 비교하는 가장 정확한 방법이에요. 시간이 붙은 열(DATETIME)에서도 12월 31일 밤까지 빠짐없이 들어와요.",
    },
    { title: "LIKE '2024-12%'", why: "짧지만 날짜를 글자로 바꿔 비교해요. MySQL 에서는 되고, 데이터베이스나 날짜 표시 설정이 다르면 안 될 수 있어요." },
    {
      title: "YEAR · MONTH + USING",
      sql: `SELECT L.LOAN_ID, B.TITLE, L.LOAN_DATE
FROM LOANS L
JOIN BOOKS B USING (BOOK_ID)
WHERE YEAR(L.LOAN_DATE) = 2024 AND MONTH(L.LOAN_DATE) = 12
ORDER BY L.LOAN_ID;`,
      why: "읽기 쉬워요. 양쪽 열 이름이 같을 때는 ON 대신 USING (BOOK_ID) 로 줄일 수 있어요.",
    },
  ],
  "5-2": [
    { title: "JOIN 후 GROUP BY", why: "대출에 도시를 붙이고 도시로 묶기. 대출이 없는 도시는 JOIN 에서 저절로 빠져 문제 조건과 맞아요." },
    {
      title: "회원별로 먼저 세고 더하기",
      sql: `SELECT M.CITY, SUM(C.CNT) AS LOAN_COUNT
FROM MEMBERS M
JOIN (
  SELECT MEMBER_ID, COUNT(*) AS CNT
  FROM LOANS
  GROUP BY MEMBER_ID
) C ON C.MEMBER_ID = M.MEMBER_ID
GROUP BY M.CITY
ORDER BY LOAN_COUNT DESC, M.CITY;`,
      why: "여기서는 돌아가는 길이에요. 표를 여러 개 붙일 때 행이 불어나 합계가 부풀면, 이렇게 먼저 집계하고 붙이는 방법으로 막아요.",
    },
  ],
  "5-3": [
    { title: "LEFT JOIN + COUNT(오른쪽 열)", why: "'0도 출력'의 정석이에요. COUNT(*) 가 아니라 COUNT(B.BOOK_ID) 라서 짝 없는 작가가 0이 돼요." },
    {
      title: "SELECT 안의 서브쿼리",
      sql: `SELECT A.AUTHOR_ID, A.AUTHOR_NAME,
       (SELECT COUNT(*) FROM BOOKS B WHERE B.AUTHOR_ID = A.AUTHOR_ID) AS BOOK_COUNT
FROM AUTHORS A
ORDER BY BOOK_COUNT DESC, A.AUTHOR_ID;`,
      why: "GROUP BY 없이 읽히고 0도 저절로 나와요. 대신 작가마다 한 번씩 다시 세니, 큰 데이터에서는 첫 번째 답이 나아요.",
    },
  ],
  "5-4": [
    {
      title: "NOT EXISTS",
      sql: `SELECT B.BOOK_ID, B.TITLE, B.CATEGORY
FROM BOOKS B
WHERE NOT EXISTS (
  SELECT 1 FROM LOANS L WHERE L.BOOK_ID = B.BOOK_ID
)
ORDER BY B.BOOK_ID;`,
      why: "'대출 기록이 존재하지 않는 책'이라는 뜻이 그대로 보여요. 행이 불어나지 않고 NULL 에도 안전해서 '한 번도 ~하지 않은' 문제에 가장 믿을 만해요.",
    },
    { title: "LEFT JOIN + IS NULL", why: "결과는 같고 코딩테스트에서 많이 쓰는 모양이에요. IS NULL 검사는 오른쪽 표의 기본 키(LOAN_ID)로 해야 안전해요." },
    {
      title: "NOT IN",
      sql: `SELECT BOOK_ID, TITLE, CATEGORY
FROM BOOKS
WHERE BOOK_ID NOT IN (SELECT BOOK_ID FROM LOANS)
ORDER BY BOOK_ID;`,
      why: "가장 짧지만 함정이 있어요. 서브쿼리 결과에 NULL 이 하나라도 있으면 전체가 0행이 돼요. NULL 이 없는 열일 때만 쓰세요.",
    },
  ],
  "5-5": [
    { title: "JOIN 두 번 + COUNT(DISTINCT)", why: "대출 수와 회원 수를 한 번의 GROUP BY 로 같이 구해요." },
    {
      title: "USING 으로 줄여 쓰기",
      sql: `SELECT COUNTRY, COUNT(*) AS LOAN_COUNT, COUNT(DISTINCT MEMBER_ID) AS MEMBER_COUNT
FROM LOANS
JOIN BOOKS USING (BOOK_ID)
JOIN AUTHORS USING (AUTHOR_ID)
GROUP BY COUNTRY
ORDER BY LOAN_COUNT DESC, COUNTRY;`,
      why: "연결하는 열의 이름이 같아서 별칭 없이도 돼요. 짧지만 이름이 다른 열을 이을 때는 ON 이 필요해요.",
    },
  ],
  "5-6": [
    { title: "셀프 조인 + 번호 크기 비교", why: "< 하나로 자기 자신과 뒤집힌 짝을 모두 없애요. '두 명씩 짝' 문제는 이 모양을 외워 두면 돼요." },
    {
      title: "BETWEEN 으로 나이 차 쓰기",
      sql: `SELECT A.MEMBER_ID AS MEMBER_A, B.MEMBER_ID AS MEMBER_B, A.CITY
FROM MEMBERS A
JOIN MEMBERS B
  ON A.CITY = B.CITY
 AND A.MEMBER_ID < B.MEMBER_ID
 AND B.BIRTH_YEAR BETWEEN A.BIRTH_YEAR - 1 AND A.BIRTH_YEAR + 1
ORDER BY A.MEMBER_ID, B.MEMBER_ID;`,
      why: "ABS 없이 '앞뒤 1년'을 범위로 적었어요. INNER JOIN 이라 조건을 ON 에 두든 WHERE 에 두든 결과가 같아요.",
    },
  ],
  "5-7": [
    { title: "기간 조건을 ON 에", why: "LEFT JOIN 문제에서 가장 많이 틀리는 곳이에요. '0도 나와야 한다'는 문장을 보면 오른쪽 표 조건부터 ON 으로 옮기세요." },
    {
      title: "조건부로 세기",
      sql: `SELECT M.MEMBER_ID, M.NAME,
       COUNT(CASE WHEN L.LOAN_DATE >= '2024-07-01' THEN 1 END) AS LOAN_COUNT
FROM MEMBERS M
LEFT JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
WHERE M.CITY = '서울'
GROUP BY M.MEMBER_ID, M.NAME
ORDER BY M.MEMBER_ID;`,
      why: "모든 대출을 붙인 뒤 하반기 것만 세요. 상반기 수도 함께 물으면 이 방식이 편해요(레벨 8).",
    },
  ],

  // ── Level 6 ──────────────────────────────────────────────
  "6-1": [
    { title: "WHERE 안의 서브쿼리", why: "평균 하나를 먼저 구해 비교해요. 비교할 값이 하나면 이 답이 가장 짧아요." },
    {
      title: "AVG() OVER () 로 평균 열 붙이기",
      sql: `SELECT BOOK_ID, TITLE, PRICE
FROM (
  SELECT BOOK_ID, TITLE, PRICE, AVG(PRICE) OVER () AS AVG_PRICE
  FROM BOOKS
) T
WHERE PRICE > AVG_PRICE
ORDER BY PRICE DESC, BOOK_ID;`,
      why: "평균과의 차이까지 출력해야 할 때 좋아요. 이 문제만 보면 한 겹이 더 필요해 길어요.",
    },
  ],
  "6-2": [
    { title: "(분야, 가격) IN 서브쿼리", why: "분야별 최고가를 구한 뒤 짝이 맞는 책을 찾아요. 동점인 책도 모두 나와요." },
    {
      title: "RANK = 1",
      sql: `SELECT CATEGORY, BOOK_ID, TITLE, PRICE
FROM (
  SELECT B.*, RANK() OVER (PARTITION BY CATEGORY ORDER BY PRICE DESC) AS RNK
  FROM BOOKS B
) T
WHERE RNK = 1
ORDER BY CATEGORY, BOOK_ID;`,
      why: "윈도 함수를 배웠다면(레벨 7) 이쪽이 더 넓게 쓰여요. RNK <= 3 으로만 바꾸면 '분야별 상위 3위'가 돼요.",
    },
    {
      title: "상관 서브쿼리",
      sql: `SELECT B.CATEGORY, B.BOOK_ID, B.TITLE, B.PRICE
FROM BOOKS B
WHERE B.PRICE = (SELECT MAX(X.PRICE) FROM BOOKS X WHERE X.CATEGORY = B.CATEGORY)
ORDER BY B.CATEGORY, B.BOOK_ID;`,
      why: "'내 분야의 최고가와 같은 책'이라고 읽혀요. 바깥 행마다 다시 계산하니 데이터가 크면 앞의 두 답이 나아요.",
    },
  ],
  "6-3": [
    { title: "WITH 로 이름 붙이기", why: "회원별 대출 수를 두 번(목록, 평균) 쓰는데, WITH 로 한 번만 적어서 읽기도 고치기도 쉬워요." },
    {
      title: "AVG() OVER () 로 한 번에",
      sql: `SELECT MEMBER_ID, NAME, LOAN_COUNT
FROM (
  SELECT M.MEMBER_ID, M.NAME, COUNT(*) AS LOAN_COUNT,
         AVG(COUNT(*)) OVER () AS AVG_COUNT
  FROM LOANS L
  JOIN MEMBERS M ON M.MEMBER_ID = L.MEMBER_ID
  GROUP BY M.MEMBER_ID, M.NAME
) T
WHERE LOAN_COUNT >= AVG_COUNT
ORDER BY LOAN_COUNT DESC, MEMBER_ID;`,
      why: "짧지만 '집계의 평균'을 윈도 함수로 내는 AVG(COUNT(*)) OVER () 가 낯설어요. GROUP BY 가 끝난 뒤 윈도 함수가 계산된다는 것을 알면 쓸 수 있어요.",
    },
    {
      title: "HAVING + 중첩 서브쿼리",
      sql: `SELECT M.MEMBER_ID, M.NAME, COUNT(*) AS LOAN_COUNT
FROM LOANS L
JOIN MEMBERS M ON M.MEMBER_ID = L.MEMBER_ID
GROUP BY M.MEMBER_ID, M.NAME
HAVING COUNT(*) >= (
  SELECT AVG(CNT) FROM (SELECT COUNT(*) AS CNT FROM LOANS GROUP BY MEMBER_ID) T
)
ORDER BY LOAN_COUNT DESC, M.MEMBER_ID;`,
      why: "WITH 를 못 쓰는 옛 버전(MySQL 5.7)에서 쓰는 방법이에요. 같은 집계를 두 번 적어야 해요.",
    },
  ],
  "6-4": [
    { title: "상관 서브쿼리 + NOT EXISTS", why: "조건 두 개가 문제의 문장 그대로예요. 한 줄씩 따로 확인하기도 쉬워요." },
    {
      title: "WITH 로 분야 평균을 먼저 구하기",
      sql: `WITH A AS (
  SELECT CATEGORY, AVG(PRICE) AS AVG_PRICE
  FROM BOOKS
  GROUP BY CATEGORY
)
SELECT B.CATEGORY, B.BOOK_ID, B.TITLE, B.PRICE
FROM BOOKS B
JOIN A ON A.CATEGORY = B.CATEGORY
LEFT JOIN LOANS L ON L.BOOK_ID = B.BOOK_ID
WHERE B.PRICE > A.AVG_PRICE
  AND L.LOAN_ID IS NULL
ORDER BY B.CATEGORY, B.PRICE DESC, B.BOOK_ID;`,
      why: "평균을 분야마다 한 번만 계산해 큰 데이터에서 빨라요. 평균 가격도 함께 출력하라고 하면 이 답이 편해요.",
    },
  ],
  "6-5": [
    {
      title: "묶은 뒤 종류 수 세기",
      sql: `SELECT M.MEMBER_ID, M.NAME
FROM MEMBERS M
JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
WHERE B.CATEGORY IN ('소설', '만화')
GROUP BY M.MEMBER_ID, M.NAME
HAVING COUNT(DISTINCT B.CATEGORY) = 2
ORDER BY M.MEMBER_ID;`,
      why: "'n가지를 모두'의 정석이에요. 분야가 셋이 되어도 목록과 숫자만 바꾸면 돼요. DISTINCT 를 빼면 소설만 두 번 빌린 회원이 섞여요.",
    },
    { title: "IN 서브쿼리 두 개", why: "문제 문장을 그대로 옮긴 답이라 떠올리기 쉬워요. 분야 수만큼 서브쿼리가 늘어나는 게 단점이에요." },
  ],

  // ── Level 7 ──────────────────────────────────────────────
  "7-1": [
    { title: "RANK() OVER", why: "'같으면 같은 순위, 다음은 건너뛰기(1, 1, 3)'가 바로 RANK 의 정의예요." },
    {
      title: "나보다 비싼 책 세기",
      sql: `SELECT B.CATEGORY, B.BOOK_ID, B.PRICE,
       (SELECT COUNT(*) + 1 FROM BOOKS X
        WHERE X.CATEGORY = B.CATEGORY AND X.PRICE > B.PRICE) AS RNK
FROM BOOKS B
ORDER BY B.CATEGORY, RNK, B.BOOK_ID;`,
      why: "윈도 함수가 없던 시절의 방법이에요. '순위 = 나보다 앞선 사람 수 + 1'이라는 원리를 이해하는 데 좋아요. 느려서 실전에서는 RANK 를 쓰세요.",
    },
  ],
  "7-2": [
    { title: "WITH + SUM() OVER", why: "월별 집계와 누적을 두 단계로 나눠 읽기 쉬워요." },
    {
      title: "SUM(COUNT(*)) OVER 로 한 번에",
      sql: `SELECT MONTH(LOAN_DATE) AS MONTH,
       COUNT(*) AS LOAN_COUNT,
       SUM(COUNT(*)) OVER (ORDER BY MONTH(LOAN_DATE)) AS TOTAL
FROM LOANS
GROUP BY MONTH(LOAN_DATE)
ORDER BY MONTH;`,
      why: "윈도 함수는 GROUP BY 다음에 계산되니 집계 결과(COUNT)를 바로 누적할 수 있어요. 익숙해지면 가장 짧아요.",
    },
  ],
  "7-3": [
    { title: "ROW_NUMBER = 1", why: "'그룹마다 첫 한 건'의 정석이에요. 같은 날 여러 권이어도 LOAN_ID 까지 정렬해서 딱 한 줄만 남아요." },
    {
      title: "앞선 대출이 없는 것 찾기 (NOT EXISTS)",
      sql: `SELECT L.MEMBER_ID, L.BOOK_ID, L.LOAN_DATE
FROM LOANS L
WHERE NOT EXISTS (
  SELECT 1 FROM LOANS X
  WHERE X.MEMBER_ID = L.MEMBER_ID
    AND (X.LOAN_DATE < L.LOAN_DATE
         OR (X.LOAN_DATE = L.LOAN_DATE AND X.LOAN_ID < L.LOAN_ID))
)
ORDER BY L.MEMBER_ID;`,
      why: "'나보다 먼저 빌린 기록이 없으면 첫 대출'이에요. 윈도 함수 없이도 되지만 동점 조건을 직접 써야 해서 실수하기 쉬워요.",
    },
  ],
  "7-4": [
    { title: "집계 → DENSE_RANK → 필터", why: "세 단계를 WITH 로 나눠서 중간 결과를 하나씩 확인할 수 있어요. 시험에서 가장 안전해요." },
    {
      title: "GROUP BY 와 DENSE_RANK 를 한 단계로",
      sql: `SELECT CATEGORY, RNK, BOOK_ID, TITLE, LOAN_COUNT
FROM (
  SELECT B.CATEGORY, B.BOOK_ID, B.TITLE, COUNT(*) AS LOAN_COUNT,
         DENSE_RANK() OVER (PARTITION BY B.CATEGORY ORDER BY COUNT(*) DESC) AS RNK
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
  GROUP BY B.CATEGORY, B.BOOK_ID, B.TITLE
) T
WHERE RNK <= 2
ORDER BY CATEGORY, RNK, BOOK_ID;`,
      why: "OVER 안에 COUNT(*) 를 바로 넣어 한 단계를 줄였어요. 짧지만 처음에는 첫 번째 답으로 연습하는 편이 좋아요.",
    },
  ],
  "7-5": [
    { title: "LAG 으로 앞 행 가져오기", why: "'전월 대비', '직전 기록과의 차이'를 물으면 LAG 이 정석이에요. 회원별이면 PARTITION BY 만 더하면 돼요." },
    {
      title: "셀프 조인으로 앞 달 붙이기",
      sql: `WITH M AS (
  SELECT MONTH(LOAN_DATE) AS MONTH, COUNT(*) AS LOAN_COUNT
  FROM LOANS
  GROUP BY MONTH(LOAN_DATE)
)
SELECT A.MONTH, A.LOAN_COUNT, A.LOAN_COUNT - B.LOAN_COUNT AS DIFF
FROM M A
LEFT JOIN M B ON B.MONTH = A.MONTH - 1
ORDER BY A.MONTH;`,
      why: "윈도 함수가 없는 옛 버전에서 쓰던 방법이에요. 빠진 달이 있으면 NULL 이 되니 '정확히 한 달 전'과 비교할 때는 오히려 더 정확해요.",
    },
  ],

  // ── Level 8 ──────────────────────────────────────────────
  "8-1": [
    { title: "CASE 별칭으로 GROUP BY", why: "CASE 식을 한 번만 적고 별칭으로 묶어요. 정렬은 이름이 아니라 MIN(PRICE) 로 해서 가격대 순서가 지켜져요." },
    {
      title: "정렬용 번호를 따로 만들기",
      sql: `SELECT PRICE_BAND, COUNT(*) AS BOOK_COUNT
FROM (
  SELECT CASE WHEN PRICE < 20000 THEN '2만 원 미만'
              WHEN PRICE < 30000 THEN '2만~3만 원'
              ELSE '3만 원 이상' END AS PRICE_BAND,
         CASE WHEN PRICE < 20000 THEN 1
              WHEN PRICE < 30000 THEN 2
              ELSE 3 END AS ORD
  FROM BOOKS
) T
GROUP BY PRICE_BAND, ORD
ORDER BY ORD;`,
      why: "'VIP, 일반, 휴면'처럼 숫자로 정렬할 기준이 없는 이름에도 통하는 방법이에요. 이 문제에는 조금 길어요.",
    },
  ],
  "8-2": [
    {
      title: "SUM(조건식)",
      sql: `SELECT CITY,
       SUM(GENDER = 'M') AS MALE,
       SUM(GENDER = 'F') AS FEMALE,
       COUNT(*) AS TOTAL
FROM MEMBERS
GROUP BY CITY
ORDER BY TOTAL DESC, CITY;`,
      why: "MySQL 에서 조건식은 참이면 1, 거짓이면 0이라 그대로 더하면 개수가 돼요. 피벗을 가장 짧게 쓰는 방법이에요.",
    },
    { title: "SUM(CASE WHEN …)", why: "어느 데이터베이스에서나 통하는 표준 방법이에요. 1 대신 PRICE 를 넣으면 조건별 합계도 돼요." },
    {
      title: "COUNT(CASE WHEN …)",
      sql: `SELECT CITY,
       COUNT(CASE WHEN GENDER = 'M' THEN 1 END) AS MALE,
       COUNT(CASE WHEN GENDER = 'F' THEN 1 END) AS FEMALE,
       COUNT(*) AS TOTAL
FROM MEMBERS
GROUP BY CITY
ORDER BY TOTAL DESC, CITY;`,
      why: "ELSE 가 없으면 NULL 이고 COUNT 는 NULL 을 안 세요. ELSE 0 을 붙이면 0도 세어 버리니 주의하세요.",
    },
  ],
  "8-3": [
    { title: "SUM(CASE …) 세 개", why: "세 상태가 나란히 보여 검산하기 쉬워요. ELSE 0 덕분에 해당 대출이 없는 달도 0이에요." },
    {
      title: "COUNT(IF(조건, 1, NULL))",
      sql: `SELECT MONTH(LOAN_DATE) AS MONTH,
       COUNT(IF(DATEDIFF(RETURN_DATE, LOAN_DATE) <= 14, 1, NULL)) AS ON_TIME,
       COUNT(IF(DATEDIFF(RETURN_DATE, LOAN_DATE) > 14, 1, NULL)) AS LATE,
       COUNT(IF(RETURN_DATE IS NULL, 1, NULL)) AS NOT_RETURNED
FROM LOANS
GROUP BY MONTH(LOAN_DATE)
ORDER BY MONTH;`,
      why: "조금 더 짧아요. SUM(조건식)은 여기서 위험해요. 미반납이면 조건식이 NULL 이라, 모두 미반납인 달은 0이 아니라 NULL 이 나올 수 있어요.",
    },
  ],
  "8-4": [
    { title: "LEFT JOIN + CASE", why: "대출 0회 회원까지 한 번에 처리해요. COUNT(L.LOAN_ID) 가 핵심이에요." },
    {
      title: "먼저 세고 IFNULL 로 0 채우기",
      sql: `SELECT M.MEMBER_ID, M.NAME, IFNULL(C.CNT, 0) AS LOAN_COUNT,
       CASE WHEN C.CNT >= 6 THEN 'VIP'
            WHEN C.CNT >= 1 THEN '일반'
            ELSE '휴면' END AS GRADE
FROM MEMBERS M
LEFT JOIN (
  SELECT MEMBER_ID, COUNT(*) AS CNT
  FROM LOANS
  GROUP BY MEMBER_ID
) C ON C.MEMBER_ID = M.MEMBER_ID
ORDER BY M.MEMBER_ID;`,
      why: "대출 말고 다른 집계(예약 수, 후기 수)도 함께 붙여야 할 때 행이 불어나지 않아 안전해요. 여기서는 첫 번째 답이 짧아요.",
    },
  ],
  "8-5": [
    { title: "SUM(CASE) ÷ COUNT(*)", why: "분자와 분모가 식에 그대로 보여서 검산하기 쉬워요. 비율 문제는 이 모양 하나로 거의 다 풀려요." },
    {
      title: "0과 1의 평균",
      sql: `SELECT B.CATEGORY,
       ROUND(AVG(CASE WHEN DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) > 14 THEN 100 ELSE 0 END), 1) AS LATE_RATE
FROM LOANS L
JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
GROUP BY B.CATEGORY
ORDER BY LATE_RATE DESC, B.CATEGORY;`,
      why: "맞으면 100, 아니면 0인 값의 평균이 곧 백분율이에요. 짧지만 ELSE 0 을 빼면 미반납이 분모에서 빠져 틀려요.",
    },
  ],

  // ── Level 9 ──────────────────────────────────────────────
  "9-1": [
    {
      title: "INSERT 함수로 그 자리만 바꾸기",
      sql: `SELECT MEMBER_ID, NAME,
       INSERT(PHONE, 5, 4, '****') AS MASKED_PHONE
FROM MEMBERS
WHERE CITY = '서울' AND PHONE IS NOT NULL
ORDER BY MEMBER_ID;`,
      why: "'5번째부터 4글자를 ****로'를 함수 하나로 끝내요. 가리기 문제에 딱 맞는 MySQL 함수예요.",
    },
    { title: "SUBSTR 로 자르고 CONCAT 으로 잇기", why: "어디서나 통하는 기본기예요. 전화번호에 하이픈을 넣는 문제처럼 모양을 새로 짤 때는 이 방법이 필요해요." },
    {
      title: "LEFT · RIGHT 로 양 끝만 남기기",
      sql: `SELECT MEMBER_ID, NAME,
       CONCAT(LEFT(PHONE, 4), '****', RIGHT(PHONE, 5)) AS MASKED_PHONE
FROM MEMBERS
WHERE CITY = '서울' AND PHONE IS NOT NULL
ORDER BY MEMBER_ID;`,
      why: "몇 번째 글자인지 세지 않고 앞 4글자, 뒤 5글자('-5678')만 남겨요.",
    },
    {
      title: "REGEXP_REPLACE",
      sql: `SELECT MEMBER_ID, NAME,
       REGEXP_REPLACE(PHONE, '-[0-9]{4}-', '-****-') AS MASKED_PHONE
FROM MEMBERS
WHERE CITY = '서울' AND PHONE IS NOT NULL
ORDER BY MEMBER_ID;`,
      why: "'하이픈 사이의 숫자 네 자리'라는 모양으로 찾아 바꿔요. 번호 길이가 들쭉날쭉할 때 강하지만 이 문제에는 과해요.",
    },
  ],
  "9-2": [
    { title: "연체만 남기고 SUM", why: "WHERE 로 연체 대출만 남긴 뒤 더해서 음수가 섞일 일이 없어요." },
    {
      title: "GREATEST 로 0 아래 막기",
      sql: `SELECT L.MEMBER_ID, M.NAME,
       SUM(GREATEST(DATEDIFF(L.RETURN_DATE, L.LOAN_DATE) - 14, 0)) AS LATE_DAYS
FROM LOANS L
JOIN MEMBERS M ON L.MEMBER_ID = M.MEMBER_ID
GROUP BY L.MEMBER_ID, M.NAME
HAVING LATE_DAYS > 0
ORDER BY LATE_DAYS DESC, L.MEMBER_ID
LIMIT 5;`,
      why: "연체가 없는 회원도 0일로 보여 줘야 하는 문제라면 이 방식이 좋아요(그때는 HAVING 을 빼요).",
    },
  ],
  "9-3": [
    { title: "열 두 개로 GROUP BY", why: "'회원과 책의 짝'을 그대로 그룹으로 만들어요. 재구매 · 재대출 문제의 정석이에요." },
    {
      title: "WITH + COUNT() OVER",
      sql: `WITH T AS (
  SELECT DISTINCT MEMBER_ID, BOOK_ID,
         COUNT(*) OVER (PARTITION BY MEMBER_ID, BOOK_ID) AS LOAN_COUNT
  FROM LOANS
)
SELECT MEMBER_ID, BOOK_ID, LOAN_COUNT
FROM T
WHERE LOAN_COUNT >= 2
ORDER BY MEMBER_ID, BOOK_ID DESC;`,
      why: "대출 기록 한 줄 한 줄(LOAN_ID 등)을 남긴 채 개수를 붙일 때 쓰는 방법이에요. 이 문제만 보면 GROUP BY 가 나아요.",
    },
  ],
  "9-4": [
    {
      title: "SUM(조건식) + HAVING",
      sql: `SELECT M.MEMBER_ID, M.NAME,
       SUM(L.LOAN_DATE < '2024-07-01') AS FIRST_HALF,
       SUM(L.LOAN_DATE >= '2024-07-01') AS SECOND_HALF
FROM MEMBERS M
JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
GROUP BY M.MEMBER_ID, M.NAME
HAVING SECOND_HALF * 2 <= FIRST_HALF
ORDER BY SUM(L.LOAN_DATE < '2024-07-01') - SUM(L.LOAN_DATE >= '2024-07-01') DESC, M.MEMBER_ID;`,
      why: "MySQL 은 HAVING 에서 별칭을 쓸 수 있어 WITH 없이 한 번에 끝나요. 단, ORDER BY 에서 집계 별칭끼리 빼는 식(FIRST_HALF - SECOND_HALF)은 오류라서 집계를 다시 적어야 해요.",
    },
    { title: "WITH + SUM(CASE …)", why: "길지만 단계가 분명하고, 별칭 규칙이 다른 데이터베이스에서도 통해요." },
  ],
  "9-5": [
    { title: "UNION ALL", why: "두 표나 두 열을 한 목록으로 모으는 정석이에요. 한쪽에 없는 열은 NULL AS 열이름 으로 자리를 맞추면 돼요." },
    {
      title: "먼저 붙이고 나중에 거르기",
      sql: `SELECT EVENT_DATE, KIND, LOAN_ID
FROM (
  SELECT LOAN_DATE AS EVENT_DATE, '대출' AS KIND, LOAN_ID FROM LOANS
  UNION ALL
  SELECT RETURN_DATE, '반납', LOAN_ID FROM LOANS
) T
WHERE EVENT_DATE BETWEEN '2024-12-01' AND '2024-12-31'
ORDER BY EVENT_DATE, LOAN_ID;`,
      why: "같은 조건을 한 번만 적어서 고치기 쉬워요. 조건이 길 때 좋고, 대신 모든 행을 붙인 뒤 거르니 조금 느려요.",
    },
  ],
  "9-6": [
    {
      title: "LEFT(글자, n)",
      sql: `SELECT LEFT(NAME, 1) AS SURNAME, COUNT(*) AS MEMBER_COUNT
FROM MEMBERS
GROUP BY SURNAME
HAVING MEMBER_COUNT >= 3
ORDER BY MEMBER_COUNT DESC, SURNAME;`,
      why: "앞에서 n글자는 LEFT 가 가장 짧아요. MySQL 은 GROUP BY 와 HAVING 에 별칭을 써도 돼요.",
    },
    { title: "SUBSTR(글자, 시작, 길이)", why: "가운데 글자도 자를 수 있어 쓸모가 가장 넓고, 별칭 없이 써서 어느 DB 에서나 통해요." },
  ],

  // ── Level 10 ─────────────────────────────────────────────
  "10-1": [
    { title: "번호표 + 거른 표를 LEFT JOIN", why: "만화 대출을 먼저 골라 두어 LEFT JOIN 조건이 간단해요. 빈 달을 0으로 채우는 가장 안전한 모양이에요." },
    {
      title: "SELECT 안에서 달마다 세기",
      sql: `WITH RECURSIVE MONTHS AS (
  SELECT 1 AS MONTH
  UNION ALL
  SELECT MONTH + 1 FROM MONTHS WHERE MONTH < 12
)
SELECT MO.MONTH,
       (SELECT COUNT(*)
        FROM LOANS L
        JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
        WHERE B.CATEGORY = '만화' AND MONTH(L.LOAN_DATE) = MO.MONTH) AS LOAN_COUNT
FROM MONTHS MO
ORDER BY MO.MONTH;`,
      why: "LEFT JOIN 과 GROUP BY 없이 '달마다 세기'로 읽혀요. 달마다 LOANS 를 다시 훑으니 데이터가 크면 느려요.",
    },
  ],
  "10-2": [
    { title: "조건을 ON 에 넣은 LEFT JOIN", why: "연도 조건이 ON 에 있어 가입자가 없는 달도 남아요. WHERE 로 옮기면 바로 틀려요." },
    {
      title: "먼저 세고 IFNULL 로 채우기",
      sql: `WITH RECURSIVE MONTHS AS (
  SELECT 1 AS MONTH
  UNION ALL
  SELECT MONTH + 1 FROM MONTHS WHERE MONTH < 12
), J AS (
  SELECT MONTH(JOINED_AT) AS MONTH, COUNT(*) AS CNT
  FROM MEMBERS
  WHERE YEAR(JOINED_AT) IN (2023, 2024)
  GROUP BY MONTH(JOINED_AT)
)
SELECT MO.MONTH, IFNULL(J.CNT, 0) AS JOIN_COUNT
FROM MONTHS MO
LEFT JOIN J ON J.MONTH = MO.MONTH
ORDER BY MO.MONTH;`,
      why: "평소처럼 집계한 다음 빈 달만 0으로 채워요. ON 과 WHERE 의 차이가 헷갈리면 이 방법이 덜 틀려요.",
    },
  ],
  "10-3": [
    { title: "CASE NTILE(4)", why: "NTILE 이 나누어떨어지지 않는 인원까지 알아서 처리해요. CASE 로 이름만 붙이면 끝이에요." },
    {
      title: "ELT 로 번호를 이름으로",
      sql: `WITH C AS (
  SELECT M.MEMBER_ID, COUNT(L.LOAN_ID) AS LOAN_COUNT
  FROM MEMBERS M
  LEFT JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
  GROUP BY M.MEMBER_ID
)
SELECT MEMBER_ID, LOAN_COUNT,
       ELT(NTILE(4) OVER (ORDER BY LOAN_COUNT DESC, MEMBER_ID),
           'GOLD', 'SILVER', 'BRONZE', 'BASIC') AS TIER
FROM C
ORDER BY MEMBER_ID;`,
      why: "번호 1, 2, 3, 4를 순서대로 이름에 짝지어 줘요. 짧지만 MySQL 전용이고, 구간이 규칙적이지 않으면 CASE 가 나아요.",
    },
  ],
  "10-4": [
    { title: "WITH 3단계 + RANK", why: "집계 → 순위 → 필터가 눈에 보이고 동점도 모두 남아요. 실전에서 가장 믿을 만한 모양이에요." },
    {
      title: "분야별 최댓값과 비교",
      sql: `WITH FEE AS (
  SELECT B.CATEGORY, A.AUTHOR_ID, A.AUTHOR_NAME, SUM(B.PRICE / 10) AS FEE
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
  JOIN AUTHORS A ON B.AUTHOR_ID = A.AUTHOR_ID
  GROUP BY B.CATEGORY, A.AUTHOR_ID, A.AUTHOR_NAME
)
SELECT CATEGORY, AUTHOR_ID, AUTHOR_NAME, FEE
FROM FEE
WHERE (CATEGORY, FEE) IN (SELECT CATEGORY, MAX(FEE) FROM FEE GROUP BY CATEGORY)
ORDER BY CATEGORY, AUTHOR_ID;`,
      why: "윈도 함수 없이 6-2 의 방법을 그대로 써요. 1위만 필요하면 이것도 충분해요.",
    },
  ],
  "10-5": [
    { title: "두 칸 앞과 비교 (LAG)", why: "연속 n번 문제를 LAG(열, n-1) 하나로 풀어요. 중복 제거 → LAG → 비교, 세 단계만 기억하면 돼요." },
    {
      title: "셀프 조인 세 번",
      sql: `WITH D AS (
  SELECT DISTINCT MEMBER_ID, MONTH(LOAN_DATE) AS MONTH
  FROM LOANS
)
SELECT DISTINCT M.MEMBER_ID, M.NAME
FROM D A
JOIN D B ON B.MEMBER_ID = A.MEMBER_ID AND B.MONTH = A.MONTH + 1
JOIN D C ON C.MEMBER_ID = A.MEMBER_ID AND C.MONTH = A.MONTH + 2
JOIN MEMBERS M ON M.MEMBER_ID = A.MEMBER_ID
ORDER BY M.MEMBER_ID;`,
      why: "'다음 달도, 그다음 달도'를 그대로 JOIN 으로 썼어요. 이해하기 쉽지만 연속 횟수만큼 JOIN 이 늘어나요.",
    },
  ],

  // ── Mock exam bank ───────────────────────────────────────
  "s1-1": [
    {
      title: "날짜 범위 + IS NULL",
      sql: `SELECT COUNT(*) AS CNT
FROM MEMBERS
WHERE JOINED_AT >= '2021-01-01'
  AND PHONE IS NULL;`,
      why: "열을 함수로 감싸지 않아 인덱스를 쓸 수 있고, '2021 포함'이 그대로 보여요.",
    },
    { title: "YEAR() 로 비교", why: "짧고 충분히 맞는 답이에요. COUNT(PHONE) 은 NULL 을 안 세니 여기서는 꼭 COUNT(*) 를 써요." },
  ],
  "s1-2": [
    { title: "YEAR 로 묶기", why: "거르는 것은 날짜로, 묶는 것은 연도로. 깔끔하게 나뉘어 있어요." },
    {
      title: "HAVING 으로 연도 거르기",
      sql: `SELECT YEAR(PUBLISHED_AT) AS YEAR, COUNT(*) AS BOOK_COUNT
FROM BOOKS
GROUP BY YEAR(PUBLISHED_AT)
HAVING YEAR >= 2018
ORDER BY YEAR;`,
      why: "답은 같지만 버릴 행까지 묶은 다음 거르게 돼요. 묶기 전에 알 수 있는 조건은 WHERE 에 두세요.",
    },
  ],
  "s1-3": [
    { title: "JOIN 두 번 + SUM", why: "대출 한 줄마다 책 가격을 붙여 더해요. 같은 책을 두 번 빌리면 두 줄이라 저절로 두 번 더해져요." },
    {
      title: "합계를 먼저 구하고 이름 붙이기",
      sql: `SELECT T.MEMBER_ID, M.NAME, T.TOTAL_PRICE
FROM (
  SELECT L.MEMBER_ID, SUM(B.PRICE) AS TOTAL_PRICE
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
  GROUP BY L.MEMBER_ID
) T
JOIN MEMBERS M ON M.MEMBER_ID = T.MEMBER_ID
ORDER BY T.TOTAL_PRICE DESC, T.MEMBER_ID
LIMIT 3;`,
      why: "이름은 마지막에 붙여 GROUP BY 가 단순해요. 회원 정보가 여러 열 필요할 때 좋아요.",
    },
  ],
  "s1-4": [
    { title: "LAG 로 바로 앞 대출일 꺼내기", why: "'바로 앞 행과의 차이'는 LAG 가 정석이에요. 첫 대출은 앞 행이 없어 NULL 이고 WHERE 에서 빠져요." },
    {
      title: "ROW_NUMBER 로 번호 매겨 셀프 조인",
      sql: `WITH T AS (
  SELECT MEMBER_ID, LOAN_DATE,
         ROW_NUMBER() OVER (PARTITION BY MEMBER_ID ORDER BY LOAN_DATE, LOAN_ID) AS RN
  FROM LOANS
)
SELECT A.MEMBER_ID, MAX(DATEDIFF(A.LOAN_DATE, B.LOAN_DATE)) AS MAX_GAP
FROM T A
JOIN T B ON B.MEMBER_ID = A.MEMBER_ID AND B.RN = A.RN - 1
GROUP BY A.MEMBER_ID
ORDER BY MAX_GAP DESC, A.MEMBER_ID
LIMIT 5;`,
      why: "n번째와 n-1번째를 이어 붙이는 방법이에요. LAG 가 떠오르지 않을 때 쓸 수 있지만 더 길어요.",
    },
  ],
  "s2-1": [
    { title: "IN + GROUP BY", why: "세 분야를 목록으로 적고 묶어요. 더 줄일 곳이 없어요." },
    {
      title: "REGEXP 로 분야 고르기",
      sql: `SELECT CATEGORY, COUNT(*) AS BOOK_COUNT
FROM BOOKS
WHERE PRICE >= 30000
  AND CATEGORY REGEXP '^(소설|만화|과학)$'
GROUP BY CATEGORY
ORDER BY CATEGORY;`,
      why: "되지만 권하지 않아요. 값이 정확히 같은지 볼 때는 IN 이 더 짧고 빨라요. REGEXP 는 '일부에 들어 있는지' 볼 때 쓰세요.",
    },
  ],
  "s2-2": [
    { title: "JOIN + HAVING", why: "작가 이름을 붙여 묶고 책 수로 그룹을 걸러요." },
    {
      title: "책만 먼저 집계하고 이름 붙이기",
      sql: `SELECT A.AUTHOR_ID, A.AUTHOR_NAME, T.BOOK_COUNT, T.AVG_PRICE
FROM (
  SELECT AUTHOR_ID, COUNT(*) AS BOOK_COUNT, ROUND(AVG(PRICE)) AS AVG_PRICE
  FROM BOOKS
  GROUP BY AUTHOR_ID
  HAVING COUNT(*) >= 4
) T
JOIN AUTHORS A ON A.AUTHOR_ID = T.AUTHOR_ID
ORDER BY T.AVG_PRICE DESC, A.AUTHOR_ID;`,
      why: "집계와 이름 붙이기를 나눴어요. 문제가 복잡해질수록 이 모양이 읽기 쉬워요.",
    },
  ],
  "s2-3": [
    {
      title: "NOT EXISTS",
      sql: `SELECT M.MEMBER_ID, M.NAME, M.BIRTH_YEAR
FROM MEMBERS M
WHERE M.BIRTH_YEAR >= 1995
  AND NOT EXISTS (SELECT 1 FROM LOANS L WHERE L.MEMBER_ID = M.MEMBER_ID)
ORDER BY M.MEMBER_ID;`,
      why: "조건 두 개가 문제의 문장과 하나씩 짝이 맞고 NULL 에도 안전해요.",
    },
    { title: "LEFT JOIN + IS NULL", why: "많이 쓰는 모양이고 답도 같아요. 짝 없는 행을 찾는다는 생각이 익숙하면 이걸 쓰세요." },
    {
      title: "NOT IN",
      sql: `SELECT MEMBER_ID, NAME, BIRTH_YEAR
FROM MEMBERS
WHERE BIRTH_YEAR >= 1995
  AND MEMBER_ID NOT IN (SELECT MEMBER_ID FROM LOANS)
ORDER BY MEMBER_ID;`,
      why: "가장 짧지만 LOANS.MEMBER_ID 에 NULL 이 하나라도 있으면 결과가 0행이 돼요.",
    },
  ],
  "s2-4": [
    {
      title: "QUARTER + LAG",
      sql: `SELECT QUARTER(LOAN_DATE) AS QUARTER,
       COUNT(*) AS LOAN_COUNT,
       COUNT(*) - LAG(COUNT(*)) OVER (ORDER BY QUARTER(LOAN_DATE)) AS DIFF
FROM LOANS
GROUP BY QUARTER(LOAN_DATE)
ORDER BY QUARTER;`,
      why: "분기를 구해 주는 함수가 있어 CASE 가 필요 없어요. 집계 결과를 LAG 에 바로 넣어 한 번에 끝나요.",
    },
    { title: "CASE 로 분기 만들기 + WITH", why: "QUARTER 함수를 몰라도 풀 수 있어요. '12~2월은 겨울'처럼 달력 분기와 다른 구간은 CASE 로만 돼요." },
    {
      title: "계산식으로 분기 만들기",
      sql: `WITH Q AS (
  SELECT CEIL(MONTH(LOAN_DATE) / 3) AS QUARTER, COUNT(*) AS LOAN_COUNT
  FROM LOANS
  GROUP BY CEIL(MONTH(LOAN_DATE) / 3)
)
SELECT QUARTER, LOAN_COUNT,
       LOAN_COUNT - LAG(LOAN_COUNT) OVER (ORDER BY QUARTER) AS DIFF
FROM Q
ORDER BY QUARTER;`,
      why: "달을 3으로 나눠 올림하면 분기예요. '두 달씩', '네 시간씩' 묶는 문제에도 같은 생각이 통해요.",
    },
  ],
  "s3-1": [
    { title: "WHERE 로 거르고 GROUP BY", why: "여성 회원만 남긴 뒤 세요. 여성이 없는 도시는 나오지 않는데, 문제도 그 도시를 요구하지 않아요." },
    {
      title: "SUM(조건식) + HAVING",
      sql: `SELECT CITY, SUM(GENDER = 'F') AS FEMALE_COUNT
FROM MEMBERS
GROUP BY CITY
HAVING FEMALE_COUNT > 0
ORDER BY FEMALE_COUNT DESC, CITY;`,
      why: "여성이 0명인 도시도 출력하라고 하면 HAVING 만 빼면 돼요. 지금 문제에는 첫 번째가 단순해요.",
    },
  ],
  "s3-2": [
    { title: "반납된 것만 남기고 평균", why: "NULL 을 먼저 걸러서 개수와 평균이 같은 행을 보고 계산돼요." },
    {
      title: "COUNT(열) 로 NULL 빼고 세기",
      sql: `SELECT M.CITY, COUNT(L.RETURN_DATE) AS LOAN_COUNT,
       ROUND(AVG(DATEDIFF(L.RETURN_DATE, L.LOAN_DATE)), 1) AS AVG_DAYS
FROM LOANS L
JOIN MEMBERS M ON L.MEMBER_ID = M.MEMBER_ID
GROUP BY M.CITY
HAVING LOAN_COUNT > 0
ORDER BY M.CITY;`,
      why: "COUNT(열)과 AVG 가 NULL 을 알아서 빼는 성질을 쓴 답이에요. 전체 대출 수도 함께 보여 줘야 할 때 유용해요.",
    },
  ],
  "s3-3": [
    { title: "WITH 로 분야 평균 + JOIN", why: "평균을 분야마다 한 번만 계산하고 비교해요. 읽기 쉽고 빨라요." },
    {
      title: "AVG() OVER (PARTITION BY …)",
      sql: `SELECT BOOK_ID, CATEGORY, PRICE
FROM (
  SELECT BOOK_ID, CATEGORY, PRICE,
         AVG(PRICE) OVER (PARTITION BY CATEGORY) AS AVG_PRICE
  FROM BOOKS
) T
WHERE PRICE > AVG_PRICE
ORDER BY CATEGORY, PRICE DESC, BOOK_ID;`,
      why: "JOIN 없이 각 행 옆에 분야 평균을 붙여요. 윈도 함수가 익숙하면 이쪽이 더 짧게 느껴져요.",
    },
    {
      title: "상관 서브쿼리",
      sql: `SELECT B.BOOK_ID, B.CATEGORY, B.PRICE
FROM BOOKS B
WHERE B.PRICE > (SELECT AVG(X.PRICE) FROM BOOKS X WHERE X.CATEGORY = B.CATEGORY)
ORDER BY B.CATEGORY, B.PRICE DESC, B.BOOK_ID;`,
      why: "글자 수는 가장 적어요. 책마다 평균을 다시 구하니 큰 데이터에서는 느려요.",
    },
  ],
  "s3-4": [
    { title: "ROW_NUMBER = 1 후 제목 붙이기", why: "첫 대출을 고른 뒤 책을 붙여 단계가 분명해요." },
    {
      title: "JOIN 과 번호 매기기를 한 단계로",
      sql: `SELECT MEMBER_ID, TITLE, LOAN_DATE
FROM (
  SELECT L.MEMBER_ID, B.TITLE, L.LOAN_DATE,
         ROW_NUMBER() OVER (PARTITION BY L.MEMBER_ID ORDER BY L.LOAN_DATE, L.LOAN_ID) AS RN
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
) T
WHERE RN = 1
ORDER BY MEMBER_ID;`,
      why: "조금 더 짧아요. 필요한 열을 안쪽에서 다 꺼내 두는 방식이에요.",
    },
  ],
  "s4-1": [
    { title: "DATE_FORMAT '%Y-%m'", why: "연도와 달을 함께 묶어 해가 섞이지 않고, 출력 모양도 문제와 같아요." },
    {
      title: "LEFT 로 앞 7글자 자르기",
      sql: `SELECT LEFT(LOAN_DATE, 7) AS LOAN_MONTH, COUNT(*) AS OPEN_COUNT
FROM LOANS
WHERE RETURN_DATE IS NULL
GROUP BY LOAN_MONTH
ORDER BY LOAN_MONTH;`,
      why: "날짜를 글자로 보고 '2024-03'까지만 잘라요. 짧지만 날짜 모양에 기대는 방법이라 DATE_FORMAT 이 더 분명해요.",
    },
  ],
  "s4-2": [{ title: "JOIN + 집계 두 개", why: "작가에 책을 붙여 국적으로 묶으면 끝이에요. 책이 없는 국적은 평균을 낼 수 없으니 INNER JOIN 이 맞아요." }],
  "s4-3": [
    {
      title: "모두 반납했는지 개수로 비교",
      sql: `SELECT M.MEMBER_ID, M.NAME
FROM MEMBERS M
JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
GROUP BY M.MEMBER_ID, M.NAME
HAVING COUNT(*) = COUNT(L.RETURN_DATE)
ORDER BY M.MEMBER_ID;`,
      why: "대출 수와 반납 수가 같으면 모두 반납한 거예요. COUNT(열)이 NULL 을 안 센다는 점을 쓴 짧은 답이에요.",
    },
    { title: "EXISTS 와 NOT EXISTS", why: "'기록이 있고, 미반납은 없다'를 그대로 적은 답이에요. 길지만 뜻이 가장 또렷해요." },
    {
      title: "미반납 수가 0인지 보기",
      sql: `SELECT M.MEMBER_ID, M.NAME
FROM MEMBERS M
JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
GROUP BY M.MEMBER_ID, M.NAME
HAVING SUM(L.RETURN_DATE IS NULL) = 0
ORDER BY M.MEMBER_ID;`,
      why: "'하나도 없는' 조건에 두루 쓰는 모양이에요. IS NULL 은 결과가 항상 0 아니면 1이라 안전하게 더할 수 있어요.",
    },
  ],
  "s4-4": [
    { title: "집계 → ROW_NUMBER → 1위", why: "동점이면 한 권만 고르니 RANK 가 아니라 ROW_NUMBER 예요. 단계도 잘 보여요." },
    {
      title: "GROUP BY 안에서 바로 번호 매기기",
      sql: `SELECT CATEGORY, BOOK_ID, TITLE, LOAN_COUNT
FROM (
  SELECT B.CATEGORY, B.BOOK_ID, B.TITLE, COUNT(*) AS LOAN_COUNT,
         ROW_NUMBER() OVER (PARTITION BY B.CATEGORY ORDER BY COUNT(*) DESC, B.BOOK_ID) AS RN
  FROM BOOKS B
  JOIN LOANS L ON B.BOOK_ID = L.BOOK_ID
  GROUP BY B.CATEGORY, B.BOOK_ID, B.TITLE
) T
WHERE RN = 1
ORDER BY CATEGORY;`,
      why: "한 단계를 줄인 답이에요. 익숙해지면 시험 시간을 아낄 수 있어요.",
    },
  ],
  "s5-1": [
    {
      title: "태어난 해로 바꿔 비교",
      sql: `SELECT CITY, COUNT(*) AS CNT
FROM MEMBERS
WHERE BIRTH_YEAR <= 1984
GROUP BY CITY
ORDER BY CNT DESC, CITY;`,
      why: "열에 계산을 걸지 않아 가장 빠르고 단순해요. 2024 − 40 = 1984 와 부등호 방향만 조심하세요.",
    },
    { title: "나이를 계산해 비교", why: "문제의 식을 그대로 옮겨 실수할 일이 적어요. 시험에서는 이쪽이 안전해요." },
  ],
  "s5-2": [
    { title: "JOIN + DISTINCT", why: "세 표를 잇고 중복만 없애요. 가장 흔한 풀이예요." },
    {
      title: "EXISTS",
      sql: `SELECT M.MEMBER_ID, M.NAME
FROM MEMBERS M
WHERE EXISTS (
  SELECT 1
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
  WHERE L.MEMBER_ID = M.MEMBER_ID AND B.CATEGORY = 'IT'
)
ORDER BY M.MEMBER_ID;`,
      why: "'한 번이라도'를 그대로 옮겨서 애초에 중복이 생기지 않아요. 회원 표의 열만 필요할 때 깔끔해요.",
    },
    {
      title: "IN 서브쿼리",
      sql: `SELECT MEMBER_ID, NAME
FROM MEMBERS
WHERE MEMBER_ID IN (
  SELECT L.MEMBER_ID
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
  WHERE B.CATEGORY = 'IT'
)
ORDER BY MEMBER_ID;`,
      why: "EXISTS 와 같은 뜻이고 안쪽만 따로 실행해 볼 수 있어요.",
    },
  ],
  "s5-3": [
    {
      title: "RANK 로 공동 1위",
      sql: `SELECT MEMBER_ID, NAME, LOAN_COUNT
FROM (
  SELECT M.MEMBER_ID, M.NAME, COUNT(*) AS LOAN_COUNT,
         RANK() OVER (ORDER BY COUNT(*) DESC) AS RNK
  FROM MEMBERS M
  JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
  GROUP BY M.MEMBER_ID, M.NAME
) T
WHERE RNK = 1
ORDER BY MEMBER_ID;`,
      why: "집계를 한 번만 적고 공동 1위도 저절로 모두 나와요.",
    },
    { title: "HAVING = 최댓값 서브쿼리", why: "윈도 함수 없이 되는 정석이에요. 같은 집계를 두 번 적어야 해요. LIMIT 1 은 공동 1위를 놓치니 쓰면 안 돼요." },
    {
      title: ">= ALL",
      sql: `SELECT M.MEMBER_ID, M.NAME, COUNT(*) AS LOAN_COUNT
FROM MEMBERS M
JOIN LOANS L ON M.MEMBER_ID = L.MEMBER_ID
GROUP BY M.MEMBER_ID, M.NAME
HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM LOANS GROUP BY MEMBER_ID)
ORDER BY M.MEMBER_ID;`,
      why: "'모든 회원의 횟수 이상'이라는 뜻이라 MAX 를 구하는 한 겹이 줄어요. 다만 ALL 은 자주 안 쓰여 낯설 수 있어요.",
    },
  ],
  "s5-4": [
    { title: "WITH + LAG", why: "앞 대출일을 열로 붙인 뒤 차이를 계산해요. 첫 대출은 NULL 이라 거르기 쉬워요." },
    {
      title: "LAG 결과를 바로 DATEDIFF 에",
      sql: `SELECT MEMBER_ID, LOAN_DATE, GAP
FROM (
  SELECT MEMBER_ID, LOAN_DATE,
         DATEDIFF(LOAN_DATE, LAG(LOAN_DATE) OVER (PARTITION BY MEMBER_ID ORDER BY LOAN_DATE, LOAN_ID)) AS GAP
  FROM LOANS
) T
WHERE GAP IS NOT NULL
ORDER BY GAP DESC, MEMBER_ID, LOAN_DATE
LIMIT 5;`,
      why: "간격만 필요하면 이렇게 한 번에 계산해도 돼요.",
    },
  ],
  "s6-1": [{ title: "MIN · MAX 한 번에", why: "한 그룹에서 집계를 여러 개 구하고, 집계끼리 빼기까지 할 수 있어요. 이 답이 정석이에요." }],
  "s6-2": [
    { title: "LEFT JOIN 두 번", why: "책이 없는 작가, 대출이 없는 책을 모두 남기려면 둘 다 LEFT 여야 해요. COUNT(L.LOAN_ID) 로 0이 돼요." },
    {
      title: "SELECT 안의 서브쿼리",
      sql: `SELECT A.AUTHOR_ID, A.AUTHOR_NAME,
       (SELECT COUNT(*)
        FROM BOOKS B
        JOIN LOANS L ON B.BOOK_ID = L.BOOK_ID
        WHERE B.AUTHOR_ID = A.AUTHOR_ID) AS LOAN_COUNT
FROM AUTHORS A
ORDER BY LOAN_COUNT DESC, A.AUTHOR_ID;`,
      why: "LEFT JOIN 을 빠뜨릴 걱정 없이 0이 나와요. 작가마다 다시 세니 데이터가 크면 느려요.",
    },
  ],
  "s6-3": [
    {
      title: "RANK = 1",
      sql: `SELECT CATEGORY, BOOK_ID, TITLE, PUBLISHED_AT
FROM (
  SELECT CATEGORY, BOOK_ID, TITLE, PUBLISHED_AT,
         RANK() OVER (PARTITION BY CATEGORY ORDER BY PUBLISHED_AT DESC) AS RNK
  FROM BOOKS
) T
WHERE RNK = 1
ORDER BY CATEGORY, BOOK_ID;`,
      why: "'그룹마다 최신, 동점 모두'에 딱 맞아요. 한 권만 고르라면 ROW_NUMBER 로 바꾸면 돼요.",
    },
    { title: "상관 서브쿼리", why: "내 분야의 마지막 출간일과 같은지 봐요. 짧고 동점도 모두 나와요." },
    {
      title: "(분야, 날짜) IN 서브쿼리",
      sql: `SELECT CATEGORY, BOOK_ID, TITLE, PUBLISHED_AT
FROM BOOKS
WHERE (CATEGORY, PUBLISHED_AT) IN (
  SELECT CATEGORY, MAX(PUBLISHED_AT) FROM BOOKS GROUP BY CATEGORY
)
ORDER BY CATEGORY, BOOK_ID;`,
      why: "분야별 최댓값을 한 번만 구해요. 서브쿼리만 따로 돌려 확인하기 좋아요.",
    },
  ],
  "s6-4": [
    { title: "ROW_NUMBER = 3", why: "'그룹에서 n번째'는 ROW_NUMBER 가 정석이에요. 세 번 미만인 회원은 3번이 없어 저절로 빠져요." },
    {
      title: "앞선 대출이 정확히 2건인 것",
      sql: `SELECT L.MEMBER_ID, L.BOOK_ID, L.LOAN_DATE
FROM LOANS L
WHERE (
  SELECT COUNT(*) FROM LOANS X
  WHERE X.MEMBER_ID = L.MEMBER_ID
    AND (X.LOAN_DATE, X.LOAN_ID) < (L.LOAN_DATE, L.LOAN_ID)
) = 2
ORDER BY L.MEMBER_ID;`,
      why: "윈도 함수 없이 순번을 세는 원리예요. (날짜, 번호)를 짝으로 비교하면 동점 처리까지 한 번에 돼요.",
    },
  ],
  "s7-1": [
    {
      title: "FLOOR + 별칭으로 GROUP BY",
      sql: `SELECT FLOOR((2024 - BIRTH_YEAR) / 10) * 10 AS AGE_GROUP, GENDER, COUNT(*) AS CNT
FROM MEMBERS
GROUP BY AGE_GROUP, GENDER
ORDER BY AGE_GROUP, GENDER;`,
      why: "10으로 나눠 내림한 뒤 다시 10을 곱하는 구간 나누기의 정석이에요. 별칭으로 묶어 긴 식을 한 번만 적어요.",
    },
    { title: "TRUNCATE 로 버리기", why: "양수에서는 FLOOR 와 같아요. 자릿수(0)를 꼭 적어야 해요." },
    {
      title: "TRUNCATE(값, -1)",
      sql: `SELECT TRUNCATE(2024 - BIRTH_YEAR, -1) AS AGE_GROUP, GENDER, COUNT(*) AS CNT
FROM MEMBERS
GROUP BY AGE_GROUP, GENDER
ORDER BY AGE_GROUP, GENDER;`,
      why: "자릿수에 -1을 주면 일의 자리를 버려요. 가장 짧지만 10 · 100 단위에만 되고 '5살 단위'에는 못 써요.",
    },
  ],
  "s7-2": [{ title: "JOIN 두 번 + ROUND(AVG)", why: "대출 한 건마다 책 가격을 붙여 평균을 내요. 같은 책을 여러 번 빌린 것도 횟수만큼 들어가 문제 조건과 맞아요." }],
  "s7-3": [
    { title: "MAX 서브쿼리와 비교", why: "마지막 날의 대출이 여러 건이어도 모두 나와요." },
    {
      title: "RANK = 1",
      sql: `SELECT LOAN_ID, BOOK_ID, TITLE
FROM (
  SELECT L.LOAN_ID, L.BOOK_ID, B.TITLE,
         RANK() OVER (ORDER BY L.LOAN_DATE DESC) AS RNK
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
) T
WHERE RNK = 1
ORDER BY LOAN_ID;`,
      why: "결과는 같아요. '가장 늦은 3일치'로 바뀌면 DENSE_RANK <= 3 으로 쉽게 넓힐 수 있어요.",
    },
  ],
  "s7-4": [
    { title: "DENSE_RANK", why: "'건너뛰지 않는 등수(1, 1, 2)'가 DENSE_RANK 예요. 윈도 함수 결과는 WHERE 에서 바로 못 써서 WITH 로 감싸요." },
    {
      title: "서로 다른 더 비싼 가격 세기",
      sql: `SELECT BOOK_ID, TITLE, PRICE, PRICE_RANK
FROM (
  SELECT B.BOOK_ID, B.TITLE, B.PRICE,
         (SELECT COUNT(DISTINCT X.PRICE) + 1 FROM BOOKS X WHERE X.PRICE > B.PRICE) AS PRICE_RANK
  FROM BOOKS B
) T
WHERE PRICE_RANK <= 3
ORDER BY PRICE_RANK, BOOK_ID;`,
      why: "DENSE_RANK 의 원리예요. DISTINCT 를 빼면 RANK 가 돼요. 실전에서는 첫 번째 답을 쓰세요.",
    },
  ],
  "s8-1": [
    { title: "COUNT(*) 와 COUNT(열)", why: "COUNT(PHONE) 이 NULL 을 안 세는 성질을 써서 가장 짧아요." },
    {
      title: "SUM(조건식)",
      sql: `SELECT YEAR(JOINED_AT) AS JOIN_YEAR, COUNT(*) AS TOTAL,
       SUM(PHONE IS NOT NULL) AS WITH_PHONE
FROM MEMBERS
GROUP BY YEAR(JOINED_AT)
ORDER BY JOIN_YEAR;`,
      why: "조건이 그대로 보여요. '서울에 사는 회원 수'처럼 NULL 이 아닌 다른 조건에도 같은 모양을 쓸 수 있어요.",
    },
  ],
  "s8-2": [{ title: "JOIN 두 번 + IS NULL", why: "대출을 가운데 두고 회원과 책을 붙이는 기본 모양이에요. 더 나은 다른 답이 없어요." }],
  "s8-3": [
    {
      title: "WITH 로 기간을 한 번만 계산",
      sql: `WITH D AS (
  SELECT LOAN_ID, DATEDIFF(RETURN_DATE, LOAN_DATE) AS DAYS
  FROM LOANS
  WHERE RETURN_DATE IS NOT NULL
)
SELECT LOAN_ID, DAYS
FROM D
WHERE DAYS > (SELECT AVG(DAYS) FROM D)
ORDER BY DAYS DESC, LOAN_ID
LIMIT 10;`,
      why: "DATEDIFF 와 NULL 조건을 한 번만 적어요. 고칠 때도 한 곳만 고치면 돼요.",
    },
    { title: "서브쿼리에 식을 되풀이", why: "WITH 없이 되지만 같은 식이 세 번 나와요. 한 곳만 고치고 잊기 쉬워요." },
  ],
  "s8-4": [
    { title: "집계 → ROW_NUMBER → 1위", why: "달마다 하나만 고르고 동점 기준(CATEGORY)이 있으니 ROW_NUMBER 가 맞아요." },
    {
      title: "GROUP BY 안에서 바로 번호 매기기",
      sql: `SELECT MONTH, CATEGORY, CNT
FROM (
  SELECT MONTH(L.LOAN_DATE) AS MONTH, B.CATEGORY, COUNT(*) AS CNT,
         ROW_NUMBER() OVER (PARTITION BY MONTH(L.LOAN_DATE) ORDER BY COUNT(*) DESC, B.CATEGORY) AS RN
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
  GROUP BY MONTH(L.LOAN_DATE), B.CATEGORY
) T
WHERE RN = 1
ORDER BY MONTH;`,
      why: "WITH 한 단계를 줄였어요. 안쪽 쿼리만 먼저 실행해 RN 이 맞는지 확인하세요.",
    },
  ],
  "s9-1": [
    { title: "날짜 비교 + GROUP BY", why: "'전에'는 포함하지 않으니 < 예요. 단순한 정석이에요." },
    {
      title: "YEAR 로 비교",
      sql: `SELECT CATEGORY, COUNT(*) AS OLD_COUNT
FROM BOOKS
WHERE YEAR(PUBLISHED_AT) < 2015
GROUP BY CATEGORY
ORDER BY OLD_COUNT DESC, CATEGORY;`,
      why: "기준이 1월 1일이라 같은 답이에요. 기준일이 3월 1일이라면 이 방법은 못 써요.",
    },
  ],
  "s9-2": [
    { title: "LEFT JOIN + COUNT(DISTINCT)", why: "책이 여러 권인 작가는 줄이 불어나니 작가 수는 DISTINCT 로 세야 해요." },
    {
      title: "작가별 책 수를 먼저 구하기",
      sql: `SELECT A.COUNTRY, COUNT(*) AS AUTHOR_COUNT, SUM(IFNULL(B.CNT, 0)) AS BOOK_COUNT
FROM AUTHORS A
LEFT JOIN (
  SELECT AUTHOR_ID, COUNT(*) AS CNT FROM BOOKS GROUP BY AUTHOR_ID
) B ON B.AUTHOR_ID = A.AUTHOR_ID
GROUP BY A.COUNTRY
ORDER BY A.COUNTRY;`,
      why: "작가 한 명이 한 줄로 유지되어 DISTINCT 가 필요 없어요. 여러 표를 붙일 때 더 안전한 방식이에요.",
    },
  ],
  "s9-3": [
    { title: "상관 서브쿼리", why: "'같은 도시의 평균'을 그대로 옮겨 가장 짧아요." },
    {
      title: "AVG() OVER (PARTITION BY CITY)",
      sql: `SELECT MEMBER_ID, NAME, CITY, BIRTH_YEAR
FROM (
  SELECT MEMBER_ID, NAME, CITY, BIRTH_YEAR,
         AVG(BIRTH_YEAR) OVER (PARTITION BY CITY) AS AVG_YEAR
  FROM MEMBERS
) T
WHERE BIRTH_YEAR > AVG_YEAR
ORDER BY MEMBER_ID;`,
      why: "평균을 도시마다 한 번만 계산해요. 평균도 출력해야 하면 이쪽이 편해요.",
    },
  ],
  "s9-4": [
    { title: "LAG + DISTINCT", why: "'바로 앞 대출'이니 LAG 가 정확히 맞아요." },
    {
      title: "셀프 조인",
      sql: `SELECT DISTINCT M.MEMBER_ID, M.NAME
FROM LOANS A
JOIN LOANS B ON B.MEMBER_ID = A.MEMBER_ID
            AND B.LOAN_ID <> A.LOAN_ID
            AND DATEDIFF(B.LOAN_DATE, A.LOAN_DATE) BETWEEN 0 AND 7
JOIN MEMBERS M ON M.MEMBER_ID = A.MEMBER_ID
ORDER BY M.MEMBER_ID;`,
      why: "7일 안의 대출 짝이 하나라도 있으면, 바로 앞 대출과도 7일 안이에요. 그래서 답이 같아요. 짝이 많이 생기니 데이터가 크면 LAG 가 나아요.",
    },
  ],
  "s10-1": [{ title: "MONTH 로 묶기", why: "연도와 상관없이 달만 보니 MONTH 하나로 충분해요. 빈 달까지 0으로 나오라고 하면 10-2 처럼 번호표가 필요해요." }],
  "s10-2": [
    { title: "JOIN + COUNT(DISTINCT)", why: "같은 회원이 여러 번 빌려도 한 번만 세야 하니 DISTINCT 가 핵심이에요." },
    {
      title: "중복을 먼저 없애고 세기",
      sql: `SELECT CATEGORY, COUNT(*) AS MEMBER_COUNT
FROM (
  SELECT DISTINCT B.CATEGORY, L.MEMBER_ID
  FROM BOOKS B
  JOIN LOANS L ON B.BOOK_ID = L.BOOK_ID
) T
GROUP BY CATEGORY
ORDER BY MEMBER_COUNT DESC, CATEGORY;`,
      why: "COUNT(DISTINCT …) 가 하는 일을 두 단계로 나눈 거예요. 원리를 이해하는 데 좋아요.",
    },
  ],
  "s10-3": [
    { title: "대출된 책의 최고가와 비교", why: "최고가를 '대출된 적 있는 책'에서만 구한 것이 핵심이에요. 전체 책에서 구하면 틀릴 수 있어요." },
    {
      title: "RANK 로 한 번에",
      sql: `SELECT DISTINCT M.MEMBER_ID, M.NAME
FROM (
  SELECT L.MEMBER_ID, RANK() OVER (ORDER BY B.PRICE DESC) AS RNK
  FROM LOANS L
  JOIN BOOKS B ON L.BOOK_ID = B.BOOK_ID
) T
JOIN MEMBERS M ON M.MEMBER_ID = T.MEMBER_ID
WHERE T.RNK = 1
ORDER BY M.MEMBER_ID;`,
      why: "대출과 책을 한 번만 JOIN 해요. 대출된 책끼리만 순위를 매기니 조건도 저절로 맞아요.",
    },
  ],
  "s10-4": [
    {
      title: "QUARTER 함수 + ROW_NUMBER",
      sql: `SELECT QUARTER, MEMBER_ID, CNT
FROM (
  SELECT QUARTER(LOAN_DATE) AS QUARTER, MEMBER_ID, COUNT(*) AS CNT,
         ROW_NUMBER() OVER (PARTITION BY QUARTER(LOAN_DATE) ORDER BY COUNT(*) DESC, MEMBER_ID) AS RN
  FROM LOANS
  GROUP BY QUARTER(LOAN_DATE), MEMBER_ID
) T
WHERE RN = 1
ORDER BY QUARTER;`,
      why: "분기 함수로 CASE 를 없애고 집계와 번호 매기기를 한 단계로 합쳤어요.",
    },
    { title: "CASE 로 분기 만들기 + WITH", why: "함수를 몰라도 풀 수 있고 단계가 잘 보여요. 달력과 다른 구간(학기, 계절)에도 그대로 써요." },
  ],
};

/** Every answer with its query filled in, best first. */
export function rankedAnswers(id: string, reference: string): (RankedAnswer & { sql: string })[] {
  const list = SQL_ANSWERS[id] ?? [{ title: "정답 쿼리", why: "" }];
  return list.map((a) => ({ ...a, sql: a.sql ?? reference }));
}
