"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getServerSyncState, getSyncState, startSyncAgent, subscribeSync } from "@/lib/sync";
import { SyncHashPrompt } from "./SyncModal";

export default function SyncAgent() {
  const s = useSyncExternalStore(subscribeSync, getSyncState, getServerSyncState);
  const code = s?.code ?? null;

  useEffect(() => {
    if (!code) return;
    return startSyncAgent();
  }, [code]);

  return <SyncHashPrompt />;
}
