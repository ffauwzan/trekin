import {
  describe,
  expect,
  it,
} from "vitest";
import { evaluateSubtesStatus } from "@/features/tryout/domain/usecases/tryout-evaluation";

describe("evaluateSubtesStatus", () => {
  const baseline = 700;

  it("returns 'Butuh data' when there are no scores", () => {
    const result = evaluateSubtesStatus({
      count: 0,
      avg: null,
      baseline,
      scores: [],
    });
    expect(result.status).toBe("Butuh data");
    expect(result.note).toBe("Belum ada skor untuk subtes ini.");
  });

  it("returns 'Butuh data' when avg is null even with count > 0", () => {
    const result = evaluateSubtesStatus({
      count: 1,
      avg: null,
      baseline,
      scores: [],
    });
    expect(result.status).toBe("Butuh data");
  });

  it("returns 'Perlu peningkatan' when avg is well below baseline", () => {
    const result = evaluateSubtesStatus({
      count: 3,
      avg: 500,
      baseline,
      scores: [500, 500, 500],
    });
    expect(result.status).toBe("Perlu peningkatan");
  });

  it("returns 'Perlu peningkatan' when avg is below 550", () => {
    const result = evaluateSubtesStatus({
      count: 3,
      avg: 540,
      baseline: 600,
      scores: [540, 540, 540],
    });
    expect(result.status).toBe("Perlu peningkatan");
  });

  it("returns 'Sudah aman' when avg is above baseline + 15 with low spread", () => {
    const result = evaluateSubtesStatus({
      count: 3,
      avg: 750,
      baseline: 700,
      scores: [740, 750, 760],
    });
    expect(result.status).toBe("Sudah aman");
  });

  it("returns 'Cukup stabil' when avg is near baseline", () => {
    const result = evaluateSubtesStatus({
      count: 3,
      avg: 705,
      baseline: 700,
      scores: [700, 705, 710],
    });
    expect(result.status).toBe("Cukup stabil");
  });

  it("returns 'Cukup stabil' when avg is below baseline but not enough for 'Perlu peningkatan'", () => {
    const result = evaluateSubtesStatus({
      count: 3,
      avg: 690,
      baseline: 700,
      scores: [680, 690, 700],
    });
    expect(result.status).toBe("Cukup stabil");
  });

  it("handles single score entry (spread = 0, last = prev = avg)", () => {
    const result = evaluateSubtesStatus({
      count: 1,
      avg: 700,
      baseline: 600,
      scores: [700],
    });
    expect(result.status).toBe("Sudah aman");
    expect(result.note).toContain("Baru 1 TO");
  });

  it("includes trend information in note when there is a significant increase", () => {
    const result = evaluateSubtesStatus({
      count: 5,
      avg: 720,
      baseline: 700,
      scores: [700, 705, 710, 720, 750],
    });
    expect(result.note).toContain("Tren naik");
  });

  it("includes trend information in note when there is a significant decrease", () => {
    const result = evaluateSubtesStatus({
      count: 5,
      avg: 690,
      baseline: 700,
      scores: [700, 700, 700, 700, 650],
    });
    expect(result.note).toContain("turun");
  });

  it("includes fluctuation note when spread is large", () => {
    const result = evaluateSubtesStatus({
      count: 3,
      avg: 650,
      baseline: 700,
      scores: [600, 650, 700],
    });
    expect(result.note).toContain("Fluktuatif");
  });

  it("returns consistent note for low count", () => {
    const result = evaluateSubtesStatus({
      count: 2,
      avg: 700,
      baseline: 700,
      scores: [700, 700],
    });
    expect(result.note).toContain("Baru");
  });
});
