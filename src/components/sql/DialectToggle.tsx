"use client";

import { useSyncExternalStore } from "react";
import { DIALECT_LABEL, DIALECTS, type Dialect } from "@/games/sql/dialect";
import { getAlgoProgress, setSqlDialect, subscribeAlgo } from "@/lib/algoStorage";

const read = (): Dialect => getAlgoProgress().sqlDialect;
const onServer = (): Dialect => "mysql";

/** The dialect the learner studies with; one setting for every SQL page. */
export const useSqlDialect = () => useSyncExternalStore(subscribeAlgo, read, onServer);

/** MySQL / PostgreSQL switch. Every page that shows SQL has one. */
export default function DialectToggle({ note = false, className = "" }: { note?: boolean; className?: string }) {
  const dialect = useSqlDialect();
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      <div role="group" aria-label="학습할 데이터베이스" className="inline-flex rounded-lg border border-stone-700 bg-stone-950 p-0.5">
        {DIALECTS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setSqlDialect(d)}
            aria-pressed={d === dialect}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              d === dialect ? "bg-amber-500 text-stone-950" : "text-stone-400 hover:text-stone-100"
            }`}
          >
            {DIALECT_LABEL[d]}
          </button>
        ))}
      </div>
      {note ? <span className="text-xs text-stone-500">문법 설명 · 답안 · 실행 엔진이 모두 바뀌어요. 푼 기록은 함께 써요.</span> : null}
    </div>
  );
}
