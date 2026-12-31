import { isValid, parseISO } from "date-fns"
import {
  ALASAN_OPTIONS,
  SUBTES,
  TRYOUT_OVERALL_TAG,
  type Alasan,
  type Status,
} from "@/core/config/constants"
import {
  DEFAULT_TARGET_DATE,
  MAX_REVIEW_COUNT,
  type ChecklistProgress,
  type ChecklistState,
  type ErrorEntry,
  type ErrorState,
  type StudyMaterialSelection,
  type TargetState,
  type TimerSettings,
  type TimerStats,
  type TryoutEntry,
  type TryoutSession,
  type TryoutState,
} from "@/core/types"

type UnknownRecord = Record<string, unknown>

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

export function createDefaultChecklistItem(): ChecklistProgress {
  return {
    status: "belum",
    tanggalMulai: null,
    lastReviewDate: null,
    reviewCount: 0,
  }
}

function clampReviewCount(value: unknown): number {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN
  if (!Number.isFinite(parsed)) return 0
  return Math.min(MAX_REVIEW_COUNT, Math.max(0, Math.floor(parsed)))
}

function toChecklistDateKey(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return isValid(parseISO(trimmed)) ? trimmed : null
}

function isMeaningfulChecklistItem(item: ChecklistProgress): boolean {
  return (
    item.status === "dipelajari" ||
    item.status === "paham" ||
    item.reviewCount > 0 ||
    item.tanggalMulai !== null ||
    item.lastReviewDate !== null
  )
}

export function migrateChecklistItem(value: unknown): ChecklistProgress {
  try {
    if (value === 0 || value === "0" || value === "belum") {
      return createDefaultChecklistItem()
    }
    if (
      value === 1 ||
      value === "1" ||
      value === "sedang" ||
      value === "dipelajari"
    ) {
      return {
        status: "dipelajari",
        tanggalMulai: null,
        lastReviewDate: null,
        reviewCount: 0,
      }
    }
    if (value === 2 || value === "2" || value === "paham") {
      return {
        status: "paham",
        tanggalMulai: null,
        lastReviewDate: null,
        reviewCount: MAX_REVIEW_COUNT,
      }
    }

    if (isRecord(value)) {
      const reviewCount = clampReviewCount(value.reviewCount)
      const statusFromValue =
        typeof value.status === "string" ? (value.status as Status) : undefined

      let status: Status
      if (
        statusFromValue === "belum" ||
        statusFromValue === "dipelajari" ||
        statusFromValue === "paham"
      ) {
        status = statusFromValue
      } else if (reviewCount >= MAX_REVIEW_COUNT) {
        status = "paham"
      } else if (
        (typeof value.baca === "boolean" && value.baca) ||
        (typeof value.drill === "boolean" && value.drill) ||
        toChecklistDateKey(value.drillDate) !== null ||
        reviewCount > 0
      ) {
        status = "dipelajari"
      } else {
        status = "belum"
      }

      return {
        status,
        tanggalMulai: toChecklistDateKey(value.tanggalMulai) ?? null,
        lastReviewDate: toChecklistDateKey(value.lastReviewDate) ?? null,
        reviewCount,
      }
    }
  } catch (err) {
    console.warn("Gagal memigrasi item checklist:", err)
  }

  return createDefaultChecklistItem()
}

export function normalizeChecklistProgress(value: unknown): ChecklistState {
  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value
    const raw = isRecord(parsed) ? parsed : {}
    const result: ChecklistState = {}

    SUBTES.forEach((subtes) => {
      const statuses = raw[subtes.id]
      if (!isRecord(statuses)) return

      const clean: Record<number, ChecklistProgress> = {}
      subtes.items.forEach((_, index) => {
        const rawItem = statuses[String(index)]
        if (rawItem === undefined || rawItem === null) return

        const migrated = migrateChecklistItem(rawItem)
        if (isMeaningfulChecklistItem(migrated)) {
          clean[index] = migrated
        }
      })

      if (Object.keys(clean).length > 0) result[subtes.id] = clean
    })

    return result
  } catch (err) {
    console.warn(
      "Data checklist korup atau tidak valid, fallback ke state awal:",
      err
    )
    return {}
  }
}

export const migrateChecklistProgress = normalizeChecklistProgress

export function normalizeStudyMaterialSelection(
  value: unknown
): StudyMaterialSelection | null {
  if (!isRecord(value)) return null
  const subtes = SUBTES.find((item) => item.id === value.subtesId)
  const itemIndex = Number(value.itemIndex)
  if (
    !subtes ||
    !Number.isInteger(itemIndex) ||
    itemIndex < 0 ||
    itemIndex >= subtes.items.length
  ) {
    return null
  }
  return { subtesId: subtes.id, itemIndex }
}

export function normalizeTryoutState(value: unknown): TryoutState {
  const raw = isRecord(value) ? value : {}
  const rawEntries = Array.isArray(raw.entries) ? raw.entries : []
  const rawSessions = Array.isArray(raw.sessions) ? raw.sessions : []
  const sessions: TryoutSession[] = []
  const sessionIds = new Set<string>()

  const addSession = (session: TryoutSession) => {
    let id = session.id
    while (sessionIds.has(id)) id = `${id}-x`
    sessionIds.add(id)
    sessions.push({ ...session, id })
  }

  const sessionKey = (date: string, platform: string) =>
    `${date}__${platform.trim().toLowerCase()}`

  // Sesi eksplisit (format baru).
  rawSessions.forEach((item, index) => {
    if (!isRecord(item)) return

    const platform = typeof item.platform === "string" ? item.platform.trim() : ""
    const date = isDateKey(item.date) ? item.date : ""
    if (!platform || !date) return

    const overallRaw = item.overallScore
    const overall =
      overallRaw === null || overallRaw === undefined ? null : Number(overallRaw)
    if (
      overall !== null &&
      (!Number.isFinite(overall) || overall < 0 || overall > 1000)
    ) {
      return
    }

    addSession({
      id:
        typeof item.id === "string" && item.id.trim()
          ? item.id.trim()
          : `session-${index}`,
      label:
        typeof item.label === "string" ? item.label.trim().slice(0, 40) : "",
      platform,
      date,
      overallScore: overall,
    })
  })

  // Entri skor keseluruhan dari versi lama → dijadikan sesi agar tidak hilang.
  rawEntries.forEach((item, index) => {
    if (!isRecord(item) || item.subtes !== TRYOUT_OVERALL_TAG) return

    const platform = typeof item.platform === "string" ? item.platform.trim() : ""
    const date = isDateKey(item.date) ? item.date : ""
    const score = Number(item.score)
    if (
      !platform ||
      !date ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1000
    ) {
      return
    }

    const match = sessions.find(
      (session) =>
        session.overallScore === null &&
        sessionKey(session.date, session.platform) === sessionKey(date, platform)
    )

    if (match) {
      match.overallScore = score
      if (!match.label && typeof item.sessionLabel === "string") {
        match.label = item.sessionLabel.trim().slice(0, 40)
      }
      return
    }

    addSession({
      id:
        typeof item.id === "string" && item.id.trim()
          ? `session-${item.id.trim()}`
          : `session-${index}`,
      label:
        typeof item.sessionLabel === "string"
          ? item.sessionLabel.trim().slice(0, 40)
          : "",
      platform,
      date,
      overallScore: score,
    })
  })

  const entries: TryoutEntry[] = []
  const entryIds = new Set<string>()
  const legacyGroups = new Map<
    string,
    { platform: string; date: string; entries: TryoutEntry[] }
  >()

  // Entri skor subtes (format lama tanpa sessionId & format baru).
  rawEntries.forEach((item, index) => {
    if (!isRecord(item)) return

    const subtes = item.subtes
    if (typeof subtes !== "string" || !VALID_SUBTES_NAMES.has(subtes)) return

    const platform = typeof item.platform === "string" ? item.platform.trim() : ""
    const date = isDateKey(item.date) ? item.date : ""
    const score = Number(item.score)
    if (
      !platform ||
      !date ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1000
    ) {
      return
    }

    let id =
      typeof item.id === "string" && item.id.trim()
        ? item.id.trim()
        : `tryout-${index}`
    while (entryIds.has(id)) id = `${id}-${index}`
    entryIds.add(id)

    const rawSessionId =
      typeof item.sessionId === "string" && item.sessionId.trim()
        ? item.sessionId.trim()
        : null

    if (rawSessionId && sessionIds.has(rawSessionId)) {
      entries.push({
        id,
        platform,
        subtes,
        score,
        date,
        sessionId: rawSessionId,
      })
      return
    }

    const key = sessionKey(date, platform)
    const group = legacyGroups.get(key) ?? { platform, date, entries: [] }
    group.entries.push({ id, platform, subtes, score, date })
    legacyGroups.set(key, group)
  })

  // Entri lama tanpa sesi: tempelkan ke sesi yang cocok, atau buat sesi baru.
  const groups = [...legacyGroups.entries()].sort((a, b) =>
    a[1].date.localeCompare(b[1].date)
  )

  groups.forEach(([key, group]) => {
    const candidates = sessions.filter(
      (session) => sessionKey(session.date, session.platform) === key
    )
    let session =
      candidates.find((candidate) => candidate.overallScore !== null) ??
      candidates[0]

    if (!session) {
      const slug =
        group.platform
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "to"
      addSession({
        id: `legacy-${group.date}-${slug}`,
        label: "",
        platform: group.platform,
        date: group.date,
        overallScore: null,
      })
      session = sessions[sessions.length - 1]
    }

    group.entries.forEach((entry) => {
      entries.push({ ...entry, sessionId: session.id })
    })
  })

  // Label otomatis yang stabil dan unik, urut kronologis.
  sessions.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.platform.localeCompare(b.platform)
  )
  const usedLabels = new Set(
    sessions.map((session) => session.label).filter((label) => label !== "")
  )
  let nextLabel = 1
  sessions.forEach((session) => {
    if (session.label) return
    while (usedLabels.has(`TO ${nextLabel}`)) nextLabel += 1
    session.label = `TO ${nextLabel}`
    usedLabels.add(session.label)
    nextLabel += 1
  })

  entries.sort((a, b) => a.date.localeCompare(b.date))

  return { entries, sessions }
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

function normalizeLastQuestionLog(value: unknown): TimerStats["lastQuestionLog"] {
  if (!isRecord(value)) return undefined
  if (!isDateKey(value.date)) return undefined
  if (typeof value.subtesId !== "string" || !VALID_SUBTES_IDS.has(value.subtesId)) {
    return undefined
  }
  const count = finiteNumber(value.count)
  const timestamp = finiteNumber(value.timestamp)
  if (count === null || count <= 0 || timestamp === null || timestamp <= 0) {
    return undefined
  }
  return {
    date: value.date,
    subtesId: value.subtesId,
    count: Math.round(count),
    timestamp: Math.round(timestamp),
  }
}

export function normalizeTimerStats(value: unknown): TimerStats {
  const raw = isRecord(value) ? value : {}
  const streak = finiteNumber(raw.streak)
  const lastSubtes =
    typeof raw.lastSubtes === "string" && VALID_SUBTES_IDS.has(raw.lastSubtes)
      ? raw.lastSubtes
      : undefined
  const celebratedQuestionMilestones = normalizeStringList(
    raw.celebratedQuestionMilestones
  )

  return {
    dailyMinutes: normalizeDateCounts(raw.dailyMinutes),
    dailySessions: normalizeDateCounts(raw.dailySessions),
    dailySubtesMinutes: normalizeSubtesMinutes(raw.dailySubtesMinutes),
    dailySubtesQuestions: normalizeSubtesMinutes(raw.dailySubtesQuestions),
    ...(celebratedQuestionMilestones.length > 0
      ? { celebratedQuestionMilestones }
      : {}),
    ...(normalizeLastQuestionLog(raw.lastQuestionLog)
      ? { lastQuestionLog: normalizeLastQuestionLog(raw.lastQuestionLog) }
      : {}),
    lastSubtes,
    streak: streak !== null && streak > 0 ? Math.round(streak) : 0,
    lastActiveDate: isDateKey(raw.lastActiveDate)
      ? raw.lastActiveDate
      : isDateKey(raw.lastStudyDate)
        ? raw.lastStudyDate
        : null,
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
    targetDate: isDateKey(raw.targetDate) ? raw.targetDate : DEFAULT_TARGET_DATE,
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

export const normalizeStringList = normalizePinnedIds

export function normalizePinnedIds(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const result: string[] = []
  value.forEach((item) => {
    if (typeof item !== "string") return
    const trimmed = item.trim()
    if (!trimmed || seen.has(trimmed)) return
    seen.add(trimmed)
    result.push(trimmed)
  })
  return result
}
