import type { LucideIcon } from "lucide-react"
import type { SubtestCode } from "./constants"

export const MAX_BADGE_PINS = 3

export type BadgeFilter = "all" | "unlocked" | "nearest"

export type SubtestBadge = {
  code: SubtestCode
  subtestName: string
  badgeTitle: string
  description: string
  sessionsCompleted: number
  targetSessions: number
  focusMinutes: number
  unlocked: boolean
  icon: LucideIcon
}

export function badgeFilterLabel(filter: BadgeFilter, count: number): string {
  switch (filter) {
    case "unlocked":
      return `Terbuka (${count})`
    case "nearest":
      return "Terdekat"
    default:
      return `Semua (${count})`
  }
}

export function filterSubtestBadges<
  T extends Pick<SubtestBadge, "unlocked" | "sessionsCompleted" | "targetSessions">
>(badges: T[], filter: BadgeFilter): T[] {
  if (filter === "unlocked") {
    return badges.filter((badge) => badge.unlocked)
  }
  if (filter === "nearest") {
    return badges
      .filter((badge) => !badge.unlocked)
      .sort((a, b) => {
        const aRemaining = Math.max(0, a.targetSessions - a.sessionsCompleted)
        const bRemaining = Math.max(0, b.targetSessions - b.sessionsCompleted)
        if (aRemaining !== bRemaining) return aRemaining - bRemaining
        return b.sessionsCompleted - a.sessionsCompleted
      })
  }
  return badges
}
