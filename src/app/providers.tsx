"use client"

import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"
import { Theme } from "@astryxdesign/core/theme"
import { LinkProvider } from "@astryxdesign/core/Link"
import { defaultThemeSlug, themes } from "../astryx-themes"

type Mode = "light" | "dark"

function readMode(): Mode {
  if (typeof document === "undefined") return "light"
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

/**
 * Tema Astryx harus tahu mode aktif. Kalau dibiarkan "light" terus, token
 * `light-dark()` di dalam tema tetap memakai nilai terang, sehingga garis
 * kartu dan warna status jadi pucat saat pengguna memilih mode gelap.
 * Kelas `dark` di <html> adalah sumber kebenarannya, jadi kita ikuti.
 */
export function Providers({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("light")

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(readMode())

    const observer = new MutationObserver(() => {
      setMode(readMode())
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })

    return () => observer.disconnect()
  }, [])

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  )
}
