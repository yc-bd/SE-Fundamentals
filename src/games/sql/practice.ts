/**
 * Outside practice problems linked from the SQL lessons. Every entry says the
 * lowest level of our course whose lessons are enough to solve it, so a lesson
 * never links to a problem that needs something taught later (a JOIN in
 * level 2, say). sql.test.ts enforces it. Read the outside problem before
 * adding it: how many tables, which functions, which clauses.
 */
export interface PracticeLink {
  site: "프로그래머스" | "LeetCode";
  id: string;
  title: string;
  url: string;
  /** Lowest course level that covers everything the problem needs. */
  level: number;
}

/** id → [title, level] */
const PROGRAMMERS: Record<string, [string, number]> = {
  // One table, WHERE and ORDER BY
  "59036": ["아픈 동물 찾기", 1],
  "59037": ["어린 동물 찾기", 1],
  "59039": ["이름이 없는 동물의 아이디", 1],
  "59046": ["루시와 엘라 찾기", 1],
  "59407": ["이름이 있는 동물의 아이디", 1],
  "131112": ["강원도에 위치한 생산공장 목록 출력하기", 1],
  "133024": ["인기있는 아이스크림", 1],
  "276013": ["Python 개발자 찾기", 1],
  // LIMIT, LIKE, several sort keys
  "59047": ["이름에 el이 들어가는 동물 찾기", 2],
  "59404": ["여러 기준으로 정렬하기", 2],
  "59405": ["상위 n개 레코드", 2],
  "157343": ["특정 옵션이 포함된 자동차 리스트 구하기", 2],
  "298517": ["가장 큰 물고기 10마리 구하기", 2],
  // Aggregates, GROUP BY, HAVING
  "59040": ["고양이와 개는 몇 마리 있을까", 3],
  "59041": ["동명 동물 수 찾기", 3],
  "59406": ["동물 수 구하기", 3],
  "59408": ["중복 제거하기", 3],
  "131528": ["나이 정보가 없는 회원 수 구하기", 3],
  "131697": ["가장 비싼 상품 구하기", 3],
  "151136": ["평균 일일 대여 요금 구하기", 3],
  "151137": ["자동차 종류 별 특정 옵션이 포함된 자동차 수 구하기", 3],
  "273709": ["조건에 맞는 아이템들의 가격의 총합 구하기", 3],
  // Dates, CASE, NULL
  "59409": ["중성화 여부 파악하기", 4],
  "59410": ["NULL 처리하기", 4],
  "59412": ["입양 시각 구하기(1)", 4],
  "59414": ["DATETIME에서 DATE로 형 변환", 4],
  "131113": ["조건별로 분류하여 주문상태 출력하기", 4],
  "131530": ["가격대 별 상품 개수 구하기", 4],
  "131535": ["조건에 맞는 회원수 구하기", 4],
  "132202": ["진료과별 총 예약 횟수 출력하기", 4],
  "151138": ["자동차 대여 기록에서 장기/단기 대여 구분하기", 4],
  "157342": ["자동차 평균 대여 기간 구하기", 4],
  "293260": ["월별 잡은 물고기 수 구하기", 4],
  "299307": ["대장균의 크기에 따라 분류하기 1", 4],
  // JOIN
  "59042": ["없어진 기록 찾기", 5],
  "59043": ["있었는데요 없었습니다", 5],
  "59044": ["오랜 기간 보호한 동물(1)", 5],
  "131117": ["5월 식품들의 총매출 조회하기", 5],
  "131118": ["서울에 위치한 식당 목록 출력하기", 5],
  "131532": ["년, 월, 성별 별 상품 구매 회원 수 구하기", 5],
  "131533": ["상품 별 오프라인 매출 구하기", 5],
  "133026": ["성분으로 구분한 아이스크림 총 주문량", 5],
  "144854": ["조건에 맞는 도서와 저자 리스트 출력하기", 5],
  "144855": ["카테고리 별 도서 판매량 집계하기", 5],
  "144856": ["저자 별 카테고리 별 매출액 집계하기", 5],
  "164668": ["조건에 맞는 사용자와 총 거래금액 조회하기", 5],
  "299305": ["대장균들의 자식의 수 구하기", 5],
  // Subqueries
  "62284": ["우유와 요거트가 담긴 장바구니", 6],
  "77487": ["헤비 유저가 소유한 장소", 6],
  "131115": ["가격이 제일 비싼 식품의 정보 출력하기", 6],
  "131116": ["식품분류별 가장 비싼 식품의 정보 조회하기", 6],
  "131123": ["즐겨찾기가 가장 많은 식당 정보 출력하기", 6],
  "151139": ["대여 횟수가 많은 자동차들의 월별 대여 횟수 구하기", 6],
  "157340": ["자동차 대여 기록에서 대여중 / 대여 가능 여부 구분하기", 6],
  "273711": ["업그레이드 된 아이템 구하기", 6],
  "284527": ["조건에 맞는 사원 정보 조회하기", 6],
  // Window functions
  "131124": ["그룹별 조건에 맞는 식당 목록 출력하기", 7],
  "299310": ["연도별 대장균 크기의 편차 구하기", 7],
  // CASE over groups
  "131534": ["상품을 구매한 회원 비율 구하기", 8],
  "284528": ["연간 평가점수에 해당하는 평가 등급 및 성과금 조회하기", 8],
  // Strings, UNION, long joins
  "131529": ["카테고리 별 상품 개수 구하기", 9],
  "131536": ["재구매가 일어난 상품과 회원 리스트 구하기", 9],
  "131537": ["오프라인/온라인 판매 데이터 통합하기", 9],
  "151141": ["자동차 대여 기록 별 대여 금액 구하기", 9],
  "157339": ["특정 기간동안 대여 가능한 자동차들의 대여비용 구하기", 9],
  "164670": ["조건에 맞는 사용자 정보 조회하기", 9],
  "164671": ["조회수가 가장 많은 중고거래 게시판의 첨부파일 조회하기", 9],
  // Recursion, NTILE
  "59413": ["입양 시각 구하기(2)", 10],
  "276036": ["언어별 개발자 분류하기", 10],
  "301649": ["대장균의 크기에 따라 분류하기 2", 10],
  "301650": ["특정 세대의 대장균 찾기", 10],
  "301651": ["멸종위기의 대장균 찾기", 10],
};

/** number → [title, address, level]. Free problems only; used where 프로그래머스 has none for the topic. */
const LEETCODE: Record<string, [string, string, number]> = {
  "620": ["Not Boring Movies", "not-boring-movies", 1],
  "1148": ["Article Views I", "article-views-i", 2],
  "1527": ["Patients With a Condition", "patients-with-a-condition", 2],
  "596": ["Classes With at Least 5 Students", "classes-with-at-least-5-students", 3],
  "1050": ["Actors and Directors Who Cooperated At Least Three Times", "actors-and-directors-who-cooperated-at-least-three-times", 3],
  "2356": ["Number of Unique Subjects Taught by Each Teacher", "number-of-unique-subjects-taught-by-each-teacher", 3],
  "181": ["Employees Earning More Than Their Managers", "employees-earning-more-than-their-managers", 5],
  "577": ["Employee Bonus", "employee-bonus", 5],
  "1407": ["Top Travellers", "top-travellers", 5],
  "1978": ["Employees Whose Manager Left the Company", "employees-whose-manager-left-the-company", 6],
  "178": ["Rank Scores", "rank-scores", 7],
  "180": ["Consecutive Numbers", "consecutive-numbers", 7],
  "184": ["Department Highest Salary", "department-highest-salary", 6],
  "185": ["Department Top Three Salaries", "department-top-three-salaries", 7],
  "197": ["Rising Temperature", "rising-temperature", 7],
  "511": ["Game Play Analysis I", "game-play-analysis-i", 3],
  "1204": ["Last Person to Fit in the Bus", "last-person-to-fit-in-the-bus", 7],
  "1179": ["Reformat Department Table", "reformat-department-table", 8],
  "1193": ["Monthly Transactions I", "monthly-transactions-i", 8],
  "1211": ["Queries Quality and Percentage", "queries-quality-and-percentage", 8],
};

export function pg(id: string): PracticeLink {
  const [title, level] = PROGRAMMERS[id];
  return { site: "프로그래머스", id, title, level, url: `https://school.programmers.co.kr/learn/courses/30/lessons/${id}` };
}

export function lc(id: string): PracticeLink {
  const [title, slug, level] = LEETCODE[id];
  return { site: "LeetCode", id, title, level, url: `https://leetcode.com/problems/${slug}/` };
}
