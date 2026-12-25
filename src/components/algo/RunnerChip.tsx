"use client";

import { useSyncExternalStore } from "react";
import { bootRunner, getLoadError, getRunnerStatus, getServerRunnerStatus, subscribeRunner } from "./pyRunner";

export default function RunnerChip() {
  const status = useSyncExternalStore(subscribeRunner, getRunnerStatus, getServerRunnerStatus);
  if (status === "ready") return <span className="text-xs text-emerald-400">● 파이썬 준비됨</span>;
  if (status === "error")
    return (
      <span className="text-xs text-rose-400">
        ● 파이썬을 불러오지 못했어요 ({getLoadError()}){" "}
        <button type="button" className="underline" onClick={() => bootRunner().catch(() => {})}>
          다시 시도
        </button>
      </span>
    );
  return <span className="text-xs text-amber-400">● 파이썬 불러오는 중… (처음 한 번 몇 초 걸려요)</span>;
}
