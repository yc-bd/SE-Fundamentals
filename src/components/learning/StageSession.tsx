import { useEffect, useRef, useState } from "react";
import { isCorrect } from "@/games/learning/quiz";
import { difficultyLabels } from "@/games/learning/types";
import type { Answer, Question, Stage, TrackId } from "@/games/learning/types";
import { clearLearningStage, recordLearningAnswer } from "@/lib/learningStorage";
import { primaryButton, QuestionControls } from "./QuestionControls";
import StageLesson from "./StageLesson";

const typeLabels = {
  scenario: "상황 선택",
  "true-false": "O/X 빠른 판단",
  order: "순서 조립",
  match: "짝 맞추기",
};

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}
      className="h-2.5 overflow-hidden rounded-full bg-stone-800">
      <div className="h-full rounded-full bg-amber-400 motion-safe:transition-[width]"
        style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}

type Props = {
  trackId: TrackId;
  stage: Stage;
  next?: Stage;
  streak: number;
  onNext: (id: string) => void;
  onExit: () => void;
};

export default function StageSession({ trackId, stage, next, streak, onNext, onExit }: Props) {
  const [phase, setPhase] = useState<"lesson" | "quiz" | "complete">("lesson");
  const [queue, setQueue] = useState(() => stage.questions.map((question) => ({ question, review: false })));
  const [turn, setTurn] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ answer: Answer; correct: boolean } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const current = queue[0];
  const total = stage.questions.length;
  const solved = total - queue.length + (feedback?.correct ? 1 : 0);

  useEffect(() => { heading.current?.focus(); }, [phase, turn]);
  useEffect(() => {
    if (feedback) feedbackHeading.current?.focus();
  }, [feedback]);

  function submit(answer: Answer) {
    if (feedback || !current) return;
    const correct = isCorrect(current.question, answer);
    recordLearningAnswer(trackId, stage.id, current.question.id, correct);
    if (!correct) setMistakes((count) => count + 1);
    setFeedback({ answer, correct });
  }

  function advance() {
    if (!feedback || !current) return;
    const pending = queue.slice(1);
    if (!feedback.correct) pending.push({ ...current, review: true });
    setQueue(pending);
    setFeedback(null);
    if (pending.length === 0) {
      clearLearningStage(trackId, stage.id);
      setPhase("complete");
    } else {
      setTurn((value) => value + 1);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <button type="button" onClick={onExit}
        className="min-h-11 rounded-lg px-2 text-sm font-semibold text-stone-300 hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400">
        ← 스테이지 맵
      </button>

      {phase === "lesson" && (
        <section className="space-y-5 rounded-2xl border border-amber-800/60 bg-gradient-to-br from-amber-950/30 to-stone-900 p-5 sm:p-8">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-amber-300">개념 설명 · {difficultyLabels[stage.difficulty]}</p>
            <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold text-stone-100 outline-none sm:text-3xl">{stage.title}</h2>
            <p className="text-base leading-relaxed text-stone-200">{stage.summary}</p>
          </div>
          <StageLesson lesson={stage.lesson} />
          <button type="button" className={`${primaryButton} w-full sm:w-auto`} onClick={() => setPhase("quiz")}>
            이해 확인 문제 풀기 · {total}문제
          </button>
        </section>
      )}

      {phase === "quiz" && current && (
        <>
          <section aria-label="퀴즈 진행 상태" className="space-y-2 rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
              <span className="font-medium text-stone-200">{stage.title} · {solved}/{total}</span>
              <span className="tabular-nums text-stone-300">실수 {mistakes} · <span className="text-amber-300">연속 정답 {streak}</span></span>
            </div>
            <ProgressBar value={solved} max={total} label="스테이지 정답 진행률" />
          </section>
          <section className="space-y-4 rounded-2xl border border-stone-800 bg-stone-900/70 p-4 sm:p-6">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-amber-300">
                {current.review && "오답 복습 · "}{typeLabels[current.question.type]} · {difficultyLabels[current.question.difficulty]}
              </p>
              <h2 ref={heading} tabIndex={-1} className="text-lg font-semibold leading-relaxed text-stone-100 outline-none sm:text-xl">
                {current.question.prompt}
              </h2>
            </div>
            <details key={`lesson-${turn}`} className="rounded-xl border border-stone-700 bg-stone-950/45">
              <summary className="min-h-11 cursor-pointer rounded-xl px-3 py-2.5 text-sm font-semibold leading-6 text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400">
                개념과 예시 다시 보기
              </summary>
              <div className="space-y-3 px-3 pb-3">
                <p className="text-sm leading-relaxed text-stone-200">{stage.summary}</p>
                <StageLesson lesson={stage.lesson} />
              </div>
            </details>
            <QuestionControls key={turn} question={current.question} submitted={feedback?.answer ?? null} submit={submit} />
          </section>
          {feedback && (
            <section className={`space-y-3 rounded-2xl border p-4 sm:p-5 ${feedback.correct
              ? "border-emerald-700/70 bg-emerald-950/40" : "border-rose-800 bg-rose-950/35"}`}>
              <div>
                <h3 ref={feedbackHeading} tabIndex={-1}
                  className={`font-bold outline-none ${feedback.correct ? "text-emerald-200" : "text-rose-200"}`}>
                  {feedback.correct ? "✓ 정답이에요" : "✕ 아쉬워요. 이 문제는 다시 나와요"}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-200">{current.question.explanation}</p>
              </div>
              {!feedback.correct && <CompositeSolution question={current.question} />}
              <button type="button" className={`${primaryButton} w-full sm:w-auto`} onClick={advance}>
                {solved === total ? "스테이지 클리어" : "계속하기"}
              </button>
            </section>
          )}
        </>
      )}

      {phase === "complete" && (
        <section className="space-y-5 rounded-2xl border border-emerald-800 bg-gradient-to-br from-emerald-950/40 to-stone-900 p-5 sm:p-8">
          <div className="space-y-2">
            <p className="font-semibold text-emerald-300">✓ {next ? "스테이지 클리어" : "트랙 클리어"}</p>
            <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold text-stone-100 outline-none">{stage.title}</h2>
            <p className="text-sm leading-relaxed text-stone-300">
              {mistakes ? `오답을 복습해 ${total}문제를 모두 해결했어요.` : `${total}문제를 한 번에 모두 맞혔어요.`}
            </p>
          </div>
          {next ? <button type="button" className={`${primaryButton} w-full sm:w-auto`} onClick={() => onNext(next.id)}>
            다음 단계 · {next.title}
          </button> : <button type="button" className={`${primaryButton} w-full sm:w-auto`} onClick={onExit}>맵으로 돌아가기</button>}
        </section>
      )}
    </div>
  );
}

function CompositeSolution({ question }: { question: Question }) {
  if (question.type === "order") {
    return (
      <div className="text-sm text-stone-200">
        <p className="font-semibold text-rose-100">정답 순서</p>
        <ol className="mt-1 list-decimal space-y-0.5 pl-5">
          {question.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </div>
    );
  }
  if (question.type === "match") {
    return (
      <div className="text-sm text-stone-200">
        <p className="font-semibold text-rose-100">올바른 연결</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {question.pairs.map(([label, value]) => <li key={label}>{label} ↔ {value}</li>)}
        </ul>
      </div>
    );
  }
  return null;
}
