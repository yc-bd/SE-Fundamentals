"use client";

/**
 * Shared gamified "path" UI (algorithm, SQL and gomoku pages): sticky header
 * with streak/XP, unit banners, zigzag round nodes with a start bubble, and
 * the sidebar cards (today's quests, stats).
 */
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { dailyQuests, dayKey } from "@/games/algo/gamify";
import type { AlgoProgress } from "@/lib/algoStorage";
import TopStats from "@/components/algo/TopStats";

export type NodeState = "done" | "current" | "open" | "locked";

export interface UiNode {
  key: string;
  icon: string;
  title: string;
  /** Small label above the title, e.g. "문제 · 3-2". */
  kind: string;
  href: string;
  state: NodeState;
  xp?: number;
  /** Optional nodes never get the "시작" marker and read "보기" instead of "+XP". */
  optional?: boolean;
  /** Bigger red node with its own button text. */
  boss?: boolean;
  /** Similar problems on another site: next to the node on wide screens, in the bubble otherwise. */
  links?: { site: string; title: string; url: string }[];
}

/** Gentle zigzag, in px. */
const OFFSETS = [0, 44, 66, 44, 0, -44, -66, -44];

const NODE_STYLE: Record<NodeState, string> = {
  done: "bg-emerald-600 border-emerald-800 hover:bg-emerald-500",
  current: "bg-amber-500 border-amber-700 hover:bg-amber-400",
  open: "bg-stone-700 border-stone-900 hover:bg-stone-600",
  locked: "bg-stone-800 border-stone-900 cursor-default",
};

const CARD_STYLE: Record<NodeState, string> = {
  done: "border-emerald-700/60 bg-emerald-950/25 hover:border-emerald-500",
  current: "border-amber-500/80 bg-amber-500/10 ring-1 ring-amber-500/30 hover:border-amber-400",
  open: "border-stone-700 bg-stone-900/70 hover:border-amber-600/70",
  locked: "border-stone-800 bg-stone-900/30 opacity-65",
};

export function PathHeader({ title, back = "/", backLabel = "로비로", children }: { title: string; back?: string; backLabel?: string; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 w-full border-b border-stone-800 bg-stone-950/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <Link href={back} className="text-sm text-stone-400 hover:text-stone-200" aria-label={backLabel}>
            ←
          </Link>
          <span className="font-semibold whitespace-nowrap text-stone-100">{title}</span>
        </div>
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <TopStats />
          {children}
        </div>
      </div>
    </header>
  );
}

/** Selected node (one bubble open at a time), Esc to close, scroll to the current node once. */
export function usePathSelection(): { selected: string | null; toggle: (key: string) => void; currentRef: RefObject<HTMLLIElement | null> } {
  const [selected, setSelected] = useState<string | null>(null);
  const currentRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center" });
  }, []);
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return { selected, toggle: (key) => setSelected((s) => (s === key ? null : key)), currentRef };
}

function UnitBanner({
  kicker,
  title,
  goal,
  open,
  done,
  total,
  fold,
}: {
  kicker: string;
  title: string;
  goal?: string;
  open: boolean;
  done: number;
  total: number;
  /** Makes the whole banner a button that folds the unit. */
  fold: { expanded: boolean; onToggle: () => void; controls: string };
}) {
  return (
    <div className={`relative flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${open ? "border-amber-700/50 bg-amber-500/10" : "border-stone-800 bg-stone-900/50"} hover:border-amber-500/70`}>
      <div className="min-w-0">
        <p className={`text-xs font-medium ${open ? "text-amber-400" : "text-stone-600"}`}>{kicker}</p>
        <h2 className={`font-semibold ${open ? "text-stone-100" : "text-stone-500"}`}>
          <button
            type="button"
            aria-expanded={fold.expanded}
            aria-controls={fold.controls}
            onClick={fold.onToggle}
            className="text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-amber-400"
          >
            {title}
          </button>
        </h2>
        {goal ? <p className="line-clamp-2 text-sm text-stone-500">{goal}</p> : null}
      </div>
      <span className={`flex shrink-0 items-center gap-3 text-sm tabular-nums ${total && done === total ? "text-emerald-400" : "text-stone-500"}`}>
        {!open ? "🔒" : total ? `${done === total ? "✓ " : ""}${done}/${total}` : ""}
        <svg viewBox="0 0 20 20" aria-hidden className={`h-5 w-5 text-stone-400 transition-transform motion-reduce:transition-none ${fold.expanded ? "rotate-180" : ""}`}>
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}

/** Units folded or unfolded by hand, per page. Kept until a reload, so coming back from a problem looks the same. */
let foldedByHand: Readonly<Record<string, boolean>> = {};
const remember = (key: string, expanded: boolean) => (foldedByHand = { ...foldedByHand, [key]: expanded });

/** Fold state of one page's units. `atFirst`: names from `unfoldedAtFirst` (games/path/units.ts). */
export function useUnitFolds(page: string, atFirst: readonly string[]) {
  const [byHand, setByHand] = useState(foldedByHand);
  return (name: string) => {
    const key = `${page}:${name}`;
    const expanded = byHand[key] ?? atFirst.includes(name);
    return { expanded, onToggle: () => setByHand(remember(key, !expanded)) };
  };
}

/** One level or unit of a path: a banner that folds the steps below it. Every path page builds its units with this. */
export function PathUnitSection({
  id,
  fold,
  lockedHint,
  children,
  ...banner
}: {
  /** Unique on the page. */
  id: string;
  fold: { expanded: boolean; onToggle: () => void };
  /** What opens this unit; shown while it is locked. */
  lockedHint?: ReactNode;
  children: ReactNode;
  kicker: string;
  title: string;
  goal?: string;
  open: boolean;
  done: number;
  total: number;
}) {
  return (
    <section aria-label={`${banner.kicker} ${banner.title}`}>
      <UnitBanner {...banner} fold={{ ...fold, controls: id }} />
      <div id={id} hidden={!fold.expanded} className="pb-8">
        {fold.expanded ? (
          <>
            {!banner.open && lockedHint ? <p className="mt-4 text-center text-sm text-stone-400 tabular-nums">{lockedHint}</p> : null}
            {children}
          </>
        ) : null}
      </div>
    </section>
  );
}

export function NodeTrail({
  nodes,
  selection,
}: {
  nodes: UiNode[];
  selection: { selected: string | null; toggle: (key: string) => void; currentRef: RefObject<HTMLLIElement | null> };
}) {
  return (
    <>
      <ol className="flex flex-col items-center gap-8 pt-10 lg:hidden">
        {nodes.map((n, i) => (
          <li
            key={n.key}
            ref={n.state === "current" ? selection.currentRef : undefined}
            className="relative"
            style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)`, zIndex: selection.selected === n.key ? 30 : undefined }}
          >
            <NodeButton node={n} selected={selection.selected === n.key} onSelect={() => selection.toggle(n.key)} />
            {n.links?.length ? (
              <ul aria-label={`${n.title}, 비슷한 문제`} className="absolute top-1/2 left-full ml-3 hidden w-44 -translate-y-1/2 space-y-0.5 text-xs leading-5 sm:block">
                <li className="text-[11px] leading-4 text-stone-500">{n.links[0].site}</li>
                {n.links.slice(0, 3).map((l) => (
                  <li key={l.url} className="truncate">
                    <OutsideLink link={l} dim={n.state === "locked"} />
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
      <ol className="hidden gap-3 pt-4 lg:grid lg:grid-cols-2 xl:grid-cols-3">
        {nodes.map((n) => (
          <li key={n.key} className="flex">
            <DesktopNodeCard node={n} />
          </li>
        ))}
      </ol>
    </>
  );
}

function DesktopNodeCard({ node }: { node: UiNode }) {
  const { state } = node;
  const playable = state !== "locked";
  const actionLabel = node.optional
    ? "보기 →"
    : state === "done"
      ? "다시 하기 →"
      : `${node.boss ? "도전" : "시작"}${node.xp ? ` +${node.xp} XP` : ""} →`;

  const headerAndTitle = (
    <div className="flex items-start gap-3">
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl ${
          node.boss && state !== "done"
            ? "bg-rose-700/80"
            : state === "done"
              ? "bg-emerald-600/30"
              : state === "current"
                ? "bg-amber-500/25"
                : "bg-stone-800"
        }`}
        aria-hidden
      >
        <span className={state === "locked" ? "opacity-40 grayscale" : ""}>{node.icon}</span>
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="text-[11px] font-medium text-stone-400">{node.kind}</span>
          {state === "current" ? (
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">진행 중</span>
          ) : state === "done" ? (
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">완료</span>
          ) : null}
        </div>
        <p className={`text-sm font-semibold leading-5 ${state === "locked" ? "text-stone-400" : "text-stone-100"}`}>
          {node.title}
        </p>
      </div>
    </div>
  );

  const actionRow = playable ? (
    <span
      className={`mt-3 block text-xs font-semibold tabular-nums ${
        state === "done" || node.optional ? "text-stone-300" : "text-amber-300"
      }`}
    >
      {actionLabel}
    </span>
  ) : (
    <p className="mt-3 text-xs text-stone-500">앞 단계를 먼저 끝내면 열려요</p>
  );

  return (
    <div className={`flex w-full flex-col justify-between rounded-2xl border p-4 transition-colors ${CARD_STYLE[state]}`}>
      {playable ? (
        <Link href={node.href} className="flex flex-1 flex-col justify-between outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:rounded-lg">
          {headerAndTitle}
          {actionRow}
        </Link>
      ) : (
        <div className="flex flex-1 flex-col justify-between">
          {headerAndTitle}
          {actionRow}
        </div>
      )}
      {node.links?.length ? (
        <ul aria-label={`${node.title}, 비슷한 문제`} className="mt-3 space-y-0.5 border-t border-stone-800/80 pt-2 text-xs leading-5">
          {node.links.slice(0, 3).map((l) => (
            <li key={l.url} className="truncate">
              <OutsideLink link={l} dim={state === "locked"} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function OutsideLink({ link, dim }: { link: { site: string; title: string; url: string }; dim?: boolean }) {
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" title={`${link.site} · ${link.title}`} className={`${dim ? "text-stone-500" : "text-emerald-300/90"} hover:text-amber-300 hover:underline`}>
      {link.title} ↗
    </a>
  );
}

function NodeButton({ node, selected, onSelect }: { node: UiNode; selected: boolean; onSelect: () => void }) {
  const { state } = node;
  const playable = state !== "locked";
  return (
    <>
      {state === "current" && !selected ? (
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce rounded-lg border border-amber-600 bg-stone-900 px-2 py-0.5 text-xs font-bold whitespace-nowrap text-amber-300">
          시작
        </span>
      ) : null}
      <button
        type="button"
        onClick={onSelect}
        aria-label={`${node.title} ${node.kind} (${state === "done" ? "완료" : state === "locked" ? "잠김" : "열림"})`}
        aria-expanded={selected}
        className={`relative grid place-items-center border-b-4 transition-transform active:translate-y-0.5 active:border-b-2 ${
          node.boss ? "h-20 w-20 rounded-3xl text-4xl" : "h-16 w-16 rounded-full text-2xl"
        } ${node.boss && state !== "done" ? "border-rose-900 bg-rose-700 hover:bg-rose-600" : NODE_STYLE[state]} ${
          state === "current" ? "ring-4 ring-amber-500/30" : ""
        }`}
      >
        <span className={state === "locked" ? "opacity-30 grayscale" : ""}>{node.icon}</span>
        {state === "done" ? (
          <span className="absolute -right-1 -bottom-1 grid h-6 w-6 place-items-center rounded-full border-2 border-stone-950 bg-emerald-400 text-xs font-bold text-stone-950">
            ✓
          </span>
        ) : null}
      </button>
      {selected ? (
        <div className={`absolute left-1/2 z-10 w-64 -translate-x-1/2 rounded-2xl border border-stone-700 bg-stone-900 p-4 shadow-xl shadow-black/40 ${node.boss ? "top-[5.6rem]" : "top-[4.6rem]"}`}>
          <p className="text-xs font-medium text-stone-500">{node.kind}</p>
          <p className="mt-0.5 font-semibold text-stone-100">{node.title}</p>
          {node.boss && state === "open" ? <p className="mt-1 text-xs leading-5 text-stone-400">앞 스테이지를 건너뛰고 바로 도전해도 돼요. 이기면 이 구역을 정복해요.</p> : null}
          {playable ? (
            <Link
              href={node.href}
              className={`mt-3 block rounded-xl border-b-4 py-2 text-center font-bold ${
                state === "done" || node.optional
                  ? "border-stone-900 bg-stone-700 text-stone-100 hover:bg-stone-600"
                  : "border-amber-700 bg-amber-500 text-stone-950 hover:bg-amber-400"
              }`}
            >
              {node.optional ? "보기" : state === "done" ? "다시 하기" : `${node.boss ? "도전" : "시작"}${node.xp ? ` +${node.xp} XP` : ""}`}
            </Link>
          ) : (
            <p className="mt-2 text-sm text-stone-500">앞 단계를 먼저 끝내면 열려요.</p>
          )}
          {node.links?.length ? (
            <div className="mt-3 border-t border-stone-800 pt-2 text-sm">
              <p className="text-xs text-stone-500">{node.links[0].site} 비슷한 문제</p>
              <ul className="mt-1 space-y-1">
                {node.links.map((l) => (
                  <li key={l.url}>
                    <OutsideLink link={l} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

export function QuestCard({ progress }: { progress: AlgoProgress }) {
  const quests = dailyQuests(progress.days[dayKey()], progress.goal);
  return (
    <section className="rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
      <h2 className="mb-3 font-semibold text-stone-100">오늘의 퀘스트</h2>
      <ul className="space-y-3">
        {quests.map((q) => {
          const ok = q.value >= q.target;
          return (
            <li key={q.label}>
              <div className="flex justify-between text-sm">
                <span className={ok ? "text-emerald-400" : "text-stone-300"}>
                  {ok ? "✓ " : ""}
                  {q.label}
                </span>
                <span className="tabular-nums text-stone-500">
                  {Math.min(q.value, q.target)}/{q.target}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-800">
                <div className={`h-full rounded-full transition-[width] ${ok ? "bg-emerald-500" : "bg-amber-400"}`} style={{ width: `${Math.min(100, (q.value / q.target) * 100)}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function StatCard({ rows }: { rows: { label: string; value: string; accent?: boolean }[] }) {
  return (
    <section className="space-y-1 rounded-2xl border border-stone-800 bg-stone-900/60 p-4 text-sm">
      {rows.map((r) => (
        <div key={r.label} className="flex justify-between text-stone-400">
          <span>{r.label}</span>
          <span className={`tabular-nums ${r.accent ? "font-semibold text-amber-300" : "text-stone-200"}`}>{r.value}</span>
        </div>
      ))}
    </section>
  );
}

export const SIDEBAR_CLASS = "space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto";
export const LAYOUT_CLASS = "mx-auto grid w-full max-w-7xl flex-1 grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8 lg:px-10 lg:py-8 xl:grid-cols-[minmax(0,1fr)_22rem]";
