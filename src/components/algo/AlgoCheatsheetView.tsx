"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PROBLEMS_BY_DIFFICULTY, isProblemDone } from "@/games/algo/allProblems";
import { getCampBoss, getCampStage } from "@/games/algo/camp";
import { getConceptLesson, getPractice } from "@/games/algo/chapters";
import { SHEET_GROUPS, SHEET_TOPICS, getSheetTopic, type SheetTopic } from "@/games/algo/sheet";
import { CHEATSHEET_TITLE } from "@/games/algo/syntax";
import { getAlgoProgress, getServerAlgoProgress, subscribeAlgo, visitCheatsheet } from "@/lib/algoStorage";
import FavoriteButton from "@/components/favorites/FavoriteButton";
import TopStats from "./TopStats";
import { Codes, Mixups, Part, Picture, SelfCheck, TopicWords, Why } from "./sheet/SheetParts";
import { DIFFICULTY_TONE } from "./train/bits";

const subscribeHash = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};
const readHash = () => window.location.hash.slice(1);

/** Everything a beginner may type to find a topic: its name, clues and signals. */
const FIND = new Map(SHEET_TOPICS.map((t) => [t.id, [t.title, t.one, ...t.clues, ...SHEET_TOPICS[0].signals!.filter((s) => s.to === t.id).map((s) => s.clue)].join(" ").toLowerCase()]));

/** One topic at a time; the address (#stack) names it. */
export default function AlgoCheatsheetView() {
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const topic = getSheetTopic(hash) ?? SHEET_TOPICS[0];
  const [query, setQuery] = useState("");
  const article = useRef<HTMLElement>(null);

  useEffect(() => {
    visitCheatsheet();
  }, []);
  useEffect(() => {
    if (getSheetTopic(hash)) article.current?.scrollIntoView({ block: "start" });
  }, [hash]);

  const at = SHEET_TOPICS.indexOf(topic);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = SHEET_TOPICS.filter((t) => words.every((w) => FIND.get(t.id)!.includes(w)));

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
          <h1 className="text-2xl font-bold tracking-tight text-stone-100 sm:text-3xl">{CHEATSHEET_TITLE}</h1>
          <FavoriteButton fav={{ href: "/dsa/cheatsheet", title: CHEATSHEET_TITLE, track: "algo", label: "Cheatsheet" }} />
        </div>
        <p className="max-w-2xl text-[15px] leading-7 text-stone-400">
          외우지 않아도 돼요. 왜 그렇게 하는지 알면 코드는 다시 만들 수 있어요. 모든 코드는 프로그래머스와 SW마에스트로처럼 solution 함수로 썼어요.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label="주제" className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto">
          <label className="block text-sm font-medium text-stone-300">
            문제에 나온 말로 찾기
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="예: 괄호, 최소 횟수, 구간"
              className="mt-1.5 w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 text-base font-normal text-stone-100 outline-none placeholder:text-stone-500 focus:border-amber-500 sm:text-sm"
            />
          </label>
          <div className="mt-4 max-h-64 space-y-4 overflow-y-auto rounded-xl border border-stone-800 p-3 lg:max-h-none lg:overflow-visible lg:border-0 lg:p-0">
            {SHEET_GROUPS.map((g) => {
              const items = shown.filter((t) => t.group === g);
              return items.length ? (
                <div key={g}>
                  <p className="mb-1 text-xs font-semibold text-stone-500">{g}</p>
                  <ul>
                    {items.map((t) => (
                      <li key={t.id}>
                        <a
                          href={`#${t.id}`}
                          aria-current={t === topic ? "true" : undefined}
                          className={`block rounded-lg px-2.5 py-2 text-sm leading-5 lg:py-1.5 ${t === topic ? "bg-amber-500/15 font-semibold text-amber-200" : "text-stone-300 hover:bg-stone-800 hover:text-amber-200"}`}
                        >
                          {t.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;
            })}
            {shown.length ? null : (
              <p className="text-sm leading-6 text-stone-400">
                맞는 주제가 없어요. 더 짧은 말로 찾거나{" "}
                <a href="#signals" onClick={() => setQuery("")} className="text-amber-300 underline underline-offset-2">
                  도구 고르기
                </a>
                를 펼쳐 보세요.
              </p>
            )}
          </div>
        </nav>

        <article ref={article} key={topic.id} className="min-w-0 max-w-3xl scroll-mt-4 space-y-8">
          <Topic topic={topic} />
          <nav aria-label="이전 · 다음 주제" className="flex flex-wrap justify-between gap-3 border-t border-stone-800 pt-5 text-sm">
            {at > 0 ? (
              <a href={`#${SHEET_TOPICS[at - 1].id}`} className="rounded-lg border border-stone-700 px-4 py-2 text-stone-300 hover:border-amber-600">
                ← {SHEET_TOPICS[at - 1].title}
              </a>
            ) : (
              <span />
            )}
            {at < SHEET_TOPICS.length - 1 ? (
              <a href={`#${SHEET_TOPICS[at + 1].id}`} className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-stone-950 hover:bg-amber-400">
                {SHEET_TOPICS[at + 1].title} →
              </a>
            ) : null}
          </nav>
        </article>
      </div>
    </main>
  );
}

function Topic({ topic: t }: { topic: SheetTopic }) {
  return (
    <>
      <h2 className="text-xl font-bold text-stone-100 sm:text-2xl">{t.title}</h2>
      <Picture topic={t} />
      {t.signals ? (
        <Part title="문제에 이런 말이 있으면">
          <ul className="divide-y divide-stone-800 rounded-xl border border-stone-800">
            {t.signals.map((s) => (
              <li key={s.to}>
                <a href={`#${s.to}`} className="group grid gap-x-4 px-4 py-3 text-[15px] leading-6 hover:bg-stone-900 sm:grid-cols-2">
                  <span className="text-stone-200">{s.clue}</span>
                  <span className="text-stone-400">
                    {s.think}
                    <span className="block font-semibold text-amber-300 group-hover:text-amber-200">{getSheetTopic(s.to)!.title} →</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Part>
      ) : (
        <Part title="문제에 이런 말이 있으면 떠올려요">
          <ul className="flex flex-wrap gap-2 text-sm">
            {t.clues.map((c) => (
              <li key={c} className="rounded-lg border border-stone-700 px-3 py-1.5 text-stone-200">
                {c}
              </li>
            ))}
          </ul>
        </Part>
      )}
      {t.table ? (
        <Part title="제한사항의 N으로 고르기">
          <div className="overflow-x-auto rounded-xl border border-stone-800">
            <table className="w-full min-w-[30rem] text-left text-sm tabular-nums">
              <thead className="text-xs text-stone-500">
                <tr>
                  {t.table.heads.map((h) => (
                    <th key={h} className="px-3 py-2 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800 text-stone-300">
                {t.table.rows.map((r) => (
                  <tr key={r[0]}>
                    {r.map((x, i) => (
                      <td key={x} className={`px-3 py-2 ${i === 0 ? "font-medium whitespace-nowrap text-amber-200" : ""}`}>
                        {x}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Part>
      ) : null}
      <Part title="코드로 옮기기">
        <Codes topic={t} />
      </Part>
      <Part title="왜 그럴까?">
        <Why items={t.why} />
      </Part>
      <Part title="헷갈리기 쉬운 곳">
        <Mixups topic={t} />
      </Part>
      <Part title="이해했는지 확인하기">
        <p className="mb-2 text-sm text-stone-400">먼저 머릿속으로 답해 보고 눌러서 확인하세요.</p>
        <SelfCheck items={t.check} />
      </Part>
      <TopicWords topic={t} />
      <Practice topic={t} />
    </>
  );
}

const learnTitle = (id: string) => (getCampStage(id) ?? getPractice(id) ?? getConceptLesson(id))?.title ?? getCampBoss(id)!.name;

function Practice({ topic: t }: { topic: SheetTopic }) {
  const progress = useSyncExternalStore(subscribeAlgo, getAlgoProgress, getServerAlgoProgress);
  const problems = t.problems.map((id) => PROBLEMS_BY_DIFFICULTY.find((p) => p.id === id)!);
  return (
    <Part title="직접 풀어 보기 (쉬운 것부터)">
      <ul className="divide-y divide-stone-800 rounded-xl border border-stone-800 text-sm">
        {problems.map((p) => (
          <li key={p.id}>
            <Link href={p.href} className="flex items-center gap-3 px-4 py-2.5 text-stone-200 hover:bg-stone-900 hover:text-amber-200">
              <span className={`shrink-0 text-xs font-semibold ${DIFFICULTY_TONE[p.difficulty]}`}>{p.difficulty}</span>
              <span className="min-w-0 flex-1">{p.title}</span>
              {progress && isProblemDone(p, progress) ? <span className="shrink-0 text-xs text-emerald-400">해결</span> : null}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 mb-2 text-sm text-stone-400">더 천천히 배우고 싶으면 레슨으로 가요.</p>
      <ul className="flex flex-wrap gap-2 text-sm">
        {t.learn.map((id) => (
          <li key={id}>
            <Link href={getPractice(id) ? `/dsa/practice/${id}` : `/dsa/learn/${id}`} className="block rounded-lg border border-stone-700 px-3 py-1.5 text-stone-300 hover:border-amber-600 hover:text-amber-300">
              {learnTitle(id)}
            </Link>
          </li>
        ))}
      </ul>
    </Part>
  );
}
