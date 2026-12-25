import Link from "next/link";
import { MAIN_TOPICS, isTopicMastered, topicHref, topicProgress, type TrainProgress } from "@/games/algo/data/curriculum";

const ROW = 92;
const NODE = 60;
const ROWS = Math.max(...MAIN_TOPICS.map((t) => t.at!.row)) + 1;
const HEIGHT = ROWS * ROW - (ROW - NODE);

/** Down from the parent, across just above the child, down into it. */
function line(from: { row: number; x: number }, to: { row: number; x: number }) {
  const y1 = from.row * ROW + NODE;
  const y2 = to.row * ROW;
  return `M ${from.x} ${y1} V ${y2 - (ROW - NODE) / 2} H ${to.x} V ${y2}`;
}

/** The core SW Maestro topics as an RPG world map: current stage and mastered crowns. */
export default function RoadmapTree({ progress, current }: { progress: TrainProgress; current?: string }) {
  return (
    <nav aria-label="로드맵" className="relative" style={{ height: HEIGHT }}>
      <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        {MAIN_TOPICS.flatMap((t) =>
          t.parents.map((id) => (
            <path key={`${id}-${t.id}`} d={line(MAIN_TOPICS.find((x) => x.id === id)!.at!, t.at!)} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={1.5} className="stroke-stone-600" />
          )),
        )}
      </svg>
      {MAIN_TOPICS.map((t) => {
        const { done, total } = topicProgress(t, progress);
        const mastered = isTopicMastered(t, progress);
        const active = current === t.id;
        return (
          <Link
            key={t.id}
            href={topicHref(t.id)}
            aria-label={`${t.order}. ${t.ko}, ${total}문제 중 ${done}문제 해결${mastered ? ", 정복 완료" : ""}`}
            className={`absolute flex w-[31%] max-w-44 -translate-x-1/2 flex-col justify-between rounded-xl border px-2 py-1.5 hover:border-amber-400 sm:px-3 ${
              active ? "border-amber-500 bg-amber-950" : mastered ? "border-emerald-600 bg-emerald-950/30" : "border-stone-700 bg-stone-900"
            }`}
            style={{ left: `${t.at!.x}%`, top: t.at!.row * ROW, height: NODE }}
          >
            <span className="line-clamp-2 break-keep text-center text-xs leading-4 font-semibold text-stone-100 sm:text-[13px]">
              <span className="mr-1 text-amber-500 tabular-nums">{t.order}</span>
              {t.ko}
              {mastered ? <span className="ml-1" aria-hidden>👑</span> : active ? <span className="ml-1" aria-hidden>🔥</span> : null}
            </span>
            <span className="block h-1.5 overflow-hidden rounded-full bg-stone-700">
              <span className={`block h-full rounded-full ${mastered ? "bg-emerald-500" : "bg-amber-400"}`} style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
