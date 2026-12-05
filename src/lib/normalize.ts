import {
  ALASAN_OPTIONS,
  STATUS_ORDER,
  SUBTES,
  type Alasan,
  type Status,
} from "@/lib/constants"
import type {
  ChecklistProgress,
  ErrorEntry,
  ErrorState,
  TargetState,
  TimerSettings,
  TimerStats,
  TryoutEntry,
  TryoutState,
} from "@/lib/types"

type UnknownRecord = Record<string, unknown>

const VALID_STATUSES = new Set<string>(STATUS_ORDER)
const VALID_SUBTES_NAMES = new Set<string>(SUBTES.map((subtes) => subtes.nama))
const VALID_SUBTES_IDS = new Set<string>(SUBTES.map((subtes) => subtes.id))
const VALID_ALASAN = new Set<string>(ALASAN_OPTIONS)
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const LEGACY_STORAGE_KEYS = ["trekin-checklist", "trekin-tryout"]

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function clearLegacyStorage(): void {
  if (typeof window === "undefined") return

  try {
    LEGACY_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key))
  } catch (err) {
    console.warn("Gagal membersihkan data lama:", err)
  }
}

export function normalizeChecklistProgress(value: unknown): ChecklistProgress {
  const raw = isRecord(value) ? value : {}
  const result: ChecklistProgress = {}

  SUBTES.forEach((subtes) => {
    const statuses = raw[subtes.id]
    if (!isRecord(statuses)) return

    const clean: Record<number, Status> = {}
    subtes.items.forEach((_, index) => {
      const status = statuses[String(index)]
      if (typeof status === "string" && VALID_STATUSES.has(status)) {
        clean[index] = status as Status
      }
    })

    if (Object.keys(clean).length > 0) result[subtes.id] = clean
  })

  return result
}

export function normalizeTryoutState(value: unknown): TryoutState {
  const raw = isRecord(value) ? value : {}
  const source = Array.isArray(raw.entries) ? raw.entries : []
  const usedIds = new Set<string>()
  const entries: TryoutEntry[] = []

  source.forEach((item, index) => {
    if (!isRecord(item)) return

    const subtes = item.subtes
    const platform = item.platform
    const date = item.date
    const score = Number(item.score)

    if (
      typeof subtes !== "string" ||
      !VALID_SUBTES_NAMES.has(subtes) ||
      typeof platform !== "string" ||
      platform.trim() === "" ||
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1000
    ) {
      return
    }

    let id = typeof item.id === "string" && item.id.trim() ? item.id : `tryout-${index}`
    while (usedIds.has(id)) id = `${id}-${index}`
    usedIds.add(id)

    entries.push({ id, platform: platform.trim(), subtes, score, date })
  })

  return { entries }
}

function isDateKey(value: unknown): value is string {
  return typeof value === "string" && DATE_KEY_PATTERN.test(value)
}

function finiteNumber(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function normalizeDateCounts(value: unknown): Record<string, number> {
  const raw = isRecord(value) ? value : {}
  const result: Record<string, number> = {}

  Object.entries(raw).forEach(([date, item]) => {
    if (!isDateKey(date)) return
    const parsed = finiteNumber(item)
    if (parsed === null || parsed < 0) return
    result[date] = Math.round(parsed)
  })

  return result
}

function normalizeSubtesMinutes(
  value: unknown
): Record<string, Record<string, number>> {
  const raw = isRecord(value) ? value : {}
  const result: Record<string, Record<string, number>> = {}

  Object.entries(raw).forEach(([date, perSubtes]) => {
    if (!isDateKey(date) || !isRecord(perSubtes)) return

    const clean: Record<string, number> = {}
    Object.entries(perSubtes).forEach(([subtesId, minutes]) => {
      if (!VALID_SUBTES_IDS.has(subtesId)) return
      const parsed = finiteNumber(minutes)
      if (parsed === null || parsed < 0) return
      clean[subtesId] = Math.round(parsed)
    })

    if (Object.keys(clean).length > 0) result[date] = clean
  })

  return result
}

export function normalizeTimerStats(value: unknown): TimerStats {
  const raw = isRecord(value) ? value : {}
  const streak = finiteNumber(raw.streak)
  const lastSubtes =
    typeof raw.lastSubtes === "string" && VALID_SUBTES_IDS.has(raw.lastSubtes)
      ? raw.lastSubtes
      : undefined

  return {
    dailyMinutes: normalizeDateCounts(raw.dailyMinutes),
    dailySessions: normalizeDateCounts(raw.dailySessions),
    dailySubtesMinutes: normalizeSubtesMinutes(raw.dailySubtesMinutes),
    lastSubtes,
    streak: streak !== null && streak > 0 ? Math.round(streak) : 0,
    lastStudyDate: isDateKey(raw.lastStudyDate) ? raw.lastStudyDate : null,
  }
}

export function normalizeTimerSettings(value: unknown): TimerSettings {
  const raw = isRecord(value) ? value : {}

  const clamp = (input: unknown, fallback: number): number => {
    const parsed = finiteNumber(input)
    if (parsed === null) return fallback
    return Math.min(120, Math.max(1, Math.round(parsed)))
  }

  return {
    workMin: clamp(raw.workMin, 25),
    breakMin: clamp(raw.breakMin, 5),
  }
}

export function normalizeTargetState(value: unknown): TargetState {
  const raw = isRecord(value) ? value : {}
  const skorAman =
    typeof raw.skorAman === "string"
      ? raw.skorAman
      : finiteNumber(raw.skorAman) !== null
        ? String(raw.skorAman)
        : ""

  return {
    targetDate: isDateKey(raw.targetDate) ? raw.targetDate : "",
    jurusan: typeof raw.jurusan === "string" ? raw.jurusan : "",
    kampus: typeof raw.kampus === "string" ? raw.kampus : "",
    skorAman,
  }
}

export function normalizeErrorState(value: unknown): ErrorState {
  const raw = isRecord(value) ? value : {}
  const source = Array.isArray(raw.entries) ? raw.entries : []
  const usedIds = new Set<string>()
  const entries: ErrorEntry[] = []

  source.forEach((item, index) => {
    if (!isRecord(item)) return

    const soal = typeof item.soal === "string" ? item.soal.trim() : ""
    const topik = typeof item.topik === "string" ? item.topik.trim() : ""
    if (!soal || !topik) return

    const alasan: Alasan =
      typeof item.alasan === "string" && VALID_ALASAN.has(item.alasan)
        ? (item.alasan as Alasan)
        : ALASAN_OPTIONS[0]

    let id =
      typeof item.id === "string" && item.id.trim()
        ? item.id.trim()
        : `error-${index}`
    while (usedIds.has(id)) id = `${id}-${index}`
    usedIds.add(id)

    entries.push({
      id,
      soal,
      topik,
      alasan,
      date: isDateKey(item.date) ? item.date : "",
    })
  })

  return { entries }
}
