"use client"

import { useCallback, useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { STORAGE_KEYS } from "@/lib/constants"
import { applyThemeClass, resolveTheme, setStoredTheme } from "@/lib/theme"

type Theme = "light" | "dark" | "system"

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "system"
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.theme)
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored
    }
  } catch {
    // localStorage tidak tersedia — gunakan default.
  }
  return "system"
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  // isDarkMode dimulai false di server dan klien awal (mode "system" dianggap
  // terang saat hidrasi) agar tidak ada ketidakcocokan hidrasi. Nilai benar
  // ditetapkan oleh useEffect setelah React hydrasi selesai.
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Setelah hydrasi, koreksi isDarkMode berdasarkan tema dan sistem.
  useEffect(() => {
    const dark = resolveTheme(theme) === "dark"
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tema sistem hanya bisa dibaca setelah hidrasi
    setIsDarkMode(dark)
    applyThemeClass(dark)
  }, [theme])

  const toggle = useCallback(() => {
    const next: Theme =
      theme === "light" ? "dark" : theme === "dark" ? "system" : "light"

    const nextDark = resolveTheme(next) === "dark"
    setTheme(next)
    setIsDarkMode(nextDark)
    setStoredTheme(next)
    applyThemeClass(nextDark)
  }, [theme])

  // Ikuti perubahan prefers-color-scheme sistem saat mode "system".
  useEffect(() => {
    if (theme !== "system") return

    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = () => {
      const dark = resolveTheme("system") === "dark"
      setIsDarkMode(dark)
      applyThemeClass(dark)
    }

    media.addEventListener("change", handler)
    return () => media.removeEventListener("change", handler)
  }, [theme])

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={isDarkMode ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
      title={isDarkMode ? "Mode Terang" : "Mode Gelap"}
      suppressHydrationWarning
    >
      {isDarkMode ? (
        <Sun className="size-5" aria-hidden="true" />
      ) : (
        <Moon className="size-5" aria-hidden="true" />
      )}
    </Button>
  )
}
