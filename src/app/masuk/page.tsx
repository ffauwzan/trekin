"use client"

import { useState } from "react"
import type { FormEvent } from "react"

export default function MasukPage() {
  const [keyCode, setKeyCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/access/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyCode, userId: "anon" }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? "Kunci tidak valid.")
        return
      }

      if (data.ok) {
        // Sesi akan diatur oleh server via Set-Cookie (HttpOnly)
        window.location.href = "/student"
      }
    } catch {
      setError("Kunci tidak valid.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--color-landing)] px-4">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="mb-6 text-xl font-bold text-foreground">Masuk Trekin</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Masukkan kunci akses yang diberikan admin.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm text-destructive-strong"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label
              htmlFor="key-code"
              className="mb-1.5 block text-xs font-semibold text-foreground/85"
            >
              Kunci Akses
            </label>
            <input
              id="key-code"
              type="text"
              value={keyCode}
              onChange={(e) => setKeyCode(e.target.value)}
              placeholder="Cth: TRK-ABCD1234"
              disabled={loading}
              className="h-12 w-full rounded-lg border border-[#E2E5E9] bg-surface pr-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-70"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[1px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
          >
            {loading ? "Memverifikasi..." : "Masuk"}
          </button>

          <p className="mt-4 text-xs text-center text-muted-foreground">
            Belum punya kunci? Hubungi admin atau ajukan akses.
          </p>
        </form>
      </div>
    </div>
  )
}

