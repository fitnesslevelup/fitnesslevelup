import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import {
  QUEST_IDS,
  createState,
  questFor,
  repairWall,
  rollover,
  todayKey,
  type GameEvent,
  type GameState,
  type QuestId,
  type Result,
} from "@/lib/game";

const GUEST_SCOPE = "guest";

let state = createState(todayKey());
let ready = false;
let storageFailed = false;
let activeUserId: string | null = null;
let loadGeneration = 0;
let localChangeListener: (() => void) | null = null;
const listeners = new Set<() => void>();

function saveKey(userId: string | null) {
  return userId ? `arise-system-v1-mobile-user-${userId}` : `arise-system-v1-mobile-${GUEST_SCOPE}`;
}

function unsyncedKey(userId: string | null) {
  return `${saveKey(userId)}-unsynced`;
}

function emit() {
  for (const listener of listeners) listener();
}

export function normalizeGameState(raw: unknown): GameState | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Partial<GameState>;
  const base = createState(todayKey());
  const oldProgress = (record.progress ?? {}) as Record<string, number | undefined>;
  const progress = { ...base.progress };
  for (const id of QUEST_IDS) {
    const value = id === "cross" ? (oldProgress["cross"] ?? oldProgress["run"]) : oldProgress[id];
    progress[id] = typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  }
  const completed = (Array.isArray(record.completed) ? (record.completed as string[]) : [])
    .map((quest) => (quest === "run" ? "cross" : quest))
    .filter((quest): quest is QuestId => (QUEST_IDS as string[]).includes(quest));
  const levelIndex = typeof record.levelIndex === "number" ? record.levelIndex : base.levelIndex;
  for (const id of new Set(completed)) progress[id] = Math.max(progress[id] ?? 0, questFor(levelIndex, id).target);
  return repairWall({
    ...base,
    ...record,
    statPoints: { ...base.statPoints, ...(record.statPoints ?? {}) },
    progress,
    poses: Array.isArray(record.poses) ? record.poses.filter((pose) => Number.isInteger(pose)) : [],
    completed: [...new Set(completed)],
  });
}

async function loadScope(userId: string | null) {
  const generation = ++loadGeneration;
  activeUserId = userId;
  ready = false;
  emit();
  try {
    const raw = await AsyncStorage.getItem(saveKey(userId));
    const saved = raw ? normalizeGameState(JSON.parse(raw)) : null;
    if (generation !== loadGeneration) return;
    state = rollover(saved ?? createState(todayKey()), todayKey()).state;
    ready = true;
    await persistFor(userId, state);
  } catch {
    if (generation !== loadGeneration) return;
    storageFailed = true;
    ready = true;
  }
  emit();
}

async function persistFor(userId: string | null, snapshot: GameState) {
  try {
    await AsyncStorage.setItem(saveKey(userId), JSON.stringify(snapshot));
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  emit();
}

void loadScope(null);

export function useGame(): GameState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => createState(todayKey()),
  );
}

export function getState(): GameState {
  return state;
}

export function useGameReady() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => ready,
    () => false,
  );
}

export function useStorageFailed() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => storageFailed,
    () => false,
  );
}

export function setGameChangeListener(listener: (() => void) | null) {
  localChangeListener = listener;
}

export async function selectGameAccount(userId: string | null) {
  if (activeUserId === userId && ready) return;
  await loadScope(userId);
}

export async function hasUnsyncedChanges(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(unsyncedKey(activeUserId))) === "1";
  } catch {
    return false;
  }
}

export async function markGameSynced() {
  try {
    await AsyncStorage.removeItem(unsyncedKey(activeUserId));
  } catch {
    storageFailed = true;
  }
  emit();
}

export async function adoptCloudState(raw: unknown) {
  const normalized = normalizeGameState(raw);
  if (!normalized || !ready) return;
  state = rollover(normalized, todayKey()).state;
  await persistFor(activeUserId, state);
  await markGameSynced();
  emit();
}

export async function clearGameAccountSave(userId: string) {
  try {
    await AsyncStorage.multiRemove([saveKey(userId), unsyncedKey(userId)]);
  } catch {
    storageFailed = true;
    emit();
  }
}

export function actGame(action: (current: GameState) => Result): { state: GameState; events: GameEvent[] } {
  if (!ready) return { state, events: [] };
  const result = action(state);
  if (result.state !== state) {
    state = result.state;
    emit();
    try {
      AsyncStorage.setItem(saveKey(activeUserId), JSON.stringify(state)).then(
        () => {
          storageFailed = false;
          emit();
        },
        () => {
          storageFailed = true;
          emit();
        },
      );
      if (activeUserId) {
        AsyncStorage.setItem(unsyncedKey(activeUserId), "1").then(
          () => localChangeListener?.(),
          () => {
            storageFailed = true;
            emit();
          },
        );
      }
    } catch {
      storageFailed = true;
      emit();
    }
  }
  return result;
}

export function checkGameDay() {
  if (!ready) return;
  const next = rollover(state, todayKey());
  if (next.state !== state) {
    state = next.state;
    emit();
    void persistFor(activeUserId, state);
  }
}