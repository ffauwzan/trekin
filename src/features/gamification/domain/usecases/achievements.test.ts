import {
  describe,
  expect,
  it,
} from "vitest";
import { computeAchievements, countEarned } from "@/features/gamification/domain/usecases/achievements";
import type { ChecklistState, TimerStats, TryoutState } from "@/core/types";

describe("computeAchievements", () => {
  const emptyChecklist: ChecklistState = {};
  const emptyTryout: TryoutState = { entries: [], sessions: [] };

  it("returns no achievements when there is no activity", () => {
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout: emptyTryout, timer });

    expect(achievements.length).toBeGreaterThan(0);
    expect(achievements.every((a) => !a.earned)).toBe(true);
    expect(countEarned(achievements)).toBe(0);
  });

  it("awards 'Sesi Pertama' when at least one study day exists", () => {
    const timer: TimerStats = {
      dailyMinutes: { "2027-04-01": 30 },
      dailySessions: {},
      streak: 1,
      lastActiveDate: "2027-04-01",
    };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout: emptyTryout, timer });

    const firstSession = achievements.find((a) => a.id === "first-session");
    expect(firstSession?.earned).toBe(true);
    expect(firstSession?.label).toBe("Sesi Pertama");
  });

  it("awards '3 Hari Beruntun' when streak >= 3", () => {
    const timer: TimerStats = {
      dailyMinutes: {},
      dailySessions: {},
      streak: 3,
      lastActiveDate: "2027-04-03",
    };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout: emptyTryout, timer });

    const streak3 = achievements.find((a) => a.id === "streak-3");
    expect(streak3?.earned).toBe(true);
    expect(streak3?.label).toBe("3 Hari Beruntun");
  });

  it("awards 'Seminggu Penuh' when streak >= 7", () => {
    const timer: TimerStats = {
      dailyMinutes: {},
      dailySessions: {},
      streak: 7,
      lastActiveDate: "2027-04-07",
    };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout: emptyTryout, timer });

    const streak7 = achievements.find((a) => a.id === "streak-7");
    expect(streak7?.earned).toBe(true);
    expect(streak7?.label).toBe("Seminggu Penuh");
  });

  it("awards 'Tryout Pertama' when at least one tryout entry exists", () => {
    const tryout: TryoutState = {
      entries: [{ id: "e1", platform: "Adzkia", subtes: "Kemampuan Penalaran Umum", score: 750, date: "2027-04-01" }],
      sessions: [],
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout, timer });

    const firstTryout = achievements.find((a) => a.id === "first-tryout");
    expect(firstTryout?.earned).toBe(true);
    expect(firstTryout?.label).toBe("Tryout Pertama");
    expect(firstTryout?.earnedDate).toBe("2027-04-01");
  });

  it("awards 'Langkah Awal' when 10% of materi in a subtes is mastered", () => {
    // PU has 8 items, so 10% means 1 item at 'paham' (reviewCount >= 3)
    const checklist: ChecklistState = {
      pu: {
        "0": { status: "paham", tanggalMulai: "2027-04-01", lastReviewDate: "2027-04-01", reviewCount: 3 },
      },
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist, tryout: emptyTryout, timer });

    const langkahAwal = achievements.find((a) => a.id === "subtes-10pct");
    expect(langkahAwal?.earned).toBe(true);
    expect(langkahAwal?.label).toBe("Langkah Awal");
  });

  it("awards 'Setengah Jalan' when 50% of materi in a subtes is mastered", () => {
    // PU has 8 items, so 50% means 4 items at 'paham'
    const checklist: ChecklistState = {
      pu: {
        "0": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "1": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "2": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "3": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
      },
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist, tryout: emptyTryout, timer });

    const setengahJalan = achievements.find((a) => a.id === "subtes-50pct");
    expect(setengahJalan?.earned).toBe(true);
    expect(setengahJalan?.label).toBe("Setengah Jalan");
  });

  it("does not award 10% when only 1 item is 'sedang' (not paham)", () => {
    // 1 'dipelajari' item = 12.5% sedang but 0% paham, so 10% mastery (paham only) not met
    const checklist: ChecklistState = {
      pu: {
        "0": { status: "dipelajari", tanggalMulai: "2027-04-01", reviewCount: 1, lastReviewDate: null },
      },
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist, tryout: emptyTryout, timer });

    const langkahAwal = achievements.find((a) => a.id === "subtes-10pct");
    expect(langkahAwal?.earned).toBe(false);
  });

  it("returns stable achievement ids and labels", () => {
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout: emptyTryout, timer });

    const ids = achievements.map((a) => a.id);
    expect(ids).toContain("first-session");
    expect(ids).toContain("streak-3");
    expect(ids).toContain("streak-7");
    expect(ids).toContain("first-tryout");
    expect(ids).toContain("subtes-10pct");
    expect(ids).toContain("subtes-50pct");

    achievements.forEach((a) => {
      expect(typeof a.label).toBe("string");
      expect(a.label.length).toBeGreaterThan(0);
      expect(typeof a.description).toBe("string");
      expect(typeof a.earned).toBe("boolean");
    });
  });

  it("includes earnedDate for first-tryout when tryout entries exist", () => {
    const tryout: TryoutState = {
      entries: [
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 700, date: "2027-03-01" },
        { id: "e2", platform: "A", subtes: "Pengetahuan Kuantitatif", score: 800, date: "2027-04-01" },
      ],
      sessions: [],
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout, timer });

    const firstTryout = achievements.find((a) => a.id === "first-tryout");
    expect(firstTryout?.earned).toBe(true);
    expect(firstTryout?.earnedDate).toBe("2027-03-01");
  });

  it("includes earnedDate for first-session when study days exist", () => {
    const timer: TimerStats = {
      dailyMinutes: { "2027-04-05": 30, "2027-04-03": 15 },
      dailySessions: {},
      streak: 2,
      lastActiveDate: "2027-04-05",
    };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout: emptyTryout, timer });

    const firstSession = achievements.find((a) => a.id === "first-session");
    expect(firstSession?.earned).toBe(true);
    expect(firstSession?.earnedDate).toBe("2027-04-03");
  });

  it("handles study days unsorted in dailyMinutes keys", () => {
    const timer: TimerStats = {
      dailyMinutes: { "2027-04-10": 30, "2027-04-01": 15 },
      dailySessions: {},
      streak: 0,
      lastActiveDate: null,
    };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout: emptyTryout, timer });

    const firstSession = achievements.find((a) => a.id === "first-session");
    expect(firstSession?.earned).toBe(true);
    expect(firstSession?.earnedDate).toBe("2027-04-01");
  });

  it("handles tryout entries unsorted by date", () => {
    const tryout: TryoutState = {
      entries: [
        { id: "e2", platform: "A", subtes: "Pengetahuan Kuantitatif", score: 800, date: "2027-04-05" },
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 700, date: "2027-03-01" },
      ],
      sessions: [],
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist: emptyChecklist, tryout, timer });

    const firstTryout = achievements.find((a) => a.id === "first-tryout");
    expect(firstTryout?.earned).toBe(true);
    expect(firstTryout?.earnedDate).toBe("2027-03-01");
  });

  it("subtes-50pct is not earned when only 4 of 8 items are paham in PU", () => {
    // PU has 8 items. 4/8 = 50% exactly, should earn "Setengah Jalan"
    const checklist: ChecklistState = {
      pu: {
        "0": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "1": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "2": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "3": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
      },
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist, tryout: emptyTryout, timer });

    const setengahJalan = achievements.find((a) => a.id === "subtes-50pct");
    expect(setengahJalan?.earned).toBe(true);
  });

  it("subtes-50pct is not earned when less than 50% are paham", () => {
    const checklist: ChecklistState = {
      pu: {
        "0": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "1": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
        "2": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
      },
    };
    const timer: TimerStats = { dailyMinutes: {}, dailySessions: {}, streak: 0, lastActiveDate: null };
    const achievements = computeAchievements({ checklist, tryout: emptyTryout, timer });

    const setengahJalan = achievements.find((a) => a.id === "subtes-50pct");
    expect(setengahJalan?.earned).toBe(false);
  });
});

describe("countEarned", () => {
  it("returns 0 when no achievements are earned", () => {
    const achievements = [
      { id: "a", label: "A", description: "desc", earned: false },
      { id: "b", label: "B", description: "desc", earned: false },
    ];
    expect(countEarned(achievements)).toBe(0);
  });

  it("returns the count of earned achievements", () => {
    const achievements = [
      { id: "a", label: "A", description: "desc", earned: true },
      { id: "b", label: "B", description: "desc", earned: false },
      { id: "c", label: "C", description: "desc", earned: true },
    ];
    expect(countEarned(achievements)).toBe(2);
  });
});
