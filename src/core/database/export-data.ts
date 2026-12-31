import { localDateKey } from "@/core/usecases/utils"
import { STORAGE_KEYS } from "@/core/config/constants"
import { saveLastExport, clearDismissal } from "@/core/database/export-reminder"

/** Kunci localStorage yang disertakan dalam cadangan data. */
export const BACKUP_STORAGE_KEYS = Object.values(STORAGE_KEYS)

export function exportAllData(): {
  success: boolean
  message: string
} {
  const data: Record<string, string> = {}
  let hasData = false

  for (const key of BACKUP_STORAGE_KEYS) {
    const value = localStorage.getItem(key)
    if (value !== null) {
      data[key] = value
      hasData = true
    }
  }

  if (!hasData) {
    return { success: false, message: "Tidak ada data yang dapat diekspor." }
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `trekin-backup-${localDateKey()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  saveLastExport(new Date())
  clearDismissal()

  return {
    success: true,
    message:
      "File cadangan berhasil diunduh. Silakan unggah ke Google Drive atau iCloud.",
  }
}
