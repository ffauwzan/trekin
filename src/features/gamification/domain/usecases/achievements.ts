/**
 * achievements.ts
 *
 * Pure function that computes which achievement badges a user has earned,
 * based solely on existing state already stored in localStorage.
 *
 * No side effects. No React. No imports from components.
 * Safe to call in useMemo.
 */

import { SUBTES } from "@/core/config/constants"
import { getChecklistItemStatus } from "@/features/checklist/domain/usecases/spaced-repetition"
import type { ChecklistState, TimerStats, TryoutState } from "@/core/types"

export type Achievement = {
  id: string
  /** Short label shown on the badge chip */
  label: string
  /** Tooltip description: what this badge means */
  description: string
  earned: boolean
  /** ISO date key (YYYY-MM-DD) of when it was earned, if determinable */
  earnedDate?: string
}

type AchievementInput = {
  checklist: ChecklistState
  tryout: TryoutState
  timer: TimerStats
}

export function computeAchievements({
  checklist,
  tryout,
  timer,
}: AchievementInput): Achievement[] {
  const streak = timer.streak ?? 0
  const studiedDays = Object.keys(timer.dailyMinutes ?? {}).filter(
    (k) => (timer.dailyMinutes[k] ?? 0) > 0
  )
  const tryoutEntries = tryout.entries ?? []

  // Compute per-subtes mastery ratios once
  const subtesRatios = SUBTES.map((s) => {
    const progress = checklist[s.id] ?? {}
    const paham = s.items.filter(
      (_, i) => getChecklistItemStatus(progress[i]) === "paham"
    ).length
    return { id: s.id, ratio: s.items.length > 0 ? paham / s.items.length : 0 }
  })

  const hasAnySubtes10pct = subtesRatios.some((s) => s.ratio >= 0.1)
  const hasAnySubtes50pct = subtesRatios.some((s) => s.ratio >= 0.5)

  // Determine earliest tryout date for earnedDate
  const sortedTryoutDates = [...tryoutEntries]
    .map((e) => e.date)
    .sort((a, b) => a.localeCompare(b))
  const firstTryoutDate = sortedTryoutDates[0]

  // Determine earliest session date for earnedDate
  const firstSessionDate =
    studiedDays.length > 0
      ? [...studiedDays].sort((a, b) => a.localeCompare(b))[0]
      : undefined

  const achievements: Achievement[] = [
    {
      id: "first-session",
      label: "Sesi Pertama",
      description: "Selesaikan satu sesi fokus pertamamu.",
      earned: studiedDays.length >= 1,
      earnedDate: firstSessionDate,
    },
    {
      id: "streak-3",
      label: "3 Hari Beruntun",
      description: "Belajar 3 hari berturut-turut tanpa jeda.",
      earned: streak >= 3,
    },
    {
      id: "streak-7",
      label: "Seminggu Penuh",
      description: "Pertahankan streak belajar selama 7 hari.",
      earned: streak >= 7,
    },
    {
      id: "first-tryout",
      label: "Tryout Pertama",
      description: "Catat hasil tryout pertamamu.",
      earned: tryoutEntries.length >= 1,
      earnedDate: firstTryoutDate,
    },
    {
      id: "subtes-10pct",
      label: "Langkah Awal",
      description: "Kuasai setidaknya 10% materi di salah satu subtes.",
      earned: hasAnySubtes10pct,
    },
    {
      id: "subtes-50pct",
      label: "Setengah Jalan",
      description: "Kuasai setidaknya 50% materi di salah satu subtes.",
      earned: hasAnySubtes50pct,
    },
  ]

  return achievements
}

/** How many badges have been earned */
export function countEarned(achievements: Achievement[]): number {
  return achievements.filter((a) => a.earned).length
}
