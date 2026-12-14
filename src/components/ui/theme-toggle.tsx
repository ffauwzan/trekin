"use client"

import { useCallback, useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { STORAGE_KEYS } from "@/lib/constants"
import { applyThemeClass, resolveTheme, setStoredTheme } from "@/lib/theme"

type Mode = "light" | "dark"

function getInitialTheme(): Mode {
  if (typeof window === "undefined") return "light"
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.theme)
    if (stored === "light") return "light"
    if (stored === "dark") return "dark"
    // Nilai lama "system" masih dibaca sekali, lalu dikunci ke mode nyata.
    if (stored === "system") return resolveTheme("system")
  } catch {
    // localStorage tidak tersedia, gunakan default terang.
  }
  return "light"
}

export function ThemeToggle({ className }: { className?: string } = {}) {
  const [mode, setMode] = useState<Mode>(getInitialTheme)

  // Server dan klien sama-sama mulai dari terang supaya tidak ada
  // ketidakcocokan hidrasi; nilai sebenarnya ditetapkan setelah hidrasi.
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    const dark = mode === "dark"
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tema tersimpan hanya bisa dibaca setelah hidrasi
    setIsDarkMode(dark)
    applyThemeClass(dark)
  }, [mode])

  const toggle = useCallback(() => {
    setMode((previous) => {
      const next: Mode = previous === "dark" ? "light" : "dark"
      setStoredTheme(next)
      return next
    })
  }, [])

  function cn(arg0: string, className: string | undefined): string | undefined {
    return [arg0, className].filter(Boolean).join(" ") || undefined
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn("size-11 shrink-0", className)}
      onClick={toggle}
      aria-label={isDarkMode ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
      title={isDarkMode ? "Mode terang" : "Mode gelap"}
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
