"use client";

import QRCode from "qrcode";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  connect,
  createCode,
  disconnect,
  formatCode,
  getServerSyncState,
  getSyncState,
  normalizeCode,
  rotateCode,
  subscribeSync,
  syncNow,
} from "@/lib/sync";

function formatSyncTime(ts: number | null): string {
  if (!ts) return "아직 동기화 전";
  try {
    return new Date(ts).toLocaleString("ko-KR", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return new Date(ts).toISOString();
  }
}

function clearSyncHash() {
  if (typeof window === "undefined") return;
  if (!window.location.hash.includes("sync=")) return;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function SyncTrigger() {
  const s = useSyncExternalStore(subscribeSync, getSyncState, getServerSyncState);
  const [open, setOpen] = useState(false);

  let label = "📱 기기 동기화";
  let tone = "border-stone-700 bg-stone-900/70 text-stone-300 hover:border-amber-500 hover:text-amber-300";

  if (s?.code) {
    if (s.status === "syncing") {
      label = "동기화 중…";
      tone = "border-amber-700/70 bg-amber-500/10 text-amber-300";
    } else if (s.status === "error") {
      label = "⚠ 동기화 오류";
      tone = "border-red-700/70 bg-red-500/10 text-red-300";
    } else {
      label = "● 브라우저·폰 동기화 켜짐";
      tone = "border-emerald-700/70 bg-emerald-500/10 text-emerald-300";
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${tone}`}
      >
        {label}
      </button>
      {open ? <SyncModal onClose={() => setOpen(false)} /> : null}
    </>
  );
}

export function SyncModal({ onClose, linkCode }: { onClose: () => void; linkCode?: string | null }) {
  const s = useSyncExternalStore(subscribeSync, getSyncState, getServerSyncState);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [qr, setQr] = useState<{ code: string; svg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const activeCode = s?.code ?? null;
  const formatted = activeCode ? formatCode(activeCode) : "";
  const masked = formatted ? `${formatted.slice(0, 4)}-••••-••••-••••-••••` : "";
  const qrSvg = activeCode && qr?.code === activeCode ? qr.svg : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (!activeCode || typeof window === "undefined") return;
    let cancelled = false;
    const url = `${window.location.origin}/#sync=${formatCode(activeCode)}`;
    QRCode.toString(url, {
      type: "svg",
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#1c1917", light: "#f5f5f4" },
    })
      .then((svg) => {
        if (!cancelled) setQr({ code: activeCode, svg });
      })
      .catch(() => {
        if (!cancelled) setQr(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeCode]);

  async function copyText(kind: "code" | "link", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied((prev) => (prev === kind ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable; user can select manually.
    }
  }

  async function handleCreate() {
    setBusy(true);
    setInputError(null);
    try {
      await createCode();
    } finally {
      setBusy(false);
    }
  }

  async function handleConnect(e: FormEvent) {
    e.preventDefault();
    const normalized = normalizeCode(input);
    if (!normalized) {
      setInputError("20자 동기화 코드를 정확히 입력해 주세요.");
      return;
    }
    setBusy(true);
    setInputError(null);
    try {
      const ok = await connect(normalized);
      if (ok) setInput("");
    } finally {
      setBusy(false);
    }
  }

  async function handleAcceptLink() {
    if (!linkCode) return;
    setBusy(true);
    try {
      if (activeCode) disconnect();
      clearSyncHash();
      await connect(linkCode);
      onClose();
    } finally {
      setBusy(false);
    }
  }

  function handleCancelLink() {
    clearSyncHash();
    onClose();
  }

  async function handleSyncNow() {
    setBusy(true);
    try {
      await syncNow();
    } finally {
      setBusy(false);
    }
  }

  async function handleRotate() {
    if (!window.confirm("새 동기화 코드를 발급할까요? 이전 코드는 만료되어 다른 기기에서 다시 연결해야 해요.")) return;
    setBusy(true);
    try {
      const next = await rotateCode();
      if (next) setRevealed(true);
    } finally {
      setBusy(false);
    }
  }

  function handleDisconnect() {
    if (!window.confirm("이 기기의 동기화 연결을 끊을까요? 브라우저에 저장된 학습 기록은 그대로 유지돼요.")) return;
    disconnect();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-stone-700 bg-stone-900 p-5 text-stone-100 shadow-2xl shadow-black/60 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-amber-400 uppercase">Device Sync</p>
            <h2 id="sync-modal-title" className="mt-0.5 text-lg font-bold text-stone-100">
              {linkCode ? "동기화 코드로 연결하기" : "PC · 폰 기기 동기화"}
            </h2>
          </div>
          <button
            type="button"
            onClick={linkCode ? handleCancelLink : onClose}
            aria-label="닫기"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-stone-700 text-sm text-stone-400 hover:border-stone-500 hover:text-stone-100"
          >
            ✕
          </button>
        </div>

        {linkCode ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-amber-700/60 bg-amber-500/10 p-4 text-sm leading-6 text-stone-200">
              <p>
                링크에 포함된 동기화 코드{" "}
                <span className="font-mono font-semibold text-amber-300">{formatCode(linkCode).slice(0, 4)}-…</span>로 이 기기를 연결할까요?
              </p>
              {activeCode ? (
                <p className="mt-2 text-xs text-amber-200/90">
                  현재 연결된 코드({formatted.slice(0, 4)}-…)의 연결이 해제되고 새 코드로 전환돼요.
                </p>
              ) : (
                <p className="mt-2 text-xs text-stone-400">
                  이 브라우저의 기록과 병합되어 DSA·SQL 푼 문제, 네트워크·아키텍처 학습 기록, 즐겨찾기, 학습 일정, XP가 자동 연동돼요.
                </p>
              )}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelLink}
                disabled={busy}
                className="rounded-xl border border-stone-700 bg-stone-800 px-4 py-2 text-sm font-medium text-stone-200 hover:bg-stone-700 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleAcceptLink}
                disabled={busy}
                className="rounded-xl border-b-2 border-amber-700 bg-amber-500 px-4 py-2 text-sm font-bold text-stone-950 hover:bg-amber-400 disabled:opacity-50"
              >
                이 기기 연결
              </button>
            </div>
          </div>
        ) : !activeCode ? (
          <div className="mt-4 space-y-5">
            <p className="text-sm leading-6 text-stone-400">
              로그인 없이 <span className="font-semibold text-stone-200">20자 동기화 코드 + QR</span>로 PC와 폰의 기록(DSA·SQL 푼 문제, 네트워크·아키텍처 학습 기록, 즐겨찾기, 학습 일정, XP)을 자동으로 연동해요.
            </p>

            {s?.error ? (
              <p className="rounded-xl border border-red-800/70 bg-red-950/40 px-3 py-2 text-xs text-red-300">{s.error}</p>
            ) : null}

            <button
              type="button"
              onClick={handleCreate}
              disabled={busy || s?.status === "syncing"}
              className="w-full rounded-xl border-b-4 border-amber-700 bg-amber-500 px-4 py-2.5 text-sm font-bold text-stone-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
            >
              {busy || s?.status === "syncing" ? "코드 생성 중…" : "새 동기화 코드 만들기"}
            </button>

            <div className="border-t border-stone-800 pt-4">
              <form onSubmit={handleConnect} className="space-y-2.5">
                <label htmlFor="sync-code-input" className="block text-xs font-medium text-stone-300">
                  다른 기기에서 발급한 20자 코드로 연결
                </label>
                <div className="flex gap-2">
                  <input
                    id="sync-code-input"
                    type="text"
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      if (inputError) setInputError(null);
                    }}
                    placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"
                    autoComplete="off"
                    spellCheck={false}
                    className="min-w-0 flex-1 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 font-mono text-sm text-stone-100 placeholder:text-stone-600 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    className="shrink-0 rounded-xl border border-stone-700 bg-stone-800 px-3.5 py-2 text-sm font-semibold text-stone-100 hover:border-amber-500 hover:text-amber-300 disabled:opacity-50"
                  >
                    연결
                  </button>
                </div>
                {inputError ? <p className="text-xs text-red-400">{inputError}</p> : null}
              </form>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-800 bg-stone-950/70 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-emerald-300">
                {s.status === "syncing" ? "● 동기화 중…" : s.status === "error" ? "⚠ 오류" : "● 켜짐"}
              </span>
              <span className="tabular-nums text-stone-400">
                {s.status === "error" && s.error ? (
                  <span className="text-red-300">{s.error}</span>
                ) : (
                  `마지막 동기화: ${formatSyncTime(s.lastSyncedAt)}`
                )}
              </span>
            </div>

            <div className="space-y-2 rounded-xl border border-stone-800 bg-stone-950/60 p-3.5">
              <p className="text-xs text-stone-400">동기화 코드</p>
              <p className="break-all font-mono text-sm font-semibold tracking-wide text-amber-300 sm:text-base">
                {revealed ? formatted : masked}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRevealed((v) => !v)}
                  className="rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-200 hover:border-stone-500"
                >
                  {revealed ? "가리기" : "보기"}
                </button>
                <button
                  type="button"
                  onClick={() => copyText("code", formatted)}
                  className="rounded-lg border border-stone-700 bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-200 hover:border-amber-500 hover:text-amber-300"
                >
                  {copied === "code" ? "복사됨!" : "코드 복사"}
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3 rounded-xl border border-stone-800 bg-stone-950/60 p-4">
              {qrSvg ? (
                <div
                  className="h-44 w-44 overflow-hidden rounded-xl bg-stone-100 p-2 [&>svg]:h-full [&>svg]:w-full"
                  aria-label="동기화 연결 QR 코드"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
              ) : (
                <div className="grid h-44 w-44 place-items-center rounded-xl border border-stone-800 bg-stone-900 text-xs text-stone-500">
                  QR 생성 중…
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  const link = `${window.location.origin}/#sync=${formatted}`;
                  void copyText("link", link);
                }}
                className="rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-amber-500 hover:text-amber-300"
              >
                {copied === "link" ? "연결 링크 복사됨!" : "연결 링크 복사"}
              </button>
              <p className="text-center text-xs text-stone-500">휴대폰 카메라로 스캔하면 바로 이 코드로 연결할 수 있어요.</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-800 pt-3">
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={busy || s.status === "syncing"}
                className="rounded-lg border border-amber-600/70 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-50"
              >
                지금 동기화
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  disabled={busy || s.status === "syncing"}
                  className="rounded-lg border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-medium text-stone-300 hover:border-amber-500 hover:text-amber-300 disabled:opacity-50"
                >
                  코드 바꾸기
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={busy}
                  className="rounded-lg border border-red-900/70 bg-red-950/30 px-3 py-1.5 text-xs font-medium text-red-300 hover:border-red-600 disabled:opacity-50"
                >
                  이 기기 연결 끊기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

const getHash = () => (typeof window === "undefined" ? "" : window.location.hash);
const getServerHash = () => "";

export function SyncHashPrompt() {
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const s = useSyncExternalStore(subscribeSync, getSyncState, getServerSyncState);

  const match = hash.match(/[#&]sync=([^&]+)/);
  let linked: string | null = null;
  if (match?.[1]) {
    try {
      linked = normalizeCode(decodeURIComponent(match[1]));
    } catch {
      linked = null;
    }
  }

  if (!linked || linked === s?.code) return null;
  return <SyncModal linkCode={linked} onClose={clearSyncHash} />;
}
