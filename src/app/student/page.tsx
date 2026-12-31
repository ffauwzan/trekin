"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function StudentPage() {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      // Logout di-handle di sisi client (static export tidak ada server API route).
      router.push("/masuk")
    } catch {
      setLoggingOut(false)
    }
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-[var(--color-landing)] px-4">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-6 shadow-card text-center">
        <h1 className="mb-2 text-2xl font-bold text-foreground">Dashboard Siswa</h1>
        <p className="mb-6 text-muted-foreground">Selamat datang di Trekin.</p>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-destructive/30 bg-transparent px-5 py-2 text-sm font-semibold text-destructive-strong transition-colors hover:bg-destructive-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
        >
          {loggingOut ? "Keluar..." : "Keluar"}
        </button>
      </div>
    </div>
  )
}
