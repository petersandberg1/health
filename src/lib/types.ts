export type CandyOption = "none" | "lt100" | "100-200" | "gt200";
export type SnacksOption = "none" | "lt100" | "gt100";
export type IcecreamOption = "none" | "lite" | "mycket";

export interface PlusActivities {
  trainingLight: boolean;
  floorballFootball: boolean;
  heavyGym: boolean;
  cup: boolean;
}

export interface DayEntry {
  beersCount: number;
  candy: CandyOption;
  snacks: SnacksOption;
  icecream: IcecreamOption;
  plusActivities: PlusActivities;
  updatedAt: string;
}

export interface AppState {
  schemaVersion: number;
  auth: { loggedIn: boolean };
  entriesByDate: Record<string, DayEntry>;
}

export const CURRENT_SCHEMA_VERSION = 1;

export function defaultDayEntry(): DayEntry {
  return {
    beersCount: 0,
    candy: "none",
    snacks: "none",
    icecream: "none",
    plusActivities: {
      trainingLight: false,
      floorballFootball: false,
      heavyGym: false,
      cup: false,
    },
    updatedAt: "",
  };
}

export function defaultAppState(): AppState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    auth: { loggedIn: false },
    entriesByDate: {},
  };
}
