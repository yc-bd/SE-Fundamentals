"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { tables, type Cell } from "@/games/sql/dataset";
import type { QueryResult } from "@/games/sql/judge";
import { sqlProblemsOf } from "@/games/sql/levels";
import {
  DIALECT_DIFFS,
  ORDER_DEMO,
  ORDER_DEMO_SQL,
  RUN_ORDER,
  SOLVE_STEPS,
  SQL_CHEATSHEET_ID,
  SQL_CHEATSHEET_TITLE,
  WRITE_ORDER,
  type SqlCheatChapter,
  type SqlFunc,
} from "@/games/sql/cheatsheet";
import { sheetIn } from "@/games/sql/content";
import { DIALECT_LABEL, type Dialect } from "@/games/sql/dialect";
import TopStats from "@/components/algo/TopStats";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import DialectToggle, { useSqlDialect } from "./DialectToggle";
import SqlEditor from "./SqlEditor";
import { SqlHighlight } from "./SqlHighlight";
import { bootSqlRunner, getSqlRunnerStatus, runSql, subscribeSqlRunner } from "./sqlRunner";

const tocOf = (chapters: SqlCheatChapter[], db: string): { id: string; label: string }[] => [
  { id: "order", label: "작성 순서 · 실행 순서" },
  { id: "solve", label: "문제 푸는 순서" },
  ...chapters.map((c) => ({ id: c.id, label: `${c.level ? `${c.level}. ` : ""}${c.title}` })),
  { id: "funcs", label: `${db} 함수 사전` },
  { id: "checklist", label: "제출 전 체크리스트" },
  { id: "dialects", label: "MySQL · PostgreSQL 차이" },
];

const TAG_STYLE: Record<string, string> = {
  MySQL: "bg-sky-950 text-sky-300",
  주의: "bg-amber-950 text-amber-300",
};

export default function SqlCheatsheetView() {
  const dialect = useSqlDialect();
  const db = DIALECT_LABEL[dialect];
  const sheet = sheetIn(dialect);
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <Link href="/sql" className="whitespace-nowrap text-stone-400 hover:text-stone-200">
            ← SQL 수련
          </Link>
          <TopStats compact />
        </div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium tracking-widest text-amber-500 uppercase">SQL · 레벨 1 전에</p>
            <h1 className="text-2xl font-bold tracking-tight text-stone-100 sm:text-3xl">{SQL_CHEATSHEET_TITLE}</h1>
          </div>
          <FavoriteButton fav={{ href: `/sql/${SQL_CHEATSHEET_ID}`, title: SQL_CHEATSHEET_TITLE, track: "sql", label: "Cheatsheet" }} />
        </div>
        <p className="max-w-3xl text-sm leading-6 text-stone-400">
          SQL 코딩테스트에 필요한 문법과 팁을 레벨 순서대로 한 장에 모았어요. 쓰는 순서와 실행되는 순서부터 보고, 문제를 풀다 막히면 해당 장을 펼쳐 보세요. ▶
          실행 버튼은 도서관 예시 DB에서 바로 돌아가고, 쿼리를 고쳐서 실행해 볼 수도 있어요.
        </p>
        <DialectToggle note />
        <TableRef />
      </header>

      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="목차" className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto">
          <details className="group rounded-2xl border border-stone-800 bg-stone-900/60 p-3 lg:open:border-stone-800" open>
            <summary className="cursor-pointer list-none text-sm font-semibold text-stone-200">
              <span className="mr-1 inline-block text-stone-500 transition-transform group-open:rotate-90">▸</span>목차
            </summary>
            <ol className="mt-2 grid gap-0.5 text-sm sm:grid-cols-2 lg:grid-cols-1">
              {tocOf(sheet.chapters, db).map((t, i) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="flex gap-2 rounded-md px-2 py-1 text-stone-400 hover:bg-stone-800 hover:text-amber-300">
                    <span className="w-5 shrink-0 text-right text-stone-600 tabular-nums">{i + 1}</span>
                    <span className="min-w-0">{t.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </details>
        </nav>

        <div className="min-w-0 space-y-8">
          <OrderSection rules={sheet.rules} dialect={dialect} />
          <Section id="solve" title="문제 푸는 순서">
            <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-6 text-stone-300">
              {SOLVE_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </Section>
          {sheet.chapters.map((c) => (
            <ChapterSection key={c.id} chapter={c} dialect={dialect} />
          ))}
          <FuncSection groups={sheet.funcs} db={db} />
          <Section id="checklist" title="제출 전 체크리스트">
            <ul className="grid gap-1.5 text-sm text-stone-300 sm:grid-cols-2">
              {sheet.checklist.map((s) => (
                <li key={s} className="flex gap-2 rounded-lg border border-stone-800 bg-stone-950/40 px-3 py-2">
                  <span className="text-emerald-400">☐</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Section>
          <Section id="dialects" title="MySQL · PostgreSQL 차이">
            <p className="mb-3 text-sm text-stone-400">
              같은 일을 두 데이터베이스에서 어떻게 쓰는지 나란히 봐요. 지금 고른 쪽(<span className="text-amber-300">{db}</span>)이 이 사이트의 설명 · 답안 · 실행
              엔진에 쓰여요. 시험에서 어떤 데이터베이스를 고를 수 있는지는 공지에서 먼저 확인하세요.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="text-xs text-stone-500">
                  <tr>
                    <th className="py-1.5 pr-3 font-medium">하는 일</th>
                    <th className="py-1.5 pr-3 font-medium">MySQL</th>
                    <th className="py-1.5 font-medium">PostgreSQL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {DIALECT_DIFFS.map((d) => (
                    <tr key={d.job}>
                      <td className="py-1.5 pr-3 text-stone-300">{d.job}</td>
                      <td className="py-1.5 pr-3 font-mono text-[12.5px] text-sky-300">{d.mysql}</td>
                      <td className="py-1.5 pr-3 font-mono text-[12.5px] text-emerald-300">{d.postgres}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
          <div className="flex flex-wrap gap-3">
            <Link href="/sql/1-1" className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-950 hover:bg-amber-400">
              레벨 1 문제 풀러 가기 →
            </Link>
            <a href="#order" className="rounded-lg border border-stone-700 px-4 py-2 text-sm text-stone-300 hover:border-amber-600">
              ↑ 맨 위로
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

function Section({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5">
      <h2 className="mb-3 text-lg font-semibold text-stone-100">
        {kicker ? <span className="mr-2 text-amber-500 tabular-nums">{kicker}</span> : null}
        {title}
      </h2>
      {children}
    </section>
  );
}

function FuncSection({ groups, db }: { groups: { group: string; items: SqlFunc[] }[]; db: string }) {
  const [onlyTop, setOnlyTop] = useState(false);
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  return (
    <Section id="funcs" title={`${db} 함수 사전`}>
      <p className="mb-3 text-sm leading-6 text-stone-400">
        코딩테스트에서 쓰는 {db} 함수를 종류별로 모았어요. 오른쪽은 {db} 실행 결과예요. <span className="text-amber-300">★</span>는 코테에 자주 나오는
        함수예요.
      </p>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="함수 · 설명으로 찾기 (예: NULL, 날짜, 반올림)"
          aria-label={`${db} 함수 찾기`}
          className="min-w-48 flex-1 rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-sm text-stone-200 placeholder:text-stone-600 focus:border-amber-600 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setOnlyTop((v) => !v)}
          aria-pressed={onlyTop}
          className={`rounded-lg border px-3 py-1.5 text-sm ${onlyTop ? "border-amber-500 bg-amber-500/15 text-amber-300" : "border-stone-700 text-stone-400 hover:border-amber-600"}`}
        >
          ★ 코테 단골만
        </button>
      </div>
      <div className="space-y-4">
        {groups.map((g) => {
          const items = g.items.filter(
            (f) => (!onlyTop || f.top) && (!needle || `${g.group} ${f.fn} ${f.desc} ${f.ex}`.toLowerCase().includes(needle)),
          );
          if (!items.length) return null;
          return (
            <div key={g.group}>
              <h3 className="mb-1.5 text-sm font-semibold text-stone-200">{g.group}</h3>
              <ul className="divide-y divide-stone-800/80 rounded-xl border border-stone-800 bg-stone-950/40 px-3">
                {items.map((f) => (
                  <li key={f.fn} className="grid gap-x-4 gap-y-0.5 py-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
                    <div>
                      <code className="font-mono text-[12.5px] leading-5 break-words text-amber-200">
                        {f.top ? <span className="mr-1 text-amber-400" title="코테 단골">★</span> : null}
                        {f.fn}
                      </code>
                      <div className="text-xs leading-5 text-stone-400">{f.desc}</div>
                    </div>
                    <div className="font-mono text-[12px] leading-5 break-words">
                      <span className="text-stone-300">{f.ex}</span>
                      <span className="mx-1.5 text-stone-600">→</span>
                      <span className="text-emerald-300">{f.out}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function TableRef() {
  const ts = tables("sample");
  return (
    <details className="group max-w-3xl rounded-xl border border-stone-800 bg-stone-900/40 px-3 py-2 text-sm">
      <summary className="cursor-pointer list-none text-stone-400">
        <span className="mr-1 inline-block text-stone-600 transition-transform group-open:rotate-90">▸</span>
        예제 DB 테이블 보기 ({ts.map((t) => t.name).join(", ")})
      </summary>
      <ul className="mt-2 space-y-1.5">
        {ts.map((t) => (
          <li key={t.name}>
            <span className="font-mono font-semibold text-amber-300">{t.name}</span>
            <span className="ml-2 text-xs text-stone-500">{t.desc}</span>
            <div className="font-mono text-[12px] leading-5 text-stone-400">{t.columns.map((c) => c.name).join(", ")}</div>
          </li>
        ))}
      </ul>
    </details>
  );
}

function OrderSection({ rules, dialect }: { rules: { rule: string; why: string }[]; dialect: Dialect }) {
  return (
    <Section id="order" title="SQL 작성 순서 vs 실행 순서">
      <p className="mb-4 text-sm leading-6 text-stone-400">
        SQL은 SELECT부터 쓰지만 DB는 FROM부터 실행해요. 이 차이 하나로 &lsquo;왜 WHERE에서 별칭을 못 쓰지?&rsquo; 같은 질문이 대부분 풀려요.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <OrderList title="✍️ 작성 순서 (쓰는 순서)" items={WRITE_ORDER} tone="text-stone-300" />
        <OrderList title="⚙️ 실행 순서 (DB가 처리하는 순서)" items={RUN_ORDER} tone="text-amber-300" />
      </div>

      <h3 className="mt-5 mb-2 text-sm font-semibold text-stone-200">같은 쿼리, 실행 순서 번호로 읽기</h3>
      <div className="rounded-xl border border-stone-800 bg-stone-950 p-3 font-mono text-[13px] leading-7">
        {ORDER_DEMO.map((l) => (
          <div key={l.line} className="flex gap-3">
            <span className="inline-flex h-6 w-6 shrink-0 translate-y-0.5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-stone-950 tabular-nums">
              {l.step}
            </span>
            <span className="text-stone-200">{l.line}</span>
          </div>
        ))}
      </div>
      <div className="mt-2">
        <RunBox key={dialect} title="위 쿼리 실행해 보기" sql={ORDER_DEMO_SQL} dialect={dialect} />
      </div>

      <h3 className="mt-5 mb-2 text-sm font-semibold text-stone-200">실행 순서로 설명되는 규칙</h3>
      <ul className="space-y-2">
        {rules.map((r) => (
          <li key={r.rule} className="rounded-lg border border-stone-800 bg-stone-950/40 px-3 py-2">
            <div className="text-sm font-medium text-stone-100">{r.rule}</div>
            <div className="text-xs leading-5 text-stone-400">{r.why}</div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function OrderList({ title, items, tone }: { title: string; items: { clause: string; role: string }[]; tone: string }) {
  return (
    <div className="rounded-xl border border-stone-800 bg-stone-950/40 p-3">
      <div className="mb-2 text-sm font-semibold text-stone-200">{title}</div>
      <ol className="space-y-1">
        {items.map((it, i) => (
          <li key={it.clause} className="flex items-baseline gap-2 text-sm">
            <span className="w-5 shrink-0 text-right text-stone-500 tabular-nums">{i + 1}</span>
            <span className={`shrink-0 font-mono font-semibold ${tone}`}>{it.clause}</span>
            <span className="min-w-0 text-xs text-stone-500">{it.role}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ChapterSection({ chapter: c, dialect }: { chapter: SqlCheatChapter; dialect: Dialect }) {
  const first = c.level ? sqlProblemsOf(c.level)[0] : undefined;
  return (
    <Section id={c.id} title={c.title} kicker={c.level ? `레벨 ${c.level}` : undefined}>
      <p className="-mt-1 mb-3 text-sm text-stone-400">{c.summary}</p>
      <ul className="divide-y divide-stone-800/80 rounded-xl border border-stone-800 bg-stone-950/40 px-3">
        {c.rows.map((r) => (
          <li key={r.code} className="grid gap-x-4 gap-y-0.5 py-2 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <code className="font-mono text-[12.5px] leading-5 whitespace-pre-wrap break-words text-stone-200">
              <SqlHighlight code={r.code} />
            </code>
            <span className="text-xs leading-5 text-stone-400">
              {r.tag ? <span className={`mr-1.5 rounded px-1.5 py-0.5 text-[10.5px] font-semibold ${TAG_STYLE[r.tag] ?? "bg-stone-800 text-stone-300"}`}>{r.tag}</span> : null}
              {r.desc}
            </span>
          </li>
        ))}
      </ul>
      <ul className="mt-3 space-y-1.5">
        {c.tips.map((t) => (
          <li key={t} className="flex gap-2 text-sm leading-6 text-stone-300">
            <span aria-hidden>💡</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 space-y-2">
        {c.examples.map((e) => (
          <RunBox key={`${dialect}:${e.title}`} title={e.title} sql={e.sql} dialect={dialect} />
        ))}
      </div>
      {first ? (
        <Link href={`/sql/${first.id}`} className="mt-3 inline-block text-sm font-medium text-amber-400 hover:text-amber-300">
          레벨 {c.level} 문제 풀기 →
        </Link>
      ) : null}
    </Section>
  );
}

function RunBox({ title, sql, dialect }: { title: string; sql: string; dialect: Dialect }) {
  const status = useSyncExternalStore(subscribeSqlRunner, () => getSqlRunnerStatus(dialect), () => "idle" as const);
  const [text, setText] = useState(sql);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      await bootSqlRunner(dialect);
      setResult(await runSql(dialect, "sample", text, 50));
    } catch (e) {
      setResult({ columns: [], rows: [], error: e instanceof Error ? e.message : String(e) });
    }
    setBusy(false);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: the text stays selectable.
    }
  };
  const lines = text.split("\n").length;

  return (
    <details className="group rounded-xl border border-stone-800 bg-stone-950/40">
      <summary className="cursor-pointer list-none px-3 py-2 text-sm">
        <span className="mr-1 inline-block text-stone-500 transition-transform group-open:rotate-90">▸</span>
        <span className="text-stone-500">예제 ·</span> <span className="font-medium text-stone-200">{title}</span>
      </summary>
      <div className="space-y-2 border-t border-stone-800 p-3">
        <div style={{ height: `${Math.min(Math.max(lines + 1, 4), 17) * 1.25 + 1.75}rem` }}>
          <SqlEditor value={text} onChange={setText} onRun={run} minHeight="min-h-0" label={`${title} 쿼리`} />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={run}
            disabled={busy}
            className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
          >
            {busy ? (status === "loading" ? `${DIALECT_LABEL[dialect]} 엔진 불러오는 중…` : "실행 중…") : "▶ 실행"}
          </button>
          <button type="button" onClick={copy} className="rounded-lg border border-stone-700 px-3 py-1.5 text-stone-300 hover:border-amber-600">
            {copied ? "복사됨 ✓" : "복사"}
          </button>
          {text !== sql ? (
            <button type="button" onClick={() => setText(sql)} className="rounded-lg border border-stone-700 px-3 py-1.5 text-stone-300 hover:border-amber-600">
              되돌리기
            </button>
          ) : null}
          {status === "loading" && busy ? <span className="text-xs text-stone-500">처음 한 번 몇 초 걸려요</span> : null}
        </div>
        {result ? <Result result={result} /> : null}
      </div>
    </details>
  );
}

function Result({ result }: { result: QueryResult }) {
  if (result.error) return <pre className="whitespace-pre-wrap break-words rounded-lg bg-red-950/30 p-3 font-mono text-[13px] leading-6 text-red-300">{result.error}</pre>;
  if (result.rows.length === 0) return <p className="text-sm text-stone-500">결과가 0행이에요.</p>;
  return (
    <div className="rounded-lg border border-stone-800">
      <div className="max-h-72 overflow-auto">
        <table className="w-full border-collapse text-[12.5px] tabular-nums">
          <thead className="sticky top-0 bg-stone-900">
            <tr>
              {result.columns.map((c, i) => (
                <th key={i} className="whitespace-nowrap border-b border-stone-700 px-2.5 py-1.5 text-left font-mono font-medium text-stone-300">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((r, i) => (
              <tr key={i} className="odd:bg-stone-950/40">
                {r.map((v: Cell, j) => (
                  <td key={j} className={`whitespace-nowrap px-2.5 py-1 ${v === null ? "italic text-stone-600" : "text-stone-200"}`}>
                    {v === null ? "NULL" : String(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-stone-800 px-2.5 py-1 text-xs text-stone-500 tabular-nums">
        {result.rows.length}
        {result.truncated ? "+" : ""}행{result.timeMs !== undefined ? ` · ${result.timeMs}ms` : ""}
      </div>
    </div>
  );
}
