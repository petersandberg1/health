import { describe, it, expect } from "vitest";
import { getWeekStartFriday, listWeekDates, computeWeekRange } from "@/lib/weeks";

describe("getWeekStartFriday", () => {
  it("returns same day if already Friday", () => {
    // 2024-01-05 is a Friday
    expect(getWeekStartFriday("2024-01-05")).toBe("2024-01-05");
  });
  it("returns previous Friday for a Saturday", () => {
    // 2024-01-06 is Saturday -> Friday is 2024-01-05
    expect(getWeekStartFriday("2024-01-06")).toBe("2024-01-05");
  });
  it("returns previous Friday for a Sunday", () => {
    // 2024-01-07 is Sunday -> Friday is 2024-01-05
    expect(getWeekStartFriday("2024-01-07")).toBe("2024-01-05");
  });
  it("returns previous Friday for a Monday", () => {
    // 2024-01-08 is Monday -> Friday is 2024-01-05
    expect(getWeekStartFriday("2024-01-08")).toBe("2024-01-05");
  });
  it("returns previous Friday for a Thursday", () => {
    // 2024-01-11 is Thursday -> Friday is 2024-01-05
    expect(getWeekStartFriday("2024-01-11")).toBe("2024-01-05");
  });
  it("returns previous Friday for a Wednesday", () => {
    // 2024-01-10 is Wednesday -> Friday is 2024-01-05
    expect(getWeekStartFriday("2024-01-10")).toBe("2024-01-05");
  });
  it("handles month boundary", () => {
    // 2024-02-01 is Thursday -> Friday is 2024-01-26
    expect(getWeekStartFriday("2024-02-01")).toBe("2024-01-26");
  });
  it("handles year boundary", () => {
    // 2024-01-01 is Monday -> Friday is 2023-12-29
    expect(getWeekStartFriday("2024-01-01")).toBe("2023-12-29");
  });
});

describe("listWeekDates", () => {
  it("returns 7 consecutive dates starting from Friday", () => {
    const dates = listWeekDates("2024-01-05");
    expect(dates).toEqual([
      "2024-01-05", // Fri
      "2024-01-06", // Sat
      "2024-01-07", // Sun
      "2024-01-08", // Mon
      "2024-01-09", // Tue
      "2024-01-10", // Wed
      "2024-01-11", // Thu
    ]);
  });
  it("handles month boundary", () => {
    const dates = listWeekDates("2024-01-26");
    expect(dates).toEqual([
      "2024-01-26",
      "2024-01-27",
      "2024-01-28",
      "2024-01-29",
      "2024-01-30",
      "2024-01-31",
      "2024-02-01",
    ]);
  });
});

describe("computeWeekRange", () => {
  it("returns Friday to Thursday for a Friday", () => {
    const range = computeWeekRange("2024-01-05");
    expect(range).toEqual({ start: "2024-01-05", end: "2024-01-11" });
  });
  it("returns correct range for a Wednesday", () => {
    const range = computeWeekRange("2024-01-10");
    expect(range).toEqual({ start: "2024-01-05", end: "2024-01-11" });
  });
  it("returns correct range across month boundary", () => {
    const range = computeWeekRange("2024-02-01");
    expect(range).toEqual({ start: "2024-01-26", end: "2024-02-01" });
  });
});
