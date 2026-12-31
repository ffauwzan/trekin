import { ALASAN_OPTIONS, DATA_EVENT, STORAGE_KEYS, SUBTES, TOTAL_MATERI, type Alasan } from "@/core/config/constants"
import {
  normalizeChecklistProgress,
  normalizeTimerStats,
  normalizeTryoutState,
} from "@/core/usecases/normalize"
import { getChecklistItemStatus } from "@/features/checklist/domain/usecases/spaced-repetition"
import {
  lastNDays,
  loadFromStorage,
  localDateKey,
  parseDateKey,
  saveToStorage,
} from "@/core/usecases/utils"
import {
  DEFAULT_ERRORS,
  DEFAULT_TARGET,
  DEFAULT_TIMER,
  DEFAULT_TRYOUT,
  type ChecklistState,
  type ErrorEntry,
  type ErrorState,
  type TargetState,
  type TimerStats,
  type TryoutEntry,
  type TryoutState,
} from "@/core/types"

export type SubtesProgress = {
  id: string
  nama: string
  singkat: string
  paham: number
  sedang: number
  total: number
  pct: number
}

export type SubtesScorePoint = {
  id: string
  singkat: string
  nama: string
  avgScore: number | null
  count: number
}

export type ErrorCategoryStat = {
  alasan: Alasan
  count: number
  pct: number
}

export type DailySubtesStudyPoint = {
  key: string
  label: string
  total: number
  pu: number
  ppu: number
  pbm: number
  pk: number
  lbi: number
  lbe: number
  pm: number
  umum: number
}

export type DashboardData = {
  checklist: ChecklistState
  tryout: TryoutEntry[]
  timer: TimerStats
  target: TargetState
  errors: ErrorEntry[]
  paham: number
  sedang: number
  checklistPct: number
  subtesProgress: SubtesProgress[]
  subtesScores: SubtesScorePoint[]
  errorBreakdown: ErrorCategoryStat[]
  study7Days: DailySubtesStudyPoint[]
  latestTryout: TryoutEntry | null
  latestTryoutDateAvg: number | null
  latestTryoutDateCount: number
  averageTryout: number | null
  targetScore: number | null
  targetScoreRaw: number | null
  todayMinutes: number
  activeStreak: number
  daysLeft: number | null
  errorCount: number
}

export function buildSubtesProgress(checklist: ChecklistState): SubtesProgress[] {
  return SUBTES.map((subtes) => {
    const statuses = checklist[subtes.id] ?? {}
    const paham = subtes.items.filter(
      (_, index) => getChecklistItemStatus(statuses[index]) === "paham"
    ).length
    const sedang = subtes.items.filter(
      (_, index) => getChecklistItemStatus(statuses[index]) === "dipelajari"
    ).length
    return {
      id: subtes.id,
      nama: subtes.nama,
      singkat: subtes.singkat,
      paham,
      sedang,
      total: subtes.items.length,
      pct: Math.round((paham / subtes.items.length) * 100),
    }
  })
}

export function buildSubtesScores(entries: TryoutEntry[]): SubtesScorePoint[] {
  return SUBTES.map((subtes) => {
    const matching = entries.filter((entry) => entry.subtes === subtes.nama)
    const avgScore =
      matching.length > 0
        ? Math.round(
            (matching.reduce((sum, entry) => sum + entry.score, 0) /
              matching.length) *
              10
          ) / 10
        : null
    return {
      id: subtes.id,
      singkat: subtes.singkat,
      nama: subtes.nama,
      avgScore,
      count: matching.length,
    }
  })
}

export function buildStudyDays(
  timer: TimerStats,
  days: { key: string; label: string }[]
): DailySubtesStudyPoint[] {
  return days.map((day) => {
    const total = timer.dailyMinutes?.[day.key] ?? 0
    const bySubtes = timer.dailySubtesMinutes?.[day.key] ?? {}
    const pu = bySubtes.pu ?? 0
    const ppu = bySubtes.ppu ?? 0
    const pbm = bySubtes.pbm ?? 0
    const pk = bySubtes.pk ?? 0
    const lbi = bySubtes.lbi ?? 0
    const lbe = bySubtes.lbe ?? 0
    const pm = bySubtes.pm ?? 0
    const categorized = pu + ppu + pbm + pk + lbi + lbe + pm
    const umum = Math.max(0, total - categorized)
    return {
      key: day.key,
      label: day.label,
      total: Math.max(total, categorized),
      pu,
      ppu,
      pbm,
      pk,
      lbi,
      lbe,
      pm,
      umum,
    }
  })
}

export function readDashboardData(): DashboardData {
  const checklist = normalizeChecklistProgress(
    loadFromStorage<ChecklistState>(STORAGE_KEYS.checklist, {})
  )
  const tryoutState = normalizeTryoutState(
    loadFromStorage<TryoutState>(STORAGE_KEYS.tryout, DEFAULT_TRYOUT)
  )
  const timer = normalizeTimerStats(
    loadFromStorage<TimerStats>(STORAGE_KEYS.timer, DEFAULT_TIMER)
  )
  const target = loadFromStorage<TargetState>(STORAGE_KEYS.target, DEFAULT_TARGET)
  const errorState = loadFromStorage<ErrorState>(
    STORAGE_KEYS.errors,
    DEFAULT_ERRORS
  )

  const subtesProgress: SubtesProgress[] = buildSubtesProgress(checklist)

  const paham = subtesProgress.reduce((sum, subtes) => sum + subtes.paham, 0)
  const sedang = subtesProgress.reduce((sum, subtes) => sum + subtes.sedang, 0)

  const entries = [...tryoutState.entries].sort((a, b) =>
    a.date.localeCompare(b.date)
  )
  const latestTryout = entries.length > 0 ? entries[entries.length - 1] : null
  const latestEntries = latestTryout
    ? entries.filter((entry) => entry.date === latestTryout.date)
    : []
  const latestTryoutDateAvg =
    latestEntries.length > 0
      ? Math.round(
          (latestEntries.reduce((sum, entry) => sum + entry.score, 0) /
            latestEntries.length) *
            10
        ) / 10
      : null
  const averageTryout =
    entries.length > 0
      ? Math.round(
          (entries.reduce((sum, entry) => sum + entry.score, 0) / entries.length) *
            10
        ) / 10
      : null

  const subtesScores: SubtesScorePoint[] = buildSubtesScores(entries)

  const totalErrors = errorState.entries.length
  const errorBreakdown: ErrorCategoryStat[] = ALASAN_OPTIONS.map((alasan) => {
    const count = errorState.entries.filter((entry) => entry.alasan === alasan).length
    return {
      alasan,
      count,
      pct: totalErrors === 0 ? 0 : Math.round((count / totalErrors) * 100),
    }
  })

  const days = lastNDays(7)
  const study7Days: DailySubtesStudyPoint[] = buildStudyDays(timer, days)

  const parsedTarget = Number(target.skorAman)
  const targetScoreRaw =
    target.skorAman.trim() !== "" && Number.isFinite(parsedTarget) && parsedTarget > 0
      ? parsedTarget
      : null
  const targetScore =
    targetScoreRaw === null
      ? null
      : targetScoreRaw > 1000
        ? null
        : targetScoreRaw

  const todayKey = localDateKey()
  const todayMinutes = timer.dailyMinutes[todayKey] ?? 0

  let activeStreak = 0
  if (timer.lastActiveDate) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    if (
      timer.lastActiveDate === todayKey ||
      timer.lastActiveDate === localDateKey(yesterday)
    ) {
      activeStreak = timer.streak
    }
  }

  let daysLeft: number | null = null
  const targetDate = parseDateKey(target.targetDate)
  if (targetDate) {
    const today = new Date()
    const startOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    )
    daysLeft = Math.ceil(
      (targetDate.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24)
    )
  }

  return {
    checklist,
    tryout: entries,
    timer,
    target,
    errors: errorState.entries,
    paham,
    sedang,
    checklistPct: TOTAL_MATERI === 0 ? 0 : Math.round((paham / TOTAL_MATERI) * 100),
    subtesProgress,
    subtesScores,
    errorBreakdown,
    study7Days,
    latestTryout,
    latestTryoutDateAvg,
    latestTryoutDateCount: latestEntries.length,
    averageTryout,
    targetScore,
    targetScoreRaw,
    todayMinutes,
    activeStreak,
    daysLeft,
    errorCount: errorState.entries.length,
  }
}

export function addFocusSession(input: {
  subtest: string
  minutes: number
}): void {
  const todayKey = localDateKey()
  const current = loadFromStorage<TimerStats>(STORAGE_KEYS.timer, DEFAULT_TIMER)

  const prevDailyMinutes = current.dailyMinutes[todayKey] ?? 0
  const prevDailySessions = current.dailySessions[todayKey] ?? 0
  const prevSubtesMinutes =
    current.dailySubtesMinutes?.[todayKey]?.[input.subtest] ?? 0

  // Hitung streak: sama hari = tetap, kemarin = +1, selain itu = reset ke 1
  let nextStreak = current.streak
  if (current.lastActiveDate === todayKey) {
    nextStreak = current.streak
  } else if (current.lastActiveDate) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    if (current.lastActiveDate === localDateKey(yesterday)) {
      nextStreak = current.streak + 1
    } else {
      nextStreak = 1
    }
  } else {
    nextStreak = 1
  }

  const next: TimerStats = {
    ...current,
    dailyMinutes: {
      ...current.dailyMinutes,
      [todayKey]: prevDailyMinutes + input.minutes,
    },
    dailySessions: {
      ...current.dailySessions,
      [todayKey]: prevDailySessions + 1,
    },
    dailySubtesMinutes: {
      ...current.dailySubtesMinutes,
      [todayKey]: {
        ...(current.dailySubtesMinutes?.[todayKey] ?? {}),
        [input.subtest]: prevSubtesMinutes + input.minutes,
      },
    },
    streak: nextStreak,
    lastActiveDate: todayKey,
  }

  saveToStorage(STORAGE_KEYS.timer, next)
  window.dispatchEvent(new CustomEvent(DATA_EVENT, { detail: { key: STORAGE_KEYS.timer } }))
}

