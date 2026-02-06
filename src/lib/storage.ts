import { AppState, DayEntry, defaultAppState, defaultDayEntry, CURRENT_SCHEMA_VERSION } from "./types";

const STORAGE_KEY = "habitTracker:v1";

function isValidState(obj: unknown): obj is AppState {
  if (typeof obj !== "object" || obj === null) return false;
  const s = obj as Record<string, unknown>;
  if (typeof s.schemaVersion !== "number") return false;
  if (typeof s.auth !== "object" || s.auth === null) return false;
  if (typeof s.entriesByDate !== "object" || s.entriesByDate === null) return false;
  return true;
}

function migrate(state: AppState): AppState {
  // Migration stub for future versions
  if (state.schemaVersion < CURRENT_SCHEMA_VERSION) {
    state.schemaVersion = CURRENT_SCHEMA_VERSION;
  }
  return state;
}

export function loadState(): AppState {
  if (typeof window === "undefined") return defaultAppState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultAppState();
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) return defaultAppState();
    return migrate(parsed);
  } catch {
    return defaultAppState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable
  }
}

export function getDayEntry(state: AppState, dateStr: string): DayEntry {
  return state.entriesByDate[dateStr] ?? defaultDayEntry();
}

export function setDayEntry(state: AppState, dateStr: string, entry: DayEntry): AppState {
  return {
    ...state,
    entriesByDate: {
      ...state.entriesByDate,
      [dateStr]: { ...entry, updatedAt: new Date().toISOString() },
    },
  };
}

export function setLoggedIn(state: AppState, loggedIn: boolean): AppState {
  return { ...state, auth: { loggedIn } };
}

export function resetDay(state: AppState, dateStr: string): AppState {
  const newEntries = { ...state.entriesByDate };
  delete newEntries[dateStr];
  return { ...state, entriesByDate: newEntries };
}
