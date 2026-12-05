import type { Alasan, Status } from "@/lib/constants"

export type ChecklistProgress = Record<string, Record<number, Status>>

export type TryoutEntry = {
  id: string
  platform: string
  subtes: string
  score: number
  date: string
}

export type TryoutState = {
  entries: TryoutEntry[]
}

export type TimerStats = {
  dailyMinutes: Record<string, number>
  dailySessions: Record<string, number>
  dailySubtesMinutes?: Record<string, Record<string, number>>
  lastSubtes?: string
  streak: number
  lastStudyDate: string | null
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

export const DEFAULT_TRYOUT: TryoutState = { entries: [] }
export const DEFAULT_TIMER: TimerStats = {
  dailyMinutes: {},
  dailySessions: {},
  streak: 0,
  lastStudyDate: null,
}
export const DEFAULT_TARGET: TargetState = {
  targetDate: "",
  jurusan: "",
  kampus: "",
  skorAman: "",
}
export const DEFAULT_ERRORS: ErrorState = { entries: [] }
