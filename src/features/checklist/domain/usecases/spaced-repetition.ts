import {
  addDays,
  differenceInCalendarDays,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns"
import type { Status } from "@/core/config/constants"
import { MAX_REVIEW_COUNT, type ChecklistProgress } from "@/core/types"

export type ReviewStage = "review-1" | "review-2" | "review-3" | "paham"

export type ReviewStatus = {
  isDue: boolean
  isOverdue: boolean
  currentStage: ReviewStage
  stageLabel: string
  targetDays: number
  lateDays: number
}

const STAGE_CONFIG: Record<
  number,
  { stage: Exclude<ReviewStage, "paham">; label: string; offsetDays: number }
> = {
  0: { stage: "review-1", label: "Review 1 (H+2)", offsetDays: 2 },
  1: { stage: "review-2", label: "Review 2 (H+4)", offsetDays: 4 },
  2: { stage: "review-3", label: "Review 3 (H+6)", offsetDays: 6 },
}

export function getMasteryLabel(reviewCount: number): string {
  const count = Number.isFinite(reviewCount)
    ? Math.min(MAX_REVIEW_COUNT, Math.max(0, Math.floor(reviewCount)))
    : 0
  if (count <= 0) return "Belum Dipelajari"
  if (count === 1) return "Review 1/3"
  if (count === 2) return "Review 2/3"
  return "Paham (3/3)"
}

export function calculateReviewStatus(
  drillDate: string | null,
  reviewCount: number,
  referenceDate?: Date
): ReviewStatus {
  const safeCount = Number.isFinite(reviewCount)
    ? Math.max(0, Math.floor(reviewCount))
    : 0

  if (safeCount >= MAX_REVIEW_COUNT) {
    return {
      isDue: false,
      isOverdue: false,
      currentStage: "paham",
      stageLabel: "Paham",
      targetDays: 0,
      lateDays: 0,
    }
  }

  const config = STAGE_CONFIG[safeCount] ?? STAGE_CONFIG[0]

  if (!drillDate) {
    return {
      isDue: false,
      isOverdue: false,
      currentStage: config.stage,
      stageLabel: config.label,
      targetDays: config.offsetDays,
      lateDays: 0,
    }
  }

  const parsedDrillDate = parseISO(drillDate)
  if (!isValid(parsedDrillDate)) {
    return {
      isDue: false,
      isOverdue: false,
      currentStage: config.stage,
      stageLabel: config.label,
      targetDays: config.offsetDays,
      lateDays: 0,
    }
  }

  const ref = referenceDate ?? new Date()
  if (!isValid(ref)) {
    return {
      isDue: false,
      isOverdue: false,
      currentStage: config.stage,
      stageLabel: config.label,
      targetDays: config.offsetDays,
      lateDays: 0,
    }
  }

  const targetDate = startOfDay(addDays(startOfDay(parsedDrillDate), config.offsetDays))
  const currentDay = startOfDay(ref)
  const diffDays = differenceInCalendarDays(currentDay, targetDate)

  const isDue = diffDays >= 0
  const lateDays = Math.max(0, diffDays)
  const isOverdue = lateDays > 0

  return {
    isDue,
    isOverdue,
    currentStage: config.stage,
    stageLabel: config.label,
    targetDays: config.offsetDays,
    lateDays,
  }
}

export function getChecklistItemStatus(
  item?: ChecklistProgress | null
): Status {
  if (!item) return "belum"
  if (item.reviewCount >= MAX_REVIEW_COUNT) return "paham"
  if (item.status === "dipelajari" || item.reviewCount > 0) return "dipelajari"
  return "belum"
}
