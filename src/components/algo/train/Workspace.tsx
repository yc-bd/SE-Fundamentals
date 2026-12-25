"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { getTopic, nextTrain, topicHref, trainHref, type Problem, type Topic } from "@/games/algo/data/curriculum";
import { dayKey } from "@/games/algo/gamify";
import type { SolveResult } from "@/games/algo/review";
import { completeTopicLearn, saveDraft, saveTrainWork, trainDraftKey, trainWorkOf, type AlgoProgress } from "@/lib/algoStorage";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { Pre } from "../JudgeUI";
import { Columns, TopicList, type Pane } from "./Columns";
import LessonCards, { Block, Bullets } from "./LessonCards";
import LineByLineCode from "./LineByLineCode";
import NoteForm from "./NoteForm";
import SolvePane from "./SolvePane";
import { pauseTimer, startTimer } from "./TimerBar";
import TopicVizPanel from "./TopicVizPanel";
import { Badges, NextButton, OriginalLinks, youtubeUrl } from "./bits";

type Step = "learn" | "plan" | "solve" | "note";
const STEPS: { id: Step; label: string; write: string }[] = [
  { id: "learn", label: "개념", write: "시각화" },
  { id: "plan", label: "의사코드", write: "의사코드" },
  { id: "solve", label: "풀기", write: "코드" },
  { id: "note", label: "정리", write: "노트" },
];

/** `TrainWork.hints` once the answer was shown (1-3 are the hints). */
const ANSWER = 4;

const isDue = (p: AlgoProgress, id: string) => {
  const due = p.reviewNotes[id]?.due;
  return !!due && due <= dayKey();
};

/** Where to go on: a fresh or due problem starts with the plan, one in progress with the code, a solved one without a note with the note. */
export function firstStep(p: AlgoProgress, id: string): Step {
  if (isDue(p, id)) return "plan";
  if (p.trainSolved.includes(id)) return p.reviewNotes[id] ? "solve" : "note";
  return p.drafts[trainDraftKey(id)] !== undefined || trainWorkOf(p, id).plan ? "solve" : "plan";
}

/** The four steps of one problem. Code, plan and hints live here, so switching steps loses nothing. */
export default function Workspace({ topic, problem, progress, first, onRestart }: { topic: Topic; problem: Problem; progress: AlgoProgress; first: Step; onRestart: () => void }) {
  const id = problem.id;
  const draftKey = trainDraftKey(id);
  const work = trainWorkOf(progress, id);
  const solved = progress.trainSolved.includes(id);
  const due = isDue(progress, id);
  const [step, setStepOnly] = useState<Step>(first);
  const [pane, setPane] = useState<Pane>("read");
  const [code, setCode] = useState(progress.drafts[draftKey] ?? problem.starter);
  // Result of this sitting, offered in the note form until it is saved.
  const [suggested, setSuggested] = useState<SolveResult | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);

  const setStep = (s: Step) => {
    setStepOnly(s);
    setPane("read");
  };
  const onCode = (next: string) => {
    setCode(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveDraft(draftKey, next), 400);
  };
  const goSolve = () => {
    if (progress.trainTimer?.id !== id && (!solved || due)) startTimer(id);
    setStep("solve");
    setPane("write");
  };
  const showAnswer = () => {
    pauseTimer(progress.trainTimer, id);
    saveTrainWork(id, { hints: ANSWER });
    setSuggested("stuck");
    setStep("note");
  };
  const restart = () => {
    if (code !== problem.starter && !window.confirm("이 문제의 코드, 의사코드, 힌트 기록을 지우고 처음부터 풀까요? 4줄 정리는 남아요.")) return;
    window.clearTimeout(saveTimer.current);
    onRestart();
  };

  const at = STEPS.findIndex((s) => s.id === step);
  const reading: Record<Step, () => ReactNode> = {
    learn: () => (
      <div className="space-y-6">
        <LessonCards topic={topic} solvedMore={progress.mockSolved} solvedLessons={progress.lessons} />
        <NextButton
          onClick={() => {
            completeTopicLearn(topic.id);
            setStep("plan");
          }}
        >
          개념 완료 (+10 XP) · 실전 문제 도전: {problem.title}
        </NextButton>
      </div>
    ),
    plan: () => (
      <Statement problem={problem}>
        <button type="button" onClick={() => setPane("write")} className="w-full rounded-xl bg-amber-500 py-2.5 font-semibold text-stone-950 lg:hidden">
          의사코드 적기
        </button>
      </Statement>
    ),
    solve: () => (
      <Statement problem={problem}>
        <Hints problem={problem} opened={work.hints} onOpen={(n) => saveTrainWork(id, { hints: n })} onAnswer={showAnswer} />
      </Statement>
    ),
    note: () => <Explanation problem={problem} open={solved || work.hints >= ANSWER} onOpen={showAnswer} />,
  };
  const writing: Record<Step, () => ReactNode> = {
    learn: () => <TopicVizPanel topic={topic} />,
    plan: () => <PlanBox plan={work.plan} onPlan={(plan) => saveTrainWork(id, { plan })} onNext={goSolve} />,
    solve: () => (
      <SolvePane
        problem={problem}
        timer={progress.trainTimer}
        plan={work.plan}
        code={code}
        onCode={onCode}
        onSolved={() => {
          pauseTimer(progress.trainTimer, id);
          setSuggested(work.hints >= 2 ? "stuck" : "solo");
        }}
        onNote={() => {
          setStep("note");
          setPane("write");
        }}
      />
    ),
    note: () => (
      <div className="space-y-4">
        <NoteForm id={id} note={progress.reviewNotes[id]} suggested={suggested} onSaved={() => setSuggested(null)} />
        <AfterNote problem={problem} progress={progress} />
        <button type="button" onClick={restart} className="text-sm text-stone-400 hover:text-stone-200">
          처음부터 다시 풀기
        </button>
      </div>
    ),
  };

  return (
    <Columns
      pane={pane}
      onPane={setPane}
      writeLabel={STEPS[at].write}
      title={
        <div className="min-w-0">
          <p className="text-xs text-stone-500">
            <span className="tabular-nums">{topic.order}</span>장 {topic.ko}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-xl font-bold text-stone-100">{step === "learn" ? topic.name : problem.title}</h1>
            {step === "learn" ? null : <Badges problem={problem} />}
            {step !== "learn" && solved ? <span className="text-sm font-medium text-emerald-400">✓ 해결</span> : null}
            <FavoriteButton
              compact
              fav={
                step === "learn"
                  ? { href: topicHref(topic.id), title: topic.ko, track: "algo", label: "수련 개념" }
                  : { href: trainHref(id), title: problem.title, track: "algo", label: `수련 ${topic.order}장` }
              }
            />
          </div>
        </div>
      }
      steps={
        <ol className="flex w-full gap-1 rounded-xl border border-stone-800 bg-stone-900 p-1 sm:w-auto" aria-label="학습 단계">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex-1">
              <button
                type="button"
                aria-current={step === s.id ? "step" : undefined}
                onClick={() => setStep(s.id)}
                className={`w-full rounded-lg px-2 py-1.5 text-sm font-medium whitespace-nowrap sm:px-3 ${
                  step === s.id ? "bg-amber-500 text-stone-950" : i < at ? "text-amber-300 hover:bg-stone-800" : "text-stone-400 hover:bg-stone-800"
                }`}
              >
                <span className="mr-1 tabular-nums">{i + 1}</span>
                {s.label}
              </button>
            </li>
          ))}
        </ol>
      }
      list={<TopicList topic={topic} problem={id} progress={progress} />}
      read={
        <>
          {due && (step === "plan" || step === "solve") ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-600 bg-amber-950/40 px-4 py-3 text-sm text-amber-100">
              <span>오늘 다시 풀 문제예요. 빈 코드에서 시작해 보세요.</span>
              {code !== problem.starter || work.hints || work.plan ? (
                <button type="button" onClick={restart} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-stone-950 hover:bg-amber-400">
                  처음부터 다시 풀기
                </button>
              ) : null}
            </div>
          ) : null}
          {reading[step]()}
        </>
      }
      write={writing[step]()}
    />
  );
}

function Statement({ problem, children }: { problem: Problem; children: ReactNode }) {
  return (
    <div className="space-y-5 text-[15px] leading-7 text-stone-300">
      <div className="space-y-2">
        {problem.statement.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Block title="입력">
          <Bullets items={problem.input} />
        </Block>
        <Block title="출력">
          <Bullets items={problem.output} />
        </Block>
      </div>
      <Block title="제약">
        <Bullets items={problem.constraints} />
      </Block>
      {problem.examples.map((ex, i) => (
        <div key={i} className="space-y-1">
          <div className="grid gap-2 sm:grid-cols-2">
            <Pre label={`예제 입력 ${i + 1}`}>{ex.input.trimEnd()}</Pre>
            <Pre label={`예제 출력 ${i + 1}`}>{ex.output}</Pre>
          </div>
          {ex.note ? <p className="text-sm text-stone-400">{ex.note}</p> : null}
        </div>
      ))}
      {children}
      <OriginalLinks problem={problem} />
    </div>
  );
}

function Hints({ problem, opened, onOpen, onAnswer }: { problem: Problem; opened: number; onOpen: (n: number) => void; onAnswer: () => void }) {
  const hints: { label: string; body: ReactNode }[] = [
    { label: "핵심 키워드", body: <p>{problem.trigger}</p> },
    { label: "의사코드", body: <Pre>{problem.pseudocode}</Pre> },
    {
      label: "해설 영상",
      body: (
        <a href={youtubeUrl(problem.video)} target="_blank" rel="noopener noreferrer" className="font-medium text-amber-300 underline underline-offset-4 hover:text-amber-200">
          YouTube에서 ‘{problem.video}’ 검색 ↗
        </a>
      ),
    },
  ];
  return (
    <Block title="힌트">
      <ol className="space-y-2">
        {hints.map((h, i) => (
          <li key={h.label} className="rounded-xl border border-stone-800 bg-stone-900/60 px-3 py-2 text-sm leading-6">
            <span className="flex items-center justify-between gap-3">
              <span className="font-medium text-stone-300">
                <span className="mr-1.5 text-amber-500 tabular-nums">{i + 1}</span>
                {h.label}
              </span>
              {i >= opened ? (
                <button type="button" disabled={i > opened} onClick={() => onOpen(i + 1)} className="rounded-lg border border-stone-700 px-2.5 py-1 text-xs text-stone-200 hover:border-amber-500 disabled:opacity-40">
                  {i > opened ? "앞 힌트부터" : "열기"}
                </button>
              ) : null}
            </span>
            {i < opened ? <div className="mt-1.5">{h.body}</div> : null}
          </li>
        ))}
      </ol>
      <button type="button" onClick={onAnswer} className="mt-3 text-sm text-stone-400 hover:text-stone-200">
        막혔어요. 해설 보고 정리하기 →
      </button>
    </Block>
  );
}

const PLAN_LINES = 3;

function PlanBox({ plan, onPlan, onNext }: { plan: string; onPlan: (v: string) => void; onNext: () => void }) {
  const [text, setText] = useState(plan);
  return (
    <div className="space-y-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
      <label className="block space-y-2">
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-semibold text-stone-100">코드를 쓰기 전에 3줄로 적어 보세요</span>
          <span className="shrink-0 text-xs text-stone-500 tabular-nums">
            {text.trim() ? text.split("\n").length : 0} / {PLAN_LINES}줄
          </span>
        </span>
        <textarea
          value={text}
          rows={4}
          onChange={(e) => setText(e.target.value.split("\n").slice(0, PLAN_LINES).join("\n"))}
          onBlur={() => text !== plan && onPlan(text)}
          spellCheck={false}
          placeholder={"무엇을 저장할까\n무엇을 반복할까\n언제 답을 고칠까"}
          className="w-full resize-none rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 font-mono text-sm leading-7 text-stone-100 outline-none placeholder:text-stone-600 focus:border-amber-500"
        />
      </label>
      <button
        type="button"
        disabled={!text.trim()}
        onClick={() => {
          onPlan(text);
          onNext();
        }}
        className="w-full rounded-xl bg-amber-500 py-2.5 font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-40"
      >
        코드 쓰러 가기
      </button>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-stone-500">넘어가면 20분 타이머가 시작돼요.</span>
        <button type="button" onClick={onNext} className="shrink-0 text-stone-300 hover:text-amber-300">
          건너뛰기 →
        </button>
      </div>
    </div>
  );
}

function Explanation({ problem, open, onOpen }: { problem: Problem; open: boolean; onOpen: () => void }) {
  if (!open) {
    return (
      <div className="space-y-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-5 text-sm leading-6 text-stone-300">
        <p>아직 풀지 않은 문제예요. 해설을 열면 ‘막힘’으로 정리하고 7일 뒤에 다시 풀어요.</p>
        <button type="button" onClick={onOpen} className="rounded-lg border border-amber-600 px-4 py-2 font-semibold text-amber-300 hover:bg-amber-950">
          해설과 정답 코드 열기
        </button>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <Block title="풀이">
        <Bullets items={problem.explain} />
      </Block>
      <Block title="정답 코드 (한 줄씩 해설)">
        <LineByLineCode code={problem.answer} defaultOpen />
        <p className="mt-2 text-sm text-stone-400">
          시간 <span className="font-mono text-amber-300">{problem.complexity.time}</span> · 공간 <span className="font-mono text-amber-300">{problem.complexity.space}</span>
        </p>
      </Block>
      <Block title="자주 하는 실수">
        <Bullets items={problem.pitfalls} />
      </Block>
      <a href={youtubeUrl(problem.video)} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-amber-300 hover:text-amber-200">
        YouTube에서 해설 영상 찾기 ↗
      </a>
      <OriginalLinks problem={problem} />
    </div>
  );
}

/** What comes next once the note is saved. */
function AfterNote({ problem, progress }: { problem: Problem; progress: AlgoProgress }) {
  if (!progress.reviewNotes[problem.id]) return null;
  const next = nextTrain(progress, problem.id);
  const sameTopic = next?.topic === problem.topic;
  return (
    <Link
      href={!next ? "/dsa" : sameTopic ? trainHref(next.id) : topicHref(next.topic)}
      className="flex items-center justify-between gap-3 rounded-xl border border-amber-600 px-4 py-3 font-semibold text-amber-200 hover:bg-amber-950"
    >
      <span>{!next ? "로드맵으로" : sameTopic ? `다음 문제: ${next.title}` : `다음 장: ${getTopic(next.topic)!.ko}`}</span>
      <span aria-hidden>→</span>
    </Link>
  );
}
