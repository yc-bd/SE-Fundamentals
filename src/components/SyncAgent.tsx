"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getServerSyncState, getSyncState, startSyncAgent, subscribeSync } from "@/lib/sync";

/** Background 기기 동기화 for linked devices (see src/lib/sync.ts). Renders nothing. */
export default function SyncAgent() {
  const code = useSyncExternalStore(subscribeSync, getSyncState, getServerSyncState)?.code ?? null;
  useEffect(() => (code ? startSyncAgent() : undefined), [code]);
  return null;
}
