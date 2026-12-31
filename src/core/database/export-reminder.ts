import { localDateKey } from "@/core/usecases/utils"
import { STORAGE_KEYS } from "@/core/config/constants"

/** Jeda teringat kembali setelah penutupan, dalam hari. */
export const EXPORT_REMINDER_DAYS = 7

function storageAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined"
}

export function getLastExport(): Date | null {
  if (!storageAvailable()) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.lastExport)
    if (raw === null) return null
    const date = new Date(raw)
    return Number.isNaN(date.getTime()) ? null : date
  } catch {
    return null
  }
}

export function saveLastExport(date: Date): boolean {
  if (!storageAvailable()) return false
  try {
    localStorage.setItem(STORAGE_KEYS.lastExport, date.toISOString())
    return true
  } catch {
    return false
  }
}

export function getDismissedAt(): Date | null {
  if (!storageAvailable()) return null
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.exportReminderDismissed)
    if (raw === null) return null
    const date = new Date(raw)
    return Number.isNaN(date.getTime()) ? null : date
  } catch {
    return null
  }
}

/**
 * Mengembalikan true jika popup pengingat harus ditampilkan:
 * - belum pernah mengekspor data sama sekali, atau
 * - terakhir mengekspor lebih dari EXPORT_REMINDER_DAYS hari yang lalu,
 * dan pengguna belum menolak pengingat hari ini.
 */
export function shouldShowReminder(
  lastExport: Date | null,
  dismissedAt: Date | null,
): boolean {
  const now = new Date()

  if (
    dismissedAt !== null &&
    localDateKey(dismissedAt) === localDateKey(now)
  ) {
    return false
  }

  if (lastExport === null) return true

  const daysSinceExport =
    (now.getTime() - lastExport.getTime()) / (1000 * 60 * 60 * 24)
  return daysSinceExport > EXPORT_REMINDER_DAYS
}

export function dismissReminder(): boolean {
  if (!storageAvailable()) return false
  try {
    localStorage.setItem(
      STORAGE_KEYS.exportReminderDismissed,
      new Date().toISOString()
    )
    return true
  } catch {
    return false
  }
}

export function clearDismissal(): boolean {
  if (!storageAvailable()) return false
  try {
    localStorage.removeItem(STORAGE_KEYS.exportReminderDismissed)
    return true
  } catch {
    return false
  }
}
