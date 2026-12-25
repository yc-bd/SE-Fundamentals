"use client";

import QRCode from "qrcode";
import { useEffect, useState, useSyncExternalStore } from "react";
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
  type SyncState,
} from "@/lib/sync";

const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const getHash = () => window.location.hash;
const getServerHash = () => "";

/** A code handed over by link or QR: /profile#sync=XXXX-… */
function codeFromHash(hash: string): string | null {
  const m = /[#&]sync=([^&]+)/.exec(hash);
  return m ? normalizeCode(decodeURIComponent(m[1])) : null;
}

function clearHash() {
  history.replaceState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

const btn = "rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-50";
const primary = `${btn} bg-amber-500 text-stone-950 hover:bg-amber-400`;
const ghost = `${btn} border border-stone-700 text-stone-300 hover:border-stone-500 hover:text-stone-100`;

/** 기기 동기화 on the profile page: create, link, show, rotate or drop a sync code. */
export default function SyncPanel() {
  const s = useSyncExternalStore(subscribeSync, getSyncState, getServerSyncState);
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const linked = codeFromHash(hash);
  if (!s) return <section className="h-32 animate-pulse rounded-2xl bg-stone-900/60" />;

  return (
    <section aria-labelledby="sync-heading" className="space-y-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="sync-heading" className="text-lg font-semibold text-stone-200">
          📱💻 기기 동기화
        </h2>
        <Status s={s} />
      </div>
      {linked && linked !== s.code ? <LinkOffer code={linked} current={s.code} /> : null}
      {s.code ? <Linked s={s} code={s.code} /> : <NotLinked />}
    </section>
  );
}

function Status({ s }: { s: SyncState }) {
  if (!s.code && s.status === "revoked") return <span className="text-xs text-red-300">⚠ {s.message}</span>;
  if (!s.code) return <span className="text-xs text-stone-500">꺼짐 · 기록은 이 브라우저에만 있어요</span>;
  if (s.status === "syncing") return <span className="text-xs text-amber-300">동기화 중…</span>;
  if (s.status === "offline" || s.status === "error") return <span className="text-xs text-red-300">⚠ {s.message}</span>;
  return (
    <span className="text-xs text-emerald-400">
      ● 켜짐
      {s.lastAt ? (
        <span className="tabular-nums text-stone-500"> · 마지막 동기화 {new Date(s.lastAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}</span>
      ) : null}
    </span>
  );
}

function LinkOffer({ code, current }: { code: string; current: string | null }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2 rounded-xl border border-amber-700/60 bg-amber-500/10 p-3 text-sm">
      <p className="text-amber-100">
        링크로 받은 동기화 코드 <span className="font-mono tabular-nums">{formatCode(code).slice(0, 4)}-…</span>로 이 기기를 연결할까요? 이 기기의 기록과 다른 기기의 기록이 합쳐져요.
        {current ? " 지금 연결된 코드는 이 기기에서 끊겨요." : ""}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className={primary}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            if (current) disconnect();
            clearHash();
            await connect(code);
            setBusy(false);
          }}
        >
          이 기기 연결
        </button>
        <button type="button" className={ghost} onClick={clearHash}>
          취소
        </button>
      </div>
    </div>
  );
}

function NotLinked() {
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-4 text-sm">
      <p className="leading-6 text-stone-400">
        로그인 없이 <b className="text-stone-200">동기화 코드</b> 하나로 휴대폰과 컴퓨터의 기록(푼 문제, 별표 · 메모, XP, 연속 학습, 모의고사, 오목 기록)을 맞춰요. 한 기기에서 코드를 만들고, 다른 기기에서 QR을 찍거나 코드를
        입력하면 끝이에요. 이메일이나 이름은 받지 않아요.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-stone-800 p-3">
          <h3 className="font-medium text-stone-200">처음이라면</h3>
          <p className="text-stone-500">이 기기의 기록으로 새 코드를 만들어요.</p>
          <button
            type="button"
            className={primary}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await createCode();
              setBusy(false);
            }}
          >
            새 동기화 코드 만들기
          </button>
        </div>
        <form
          className="space-y-2 rounded-xl border border-stone-800 p-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const code = normalizeCode(input);
            if (!code) {
              setError("코드는 20자예요(대시는 빼도 돼요). 다시 확인해 주세요.");
              return;
            }
            setError(null);
            setBusy(true);
            await connect(code);
            setBusy(false);
          }}
        >
          <label htmlFor="sync-code" className="block font-medium text-stone-200">
            다른 기기에서 만든 코드가 있다면
          </label>
          <input
            id="sync-code"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="XXXX-XXXX-XXXX-XXXX-XXXX"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 font-mono text-sm uppercase tracking-wider text-stone-100 placeholder:text-stone-600 focus:border-amber-500 focus:outline-none"
          />
          {error ? <p className="text-xs text-red-300">{error}</p> : null}
          <button type="submit" className={primary} disabled={busy || !input.trim()}>
            이 기기 연결
          </button>
        </form>
      </div>
    </div>
  );
}

function Linked({ s, code }: { s: SyncState; code: string }) {
  const [show, setShow] = useState(false);
  const [pair, setPair] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/profile#sync=${formatCode(code)}`;

  useEffect(() => {
    if (!pair) return;
    let live = true;
    QRCode.toString(link, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1c1917", light: "#f5f5f4" } })
      .then((x) => live && setSvg(x))
      .catch(() => live && setSvg(null));
    return () => {
      live = false;
    };
  }, [pair, link]);

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  };
  const shown = show ? formatCode(code) : `${code.slice(0, 4)}-••••-••••-••••-••••`;

  return (
    <div className="space-y-4 text-sm">
      <p className="leading-6 text-stone-400">이 기기는 동기화 중이에요. 문제를 풀거나 별표를 치면 몇 초 뒤 자동으로 저장되고, 다른 기기에서 앱을 열면 자동으로 불러와요.</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 font-mono tabular-nums tracking-wider text-stone-100">{shown}</span>
        <button type="button" className={ghost} onClick={() => setShow((v) => !v)}>
          {show ? "가리기" : "보기"}
        </button>
        <button type="button" className={ghost} onClick={() => copy(formatCode(code), "code")}>
          {copied === "code" ? "복사됨 ✓" : "코드 복사"}
        </button>
        <button type="button" className={primary} onClick={() => setPair((v) => !v)} aria-expanded={pair}>
          {pair ? "닫기" : "다른 기기 연결하기"}
        </button>
      </div>
      {pair ? (
        <div className="flex flex-col gap-4 rounded-xl border border-stone-800 p-4 sm:flex-row sm:items-center">
          {svg ? (
            <div className="h-44 w-44 shrink-0 overflow-hidden rounded-lg [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} aria-label="동기화 링크 QR 코드" role="img" />
          ) : (
            <div className="h-44 w-44 shrink-0 animate-pulse rounded-lg bg-stone-800" />
          )}
          <div className="space-y-2 text-stone-400">
            <p>
              <b className="text-stone-200">휴대폰:</b> 카메라로 QR을 찍고 열리는 페이지에서 &ldquo;이 기기 연결&rdquo;을 누르세요.
            </p>
            <p>
              <b className="text-stone-200">다른 컴퓨터:</b> 링크를 보내거나, 내 기록 → 기기 동기화에 코드를 입력하세요.
            </p>
            <button type="button" className={ghost} onClick={() => copy(link, "link")}>
              {copied === "link" ? "복사됨 ✓" : "연결 링크 복사"}
            </button>
            <p className="text-xs text-red-300/80">코드가 곧 비밀번호예요. QR · 링크 · 코드를 다른 사람에게 보여 주지 마세요.</p>
          </div>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2 border-t border-stone-800 pt-3">
        <button type="button" className={ghost} disabled={s.status === "syncing"} onClick={() => void syncNow()}>
          지금 동기화
        </button>
        <button
          type="button"
          className={ghost}
          disabled={s.status === "syncing"}
          onClick={() => {
            if (window.confirm("새 코드로 바꿀까요? 기존 코드는 모든 기기에서 더 이상 쓸 수 없고, 다른 기기에는 새 코드를 다시 입력해야 해요. (코드가 남에게 알려졌을 때 쓰세요.)")) void rotateCode();
          }}
        >
          코드 바꾸기
        </button>
        <button
          type="button"
          className={`${btn} text-stone-500 hover:text-red-300`}
          onClick={() => {
            if (window.confirm("이 기기의 동기화를 끌까요? 이 기기의 기록은 그대로 남고, 다른 기기는 계속 동기화돼요.")) disconnect();
          }}
        >
          이 기기 연결 끊기
        </button>
      </div>
    </div>
  );
}
