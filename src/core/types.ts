import type { Alasan, Status } from "@/core/config/constants"

export const MAX_REVIEW_COUNT = 3

/** Progres satu butir materi di checklist. */
export type ChecklistProgress = {
  status: Status
  tanggalMulai: string | null
  lastReviewDate: string | null
  reviewCount: number
}

/**
 * Peta progres per ID materi:
 * subtesId -> indeks butir materi -> progres.
 */
export type ChecklistState = Record<string, Record<number, ChecklistProgress>>

export type StudyMaterialSelection = {
  subtesId: string
  itemIndex: number
}

/** Ringkasan streak harian yang dipakai lintas halaman. */
export type UserStreak = {
  count: number
  lastActiveDate: string | null
}

export type TryoutSession = {
  id: string
  label: string
  platform: string
  date: string
  overallScore: number | null
}

export type TryoutEntry = {
  id: string
  platform: string
  subtes: string
  score: number
  date: string
  sessionId?: string
}

export type TryoutState = {
  entries: TryoutEntry[]
  sessions: TryoutSession[]
}

export type QuestionLogEntry = {
  date: string
  subtesId: string
  count: number
  timestamp: number
}

export type TimerStats = {
  dailyMinutes: Record<string, number>
  dailySessions: Record<string, number>
  dailySubtesMinutes?: Record<string, Record<string, number>>
  dailySubtesQuestions?: Record<string, Record<string, number>>
  celebratedQuestionMilestones?: string[]
  lastQuestionLog?: QuestionLogEntry | null
  lastSubtes?: string
  streak: number
  lastActiveDate: string | null
}

export type TimerSettings = {
  workMin: number
  breakMin: number
}

export type TargetState = {
  targetDate: string
  jurusan: string
  kampus: string
  skorAman: string
}

export type ErrorEntry = {
  id: string
  soal: string
  topik: string
  alasan: Alasan
  date: string
}

export type ErrorState = {
  entries: ErrorEntry[]
}

export const DEFAULT_TRYOUT: TryoutState = { entries: [], sessions: [] }
export const DEFAULT_TIMER: TimerStats = {
  dailyMinutes: {},
  dailySessions: {},
  streak: 0,
  lastActiveDate: null,
}
export const DEFAULT_TARGET_DATE = "2027-04-21"
export const DEFAULT_TARGET: TargetState = {
  targetDate: DEFAULT_TARGET_DATE,
  jurusan: "",
  kampus: "",
  skorAman: "",
}
export type PinnedIds = string[]

export const DEFAULT_PINNED_IDS: PinnedIds = []

export const DEFAULT_ERRORS: ErrorState = { entries: [] }
