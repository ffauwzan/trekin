import type { TimerStats } from "@/core/types"
import { localDateKey, parseDateKey } from "@/core/usecases/utils"

export function activeStreak(
  stats: TimerStats,
  todayKey: string | null
): number {
  if (!stats.lastActiveDate || !todayKey) return 0
  const today = parseDateKey(todayKey)
  if (!today) return 0

  const yesterday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1
  )

  if (
    stats.lastActiveDate === todayKey ||
    stats.lastActiveDate === localDateKey(yesterday)
  ) {
    return stats.streak ?? 0
  }
  return 0
}
