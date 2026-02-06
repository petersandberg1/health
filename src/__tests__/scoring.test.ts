import { describe, it, expect } from "vitest";
import {
  computeBeerPoints,
  computeCandyPoints,
  computeSnacksPoints,
  computeIcecreamPoints,
  computePlusPoints,
  computeDayTotal,
  isDayCompleted,
} from "@/lib/scoring";
import { defaultDayEntry } from "@/lib/types";

describe("computeBeerPoints", () => {
  it("returns 0 for 0 beers", () => {
    expect(computeBeerPoints(0)).toBe(0);
  });
  it("returns 0 for 1 beer", () => {
    expect(computeBeerPoints(1)).toBe(0);
  });
  it("returns -1 for 2 beers", () => {
    expect(computeBeerPoints(2)).toBe(-1);
  });
  it("returns -2 for 3 beers", () => {
    expect(computeBeerPoints(3)).toBe(-2);
  });
  it("returns -4 for 5 beers", () => {
    expect(computeBeerPoints(5)).toBe(-4);
  });
  it("returns -9 for 10 beers", () => {
    expect(computeBeerPoints(10)).toBe(-9);
  });
});

describe("computeCandyPoints", () => {
  it("returns 0 for none", () => {
    expect(computeCandyPoints("none")).toBe(0);
  });
  it("returns -1 for lt100", () => {
    expect(computeCandyPoints("lt100")).toBe(-1);
  });
  it("returns -2 for 100-200", () => {
    expect(computeCandyPoints("100-200")).toBe(-2);
  });
  it("returns -3 for gt200", () => {
    expect(computeCandyPoints("gt200")).toBe(-3);
  });
});

describe("computeSnacksPoints", () => {
  it("returns 0 for none", () => {
    expect(computeSnacksPoints("none")).toBe(0);
  });
  it("returns -1 for lt100", () => {
    expect(computeSnacksPoints("lt100")).toBe(-1);
  });
  it("returns -2 for gt100", () => {
    expect(computeSnacksPoints("gt100")).toBe(-2);
  });
});

describe("computeIcecreamPoints", () => {
  it("returns 0 for none", () => {
    expect(computeIcecreamPoints("none")).toBe(0);
  });
  it("returns -1 for lite", () => {
    expect(computeIcecreamPoints("lite")).toBe(-1);
  });
  it("returns -2 for mycket", () => {
    expect(computeIcecreamPoints("mycket")).toBe(-2);
  });
});

describe("computePlusPoints", () => {
  it("returns 0 when nothing selected", () => {
    expect(computePlusPoints({
      trainingLight: false, floorballFootball: false, heavyGym: false, cup: false,
    })).toBe(0);
  });
  it("returns 1 for light training only", () => {
    expect(computePlusPoints({
      trainingLight: true, floorballFootball: false, heavyGym: false, cup: false,
    })).toBe(1);
  });
  it("returns 1.5 for heavy gym only", () => {
    expect(computePlusPoints({
      trainingLight: false, floorballFootball: false, heavyGym: true, cup: false,
    })).toBe(1.5);
  });
  it("returns 2 for cup only", () => {
    expect(computePlusPoints({
      trainingLight: false, floorballFootball: false, heavyGym: false, cup: true,
    })).toBe(2);
  });
  it("sums multiple activities: light + heavy = 2.5", () => {
    expect(computePlusPoints({
      trainingLight: true, floorballFootball: false, heavyGym: true, cup: false,
    })).toBe(2.5);
  });
  it("sums all activities: 1+1+1.5+2 = 5.5", () => {
    expect(computePlusPoints({
      trainingLight: true, floorballFootball: true, heavyGym: true, cup: true,
    })).toBe(5.5);
  });
});

describe("computeDayTotal", () => {
  it("returns 0 for default entry", () => {
    expect(computeDayTotal(defaultDayEntry())).toBe(0);
  });
  it("combines plus and minus", () => {
    const entry = {
      ...defaultDayEntry(),
      beersCount: 3, // -2
      candy: "lt100" as const, // -1
      plusActivities: {
        trainingLight: true, // +1
        floorballFootball: false,
        heavyGym: true, // +1.5
        cup: false,
      },
    };
    // plus: 2.5, minus: -3 => -0.5
    expect(computeDayTotal(entry)).toBe(-0.5);
  });
});

describe("isDayCompleted", () => {
  it("returns false for default entry", () => {
    expect(isDayCompleted(defaultDayEntry())).toBe(false);
  });
  it("returns true if beersCount > 0", () => {
    expect(isDayCompleted({ ...defaultDayEntry(), beersCount: 1 })).toBe(true);
  });
  it("returns true if a plus activity is set", () => {
    const entry = {
      ...defaultDayEntry(),
      plusActivities: { ...defaultDayEntry().plusActivities, cup: true },
    };
    expect(isDayCompleted(entry)).toBe(true);
  });
  it("returns true if candy is not none", () => {
    expect(isDayCompleted({ ...defaultDayEntry(), candy: "lt100" })).toBe(true);
  });
});
