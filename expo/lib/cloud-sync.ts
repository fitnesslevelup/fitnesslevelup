import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";

import { getPlayerProgress, savePlayerProgress } from "@/lib/api.gen";
import { chooseCopy } from "@/lib/game/sync-rules";

import {
  adoptCloudState,
  getState,
  hasUnsyncedChanges,
  markGameSynced,
  normalizeGameState,
  selectGameAccount,
  setGameChangeListener,
} from "./game-state";
import { useSession } from "./supabase-auth";

export type CloudSaveStatus = "signed-out" | "syncing" | "synced" | "error";

const INITIAL_STATUS: CloudSaveStatus = "signed-out";
let status = INITIAL_STATUS;
let activeUserId: string | null = null;
let switchGeneration = 0;
let syncGeneration = 0;
let syncInFlight = false;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function publish(next: CloudSaveStatus) {
  status = next;
  for (const listener of listeners) listener();
}

export function useCloudSaveStatus() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => status,
    () => INITIAL_STATUS,
  );
}

function schedulePush() {
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    void syncNow();
  }, 700);
}

export async function syncNow() {
  const userId = activeUserId;
  if (!userId || syncInFlight) return;
  syncInFlight = true;
  const generation = syncGeneration;
  publish("syncing");
  try {
    const remote = await getPlayerProgress();
    if (generation !== syncGeneration || userId !== activeUserId) return;
    const local = getState();
    const cloudState = remote.state ? normalizeGameState(remote.state) : null;
    if (!cloudState) {
      await savePlayerProgress({ state: local });
      await markGameSynced();
      publish("synced");
      return;
    }
    const winner = chooseCopy(local, cloudState, await hasUnsyncedChanges());
    if (generation !== syncGeneration || userId !== activeUserId) return;
    if (winner === "upload") {
      await savePlayerProgress({ state: local });
      await markGameSynced();
    } else {
      await adoptCloudState(cloudState);
    }
    if (generation === syncGeneration && userId === activeUserId) publish("synced");
  } catch {
    if (generation === syncGeneration && userId === activeUserId) publish("error");
  } finally {
    syncInFlight = false;
    if (activeUserId && generation !== syncGeneration) void syncNow();
  }
}

function CloudSyncBridge() {
  const { session, loading } = useSession();
  const userId = session?.user.id ?? null;

  useEffect(() => {
    setGameChangeListener(() => {
      if (activeUserId) schedulePush();
    });
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") void syncNow();
    });
    return () => {
      setGameChangeListener(null);
      subscription.remove();
      if (pushTimer) clearTimeout(pushTimer);
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    const generation = ++switchGeneration;
    syncGeneration += 1;
    activeUserId = userId;
    syncInFlight = false;
    if (pushTimer) {
      clearTimeout(pushTimer);
      pushTimer = null;
    }
    if (!userId) {
      publish("signed-out");
      void selectGameAccount(null);
      return;
    }
    publish("syncing");
    void selectGameAccount(userId).then(() => {
      if (generation === switchGeneration && userId === activeUserId) void syncNow();
    });
  }, [loading, userId]);

  return null;
}

export { CloudSyncBridge };