import { badges, rankOf } from "@/games/algo/gamify";
import type { AlgoProgress } from "@/lib/algoStorage";

/** Current rank and the XP left to the next one. */
export function RankCard({ xp }: { xp: number }) {
  const r = rankOf(xp);
  const pct = r.next === null ? 100 : Math.round(((xp - r.from) / (r.next - r.from)) * 100);
  return (
    <section className="rounded-2xl border border-amber-700/50 bg-amber-500/10 p-4" aria-label="내 등급">
      <div className="flex items-center gap-3">
        <span className="text-4xl" aria-hidden>
          {r.icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-stone-100">
            <span className="tabular-nums text-amber-300">Lv.{r.level}</span> {r.name}
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-800">
            <div className="h-full rounded-full bg-amber-400 transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-xs tabular-nums text-stone-400">{r.next === null ? `${xp} XP · 최고 등급` : `다음 등급까지 ${r.next - xp} XP`}</p>
        </div>
      </div>
    </section>
  );
}

export function BadgeCard({ progress }: { progress: AlgoProgress }) {
  const all = badges(progress);
  return (
    <section className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
      <h2 className="mb-3 flex items-baseline justify-between font-semibold text-stone-100">
        배지
        <span className="text-sm font-normal tabular-nums text-stone-500">
          {all.filter((b) => b.earned).length}/{all.length}
        </span>
      </h2>
      <ul className="grid gap-2 text-sm">
        {all.map((b) => (
          <li key={b.name} className="flex items-center gap-3">
            <span className={`text-2xl ${b.earned ? "" : "opacity-25 grayscale"}`} aria-hidden>
              {b.icon}
            </span>
            <span className="min-w-0">
              <span className={`block font-medium ${b.earned ? "text-amber-200" : "text-stone-400"}`}>
                {b.name}
                {b.earned ? <span className="sr-only"> (획득)</span> : null}
              </span>
              <span className="block text-xs text-stone-500">{b.how}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
