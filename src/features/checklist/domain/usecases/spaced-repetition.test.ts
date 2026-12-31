import {
  describe,
  expect,
  it,
} from "vitest";
import {
  calculateReviewStatus,
  getChecklistItemStatus,
  getMasteryLabel,
} from "@/features/checklist/domain/usecases/spaced-repetition";
import type { ChecklistProgress } from "@/core/types";

describe("getMasteryLabel", () => {
  it("returns 'Belum Dipelajari' for 0 reviews", () => {
    expect(getMasteryLabel(0)).toBe("Belum Dipelajari");
    expect(getMasteryLabel(-1)).toBe("Belum Dipelajari");
  });

  it("returns 'Review 1/3' for 1 review", () => {
    expect(getMasteryLabel(1)).toBe("Review 1/3");
  });

  it("returns 'Review 2/3' for 2 reviews", () => {
    expect(getMasteryLabel(2)).toBe("Review 2/3");
  });

  it("returns 'Paham (3/3)' for 3 or more reviews", () => {
    expect(getMasteryLabel(3)).toBe("Paham (3/3)");
    expect(getMasteryLabel(10)).toBe("Paham (3/3)");
  });
});

describe("calculateReviewStatus", () => {
  const baseDrillDate = "2027-04-01";

  it("returns paham when reviewCount >= MAX_REVIEW_COUNT", () => {
    const result = calculateReviewStatus(baseDrillDate, 3);
    expect(result.currentStage).toBe("paham");
    expect(result.isDue).toBe(false);
    expect(result.isOverdue).toBe(false);
  });

  it("returns review-1 stage with targetDays 2 when no drillDate", () => {
    const result = calculateReviewStatus(null, 0);
    expect(result.currentStage).toBe("review-1");
    expect(result.stageLabel).toBe("Review 1 (H+2)");
    expect(result.targetDays).toBe(2);
    expect(result.isDue).toBe(false);
    expect(result.isOverdue).toBe(false);
  });

  it("returns review-2 stage when reviewCount is 1", () => {
    const result = calculateReviewStatus(baseDrillDate, 1);
    expect(result.currentStage).toBe("review-2");
    expect(result.stageLabel).toBe("Review 2 (H+4)");
    expect(result.targetDays).toBe(4);
  });

  it("returns review-3 stage when reviewCount is 2", () => {
    const result = calculateReviewStatus(baseDrillDate, 2);
    expect(result.currentStage).toBe("review-3");
    expect(result.stageLabel).toBe("Review 3 (H+6)");
    expect(result.targetDays).toBe(6);
  });

  it("keeps all review dates anchored to the initial study date", () => {
    const firstReview = calculateReviewStatus(
      baseDrillDate,
      0,
      new Date("2027-04-03")
    );
    const secondReview = calculateReviewStatus(
      baseDrillDate,
      1,
      new Date("2027-04-05")
    );
    const thirdReview = calculateReviewStatus(
      baseDrillDate,
      2,
      new Date("2027-04-07")
    );

    expect(firstReview.isDue).toBe(true);
    expect(secondReview.isDue).toBe(true);
    expect(thirdReview.isDue).toBe(true);
  });

  it("is not due when drill date is in the future", () => {
    const futureDate = "2027-04-10";
    const result = calculateReviewStatus(futureDate, 0, new Date("2027-04-05"));
    expect(result.isDue).toBe(false);
    expect(result.isOverdue).toBe(false);
  });

  it("is due when drill date has passed", () => {
    const pastDate = "2027-03-20";
    const result = calculateReviewStatus(pastDate, 0, new Date("2027-04-05"));
    expect(result.isDue).toBe(true);
    expect(result.lateDays).toBeGreaterThan(0);
  });

  it("returns paham for any reviewCount >= MAX_REVIEW_COUNT", () => {
    const result = calculateReviewStatus(baseDrillDate, 99 as unknown as number);
    expect(result.currentStage).toBe("paham");
  });

  it("returns review-1 for reviewCount of 0", () => {
    const result = calculateReviewStatus(baseDrillDate, 0);
    expect(result.currentStage).toBe("review-1");
    expect(result.stageLabel).toBe("Review 1 (H+2)");
  });

  it("handles invalid reference date gracefully", () => {
    const result = calculateReviewStatus(baseDrillDate, 0, new Date("invalid") as unknown as Date);
    expect(result.currentStage).toBe("review-1");
    expect(result.isDue).toBe(false);
    expect(result.isOverdue).toBe(false);
  });

  it("handles invalid drill date gracefully", () => {
    const result = calculateReviewStatus("not-a-date", 0);
    expect(result.currentStage).toBe("review-1");
    expect(result.isDue).toBe(false);
  });
});

describe("getChecklistItemStatus", () => {
  const makeItem = (overrides: Partial<ChecklistProgress> = {}): ChecklistProgress => ({
    status: "belum",
    tanggalMulai: null,
    lastReviewDate: null,
    reviewCount: 0,
    ...overrides,
  });

  it("returns 'belum' for undefined or null item", () => {
    expect(getChecklistItemStatus(undefined)).toBe("belum");
    expect(getChecklistItemStatus(null)).toBe("belum");
  });

  it("returns 'belum' for an item with reviewCount 0 and status belum", () => {
    expect(getChecklistItemStatus(makeItem({ status: "belum", reviewCount: 0 }))).toBe("belum");
  });

  it("returns 'dipelajari' for an item with status dipelajari", () => {
    expect(getChecklistItemStatus(makeItem({ status: "dipelajari", reviewCount: 0, tanggalMulai: null, lastReviewDate: null }))).toBe("dipelajari");
  });

  it("returns 'dipelajari' when reviewCount > 0 even if status is belum", () => {
    expect(getChecklistItemStatus(makeItem({ status: "belum", reviewCount: 1 }))).toBe("dipelajari");
  });

  it("returns 'paham' when reviewCount >= MAX_REVIEW_COUNT", () => {
    expect(getChecklistItemStatus(makeItem({ status: "belum", reviewCount: 3 }))).toBe("paham");
    expect(getChecklistItemStatus(makeItem({ status: "paham", reviewCount: 3 }))).toBe("paham");
  });
});
