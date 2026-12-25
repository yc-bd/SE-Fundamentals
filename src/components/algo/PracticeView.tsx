"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getPractice, type Practice, type PracticeTest } from "@/games/algo/chapters";
import { campWorldOf, draftKey } from "@/games/algo/camp";
import { XP } from "@/games/algo/gamify";
import { LEVELS, stepLabel } from "@/games/algo/levels";
import { isOffPath, nextNode, unitOpen } from "@/games/algo/path";
import { sameOutput } from "@/games/algo/util";
import { completeBasic, getAlgoProgress, getServerAlgoProgress, saveDraft, subscribeAlgo } from "@/lib/algoStorage";
import CodeEditor from "./CodeEditor";
import PracticeLinks from "./PracticeLinks";
import RunnerChip from "./RunnerChip";
import TopStats from "./TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { bootRunner, runPython, type RunOutput } from "./pyRunner";

const LIMIT_MS = 4000;
const withNewline = (s: string) => (s === "" || s.endsWith("\n") ? s : s + "\n");

type Verdict = { ok: true; total: number } | { ok: false; index: number; total: number; reason: "wrong" | "error" | "time"; out: RunOutput; test: PracticeTest };

export default function PracticeView({ id }: { id: string }) {
  const practice = getPractice(id)!;
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const offPath = isOffPath("practice", id);
  const level = LEVELS.find((l) => l.level === practice.level);
  const mission = !!campWorldOf(id);
  const xp = mission ? XP.mission : XP.practice;

  useEffect(() => {
    bootRunner().catch(() => {});
  }, []);

  const shell = "mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6";
  const header = (
    <header className="space-y-1">
      <div className="flex items-center justify-between gap-3 text-sm">
        <Link href="/dsa/path" className="whitespace-nowrap text-stone-400 hover:text-stone-200">
          ← 학습 경로
        </Link>
        <TopStats compact />
      </div>
      <p className="text-sm font-medium text-amber-500">
        {mission ? `🛠️ 실전 미션 · 1단계 ${campWorldOf(id)!.name}` : `🛠️ 연습 문제 · ${offPath ? "경로 밖" : stepLabel(practice.level)} ${level?.name ?? "DSA 파이썬 문법"}`}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-stone-100">{practice.title}</h1>
        <FavoriteButton fav={{ href: `/dsa/practice/${practice.id}`, title: practice.title, track: "algo", label: mission ? "실전 미션" : `연습 ${practice.id}` }} />
      </div>
    </header>
  );
  if (!progress) return <main className={shell}>{header}</main>;
  if (!offPath && !unitOpen(practice.level, progress)) {
    return (
      <main className={shell}>
        {header}
        <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 text-stone-300">
          <p className="font-medium text-stone-100">아직 잠긴 단원이에요.</p>
          <p className="mt-1 text-sm text-stone-400">{practice.level === 2 ? "1단계의 네 구역이 한 단계만 남으면 열려요. 학습 경로에서 2단계부터 시작할 수도 있어요." : "학습 경로에서 바로 앞 단계의 코딩테스트 문제가 하나만 남으면 열려요."}</p>
        </div>
      </main>
    );
  }
  return (
    <main className={shell}>
      {header}
      <PracticeWorkspace
        key={id}
        practice={practice}
        passed={progress.basics.includes(id)}
        initialCode={progress.drafts[draftKey(id)] ?? practice.starter}
        onDraft={(code) => saveDraft(draftKey(id), code)}
        onPass={() => completeBasic(id, xp)}
        nextLink={() => {
          const next = nextNode(`practice:${id}`, getAlgoProgress());
          return next
            ? { href: next.href, label: `다음: ${next.kind === "solve" ? "코딩테스트 문제 풀기" : next.kind === "quiz" ? `${next.title} 퀴즈` : next.kind === "boss" ? `보스전 · ${next.title}` : next.title} →` }
            : null;
        }}
        footnote={`통과하면 +${xp} XP`}
      />
    </main>
  );
}

/** What the practice workspace needs: chapter practice problems and mock-exam problems both fit. */
export type PracticeLike = Pick<Practice, "id" | "task" | "fmtIn" | "fmtOut" | "examples" | "testCount" | "starter" | "answer" | "hints">;

export function PracticeWorkspace({
  practice,
  passed,
  initialCode,
  onDraft,
  onPass,
  nextLink,
  footnote,
  limitMs = LIMIT_MS,
}: {
  practice: PracticeLike;
  passed: boolean;
  initialCode: string;
  onDraft: (code: string) => void;
  /** Called on a full pass; returns XP gained (0 for none). */
  onPass: () => number;
  /** Where to go after passing. */
  nextLink: () => { href: string; label: string } | null;
  footnote?: string;
  limitMs?: number;
}) {
  const id = practice.id;
  const [code, setCode] = useState(initialCode);
  const [busy, setBusy] = useState<string | null>(null);
  const [sample, setSample] = useState<RunOutput | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [gained, setGained] = useState(0);
  const [hints, setHints] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const saveTimer = useRef<number | undefined>(undefined);
  const resultRef = useRef<HTMLDivElement>(null);

  const onCode = (next: string) => {
    setCode(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => onDraft(next), 400);
  };

  const runSample = async () => {
    if (busy) return;
    setBusy("예제 실행 중…");
    setVerdict(null);
    setSample(await runPython(code, withNewline(practice.examples[0]?.input ?? ""), limitMs));
    setBusy(null);
  };

  const submit = async () => {
    if (busy) return;
    setSample(null);
    setVerdict(null);
    setBusy("테스트 불러오는 중…");
    let tests: PracticeTest[];
    try {
      tests = ((await (await fetch(`/practice/${id}.json`)).json()) as { tests: PracticeTest[] }).tests;
    } catch {
      tests = practice.examples;
    }
    let result: Verdict = { ok: true, total: tests.length };
    for (let i = 0; i < tests.length; i++) {
      setBusy(`채점 중… ${i + 1} / ${tests.length}`);
      const out = await runPython(code, withNewline(tests[i].input), limitMs);
      const reason = out.timedOut ? "time" : out.error ? "error" : sameOutput(out.stdout, tests[i].output) ? null : "wrong";
      if (reason) {
        result = { ok: false, index: i, total: tests.length, reason, out, test: tests[i] };
        break;
      }
    }
    setVerdict(result);
    if (result.ok) setGained(onPass());
    setBusy(null);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const next = verdict?.ok || passed ? nextLink() : null;

  return (
    <>
      <section className="space-y-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 text-[15px] leading-7 text-stone-300 sm:p-5">
        <p className="whitespace-pre-line">{practice.task}</p>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <div className="text-xs font-semibold text-stone-500">입력</div>
            <p>{practice.fmtIn}</p>
          </div>
          <div>
            <div className="text-xs font-semibold text-stone-500">출력</div>
            <p>{practice.fmtOut}</p>
          </div>
        </div>
        {practice.examples.map((ex, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-2">
            <Block label={`예제 입력 ${i + 1}`}>{ex.input}</Block>
            <Block label={`예제 출력 ${i + 1}`}>{ex.output}</Block>
          </div>
        ))}
        <PracticeLinks id={id} />
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
          <RunnerChip />
          <span>
            {passed ? <span className="mr-2 text-emerald-400">✓ 통과함</span> : null}테스트 <span className="tabular-nums">{practice.testCount}</span>개 · 테스트당 {limitMs / 1000}초
          </span>
        </div>
        <div style={{ height: `${Math.max(10, code.split("\n").length + 3) * 20 + 26}px` }}>
          <CodeEditor value={code} onChange={onCode} onRun={runSample} minHeight="min-h-0" label="연습 문제 코드" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={runSample} disabled={!!busy} className="rounded-lg border border-stone-600 px-4 py-2 text-sm font-medium text-stone-100 hover:bg-stone-800 disabled:opacity-50">
            ▶ 예제로 실행
          </button>
          <button type="button" onClick={submit} disabled={!!busy} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-50">
            제출 · 채점
          </button>
          <button
            type="button"
            onClick={() => onCode(practice.starter)}
            className="ml-auto rounded-lg px-3 py-2 text-sm text-stone-500 hover:bg-stone-800 hover:text-stone-300"
          >
            시작 코드로
          </button>
        </div>
        {busy ? <p className="text-sm text-amber-300">{busy}</p> : null}
      </section>

      <div ref={resultRef} className="space-y-3" aria-live="polite">
        {sample ? (
          <Block label={`예제 1 실행 결과 · ${sample.timedOut ? "시간 초과" : `${sample.timeMs}ms`}`} tone={sample.error || sample.timedOut ? "error" : sameOutput(sample.stdout, practice.examples[0]?.output ?? "") ? "ok" : undefined}>
            {sample.stdout + (sample.error ? (sample.stdout ? "\n" : "") + sample.error : "") || "(출력 없음)"}
          </Block>
        ) : null}
        {verdict?.ok ? (
          <div className="space-y-3 rounded-2xl border border-emerald-700/60 bg-emerald-950/30 p-4">
            <p className="text-lg font-semibold text-emerald-300">
              통과! 테스트 {verdict.total}개 모두 맞았어요.{gained ? <span className="ml-2 text-base text-amber-300 tabular-nums">+{gained} XP</span> : null}
            </p>
          </div>
        ) : null}
        {verdict && !verdict.ok ? (
          <div className="space-y-2 rounded-2xl border border-rose-800/60 bg-rose-950/20 p-4">
            <p className="font-semibold text-rose-300">
              테스트 {verdict.index + 1} / {verdict.total}:{" "}
              {verdict.reason === "time" ? "시간 초과 — 더 빠른 방법이 필요해요." : verdict.reason === "error" ? "에러가 났어요." : "출력이 달라요."}
            </p>
            {verdict.test.input.length <= 300 ? (
              <div className="grid gap-2 sm:grid-cols-3">
                <Block label="입력">{verdict.test.input}</Block>
                <Block label="기대 출력">{verdict.test.output}</Block>
                <Block label="내 출력" tone="error">
                  {verdict.out.stdout + (verdict.out.error ? (verdict.out.stdout ? "\n" : "") + verdict.out.error : "") || "(출력 없음)"}
                </Block>
              </div>
            ) : (
              <>
                <p className="text-sm text-stone-400">큰 입력이라 내용은 생략했어요. 경계값(최소·최대 크기)과 시간 복잡도를 확인해 보세요.</p>
                {verdict.out.error ? <Block label="에러" tone="error">{verdict.out.error}</Block> : null}
              </>
            )}
          </div>
        ) : null}
        {next ? (
          <Link
            href={next.href}
            className="block rounded-2xl border-b-4 border-amber-700 bg-amber-500 py-3 text-center font-bold text-stone-950 hover:bg-amber-400"
          >
            {next.label}
          </Link>
        ) : null}
      </div>

      <section className="space-y-2 rounded-2xl border border-stone-800 bg-stone-900/40 p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-stone-200">막히면</span>
          {hints < practice.hints.length ? (
            <button type="button" onClick={() => setHints(hints + 1)} className="rounded-lg border border-stone-700 px-3 py-1 text-stone-300 hover:bg-stone-800">
              힌트 {hints + 1} 보기
            </button>
          ) : null}
          <button type="button" onClick={() => setShowAnswer((v) => !v)} className="rounded-lg px-3 py-1 text-stone-500 hover:text-stone-300">
            {showAnswer ? "정답 숨기기" : "정답 코드 보기"}
          </button>
        </div>
        {practice.hints.slice(0, hints).map((h, i) => (
          <p key={i} className="leading-6 text-stone-300">
            <span className="mr-2 font-semibold text-amber-400 tabular-nums">힌트 {i + 1}</span>
            {h}
          </p>
        ))}
        {showAnswer ? <Block label="정답 코드">{practice.answer}</Block> : null}
        {footnote ? <p className="text-xs text-stone-500">{footnote}</p> : null}
      </section>
    </>
  );
}

export function Block({ label, children, tone }: { label: string; children: string; tone?: "ok" | "error" }) {
  return (
    <div className="min-w-0">
      <div className={`mb-1 text-xs font-medium ${tone === "error" ? "text-rose-400" : tone === "ok" ? "text-emerald-400" : "text-stone-500"}`}>{label}</div>
      <pre
        className={`max-h-60 overflow-auto whitespace-pre rounded-lg border bg-stone-950 p-2.5 font-mono text-[13px] leading-5 ${
          tone === "error" ? "border-rose-900/60 text-rose-200" : "border-stone-800 text-stone-100"
        }`}
      >
        {children}
      </pre>
    </div>
  );
}
