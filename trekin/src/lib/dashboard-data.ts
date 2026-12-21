import {
  DATA_CHANGED_EVENT,
  INITIALIZED_FLAG_KEY,
  ONBOARDING_STORAGE_KEY,
  STORAGE_KEYS,
  type SubtestCode,
} from "./constants"
import { loadFromStorage, localDateKey, saveToStorage } from "./utils"

export type FocusSession = {
  id: string
  subtest: SubtestCode
  minutes: number
  dateKey: string
  note?: string
}

export type TimerStore = {
  sessions: FocusSession[]
}

export type ChecklistItem = {
  id: string
  subtest: SubtestCode
  title: string
  done: boolean
}

export type TryoutEntry = {
  id: string
  title: string
  score: number
  dateKey: string
  evaluated: boolean
}

export type OnboardingProfile = {
  name: string
  campus: string
  major: string
  score: number | null
}

export type DashboardData = {
  timer: TimerStore
  checklist: ChecklistItem[]
  tryout: TryoutEntry[]
}

function daysAgoKey(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return localDateKey(date)
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: "chk-pk-1", subtest: "PK", title: "Persamaan & Pertidaksamaan Kuadrat", done: true },
  { id: "chk-pk-2", subtest: "PK", title: "Fungsi Komposisi & Invers", done: true },
  { id: "chk-pk-3", subtest: "PK", title: "Geometri Sudut & Lingkaran", done: true },
  { id: "chk-pk-4", subtest: "PK", title: "Peluang & Kaidah Pencacahan", done: false },
  { id: "chk-pm-1", subtest: "PM", title: "Aritmetika Sosial & Perbandingan", done: true },
  { id: "chk-pu-1", subtest: "PU", title: "Silogisme & Penarikan Kesimpulan", done: true },
  { id: "chk-lbe-1", subtest: "LBE", title: "Main Idea & Author Attitude", done: false },
]

export function ensureStarterData(): void {
  if (typeof window === "undefined") return
  if (window.localStorage.getItem(INITIALIZED_FLAG_KEY)) return

  const hasExisting =
    window.localStorage.getItem(ONBOARDING_STORAGE_KEY) !== null ||
    window.localStorage.getItem(STORAGE_KEYS.TIMER) !== null ||
    window.localStorage.getItem(STORAGE_KEYS.CHECKLIST) !== null ||
    window.localStorage.getItem(STORAGE_KEYS.TRYOUT) !== null

  if (hasExisting) {
    window.localStorage.setItem(INITIALIZED_FLAG_KEY, "1")
    return
  }

  saveToStorage(ONBOARDING_STORAGE_KEY, {
    data: {
      name: "Raka Pratama",
      campus: "ITB",
      major: "Teknik Informatika",
      score: 725,
    },
  })

  saveToStorage(STORAGE_KEYS.TIMER, {
    sessions: [
      { id: "ses-1", subtest: "PU", minutes: 25, dateKey: daysAgoKey(3), note: "Silogisme majemuk" },
      { id: "ses-2", subtest: "PU", minutes: 30, dateKey: daysAgoKey(2), note: "Pola bilangan & grafik" },
      { id: "ses-3", subtest: "PU", minutes: 25, dateKey: daysAgoKey(1), note: "Penalaran analitik" },
      { id: "ses-4", subtest: "PU", minutes: 25, dateKey: daysAgoKey(0), note: "Review cepat PU" },
      { id: "ses-5", subtest: "PK", minutes: 35, dateKey: daysAgoKey(3), note: "Aljabar & pertidaksamaan" },
      { id: "ses-6", subtest: "PK", minutes: 45, dateKey: daysAgoKey(1), note: "Geometri bidang" },
      { id: "ses-7", subtest: "PK", minutes: 25, dateKey: daysAgoKey(0), note: "Kecukupan data" },
      { id: "ses-8", subtest: "PBM", minutes: 25, dateKey: daysAgoKey(2), note: "Ejaan & tanda baca" },
      { id: "ses-9", subtest: "PBM", minutes: 25, dateKey: daysAgoKey(1), note: "Kalimat efektif" },
      { id: "ses-10", subtest: "LIP", minutes: 30, dateKey: daysAgoKey(2), note: "Teks opini & ilmiah" },
      { id: "ses-11", subtest: "PPU", minutes: 20, dateKey: daysAgoKey(1), note: "Makna kata & asosiasi" },
    ],
  })

  saveToStorage(STORAGE_KEYS.CHECKLIST, DEFAULT_CHECKLIST)

  saveToStorage(STORAGE_KEYS.TRYOUT, [
    {
      id: "to-1",
      title: "Tryout SNBT Mandiri #1",
      score: 648,
      dateKey: daysAgoKey(2),
      evaluated: true,
    },
  ])

  saveToStorage(STORAGE_KEYS.PINNED_BADGES, ["PU"])
  saveToStorage(STORAGE_KEYS.CLAIMED_MISSIONS, [])
  window.localStorage.setItem(INITIALIZED_FLAG_KEY, "1")
  notifyDataChanged()
}

export function readDashboardData(): DashboardData {
  const rawTimer = loadFromStorage<unknown>(STORAGE_KEYS.TIMER, null)
  const sessions: FocusSession[] =
    rawTimer &&
    typeof rawTimer === "object" &&
    !Array.isArray(rawTimer) &&
    Array.isArray((rawTimer as { sessions?: unknown }).sessions)
      ? ((rawTimer as { sessions: unknown[] }).sessions.filter(
          (item): item is FocusSession =>
            Boolean(item) &&
            typeof item === "object" &&
            typeof (item as FocusSession).subtest === "string" &&
            typeof (item as FocusSession).minutes === "number"
        ))
      : []

  const rawChecklist = loadFromStorage<unknown>(STORAGE_KEYS.CHECKLIST, DEFAULT_CHECKLIST)
  const checklist: ChecklistItem[] = Array.isArray(rawChecklist)
    ? rawChecklist.filter(
        (item): item is ChecklistItem =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as ChecklistItem).id === "string"
      )
    : DEFAULT_CHECKLIST

  const rawTryout = loadFromStorage<unknown>(STORAGE_KEYS.TRYOUT, [])
  const tryout: TryoutEntry[] = Array.isArray(rawTryout)
    ? rawTryout.filter(
        (item): item is TryoutEntry =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as TryoutEntry).score === "number"
      )
    : []

  return {
    timer: { sessions },
    checklist,
    tryout,
  }
}

export function readOnboardingProfile(): OnboardingProfile {
  const stored = loadFromStorage<unknown>(ONBOARDING_STORAGE_KEY, null)
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
    return { name: "", campus: "", major: "", score: null }
  }
  const data = (stored as { data?: unknown }).data
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { name: "", campus: "", major: "", score: null }
  }
  const profile = data as {
    name?: unknown
    campus?: unknown
    major?: unknown
    score?: unknown
  }
  const score = Number(profile.score)
  return {
    name: typeof profile.name === "string" ? profile.name.trim() : "",
    campus: typeof profile.campus === "string" ? profile.campus.trim() : "",
    major: typeof profile.major === "string" ? profile.major.trim() : "",
    score:
      profile.score !== "" &&
      profile.score !== null &&
      profile.score !== undefined &&
      Number.isFinite(score)
        ? score
        : null,
  }
}

export function notifyDataChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT))
  }
}

export function saveOnboardingProfile(profile: OnboardingProfile): void {
  saveToStorage(ONBOARDING_STORAGE_KEY, { data: profile })
  notifyDataChanged()
}

export function addFocusSession(input: {
  subtest: SubtestCode
  minutes: number
  note?: string
}): void {
  const current = readDashboardData()
  const nextSession: FocusSession = {
    id: `ses-${Date.now()}`,
    subtest: input.subtest,
    minutes: Math.max(5, Math.round(input.minutes)),
    dateKey: localDateKey(),
    note: input.note?.trim() || undefined,
  }
  saveToStorage(STORAGE_KEYS.TIMER, {
    sessions: [nextSession, ...current.timer.sessions],
  })
  notifyDataChanged()
}

export function addTryoutEntry(input: {
  title: string
  score: number
  evaluated: boolean
}): void {
  const current = readDashboardData()
  const entry: TryoutEntry = {
    id: `to-${Date.now()}`,
    title: input.title.trim() || `Tryout SNBT #${current.tryout.length + 1}`,
    score: Math.min(1000, Math.max(0, Math.round(input.score))),
    dateKey: localDateKey(),
    evaluated: input.evaluated,
  }
  saveToStorage(STORAGE_KEYS.TRYOUT, [entry, ...current.tryout])
  notifyDataChanged()
}

export function toggleChecklistItem(id: string): void {
  const current = readDashboardData()
  const next = current.checklist.map((item) =>
    item.id === id ? { ...item, done: !item.done } : item
  )
  saveToStorage(STORAGE_KEYS.CHECKLIST, next)
  notifyDataChanged()
}

export function clearAllTrekinProgress(): void {
  saveToStorage(STORAGE_KEYS.TIMER, { sessions: [] })
  saveToStorage(
    STORAGE_KEYS.CHECKLIST,
    DEFAULT_CHECKLIST.map((item) => ({ ...item, done: false }))
  )
  saveToStorage(STORAGE_KEYS.TRYOUT, [])
  saveToStorage(STORAGE_KEYS.PINNED_BADGES, [])
  saveToStorage(STORAGE_KEYS.CLAIMED_MISSIONS, [])
  notifyDataChanged()
}

