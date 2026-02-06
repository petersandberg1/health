import type { DayEntry, CandyOption, SnacksOption, IcecreamOption, PlusActivities } from "./types";

export function computeBeerPoints(count: number): number {
  if (count <= 1) return 0;
  return -(count - 1);
}

export function computeCandyPoints(candy: CandyOption): number {
  switch (candy) {
    case "none": return 0;
    case "lt100": return -1;
    case "100-200": return -2;
    case "gt200": return -3;
  }
}

export function computeSnacksPoints(snacks: SnacksOption): number {
  switch (snacks) {
    case "none": return 0;
    case "lt100": return -1;
    case "gt100": return -2;
  }
}

export function computeIcecreamPoints(icecream: IcecreamOption): number {
  switch (icecream) {
    case "none": return 0;
    case "lite": return -1;
    case "mycket": return -2;
  }
}

export function computeMinusPoints(entry: DayEntry): number {
  return (
    computeBeerPoints(entry.beersCount) +
    computeCandyPoints(entry.candy) +
    computeSnacksPoints(entry.snacks) +
    computeIcecreamPoints(entry.icecream)
  );
}

export function computePlusPoints(activities: PlusActivities): number {
  let total = 0;
  if (activities.trainingLight) total += 1;
  if (activities.floorballFootball) total += 1;
  if (activities.heavyGym) total += 1.5;
  if (activities.cup) total += 2;
  return total;
}

export function computeDayTotal(entry: DayEntry): number {
  return computePlusPoints(entry.plusActivities) + computeMinusPoints(entry);
}

export function isDayCompleted(entry: DayEntry): boolean {
  const def = {
    beersCount: 0,
    candy: "none",
    snacks: "none",
    icecream: "none",
  };
  const plusDefault = !entry.plusActivities.trainingLight &&
    !entry.plusActivities.floorballFootball &&
    !entry.plusActivities.heavyGym &&
    !entry.plusActivities.cup;

  const minusDefault =
    entry.beersCount === def.beersCount &&
    entry.candy === def.candy &&
    entry.snacks === def.snacks &&
    entry.icecream === def.icecream;

  return !(minusDefault && plusDefault);
}

export function formatPoints(points: number): string {
  if (points === 0) return "0";
  const sign = points > 0 ? "+" : "";
  if (Number.isInteger(points)) return `${sign}${points}`;
  return `${sign}${points.toFixed(1)}`;
}
