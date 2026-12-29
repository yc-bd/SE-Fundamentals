"use client";

import type { CallOutput } from "@/games/algo/fn/feedback";
import type { RawTrace } from "@/games/algo/trace";

/**
 * Main-thread client for public/py-runner.mjs (Pyodide in a Web Worker).
 * One worker is shared across pages so Python loads only once. A run that
 * exceeds its time limit terminates the worker; the next run boots a new one.
 */

export type RunnerStatus = "idle" | "loading" | "ready" | "error";

export interface RunOutput {
  stdout: string;
  error: string | null;
  timeMs: number;
  timedOut: boolean;
}

let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let status: RunnerStatus = "idle";
let loadError: string | null = null;
let nextId = 1;
const listeners = new Set<() => void>();

function setStatus(s: RunnerStatus) {
  status = s;
  listeners.forEach((l) => l());
}

export const getRunnerStatus = () => status;
export const getServerRunnerStatus = (): RunnerStatus => "idle";
export const getLoadError = () => loadError;

export function subscribeRunner(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Starts (or reuses) the worker and resolves once Python is loaded. */
export function bootRunner(): Promise<void> {
  if (ready) return ready;
  setStatus("loading");
  loadError = null;
  const w = new Worker("/py-runner.mjs", { type: "module" });
  worker = w;
  ready = new Promise<void>((resolve, reject) => {
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === "ready") {
        w.removeEventListener("message", onMessage);
        setStatus("ready");
        resolve();
      } else if (e.data?.type === "load-error") {
        w.removeEventListener("message", onMessage);
        fail(e.data.message);
        reject(new Error(e.data.message));
      }
    };
    w.addEventListener("message", onMessage);
    w.addEventListener("error", (e) => {
      fail(e.message || "워커를 시작하지 못했어요.");
      reject(new Error(loadError ?? ""));
    });
  });
  ready.catch(() => {});
  return ready;
}

function fail(message: string) {
  loadError = message;
  worker?.terminate();
  worker = null;
  ready = null;
  setStatus("error");
}

/** Stops a runaway run and boots a fresh worker so the next run is ready sooner. */
function restart() {
  worker?.terminate();
  worker = null;
  ready = null;
  bootRunner().catch(() => {});
}

/** Runs code on one input. Resolves with timedOut=true after `limitMs` of Python time. */
export async function runPython(code: string, input: string, limitMs: number): Promise<RunOutput> {
  await bootRunner();
  const w = worker!;
  const id = nextId++;
  return new Promise<RunOutput>((resolve) => {
    const timer = window.setTimeout(() => {
      w.removeEventListener("message", onMessage);
      restart();
      resolve({ stdout: "", error: null, timeMs: limitMs, timedOut: true });
    }, limitMs + 300);
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== "result" || e.data.id !== id) return;
      window.clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      const timedOut = e.data.timeMs > limitMs;
      resolve({ stdout: e.data.stdout ?? "", error: e.data.error ?? null, timeMs: e.data.timeMs, timedOut });
    };
    w.addEventListener("message", onMessage);
    w.postMessage({ type: "run", id, code, input });
  });
}

/** Calls the code's `solution(...)` once. `args` are JSON texts; reading them is not counted in the time. */
export async function callPython(code: string, args: string[], limitMs: number): Promise<CallOutput> {
  await bootRunner();
  const w = worker!;
  const id = nextId++;
  return new Promise<CallOutput>((resolve) => {
    const timer = window.setTimeout(() => {
      w.removeEventListener("message", onMessage);
      restart();
      resolve({ value: null, problem: null, stdout: "", error: null, timeMs: limitMs, timedOut: true });
    }, limitMs + 800);
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== "called" || e.data.id !== id) return;
      window.clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      const { value, problem, stdout, error, timeMs } = e.data;
      resolve({ value, problem, stdout, error, timeMs, timedOut: timeMs > limitMs });
    };
    w.addEventListener("message", onMessage);
    w.postMessage({ type: "call", id, code, args: `[${args.join(", ")}]` });
  });
}

/**
 * Runs code step by step. Resolves with null when it takes longer than
 * `limitMs` (the worker is restarted); throws when the tracer cannot run.
 */
export async function tracePython(code: string, input: string, limitMs = 10_000): Promise<RawTrace | null> {
  await bootRunner();
  const w = worker!;
  const id = nextId++;
  return new Promise<RawTrace | null>((resolve, reject) => {
    let timer = 0;
    const done = () => {
      window.clearTimeout(timer);
      w.removeEventListener("message", onMessage);
    };
    const arm = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        done();
        restart();
        resolve(null);
      }, ms);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.data?.id !== id) return;
      if (e.data.type === "trace-start") arm(limitMs);
      if (e.data.type !== "traced") return;
      done();
      if (e.data.trace) resolve(JSON.parse(e.data.trace) as RawTrace);
      else reject(new Error(e.data.error ?? "실행하지 못했어요."));
    };
    w.addEventListener("message", onMessage);
    arm(30_000); // includes downloading the tracer the first time
    w.postMessage({ type: "trace", id, code, input });
  });
}
