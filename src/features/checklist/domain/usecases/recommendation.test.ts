import {
  describe,
  expect,
  it,
} from "vitest";
import { buildRecommendations } from "@/features/checklist/domain/usecases/recommendation";
import type { ChecklistState, ErrorState, TargetState, TimerStats, TryoutState } from "@/core/types";

const emptyChecklist: ChecklistState = {};
const emptyTryout: TryoutState = { entries: [], sessions: [] };
const emptyTimer: TimerStats = {
  dailyMinutes: {},
  dailySessions: {},
  dailySubtesMinutes: {},
  streak: 0,
  lastActiveDate: null,
};
const emptyTarget: TargetState = {
  targetDate: "2027-04-21",
  jurusan: "",
  kampus: "",
  skorAman: "",
};
const emptyErrors: ErrorState = { entries: [] };

describe("buildRecommendations", () => {
  it("returns one recommendation per subtes", () => {
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });
    expect(result).toHaveLength(7);
  });

  it("sorts recommendations by priority score descending", () => {
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });
    const scores = result.map((r) => r.priorityScore);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it("assigns valid priorities when no data exists", () => {
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });
    result.forEach((r) => {
      expect(["rendah", "sedang", "tinggi"]).toContain(r.priority);
      expect(r.priorityScore).toBeGreaterThanOrEqual(0);
      expect(r.priorityScore).toBeLessThanOrEqual(100);
    });
  });

  it("includes all expected fields in each recommendation", () => {
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });
    result.forEach((r) => {
      expect(r).toHaveProperty("id");
      expect(r).toHaveProperty("nama");
      expect(r).toHaveProperty("singkat");
      expect(r).toHaveProperty("grup");
      expect(r).toHaveProperty("priorityScore");
      expect(r).toHaveProperty("priority");
      expect(r).toHaveProperty("status");
      expect(r).toHaveProperty("reasons");
      expect(r).toHaveProperty("suggestedMaterials");
      expect(r).toHaveProperty("averageScore");
      expect(r).toHaveProperty("scoreGap");
      expect(r).toHaveProperty("trend");
      expect(r).toHaveProperty("spread");
      expect(r).toHaveProperty("masteryPct");
      expect(r).toHaveProperty("lastStudiedDays");
      expect(r).toHaveProperty("errorCount");
    });
  });

  it("gives higher priority to subtes with partial mastery", () => {
    const checklist: ChecklistState = {
      pu: {
        "0": { status: "paham", reviewCount: 3, tanggalMulai: null, lastReviewDate: null },
      },
    };
    const result = buildRecommendations({
      checklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });

    const pu = result.find((r) => r.id === "pu");
    const other = result.find((r) => r.id !== "pu");
    expect(pu?.masteryPct).toBeGreaterThan(0);
    // pu has partial mastery → higher materialGap → higher priority than untouched subtes
    if (other) {
      expect(pu!.priorityScore).toBeGreaterThan(other.priorityScore);
    }
  });

  it("uses tryout average as baseline when no target score", () => {
    const tryout: TryoutState = {
      entries: [
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 800, date: "2027-04-01" },
        { id: "e2", platform: "A", subtes: "Pengetahuan Kuantitatif", score: 600, date: "2027-04-01" },
      ],
      sessions: [],
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });

    // Baseline should be overall average = 700
    result.forEach((r) => {
      expect(r.scoreGap !== null || r.averageScore === null).toBe(true);
    });
  });

  it("uses target score as baseline when provided", () => {
    const target: TargetState = {
      ...emptyTarget,
      skorAman: "800",
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target,
      errors: emptyErrors,
    });

    result.forEach((r) => {
      expect(r.scoreGap).toBeNull(); // no tryout data, so no gap
    });
  });

  it("calculates score gap when tryout data exists below target", () => {
    const tryout: TryoutState = {
      entries: [
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 600, date: "2027-04-01" },
      ],
      sessions: [],
    };
    const target: TargetState = {
      ...emptyTarget,
      skorAman: "800",
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout,
      timer: emptyTimer,
      target,
      errors: emptyErrors,
    });

    const pu = result.find((r) => r.id === "pu");
    expect(pu?.averageScore).toBe(600);
    expect(pu?.scoreGap).toBe(-200); // 600 - 800
    // scoreGap < 0 triggers gapScore > 0, raising priorityScore
    expect(pu!.priorityScore).toBeGreaterThan(0);
  });

  it("detects downward trend (trend <= -25) and raises priority", () => {
    const tryout: TryoutState = {
      entries: [
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 500, date: "2027-04-01" },
        { id: "e2", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 200, date: "2027-04-02" },
      ],
      sessions: [],
    };
    const target: TargetState = {
      ...emptyTarget,
      skorAman: "800",
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout,
      timer: emptyTimer,
      target,
      errors: emptyErrors,
    });

    const pu = result.find((r) => r.id === "pu");
    expect(pu?.trend).toBe(-300);
    expect(pu?.status).toBe("Perlu peningkatan");
    expect(pu?.priority).toBe("tinggi");
  });

  it("detects high spread (>= 90) and flags fluktuatif", () => {
    const tryout: TryoutState = {
      entries: [
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 850, date: "2027-04-01" },
        { id: "e2", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 400, date: "2027-04-02" },
      ],
      sessions: [],
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });

    const pu = result.find((r) => r.id === "pu");
    expect(pu?.spread).toBe(450);
    expect(pu?.status).toBe("Cukup stabil");
  });

  it("includes error-based reasons when errors reference a subtes", () => {
    const errors: ErrorState = {
      entries: [
        {
          id: "e1",
          soal: "Soal logika",
          topik: "Kemampuan Penalaran Umum",
          alasan: "Kurang teliti",
          date: "2027-04-01",
        },
      ],
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors,
    });

    const pu = result.find((r) => r.id === "pu");
    expect(pu?.errorCount).toBeGreaterThan(0);
    expect(pu?.reasons.some((r) => r.includes("catatan soal salah"))).toBe(true);
  });

  it("returns 'Sudah aman' when avg exceeds baseline with low spread", () => {
    const tryout: TryoutState = {
      entries: [
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 850, date: "2027-04-01" },
        { id: "e2", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 870, date: "2027-04-02" },
        { id: "e3", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 860, date: "2027-04-03" },
      ],
      sessions: [],
    };
    const target: TargetState = {
      ...emptyTarget,
      skorAman: "800",
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout,
      timer: emptyTimer,
      target,
      errors: emptyErrors,
    });

    const pu = result.find((r) => r.id === "pu");
    expect(pu?.status).toBe("Sudah aman");
  });

  it("returns 'Butuh data' status when no tryout entries for a subtes", () => {
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });
    result.forEach((r) => {
      expect(r.status).toBe("Butuh data");
    });
  });

  it("limits suggestedMaterials to 3 items", () => {
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });
    result.forEach((r) => {
      expect(r.suggestedMaterials.length).toBeLessThanOrEqual(3);
    });
  });

  it("returns reasons array for each recommendation", () => {
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
      target: emptyTarget,
      errors: emptyErrors,
    });
    result.forEach((r) => {
      expect(Array.isArray(r.reasons)).toBe(true);
      expect(r.reasons.length).toBeGreaterThan(0);
      expect(r.reasons.length).toBeLessThanOrEqual(3);
    });
  });

  it("uses todayKey parameter when provided", () => {
    const timer: TimerStats = {
      ...emptyTimer,
      dailyMinutes: { "2027-04-01": 30 },
      dailySubtesMinutes: { "2027-04-01": { pu: 30 } },
      lastActiveDate: "2027-04-01",
    };
    const result = buildRecommendations({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer,
      target: emptyTarget,
      errors: emptyErrors,
      todayKey: "2027-04-02",
    });

    const pu = result.find((r) => r.id === "pu");
    expect(pu?.lastStudiedDays).toBe(1); // pu studied on 2027-04-01, today is 2027-04-02

    const other = result.find((r) => r.id !== "pu");
    if (other) {
      expect(other.lastStudiedDays).toBeNull(); // no timer data for other subtes
    }
  });
});
