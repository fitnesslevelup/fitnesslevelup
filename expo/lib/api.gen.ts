// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface DeletePlayerAccountInput {}
export interface DeletePlayerAccountOutput {
  deleted: true | "__unknown__";
}
export function deletePlayerAccount(input: DeletePlayerAccountInput = {}): Promise<DeletePlayerAccountOutput> {
  return api.delete<DeletePlayerAccountOutput>(`/api/public/player-progress` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeletePlayerAccountOutput);
}

export interface GetPlayerProgressOutput {
  state: {
    version: 1 | "__unknown__";
    name: string;
    levelIndex: number;
    xp: number;
    totalXp: number;
    statPoints: {
      STR: number;
      VIT: number;
      AGI: number;
      END: number;
    };
    perPoints: number;
    poses: number[];
    streak: number;
    bestStreak: number;
    daysCleared: number;
    currentDate: string;
    progress: {
      push: number;
      core: number;
      legs: number;
      cross: number;
    };
    completed: ("push" | "core" | "legs" | "cross" | "__unknown__")[];
    dayCleared: boolean;
    wall: boolean;
  } | null;
}
export function getPlayerProgress(): Promise<GetPlayerProgressOutput> {
  return api.get<GetPlayerProgressOutput>(`/api/public/player-progress`).then((data) => _knownEnums(data, {"props":{"state":{"anyOf":{"object":{"props":{"version":{"enum":[1]},"completed":{"items":{"enum":["push","core","legs","cross"]}}}}}}}}) as GetPlayerProgressOutput);
}

export interface SavePlayerProgressInput {
  state: {
    version: 1;
    name: string;
    levelIndex: number;
    xp: number;
    totalXp: number;
    statPoints: {
      STR: number;
      VIT: number;
      AGI: number;
      END: number;
    };
    perPoints: number;
    poses: number[];
    streak: number;
    bestStreak: number;
    daysCleared: number;
    currentDate: string;
    progress: {
      push: number;
      core: number;
      legs: number;
      cross: number;
    };
    completed: ("push" | "core" | "legs" | "cross")[];
    dayCleared: boolean;
    wall: boolean;
  };
}
export interface SavePlayerProgressOutput {
  state: {
    version: 1 | "__unknown__";
    name: string;
    levelIndex: number;
    xp: number;
    totalXp: number;
    statPoints: {
      STR: number;
      VIT: number;
      AGI: number;
      END: number;
    };
    perPoints: number;
    poses: number[];
    streak: number;
    bestStreak: number;
    daysCleared: number;
    currentDate: string;
    progress: {
      push: number;
      core: number;
      legs: number;
      cross: number;
    };
    completed: ("push" | "core" | "legs" | "cross" | "__unknown__")[];
    dayCleared: boolean;
    wall: boolean;
  };
}
export function savePlayerProgress(input: SavePlayerProgressInput): Promise<SavePlayerProgressOutput> {
  return api.put<SavePlayerProgressOutput>(`/api/public/player-progress`, input).then((data) => _knownEnums(data, {"props":{"state":{"props":{"version":{"enum":[1]},"completed":{"items":{"enum":["push","core","legs","cross"]}}}}}}) as SavePlayerProgressOutput);
}
