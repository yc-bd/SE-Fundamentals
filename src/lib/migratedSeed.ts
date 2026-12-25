import type { AlgoProgress } from "./algoStorage";

/**
 * Recovered SQL Level 1–2 progress & favorites migrated from the owner's
 * previous Classic Game Gym session (cgg-sync), applied only when the browser
 * has no saved progress yet. All subsequent edits persist in localStorage
 * automatically across future site updates.
 */
export const MIGRATED_SEED: Partial<AlgoProgress> = {
  sqlSolved: ["1-1", "1-2", "1-3", "1-4", "1-5", "2-1", "2-2", "2-3", "2-4", "2-5", "2-6"],
  sqlDialect: "mysql",
  sqlDrafts: {
    "1-1": "SELECT MEMBER_ID, NAME\nFROM MEMBERS\nWHERE city = '서울'\nORDER BY MEMBER_ID;\n",
    "1-2": "SELECT MEMBER_ID, NAME, CITY\nFROM MEMBERS\nWHERE PHONE IS NULL\nORDER BY MEMBER_ID;\n",
    "1-4": "SELECT MEMBER_ID, NAME, BIRTH_YEAR\nFROM MEMBERS\nWHERE (BIRTH_YEAR >= 1995 AND GENDER = 'F') AND PHONE IS NOT NULL\nORDER BY BIRTH_YEAR DESC, MEMBER_ID;",
    "2-1": "SELECT BOOK_ID, TITLE, PRICE\nFROM BOOKS\nORDER BY PRICE DESC, BOOK_ID\nLIMIT 3;",
    "2-2": "SELECT DISTINCT CITY\nFROM MEMBERS\nORDER BY CITY;",
    "2-4": "SELECT BOOK_ID, TITLE, PUBLISHED_AT, PRICE\nFROM BOOKS\nWHERE CATEGORY = 'IT' AND (TITLE LIKE '%데이터%' OR TITLE LIKE '%SQL%' OR TITLE LIKE '%파이썬%') AND\n  PUBLISHED_AT >= '2015-01-01'\nORDER BY PRICE DESC, BOOK_ID \nLIMIT 5;",
    "2-5": "SELECT BOOK_ID, TITLE, PUBLISHED_AT\nFROM BOOKS\nORDER BY PUBLISHED_AT DESC, BOOK_ID\nLIMIT 5, 5;",
  },
  sqlRevealed: { "1-3": 1, "1-4": 3, "2-4": 3, "2-6": 3 },
  outsideSolved: [
    "https://school.programmers.co.kr/learn/courses/30/lessons/59036",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59037",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59039",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59407",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59046",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59405",
    "https://school.programmers.co.kr/learn/courses/30/lessons/131535",
    "https://school.programmers.co.kr/learn/courses/30/lessons/132201",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59404",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59408",
    "https://school.programmers.co.kr/learn/courses/30/lessons/59047",
    "https://school.programmers.co.kr/learn/courses/30/lessons/132203",
    "https://leetcode.com/problems/not-boring-movies/",
    "https://school.programmers.co.kr/learn/courses/30/lessons/298517",
    "https://leetcode.com/problems/patients-with-a-condition/",
  ],
  favorites: [
    { href: "/sql/2-6", title: "이름 두 번째 글자 찾기", track: "sql", label: "SQL 2-6", note: "", at: 1798165921322 },
    { href: "/sql/1-5", title: "할인가 계산하기", track: "sql", label: "SQL 1-5", note: "", at: 1798160681376 },
    { href: "/sql/2-4", title: "최근 IT 책 상위 5권", track: "sql", label: "SQL 2-4", note: "", at: 1797917709109 },
    { href: "https://school.programmers.co.kr/learn/courses/30/lessons/132201", title: "12세 이하인 여자 환자 목록 출력하기", track: "sql", label: "프로그래머스 132201", note: "", at: 1797827948651 },
  ],
};
