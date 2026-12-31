import {
  describe,
  expect,
  it,
} from "vitest";
import {
  normalizeChecklistProgress,
  normalizeErrorState,
  normalizePinnedIds,
  normalizeTargetState,
  normalizeTimerSettings,
  normalizeTimerStats,
  normalizeTryoutState,
} from "@/core/usecases/normalize";
import type { ErrorState, TargetState, TimerStats, TryoutState } from "@/core/types";
import type { Alasan } from "@/core/config/constants";

describe("normalizeChecklistProgress", () => {
  it("returns empty state for null or undefined input", () => {
    expect(normalizeChecklistProgress(null as unknown as string)).toEqual({});
    expect(normalizeChecklistProgress(undefined as unknown as string)).toEqual({});
  });

  it("returns empty state for invalid JSON string", () => {
    expect(normalizeChecklistProgress("not json")).toEqual({});
  });

  it("returns empty state for non-record object", () => {
    expect(normalizeChecklistProgress([1, 2, 3])).toEqual({});
    expect(normalizeChecklistProgress("string")).toEqual({});
  });

  it("normalizes a valid checklist state", () => {
    const input = {
      pu: {
        "0": { status: "paham", reviewCount: 3, tanggalMulai: "2027-04-01", lastReviewDate: "2027-04-01" },
        "1": { status: "dipelajari", reviewCount: 1, tanggalMulai: null, lastReviewDate: null },
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu).toBeDefined();
    expect(result.pu?.["0"].status).toBe("paham");
    expect(result.pu?.["0"].reviewCount).toBe(3);
    expect(result.pu?.["1"].status).toBe("dipelajari");
  });

  it("clamps reviewCount to MAX_REVIEW_COUNT (3)", () => {
    const input = {
      pu: {
        "0": { status: "paham", reviewCount: 10 },
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu?.["0"].reviewCount).toBe(3);
  });

  it("filters out meaningless items", () => {
    const input = {
      pu: {
        "0": { status: "belum", reviewCount: 0 },
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu).toBeUndefined();
  });

  it("migrates legacy numeric values", () => {
    const input = {
      pu: {
        "0": 2, // legacy: 2 = paham
        "1": 1, // legacy: 1 = dipelajari
        "2": 0, // legacy: 0 = belum
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu?.["0"].status).toBe("paham");
    expect(result.pu?.["1"].status).toBe("dipelajari");
    expect(result.pu?.["2"]).toBeUndefined(); // belum is not meaningful
  });

  it("migrates legacy string values '0', '1', '2'", () => {
    const input = {
      pu: {
        "0": "2", // paham
        "1": "1", // dipelajari
        "2": "0", // belum
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu?.["0"].status).toBe("paham");
    expect(result.pu?.["1"].status).toBe("dipelajari");
    expect(result.pu?.["2"]).toBeUndefined();
  });

  it("migrates legacy boolean drill/baca fields", () => {
    const input = {
      pu: {
        "0": { baca: true, drill: false },
        "1": { baca: false, drill: true },
        "2": { baca: false, drill: false },
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu?.["0"].status).toBe("dipelajari");
    expect(result.pu?.["1"].status).toBe("dipelajari");
    expect(result.pu?.["2"]).toBeUndefined();
  });

  it("uses drillDate to determine dipelajari status", () => {
    const input = {
      pu: {
        "0": { drillDate: "2027-04-01" },
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu?.["0"].status).toBe("dipelajari");
    // tanggalMulai comes from value.tanggalMulai, not drillDate
    expect(result.pu?.["0"].tanggalMulai).toBeNull();
  });

  it("keeps existing status when reviewCount is 0 and no meaningful flags", () => {
    const input = {
      pu: {
        "0": { status: "belum", reviewCount: 0 },
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(result.pu).toBeUndefined();
  });

  it("handles empty object input", () => {
    expect(normalizeChecklistProgress({})).toEqual({});
  });

  it("handles array input (non-record)", () => {
    expect(normalizeChecklistProgress([1, 2, 3])).toEqual({});
  });

  it("ignores invalid subtes IDs", () => {
    const input = {
      "invalid-subtes": {
        "0": { status: "paham", reviewCount: 3 },
      },
    };
    const result = normalizeChecklistProgress(input);
    expect(Object.keys(result)).toHaveLength(0);
  });
});

describe("normalizeTryoutState", () => {
  it("returns empty state for invalid input", () => {
    expect(normalizeTryoutState(null as unknown as never)).toEqual({ entries: [], sessions: [] });
    expect(normalizeTryoutState("not an object")).toEqual({ entries: [], sessions: [] });
  });

  it("normalizes sessions with validation", () => {
    const input: TryoutState = {
      entries: [],
      sessions: [
        { id: "s1", label: "TO 1", platform: "Adzkia", date: "2027-04-01", overallScore: 750 },
        { id: "s2", label: "TO 2", platform: "Buka", date: "2027-04-05", overallScore: 800 },
        { id: "s3", label: "", platform: "", date: "", overallScore: null }, // invalid - should be dropped
      ],
    };
    const result = normalizeTryoutState(input);
    expect(result.sessions).toHaveLength(2);
    expect(result.sessions[0].label).toBe("TO 1");
    expect(result.sessions[1].label).toBe("TO 2");
  });

  it("normalizes subtes entries with validation", () => {
    const input: TryoutState = {
      entries: [
        { id: "e1", platform: "Adzkia", subtes: "Kemampuan Penalaran Umum", score: 750, date: "2027-04-01", sessionId: "s1" },
        { id: "e2", platform: "Buka", subtes: "Pengetahuan Kuantitatif", score: 9999, date: "2027-04-02" }, // invalid score
        { id: "e3", platform: "", subtes: "Literasi dalam Bahasa Indonesia", score: 600, date: "2027-04-03" }, // invalid platform
      ],
      sessions: [],
    };
    const result = normalizeTryoutState(input);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].score).toBe(750);
  });

  it("auto-labels sessions without labels", () => {
    const input: TryoutState = {
      entries: [],
      sessions: [
        { id: "s1", label: "", platform: "Adzkia", date: "2027-04-01", overallScore: 750 },
        { id: "s2", label: "", platform: "Buka", date: "2027-04-02", overallScore: 800 },
      ],
    };
    const result = normalizeTryoutState(input);
    expect(result.sessions[0].label).toBe("TO 1");
    expect(result.sessions[1].label).toBe("TO 2");
  });

  it("deduplicates session IDs", () => {
    const input: TryoutState = {
      entries: [],
      sessions: [
        { id: "s1", label: "TO 1", platform: "Adzkia", date: "2027-04-01", overallScore: 750 },
        { id: "s1", label: "TO 2", platform: "Buka", date: "2027-04-02", overallScore: 800 }, // duplicate id
      ],
    };
    const result = normalizeTryoutState(input);
    expect(result.sessions).toHaveLength(2);
    expect(result.sessions[0].id).toBe("s1");
    expect(result.sessions[1].id).toBe("s1-x");
  });

  it("clamps overallScore to 0-1000 range", () => {
    const input: TryoutState = {
      entries: [],
      sessions: [
        { id: "s1", label: "TO 1", platform: "Adzkia", date: "2027-04-01", overallScore: -10 },
        { id: "s2", label: "TO 2", platform: "Buka", date: "2027-04-02", overallScore: 2000 },
      ],
    };
    const result = normalizeTryoutState(input);
    expect(result.sessions).toHaveLength(0); // invalid scores are dropped
  });

  it("sorts entries chronologically", () => {
    const input: TryoutState = {
      entries: [
        { id: "e2", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 500, date: "2027-04-05" },
        { id: "e1", platform: "A", subtes: "Kemampuan Penalaran Umum", score: 600, date: "2027-04-01" },
      ],
      sessions: [],
    };
    const result = normalizeTryoutState(input);
    expect(result.entries[0].date).toBe("2027-04-01");
    expect(result.entries[1].date).toBe("2027-04-05");
  });

  it("merges legacy overall-score entries into sessions", () => {
    const input: TryoutState = {
      entries: [
        { id: "e1", platform: "Adzkia", subtes: "Keseluruhan", score: 750, date: "2027-04-01" },
      ],
      sessions: [],
    };
    const result = normalizeTryoutState(input);
    expect(result.sessions).toHaveLength(1);
    expect(result.sessions[0].overallScore).toBe(750);
    expect(result.sessions[0].platform).toBe("Adzkia");
    expect(result.sessions[0].date).toBe("2027-04-01");
  });
});

describe("normalizeTimerStats", () => {
  it("returns defaults for invalid input", () => {
    expect(normalizeTimerStats(null as unknown as never)).toEqual({
      dailyMinutes: {},
      dailySessions: {},
      dailySubtesMinutes: {},
      dailySubtesQuestions: {},
      lastActiveDate: null,
      lastSubtes: undefined,
      streak: 0,
    });
  });

  it("normalizes valid timer stats", () => {
    const input: TimerStats = {
      dailyMinutes: { "2027-04-01": 30, "2027-04-02": 45 },
      dailySessions: { "2027-04-01": 1 },
      lastSubtes: "pu",
      streak: 2,
      lastActiveDate: "2027-04-02",
    };
    const result = normalizeTimerStats(input);
    expect(result.dailyMinutes["2027-04-01"]).toBe(30);
    expect(result.streak).toBe(2);
    expect(result.lastActiveDate).toBe("2027-04-02");
  });

  it("clamps streak to non-negative", () => {
    const input: TimerStats = {
      dailyMinutes: {},
      dailySessions: {},
      streak: -5,
      lastActiveDate: null,
    };
    const result = normalizeTimerStats(input);
    expect(result.streak).toBe(0);
  });

  it("filters invalid date keys in dailyMinutes", () => {
    const input: TimerStats = {
      dailyMinutes: { "2027-04-01": 30, "not-a-date": 10, "": 5 },
      dailySessions: {},
      streak: 0,
      lastActiveDate: null,
    };
    const result = normalizeTimerStats(input);
    expect(result.dailyMinutes["2027-04-01"]).toBe(30);
    expect(result.dailyMinutes["not-a-date"]).toBeUndefined();
    expect(result.dailyMinutes[""]).toBeUndefined();
  });

  it("filters negative minutes", () => {
    const input: TimerStats = {
      dailyMinutes: { "2027-04-01": -10 },
      dailySessions: {},
      streak: 0,
      lastActiveDate: null,
    };
    const result = normalizeTimerStats(input);
    expect(result.dailyMinutes["2027-04-01"]).toBeUndefined();
  });
});

describe("normalizeTargetState", () => {
  it("returns defaults for invalid input", () => {
    expect(normalizeTargetState(null as unknown as never)).toEqual({
      targetDate: "2027-04-21",
      jurusan: "",
      kampus: "",
      skorAman: "",
    });
  });

  it("normalizes a valid target state", () => {
    const input: TargetState = {
      targetDate: "2027-05-01",
      jurusan: "Ilmu Komputer",
      kampus: "UI",
      skorAman: "800",
    };
    const result = normalizeTargetState(input);
    expect(result.targetDate).toBe("2027-05-01");
    expect(result.jurusan).toBe("Ilmu Komputer");
    expect(result.kampus).toBe("UI");
    expect(result.skorAman).toBe("800");
  });

  it("falls back to default date for invalid targetDate", () => {
    const input: TargetState = {
      targetDate: "not-a-date",
      jurusan: "",
      kampus: "",
      skorAman: "",
    };
    const result = normalizeTargetState(input);
    expect(result.targetDate).toBe("2027-04-21");
  });

  it("converts numeric skorAman to string", () => {
    const input: TargetState = {
      targetDate: "2027-04-21",
      jurusan: "",
      kampus: "",
      skorAman: 750 as unknown as string,
    };
    const result = normalizeTargetState(input);
    expect(result.skorAman).toBe("750");
  });
});

describe("normalizeErrorState", () => {
  it("returns empty state for invalid input", () => {
    expect(normalizeErrorState(null as unknown as never)).toEqual({ entries: [] });
  });

  it("filters entries with missing soal or topik", () => {
    const input: ErrorState = {
      entries: [
        { id: "e1", soal: "Soal 1", topik: "Matematika", alasan: "Kurang teliti", date: "2027-04-01" },
        { id: "e2", soal: "", topik: "Matematika", alasan: "Kurang teliti", date: "2027-04-01" },
        { id: "e3", soal: "Soal 3", topik: "", alasan: "Kurang teliti", date: "2027-04-01" },
      ],
    };
    const result = normalizeErrorState(input);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].id).toBe("e1");
  });

  it("defaults alasan to first option when invalid", () => {
    const input: ErrorState = {
      entries: [{ id: "e1", soal: "Soal 1", topik: "Matematika", alasan: "Invalid Reason" as Alasan, date: "2027-04-01" }],
    };
    const result = normalizeErrorState(input);
    expect(result.entries[0].alasan).toBe("Kurang teliti");
  });

  it("deduplicates entry IDs", () => {
    const input: ErrorState = {
      entries: [
        { id: "e1", soal: "Soal 1", topik: "Matematika", alasan: "Kurang teliti", date: "2027-04-01" },
        { id: "e1", soal: "Soal 2", topik: "Fisika", alasan: "Lupa rumus", date: "2027-04-02" },
      ],
    };
    const result = normalizeErrorState(input);
    expect(result.entries).toHaveLength(2);
    expect(result.entries[0].id).toBe("e1");
    expect(result.entries[1].id).toBe("e1-1");
  });
});

describe("normalizePinnedIds", () => {
  it("returns empty array for non-array input", () => {
    expect(normalizePinnedIds(null as unknown as never)).toEqual([]);
    expect(normalizePinnedIds("string")).toEqual([]);
  });

  it("filters out empty strings and duplicates", () => {
    const result = normalizePinnedIds(["pu", "", "pu", "ppu", "  ", "lbi"]);
    expect(result).toEqual(["pu", "ppu", "lbi"]);
  });

  it("trims whitespace from IDs", () => {
    const result = normalizePinnedIds([" pu ", "ppu"]);
    expect(result).toEqual(["pu", "ppu"]);
  });
});

describe("normalizeTimerSettings", () => {
  it("returns defaults for invalid input", () => {
    expect(normalizeTimerSettings(null as unknown as never)).toEqual({
      workMin: 25,
      breakMin: 5,
    });
  });

  it("clamps workMin to 1-120 range", () => {
    expect(normalizeTimerSettings({ workMin: 0 } as unknown).workMin).toBe(1);
    expect(normalizeTimerSettings({ workMin: 200 } as unknown).workMin).toBe(120);
    expect(normalizeTimerSettings({ workMin: 25 } as unknown).workMin).toBe(25);
  });

  it("clamps breakMin to 1-120 range", () => {
    expect(normalizeTimerSettings({ breakMin: 0 } as unknown).breakMin).toBe(1);
    expect(normalizeTimerSettings({ breakMin: 200 } as unknown).breakMin).toBe(120);
    expect(normalizeTimerSettings({ breakMin: 5 } as unknown).breakMin).toBe(5);
  });

  it("falls back to defaults when values are not numbers", () => {
    expect(normalizeTimerSettings({ workMin: "abc" } as unknown).workMin).toBe(25);
    expect(normalizeTimerSettings({ breakMin: null } as unknown).breakMin).toBe(5);
  });
});

describe("normalizeTargetState edge cases", () => {
  it("treats non-string skorAman as empty string", () => {
    const input: TargetState = {
      targetDate: "2027-04-21",
      jurusan: "",
      kampus: "",
      skorAman: null as unknown as string,
    };
    const result = normalizeTargetState(input);
    expect(result.skorAman).toBe("");
  });
});

describe("normalizeErrorState edge cases", () => {
  it("handles entries with missing date gracefully", () => {
    const input: ErrorState = {
      entries: [
        { id: "e1", soal: "Soal 1", topik: "Matematika", alasan: "Kurang teliti", date: "" },
      ],
    };
    const result = normalizeErrorState(input);
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].date).toBe("");
  });

  it("normalizes date to empty string when invalid", () => {
    const input: ErrorState = {
      entries: [
        { id: "e1", soal: "Soal 1", topik: "Matematika", alasan: "Kurang teliti", date: "not-a-date" },
      ],
    };
    const result = normalizeErrorState(input);
    expect(result.entries[0].date).toBe("");
  });
});

describe("normalizePinnedIds edge cases", () => {
  it("handles array with non-string items", () => {
    const result = normalizePinnedIds(["pu", 123, null, "ppu", undefined]);
    expect(result).toEqual(["pu", "ppu"]);
  });

  it("returns empty array for empty input", () => {
    expect(normalizePinnedIds([])).toEqual([]);
  });
});
