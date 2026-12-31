import { STORAGE_KEYS } from "@/core/config/constants"

export type Theme = "light" | "dark" | "system"

const THEME_KEY = STORAGE_KEYS.theme

/**
 * Baca tema yang tersimpan di localStorage. Mengembalikan null jika belum ada
 * atau nilai tidak valid.
 */
export function getStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null

  try {
    const value = localStorage.getItem(THEME_KEY)
    if (value === "light" || value === "dark" || value === "system") {
      return value
    }
    return null
  } catch {
    return null
  }
}

/**
 * Simpan pilihan tema ke localStorage.
 */
export function setStoredTheme(theme: Theme): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // localStorage tidak tersedia atau penuh, abaikan.
  }
}

/**
 * Resolusi tema akhir yang akan diterapkan: "light" atau "dark".
 * - "light" / "dark" → langsung dipakai
 * - "system" → mengikuti prefers-color-scheme sistem
 * - belum ada pilihan → terang (default aplikasi)
 */
export function resolveTheme(stored: Theme | null): "light" | "dark" {
  if (stored === "light") return "light"
  if (stored === "dark") return "dark"

  if (
    stored === "system" &&
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark"
  }
  return "light"
}

/**
 * Terapkan kelas `dark` pada <html> berdasarkan tema yang diberikan.
 */
export function applyThemeClass(isDark: boolean): void {
  if (typeof document === "undefined") return

  if (isDark) {
    document.documentElement.classList.add("dark")
  } else {
    document.documentElement.classList.remove("dark")
  }
}
