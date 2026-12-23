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

const SAVE_KEY = "arise-system-v1-mobile";

let state = createState(todayKey());
let ready = false;
let storageFailed = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function normalize(raw: unknown): GameState | null {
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

async function restore() {
  try {
    const raw = await AsyncStorage.getItem(SAVE_KEY);
    const saved = raw ? normalize(JSON.parse(raw)) : null;
    state = rollover(saved ?? createState(todayKey()), todayKey()).state;
    ready = true;
    await persist();
  } catch {
    storageFailed = true;
    ready = true;
  }
  emit();
}

async function persist() {
  try {
    await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(state));
    storageFailed = false;
  } catch {
    storageFailed = true;
  }
  emit();
}

void restore();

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

export function actGame(action: (current: GameState) => Result): { state: GameState; events: GameEvent[] } {
  if (!ready) return { state, events: [] };
  const result = action(state);
  if (result.state !== state) {
    state = result.state;
    emit();
    void persist();
  }
  return result;
}

export function checkGameDay() {
  if (!ready) return;
  const next = rollover(state, todayKey());
  if (next.state !== state) {
    state = next.state;
    emit();
    void persist();
  }
}