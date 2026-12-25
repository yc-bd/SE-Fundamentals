import FavoriteButton from "@/components/favorites/FavoriteButton";
import OutsideCheck from "@/components/favorites/OutsideCheck";
import { PRACTICE } from "@/games/algo/practice";

/** Similar problems on 백준 and 프로그래머스 for a problem, practice or mission. */
export default function PracticeLinks({ id }: { id: string }) {
  const links = PRACTICE[id];
  if (!links?.length) return null;
  return (
    <section className="rounded-xl border border-stone-800 bg-stone-950/40 p-3">
      <h3 className="text-sm font-semibold text-stone-100">실전 연습 · 같은 유형</h3>
      <p className="mb-2 text-xs text-stone-500">여기서 푼 뒤 백준·프로그래머스에서 한 번 더 풀어 보세요. 새 탭에서 열려요. 풀었으면 ✓, 헷갈리면 ☆를 누르세요.</p>
      <ul className="flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.url} className="flex items-center gap-1">
            <a
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 px-2.5 py-1.5 text-sm text-stone-200 hover:border-amber-500 hover:text-amber-300"
            >
              <span className={`rounded px-1 text-[10px] font-semibold ${l.site === "백준" ? "bg-sky-900 text-sky-200" : "bg-emerald-900 text-emerald-200"}`}>{l.site}</span>
              <span className="tabular-nums text-stone-400">{l.id}</span>
              {l.title} ↗
            </a>
            <OutsideCheck url={l.url} title={l.title} />
            <FavoriteButton compact fav={{ href: l.url, title: l.title, track: "algo", label: `${l.site} ${l.id}` }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
