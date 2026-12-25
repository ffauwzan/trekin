"use client"

import { useState } from "react"
import type { FormEvent } from "react"
import { AppLink } from "@/components/ui/app-link"

const WHATSAPP_ADMIN = "62881080558047"
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AjukanAksesPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [school, setSchool] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const [waUrl, setWaUrl] = useState<string | null>(null)

  const handleSend = async (event: FormEvent) => {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedSchool = school.trim()

    if (trimmedName.length < 2) {
      setError("Nama wajib diisi, minimal 2 karakter.")
      return
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Masukkan alamat email yang valid.")
      return
    }

    setError("")
    setSending(true)

    try {
      const response = await fetch("/api/access/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          school: trimmedSchool,
        }),
      })
      const body = (await response.json().catch(() => null)) as {
        ok?: boolean
        error?: string
      } | null
      if (!response.ok) {
        setError(
          body?.error ?? "Tidak bisa mengirim permintaan. Coba lagi."
        )
        return
      }

      const message = encodeURIComponent(
        `Halo Admin Trekin,\n\nSaya ingin mengajukan akses ke fitur Trekin.\n\nNama: ${trimmedName}\nEmail: ${trimmedEmail}\nSekolah / Bimbel: ${trimmedSchool || "-"}\n\nMohon kirimkan kunci akses.\n\nTerima kasih.`
      )
      setWaUrl(`https://wa.me/${WHATSAPP_ADMIN}?text=${message}`)
    } catch {
      setError(
        "Tidak bisa mengirim permintaan. Periksa koneksi lalu coba lagi."
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="min-h-dvh flex items-center justify-center bg-[var(--color-landing)] px-4 py-8">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-6 shadow-card">
        <h1 className="mb-6 text-xl font-bold text-foreground">
          Ajukan Akses Trekin
        </h1>

        {waUrl ? (
          <div role="status" className="space-y-4">
            <p className="text-sm text-foreground">
              Permintaanmu sudah tercatat. Tinggal kirim pesan ke admin lewat
              WhatsApp supaya segera diproses.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[1px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Kirim Pesan ke Admin via WhatsApp
            </a>
            <p className="text-xs text-muted-foreground">
              Admin akan membalas dengan kunci akses. Setelah dapat kuncinya,{" "}
              <AppLink
                href="/masuk"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                masuk di sini
              </AppLink>
              .
            </p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              Isi data di bawah ini. Permintaanmu akan tercatat untuk admin,
              lalu kamu kirim pesan WhatsApp supaya admin bisa mengirim kunci
              akses.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm text-destructive-strong"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSend} noValidate>
              <div className="mb-4">
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-xs font-semibold text-foreground/85"
                >
                  Nama Lengkap
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Cth: Budi Santoso"
                  autoComplete="name"
                  aria-invalid={error && name.trim().length < 2 ? true : undefined}
                  className="h-12 w-full rounded-lg border border-input bg-surface px-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              <div className="mb-4">
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-foreground/85"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Cth: budi@email.com"
                  autoComplete="email"
                  className="h-12 w-full rounded-lg border border-input bg-surface px-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              <div className="mb-6">
                <label
                  htmlFor="school"
                  className="mb-1.5 block text-xs font-semibold text-foreground/85"
                >
                  Sekolah / Bimbel{" "}
                  <span className="font-normal text-muted-foreground">
                    (opsional)
                  </span>
                </label>
                <input
                  id="school"
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="Cth: SMP Bimbel Cerdas"
                  className="h-12 w-full rounded-lg border border-input bg-surface px-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[1px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
              >
                {sending ? "Mengirim permintaan..." : "Ajukan Akses"}
              </button>

              <p className="mt-4 text-xs text-center text-muted-foreground">
                Sudah punya kunci?{" "}
                <AppLink
                  href="/masuk"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Masuk
                </AppLink>
              </p>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
