"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import FnStatement from "@/components/algo/solve/FnStatement";
import SolveLayout from "@/components/algo/solve/SolveLayout";
import SolvePanel from "@/components/algo/solve/SolvePanel";
import { useSolve, type FnTask } from "@/components/algo/solve/useSolve";
import TopStats from "@/components/algo/TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import { bootRunner } from "@/components/algo/pyRunner";
import DialectToggle, { useSqlDialect } from "@/components/sql/DialectToggle";
import SqlEditor from "@/components/sql/SqlEditor";
import { SqlHighlight } from "@/components/sql/SqlHighlight";
import { bootSqlRunner, runSql } from "@/components/sql/sqlRunner";
import { clock, drawItems, examXp, getExam, isSqlItem, itemKey, PASS_LABEL, passLine, passVerdict, type ExamDef, type PassVerdict } from "@/games/exam/exams";
import type { Dialect } from "@/games/sql/dialect";
import type { QueryResult } from "@/games/sql/judge";
import {
  clearExamRun,
  finishExam,
  getAlgoProgress,
  getServerAlgoProgress,
  recordExamSubmit,
  saveExamCode,
  startExam,
  subscribeAlgo,
  type ExamRun,
} from "@/lib/algoStorage";
import { EXAM_POOLS, gradeSql, resolveItem, type ExamTask, type Graded } from "./examItems";

export default function ExamView({ examId }: { examId: string }) {
  const exam = getExam(examId)!;
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const run = progress?.examRuns[examId];
  const back = exam.real ? { href: "/dsa/path", label: "← 학습 경로" } : exam.track === "algo" ? { href: "/dsa", label: "← 알고리즘-수련" } : { href: "/sql", label: "← SQL 레벨" };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between gap-3 text-sm">
        <Link href={back.href} className="whitespace-nowrap text-stone-400 hover:text-stone-200">
          {back.label}
        </Link>
        <TopStats compact />
      </header>
      {!progress ? null : !run ? (
        <Intro exam={exam} best={progress.examBest[examId]} count={progress.examCount[examId] ?? 0} />
      ) : run.finishedAt === null ? (
        <Running key={run.startedAt} exam={exam} run={run} />
      ) : (
        <Results exam={exam} run={run} best={progress.examBest[examId]} />
      )}
    </main>
  );
}

function Intro({ exam, best, count }: { exam: ExamDef; best?: { solved: number; total: number; timeMs: number }; count: number }) {
  const dialect = useSqlDialect();
  const [minutes, setMinutes] = useState(exam.minutes[0]);
  const n = Array.isArray(exam.items) ? exam.items.length : exam.items.random.reduce((a, r) => a + r.count, 0);
  const hasSql = (Array.isArray(exam.items) ? exam.items : exam.items.random).some((it) => it.kind === "sql" || it.kind === "sqlMock");
  const begin = () => {
    const items = drawItems(exam, Date.now() % 2_147_483_647, EXAM_POOLS);
    const codes = Object.fromEntries(items.map((it) => [itemKey(it), resolveItem(it, dialect)?.starter ?? ""]));
    startExam(exam.id, minutes, items, codes);
  };
  return (
    <section className="mx-auto w-full max-w-2xl space-y-5 rounded-2xl border border-amber-700/50 bg-gradient-to-br from-amber-950/40 to-stone-900/80 p-6">
      <div className="space-y-1">
        <p className="text-sm font-medium text-amber-500">⏱ 타임어택 모의고사</p>
        <h1 className="text-2xl font-bold tracking-tight text-stone-100">{exam.title}</h1>
        <p className="text-stone-400">{exam.desc}</p>
      </div>
      <ul className="space-y-1.5 text-sm text-stone-300">
        <li>
          · <span className="tabular-nums">{n}</span>문제, 순서와 상관없이 풀어도 돼요. 제출은 몇 번이든 가능하고 숨은 테스트로 바로 채점해요.
        </li>
        <li>· 시험 중에는 힌트·해설이 없어요. 끝나면 정답 코드와 유형을 보여 줘요.</li>
        <li>· 새로고침해도 시계는 계속 가요. 시간이 다 되면 자동으로 끝나요.</li>
        <li>
          · 맞힌 문제마다 <span className="tabular-nums">+5</span> XP, 전부 맞히면 <span className="tabular-nums">+10</span> XP 더.
        </li>
      </ul>
      <PassLineNote exam={exam} total={n} />
      {hasSql ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-stone-400">SQL 문제</span>
          <DialectToggle />
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-stone-400">제한 시간</span>
        {exam.minutes.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMinutes(m)}
            aria-pressed={m === minutes}
            className={`rounded-lg px-3 py-1.5 text-sm tabular-nums ${m === minutes ? "bg-amber-600 font-semibold text-stone-950" : "bg-stone-800 text-stone-300 hover:bg-stone-700"}`}
          >
            {m}분{m === exam.minutes[0] ? " (기본)" : ""}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 pt-4">
        <p className="text-sm tabular-nums text-stone-400">
          {best ? `최고 기록 ${best.solved} / ${best.total} · ${clock(best.timeMs)}` : "아직 기록 없음"} · 응시 {count}회
        </p>
        <button type="button" onClick={begin} className="rounded-lg bg-amber-600 px-5 py-2.5 font-semibold text-stone-950 hover:bg-amber-500">
          시작하기
        </button>
      </div>
    </section>
  );
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [active]);
  return now;
}

const tasksOf = (run: ExamRun, dialect: Dialect) => run.items.map((it) => resolveItem(it, dialect)).filter((t): t is ExamTask => t !== null);

function Running({ exam, run }: { exam: ExamDef; run: ExamRun }) {
  const dialect = useSqlDialect();
  const tasks = useMemo(() => tasksOf(run, dialect), [run, dialect]);
  const [idx, setIdx] = useState(0);
  const now = useNow(true);
  const deadline = run.startedAt + run.minutes * 60_000;
  const left = deadline - now;
  const usesSql = run.items.some(isSqlItem);
  const usesPython = run.items.some((it) => !isSqlItem(it));

  useEffect(() => {
    if (usesPython) bootRunner().catch(() => {});
    if (usesSql) bootSqlRunner(dialect).catch(() => {});
  }, [usesPython, usesSql, dialect]);

  useEffect(() => {
    if (left <= 0) finishExam(exam.id);
  }, [left, exam.id]);

  const stop = () => {
    if (window.confirm("시험을 끝낼까요? 남은 시간은 기록되지 않아요.")) finishExam(exam.id);
  };
  const task = tasks[idx];

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 bg-stone-950/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-stone-100">{exam.title}</p>
          <p className="text-xs tabular-nums text-stone-500">
            맞힘 {run.solved.length} / {tasks.length} · 안전선 {passLine(exam).safe}솔{" "}
            <span className={VERDICT_TONE[passVerdict(exam, run.solved.length)]}>({PASS_LABEL[passVerdict(exam, run.solved.length)]})</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            role="timer"
            aria-label="남은 시간"
            className={`rounded-lg px-3 py-1 font-mono text-lg font-bold tabular-nums ${left < 5 * 60_000 ? "bg-red-950 text-red-300" : "bg-stone-900 text-amber-300"}`}
          >
            {clock(left)}
          </span>
          <button type="button" onClick={stop} className="rounded-lg border border-stone-700 px-3 py-1.5 text-sm text-stone-300 hover:border-stone-500">
            시험 끝내기
          </button>
        </div>
      </div>
      <nav aria-label="문제" className="flex gap-1.5 overflow-x-auto">
        {tasks.map((t, i) => {
          const done = run.solved.includes(itemKey(t.item));
          return (
            <button
              key={itemKey(t.item)}
              type="button"
              onClick={() => setIdx(i)}
              aria-current={i === idx}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm tabular-nums ${
                i === idx ? "bg-amber-600 font-semibold text-stone-950" : done ? "bg-emerald-900/60 text-emerald-200" : "bg-stone-800 text-stone-300 hover:bg-stone-700"
              }`}
            >
              {done ? "✓ " : ""}
              {i + 1}번{t.lang === "sql" && usesPython ? " (SQL)" : ""}
            </button>
          );
        })}
      </nav>
      {!task ? null : task.fn ? (
        <PythonWorkspace key={itemKey(task.item)} examId={exam.id} no={idx + 1} task={task} fn={task.fn} run={run} />
      ) : (
        <SqlWorkspace key={itemKey(task.item)} examId={exam.id} no={idx + 1} task={task} run={run} />
      )}
    </>
  );
}

function SqlStatement({ no, task }: { no: number; task: ExamTask }) {
  return (
    <section className="min-w-0 space-y-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 text-[15px] leading-7 text-stone-300 sm:p-5">
      <h2 className="text-lg font-semibold text-stone-100">
        <span className="mr-2 tabular-nums text-amber-500">{no}.</span>
        {task.title}
      </h2>
      {task.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {task.sections.map((s) => (
        <div key={s.label} className="text-sm">
          <div className="text-xs font-semibold text-stone-500">{s.label}</div>
          {s.lines.map((l) => (
            <p key={l} className="font-mono text-[13px] text-stone-300">
              {l}
            </p>
          ))}
        </div>
      ))}
    </section>
  );
}

function Pre({ label, children, sql = false }: { label: string; children: string; sql?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 text-xs font-semibold text-stone-500">{label}</div>
      <pre className="max-h-48 overflow-auto rounded-lg bg-stone-950 p-2 font-mono text-[13px] leading-5 text-stone-200">{sql ? <SqlHighlight code={children} /> : children}</pre>
    </div>
  );
}

function PythonWorkspace({ examId, no, task, fn, run }: { examId: string; no: number; task: ExamTask; fn: FnTask; run: ExamRun }) {
  const key = itemKey(task.item);
  const [code, setCode] = useState(run.codes[key] ?? task.starter);
  const saveTimer = useRef<number | undefined>(undefined);
  const solve = useSolve({
    task: fn,
    code,
    exam: true,
    onSubmit: (ok) => {
      saveExamCode(examId, key, code);
      recordExamSubmit(examId, key, ok);
    },
  });
  const onCode = (next: string) => {
    setCode(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveExamCode(examId, key, next), 400);
  };
  return (
    <SolveLayout
      tabs={[{ id: "problem", label: "문제" }]}
      tab="problem"
      onTab={() => {}}
      height="lg:h-[calc(100dvh-12.5rem)]"
      left={
        <>
          <h2 className="text-lg font-semibold text-stone-100">
            <span className="mr-2 tabular-nums text-amber-500">{no}.</span>
            {task.title}
            {run.solved.includes(key) ? <span className="ml-3 text-sm font-medium text-emerald-400">✓ 맞힌 문제</span> : null}
          </h2>
          <FnStatement spec={fn.spec} examples={fn.examples} plain />
        </>
      }
      right={<SolvePanel solve={solve} code={code} onCode={onCode} />}
    />
  );
}

function SqlWorkspace({ examId, no, task, run }: { examId: string; no: number; task: ExamTask; run: ExamRun }) {
  const key = itemKey(task.item);
  const [code, setCode] = useState(run.codes[key] ?? task.starter);
  const [busy, setBusy] = useState<string | null>(null);
  const [graded, setGraded] = useState<Graded | null>(null);
  const [ran, setRan] = useState<QueryResult | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const solved = run.solved.includes(key);

  const onCode = (next: string) => {
    setCode(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveExamCode(examId, key, next), 400);
  };
  const runIt = async () => {
    if (busy) return;
    setBusy("실행 중…");
    setGraded(null);
    setRan(await runSql(task.dialect, "sample", code, 200));
    setBusy(null);
  };
  const submit = async () => {
    if (busy) return;
    saveExamCode(examId, key, code);
    setRan(null);
    setGraded(null);
    setBusy("채점 준비 중…");
    try {
      const g = await gradeSql(task, code, setBusy);
      recordExamSubmit(examId, key, g.ok);
      setGraded(g);
    } catch {
      setGraded({ ok: false, message: "채점하지 못했어요. 실행기 상태를 확인하고 다시 제출하세요." });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <SqlStatement no={no} task={task} />
      <section className="min-w-0 space-y-3">
        <DialectToggle />
        <SqlEditor value={code} onChange={onCode} onRun={runIt} onRunAlt={submit} minHeight="min-h-[20rem]" />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={runIt} disabled={!!busy} className="rounded-lg border border-stone-700 px-4 py-2 text-sm text-stone-200 hover:border-stone-500 disabled:opacity-50">
            ▶ 예시 데이터로 실행
          </button>
          <button type="button" onClick={submit} disabled={!!busy} className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-500 disabled:opacity-50">
            제출 · 채점
          </button>
          <span className="text-xs text-stone-500">Ctrl+Enter 실행 · Ctrl+Shift+Enter 제출</span>
          {solved ? <span className="ml-auto text-sm font-medium text-emerald-400">✓ 맞힌 문제</span> : null}
        </div>
        <div aria-live="polite" className="space-y-2 text-sm">
          {busy ? <p className="text-stone-400">{busy}</p> : null}
          {graded ? <p className={graded.ok ? "font-medium text-emerald-300" : "text-red-300"}>{graded.message}</p> : null}
          {ran ? <SqlResult result={ran} /> : null}
        </div>
      </section>
    </div>
  );
}

function SqlResult({ result }: { result: QueryResult }) {
  if (result.error) return <p className="whitespace-pre-wrap text-red-300">{result.error}</p>;
  return (
    <div className="max-h-72 overflow-auto rounded-lg border border-stone-800">
      <table className="min-w-full text-left font-mono text-[13px] tabular-nums">
        <thead className="sticky top-0 bg-stone-900 text-stone-400">
          <tr>
            {result.columns.map((c) => (
              <th key={c} className="whitespace-nowrap px-2 py-1 font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((r, i) => (
            <tr key={i} className="border-t border-stone-800 text-stone-200">
              {r.map((v, j) => (
                <td key={j} className="whitespace-nowrap px-2 py-1">
                  {v === null ? <span className="text-stone-500">NULL</span> : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-stone-800 px-2 py-1 text-xs tabular-nums text-stone-500">
        {result.rows.length}행{result.truncated ? " (일부만 표시)" : ""}
      </p>
    </div>
  );
}

function Results({ exam, run, best }: { exam: ExamDef; run: ExamRun; best?: { solved: number; total: number; timeMs: number } }) {
  const dialect = useSqlDialect();
  const tasks = tasksOf(run, dialect);
  const used = (run.finishedAt ?? run.startedAt) - run.startedAt;
  const solved = run.solved.length;
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="mx-auto w-full max-w-3xl space-y-5">
      <div className="rounded-2xl border border-amber-700/50 bg-gradient-to-br from-amber-950/40 to-stone-900/80 p-6 text-center">
        <p className="text-sm font-medium text-amber-500">{exam.title} 결과</p>
        <p className="mt-2 text-4xl font-bold tabular-nums text-stone-100">
          {solved} / {tasks.length}
        </p>
        <p className="mt-1 text-sm tabular-nums text-stone-400">
          걸린 시간 {clock(used)} / 제한 {run.minutes}분 · +{run.xp || examXp(solved, tasks.length)} XP
        </p>
        <VerdictBadge verdict={passVerdict(exam, solved)} exam={exam} />
        {best ? (
          <p className="mt-1 text-xs tabular-nums text-stone-500">
            최고 기록 {best.solved} / {best.total} · {clock(best.timeMs)}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => clearExamRun(exam.id)}
          className="mt-4 rounded-lg bg-amber-600 px-5 py-2.5 font-semibold text-stone-950 hover:bg-amber-500"
        >
          다시 도전{Array.isArray(exam.items) ? "" : " (새 문제)"}
        </button>
      </div>
      <ol className="space-y-2">
        {tasks.map((t, i) => {
          const key = itemKey(t.item);
          const ok = run.solved.includes(key);
          const tries = run.submits[key] ?? 0;
          return (
            <li key={key} className="rounded-xl border border-stone-800 bg-stone-900/60 p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={`tabular-nums font-semibold ${ok ? "text-emerald-400" : "text-red-300"}`}>
                  {i + 1}. {ok ? "✓" : "✗"}
                </span>
                <span className="font-medium text-stone-100">{t.title}</span>
                <span className="text-xs text-stone-500">{t.kind}</span>
                <span className="ml-auto text-xs tabular-nums text-stone-500">제출 {tries}회</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                <button type="button" onClick={() => setOpen(open === key ? null : key)} className="text-stone-400 underline-offset-2 hover:text-stone-200 hover:underline">
                  {open === key ? "정답 코드 닫기" : "정답 코드 보기"}
                </button>
                {t.reviewHref ? (
                  <>
                    <Link href={t.reviewHref} className="text-amber-400 hover:text-amber-300">
                      복습 페이지에서 다시 풀기 →
                    </Link>
                    <FavoriteButton
                      compact
                      fav={{
                        href: t.reviewHref,
                        title: t.title,
                        track: t.lang === "sql" ? "sql" : "algo",
                        label: t.item.kind === "mock" || t.item.kind === "sqlMock" ? `모의고사 ${t.item.id}` : t.lang === "sql" ? `SQL ${t.item.id}` : `문제 ${t.item.id}`,
                      }}
                    />
                  </>
                ) : null}
              </div>
              {open === key ? (
                <div className="mt-2 grid gap-2 md:grid-cols-2">
                  <Pre label="내 코드" sql={t.lang === "sql"}>{run.codes[key] || "(비어 있음)"}</Pre>
                  <Pre label="정답 코드" sql={t.lang === "sql"}>{t.answer}</Pre>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const VERDICT_TONE: Record<PassVerdict, string> = {
  safe: "text-emerald-400",
  border: "text-amber-300",
  short: "text-red-300",
};

const VERDICT_TEXT: Record<PassVerdict, string> = {
  safe: "실전 기준으로 안전하게 통과할 수 있는 점수예요. 다른 세트나 더 짧은 시간으로도 같은 점수를 내 보세요.",
  border: "후기로 알려진 합격선 근처예요. 붙을 수도, 떨어질 수도 있어요. 한 문제를 더 확실히 가져가는 연습이 필요해요.",
  short: "알려진 합격선보다 아래예요. 틀린 문제의 정답 코드로 복기하고 관련 챕터를 다시 돌아보세요.",
};

function VerdictBadge({ verdict, exam }: { verdict: PassVerdict; exam: ExamDef }) {
  const line = passLine(exam);
  return (
    <div className="mx-auto mt-3 max-w-md space-y-1">
      <p className={`text-lg font-bold ${VERDICT_TONE[verdict]}`}>
        {verdict === "safe" ? "✅" : verdict === "border" ? "⚠️" : "⛔"} {PASS_LABEL[verdict]}
      </p>
      <p className="text-xs text-stone-400">{VERDICT_TEXT[verdict]}</p>
      <p className="text-xs tabular-nums text-stone-500">
        기준: {line.safe}솔 이상 안전 · {line.border}솔 경계
      </p>
    </div>
  );
}

function PassLineNote({ exam, total }: { exam: ExamDef; total: number }) {
  const line = passLine(exam);
  return (
    <div className="space-y-1.5 rounded-xl border border-stone-700 bg-stone-950/50 p-3 text-sm">
      <p className="font-semibold text-stone-100">
        🎯 합격 안전선 <span className="tabular-nums text-emerald-400">{line.safe}솔</span>
        <span className="tabular-nums text-stone-400">
          {" "}
          / {total} · 경계 {line.border}솔
        </span>
      </p>
      <p className="text-xs leading-5 text-stone-400">
        SW마에스트로 코딩테스트 대비 기준이에요. 실제 시험은 5문제(SQL 1 + 알고리즘 4)이고, 공개된 합격 후기에서 추정한 커트라인은 15기 약 1.5~2솔, 16기 약 2.5~3솔(경쟁률 19:1)이었어요.
        정답률 50%를 경계선으로, 가장 높은 추정 컷(3 / 5 = 60%)을 넘는 점수를 안전선으로 잡았어요.
        {exam.track === "sql" ? " SQL은 실전에서 대부분 맞히는 문제라 기준을 더 높게 잡았어요." : ""} 공식 기준이 아닌 후기 기반 추정치예요.
      </p>
    </div>
  );
}
