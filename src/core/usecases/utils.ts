import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export {
  calculateReviewStatus,
  getChecklistItemStatus,
  getMasteryLabel,
  type ReviewStatus,
} from "@/features/checklist/domain/usecases/spaced-repetition"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

import { DATA_EVENT, STORAGE_ERROR_EVENT } from "@/core/config/constants"

export function saveToStorage<T>(key: string, value: T): boolean {
  if (typeof window === "undefined") return false
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    window.dispatchEvent(new CustomEvent(DATA_EVENT, { detail: { key } }))
    return true
  } catch (err) {
    console.warn(`Gagal menyimpan ke localStorage (${key}):`, err)
    window.dispatchEvent(
      new CustomEvent(STORAGE_ERROR_EVENT, { detail: { key } })
    )
    return false
  }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return defaultValue
    return JSON.parse(raw) as T
  } catch (err) {
    console.warn(`Gagal membaca dari localStorage (${key}):`, err)
    return defaultValue
  }
}

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function parseDateKey(key: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export const DATE_KEY_MIN = "2000-01-01"
export const DATE_KEY_MAX = "2100-12-31"

export function isRealDateKey(key: string): boolean {
  const date = parseDateKey(key)
  return date !== null && localDateKey(date) === key
}

export function isDateWithin(
  key: string,
  min: string,
  max: string
): boolean {
  return isRealDateKey(key) && key >= min && key <= max
}

export const TARGET_SCORE_MIN = 0
export const TARGET_SCORE_MAX = 1000

export function parseTargetScore(value: string): number | null {
  if (!value.trim()) return null
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return null
  if (parsed < TARGET_SCORE_MIN || parsed > TARGET_SCORE_MAX) return null
  return parsed
}

export function formatDateId(key: string): string {
  const date = parseDateKey(key)
  if (!date) return key
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function formatLongDateId(date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}

export function lastNDays(count: number): { key: string; label: string }[] {
  const days: { key: string; label: string }[] = []
  const today = new Date()
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset)
    days.push({
      key: localDateKey(date),
      label: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date),
    })
  }
  return days
}
