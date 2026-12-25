/** Gamification rules: XP amounts, daily stats, streak and daily quests (pure). */

export interface DayStats {
  xp: number;
  /** Lessons finished that day (quiz, practice, solved problem). */
  lessons: number;
  /** Quizzes finished without a mistake. */
  perfect: number;
}

export const XP = {
  quiz: 10,
  perfectBonus: 5,
  /** Replaying a finished quiz. */
  repeat: 5,
  practice: 10,
  /** Bank problem that is a step of the path. */
  drill: 20,
  /** Level 0 mission. */
  mission: 20,
  /** Level 0 boss beaten for the first time. */
  boss: 30,
  /** Per question settled in a rematch (복수전). */
  rematch: 2,
  sheet: 5,
  solve: (level: number) => 10 + 2 * level,
  /** Gomoku course stage cleared for the first time. */
  gomokuStage: 20,
};

export const GOALS = [
  { xp: 20, label: "가볍게", desc: "하루 5분" },
  { xp: 30, label: "보통", desc: "하루 10분" },
  { xp: 50, label: "진지하게", desc: "하루 20분" },
] as const;

export const DEFAULT_GOAL = 30;

export const HEARTS = 3;

/** Correct answers in a row that turn hits on a boss into critical hits. */
export const CRIT_COMBO = 3;

/** Damage of one right answer. A boss has 100 HP and `questions` questions; all of them always suffice, crits finish sooner. */
export const bossDamage = (combo: number, questions: number) => Math.ceil((100 / questions) * (combo >= CRIT_COMBO ? 1.25 : 1));

/** Extra XP for the longest combo of a first clear. */
export const comboBonus = (best: number) => (best >= 7 ? 5 : best >= 5 ? 3 : 0);

export interface Rank {
  level: number;
  name: string;
  icon: string;
  /** XP where this rank starts, and where the next one does (null at the top). */
  from: number;
  next: number | null;
}

const RANKS: [number, string, string][] = [
  [0, "새내기", "🥚"],
  [60, "견습생", "🐣"],
  [150, "탐험가", "🧭"],
  [300, "사냥꾼", "🏹"],
  [550, "기사", "⚔️"],
  [900, "마법사", "🔮"],
  [1400, "대장장이", "⚒️"],
  [2000, "현자", "📜"],
  [2800, "용 사냥꾼", "🐉"],
  [4000, "마에스트로", "👑"],
];

/** Rank for a total XP (derived, never stored). */
export function rankOf(xp: number): Rank {
  let i = RANKS.length - 1;
  while (i > 0 && xp < RANKS[i][0]) i--;
  const [from, name, icon] = RANKS[i];
  return { level: i + 1, name, icon, from, next: RANKS[i + 1]?.[0] ?? null };
}

export interface Badge {
  icon: string;
  name: string;
  how: string;
  earned: boolean;
}

/** Trophies, all derived from stored progress so there is nothing extra to save or sync. */
export function badges(p: { solved: readonly string[]; trainSolved?: readonly string[]; basics: readonly string[]; lessons: readonly string[]; days: Record<string, DayStats> }): Badge[] {
  const beat = (id: string) => p.lessons.includes(id);
  const train = p.trainSolved ?? [];
  const totalSolved = p.solved.length + train.length;
  const perfect = Object.values(p.days).reduce((n, d) => n + d.perfect, 0);
  const longest = longestStreak(p.days);
  return [
    { icon: "👻", name: "유령 퇴치", how: "함정의 숲 보스 잡기", earned: beat("b1") },
    { icon: "🗿", name: "골렘 격파", how: "도구 대장간 보스 잡기", earned: beat("b2") },
    { icon: "🐂", name: "미궁 탈출", how: "미궁 보스 잡기", earned: beat("b3") },
    { icon: "😈", name: "시간의 주인", how: "시간의 탑 보스 잡기", earned: beat("b4") },
    { icon: "🗝️", name: "해시 마스터", how: "1장 배열 · 해시 보스 정복", earned: train.includes("longest-consecutive") },
    { icon: "🔍", name: "탐색가", how: "5장 이분 탐색 보스 정복", earned: train.includes("stepping-stones") },
    { icon: "🗺️", name: "미로 정복자", how: "7장 그래프 보스 정복", earned: train.includes("rotting-oranges") },
    { icon: "⚡", name: "DP 돌파", how: "9장 동적 계획법 보스 정복", earned: train.includes("lcs") },
    { icon: "👑", name: "마에스트로 준비", how: "11장 국내 코테 구현 보스 정복", earned: train.includes("snake") },
    { icon: "🛠️", name: "손으로 증명", how: "1단계 실전 미션 4개 통과", earned: ["p0-1", "p0-2", "p0-3", "p0-4"].every((id) => p.basics.includes(id)) },
    { icon: "💎", name: "무결점", how: "실수 없이 퀴즈 5번", earned: perfect >= 5 },
    { icon: "🔥", name: "사흘의 불꽃", how: "3일 연속 학습", earned: longest >= 3 },
    { icon: "🌋", name: "일주일의 화산", how: "7일 연속 학습", earned: longest >= 7 },
    { icon: "🎯", name: "첫 정답", how: "코딩테스트 문제 1개 해결", earned: totalSolved >= 1 },
    { icon: "🏅", name: "열 문제 돌파", how: "코딩테스트 문제 10개 해결", earned: totalSolved >= 10 },
  ];
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function prevDay(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

/**
 * Consecutive days with XP. Today counts once it has XP; until then the
 * streak from yesterday is still alive (shown, not yet extended).
 */
export function streak(days: Record<string, DayStats>, today: string = dayKey()): { count: number; today: boolean } {
  const doneToday = (days[today]?.xp ?? 0) > 0;
  let key = doneToday ? today : prevDay(today);
  let count = 0;
  while ((days[key]?.xp ?? 0) > 0) {
    count++;
    key = prevDay(key);
  }
  return { count, today: doneToday };
}

/** Longest run of days with XP, ever. */
export function longestStreak(days: Record<string, DayStats>): number {
  let best = 0;
  let run = 0;
  let last = "";
  for (const key of Object.keys(days).filter((k) => days[k].xp > 0).sort()) {
    run = last && prevDay(key) === last ? run + 1 : 1;
    last = key;
    best = Math.max(best, run);
  }
  return best;
}

export interface Quest {
  label: string;
  value: number;
  target: number;
}

export function dailyQuests(day: DayStats | undefined, goal: number): Quest[] {
  return [
    { label: `${goal} XP 얻기`, value: day?.xp ?? 0, target: goal },
    { label: "레슨 2개 끝내기", value: day?.lessons ?? 0, target: 2 },
    { label: "실수 없이 퀴즈 1개", value: day?.perfect ?? 0, target: 1 },
  ];
}

export function addDay(days: Record<string, DayStats>, key: string, xp: number, lesson: boolean, perfect: boolean) {
  const d = days[key] ?? { xp: 0, lessons: 0, perfect: 0 };
  return {
    ...days,
    [key]: { xp: d.xp + xp, lessons: d.lessons + (lesson ? 1 : 0), perfect: d.perfect + (perfect ? 1 : 0) },
  };
}
