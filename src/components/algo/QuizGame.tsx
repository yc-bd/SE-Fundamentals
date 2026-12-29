"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CRIT_COMBO, HEARTS, bossDamage, rankOf, type Rank } from "@/games/algo/gamify";
import { answerText, hashSeed, isAnswered, isChallenge, isCorrect, shuffle, type Question, type Step } from "@/games/algo/quiz";
import type { CampBoss } from "@/games/algo/camp";
import { getAlgoProgress } from "@/lib/algoStorage";
import { BugView, ChoiceView, FillView, InfoView, MatchView, OrderView, ReviewCards, WordHelp } from "./QuestionViews";

type Phase = "intro" | "answer" | "feedback" | "done" | "failed";

interface Run {
  attempt: number;
  queue: number[];
  hearts: number;
  mistakes: number;
  finished: number;
  phase: Phase;
  correct: boolean;
  choice: number | null;
  slots: number[];
  combo: number;
  best: number;
  /** Boss HP, 0–100. */
  hp: number;
  /** Damage of the last answer. */
  hit: number;
  /** Step indices answered wrong at least once in this run. */
  missed: number[];
  xp: number;
  /** Rank reached with this run's XP, when it is a new one. */
  rankUp: Rank | null;
}

export interface QuizResult {
  mistakes: number;
  bestCombo: number;
  /** Step indices answered right at the first try. */
  clean: number[];
}

export interface QuizGameProps {
  /** Seed for shuffling. */
  id: string;
  title: string;
  steps: Step[];
  boss?: CampBoss;
  headerExtra?: ReactNode;
  onMiss: (q: Question) => void;
  /** Saves the result and returns the XP gained. */
  onFinish: (r: QuizResult) => number;
  /** Main button of the result screen, read after onFinish. */
  next: () => { label: string; href: string };
  /** Replaces the default note on the result screen. */
  doneNote?: ReactNode;
}

const CHEERS = ["정답이에요!", "좋아요!", "바로 그거예요!", "잘 봤어요!"];
const cheer = (combo: number, n: number) =>
  combo >= 7 ? "멈출 수 없네요!" : combo >= 5 ? "연속 정답 행진!" : combo >= CRIT_COMBO ? "감 잡았어요!" : CHEERS[n % CHEERS.length];

const PRIMARY = "rounded-2xl border-b-4 border-amber-700 bg-amber-500 py-3 font-bold text-stone-950 hover:bg-amber-400";

/** Plays a list of steps: hearts, combo, wrong answers come back later; with `boss`, right answers take its HP down. */
export default function QuizGame({ id, title, steps, boss, headerExtra, onMiss, onFinish, next, doneNote }: QuizGameProps) {
  const fresh = (attempt: number, phase: Phase): Run => {
    const all = steps.map((_, i) => i);
    return {
      attempt,
      queue: boss ? shuffle(all, hashSeed(id) + attempt) : all,
      hearts: HEARTS,
      mistakes: 0,
      finished: 0,
      phase,
      correct: false,
      choice: null,
      slots: [],
      combo: 0,
      best: 0,
      hp: 100,
      hit: 0,
      missed: [],
      xp: 0,
      rankUp: null,
    };
  };
  const [run, setRun] = useState<Run>(() => fresh(0, boss ? "intro" : "answer"));
  const questionCount = steps.filter((s) => s.kind !== "info").length;

  const index = run.queue[0];
  const step: Step | undefined = steps[index];
  const seed = hashSeed(id) + run.attempt * 7919 + index * 31;

  /** Shuffled order of whatever the player picks from. */
  const bank = useMemo(() => {
    if (!step || step.kind === "info" || step.kind === "bug") return [];
    const size = step.kind === "choice" ? step.choices.length : step.kind === "order" ? step.lines.length : step.kind === "fill" ? step.bank.length : step.pairs.length;
    const s = shuffle(Array.from({ length: size }, (_, i) => i), seed);
    const giveaway = step.kind !== "choice" && s.length > 1 && s.every((v, i) => v === i);
    return giveaway ? [...s.slice(1), s[0]] : s;
  }, [step, seed]);

  const ready = !!step && (step.kind === "info" || isAnswered(step, run));

  const check = () => {
    if (!step || run.phase !== "answer" || !ready) return;
    if (step.kind === "info") {
      advance(true);
      return;
    }
    const ok = isCorrect(step, run);
    if (!ok) onMiss(step);
    const combo = ok ? run.combo + 1 : 0;
    const hit = ok ? bossDamage(combo, questionCount) : 0;
    setRun({
      ...run,
      phase: "feedback",
      correct: ok,
      hearts: run.hearts - (ok || isChallenge(step) ? 0 : 1),
      mistakes: run.mistakes + (ok ? 0 : 1),
      missed: ok || run.missed.includes(index) ? run.missed : [...run.missed, index],
      combo,
      best: Math.max(run.best, combo),
      hit,
      hp: Math.max(0, run.hp - hit),
    });
  };

  /** Moves past the current step; a wrong answer goes to the back of the queue. */
  const advance = (ok: boolean) => {
    const queue = ok ? run.queue.slice(1) : [...run.queue.slice(1), run.queue[0]];
    const finished = run.finished + (ok ? 1 : 0);
    if (!ok && run.hearts <= 0) {
      setRun({ ...run, phase: "failed" });
      return;
    }
    if (queue.length === 0 || (boss && run.hp <= 0)) {
      const before = rankOf(getAlgoProgress().xp);
      const clean = steps.flatMap((s, i) => (s.kind !== "info" && !run.missed.includes(i) && !queue.includes(i) ? [i] : []));
      const xp = onFinish({ mistakes: run.mistakes, bestCombo: run.best, clean });
      const after = rankOf(getAlgoProgress().xp);
      setRun({ ...run, queue, finished, phase: "done", xp, rankUp: after.level > before.level ? after : null });
      return;
    }
    setRun({ ...run, queue, finished, phase: "answer", correct: false, choice: null, slots: [], hit: 0 });
  };

  const onPrimary = () => {
    if (run.phase === "intro") setRun({ ...run, phase: "answer" });
    else if (run.phase === "feedback") advance(run.correct);
    else check();
  };

  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  const onKey = (e: KeyboardEvent) => {
    if (run.phase === "done" || run.phase === "failed") return;
    if (e.target instanceof HTMLElement && /^(BUTTON|A)$/.test(e.target.tagName) && e.key === "Enter") return;
    if (e.key === "Enter") {
      e.preventDefault();
      onPrimary();
    } else if (run.phase === "answer" && step?.kind === "choice" && /^[1-9]$/.test(e.key)) {
      const k = Number(e.key) - 1;
      if (k < bank.length) setRun((r) => ({ ...r, choice: bank[k] }));
    }
  };
  useEffect(() => {
    keyHandler.current = onKey;
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  if (steps.length === 0) return null;

  if (run.phase === "intro" && boss) {
    return (
      <Centered>
        <p className="anim-float text-8xl">{boss.icon}</p>
        <div>
          <p className="text-sm font-semibold text-rose-400">보스전</p>
          <h1 className="mt-1 text-3xl font-bold text-stone-100">{boss.name}</h1>
          <p className="mt-3 text-lg text-stone-300">“{boss.taunt}”</p>
        </div>
        <ul className="w-full space-y-1.5 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 text-left text-sm leading-6 text-stone-300">
          <li>⚔️ 정답을 맞히면 보스의 HP가 줄어요.</li>
          <li>💥 {CRIT_COMBO}번 연속 맞히면 그때부터 치명타예요.</li>
          <li>❤️ {HEARTS}번 틀리면 져요. 몇 번이든 다시 도전할 수 있어요.</li>
        </ul>
        <div className="flex w-full flex-col gap-2">
          <button type="button" onClick={onPrimary} className="rounded-2xl border-b-4 border-rose-800 bg-rose-500 py-3 font-bold text-stone-950 hover:bg-rose-400">
            전투 시작
          </button>
          <BackLink />
        </div>
      </Centered>
    );
  }

  if (run.phase === "done") {
    const accuracy = Math.round((questionCount / (questionCount + run.mistakes)) * 100);
    const to = next();
    return (
      <Centered>
        <Confetti />
        <p className="anim-pop text-7xl">{boss ? "🗡️" : run.mistakes === 0 ? "🏆" : "🎉"}</p>
        <div>
          <h1 className="text-3xl font-bold text-amber-300">{boss ? "보스를 쓰러뜨렸어요!" : run.mistakes === 0 ? "실수 없이 끝냈어요!" : "완료!"}</h1>
          <p className="mt-1 text-stone-400">{boss ? `${boss.name} · 이 구역을 정복했어요` : title}</p>
        </div>
        <div className="grid w-full grid-cols-3 gap-2">
          <Tile label="얻은 XP" value={`+${run.xp}`} tone="text-amber-300" />
          <Tile label="정확도" value={`${accuracy}%`} tone="text-emerald-400" />
          <Tile label="최고 콤보" value={`${run.best}`} tone="text-orange-400" />
        </div>
        {run.rankUp ? (
          <div className="anim-pop w-full rounded-2xl border border-amber-500 bg-amber-500/10 px-4 py-3">
            <p className="text-sm text-amber-200">등급이 올랐어요</p>
            <p className="text-xl font-bold text-amber-300">
              {run.rankUp.icon} Lv.<span className="tabular-nums">{run.rankUp.level}</span> {run.rankUp.name}
            </p>
          </div>
        ) : null}
        {doneNote ??
          (run.missed.length ? (
            <p className="text-sm text-stone-400">
              틀린 문제 <span className="tabular-nums">{run.missed.length}</span>개는{" "}
              <Link href="/dsa/rematch" className="font-semibold text-rose-300 hover:text-rose-200">
                ⚔️ 복수전
              </Link>
              에 모아 뒀어요.
            </p>
          ) : null)}
        <div className="flex w-full flex-col gap-2">
          <Link href={to.href} className={PRIMARY}>
            {to.label}
          </Link>
          {to.href === "/dsa/path" ? null : <BackLink />}
        </div>
      </Centered>
    );
  }

  if (run.phase === "failed") {
    return (
      <Centered>
        <p className="anim-pop text-7xl">{boss ? boss.icon : "💔"}</p>
        <div>
          <h1 className="text-2xl font-bold text-stone-100">{boss ? "이번엔 보스가 이겼어요" : "하트를 모두 썼어요"}</h1>
          <p className="mt-1 text-stone-400">
            {boss ? (
              <>
                남은 보스 HP는 <span className="font-semibold tabular-nums text-rose-300">{run.hp}</span>. 다음엔 문제 순서가 바뀌어요.
              </>
            ) : (
              "틀린 문제의 설명을 떠올리며 다시 해 봐요. 보기의 순서는 바뀌어요."
            )}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <button type="button" onClick={() => setRun(fresh(run.attempt + 1, "answer"))} className={PRIMARY}>
            다시 도전
          </button>
          <BackLink />
        </div>
      </Centered>
    );
  }

  if (!step) return null;
  const pct = (run.finished / steps.length) * 100;
  const feedback = run.phase === "feedback";

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pt-4 pb-72 sm:pb-52">
      <div className="flex items-center gap-3 sm:gap-4">
        <Link href="/dsa/path" className="text-xl text-stone-500 hover:text-stone-300" aria-label="그만하고 학습 경로로">
          ✕
        </Link>
        {boss ? (
          <BossBar boss={boss} hp={run.hp} hit={feedback ? run.hit : 0} crit={run.combo >= CRIT_COMBO} />
        ) : (
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-stone-800" role="progressbar" aria-label="진행" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-amber-400 transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
        )}
        <span key={run.hearts} className={`text-sm font-bold whitespace-nowrap tabular-nums text-rose-400 ${run.hearts < HEARTS ? "anim-shake" : ""}`} aria-label={`하트 ${run.hearts}개`}>
          ❤️ {run.hearts}
        </span>
        {headerExtra}
      </div>
      <p className="mt-2 h-6 text-right text-sm font-bold text-orange-400" aria-live="polite">
        {run.combo >= 2 ? (
          <span key={run.combo} className="anim-pop inline-block">
            🔥 <span className="tabular-nums">{run.combo}</span> 콤보{boss && run.combo >= CRIT_COMBO ? " · 치명타" : ""}
          </span>
        ) : null}
      </p>

      <div className={`mt-2 flex-1 ${feedback && !run.correct ? "anim-shake" : ""}`}>
        {step.kind === "info" ? <InfoView step={step} /> : null}
        {step.kind === "choice" ? (
          <ChoiceView step={step} order={bank} picked={run.choice} reveal={feedback} onPick={(choice) => !feedback && setRun({ ...run, choice })} />
        ) : null}
        {step.kind === "bug" ? <BugView step={step} picked={run.choice} reveal={feedback} onPick={(choice) => setRun({ ...run, choice })} /> : null}
        {step.kind === "order" ? <OrderView step={step} bank={bank} picked={run.slots} locked={feedback} onChange={(slots) => setRun({ ...run, slots })} /> : null}
        {step.kind === "fill" ? <FillView step={step} bank={bank} slots={run.slots} reveal={feedback} onChange={(slots) => setRun({ ...run, slots })} /> : null}
        {step.kind === "match" ? <MatchView step={step} bank={bank} slots={run.slots} reveal={feedback} onChange={(slots) => setRun({ ...run, slots })} /> : null}
        {/* Closed again on the next step. */}
        <div key={`${index}:${run.attempt}`}>
          <ReviewCards steps={steps} before={index} />
          <WordHelp step={step} />
        </div>
      </div>

      <Footer feedback={feedback} correct={run.correct} cheer={cheer(run.combo, run.finished)} step={step} ready={ready} onPrimary={onPrimary} />
    </main>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <main className="relative mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 overflow-hidden px-4 py-10 text-center">{children}</main>;
}

function BackLink() {
  return (
    <Link href="/dsa/path" className="py-2 text-sm text-stone-400 hover:text-stone-200">
      학습 경로로
    </Link>
  );
}

function BossBar({ boss, hp, hit, crit }: { boss: CampBoss; hp: number; hit: number; crit: boolean }) {
  return (
    <div className="relative flex min-w-0 flex-1 items-center gap-2">
      <span className={`text-3xl ${hit ? "anim-shake" : ""}`} aria-hidden>
        {boss.icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-2 text-xs text-stone-400">
          <span className="truncate">{boss.name}</span>
          <span className="tabular-nums">HP {hp}</span>
        </div>
        <div className="mt-1 h-3 overflow-hidden rounded-full bg-stone-800" role="progressbar" aria-label="보스 HP" aria-valuenow={hp} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-rose-500 transition-[width] duration-500" style={{ width: `${hp}%` }} />
        </div>
      </div>
      {hit ? (
        <span className={`anim-rise pointer-events-none absolute top-9 left-1 font-bold tabular-nums ${crit ? "text-xl text-orange-300" : "text-rose-300"}`}>
          {crit ? "💥 " : ""}-{hit}
        </span>
      ) : null}
    </div>
  );
}

const BITS = ["🎉", "⭐", "✨", "🎊", "💫"];
function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="anim-fall absolute -top-8 text-xl" style={{ left: `${(i * 37 + 5) % 96}%`, animationDelay: `${(i % 7) * 0.12}s` }}>
          {BITS[i % BITS.length]}
        </span>
      ))}
    </div>
  );
}

function Tile({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-stone-800 bg-stone-900 px-2 py-3">
      <div className="text-xs text-stone-500">{label}</div>
      <div className={`mt-1 text-xl font-bold tabular-nums ${tone}`}>{value}</div>
    </div>
  );
}

function Footer({ feedback, correct, cheer, step, ready, onPrimary }: { feedback: boolean; correct: boolean; cheer: string; step: Step; ready: boolean; onPrimary: () => void }) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-20 border-t ${
        feedback ? (correct ? "border-emerald-800 bg-emerald-950" : "border-rose-900 bg-rose-950") : "border-stone-800 bg-stone-950"
      }`}
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-h-48 min-w-0 flex-1 overflow-y-auto" aria-live="polite">
          {feedback && step.kind !== "info" ? (
            <>
              <p className={`text-lg font-bold ${correct ? "text-emerald-300" : "text-rose-300"}`}>{correct ? cheer : "괜찮아요. 설명을 읽으면 잠시 뒤에 다시 나와요"}</p>
              {correct || step.kind === "match" ? null : step.kind === "choice" ? (
                <p className="text-sm text-rose-100">정답: {answerText(step)}</p>
              ) : (
                <pre className="mt-1 overflow-x-auto font-mono text-xs leading-5 whitespace-pre text-rose-100">{answerText(step)}</pre>
              )}
              {step.kind === "order" && step.notes?.some(Boolean) ? (
                <ol className="mt-1 space-y-1.5 text-xs leading-5 text-stone-200">
                  {step.lines.map((l, i) => (
                    <li key={i}>
                      <code className="block overflow-x-auto font-mono whitespace-pre text-amber-100">{l}</code>
                      <span className="text-stone-300">↳ {step.notes![i]}</span>
                    </li>
                  ))}
                </ol>
              ) : null}
              {step.why ? <p className={`mt-1 text-sm leading-6 ${correct ? "text-emerald-100/80" : "text-rose-100/80"}`}>{step.why}</p> : null}
            </>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onPrimary}
          disabled={!feedback && !ready}
          className={`shrink-0 rounded-2xl border-b-4 px-8 py-3 font-bold disabled:cursor-not-allowed disabled:border-stone-800 disabled:bg-stone-800 disabled:text-stone-500 ${
            feedback
              ? correct
                ? "border-emerald-800 bg-emerald-500 text-stone-950 hover:bg-emerald-400"
                : "border-rose-800 bg-rose-500 text-stone-950 hover:bg-rose-400"
              : "border-amber-700 bg-amber-500 text-stone-950 hover:bg-amber-400"
          }`}
        >
          {feedback || step.kind === "info" ? "계속" : "확인"}
        </button>
      </div>
    </div>
  );
}
