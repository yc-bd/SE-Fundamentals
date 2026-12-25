"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const rounds = [
  [118667, 150368, 258711, 118668, 276035],
  [92341, 64064, 12971, 67259, 273712],
];
const duration = 120 * 60 * 1000;
const key = "mixed-rehearsal-v1";
type Attempt = { round: number; deadline: number; solved: number[]; finished: boolean };
const button = "rounded-lg border border-amber-600 px-4 py-2 text-amber-200 hover:bg-amber-950";

function restore(): Attempt | null {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (data && rounds[data.round] && Number.isFinite(data.deadline) && Array.isArray(data.solved)
      && data.solved.every((id: number) => rounds[data.round].includes(id)) && typeof data.finished === "boolean") return data;
  } catch { /* Storage may be disabled. */ }
  return null;
}

export default function Rehearsal() {
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const init = window.setTimeout(() => {
      setAttempt(restore());
      setNow(Date.now());
    }, 0);
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => { clearTimeout(init); clearInterval(tick); };
  }, []);

  function save(next: Attempt) {
    setAttempt(next);
    try { sessionStorage.setItem(key, JSON.stringify(next)); } catch { /* Continue in memory. */ }
  }
  const seconds = attempt ? Math.max(0, Math.ceil((attempt.deadline - now) / 1000)) : 0;
  const over = attempt && (attempt.finished || seconds === 0);
  return (
    <main className="mx-auto grid w-full max-w-2xl gap-5 px-5 py-10 text-stone-100">
      <nav className="flex gap-5 text-amber-300"><Link href="/dsa">알고리즘-수련</Link><Link href="/sql">SQL 수련</Link></nav>
      <h1 className="text-3xl font-bold">2차 대비 혼합 보스전</h1>
      <p>120분 동안 알고리즘 4문제와 SQL 1문제를 원하는 순서로 풀어보세요. 프로그래머스에서 힌트 없이 제출하고, 정답 판정을 받으면 이 탭에 표시하세요.</p>
      {(!attempt || over) && now > 0 && <div className="flex gap-3">{rounds.map((_, i) =>
        <button key={i} className={button} onClick={() => {
          const start = Date.now();
          setNow(start);
          save({ round: i, deadline: start + duration, solved: [], finished: false });
        }}>{i + 1}회차 시작</button>)}</div>}
      {attempt && <section className="grid gap-4 rounded-xl border border-stone-700 p-5">
        <h2 className="text-xl font-bold">{attempt.round + 1}회차 · {over ? "종료" : `남은 시간 ${Math.floor(seconds / 60)}분 ${seconds % 60}초`}</h2>
        <p>정답 기록 {attempt.solved.length} / 5</p>
        {rounds[attempt.round].map((id, i) => <div key={id} className="flex justify-between gap-3">
          <a className="text-amber-300 underline" target="_blank" rel="noreferrer" href={`https://school.programmers.co.kr/learn/courses/30/lessons/${id}?language=${i === 4 ? "mysql" : "python3"}`}>{i === 4 ? "SQL" : `알고리즘 ${i + 1}`} 열기 ↗</a>
          <label><input type="checkbox" disabled={Boolean(over)} checked={attempt.solved.includes(id)} onChange={e => {
            if (Date.now() >= attempt.deadline) return;
            save({ ...attempt, solved: e.target.checked ? [...attempt.solved, id] : attempt.solved.filter(n => n !== id) });
          }} /> 정답</label>
        </div>)}
        {over ? <p>풀지 못한 문제를 다시 열어 첫 접근과 막힌 조건을 복기하세요. 처음 보는 회차의 기록으로 시간 배분을 점검하세요.</p> :
          <button className={button} onClick={() => save({ ...attempt, finished: true })}>이번 회차 종료</button>}
      </section>}
    </main>
  );
}
