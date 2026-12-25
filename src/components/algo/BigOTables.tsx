import { BIG_O_SCALE, BIG_O_SOURCE, SORTS, STRUCTURES, type Cost } from "@/games/algo/bigO";

const TONE = ["text-emerald-300", "text-amber-300", "text-rose-300"];
const FAST = ["O(1)", "O(log N)", "O(K)"];
const toneOf = (c: string) => (c === "–" ? "text-stone-600" : FAST.includes(c) ? TONE[0] : c.includes("²") && !c.includes("log") ? TONE[2] : TONE[1]);

function CostCell({ cost }: { cost: Cost }) {
  const [average, worst] = typeof cost === "string" ? [cost, null] : cost;
  return (
    <td className="px-2 py-1.5 align-top font-mono text-[12.5px] whitespace-nowrap">
      <span className={toneOf(average)}>{average}</span>
      {worst ? <span className="block text-[11px] text-stone-500">최악 {worst}</span> : null}
    </td>
  );
}

function Table({ title, note, heads, rows }: { title: string; note: string; heads: string[]; rows: { name: string; en: string; top?: boolean; costs: Cost[] }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-stone-200">{title}</h3>
      <p className="mb-1.5 text-xs leading-5 text-stone-500">{note}</p>
      <div className="overflow-x-auto rounded-xl border border-stone-800 bg-stone-950/40">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="text-xs text-stone-500">
            <tr>
              {heads.map((h) => (
                <th key={h} className="px-2 py-1.5 font-medium first:pl-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-800/80">
            {rows.map((r) => (
              <tr key={r.en}>
                <td className="py-1.5 pr-2 pl-3 align-top">
                  <span className={r.top ? "font-medium text-stone-100" : "text-stone-400"}>
                    {r.top ? <span className="mr-1 text-amber-400" title="먼저 외우기">★</span> : null}
                    {r.name}
                  </span>
                  <span className="block text-[11px] text-stone-500">{r.en}</span>
                </td>
                {r.costs.map((c, i) => (
                  <CostCell key={i} cost={c} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Growth rates, data structure operations and sorting, after bigocheatsheet.com. */
export default function BigOTables() {
  return (
    <div className="mt-4 space-y-5">
      <div>
        <h3 className="mb-1.5 text-sm font-semibold text-stone-200">빠른 순서</h3>
        <ol className="grid gap-1.5 sm:grid-cols-2">
          {BIG_O_SCALE.map((s, i) => (
            <li key={s.o} className="flex items-baseline gap-2 rounded-lg border border-stone-800 bg-stone-950/40 px-3 py-1.5 text-sm">
              <span className="w-4 shrink-0 text-xs text-stone-600 tabular-nums">{i + 1}</span>
              <span className={`w-24 shrink-0 font-mono font-semibold ${TONE[s.tone]}`}>{s.o}</span>
              <span className="text-xs text-stone-400">
                {s.name} · {s.when}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Table
        title="자료구조 연산"
        note="평균이에요. 최악이 더 느리면 아래에 따로 적었어요. ★부터 외우세요."
        heads={["자료구조", "접근", "탐색", "삽입", "삭제", "공간"]}
        rows={STRUCTURES.map((s) => ({ ...s, costs: [s.access, s.search, s.insert, s.remove, s.space] }))}
      />
      <Table
        title="배열 정렬"
        note="K는 값의 범위나 자릿수예요."
        heads={["정렬", "최선", "평균", "최악", "공간"]}
        rows={SORTS.map((s) => ({ ...s, costs: [s.best, s.average, s.worst, s.space] }))}
      />
      <p className="text-xs text-stone-500">
        참고:{" "}
        <a href={BIG_O_SOURCE} target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-300">
          Big-O Cheat Sheet ↗
        </a>
      </p>
    </div>
  );
}
