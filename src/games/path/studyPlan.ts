/**
 * Pure study plan schedules for the DSA (0~11장) and SQL (Lv.1~10) tracks.
 * No React or browser dependencies.
 */

export type StudyTrack = "dsa" | "sql";
export type StudyWeeks = 4 | 6 | 8 | 12;

export interface StudyPlanOption {
  weeks: StudyWeeks;
  totalDaily: string;
  dsaDaily: string;
  sqlDaily: string;
  label: string;
}

export interface StudyUnit {
  unit: string;
  check: string;
}

export interface WeeklyRow {
  week: number;
  range: string;
  check: string;
}

export const STUDY_PLANS: readonly StudyPlanOption[] = [
  { weeks: 4, totalDaily: "6h+", dsaDaily: "4.5h", sqlDaily: "1.5h", label: "단기 몰입" },
  { weeks: 6, totalDaily: "4h+", dsaDaily: "3h", sqlDaily: "1h", label: "집중 과정" },
  { weeks: 8, totalDaily: "3h+", dsaDaily: "2h", sqlDaily: "1h", label: "표준 권장" },
  { weeks: 12, totalDaily: "2h+", dsaDaily: "1.5h", sqlDaily: "0.5h", label: "여유 병행" },
];

export const DSA_UNITS: readonly StudyUnit[] = [
  { unit: "0장 파이썬 문법 · 던전 (5분 번역 · 손코딩 · 보스)", check: "문법 · 보스" },
  { unit: "1장 배열 · 해시 & 2장 투 포인터", check: "연습 4문제" },
  { unit: "3장 슬라이딩 윈도우 & 4장 스택", check: "중간 점검" },
  { unit: "5장 이분 탐색 & 6장 힙", check: "보통 테스트" },
  { unit: "7장 그래프 · DFS/BFS", check: "연습 4문제" },
  { unit: "8장 백트래킹", check: "어려움 테스트" },
  { unit: "9장 동적 계획법 (1D · 2D DP)", check: "연습 5문제" },
  { unit: "10장 그리디 & 11장 국내 코테 특화 · 구현", check: "실전 모의고사" },
];

export const SQL_UNITS: readonly StudyUnit[] = [
  { unit: "Lv.1~2 SELECT · WHERE · 정렬 · NULL", check: "기초 확인" },
  { unit: "Lv.3~4 집계 · GROUP BY · HAVING", check: "연습 6문제" },
  { unit: "Lv.5 JOIN · Self JOIN · Outer JOIN", check: "중간 코테" },
  { unit: "Lv.6~7 서브쿼리 · CTE · 날짜/문자열", check: "연습 6문제" },
  { unit: "Lv.8 윈도우 함수 (RANK · LAG · 누적)", check: "코테 유형" },
  { unit: "Lv.9~10 복합 쿼리 · 실전 모의고사", check: "모의고사 2회" },
];

export function unitsForTrack(track: StudyTrack): readonly StudyUnit[] {
  return track === "sql" ? SQL_UNITS : DSA_UNITS;
}

export function planForWeeks(weeks: StudyWeeks): StudyPlanOption {
  return STUDY_PLANS.find((p) => p.weeks === weeks) ?? STUDY_PLANS[2];
}

export function trackDailyHours(plan: StudyPlanOption, track: StudyTrack): string {
  return track === "sql" ? plan.sqlDaily : plan.dsaDaily;
}

export function splitIntoWeeks(
  units: readonly StudyUnit[],
  weeks: StudyWeeks,
  track?: StudyTrack,
): WeeklyRow[] {
  if (track === "sql" && weeks === 6 && units.length === 6) {
    return [
      { week: 1, range: units[0].unit, check: units[0].check },
      { week: 2, range: units[1].unit, check: units[1].check },
      { week: 3, range: units[2].unit, check: units[2].check },
      { week: 4, range: units[3].unit, check: units[3].check },
      { week: 5, range: `${units[4].unit} · ${units[5].unit}`, check: units[5].check },
      { week: 6, range: "SQL 전체 복습 · 오답 정리 · 실전 모의고사", check: "최종 복습" },
    ];
  }

  if (weeks <= units.length) {
    const buckets: StudyUnit[][] = Array.from({ length: weeks }, () => []);
    for (let i = 0; i < units.length; i++) {
      buckets[Math.floor((i * weeks) / units.length)].push(units[i]);
    }
    return buckets.map((items, w) => ({
      week: w + 1,
      range: items.map((item) => item.unit).join(" · "),
      check: items[items.length - 1]?.check ?? "",
    }));
  }

  const rows: WeeklyRow[] = [];
  for (let w = 0; w < weeks; w++) {
    const i = Math.floor((w * units.length) / weeks);
    const isReview = w > 0 && Math.floor(((w - 1) * units.length) / weeks) === i;
    const u = units[i];
    rows.push({
      week: w + 1,
      range: isReview ? `${u.unit} (복습 · 유형 응용)` : u.unit,
      check: isReview ? "오답 · 모의" : u.check,
    });
  }
  return rows;
}
