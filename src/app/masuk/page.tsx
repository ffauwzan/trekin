"use client"

import { useState } from "react"
import type { FormEvent } from "react"
import { ArrowRight, KeyRound } from "lucide-react"
import { AppLink } from "@/components/ui/app-link"
import { safeNextPath } from "@/core/config/routes"
import { fetchJson } from "@/core/usecases/fetch-json"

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
      const result = await fetchJson<VerifyResponse>("/api/access/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      })

      if (!result.ok) {
        setError(
          result.error ??
            (result.status === 401
              ? "Kunci tidak valid."
              : "Tidak bisa memeriksa kunci. Coba lagi.")
        )
        return
      }

      const next = safeNextPath(
        new URLSearchParams(window.location.search).get("next")
      )
      window.location.href =
        next ?? (result.data?.role === "admin" ? "/admin" : "/overview#today")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--color-landing)] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-card">
        <h1 className="mb-1.5 text-xl font-bold text-foreground">
          Masuk Trekin
        </h1>
        <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
          Masukkan kunci akses dari admin untuk membuka semua fitur.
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
          <div className="mb-5">
            <label
              htmlFor="key-code"
              className="mb-1.5 block text-xs font-semibold text-foreground/85"
            >
              Kunci Akses
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="key-code"
                type="text"
                value={keyCode}
                onChange={(e) => {
                  setKeyCode(e.target.value)
                  if (error) setError("")
                }}
                placeholder="TrekinITB456"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "key-code-error" : undefined}
                disabled={loading}
                className="h-12 w-full rounded-lg border border-input bg-surface pl-9 pr-3 font-mono text-base text-foreground transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-70"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border-b-2 border-black/25 bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[2px] active:scale-[0.985] active:border-b-0 active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
          >
            <span>{loading ? "Memeriksa kunci..." : "Masuk"}</span>
            {!loading && <ArrowRight className="size-4" aria-hidden="true" />}
          </button>

          <div className="mt-5 space-y-2 border-t border-border/60 pt-4 text-center text-xs text-muted-foreground">
            <p>
              Belum punya kunci?{" "}
              <AppLink
                href="/ajukan-akses"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Ajukan Akses
              </AppLink>
            </p>
            <p>
              <AppLink
                href="/"
                className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
              >
                Coba gratis dulu di beranda
              </AppLink>
            </p>
          </div>
        </form>
      </div>
    </main>
  )
}
