"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { answersIn, getLevelIn, getProblem, problemIn, usedTermsIn, vizIn } from "@/games/sql/content";
import { tables, type Cell } from "@/games/sql/dataset";
import type { Dialect } from "@/games/sql/dialect";
import { columnNote, compare, type QueryResult, type Verdict } from "@/games/sql/judge";
import { SQL_PROBLEMS, getSqlLevel, sqlCoreOf, sqlLevelUnlocked, sqlSolveXp, type SqlProblem } from "@/games/sql/levels";
import type { SqlTerm } from "@/games/sql/terms";
import { SQL_MOCK_GROUP, SQL_MOCK_GROUP_LABEL, SQL_MOCK_PROBLEMS } from "@/games/sql/mockProblems";
import {
  getAlgoProgress,
  getServerAlgoProgress,
  recordMockSolve,
  recordSqlSolve,
  revealSqlUpTo,
  saveSqlDraft,
  sqlDraftKey,
  subscribeAlgo,
  type AlgoProgress,
} from "@/lib/algoStorage";
import { Visualizer } from "@/components/algo/Visualizer";
import TopStats from "@/components/algo/TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import OutsideCheck from "@/components/favorites/OutsideCheck";
import DialectToggle, { useSqlDialect } from "./DialectToggle";
import SqlEditor from "./SqlEditor";
import { SqlCode, SqlHighlight } from "./SqlHighlight";
import { bootSqlRunner, getSqlLoadError, getSqlRunnerStatus, runSql, subscribeSqlRunner, type SqlRunnerStatus } from "./sqlRunner";

type Tab = "concept" | "problem" | "hints" | "solution";
const TABS: { id: Tab; label: string }[] = [
  { id: "concept", label: "① 개념" },
  { id: "problem", label: "② 문제" },
  { id: "hints", label: "③ 힌트" },
  { id: "solution", label: "④ 해설" },
];

/** `mock`: a random-mock-exam problem (`/sql/mock/[id]`) shown for review: no level, no lock, no XP. */
export default function SqlProblemView({ id, mock = false }: { id: string; mock?: boolean }) {
  const dialect = useSqlDialect();
  const source = getProblem(id, mock)!;
  const problem = problemIn(source, dialect);
  const level = mock ? null : getLevelIn(problem.level, dialect);
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const solvedNow = mock ? !!progress?.mockSolved.includes(`sqlMock:${id}`) : !!progress?.sqlSolved.includes(id);
  const href = mock ? `/sql/mock/${id}` : `/sql/${id}`;

  useEffect(() => {
    bootSqlRunner(dialect).catch(() => {});
  }, [dialect]);

  const header = (
    <header className="space-y-1">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="flex flex-wrap gap-x-4">
          <Link href={mock ? "/sql/mock" : "/sql"} className="whitespace-nowrap text-stone-400 hover:text-stone-200">
            {mock ? "← 랜덤 모의고사 문제" : "← SQL 레벨"}
          </Link>
          {/* Every core problem is also a step of the algorithm path. */}
          {!mock && !problem.extra ? (
            <Link href="/dsa/path" className="whitespace-nowrap text-stone-400 hover:text-stone-200">
              학습 경로
            </Link>
          ) : null}
        </span>
        <TopStats compact />
        <a href={`/sql/cheatsheet#lv-${problem.level}`} target="_blank" rel="noopener" className="whitespace-nowrap text-amber-400 hover:text-amber-300">
          SQL Cheatsheet ↗
        </a>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-xl font-bold tracking-tight text-stone-100 sm:text-2xl">
          <span className="mr-2 tabular-nums text-amber-500">SQL {problem.id}</span>
          {problem.title}
        </h1>
        <span className="text-sm text-stone-500">
          {level ? `레벨 ${level.level} · ${level.title}` : `랜덤 모의고사 문제 · ${SQL_MOCK_GROUP_LABEL[SQL_MOCK_GROUP[id]]}`}
        </span>
        {problem.exam ? (
          <span className="rounded bg-amber-900/60 px-1.5 py-0.5 text-xs font-semibold text-amber-300">챕터 마무리 코테 문제</span>
        ) : null}
        {solvedNow ? <span className="text-sm font-medium text-emerald-400">✓ 해결</span> : null}
        <span className="ml-auto flex items-center gap-2 self-center">
          <DialectToggle />
          <FavoriteButton fav={{ href, title: problem.title, track: "sql", label: mock ? `모의고사 ${problem.id}` : `SQL ${problem.id}` }} />
        </span>
      </div>
    </header>
  );

  const shell = "mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6";
  if (!progress) return <main className={shell}>{header}</main>;

  if (!mock && !sqlLevelUnlocked(problem.level, progress.sqlSolved)) {
    return (
      <main className={shell}>
        {header}
        <div className="rounded-2xl border border-stone-800 bg-stone-900/60 p-6 text-stone-300">
          <p className="font-medium text-stone-100">아직 잠긴 문제예요.</p>
          <p className="mt-1 text-sm text-stone-400">SQL 레벨 {problem.level - 1}의 문제가 하나만 남으면 열려요.</p>
          <Link href="/sql" className="mt-4 inline-block text-sm font-medium text-amber-400 hover:text-amber-300">
            SQL 레벨로 →
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={shell}>
      {header}
      <Workspace key={id} source={source} problem={problem} dialect={dialect} progress={progress} mock={mock} solved={solvedNow} />
    </main>
  );
}

type Judged = { verdict: Verdict; stage: "sample" | "hidden"; user: QueryResult; expected: QueryResult; xp: number; note: string | null };

/** `source`: the original problem; `problem`: the same one in the chosen dialect. */
interface WorkspaceProps {
  source: SqlProblem;
  problem: SqlProblem;
  dialect: Dialect;
  progress: AlgoProgress;
  mock: boolean;
  solved: boolean;
}

function Workspace(props: WorkspaceProps) {
  const { source, problem, dialect, progress, mock, solved } = props;
  const id = problem.id;
  const firstOfLevel = problem.number === 1;
  const [tab, setTab] = useState<Tab>(solved || !firstOfLevel || mock ? "problem" : "concept");

  return (
    <div className="grid flex-1 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Left: learning panel */}
      <section className="flex min-h-0 min-w-0 flex-col rounded-2xl border border-stone-800 bg-stone-900/60">
        <nav className="flex gap-1 overflow-x-auto border-b border-stone-800 p-2" aria-label="학습 단계">
          {TABS.filter((t) => !mock || t.id !== "concept").map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`flex-1 whitespace-nowrap rounded-lg px-1.5 py-1.5 text-[13px] font-medium transition-colors sm:px-2 sm:text-sm ${
                tab === t.id ? "bg-amber-500 text-stone-950" : "text-stone-400 hover:bg-stone-800 hover:text-stone-200"
              }`}
            >
              {mock ? t.label.slice(2) : t.label}
            </button>
          ))}
        </nav>
        <div className="flex-1 space-y-4 overflow-y-auto p-4 text-[15px] leading-7 text-stone-300 sm:p-5 lg:max-h-[calc(100vh-11rem)]">
          {tab === "concept" ? <ConceptTab problem={problem} dialect={dialect} onNext={() => setTab("problem")} /> : null}
          {tab === "problem" ? <ProblemTab problem={problem} /> : null}
          {tab === "hints" ? <HintsTab problem={problem} revealed={progress.sqlRevealed[id] ?? 0} onSolution={() => setTab("solution")} /> : null}
          {tab === "solution" ? <SolutionTab source={source} problem={problem} dialect={dialect} revealed={progress.sqlRevealed[id] ?? 0} solved={solved} /> : null}
        </div>
      </section>

      <QueryPane key={dialect} {...props} />
    </div>
  );
}

/** Tables, editor and results. One per dialect: each keeps its own draft. */
function QueryPane({ problem, dialect, progress, mock }: WorkspaceProps) {
  const id = problem.id;
  const draftKey = sqlDraftKey(id, dialect);
  const [sql, setSql] = useState(progress.sqlDrafts[draftKey] ?? `SELECT *\nFROM ${problem.tables[0]}\n`);
  const [busy, setBusy] = useState<"run" | "submit" | null>(null);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [judged, setJudged] = useState<Judged | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const outRef = useRef<HTMLDivElement>(null);
  const status = useSyncExternalStore(subscribeSqlRunner, () => getSqlRunnerStatus(dialect), () => "idle" as const);

  const starter = `SELECT *\nFROM ${problem.tables[0]}\n`;
  const reset = () => {
    if (sql !== starter && sql.trim() && !window.confirm("쓴 쿼리를 지우고 처음 상태로 되돌릴까요?")) return;
    onSql(starter);
    setResult(null);
    setJudged(null);
  };

  const onSql = (next: string) => {
    setSql(next);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveSqlDraft(draftKey, next), 400);
  };

  const run = async () => {
    if (busy) return;
    setBusy("run");
    setJudged(null);
    const r = await runSql(dialect, "sample", sql, 500);
    setResult(r);
    setBusy(null);
    outRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const submit = async () => {
    if (busy) return;
    setBusy("submit");
    setResult(null);
    let judgedNow: Judged | null = null;
    for (const stage of ["sample", "hidden"] as const) {
      const user = await runSql(dialect, stage, sql);
      const expected = await runSql(dialect, stage, problem.answer);
      const verdict = compare(user, expected, problem.ordered);
      judgedNow = { verdict, stage, user, expected, xp: 0, note: stage === "sample" ? columnNote(user, problem.columns) : null };
      if (!verdict.ok) break;
    }
    if (judgedNow?.verdict.ok) {
      if (mock) recordMockSolve(`sqlMock:${id}`);
      else judgedNow.xp = recordSqlSolve(id, sqlSolveXp(problem.level));
      judgedNow.note = columnNote(judgedNow.user, problem.columns);
    }
    setJudged(judgedNow);
    setBusy(null);
    outRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const list = mock ? SQL_MOCK_PROBLEMS : SQL_PROBLEMS;
  const nextProblem = list[list.findIndex((p) => p.id === id) + 1];
  // The last problem of a level may wait: say so when only that one is left.
  const oneLeft = !mock && !problem.extra && sqlCoreOf(problem.level).filter((p) => !progress.sqlSolved.includes(p.id)).length === 1;
  const upper = oneLeft ? getSqlLevel(problem.level + 1) : undefined;
  const next = nextProblem
    ? { href: mock ? `/sql/mock/${nextProblem.id}` : `/sql/${nextProblem.id}`, title: nextProblem.title }
    : mock
      ? { href: "/sql/mock", title: "문제 목록" }
      : undefined;

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <TableBrowser names={problem.tables} />
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
        <RunnerState status={status} dialect={dialect} />
        <span>Ctrl+Enter 실행 · Ctrl+Shift+Enter 제출</span>
      </div>
      <div className="h-[19rem] max-h-[60vh] min-h-[12rem] resize-y overflow-hidden rounded-xl">
        <SqlEditor value={sql} onChange={onSql} onRun={run} onRunAlt={submit} minHeight="min-h-0" />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={run}
          disabled={!!busy}
          className="rounded-lg border border-stone-600 px-4 py-2 text-sm font-medium text-stone-100 hover:bg-stone-800 disabled:opacity-50"
        >
          {busy === "run" ? "실행 중…" : "▶ 실행"}
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={!!busy || (sql === starter && !result && !judged)}
          title="쿼리를 처음 상태로 되돌리고 결과를 지워요"
          className="rounded-lg border border-stone-700 px-4 py-2 text-sm text-stone-300 hover:border-amber-600 hover:text-amber-200 disabled:opacity-40"
        >
          ↺ 초기화
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!!busy}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
        >
          {busy === "submit" ? "채점 중…" : "제출 · 채점"}
        </button>
      </div>
      <div ref={outRef} className="space-y-3">
        {judged ? <JudgePanel judged={judged} problem={problem} next={next} upper={upper} /> : null}
        {result ? <ResultBox title="실행 결과 (예시 데이터)" result={result} /> : null}
        {!judged && !result ? (
          <p className="rounded-xl border border-dashed border-stone-800 p-4 text-sm text-stone-500">
            ▶ 실행은 예시 데이터로 결과를 보여 주고, 제출은 예시 데이터와 숨은 데이터 모두에서 정답과 비교해요.
          </p>
        ) : null}
      </div>
    </section>
  );
}

const ENGINE: Record<Dialect, { name: string; build: string; title: string }> = {
  mysql: { name: "MySQL 호환 엔진", build: "MariaDB 11.8", title: "MariaDB 11.8: MySQL에서 갈라져 나온 데이터베이스라 MySQL 문법 그대로 돌아가요" },
  postgres: { name: "PostgreSQL 엔진", build: "PostgreSQL 19 · PGlite", title: "PGlite: PostgreSQL을 브라우저에서 돌아가게 만든 거예요. 문법과 오류 문구가 진짜 PostgreSQL과 같아요" },
};

function RunnerState({ status, dialect }: { status: SqlRunnerStatus; dialect: Dialect }) {
  const { name, build, title } = ENGINE[dialect];
  if (status === "ready")
    return (
      <span className="text-emerald-400" title={title}>
        ● {name} 준비 완료 <span className="text-stone-500">({build})</span>
      </span>
    );
  if (status === "ready-sqlite") return <span className="text-amber-400">● 대체 엔진(SQLite)으로 실행 중 · 이 브라우저에서는 MySQL 호환 엔진을 열 수 없어서 LEFT(), GROUP_CONCAT 등 일부 문법이 달라요</span>;
  if (status === "error")
    return (
      <span className="text-red-400">
        ● 불러오기 실패: {getSqlLoadError(dialect)} (새로고침해 보세요{dialect === "postgres" ? ". 계속 안 되면 위에서 MySQL로 바꿔서 풀 수 있어요" : ""})
      </span>
    );
  return <span className="text-amber-400">● {name} 불러오는 중… (처음 한 번은 약 5MB를 내려받아요)</span>;
}

function ConceptTab({ problem, dialect, onNext }: { problem: SqlProblem; dialect: Dialect; onNext: () => void }) {
  const level = getLevelIn(problem.level, dialect);
  const anim = vizIn(problem.level, dialect);
  return (
    <>
      <h2 className="text-xl font-semibold text-amber-400">{level.title}</h2>
      {level.concept.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {anim ? <Visualizer key={`${anim.id}:${dialect}`} anim={anim} /> : null}
      <div>
        <div className="mb-1 text-xs font-medium text-stone-500">문법 뼈대</div>
        <SqlCode code={level.syntax} />
      </div>
      <div>
        <div className="mb-1 text-sm font-semibold text-stone-200">자주 하는 실수</div>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
          {level.pitfalls.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <button type="button" onClick={onNext} className="text-sm font-medium text-amber-400 hover:text-amber-300">
          이해했어요, 문제 보기 →
        </button>
        <Link href={`/sql/cheatsheet#lv-${problem.level}`} className="text-sm text-stone-400 hover:text-amber-300">
          📘 Cheatsheet에서 레벨 {problem.level} 문법 모아 보기
        </Link>
      </div>
    </>
  );
}

function ProblemTab({ problem }: { problem: SqlProblem }) {
  return (
    <>
      {problem.prompt.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <div className="space-y-1">
        <div className="text-sm font-semibold text-stone-200">출력할 열</div>
        <div className="flex flex-wrap gap-1.5">
          {problem.columns.map((c) => (
            <code key={c} className="rounded bg-stone-800 px-2 py-0.5 font-mono text-[13px] text-amber-200">
              {c}
            </code>
          ))}
        </div>
        <p className="text-xs text-stone-500">{problem.ordered ? "행의 순서까지 채점해요." : "행의 순서는 상관없어요."} 숫자는 15000 과 15000.0 을 같게 봐요.</p>
      </div>
      <div className="space-y-2">
        <div className="text-sm font-semibold text-stone-200">사용하는 테이블</div>
        {tables("sample")
          .filter((t) => problem.tables.includes(t.name))
          .map((t) => (
            <div key={t.name} className="overflow-x-auto rounded-lg border border-stone-800">
              <table className="w-full text-left text-[13px]">
                <caption className="px-3 py-1.5 text-left font-mono text-amber-300">
                  {t.name} <span className="font-sans text-stone-500">· {t.desc}</span>
                </caption>
                <tbody>
                  {t.columns.map((c) => (
                    <tr key={c.name} className="border-t border-stone-800">
                      <td className="whitespace-nowrap px-3 py-1 font-mono text-stone-200">{c.name}</td>
                      <td className="px-2 py-1 font-mono text-xs text-stone-500">{c.type}</td>
                      <td className="px-3 py-1 text-stone-400">{c.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
      </div>
      <PracticeLinks problem={problem} />
    </>
  );
}

function PracticeLinks({ problem }: { problem: SqlProblem }) {
  if (!problem.practice.length) return null;
  return (
    <div className="space-y-1.5 border-t border-stone-800 pt-4">
      <div className="text-sm font-semibold text-stone-200">비슷한 실전 문제 <span className="text-xs font-normal text-stone-500">풀었으면 ✓, 헷갈리면 ☆</span></div>
      <ul className="space-y-1 text-sm">
        {problem.practice.map((l) => (
          <li key={l.id} className="flex items-center gap-2">
            <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-2 text-stone-300 hover:text-amber-300">
              <span className="rounded bg-sky-900/60 px-1.5 py-0.5 text-[11px] text-sky-200">{l.site}</span>
              <span>{l.title}</span>
              {l.site === "LeetCode" ? <span className="shrink-0 text-xs text-stone-500">영어</span> : null}
              <span className="text-xs text-stone-500 tabular-nums">#{l.id} ↗</span>
            </a>
            <OutsideCheck url={l.url} title={l.title} />
            <FavoriteButton compact fav={{ href: l.url, title: l.title, track: "sql", label: `${l.site} ${l.id}` }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function HintsTab({ problem, revealed, onSolution }: { problem: SqlProblem; revealed: number; onSolution: () => void }) {
  const shown = Math.min(revealed, problem.hints.length);
  return (
    <>
      <p className="text-sm text-stone-400">힌트는 하나씩 열려요. 먼저 스스로 조금만 더 생각해 보고 열어 보세요.</p>
      <ol className="space-y-2">
        {problem.hints.slice(0, shown).map((h, i) => (
          <li key={i} className="rounded-lg border border-stone-800 bg-stone-950/50 px-3 py-2 text-sm leading-6">
            <span className="mr-2 font-semibold text-amber-400 tabular-nums">힌트 {i + 1}</span>
            {h}
          </li>
        ))}
      </ol>
      {shown < problem.hints.length ? (
        <button
          type="button"
          onClick={() => revealSqlUpTo(problem.id, shown + 1)}
          className="rounded-lg border border-stone-600 px-3 py-1.5 text-sm text-stone-200 hover:bg-stone-800"
        >
          힌트 {shown + 1} 열기
        </button>
      ) : (
        <button type="button" onClick={onSolution} className="text-sm font-medium text-amber-400 hover:text-amber-300">
          해설 보러 가기 →
        </button>
      )}
    </>
  );
}

function SolutionTab({ source, problem, dialect, revealed, solved }: { source: SqlProblem; problem: SqlProblem; dialect: Dialect; revealed: number; solved: boolean }) {
  const open = solved || revealed > problem.hints.length;
  if (!open) {
    return (
      <div className="space-y-3">
        <p>정답 쿼리와 해설이 있어요. 지금 보면 이 문제는 스스로 푼 경험이 줄어들어요.</p>
        <button
          type="button"
          onClick={() => revealSqlUpTo(problem.id, problem.hints.length + 1)}
          className="rounded-lg border border-stone-600 px-3 py-1.5 text-sm text-stone-200 hover:bg-stone-800"
        >
          그래도 해설 보기
        </button>
      </div>
    );
  }
  const answers = answersIn(source, dialect);
  const terms = usedTermsIn(answers.map((a) => a.sql), problem.level, dialect);
  return (
    <>
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-stone-100">
          {answers.length > 1 ? <>답안 <span className="tabular-nums">{answers.length}</span>가지 · 추천하는 순서예요</> : "정답 쿼리"}
        </h2>
        {answers.map((a, i) => (
          <article key={a.title} className={`rounded-xl border p-3 ${i === 0 ? "border-amber-600/60 bg-amber-950/15" : "border-stone-800 bg-stone-950/30"}`}>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-stone-100">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs tabular-nums ${i === 0 ? "bg-amber-500 text-stone-950" : "bg-stone-800 text-stone-300"}`}>{i + 1}</span>
              {a.title}
            </h3>
            {a.why ? <p className="mt-1.5 text-sm leading-6 text-stone-300">{a.why}</p> : null}
            <SqlCode code={a.sql} className="mt-2" />
          </article>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-semibold text-stone-100">풀이 설명</h2>
        {problem.explain.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
      {terms.fresh.length ? (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-stone-100">{problem.level === 0 ? "레벨에서 다루지 않은 문법" : "아직 배우지 않은 문법"}</h2>
          {terms.fresh.map((t) => (
            <TermCard key={t.id} term={t} />
          ))}
        </section>
      ) : null}
      {terms.known.length ? (
        <details className="group rounded-xl border border-stone-800 bg-stone-950/30">
          <summary className="cursor-pointer list-none px-3 py-2 text-sm text-stone-300 hover:text-stone-100">
            <span className="mr-1.5 inline-block text-stone-500 transition-transform group-open:rotate-90">▸</span>
            배운 문법 다시 보기 <span className="text-stone-500">· {terms.known.map((t) => t.name.split(/[ (]/)[0]).join(", ")}</span>
          </summary>
          <div className="space-y-3 border-t border-stone-800 p-3">
            {terms.known.map((t) => (
              <TermCard key={t.id} term={t} />
            ))}
          </div>
        </details>
      ) : null}
    </>
  );
}

/** What a piece of grammar is for and how to write it. */
function TermCard({ term }: { term: SqlTerm }) {
  return (
    <article className="rounded-xl border border-stone-800 bg-stone-950/40 p-3">
      <h3 className="font-mono text-sm font-semibold text-amber-300">{term.name}</h3>
      <p className="mt-1 text-sm leading-6 text-stone-300">{term.role}</p>
      <ul className="mt-2 divide-y divide-stone-800/80 border-y border-stone-800/80">
        {term.usage.map((u) => (
          <li key={u.code} className="py-1.5">
            <code className="block font-mono text-[12.5px] leading-5 break-words whitespace-pre-wrap text-stone-200">
              <SqlHighlight code={u.code} />
            </code>
            <span className="text-xs leading-5 text-stone-400">{u.desc}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 font-mono text-[12.5px] leading-5 break-words whitespace-pre-wrap">
        <span className="font-sans text-xs text-stone-500">예 </span>
        <SqlHighlight code={term.example.sql} />
        {term.example.out !== undefined ? <span className="text-emerald-300"> → {term.example.out}</span> : null}
      </div>
    </article>
  );
}

function TableBrowser({ names }: { names: string[] }) {
  const all = tables("sample");
  const [active, setActive] = useState(names[0]);
  const [open, setOpen] = useState(true);
  const t = all.find((x) => x.name === active) ?? all[0];
  return (
    <div className="rounded-xl border border-stone-800 bg-stone-900/60">
      <div className="flex items-center gap-1 overflow-x-auto border-b border-stone-800 p-1.5">
        {all.map((x) => (
          <button
            key={x.name}
            type="button"
            onClick={() => {
              setActive(x.name);
              setOpen(true);
            }}
            className={`whitespace-nowrap rounded-md px-2 py-1 font-mono text-xs ${
              x.name === active && open ? "bg-stone-700 text-stone-100" : names.includes(x.name) ? "text-amber-300 hover:bg-stone-800" : "text-stone-500 hover:bg-stone-800"
            }`}
          >
            {x.name}
            <span className="ml-1 text-stone-500 tabular-nums">{x.rows.length}</span>
          </button>
        ))}
        <button type="button" onClick={() => setOpen((o) => !o)} className="ml-auto whitespace-nowrap px-2 py-1 text-xs text-stone-400 hover:text-stone-200">
          {open ? "접기 ▴" : "펼치기 ▾"}
        </button>
      </div>
      {open ? <RowsTable columns={t.columns.map((c) => c.name)} rows={t.rows} maxH="max-h-56" /> : null}
    </div>
  );
}

function RowsTable({ columns, rows, maxH, mark }: { columns: string[]; rows: Cell[][]; maxH: string; mark?: number }) {
  return (
    <div className={`${maxH} overflow-auto`}>
      <table className="w-full border-collapse text-[12.5px] tabular-nums">
        <thead className="sticky top-0 bg-stone-900">
          <tr>
            {columns.map((c, i) => (
              <th key={i} className="whitespace-nowrap border-b border-stone-700 px-2.5 py-1.5 text-left font-mono font-medium text-stone-300">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i === mark ? "bg-red-950/50" : "odd:bg-stone-950/40"}>
              {r.map((v, j) => (
                <td key={j} className={`whitespace-nowrap px-2.5 py-1 ${v === null ? "italic text-stone-600" : "text-stone-200"}`}>
                  {v === null ? "NULL" : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResultBox({ title, result, mark }: { title: string; result: QueryResult; mark?: number }) {
  return (
    <div className="rounded-xl border border-stone-800 bg-stone-900/60">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-800 px-3 py-2 text-sm">
        <span className="font-medium text-stone-200">{title}</span>
        {result.error ? null : (
          <span className="text-xs text-stone-500 tabular-nums">
            {result.rows.length}
            {result.truncated ? "+" : ""}행{result.timeMs !== undefined ? ` · ${result.timeMs}ms` : ""}
          </span>
        )}
      </div>
      {result.error ? (
        <pre className="whitespace-pre-wrap break-words p-3 font-mono text-[13px] leading-6 text-red-300">{result.error}</pre>
      ) : result.rows.length === 0 ? (
        <p className="p-3 text-sm text-stone-500">결과가 0행이에요. 조건이 너무 엄격한지 확인해 보세요.</p>
      ) : (
        <RowsTable columns={result.columns} rows={result.rows} maxH="max-h-80" mark={mark} />
      )}
    </div>
  );
}

function JudgePanel({ judged, problem, next, upper }: { judged: Judged; problem: SqlProblem; next?: { href: string; title: string }; upper?: { level: number; title: string } }) {
  const { verdict, stage, user, expected } = judged;
  if (verdict.ok) {
    return (
      <div className="space-y-2 rounded-xl border border-emerald-700/60 bg-emerald-950/30 p-4">
        <p className="text-lg font-semibold text-emerald-300">정답이에요! 🎉</p>
        <p className="text-sm text-stone-300">
          예시 데이터와 숨은 데이터 모두 정답과 같아요.{judged.xp ? <span className="ml-1 font-medium text-amber-300 tabular-nums">+{judged.xp} XP</span> : null}
        </p>
        {judged.note ? <p className="text-xs text-stone-400">{judged.note}</p> : null}
        {upper ? (
          <p className="text-sm text-amber-200">
            🔓 레벨 <span className="tabular-nums">{upper.level}</span> &apos;{upper.title}&apos;도 열렸어요. 이 레벨의 남은 한 문제는 나중에 풀어도 돼요.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3 pt-1 text-sm">
          {next ? (
            <Link href={next.href} className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-stone-950 hover:bg-amber-400">
              다음 문제: {next.title} →
            </Link>
          ) : (
            <Link href="/sql" className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-stone-950 hover:bg-amber-400">
              마지막 문제 해결! 레벨 목록으로 →
            </Link>
          )}
          {!problem.extra ? (
            <Link href="/dsa/path" className="self-center text-stone-300 hover:text-amber-300">
              학습 경로로
            </Link>
          ) : null}
        </div>
      </div>
    );
  }
  const where = stage === "hidden" ? "예시 데이터에서는 맞았지만 숨은 데이터(행이 더 많고 값이 다른 표)에서 달라요. 특정 값을 직접 적지 않았는지, NULL·동점 같은 경우를 처리했는지 확인하세요." : null;
  return (
    <div className="space-y-3">
      <div className="space-y-1 rounded-xl border border-red-800/60 bg-red-950/30 p-4">
        <p className="font-semibold text-red-300">{verdict.kind === "error" ? "실행 오류" : "아직 달라요"}</p>
        <p className="text-sm leading-6 text-stone-300">{verdict.message}</p>
        {where ? <p className="text-sm leading-6 text-stone-400">{where}</p> : null}
        {judged.note ? <p className="text-xs text-stone-400">{judged.note}</p> : null}
      </div>
      {verdict.kind !== "error" ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-2">
          <ResultBox title={`내 결과 (${stage === "hidden" ? "숨은" : "예시"} 데이터)`} result={user} mark={verdict.row} />
          {stage === "sample" ? <ResultBox title="기대한 결과 (예시 데이터)" result={expected} mark={verdict.row} /> : null}
        </div>
      ) : null}
      {problem.ordered && verdict.kind === "order" ? <p className="text-xs text-stone-500">이 문제는 행 순서까지 채점해요.</p> : null}
    </div>
  );
}
