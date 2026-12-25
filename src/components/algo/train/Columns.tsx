import Link from "next/link";
import type { ReactNode } from "react";
import { MAIN_TOPICS, topicHref, trainHref, type Topic } from "@/games/algo/data/curriculum";
import type { AlgoProgress } from "@/lib/algoStorage";

export type Pane = "list" | "read" | "write";

/** The three columns, or tabs below 1024px. */
export function Columns({
  title,
  steps,
  list,
  read,
  write,
  writeLabel,
  pane,
  onPane,
}: {
  title: ReactNode;
  steps?: ReactNode;
  list: ReactNode;
  read: ReactNode;
  write: ReactNode;
  /** Tab name of the right column on a phone. */
  writeLabel: string;
  pane: Pane;
  onPane: (p: Pane) => void;
}) {
  const col = "min-w-0 lg:block lg:h-[calc(100dvh-8.5rem)] lg:overflow-y-auto";
  const tabs: [Pane, string][] = [
    ["list", "목록"],
    ["read", "읽기"],
    ["write", writeLabel],
  ];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-3 sm:px-6">
        {title}
        {steps}
      </div>
      <div className="mx-4 mb-3 grid grid-cols-3 gap-1 rounded-xl border border-stone-800 bg-stone-900 p-1 sm:mx-6 lg:hidden" role="group" aria-label="화면 전환">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={pane === id} onClick={() => onPane(id)} className={`rounded-lg py-1.5 text-sm font-medium ${pane === id ? "bg-stone-700 text-amber-200" : "text-stone-400"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)] content-start gap-5 px-4 pb-6 sm:px-6 lg:grid-cols-[12.5rem_minmax(0,1fr)_minmax(0,1.1fr)] lg:pb-0">
        <div className={`${col} ${pane === "list" ? "" : "hidden"}`}>{list}</div>
        <div className={`${col} lg:pr-2 lg:pb-6 ${pane === "read" ? "" : "hidden"}`}>{read}</div>
        <div className={`${col} lg:pb-6 ${pane === "write" ? "" : "hidden"}`}>{write}</div>
      </div>
    </>
  );
}

export function TopicList({ topic, problem, progress }: { topic: Topic; problem?: string; progress: AlgoProgress }) {
  const topics = topic.optional ? [...MAIN_TOPICS, topic] : MAIN_TOPICS;
  return (
    <nav aria-label="카테고리와 문제" className="space-y-0.5 pb-6 text-sm">
      {topics.map((t) => {
        const here = t.id === topic.id;
        const done = t.problems.length > 0 && t.problems.every((x) => progress.trainSolved.includes(x.id));
        return (
          <div key={t.id}>
            <Link href={topicHref(t.id)} aria-current={here ? "true" : undefined} className={`flex gap-2 rounded-lg px-2 py-1.5 hover:bg-stone-800 ${here ? "font-semibold text-amber-200" : "text-stone-400"}`}>
              <span className="w-5 text-right text-stone-500 tabular-nums">{t.order || "+"}</span>
              <span className="min-w-0 flex-1">{t.ko}</span>
              {done ? <span className="text-emerald-400">✓</span> : null}
            </Link>
            {here && t.problems.length ? (
              <ul className="mb-2 ml-4 border-l border-stone-700 pl-2">
                {t.problems.map((x) => (
                  <li key={x.id}>
                    <Link
                      href={trainHref(x.id)}
                      aria-current={x.id === problem ? "page" : undefined}
                      className={`flex gap-2 rounded-lg px-2 py-1.5 leading-5 hover:bg-stone-800 ${x.id === problem ? "bg-stone-800 text-stone-100" : "text-stone-400"}`}
                    >
                      <span className="min-w-0 flex-1">{x.title}</span>
                      {progress.trainSolved.includes(x.id) ? <span className="text-emerald-400">✓</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
