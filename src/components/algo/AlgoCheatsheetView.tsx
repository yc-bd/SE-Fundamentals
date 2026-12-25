"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getCampBoss, getCampStage } from "@/games/algo/camp";
import { getConceptLesson, getPractice } from "@/games/algo/chapters";
import { getPyChapter, PY_CHAPTERS, PY_CHEAT_ORDER, PY_SUBMIT_CHECKLIST, type PyCheatChapter, type PyCheatExample } from "@/games/algo/cheatsheet";
import { stepLabel } from "@/games/algo/levels";
import { CHEATSHEET_TITLE } from "@/games/algo/syntax";
import { sameOutput } from "@/games/algo/util";
import { visitCheatsheet } from "@/lib/algoStorage";
import BigOTables from "./BigOTables";
import CheatsheetProView from "./CheatsheetProView";
import TopStats from "./TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { bootRunner, runPython, type RunOutput } from "./pyRunner";
import { TraceButton } from "./TraceDialog";

const numberOf = (id: string) => PY_CHAPTERS.findIndex((c) => c.id === id) + 1;

/** Name of a stage, boss, practice or concept lesson on the path. */
function learnLabel(id: string): string {
  const stage = getCampStage(id);
  if (stage) return `1단계 · ${stage.title}`;
  const boss = getCampBoss(id);
  if (boss) return `보스 ${boss.icon} ${boss.name}`;
  const practice = getPractice(id);
  if (practice) return `연습 ⌨️ ${practice.title}`;
  const lesson = getConceptLesson(id)!;
  return `${stepLabel(lesson.level)} · ${lesson.title}`;
}

type SheetMode = "beginner" | "pro";
const MODE_KEY = "py_cheatsheet_mode";
const MODE_EVENT = "py_cheatsheet_mode_change";

function subscribeMode(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === MODE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(MODE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(MODE_EVENT, onChange);
  };
}

function getModeSnapshot(): SheetMode {
  try {
    return window.localStorage.getItem(MODE_KEY) === "pro" ? "pro" : "beginner";
  } catch {
    return "beginner";
  }
}

export default function AlgoCheatsheetView() {
  const mode = useSyncExternalStore(subscribeMode, getModeSnapshot, () => "beginner");

  useEffect(() => {
    visitCheatsheet();
  }, []);

  const switchMode = (next: SheetMode) => {
    try {
      window.localStorage.setItem(MODE_KEY, next);
      window.dispatchEvent(new Event(MODE_EVENT));
    } catch {
      /* ignore storage errors */
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <Link href="/dsa" className="whitespace-nowrap text-stone-400 hover:text-stone-200">
            ← 알고리즘-수련
          </Link>
          <TopStats compact />
        </div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium tracking-widest text-amber-500 uppercase">알고리즘-수련</p>
            <h1 className="text-2xl font-bold tracking-tight text-stone-100 sm:text-3xl">{CHEATSHEET_TITLE}</h1>
          </div>
          <FavoriteButton fav={{ href: "/dsa/cheatsheet", title: CHEATSHEET_TITLE, track: "algo", label: "Cheatsheet" }} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Cheatsheet 모드 선택" className="inline-flex rounded-xl border border-stone-800 bg-stone-900/80 p-1">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "beginner"}
              onClick={() => switchMode("beginner")}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                mode === "beginner" ? "bg-amber-500 text-stone-950" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              초보
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "pro"}
              onClick={() => switchMode("pro")}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
                mode === "pro" ? "bg-amber-500 text-stone-950" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              실전
            </button>
          </div>
          <p className="text-sm text-stone-400">
            {mode === "beginner"
              ? "중학생 눈높이로 하나씩 풀어서 설명합니다. 예제는 바로 실행 · 한 줄씩 따라가 볼 수 있어요."
              : "① 헷갈리는 것 → ② 암기 → ③ 어려운 것 순. 군더더기 없이 핵심만 모았어요."}
          </p>
        </div>
      </header>

      {mode === "pro" ? (
        <>
          <CheatsheetProView />
          <div className="flex flex-wrap gap-3">
            <Link href="/dsa" className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400">
              알고리즘-수련으로 →
            </Link>
            <a href="#pro-top" className="rounded-lg border border-stone-700 px-4 py-2 text-sm text-stone-300 hover:border-amber-600">
              ↑ 맨 위로
            </a>
          </div>
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <nav aria-label="목차" className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto">
            <details className="group rounded-2xl border border-stone-800 bg-stone-900/60 p-3" open>
              <summary className="cursor-pointer list-none text-sm font-semibold text-stone-200">
                <span className="mr-1 inline-block text-stone-500 transition-transform group-open:rotate-90">▸</span>목차
              </summary>
              <ol className="mt-2 grid gap-0.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
                {PY_CHAPTERS.map((c, i) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`} className="flex gap-2 rounded-md px-2 py-1 text-stone-400 hover:bg-stone-800 hover:text-amber-300">
                      <span className="w-5 shrink-0 text-right text-stone-600 tabular-nums">{i + 1}</span>
                      <span className="min-w-0">{c.title}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#checklist" className="flex gap-2 rounded-md px-2 py-1 text-stone-400 hover:bg-stone-800 hover:text-amber-300">
                    <span className="w-5 shrink-0 text-right text-stone-600">✓</span>
                    <span className="min-w-0">제출 전 체크리스트</span>
                  </a>
                </li>
              </ol>
            </details>
          </nav>

          <div className="min-w-0 space-y-6">
            {PY_CHEAT_ORDER.map(([id, learn], i) => (
              <Chapter key={id} n={i + 1} chapter={getPyChapter(id)} learn={learn} />
            ))}
            <section id="checklist" className="scroll-mt-4 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5">
              <h2 className="mb-3 text-lg font-semibold text-stone-100">제출 전 체크리스트</h2>
              <ul className="grid gap-1.5 text-sm text-stone-300 sm:grid-cols-2">
                {PY_SUBMIT_CHECKLIST.map((s) => (
                  <li key={s} className="flex gap-2 rounded-lg border border-stone-800 bg-stone-950/40 px-3 py-2">
                    <span className="text-emerald-400">☐</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </section>
            <div className="flex flex-wrap gap-3">
              <Link href="/dsa" className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400">
                알고리즘-수련으로 →
              </Link>
              <a href="#signals" className="rounded-lg border border-stone-700 px-4 py-2 text-sm text-stone-300 hover:border-amber-600">
                ↑ 맨 위로
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Chapter({ n, chapter: c, learn }: { n: number; chapter: PyCheatChapter; learn: string[] }) {
  return (
    <section id={c.id} className="scroll-mt-4 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5">
      <h2 className="text-lg font-semibold text-stone-100">
        <span className="mr-2 text-amber-500 tabular-nums">{n}</span>
        {c.title}
      </h2>
      <p className="mt-1 text-sm text-amber-200/80">
        <span className="mr-1.5 rounded bg-amber-950 px-1.5 py-0.5 text-[11px] font-semibold text-amber-300">언제</span>
        {c.when}
      </p>
      <div className="mt-3 space-y-2 text-[15px] leading-7 text-stone-300">
        {c.explain.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      {c.id === "complexity" ? <BigOTables /> : null}

      {c.signals ? (
        <ul className="mt-4 divide-y divide-stone-800/80 rounded-xl border border-stone-800 bg-stone-950/40 px-3">
          {c.signals.map((g) => (
            <li key={g.clue} className="flex flex-col gap-x-4 py-2 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="text-sm leading-6 text-stone-300">{g.clue}</span>
              <a href={`#${g.to}`} className="shrink-0 text-sm font-semibold text-amber-300 hover:text-amber-200">
                {g.tool} <span className="tabular-nums text-stone-500">({numberOf(g.to)}장)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      <ul className={`mt-4 divide-y divide-stone-800/80 rounded-xl border border-stone-800 bg-stone-950/40 px-3 ${c.rows.length ? "" : "hidden"}`}>
        {c.rows.map((r) => (
          <li key={r.code} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 py-2 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]">
            <code className="font-mono text-[12.5px] leading-5 whitespace-pre-wrap break-words text-amber-200">{r.code}</code>
            <span className="order-last col-span-2 text-xs leading-5 text-stone-400 md:order-none md:col-span-1">{r.desc}</span>
            <span className="text-right font-mono text-xs tabular-nums text-sky-300">{r.cost ?? ""}</span>
          </li>
        ))}
      </ul>

      {c.breaks.length ? (
        <div className="mt-3 rounded-xl border border-rose-900/50 bg-rose-950/20 p-3">
          <p className="mb-1 text-sm font-semibold text-rose-300">이럴 때 틀려요</p>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-stone-300">
            {c.breaks.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-3 space-y-2">
        {c.examples.map((e) => (
          <Example key={e.title} example={e} />
        ))}
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-stone-500">연습하기</span>
        {learn.map((id) => (
          <Link key={id} href={getPractice(id) ? `/dsa/practice/${id}` : `/dsa/learn/${id}`} className="rounded-lg border border-stone-700 px-2.5 py-1 text-stone-300 hover:border-amber-600 hover:text-amber-300">
            {learnLabel(id)}
          </Link>
        ))}
      </p>
    </section>
  );
}

function Example({ example: e }: { example: PyCheatExample }) {
  const [code, setCode] = useState(e.code);
  const [input, setInput] = useState(e.input ?? "");
  const [out, setOut] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const edited = code !== e.code || input !== (e.input ?? "");

  const run = async () => {
    setRunning(true);
    setOut(null);
    try {
      await bootRunner();
      setOut(await runPython(code, input === "" || input.endsWith("\n") ? input : `${input}\n`, 3000));
    } catch (err) {
      setOut({ stdout: "", error: err instanceof Error ? err.message : String(err), timeMs: 0, timedOut: false });
    }
    setRunning(false);
  };
  const reset = () => {
    setCode(e.code);
    setInput(e.input ?? "");
    setOut(null);
  };
  const matches = out && !out.error && !out.timedOut && !edited ? sameOutput(out.stdout, e.output) : null;

  return (
    <details className="group rounded-xl border border-stone-800 bg-stone-950/40" onToggle={(ev) => (ev.currentTarget.open ? bootRunner().catch(() => {}) : null)}>
      <summary className="cursor-pointer list-none px-3 py-2 text-sm">
        <span className="mr-1 inline-block text-stone-500 transition-transform group-open:rotate-90">▸</span>
        <span className="text-stone-500">예제 ·</span> <span className="font-medium text-stone-200">{e.title}</span>
      </summary>
      <div className="space-y-3 border-t border-stone-800 p-3">
        <div>
          <div className="mb-1 text-xs font-medium text-stone-500">코드 (고쳐서 실행해 봐도 돼요)</div>
          <textarea
            value={code}
            onChange={(ev) => setCode(ev.target.value)}
            spellCheck={false}
            rows={Math.min(Math.max(code.split("\n").length, 3), 22)}
            className="w-full resize-y rounded-lg border border-stone-800 bg-stone-950 p-3 font-mono text-[13px] leading-6 text-stone-200 outline-none focus:border-amber-600"
            aria-label={`${e.title} 코드`}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1 text-xs font-medium text-stone-500">입력 (표준 입력으로 들어가요)</div>
            {e.input !== undefined ? (
              <textarea
                value={input}
                onChange={(ev) => setInput(ev.target.value)}
                spellCheck={false}
                rows={Math.min(Math.max(input.split("\n").length, 2), 10)}
                className="w-full resize-y rounded-lg border border-stone-800 bg-stone-950 p-2.5 font-mono text-[13px] leading-5 text-stone-100 outline-none focus:border-amber-600"
                aria-label={`${e.title} 입력`}
              />
            ) : (
              <p className="rounded-lg border border-dashed border-stone-800 p-2.5 text-sm text-stone-500">입력 없음 · 필요한 값이 모두 코드 안에 있어요</p>
            )}
          </div>
          <div>
            <div className="mb-1 text-xs font-medium text-stone-500">예상 출력</div>
            <pre className="overflow-x-auto rounded-lg border border-stone-800 bg-stone-950 p-2.5 font-mono text-[13px] leading-5 whitespace-pre text-stone-100">
              {e.output.replace(/\n$/, "")}
            </pre>
          </div>
        </div>
        {e.trace?.length ? (
          <div className="rounded-lg border border-sky-900/50 bg-sky-950/20 p-3">
            <p className="mb-1 text-xs font-semibold text-sky-300">이 입력으로 따라가 보기</p>
            <ol className="list-decimal space-y-0.5 pl-5 text-sm leading-6 text-stone-300">
              {e.trace.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={run}
            disabled={running}
            className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
          >
            {running ? "실행 중…" : "▶ 실행"}
          </button>
          <TraceButton code={code} input={input === "" || input.endsWith("\n") ? input : `${input}\n`} title={e.title} />
          <button
            type="button"
            onClick={reset}
            disabled={!edited && !out}
            className="rounded-lg border border-stone-700 px-3 py-1.5 text-stone-300 hover:border-amber-600 disabled:opacity-40"
          >
            ↺ 초기화
          </button>
          {matches === true ? <span className="text-xs text-emerald-400">✓ 예상 출력과 같아요</span> : null}
        </div>
        {out ? (
          <div>
            <div className={`mb-1 text-xs font-medium ${out.error || out.timedOut ? "text-rose-400" : "text-emerald-400"}`}>
              {out.timedOut ? "시간 초과" : out.error ? "에러" : `실행 결과 · ${out.timeMs}ms`}
            </div>
            <pre
              className={`overflow-x-auto rounded-lg border bg-stone-950 p-2.5 font-mono text-[13px] leading-5 whitespace-pre ${
                out.error || out.timedOut ? "border-rose-900/60 text-rose-200" : "border-stone-800 text-stone-100"
              }`}
            >
              {(out.error ?? out.stdout).replace(/\n$/, "") || "(출력 없음)"}
            </pre>
          </div>
        ) : null}
      </div>
    </details>
  );
}
