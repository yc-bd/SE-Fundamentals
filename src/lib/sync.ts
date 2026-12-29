"use client";

import { readAlgoStored, replaceAlgoProgress, subscribeAlgo } from "./algoStorage";
import { readLearningStored, replaceLearning, subscribeLearning } from "./learningStorage";
import { mergeSnapshot, sameSnapshot, type Snapshot } from "./syncMerge";

const KEY = "se-fundamentals:sync:v1";
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE_LEN = 20;
const DEBOUNCE_MS = 4000;
const VISIBLE_DELAY_MS = 300;
const MAX_RETRIES = 3;

export type SyncStatus = "off" | "idle" | "syncing" | "error";

export interface SyncState {
  code: string | null;
  status: SyncStatus;
  lastSyncedAt: number | null;
  error: string | null;
}

interface SyncStore {
  code: string;
  rev: number;
  base: Snapshot | null;
  lastSyncedAt: number | null;
}

const OFF_STATE: SyncState = { code: null, status: "off", lastSyncedAt: null, error: null };

let store: SyncStore | null = null;
let loaded = false;
let state: SyncState = OFF_STATE;
let running: Promise<boolean> | null = null;
let pending = false;
let pendingKeepalive = false;
let agentStarted = false;
let debounceTimer: number | null = null;
let applying = false;

const listeners = new Set<() => void>();

function emit(next: Partial<SyncState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function loadStore(): SyncStore | null {
  if (typeof window === "undefined") return null;
  if (loaded) return store;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SyncStore>;
    const code = normalizeCode(typeof parsed.code === "string" ? parsed.code : "");
    if (!code) return null;
    store = {
      code,
      rev: typeof parsed.rev === "number" && Number.isFinite(parsed.rev) ? parsed.rev : 0,
      base: parsed.base && typeof parsed.base === "object" ? parsed.base : null,
      lastSyncedAt: typeof parsed.lastSyncedAt === "number" ? parsed.lastSyncedAt : null,
    };
    state = { code: store.code, status: "idle", lastSyncedAt: store.lastSyncedAt, error: null };
  } catch {
    store = null;
  }
  return store;
}

function saveStore(next: SyncStore | null) {
  store = next;
  loaded = true;
  if (typeof window === "undefined") return;
  try {
    if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
    else window.localStorage.removeItem(KEY);
  } catch {
    // ignore storage quota errors
  }
}

export function newCode(): string {
  const bytes = new Uint8Array(CODE_LEN);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < CODE_LEN; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

export function normalizeCode(input: string): string | null {
  const cleaned = input
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  if (cleaned.length !== CODE_LEN) return null;
  for (const ch of cleaned) {
    if (!ALPHABET.includes(ch)) return null;
  }
  return cleaned;
}

export function formatCode(code: string): string {
  const normalized = normalizeCode(code);
  const src = normalized ?? code.toUpperCase().replace(/[\s-]/g, "");
  return src.match(/.{1,4}/g)?.join("-") ?? src;
}

export function getSyncState(): SyncState {
  loadStore();
  return state;
}

export const getServerSyncState = (): SyncState => OFF_STATE;

export function subscribeSync(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    loadStore();
    if (!store) state = OFF_STATE;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const localSnapshot = (): Snapshot => {
  const learning = readLearningStored();
  return { algo: readAlgoStored(), ...(learning ? { learning } : null) };
};

function apply(snap: Snapshot) {
  const local = localSnapshot();
  applying = true;
  try {
    if (snap.algo && !sameSnapshot({ algo: snap.algo }, { algo: local.algo })) replaceAlgoProgress(snap.algo);
    if (snap.learning && !sameSnapshot({ algo: null, learning: snap.learning }, { algo: null, learning: local.learning })) {
      replaceLearning(snap.learning);
    }
  } finally {
    applying = false;
  }
}

async function api(
  code: string,
  method: "GET" | "PUT" | "DELETE",
  body?: unknown,
  keepalive = false,
): Promise<Response> {
  return fetch("/api/sync", {
    method,
    headers: {
      authorization: `Bearer ${code}`,
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
    keepalive,
  });
}

interface RemotePayload {
  rev?: number;
  data?: Snapshot | null;
}

function handleRevoked() {
  saveStore(null);
  emit({ code: null, status: "error", lastSyncedAt: null, error: "다른 기기에서 코드가 변경되었습니다." });
}

async function runSync(keepalive: boolean): Promise<boolean> {
  const current = loadStore();
  if (!current) {
    emit(OFF_STATE);
    return false;
  }
  const code = current.code;
  emit({ code, status: "syncing", error: null });

  try {
    let remoteRev = 0;
    let remoteData: Snapshot | null = null;
    const getRes = await api(code, "GET");

    if (getRes.status === 410) {
      handleRevoked();
      return false;
    }
    if (getRes.status === 200) {
      const json = (await getRes.json()) as RemotePayload;
      remoteRev = typeof json.rev === "number" ? json.rev : 0;
      remoteData = json.data ?? null;
    } else if (getRes.status !== 404) {
      emit({ status: "error", error: `동기화 실패 (${getRes.status})` });
      return false;
    }

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      if (loadStore()?.code !== code) return false;
      const base = loadStore()?.base ?? null;
      const local = localSnapshot();
      const merged = mergeSnapshot(base, local, remoteData);
      apply(merged);

      const needsUpload = (merged.algo !== null || merged.learning !== undefined) && (remoteData === null || !sameSnapshot(merged, remoteData));
      if (!needsUpload) {
        const now = Date.now();
        saveStore({ code, rev: remoteRev, base: merged, lastSyncedAt: now });
        emit({ code, status: "idle", lastSyncedAt: now, error: null });
        return true;
      }

      const putRes = await api(code, "PUT", { data: merged, baseRev: remoteRev }, keepalive);
      if (putRes.status === 410) {
        handleRevoked();
        return false;
      }
      if (putRes.ok) {
        const json = (await putRes.json().catch(() => ({}))) as RemotePayload;
        const nextRev = typeof json.rev === "number" ? json.rev : remoteRev + 1;
        const now = Date.now();
        saveStore({ code, rev: nextRev, base: merged, lastSyncedAt: now });
        emit({ code, status: "idle", lastSyncedAt: now, error: null });
        return true;
      }
      if (putRes.status === 409) {
        const retryGet = await api(code, "GET");
        if (retryGet.status === 410) {
          handleRevoked();
          return false;
        }
        if (!retryGet.ok) {
          emit({ status: "error", error: `동기화 충돌 해결 실패 (${retryGet.status})` });
          return false;
        }
        const retryJson = (await retryGet.json()) as RemotePayload;
        remoteRev = typeof retryJson.rev === "number" ? retryJson.rev : 0;
        remoteData = retryJson.data ?? null;
        continue;
      }
      emit({ status: "error", error: `동기화 업로드 실패 (${putRes.status})` });
      return false;
    }

    emit({ status: "error", error: "동기화 충돌이 반복되었습니다." });
    return false;
  } catch {
    emit({ status: "error", error: "네트워크 오류로 동기화하지 못했습니다." });
    return false;
  }
}

export async function syncNow(keepalive = false): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (running) {
    pending = true;
    pendingKeepalive = pendingKeepalive || keepalive;
    return running;
  }
  running = (async () => {
    let ok = await runSync(keepalive);
    while (pending) {
      const ka = pendingKeepalive;
      pending = false;
      pendingKeepalive = false;
      ok = await runSync(ka);
    }
    return ok;
  })();
  try {
    return await running;
  } finally {
    running = null;
  }
}

export async function connect(rawCode: string): Promise<boolean> {
  const code = normalizeCode(rawCode);
  if (!code) {
    emit({ status: "error", error: "올바른 20자 동기화 코드가 아닙니다." });
    return false;
  }
  saveStore({ code, rev: 0, base: null, lastSyncedAt: null });
  emit({ code, status: "syncing", lastSyncedAt: null, error: null });
  return syncNow();
}

export async function createCode(): Promise<string | null> {
  const code = newCode();
  saveStore({ code, rev: 0, base: null, lastSyncedAt: null });
  emit({ code, status: "syncing", lastSyncedAt: null, error: null });
  await syncNow();
  return code;
}

export function disconnect() {
  if (debounceTimer !== null && typeof window !== "undefined") {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  pending = false;
  pendingKeepalive = false;
  saveStore(null);
  emit(OFF_STATE);
}

export async function rotateCode(): Promise<string | null> {
  const prev = loadStore();
  if (prev) {
    await syncNow();
  }
  const code = newCode();
  const data = localSnapshot();
  emit({ status: "syncing", error: null });

  try {
    const putRes = await api(code, "PUT", { data, baseRev: 0 });
    if (!putRes.ok) {
      emit({ status: "error", error: `새 코드 발급 실패 (${putRes.status})` });
      return null;
    }
    const json = (await putRes.json().catch(() => ({}))) as RemotePayload;
    const rev = typeof json.rev === "number" ? json.rev : 1;
    if (prev) {
      try {
        await api(prev.code, "DELETE");
      } catch {
        // Ignore revoke failure (e.g. offline) after the new code is safely written.
      }
    }
    const now = Date.now();
    saveStore({ code, rev, base: data, lastSyncedAt: now });
    emit({ code, status: "idle", lastSyncedAt: now, error: null });
    return code;
  } catch {
    emit({ status: "error", error: "네트워크 오류로 코드를 바꾸지 못했습니다." });
    return null;
  }
}

function scheduleSync(delayMs: number, keepalive = false) {
  if (typeof window === "undefined" || !loadStore()) return;
  if (debounceTimer !== null) window.clearTimeout(debounceTimer);
  if (delayMs <= 0) {
    debounceTimer = null;
    void syncNow(keepalive);
    return;
  }
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    void syncNow(keepalive);
  }, delayMs);
}

export function startSyncAgent(): () => void {
  if (typeof window === "undefined" || agentStarted) return () => {};
  agentStarted = true;

  if (loadStore()) scheduleSync(VISIBLE_DELAY_MS);

  const onProgress = () => {
    if (!applying) scheduleSync(DEBOUNCE_MS);
  };
  const unsubAlgo = subscribeAlgo(onProgress);
  const unsubLearning = subscribeLearning(onProgress);

  const onVisibility = () => {
    if (document.visibilityState === "visible") scheduleSync(VISIBLE_DELAY_MS);
    else scheduleSync(0, true);
  };

  const onOnline = () => {
    scheduleSync(VISIBLE_DELAY_MS);
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("online", onOnline);

  return () => {
    agentStarted = false;
    unsubAlgo();
    unsubLearning();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("online", onOnline);
    if (debounceTimer !== null) {
      window.clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  };
}
