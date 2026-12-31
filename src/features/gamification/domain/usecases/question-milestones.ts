import { DATA_EVENT, STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import { normalizeTimerStats } from "@/core/usecases/normalize"
import { DEFAULT_TIMER, type QuestionLogEntry, type TimerStats } from "@/core/types"
import { loadFromStorage, localDateKey, saveToStorage } from "@/core/usecases/utils"

export const QUESTION_LOG_MIN = 1
export const QUESTION_LOG_MAX = 200
export const QUESTION_QUICK_ADD = [5, 10, 15, 20] as const

export const STAGE_1_NODES = [10, 25, 50, 75, 100] as const
export const STAGE_2_NODES = [100, 200, 300, 400, 500] as const

export const QUESTION_MILESTONE_XP: Record<number, number> = {
  10: 15,
  25: 30,
  50: 50,
  75: 75,
  100: 150,
  200: 150,
  300: 200,
  400: 250,
  500: 400,
}

export const ALL_QUESTION_MILESTONES = [
  10, 25, 50, 75, 100, 200, 300, 400, 500,
] as const

export type QuestionMilestoneNode = {
  id: string
  value: number
  xp: number
  reached: boolean
}

export type SubtestQuestionProgress = {
  subtesId: string
  code: string
  name: string
  totalQuestions: number
  totalMinutes: number
  stage: 1 | 2
  stageMin: number
  stageMax: number
  nodes: QuestionMilestoneNode[]
  unlocked100: boolean
  unlocked500: boolean
  unlocked100At?: string
  unlocked500At?: string
  bonusXp: number
  nextTarget: number | null
  remaining: number
}

export function questionMilestoneId(subtesId: string, threshold: number): string {
  return `q-${subtesId}-${threshold}`
}

export function validateQuestionCount(raw: number | string): number | null {
  const num = typeof raw === "string" ? Number(raw.trim()) : raw
  if (!Number.isFinite(num)) return null
  const rounded = Math.floor(num)
  if (rounded < QUESTION_LOG_MIN || rounded > QUESTION_LOG_MAX) return null
  return rounded
}

export function getQuestionMilestoneBonusXp(totalQuestions: number): number {
  let xp = 0
  for (const threshold of ALL_QUESTION_MILESTONES) {
    if (totalQuestions >= threshold) {
      xp += QUESTION_MILESTONE_XP[threshold] ?? 0
    }
  }
  return xp
}

function findUnlockDate(
  dailySubtesQuestions: Record<string, Record<string, number>>,
  subtesId: string,
  threshold: number
): string | undefined {
  const dates = Object.keys(dailySubtesQuestions).sort()
  let running = 0
  for (const date of dates) {
    running += dailySubtesQuestions[date]?.[subtesId] ?? 0
    if (running >= threshold) return date
  }
  return undefined
}

export function computeSubtestQuestionProgress(
  subtesId: string,
  code: string,
  name: string,
  dailySubtesQuestions: Record<string, Record<string, number>> = {},
  dailySubtesMinutes: Record<string, Record<string, number>> = {}
): SubtestQuestionProgress {
  const totalQuestions = Object.values(dailySubtesQuestions).reduce(
    (sum, bySubtes) => sum + (bySubtes?.[subtesId] ?? 0),
    0
  )
  const totalMinutes = Object.values(dailySubtesMinutes).reduce(
    (sum, bySubtes) => sum + (bySubtes?.[subtesId] ?? 0),
    0
  )

  const unlocked100 = totalQuestions >= 100
  const unlocked500 = totalQuestions >= 500
  const stage: 1 | 2 = unlocked100 ? 2 : 1
  const stageMin = stage === 1 ? 0 : 100
  const stageMax = stage === 1 ? 100 : 500
  const thresholds = stage === 1 ? STAGE_1_NODES : STAGE_2_NODES

  const nodes: QuestionMilestoneNode[] = thresholds.map((value) => ({
    id: questionMilestoneId(subtesId, value),
    value,
    xp: QUESTION_MILESTONE_XP[value] ?? 0,
    reached: totalQuestions >= value,
  }))

  const nextTarget =
    ALL_QUESTION_MILESTONES.find((t) => totalQuestions < t) ?? null
  const remaining = nextTarget !== null ? nextTarget - totalQuestions : 0

  return {
    subtesId,
    code,
    name,
    totalQuestions,
    totalMinutes,
    stage,
    stageMin,
    stageMax,
    nodes,
    unlocked100,
    unlocked500,
    unlocked100At: unlocked100
      ? findUnlockDate(dailySubtesQuestions, subtesId, 100)
      : undefined,
    unlocked500At: unlocked500
      ? findUnlockDate(dailySubtesQuestions, subtesId, 500)
      : undefined,
    bonusXp: getQuestionMilestoneBonusXp(totalQuestions),
    nextTarget,
    remaining,
  }
}

export function getNewlyReachedMilestones(
  subtesId: string,
  prevTotal: number,
  nextTotal: number
): Array<{ id: string; threshold: number; xp: number }> {
  const crossed: Array<{ id: string; threshold: number; xp: number }> = []
  for (const threshold of ALL_QUESTION_MILESTONES) {
    if (prevTotal < threshold && nextTotal >= threshold) {
      crossed.push({
        id: questionMilestoneId(subtesId, threshold),
        threshold,
        xp: QUESTION_MILESTONE_XP[threshold] ?? 0,
      })
    }
  }
  return crossed
}

function readNormalizedTimer(): TimerStats {
  const raw = loadFromStorage<unknown>(STORAGE_KEYS.timer, DEFAULT_TIMER)
  return normalizeTimerStats(raw)
}

function writeAndNotifyTimer(next: TimerStats): void {
  saveToStorage(STORAGE_KEYS.timer, next)
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(DATA_EVENT, { detail: { key: STORAGE_KEYS.timer } })
    )
  }
}

export type LogQuestionResult = {
  ok: boolean
  error?: string
  entry?: QuestionLogEntry
  prevTotal?: number
  nextTotal?: number
  crossedMilestones: Array<{ id: string; threshold: number; xp: number }>
  celebratedIds: string[]
}

export function logQuestionCount(
  subtesId: string,
  rawCount: number | string
): LogQuestionResult {
  const validSubtes = SUBTES.find((s) => s.id === subtesId)
  if (!validSubtes) {
    return { ok: false, error: "Subtes tidak valid.", crossedMilestones: [], celebratedIds: [] }
  }
  const count = validateQuestionCount(rawCount)
  if (count === null) {
    return {
      ok: false,
      error: `Masukkan angka ${QUESTION_LOG_MIN}–${QUESTION_LOG_MAX} soal.`,
      crossedMilestones: [],
      celebratedIds: [],
    }
  }

  const todayKey = localDateKey()
  const current = readNormalizedTimer()
  const dailyQuestions = current.dailySubtesQuestions ?? {}
  const prevTotal = Object.values(dailyQuestions).reduce(
    (sum, bySubtes) => sum + (bySubtes?.[subtesId] ?? 0),
    0
  )
  const todaySubtes = dailyQuestions[todayKey] ?? {}
  const nextTodayCount = (todaySubtes[subtesId] ?? 0) + count
  const nextTotal = prevTotal + count

  const entry: QuestionLogEntry = {
    date: todayKey,
    subtesId,
    count,
    timestamp: Date.now(),
  }

  const next: TimerStats = {
    ...current,
    dailySubtesQuestions: {
      ...dailyQuestions,
      [todayKey]: {
        ...todaySubtes,
        [subtesId]: nextTodayCount,
      },
    },
    lastQuestionLog: entry,
  }

  writeAndNotifyTimer(next)

  return {
    ok: true,
    entry,
    prevTotal,
    nextTotal,
    crossedMilestones: getNewlyReachedMilestones(subtesId, prevTotal, nextTotal),
    celebratedIds: current.celebratedQuestionMilestones ?? [],
  }
}

export function undoLastQuestionLog(): { ok: boolean; undone?: QuestionLogEntry } {
  const current = readNormalizedTimer()
  const last = current.lastQuestionLog
  if (!last) return { ok: false }

  const dailyQuestions = { ...(current.dailySubtesQuestions ?? {}) }
  const dayBucket = { ...(dailyQuestions[last.date] ?? {}) }
  const currentVal = dayBucket[last.subtesId] ?? 0
  const nextVal = Math.max(0, currentVal - last.count)

  if (nextVal === 0) {
    delete dayBucket[last.subtesId]
  } else {
    dayBucket[last.subtesId] = nextVal
  }

  if (Object.keys(dayBucket).length === 0) {
    delete dailyQuestions[last.date]
  } else {
    dailyQuestions[last.date] = dayBucket
  }

  const next: TimerStats = {
    ...current,
    dailySubtesQuestions: dailyQuestions,
    lastQuestionLog: null,
  }

  writeAndNotifyTimer(next)
  return { ok: true, undone: last }
}

export function markQuestionMilestoneCelebrated(milestoneId: string): void {
  const current = readNormalizedTimer()
  const existing = current.celebratedQuestionMilestones ?? []
  if (existing.includes(milestoneId)) return
  writeAndNotifyTimer({
    ...current,
    celebratedQuestionMilestones: [...existing, milestoneId],
  })
}

export function formatShortDateId(dateKey?: string): string {
  if (!dateKey) return "Hari ini"
  const d = new Date(`${dateKey}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateKey
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d)
}
