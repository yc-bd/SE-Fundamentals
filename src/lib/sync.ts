"use client";

/**
 * 기기 동기화 (sync code, no account).
 *
 * A random 20-character code links devices. The server (worker/index.ts, D1)
 * keeps one JSON snapshot of both localStorage stores per code, stored under
 * the SHA-256 of the code. Each device remembers the snapshot it last agreed
 * on (`base`) and merges three ways (syncMerge.ts), so studying on two devices
 * between syncs never loses progress. Writes use the row revision as an
 * optimistic lock: a stale revision gets 409 and the device merges again.
 *
 * localStorage stays the source the app reads; sync only copies it around.
 */
import { readAlgoStored, replaceAlgoProgress, subscribeAlgo } from "./algoStorage";
import { readGomokuStored, replaceGomokuStore, subscribe as subscribeGomoku } from "./storage";
import { mergeSnapshot, sameSnapshot, type Snapshot } from "./syncMerge";

const KEY = "cgg:sync:v1";
/** Crockford base32: no I, L, O, U. 20 characters = 100 random bits. */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE_LEN = 20;

interface Saved {
  code: string;
  base: Snapshot | null;
  rev: number;
  lastAt: number | null;
}

export type SyncStatus = "off" | "idle" | "syncing" | "offline" | "error" | "revoked";

export interface SyncState {
  code: string | null;
  status: SyncStatus;
  lastAt: number | null;
  message: string | null;
}

// ------------------------------------------------------------------ codes

export function newCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LEN));
  return Array.from(bytes, (b) => ALPHABET[b % 32]).join("");
}

/** Accepts what people type or paste: any case, dashes or spaces, O/I/L look-alikes. */
export function normalizeCode(input: string): string | null {
  const s = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  return s.length === CODE_LEN && [...s].every((c) => ALPHABET.includes(c)) ? s : null;
}

export const formatCode = (code: string) => code.match(/.{1,4}/g)!.join("-");

// ------------------------------------------------------------------ state

let saved: Saved | null | undefined;
let state: SyncState = { code: null, status: "off", lastAt: null, message: null };
const listeners = new Set<() => void>();

function load(): Saved | null {
  if (saved !== undefined) return saved;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Saved) : null;
    saved = parsed && normalizeCode(parsed.code) ? parsed : null;
  } catch {
    saved = null;
  }
  return saved;
}

function persist(next: Saved | null) {
  saved = next;
  try {
    if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage disabled: sync works for this session only.
  }
}

function setState(patch: Partial<SyncState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function getSyncState(): SyncState {
  if (typeof window === "undefined") return state;
  const s = load();
  if (s && state.code !== s.code) state = { code: s.code, status: state.status === "off" ? "idle" : state.status, lastAt: s.lastAt, message: null };
  if (!s && state.code) state = { code: null, status: "off", lastAt: null, message: null };
  return state;
}

export const getServerSyncState = (): SyncState | null => null;

export function subscribeSync(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// ------------------------------------------------------------------ server

class SyncError extends Error {
  constructor(
    readonly kind: "offline" | "revoked" | "conflict" | "error",
    message: string,
  ) {
    super(message);
  }
}

async function api(code: string, method: "GET" | "PUT" | "DELETE", body?: unknown, keepalive = false) {
  let res: Response;
  try {
    res = await fetch("/api/sync", {
      method,
      headers: { authorization: `Bearer ${code}`, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      keepalive,
    });
  } catch {
    throw new SyncError("offline", "동기화 서버에 연결할 수 없어요. 인터넷 연결을 확인하세요.");
  }
  if (res.status === 410) throw new SyncError("revoked", "이 코드는 더 이상 쓰지 않아요(다른 기기에서 코드를 바꿨어요). 새 코드를 입력하세요.");
  if (res.status === 409) throw new SyncError("conflict", "");
  if (res.status === 404 || res.status === 405) throw new SyncError("offline", "이 주소에서는 동기화 서버가 없어요(로컬 개발 서버).");
  if (!res.ok) throw new SyncError("error", res.status === 413 ? "기록이 너무 커서 올릴 수 없어요." : `동기화에 실패했어요 (${res.status}).`);
  return (await res.json()) as { data?: Snapshot | null; rev: number };
}

// ------------------------------------------------------------------ sync

const localSnapshot = (): Snapshot => ({ algo: readAlgoStored(), gomoku: readGomokuStored() });

let applying = false;
function apply(snap: Snapshot) {
  applying = true;
  try {
    const now = localSnapshot();
    if (snap.algo && !sameSnapshot(snap.algo, now.algo)) replaceAlgoProgress(snap.algo);
    if (snap.gomoku && !sameSnapshot(snap.gomoku, now.gomoku)) replaceGomokuStore(snap.gomoku);
  } finally {
    applying = false;
  }
}

let running: Promise<void> | null = null;
let again = false;

/** Pulls, merges and pushes. Concurrent calls collapse into one extra round. */
export function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        again = false;
        await syncOnce();
      } while (again);
    } finally {
      running = null;
    }
  })();
  return running;
}

async function syncOnce() {
  const s = load();
  if (!s) return;
  setState({ status: "syncing", message: null });
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const before = localSnapshot();
      const remote = await api(s.code, "GET");
      const merged = mergeSnapshot(s.base, before, remote.data ?? null);
      let rev = remote.rev;
      if (!remote.data || !sameSnapshot(merged, remote.data)) {
        try {
          rev = (await api(s.code, "PUT", { data: merged, baseRev: remote.rev })).rev;
        } catch (e) {
          if (e instanceof SyncError && e.kind === "conflict") continue;
          throw e;
        }
      }
      // The learner may have played on while we were talking to the server.
      const now = localSnapshot();
      const final = sameSnapshot(now, before) ? merged : mergeSnapshot(before, now, merged);
      apply(final);
      const at = Date.now();
      persist({ code: s.code, base: merged, rev, lastAt: at });
      setState({ status: "idle", lastAt: at, message: null });
      if (!sameSnapshot(final, merged)) again = true;
      return;
    }
    throw new SyncError("error", "다른 기기와 동시에 저장하느라 실패했어요. 잠시 뒤 다시 시도하세요.");
  } catch (e) {
    const err = e instanceof SyncError ? e : new SyncError("error", "동기화 중 오류가 났어요.");
    if (err.kind === "revoked") persist(null);
    setState({ status: err.kind === "conflict" ? "error" : err.kind, message: err.message, ...(err.kind === "revoked" ? { code: null } : {}) });
  }
}

/** Starts syncing this device with `code` (new or typed from another device). */
export async function connect(code: string) {
  persist({ code, base: null, rev: 0, lastAt: null });
  setState({ code, status: "idle", lastAt: null, message: null });
  await syncNow();
}

export const createCode = () => connect(newCode());

/** Stops syncing on this device only; local progress stays. */
export function disconnect() {
  persist(null);
  setState({ code: null, status: "off", lastAt: null, message: null });
}

/** Moves the data to a fresh code and retires the old one on every device. */
export async function rotateCode() {
  const s = load();
  if (!s) return;
  await syncNow();
  const data = mergeSnapshot(s.base, localSnapshot(), null);
  const code = newCode();
  setState({ status: "syncing", message: null });
  try {
    const { rev } = await api(code, "PUT", { data, baseRev: 0 });
    await api(s.code, "DELETE");
    const at = Date.now();
    persist({ code, base: data, rev, lastAt: at });
    setState({ code, status: "idle", lastAt: at, message: null });
  } catch (e) {
    setState({ status: "error", message: e instanceof SyncError ? e.message : "코드를 바꾸지 못했어요." });
  }
}

// ------------------------------------------------------------------ agent

let timer: number | undefined;

function schedule(ms: number) {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void syncNow(), ms);
}

/**
 * Keeps a linked device in sync: on open, on return to the tab, and a few
 * seconds after progress changes. Re-run it when the code changes.
 */
export function startSyncAgent(): () => void {
  if (!load()) return () => {};
  const onChange = () => {
    if (!applying && load()) schedule(4000);
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") schedule(300);
    else if (timer !== undefined) {
      window.clearTimeout(timer);
      void syncNow();
    }
  };
  const offAlgo = subscribeAlgo(onChange);
  const offGomoku = subscribeGomoku(onChange);
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("online", onVisible);
  schedule(500);
  return () => {
    offAlgo();
    offGomoku();
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("online", onVisible);
    window.clearTimeout(timer);
  };
}
