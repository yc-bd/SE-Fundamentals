"use client";

/**
 * Main-thread client for the SQL engines. Queries run in a Web Worker, one
 * engine per dialect, loaded when a page of that dialect needs it:
 *  - mysql: MariaDB (MySQL-compatible) compiled to WebAssembly — public/mariadb.
 *    It needs a cross-origin isolated page (next.config.ts, public/_headers).
 *    Fallback when that cannot start: SQLite in Pyodide with MySQL-style
 *    functions — public/sql-runner.mjs.
 *  - postgres: PostgreSQL (PGlite) compiled to WebAssembly — public/postgres.
 * Engines are shared across pages. A query that runs longer than the limit
 * terminates the worker; the next run boots a new one.
 */
import { setupSql, type Variant } from "@/games/sql/dataset";
import type { Dialect } from "@/games/sql/dialect";
import { DATABASES, SERVER_OPTIONS, STATEMENT_LIMIT_S, createDatabase, runScript, type EngineConnection } from "@/games/sql/engine";
import { createSchema, runPgScript } from "@/games/sql/enginePg";
import type { QueryResult } from "@/games/sql/judge";

export type SqlRunnerStatus = "idle" | "loading" | "ready" | "ready-sqlite" | "error";

const BOOT_LIMIT_MS = 90_000;
const LIMIT_MS = STATEMENT_LIMIT_S * 1000;

type Run = (variant: Variant, query: string, limit: number) => Promise<QueryResult>;
interface Engine {
  worker: Worker;
  run: Run;
}

interface Slot {
  engine: Engine | null;
  ready: Promise<Engine> | null;
  status: SqlRunnerStatus;
  loadError: string | null;
}
const emptySlot = (): Slot => ({ engine: null, ready: null, status: "idle", loadError: null });
const slots: Record<Dialect, Slot> = { mysql: emptySlot(), postgres: emptySlot() };
let mariaFailed = false;
const listeners = new Set<() => void>();

function setStatus(d: Dialect, s: SqlRunnerStatus) {
  slots[d].status = s;
  listeners.forEach((l) => l());
}

export const getSqlRunnerStatus = (d: Dialect) => slots[d].status;
export const getSqlLoadError = (d: Dialect) => slots[d].loadError;

export function subscribeSqlRunner(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Request/response over postMessage; every call fails once the worker breaks. */
function rpc(worker: Worker) {
  let nextId = 1;
  const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  worker.addEventListener("message", ({ data }) => {
    const p = pending.get(data?.id);
    if (!p) return;
    pending.delete(data.id);
    if (data.error) p.reject(Object.assign(new Error(data.error.message), { code: data.error.code, position: data.error.position }));
    else p.resolve(data.value);
  });
  worker.addEventListener("error", (e) => {
    pending.forEach((p) => p.reject(new Error(e.message || "워커를 시작하지 못했어요.")));
    pending.clear();
  });
  return <T>(method: string, ...args: unknown[]) =>
    new Promise<T>((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
      worker.postMessage({ id, method, args });
    });
}

/** Gives up (and stops the worker) when the engine does not open in time. */
async function bootInTime(worker: Worker, start: () => Promise<Engine>): Promise<Engine> {
  let timer: number | undefined;
  try {
    return await Promise.race([
      start(),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error("엔진을 여는 데 너무 오래 걸려요.")), BOOT_LIMIT_MS);
      }),
    ]);
  } catch (e) {
    worker.terminate();
    throw e;
  } finally {
    window.clearTimeout(timer);
  }
}

async function bootPostgres(): Promise<Engine> {
  const worker = new Worker("/postgres/worker.mjs", { type: "module" });
  const call = rpc(worker);
  const conn: EngineConnection = { run: (sql) => call("run", sql) };
  // One session: scripts wait for each other.
  let queue: Promise<unknown> = Promise.resolve();
  return bootInTime(worker, async () => {
    await call("init");
    for (const v of DATABASES) for (const sql of createSchema(v, v)) await conn.run(sql);
    return {
      worker,
      run: (variant, query, limit) => {
        const result = queue.then(() => runPgScript(conn, variant, query, limit));
        queue = result.catch(() => {});
        return result;
      },
    };
  });
}

async function bootMaria(): Promise<Engine> {
  if (!window.crossOriginIsolated) throw new Error("이 브라우저에서는 스레드를 쓸 수 없어요.");
  const worker = new Worker("/mariadb/worker.mjs", { type: "module" });
  const call = rpc(worker);
  const connect = async (database?: string) => {
    const handle = await call<number>("connect", { database });
    const conn: EngineConnection = { run: (sql) => call("run", handle, sql) };
    return { conn, close: () => call("disconnect", handle) };
  };
  const start = async (): Promise<Engine> => {
    await call("init", { bigIntMode: "string", serverOptions: SERVER_OPTIONS });
    const admin = await connect();
    for (const v of DATABASES) for (const sql of createDatabase(v, v)) await admin.conn.run(sql);
    await admin.close();
    return {
      worker,
      run: async (variant, query, limit) => {
        const { conn, close } = await connect(variant);
        const result = await runScript(conn, query, limit);
        void close().catch(() => {});
        return result;
      },
    };
  };
  return bootInTime(worker, start);
}

function bootSqlite(): Promise<Engine> {
  const worker = new Worker("/sql-runner.mjs", { type: "module" });
  let nextId = 1;
  const run: Run = (variant, query, limit) =>
    new Promise((resolve) => {
      const id = nextId++;
      const onMessage = ({ data }: MessageEvent) => {
        if (data?.type !== "result" || data.id !== id) return;
        worker.removeEventListener("message", onMessage);
        const { columns, rows, error, truncated } = data;
        resolve({ columns, rows, error, truncated });
      };
      worker.addEventListener("message", onMessage);
      worker.postMessage({ type: "run", id, setup: setupSql(variant), query, limit });
    });
  return new Promise((resolve, reject) => {
    const fail = (message: string) => {
      worker.terminate();
      reject(new Error(message));
    };
    worker.addEventListener("message", ({ data }) => {
      if (data?.type === "ready") resolve({ worker, run });
      else if (data?.type === "load-error") fail(data.message);
    });
    worker.addEventListener("error", (e) => fail(e.message || "워커를 시작하지 못했어요."));
  });
}

async function boot(d: Dialect): Promise<Engine> {
  const slot = slots[d];
  setStatus(d, "loading");
  slot.loadError = null;
  if (d === "mysql" && !mariaFailed) {
    try {
      slot.engine = await bootMaria();
      setStatus(d, "ready");
      return slot.engine;
    } catch (e) {
      console.warn("MariaDB engine unavailable, using SQLite:", e);
      mariaFailed = true;
    }
  }
  try {
    slot.engine = await (d === "postgres" ? bootPostgres() : bootSqlite());
    setStatus(d, d === "postgres" ? "ready" : "ready-sqlite");
    return slot.engine;
  } catch (e) {
    slot.loadError = e instanceof Error ? e.message : String(e);
    slot.ready = null;
    if (d === "mysql") mariaFailed = false; // a reload of the page or the next run tries both again
    setStatus(d, "error");
    throw e;
  }
}

export function bootSqlRunner(d: Dialect): Promise<void> {
  const slot = slots[d];
  if (!slot.ready) {
    slot.ready = boot(d);
    slot.ready.catch(() => {});
  }
  return slot.ready.then(() => undefined);
}

function restart(d: Dialect) {
  slots[d].engine?.worker.terminate();
  slots[d].engine = null;
  slots[d].ready = null;
  bootSqlRunner(d).catch(() => {});
}

/** Runs a query on the sample or the hidden practice database. */
export async function runSql(d: Dialect, variant: Variant, query: string, limit = 2000): Promise<QueryResult> {
  const fail = (error: string): QueryResult => ({ columns: [], rows: [], error });
  let e: Engine;
  try {
    await bootSqlRunner(d);
    e = await slots[d].ready!;
  } catch (err) {
    return fail(`SQL 엔진을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요. (${err instanceof Error ? err.message : String(err)})`);
  }
  const t0 = performance.now();
  let timer: number | undefined;
  const timeout = new Promise<QueryResult>((resolve) => {
    timer = window.setTimeout(() => {
      if (slots[d].engine === e) restart(d);
      resolve(fail(`${STATEMENT_LIMIT_S}초 안에 끝나지 않았어요. JOIN 의 ON 조건이 빠져 행이 폭발하지 않았는지 확인하세요.`));
    }, LIMIT_MS);
  });
  const work = e.run(variant, query, limit).catch((err) => fail(err instanceof Error ? err.message : String(err)));
  const result = await Promise.race([work, timeout]);
  window.clearTimeout(timer);
  return { ...result, timeMs: Math.round(performance.now() - t0) };
}
