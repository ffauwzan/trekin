import type { LucideIcon } from "lucide-react"

export type BadgeFilter = "all" | "unlocked" | "nearest"

export const MAX_BADGE_PINS = 3

export type SubtestBadge = {
  code: string
  name: string
  badgeTitle: string
  sessionsCompleted: number
  targetSessions: number
  unlocked: boolean
  unlockedAt?: string
  icon: LucideIcon
}

export function badgeProgress(b: {
  sessionsCompleted: number
  targetSessions: number
}): number {
  return b.sessionsCompleted / Math.max(1, b.targetSessions)
}

export function filterSubtestBadges<T extends SubtestBadge>(
  badges: T[],
  filter: BadgeFilter
): T[] {
  const list = [...badges]

  if (filter === "unlocked") {
    return list.filter((b) => b.unlocked)
  }

  if (filter === "nearest") {
    return list
      .filter((b) => !b.unlocked)
      .sort(
        (a, b) =>
          badgeProgress(b) - badgeProgress(a) ||
          b.sessionsCompleted - a.sessionsCompleted
      )
  }

  return list
}

export function computeBonusXp(
  missions: { id: string; rewardXp: number }[],
  claimedIds: string[]
): number {
  return missions
    .filter((m) => claimedIds.includes(m.id))
    .reduce((acc, m) => acc + m.rewardXp, 0)
}

export function badgeFilterLabel(filter: BadgeFilter, unlockedCount: number): string {
  switch (filter) {
    case "unlocked":
      return `Terbuka (${unlockedCount})`
    case "nearest":
      return "Hampir Terbuka"
    default:
      return "Semua (7)"
  }
}
