"use client";

/**
 * "한 줄씩 실행해 보기": plays a program line by line. Left: the code. Right:
 * every variable drawn the way people picture it (a 2D list is a grid, i sits
 * under a[i]), with no memory model to learn. A list reachable under two names
 * is drawn in both places and marked as one. On top: what the line did, in
 * words. The words come from games/algo/trace.ts.
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  buildTrace,
  cursors,
  kindName,
  letters,
  plain,
  realIndex,
  shared,
  type Cursor,
  type RawTrace,
  type TraceFrame,
  type TraceObject,
  type TraceStep,
  type TraceValue,
} from "@/games/algo/trace";
import { bootRunner, runPython, tracePython, type RunOutput } from "./pyRunner";

const AUTO_MS = 1800;

interface Loaded {
  steps: TraceStep[];
  stdout: string;
  truncated: boolean;
  /** Plain run, when the trace stopped early. */
  full?: RunOutput;
}

/** Button that opens the step-by-step player for `code`. */
export function TraceButton({ code, input, label = "👣 한 줄씩 실행", title = "한 줄씩 실행해 보기" }: { code: string; input: string; label?: string; title?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-amber-600/70 bg-stone-900 px-3 py-1.5 text-sm font-semibold text-amber-300 hover:border-amber-400"
      >
        {label}
      </button>
      {open ? <TraceDialog code={code} input={input} title={title} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function TraceDialog({ code, input, title, onClose }: { code: string; input: string; title: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const d = ref.current;
    // Not closed on cleanup: that would fire onClose. Leaving the page removes it.
    if (d && !d.open) d.showModal();
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      await bootRunner();
      const raw: RawTrace | null = await tracePython(code, input);
      if (!raw) throw new Error("시간이 너무 오래 걸려서 멈췄어요. 끝나지 않는 반복이 있는지 확인해 보세요.");
      const full = raw.truncated ? await runPython(code, input, 3000) : undefined;
      if (live) setData({ steps: buildTrace(raw), stdout: raw.stdout, truncated: raw.truncated, full });
    })().catch((e) => live && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
  }, [code, input]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onKeyDown={(e) => e.stopPropagation()}
      aria-label={title}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-stone-950 text-stone-200 backdrop:bg-black/70 lg:m-auto lg:h-[90dvh] lg:w-[min(72rem,94vw)] lg:rounded-2xl lg:border lg:border-stone-700"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-stone-800 px-4 py-2.5">
          <h2 className="text-base font-bold text-stone-100">👣 {title}</h2>
          <button type="button" onClick={onClose} aria-label="닫기" className="rounded-lg px-2.5 py-1 text-lg text-stone-400 hover:bg-stone-800 hover:text-stone-100">
            ✕
          </button>
        </header>
        {data ? (
          <Player code={code} input={input} data={data} />
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center text-stone-300" aria-live="polite">
            {error ? <p className="text-rose-300">{error}</p> : <p>파이썬을 준비하고 있어요. 처음 한 번은 몇 초 걸려요.</p>}
          </div>
        )}
      </div>
    </dialog>
  );
}

function Player({ code, input, data }: { code: string; input: string; data: Loaded }) {
  const { steps } = data;
  const last = steps.length - 1;
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const step = steps[i];
  const tints = useMemo(() => {
    const m = new Map<number, number>();
    for (const s of steps) for (const id of shared(s).keys()) if (!m.has(id)) m.set(id, m.size);
    return m;
  }, [steps]);
  const next = steps[i + 1]?.line;
  const playing = auto && i < last;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setI((x) => Math.min(x + 1, last)), AUTO_MS);
    return () => clearTimeout(t);
  }, [playing, i, last]);

  const go = (n: number) => {
    setAuto(false);
    setI(Math.max(0, Math.min(last, n)));
  };
  // Arrow keys work anywhere in the dialog; the slider handles its own.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (e) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight") go(i + 1);
      else if (e.key === "ArrowLeft") go(i - 1);
      else return;
      e.preventDefault();
    };
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, []);

  const failed = step.fact.op === "error";
  return (
    <>
      <section className={`border-b px-4 py-3 ${failed ? "border-rose-900 bg-rose-950/40" : "border-stone-800 bg-stone-900"}`} aria-live="polite">
        <div className="min-h-[4.75rem] space-y-1.5 lg:min-h-14">
          <p className="text-[15px] leading-7 text-stone-100">
            {step.line ? <span className="mr-2 rounded bg-stone-800 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-stone-300">{step.line}번째 줄</span> : null}
            <Rich text={step.text} />
          </p>
          {step.used.length ? (
            <p className="flex flex-wrap items-center gap-1.5 text-xs text-stone-400">
              이때 값
              {step.used.map(([name, v]) => (
                <span key={name} className="rounded-md bg-stone-800 px-2 py-0.5 font-mono tabular-nums text-stone-200">
                  {name} = {v}
                </span>
              ))}
            </p>
          ) : null}
          {step.checks?.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {step.checks.map((c, k) => (
                <li key={k} className={`rounded-md px-2 py-0.5 font-mono text-xs ${c.ok ? "bg-emerald-950 text-emerald-300" : "bg-rose-950 text-rose-300"}`}>
                  {c.ok ? "참" : "거짓"} · {c.text}
                </li>
              ))}
            </ul>
          ) : null}
          {step.tip ? (
            <p className="text-sm leading-6 text-amber-200">
              💡 <Rich text={step.tip} />
            </p>
          ) : null}
          {i === last && data.truncated ? <p className="text-sm leading-6 text-stone-400">반복이 많아서 여기까지만 한 줄씩 보여 줘요. 아래 출력은 끝까지 실행한 결과예요.</p> : null}
        </div>
      </section>

      <div className="grid min-h-0 flex-1 grid-rows-[minmax(6rem,auto)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1">
        <CodePane code={code} done={step.line} next={next} failed={failed} />
        <div className="min-h-0 space-y-4 overflow-y-auto border-t border-stone-800 p-4 lg:border-t-0 lg:border-l">
          <Memory code={code} step={step} n={i} tints={tints} />
          {input ? <InputPane input={input} read={step.read} /> : null}
          <OutputPane data={data} upto={i === last && data.full ? null : step.out} fresh={step.out - (steps[i - 1]?.out ?? 0)} />
        </div>
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-stone-800 px-4 py-3">
        <span className="w-20 text-sm tabular-nums text-stone-400">
          {i} / {last}
        </span>
        <input
          type="range"
          min={0}
          max={last}
          value={i}
          onChange={(e) => go(Number(e.target.value))}
          aria-label="단계 이동"
          className="h-8 min-w-0 flex-1 accent-amber-500"
        />
        <div className="flex w-full gap-2 sm:w-auto">
          <button type="button" onClick={() => go(0)} disabled={i === 0} aria-label="처음으로" className={SMALL}>
            ⏮
          </button>
          <button type="button" onClick={() => setAuto(!playing)} disabled={i === last} aria-label={playing ? "자동 재생 멈춤" : "자동 재생"} className={SMALL}>
            {playing ? "⏸" : "▶▶"}
          </button>
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className={`${SMALL} flex-1 sm:flex-none`}>
            이전
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            disabled={i === last}
            autoFocus
            className="flex-[2] rounded-xl border-b-4 border-amber-700 bg-amber-500 px-6 py-2 font-bold text-stone-950 hover:bg-amber-400 disabled:border-stone-800 disabled:bg-stone-800 disabled:text-stone-500 sm:flex-none"
          >
            다음
          </button>
        </div>
      </footer>
    </>
  );
}

const SMALL = "rounded-xl border border-stone-700 px-3 py-2 text-sm text-stone-200 hover:bg-stone-800 disabled:opacity-40";

/** Text with `code` parts. */
function Rich({ text }: { text: string }) {
  return text.split("`").map((part, k): ReactNode =>
    k % 2 ? (
      <code key={k} className="rounded bg-stone-800 px-1 py-0.5 font-mono text-[0.88em] break-words whitespace-pre-wrap text-amber-200">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

function CodePane({ code, done, next, failed }: { code: string; done: number; next?: number; failed: boolean }) {
  const pane = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const p = pane.current;
    const row = p?.querySelector<HTMLElement>(`[data-line="${done || 1}"]`);
    if (!p || !row) return;
    const top = row.offsetTop - p.offsetTop;
    if (top < p.scrollTop + 24 || top > p.scrollTop + p.clientHeight - 56) p.scrollTo({ top: top - p.clientHeight / 2 + 12, behavior: "smooth" });
  }, [done]);
  return (
    <div ref={pane} className="max-h-[32dvh] min-h-0 overflow-auto py-2 lg:max-h-none">
      <ol className="min-w-max font-mono text-[13px] leading-6">
        {code.split("\n").map((line, k) => {
          const n = k + 1;
          const now = n === done;
          const soon = n === next;
          return (
            <li
              key={k}
              data-line={n}
              aria-current={now ? "step" : undefined}
              className={`flex whitespace-pre pr-4 ${now ? (failed ? "bg-rose-500/20 text-rose-100" : "bg-amber-500/20 text-amber-100") : "text-stone-300"}`}
            >
              <span className="w-14 shrink-0 pr-3 text-right tabular-nums text-stone-600">
                {soon ? (
                  <span className="mr-1 text-emerald-400" title="다음에 실행할 줄">
                    ➜
                  </span>
                ) : null}
                {n}
              </span>
              <span>{line || " "}</span>
            </li>
          );
        })}
      </ol>
      <p className="px-4 pt-2 text-xs text-stone-500">
        <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-amber-500/50" />
        방금 실행한 줄 <span className="ml-3 text-emerald-400">➜</span> 다음에 실행할 줄
      </p>
    </div>
  );
}

const COLORS = ["#38bdf8", "#f472b6", "#a3e635", "#c084fc", "#fb923c", "#2dd4bf", "#facc15", "#f87171"];

interface View {
  code: string;
  step: TraceStep;
  /** Step number: a cell that changes twice in a row animates twice. */
  n: number;
  same: Map<number, string[]>;
  color: (id: number) => string | undefined;
}
const ViewContext = createContext<View>(null!);

const isBox = (v: TraceValue, step: TraceStep): v is { o: number } => "o" in v && !!step.heap[v.o] && step.heap[v.o].t !== "tuple";

/** Whether anything inside `v` changed in this step. */
function touched(v: TraceValue, step: TraceStep, depth = 0): boolean {
  if (!("o" in v) || depth > 3) return false;
  const o = step.heap[v.o];
  return step.changed.has(String(v.o)) || !!o?.items?.some((x) => touched(x, step, depth + 1)) || !!o?.pairs?.some(([, x]) => touched(x, step, depth + 1));
}

function Memory({ code, step, n, tints }: { code: string; step: TraceStep; n: number; tints: Map<number, number> }) {
  const view = useMemo<View>(() => {
    const same = shared(step);
    return { code, step, n, same, color: (id) => (same.has(id) ? COLORS[(tints.get(id) ?? 0) % COLORS.length] : undefined) };
  }, [code, step, n, tints]);
  const marks = useMemo(() => cursors(code, step), [code, step]);
  if (step.frames.length === 0) return <p className="text-sm text-stone-500">변수가 생기면 여기에 그려져요.</p>;
  const top = step.frames.length - 1;
  return (
    <ViewContext value={view}>
      <div className="space-y-3">
        {step.frames.map((f, k) => (
          <div key={f.key} className="space-y-3">
            <Frame frame={f} active={k === top} marks={marks} />
            {k === 0 && step.hidden ? <p className="text-center text-xs tabular-nums text-stone-500">⋮ {step.hidden}번의 호출이 더 있어요</p> : null}
          </div>
        ))}
      </div>
    </ViewContext>
  );
}

function Frame({ frame, active, marks }: { frame: TraceFrame; active: boolean; marks: Map<string, Cursor[]> }) {
  const { step } = useContext(ViewContext);
  const main = frame.name === "<module>";
  // Calls waiting for an inner call take one line, so the running one stays in view.
  if (!active && !main)
    return (
      <p className="flex flex-wrap gap-x-2 rounded-lg border border-stone-800 px-2.5 py-1 font-mono text-xs text-stone-500">
        <span>{frame.name}() 기다리는 중</span>
        {frame.vars.map(([name, v]) => (
          <span key={name} className="break-all">
            {name}={plain(v, step)}
          </span>
        ))}
      </p>
    );
  const at = (name: string) => marks.get(`${frame.key}:${name}`);
  const drawn = (name: string, v: TraceValue) => ("o" in v && !!step.heap[v.o]) || (!!at(name) && !!letters(v));
  const small = frame.vars.filter(([name, v]) => !drawn(name, v));
  const big = frame.vars.filter(([name, v]) => drawn(name, v));
  return (
    <div className={main ? "space-y-3" : "space-y-3 rounded-xl border border-amber-600/60 bg-stone-900 p-3"}>
      {main ? null : <p className="font-mono text-xs font-semibold text-amber-300">{frame.name}() 안</p>}
      {frame.vars.length === 0 && !frame.ret ? <p className="text-xs text-stone-500">변수 없음</p> : null}
      {small.length ? (
        <ul className="flex flex-wrap gap-2">
          {small.map(([name, v]) => (
            <Small key={name} name={name} v={v} hot={step.changed.has(`${frame.key}:${name}`)} />
          ))}
        </ul>
      ) : null}
      {big.map(([name, v]) => (
        <Drawing key={name} name={name} v={v} fresh={step.changed.has(`${frame.key}:${name}`)} marks={at(name) ?? []} />
      ))}
      {frame.ret ? (
        <p className="font-mono text-sm text-emerald-300">
          돌려줌 → <span className="break-all text-base font-semibold tabular-nums">{plain(frame.ret, step)}</span>
        </p>
      ) : null}
    </div>
  );
}

const HOT = "anim-pop border-amber-300 bg-amber-400 font-bold text-stone-950";

function Small({ name, v, hot }: { name: string; v: TraceValue; hot: boolean }) {
  const { step, n } = useContext(ViewContext);
  return (
    <li className="flex max-w-full items-center gap-2 font-mono">
      <span className="text-sm text-stone-400">{name}</span>
      <span key={hot ? n : "still"} className={`min-w-8 rounded-md border px-2 py-0.5 text-center text-base break-all tabular-nums ${hot ? HOT : "border-stone-700 bg-stone-900 text-stone-100"}`}>
        {plain(v, step)}
      </span>
    </li>
  );
}

/** One list, dict, set, tuple or indexed string, with its name on top. */
function Drawing({ name, v, fresh, marks }: { name: string; v: TraceValue; fresh: boolean; marks: Cursor[] }) {
  const { code, step, same, color } = useContext(ViewContext);
  const obj = "o" in v ? step.heap[v.o] : null;
  const twins = "o" in v ? same.get(v.o)?.filter((x) => x !== name) : undefined;
  const tone = "o" in v ? color(v.o) : undefined;
  // Strings read as name[r][c] are a map, not words.
  const map = !!obj?.items?.length && obj.items.every(letters) && new RegExp(`\\b${name}\\[[^\\]]+\\]\\[`).test(code);
  // Rows of this very list that are one and the same.
  const joined = obj?.items ? [...same].filter(([, at]) => at.filter((x) => x.startsWith(`${name}[`)).length > 1).map(([id, at]) => ({ id, at: at.filter((x) => x.startsWith(`${name}[`)) })) : [];
  return (
    <section aria-label={name}>
      <p className="mb-1 flex flex-wrap items-baseline gap-x-2 text-xs text-stone-500">
        <span className={`rounded px-1 font-mono text-sm ${fresh ? "bg-amber-400 font-bold text-stone-950" : "text-stone-300"}`}>{name}</span>
        {obj ? (
          <span>
            {kindName(obj.t)} · <span className="tabular-nums">{sizeText(obj, step)}</span>
          </span>
        ) : null}
        {twins?.length ? (
          <span className="font-semibold" style={{ color: tone }}>
            🔗 <Names at={twins} /> 같은 {kindName(obj!.t)}
          </span>
        ) : null}
      </p>
      <div className="max-w-full overflow-x-auto p-0.5">{obj && map ? <Table id={(v as { o: number }).o} obj={obj} marks={marks} /> : obj ? <Shape id={(v as { o: number }).o} obj={obj} marks={marks} /> : <Letters v={v} marks={marks} />}</div>
      {joined.map(({ id, at }) => (
        <p key={id} className="mt-1 text-xs font-semibold" style={{ color: color(id) }}>
          🔗 <Names at={at} /> 같은 {kindName(step.heap[id].t)}
        </p>
      ))}
    </section>
  );
}

/** "2행 3열" for an even grid, otherwise the number of items. */
function sizeText(o: TraceObject, step: TraceStep): string {
  const rows = (o.items ?? []).map((v) => ("o" in v && step.heap[v.o]?.t === "list" ? step.heap[v.o].size : -1));
  return rows[0] > 0 && rows.every((n) => n === rows[0]) ? `${o.size}행 ${rows[0]}열` : `${o.size}개`;
}

const Names = ({ at }: { at: string[] }) => (
  <span className="font-mono">
    {at.slice(0, 4).join(" = ")}
    {at.length > 4 ? ` 외 ${at.length - 4}곳` : ""} ·
  </span>
);

const Empty = () => <span className="inline-block rounded border border-dashed border-stone-700 px-2 py-1 text-xs text-stone-500">비어 있음</span>;
const More = ({ n }: { n: number }) => <span className="self-center px-1 text-xs whitespace-nowrap tabular-nums text-stone-500">… {n}개 더 …</span>;

function Shape({ id, obj, marks }: { id: number; obj: TraceObject; marks: Cursor[] }) {
  const { step } = useContext(ViewContext);
  if (obj.size === 0) return <Empty />;
  if (obj.pairs) return obj.pairs.some(([, v]) => isBox(v, step)) ? <Table id={id} obj={obj} marks={marks} /> : <Entries id={id} obj={obj} marks={marks} />;
  const items = obj.items ?? [];
  if (!/set$/.test(obj.t) && items.every((v) => isBox(v, step) && /^(list|deque)$/.test(step.heap[v.o].t))) return <Table id={id} obj={obj} marks={marks} />;
  return <Line id={id} obj={obj} marks={marks} />;
}

function Cell({ v, hot, on = false }: { v: TraceValue; hot: boolean; on?: boolean }) {
  const { step, n } = useContext(ViewContext);
  const text = plain(v, step);
  return (
    <span
      key={hot ? n : "still"}
      className={`grid h-8 min-w-8 place-items-center rounded border px-1.5 font-mono text-base whitespace-nowrap tabular-nums ${
        hot ? HOT : `border-stone-700 bg-stone-900 ${text === "0" ? "text-stone-500" : "text-stone-100"}`
      } ${on ? "ring-2 ring-sky-400" : ""}`}
    >
      {text}
    </span>
  );
}

/** A flat list: index above, value, and the variables standing there below. */
function Line({ id, obj, marks }: { id: number; obj: TraceObject; marks: Cursor[] }) {
  const { step } = useContext(ViewContext);
  const items = obj.items ?? [];
  const indexed = !/set$/.test(obj.t);
  const queue = obj.t === "deque";
  return (
    <div className="flex flex-wrap items-start gap-1">
      {queue ? <span className="mt-5 text-xs text-stone-500">앞</span> : null}
      {items.map((v, k) => {
        const real = realIndex(obj, k);
        const names = marks.filter((m) => m.at[0] === real).flatMap((m) => m.names);
        return (
          <span key={k} className="contents">
            {obj.gap === k ? <More n={obj.size - items.length} /> : null}
            <span className="flex flex-col items-center gap-0.5">
              {indexed ? <span className={`text-[11px] leading-3 tabular-nums ${names.length ? "font-bold text-sky-300" : "text-stone-500"}`}>{real}</span> : null}
              <Cell v={v} hot={step.changed.has(`${id}:${k}`) || touched(v, step)} on={names.length > 0} />
              {names.length ? <span className="font-mono text-xs leading-4 text-sky-300">{names.join(" ")}</span> : null}
            </span>
          </span>
        );
      })}
      {obj.gap === undefined && obj.size > items.length ? <More n={obj.size - items.length} /> : null}
      {queue ? <span className="mt-5 text-xs text-stone-500">뒤</span> : null}
    </div>
  );
}

function Letters({ v, marks }: { v: TraceValue; marks: Cursor[] }) {
  return (
    <div className="flex flex-wrap items-start gap-1">
      {letters(v)!.map((ch, k) => {
        const names = marks.filter((m) => m.at[0] === k).flatMap((m) => m.names);
        return (
          <span key={k} className="flex flex-col items-center gap-0.5">
            <span className={`text-[11px] leading-3 tabular-nums ${names.length ? "font-bold text-sky-300" : "text-stone-500"}`}>{k}</span>
            <Cell v={{ r: ch }} hot={false} on={names.length > 0} />
            {names.length ? <span className="font-mono text-xs leading-4 text-sky-300">{names.join(" ")}</span> : null}
          </span>
        );
      })}
    </div>
  );
}

/** A dict of plain values: key above, value below. */
function Entries({ id, obj, marks }: { id: number; obj: TraceObject; marks: Cursor[] }) {
  const { step } = useContext(ViewContext);
  const pairs = obj.pairs!;
  return (
    <div className="flex flex-wrap items-start gap-1.5">
      {pairs.map(([key, v], k) => {
        const names = marks.filter((m) => m.at[0] === k).flatMap((m) => m.names);
        const on = names.length > 0;
        return (
          <span key={k} className="flex flex-col items-center gap-0.5">
            <span className={`font-mono text-[13px] leading-4 whitespace-nowrap ${on ? "font-bold text-sky-300" : "text-stone-400"}`}>{plain(key, step)}</span>
            <Cell v={v} hot={step.changed.has(`${id}:${k}`)} on={on} />
            {on ? <span className="font-mono text-xs leading-4 text-sky-300">{names.join(" ")}</span> : null}
          </span>
        );
      })}
      {obj.size > pairs.length ? <More n={obj.size - pairs.length} /> : null}
    </div>
  );
}

/** Rows under each other with columns lined up: a 2D list, a map of strings, or a dict of lists. */
function Table({ id, obj, marks }: { id: number; obj: TraceObject; marks: Cursor[] }) {
  const { step, color } = useContext(ViewContext);
  const rows = obj.pairs
    ? obj.pairs.map(([key, v], k) => ({ label: plain(key, step), pos: k, v }))
    : obj.items!.map((v, k) => ({ label: String(realIndex(obj, k)), pos: realIndex(obj, k), v }));
  const lists = rows.map(({ v }): TraceObject | undefined => {
    if ("o" in v) return step.heap[v.o];
    const row = obj.pairs ? null : letters(v);
    return row ? { t: "str", size: row.length, items: row.map((r) => ({ r })) } : undefined;
  });
  const width = lists[0]?.size ?? 0;
  const even = !obj.pairs && width > 1 && lists.every((o) => o?.items && o.size === width);
  const hidden = obj.size - rows.length;
  const gap = hidden > 0 ? (obj.gap ?? rows.length) : -1;
  const more = (
    <tr key="gap">
      <td />
      <td colSpan={99}>
        <More n={hidden} />
      </td>
    </tr>
  );
  return (
    <table className="border-separate border-spacing-0.5">
      {even ? (
        <thead>
          <tr>
            <td />
            {lists[0]!.items!.map((_, c) => {
              const real = realIndex(lists[0]!, c);
              return (
                <th key={c} scope="col" className={`text-[11px] leading-3 tabular-nums ${marks.some((m) => m.at[1] === real) ? "font-bold text-sky-300" : "font-normal text-stone-500"}`}>
                  {real}
                </th>
              );
            })}
          </tr>
        </thead>
      ) : null}
      <tbody>
        {rows.map(({ label, pos, v }, k) => {
          const o = lists[k];
          const rowId = "o" in v ? v.o : -1;
          const here = marks.filter((m) => m.at[0] === pos);
          const replaced = step.changed.has(`${id}:${k}`);
          const tone = color(rowId);
          return [
            gap === k ? more : null,
            <tr key={k}>
              <th
                scope="row"
                className={`border-r-4 pr-1.5 text-right font-mono text-xs whitespace-nowrap tabular-nums ${here.length ? "font-bold text-sky-300" : "font-normal text-stone-500"}`}
                style={{ borderColor: tone ?? "transparent" }}
              >
                {label}
              </th>
              {o?.items && o.size > 0 ? (
                o.items.map((x, c) => (
                  <td key={c}>
                    <span className="flex">
                      {o.gap === c ? <More n={o.size - o.items!.length} /> : null}
                      <span className="flex-1">
                        <Cell v={x} hot={replaced || step.changed.has(`${rowId}:${c}`) || touched(x, step)} on={here.some((m) => m.at[1] === realIndex(o, c))} />
                      </span>
                    </span>
                  </td>
                ))
              ) : (
                <td colSpan={99}>{o?.size === 0 ? <Empty /> : <Cell v={v} hot={replaced || touched(v, step)} />}</td>
              )}
            </tr>,
          ];
        })}
        {gap === rows.length ? more : null}
      </tbody>
    </table>
  );
}

function InputPane({ input, read }: { input: string; read: number }) {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-stone-500">입력 (읽은 줄은 흐려져요)</p>
      <pre className="overflow-x-auto rounded-lg border border-sky-900/60 bg-sky-950/20 px-3 py-2 font-mono text-[13px] leading-5">
        {input
          .replace(/\n$/, "")
          .split("\n")
          .map((l, k) => (
            <span key={k} className={`block ${k < read ? "text-stone-500" : "text-sky-100"}`}>
              {l || " "}
            </span>
          ))}
      </pre>
    </div>
  );
}

function OutputPane({ data, upto, fresh }: { data: Loaded; upto: number | null; fresh: number }) {
  const text = upto === null ? (data.full!.timedOut ? "시간 초과" : (data.full!.error ?? data.full!.stdout)) : data.stdout.slice(0, upto);
  const cut = fresh > 0 && upto !== null ? upto - fresh : text.length;
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-stone-500">화면 출력</p>
      <pre className="max-h-60 min-h-9 overflow-auto rounded-lg border border-emerald-900/60 bg-emerald-950/20 px-3 py-2 font-mono text-[13px] leading-5 whitespace-pre text-emerald-100">
        {text ? (
          <>
            {text.slice(0, cut)}
            <span className="bg-amber-500/25">{text.slice(cut).replace(/\n$/, "")}</span>
          </>
        ) : (
          <span className="text-stone-600">아직 없음</span>
        )}
      </pre>
    </div>
  );
}
