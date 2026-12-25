/**
 * One-time start value for records from before `outsideSolved` existed. The
 * site's owner had finished SQL levels 1 and 2 with their 프로그래머스 links
 * (all but 164673, a JOIN problem that did not belong there), so exactly that
 * state starts with those links ticked. Any other record starts empty.
 */
const SQL_LEVELS_1_2 = ["1-1", "1-2", "1-3", "1-4", "2-1", "2-2", "2-3", "2-4"];
const THEIR_LINKS = [59036, 59037, 59039, 59407, 59046, 59405, 131535, 132201, 59404, 59408, 59047, 132203];
export function firstOutsideSolved(sqlSolved: readonly string[] = []): string[] {
  const old = sqlSolved.length === SQL_LEVELS_1_2.length && SQL_LEVELS_1_2.every((id) => sqlSolved.includes(id));
  return old ? THEIR_LINKS.map((id) => `https://school.programmers.co.kr/learn/courses/30/lessons/${id}`) : [];
}
