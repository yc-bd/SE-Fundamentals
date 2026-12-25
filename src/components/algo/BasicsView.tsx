"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  CHEATSHEET_ID,
  CHEATSHEET_TITLE,
  LEVEL_ZERO_PAGES,
  SYNTAX_LESSONS,
  getSyntaxLesson,
  type SyntaxDrill,
  type SyntaxExample,
  type SyntaxLesson,
} from "@/games/algo/syntax";
import { sameOutput } from "@/games/algo/util";
import { XP } from "@/games/algo/gamify";
import { completeBasic, getAlgoProgress, getServerAlgoProgress, subscribeAlgo, visitCheatsheet } from "@/lib/algoStorage";
import TopStats from "./TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import CodeEditor from "./CodeEditor";
import RunnerChip from "./RunnerChip";
import { bootRunner, runPython, type RunOutput } from "./pyRunner";

const RUN_LIMIT_MS = 3000;

const pageLabel = (id: string) => (id === CHEATSHEET_ID ? "Cheatsheet" : id);

export default function BasicsView({ pageId }: { pageId: string }) {
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const done = (progress?.basics ?? []).filter((id) => LEVEL_ZERO_PAGES.includes(id));

  useEffect(() => {
    bootRunner().catch(() => {});
  }, []);

  useEffect(() => {
    if (pageId === CHEATSHEET_ID) visitCheatsheet();
  }, [pageId]);

  const index = LEVEL_ZERO_PAGES.indexOf(pageId);
  const prev = LEVEL_ZERO_PAGES[index - 1];
  const next = LEVEL_ZERO_PAGES[index + 1];
  const lesson = getSyntaxLesson(pageId);
  const title = lesson ? lesson.title : CHEATSHEET_TITLE;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <header className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Link href="/dsa/path" className="text-sm text-stone-400 hover:text-stone-200">
            ← 학습 경로
          </Link>
          <TopStats compact />
        </div>
        <p className="text-xs font-medium tracking-wide text-amber-500">
          예전 파이썬 레슨{" "}
          <span className="tabular-nums text-stone-500">
            ({progress ? done.length : 0}/{SYNTAX_LESSONS.length} 연습 완료)
          </span>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold tracking-tight text-stone-100 sm:text-2xl">
            {lesson ? <span className="mr-2 tabular-nums text-amber-500">{lesson.id}</span> : null}
            {title}
          </h1>
          <FavoriteButton fav={{ href: `/dsa/basics/${pageId}`, title, track: "algo", label: lesson ? `문법 ${lesson.id}` : "Cheatsheet" }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav className="flex flex-wrap gap-1" aria-label="심화 레슨">
            {LEVEL_ZERO_PAGES.map((id) => {
              const active = id === pageId;
              const ok = done.includes(id);
              return (
                <Link
                  key={id}
                  href={`/dsa/basics/${id}`}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-2.5 py-1 text-xs tabular-nums transition-colors ${
                    active
                      ? "bg-amber-500 font-semibold text-stone-950"
                      : id === CHEATSHEET_ID
                        ? "border border-amber-700/60 text-amber-300 hover:border-amber-500"
                        : ok
                          ? "text-emerald-400 hover:bg-stone-800"
                          : "text-stone-400 hover:bg-stone-800 hover:text-stone-200"
                  }`}
                >
                  {ok && !active ? "✓ " : ""}
                  {pageLabel(id)}
                </Link>
              );
            })}
          </nav>
          <RunnerChip />
        </div>
      </header>

      {lesson ? <LessonView key={lesson.id} lesson={lesson} passed={done.includes(lesson.id)} /> : null}

      <nav className="flex justify-between gap-3 border-t border-stone-800 pt-4 text-sm">
        {prev ? (
          <Link href={`/dsa/basics/${prev}`} className="text-stone-400 hover:text-stone-200">
            ← {pageLabel(prev)} {getSyntaxLesson(prev)?.title ?? ""}
          </Link>
        ) : (
          <span />
        )}
        {next && next !== CHEATSHEET_ID ? (
          <Link href={`/dsa/basics/${next}`} className="font-medium text-amber-400 hover:text-amber-300">
            {next} {getSyntaxLesson(next)?.title ?? ""} →
          </Link>
        ) : (
          <Link href="/dsa/path" className="font-medium text-amber-400 hover:text-amber-300">
            학습 경로로 →
          </Link>
        )}
      </nav>
    </main>
  );
}

function LessonView({ lesson, passed }: { lesson: SyntaxLesson; passed: boolean }) {
  return (
    <div className="space-y-6">
      <p className="text-stone-300">{lesson.summary}</p>
      <p className="text-sm text-stone-500">코드는 고쳐서 바로 다시 실행해 볼 수 있어요. Ctrl+Enter로도 실행돼요.</p>
      {lesson.examples.map((ex, i) => (
        <ExampleBlock key={i} n={i + 1} example={ex} />
      ))}
      <section className="rounded-2xl border border-rose-900/50 bg-rose-950/20 p-4">
        <h2 className="mb-2 font-semibold text-rose-200">자주 하는 실수</h2>
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-7 text-stone-300">
          {lesson.pitfalls.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </section>
      <DrillBlock id={lesson.id} drill={lesson.drill} passed={passed} />
    </div>
  );
}

const editorHeight = (code: string) => `${Math.max(3, code.split("\n").length) * 20 + 26}px`;

function useRun() {
  const [out, setOut] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const run = async (code: string, input: string) => {
    if (running) return null;
    setRunning(true);
    setOut(null);
    try {
      const r = await runPython(code, input.endsWith("\n") || input === "" ? input : input + "\n", RUN_LIMIT_MS);
      setOut(r);
      return r;
    } catch {
      return null;
    } finally {
      setRunning(false);
    }
  };
  return { out, running, run, clear: () => setOut(null) };
}

function ExampleBlock({ n, example }: { n: number; example: SyntaxExample }) {
  const [code, setCode] = useState(example.code);
  const { out, running, run, clear } = useRun();
  const edited = code !== example.code;
  const go = () => run(code, example.input ?? "");

  return (
    <section className="space-y-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
      <h2 className="font-semibold text-stone-100">
        <span className="mr-2 tabular-nums text-amber-500">{n}</span>
        {example.title}
      </h2>
      <div className="space-y-1 text-[15px] leading-7 text-stone-300">
        {example.explain.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
      <div style={{ height: editorHeight(code) }}>
        <CodeEditor value={code} onChange={setCode} onRun={go} minHeight="min-h-0" label={`예제 ${n} 코드`} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {example.input !== undefined ? <Block label="입력">{example.input}</Block> : null}
        {out ? (
          <Block label={`실행 결과 · ${out.timedOut ? "시간 초과" : `${out.timeMs}ms`}`} tone={out.error || out.timedOut ? "error" : "ok"}>
            {out.stdout + (out.error ? (out.stdout ? "\n" : "") + out.error : "") || "(출력 없음)"}
          </Block>
        ) : (
          <Block label={edited ? "원래 코드의 출력" : "출력"}>{example.output}</Block>
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={go}
          disabled={running}
          className="rounded-lg border border-amber-600/70 bg-stone-800 px-3 py-1.5 text-sm font-semibold text-amber-300 hover:border-amber-400 disabled:opacity-50"
        >
          {running ? "실행 중…" : "▶ 실행"}
        </button>
        {edited ? (
          <button
            type="button"
            onClick={() => {
              setCode(example.code);
              clear();
            }}
            className="rounded-lg px-3 py-1.5 text-sm text-stone-500 hover:text-stone-300"
          >
            원래 코드로
          </button>
        ) : null}
      </div>
    </section>
  );
}

function DrillBlock({ id, drill, passed }: { id: string; drill: SyntaxDrill; passed: boolean }) {
  const [code, setCode] = useState(drill.starter);
  const [showAnswer, setShowAnswer] = useState(false);
  const [verdict, setVerdict] = useState<"pass" | "fail" | null>(null);
  const [gained, setGained] = useState(0);
  const { out, running, run } = useRun();

  const check = async () => {
    const r = await run(code, drill.input);
    if (!r) return;
    const ok = !r.error && !r.timedOut && sameOutput(r.stdout, drill.expected);
    setVerdict(ok ? "pass" : "fail");
    if (ok) setGained(completeBasic(id));
  };

  return (
    <section className="space-y-3 rounded-2xl border border-amber-700/50 bg-amber-950/15 p-4">
      <h2 className="flex items-center gap-2 font-semibold text-amber-200">
        직접 해보기
        {passed ? <span className="text-xs font-medium text-emerald-400">✓ 완료</span> : null}
      </h2>
      <p className="text-[15px] leading-7 text-stone-300">{drill.task}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Block label="입력">{drill.input}</Block>
        <Block label="기대 출력">{drill.expected}</Block>
      </div>
      <div style={{ height: editorHeight(code + "\n\n") }}>
        <CodeEditor value={code} onChange={setCode} onRun={check} minHeight="min-h-0" label="연습 코드" />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={check}
          disabled={running}
          className="rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
        >
          {running ? "확인 중…" : "▶ 실행하고 확인"}
        </button>
        <button
          type="button"
          onClick={() => setShowAnswer((v) => !v)}
          className="rounded-lg px-3 py-1.5 text-sm text-stone-400 hover:text-stone-200"
        >
          {showAnswer ? "정답 숨기기" : "정답 보기"}
        </button>
      </div>
      {out ? (
        <div className="space-y-2">
          <p className={`text-sm font-semibold ${verdict === "pass" ? "text-emerald-400" : "text-rose-400"}`}>
            {verdict === "pass" ? `맞았어요! 기대 출력과 같아요.${gained ? ` +${gained} XP` : ""}` : out.timedOut ? "시간 초과예요." : out.error ? "에러가 났어요." : "출력이 기대 출력과 달라요."}
          </p>
          <Block label="내 출력" tone={verdict === "pass" ? "ok" : "error"}>
            {out.stdout + (out.error ? (out.stdout ? "\n" : "") + out.error : "") || "(출력 없음)"}
          </Block>
        </div>
      ) : null}
      {showAnswer ? <Block label="정답 코드">{drill.answer}</Block> : null}
      {verdict === "pass" || passed ? (
        <Link
          href={`/dsa/learn/${id}`}
          className="block rounded-2xl border-b-4 border-amber-700 bg-amber-500 py-3 text-center font-bold text-stone-950 hover:bg-amber-400"
        >
          다음: {id} 퀴즈 풀기 (+{XP.quiz} XP) →
        </Link>
      ) : null}
    </section>
  );
}

function Block({ label, children, tone }: { label: string; children: string; tone?: "ok" | "error" }) {
  return (
    <div className="min-w-0">
      <div className={`mb-1 text-xs font-medium ${tone === "error" ? "text-rose-400" : tone === "ok" ? "text-emerald-400" : "text-stone-500"}`}>
        {label}
      </div>
      <pre
        className={`overflow-x-auto whitespace-pre rounded-lg border bg-stone-950 p-2.5 font-mono text-[13px] leading-5 ${
          tone === "error" ? "border-rose-900/60 text-rose-200" : "border-stone-800 text-stone-100"
        }`}
      >
        {children.replace(/\n$/, "")}
      </pre>
    </div>
  );
}

