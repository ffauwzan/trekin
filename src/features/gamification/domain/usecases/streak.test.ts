import {
  describe,
  expect,
  it,
} from "vitest";
import { activeStreak } from "@/features/gamification/domain/usecases/streak";
import type { TimerStats } from "@/core/types";

describe("activeStreak", () => {
  const todayKey = "2027-04-10";
  const yesterdayKey = "2027-04-09";

  it("returns 0 when there is no lastActiveDate", () => {
    expect(activeStreak({ ...defaultStats(), lastActiveDate: null }, todayKey)).toBe(0);
    expect(activeStreak({ ...defaultStats(), lastActiveDate: "" }, todayKey)).toBe(0);
  });

  it("returns 0 when todayKey is null", () => {
    expect(activeStreak(defaultStats(), null)).toBe(0);
  });

  it("returns the streak when lastActiveDate is today", () => {
    expect(activeStreak({ ...defaultStats(), lastActiveDate: todayKey, streak: 5 }, todayKey)).toBe(5);
  });

  it("returns the streak when lastActiveDate is yesterday", () => {
    expect(activeStreak({ ...defaultStats(), lastActiveDate: yesterdayKey, streak: 5 }, todayKey)).toBe(5);
  });

  it("returns 0 when lastActiveDate is older than yesterday", () => {
    expect(activeStreak({ ...defaultStats(), lastActiveDate: "2027-04-05", streak: 5 }, todayKey)).toBe(0);
  });

  it("returns 0 when streak is 0 even if active today", () => {
    expect(activeStreak({ ...defaultStats(), lastActiveDate: todayKey, streak: 0 }, todayKey)).toBe(0);
  });

  it("returns 0 when lastActiveDate is undefined", () => {
    const stats: TimerStats = {
      ...defaultStats(),
      lastActiveDate: undefined as unknown as string,
    };
    expect(activeStreak(stats, todayKey)).toBe(0);
  });

  it("returns streak value when stats.streak is undefined but active", () => {
    const stats: TimerStats = {
      ...defaultStats(),
      lastActiveDate: todayKey,
      streak: undefined as unknown as number,
    };
    expect(activeStreak(stats, todayKey)).toBe(0);
  });

  it("returns 0 when todayKey is an empty string", () => {
    expect(activeStreak(defaultStats(), "")).toBe(0);
  });
});

function defaultStats(): TimerStats {
  return {
    dailyMinutes: {},
    dailySessions: {},
    lastSubtes: undefined,
    streak: 0,
    lastActiveDate: null,
  };
}
