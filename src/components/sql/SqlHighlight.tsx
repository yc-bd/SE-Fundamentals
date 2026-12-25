"use client";

import { tokenizeSql, type SqlTokenKind } from "@/games/sql/tokenize";
import { useSqlDialect } from "./DialectToggle";

const COLOR: Partial<Record<SqlTokenKind, string>> = {
  keyword: "text-sky-400",
  function: "text-amber-300",
  string: "text-emerald-300",
  number: "text-orange-300",
  comment: "text-stone-500",
  op: "text-stone-400",
};

/** Coloured SQL as inline spans. Only colours differ, so it lines up with a textarea. */
export function SqlHighlight({ code }: { code: string }) {
  const dialect = useSqlDialect();
  return tokenizeSql(code, dialect).map((t, i) =>
    COLOR[t.kind] ? (
      <span key={i} className={COLOR[t.kind]}>
        {t.text}
      </span>
    ) : (
      t.text
    ),
  );
}

/** Read-only code block. */
export function SqlCode({ code, className = "" }: { code: string; className?: string }) {
  return (
    <pre className={`overflow-x-auto rounded-lg bg-stone-950 p-3 font-mono text-[13px] leading-6 text-stone-200 ${className}`}>
      <SqlHighlight code={code} />
    </pre>
  );
}
