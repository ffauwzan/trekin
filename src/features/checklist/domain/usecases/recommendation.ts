import { SUBTES } from "@/core/config/constants"
import type {
  ChecklistState,
  ErrorState,
  TargetState,
  TimerStats,
  TryoutState,
} from "@/core/types"
import {
  getChecklistItemStatus,
  localDateKey,
  parseDateKey,
  parseTargetScore,
} from "@/core/usecases/utils"
import {
  evaluateSubtesStatus,
  round1,
  type EvaluationStatus,
} from "@/features/tryout/domain/usecases/tryout-evaluation"

export type RecommendationPriority = "tinggi" | "sedang" | "rendah"

export type SubtesRecommendation = {
  id: string
  nama: string
  singkat: string
  grup: string
  priorityScore: number
  priority: RecommendationPriority
  status: EvaluationStatus
  reasons: string[]
  suggestedMaterials: string[]
  averageScore: number | null
  scoreGap: number | null
  trend: number | null
  spread: number | null
  masteryPct: number
  lastStudiedDays: number | null
  errorCount: number
}

type RecommendationParams = {
  checklist: ChecklistState
  tryout: TryoutState
  timer: TimerStats
  target: TargetState
  errors: ErrorState
  todayKey?: string | null
}

const DAY_MS = 1000 * 60 * 60 * 24

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function dayDistance(fromKey: string, toKey: string): number | null {
  const from = parseDateKey(fromKey)
  const to = parseDateKey(toKey)
  if (!from || !to) return null
  return Math.max(
    0,
    Math.round((to.getTime() - from.getTime()) / DAY_MS)
  )
}

function matchesSubtes(
  text: string,
  subtes: (typeof SUBTES)[number]
): boolean {
  const haystack = text.toLowerCase()
  if (haystack.includes(subtes.nama.toLowerCase())) return true
  const token = new RegExp(`(^|[^a-z0-9])${subtes.singkat.toLowerCase()}($|[^a-z0-9])`)
  return token.test(haystack)
}

export function buildRecommendations({
  checklist,
  tryout,
  timer,
  target,
  errors,
  todayKey,
}: RecommendationParams): SubtesRecommendation[] {
  const today = todayKey ?? localDateKey()
  const entries = tryout.entries ?? []

  const validScores = entries
    .map((entry) => entry.score)
    .filter((score) => Number.isFinite(score) && score >= 0 && score <= 1000)
  const overallAverage =
    validScores.length > 0
      ? round1(
          validScores.reduce((sum, score) => sum + score, 0) /
            validScores.length
        )
      : null
  const targetScore = parseTargetScore(target.skorAman)
  const baseline = targetScore ?? overallAverage ?? 600
  const baselineLabel =
    targetScore !== null
      ? "target skor"
      : overallAverage !== null
        ? "rata-rata TO"
        : "acuan awal"

  return SUBTES.map((subtes) => {
    const subtesEntries = entries
      .filter((entry) => entry.subtes === subtes.nama)
      .sort((a, b) => a.date.localeCompare(b.date))
    const scores = subtesEntries.map((entry) => entry.score)
    const count = scores.length
    const averageScore =
      count > 0
        ? round1(scores.reduce((sum, score) => sum + score, 0) / count)
        : null
    const latest = scores.at(-1) ?? null
    const previous = count > 1 ? (scores.at(-2) ?? null) : null
    const trend =
      latest !== null && previous !== null
        ? round1(latest - previous)
        : null
    const spread = count > 1 ? Math.max(...scores) - Math.min(...scores) : null

    const statuses = checklist[subtes.id] ?? {}
    const hasChecklist = Object.keys(statuses).length > 0
    let paham = 0
    let sedang = 0
    subtes.items.forEach((_, index) => {
      const status = getChecklistItemStatus(statuses[index])
      if (status === "paham") paham += 1
      else if (status === "dipelajari") sedang += 1
    })
    const masteryPct = Math.round(
      ((paham + sedang * 0.5) / subtes.items.length) * 100
    )

    const suggestedMaterials = subtes.items
      .map((text, index) => ({ text, index }))
      .filter(({ index }) => getChecklistItemStatus(statuses[index]) !== "paham")
      .slice(0, 3)
      .map(({ text }) => text)

    const lastStudyKey = Object.entries(timer.dailySubtesMinutes ?? {})
      .filter(
        ([date, perSubtes]) =>
          date <= today && (perSubtes?.[subtes.id] ?? 0) > 0
      )
      .map(([date]) => date)
      .sort()
      .at(-1)
    const lastStudiedDays = lastStudyKey
      ? dayDistance(lastStudyKey, today)
      : null

    const errorCount = (errors.entries ?? []).filter((entry) =>
      matchesSubtes(`${entry.topik} ${entry.soal}`, subtes)
    ).length

    const hasTryout = averageScore !== null
    const gapScore = hasTryout
      ? clamp01((baseline - averageScore) / 200)
      : 0
    let trendScore = 0
    if (trend !== null) {
      if (trend <= -25) trendScore = clamp01(Math.abs(trend) / 100)
      else if ((spread ?? 0) >= 90) trendScore = 0.6
      else if (trend >= 25) trendScore = 0.1
    }
    const materialGap = hasChecklist ? 1 - masteryPct / 100 : 0.5
    const recencyScore =
      lastStudiedDays === null ? 1 : clamp01(lastStudiedDays / 14)
    const errorScore = clamp01(errorCount / 3)

    const priorityScore = Math.round(
      (hasTryout
        ? gapScore * 0.4 +
          trendScore * 0.25 +
          materialGap * 0.2 +
          recencyScore * 0.1 +
          errorScore * 0.05
        : materialGap * 0.65 + recencyScore * 0.3 + errorScore * 0.05) * 100
    )
    const priority: RecommendationPriority =
      priorityScore >= 60
        ? "tinggi"
        : priorityScore >= 35
          ? "sedang"
          : "rendah"

    const evaluation = evaluateSubtesStatus({
      count,
      avg: averageScore,
      baseline,
      scores,
    })

    const reasons: string[] = []
    if (hasTryout && averageScore < baseline) {
      reasons.push(
        `Rata-rata ${averageScore}, ${round1(baseline - averageScore)} poin di bawah ${baselineLabel}.`
      )
    }
    if (trend !== null && trend <= -25) {
      reasons.push(
        `Turun ${Math.abs(trend)} poin dari TO sebelumnya.`
      )
    } else if ((spread ?? 0) >= 90) {
      reasons.push(`Nilainya fluktuatif, rentang ${spread} poin.`)
    }
    if (hasChecklist && masteryPct < 60) {
      reasons.push(`Baru ${masteryPct}% materi yang kamu kuasai.`)
    }
    if (lastStudiedDays === null) {
      reasons.push("Belum pernah masuk sesi timer.")
    } else if (lastStudiedDays >= 7) {
      reasons.push(`Terakhir dilatih ${lastStudiedDays} hari lalu.`)
    }
    if (errorCount > 0) {
      reasons.push(
        `${errorCount} catatan soal salah menyebut subtes ini.`
      )
    }
    if (reasons.length === 0) {
      reasons.push(evaluation.note)
    }

    return {
      id: subtes.id,
      nama: subtes.nama,
      singkat: subtes.singkat,
      grup: subtes.grup,
      priorityScore,
      priority,
      status: evaluation.status,
      reasons: reasons.slice(0, 3),
      suggestedMaterials,
      averageScore,
      scoreGap:
        averageScore !== null ? round1(averageScore - baseline) : null,
      trend,
      spread,
      masteryPct,
      lastStudiedDays,
      errorCount,
    }
  }).sort(
    (a, b) =>
      b.priorityScore - a.priorityScore || a.nama.localeCompare(b.nama)
  )
}
