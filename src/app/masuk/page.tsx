"use client"

import { useState } from "react"
import type { FormEvent } from "react"
import { AppLink } from "@/components/ui/app-link"
import { safeNextPath } from "@/lib/routes"

type VerifyResponse = {
  ok?: boolean
  error?: string
  role?: "student" | "admin"
}

export default function MasukPage() {
  const [keyCode, setKeyCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const key = keyCode.trim()
    if (key === "") {
      setError("Masukkan kunci akses.")
      return
    }

    setError("")
    setLoading(true)

    try {
      const response = await fetch("/api/access/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      })
      const body = (await response.json().catch(() => null)) as
        | VerifyResponse
        | null

      if (!response.ok) {
        setError(
          body?.error ??
            (response.status === 401
              ? "Kunci tidak valid."
              : "Tidak bisa memeriksa kunci. Coba lagi.")
        )
        return
      }

      const next = safeNextPath(
        new URLSearchParams(window.location.search).get("next")
      )
      window.location.href =
        next ?? (body?.role === "admin" ? "/admin" : "/overview#today")
    } catch {
      setError("Tidak bisa memeriksa kunci. Coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-dvh flex items-center justify-center bg-[var(--color-landing)] px-4 py-8">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-6 shadow-card">
        <h1 className="mb-6 text-xl font-bold text-foreground">Masuk Trekin</h1>
        <p className="mb-4 text-sm text-muted-foreground">
          Masukkan kunci akses yang diberikan admin.
        </p>

        {error && (
          <div
            id="key-code-error"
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
              onChange={(e) => {
                setKeyCode(e.target.value)
                if (error) setError("")
              }}
              placeholder="Cth: TRK-ABCDE-FGHJK-MNPQR"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "key-code-error" : undefined}
              disabled={loading}
              className="h-12 w-full rounded-lg border border-input bg-surface px-3 font-mono text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-70"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[1px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
          >
            {loading ? "Memeriksa kunci..." : "Masuk"}
          </button>

          <p className="mt-4 text-xs text-center text-muted-foreground">
            Belum punya kunci?{" "}
            <AppLink
              href="/ajukan-akses"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Ajukan Akses
            </AppLink>
          </p>
          <p className="mt-2 text-xs text-center">
            <AppLink
              href="/"
              className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              Kembali ke beranda
            </AppLink>
          </p>
        </form>
      </div>
    </main>
  )
}
