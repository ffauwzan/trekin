"use client"

import { useState } from "react"
import type { FormEvent } from "react"
import {
  CheckCircle2,
  Mail,
  MessageCircle,
  School,
  User,
} from "lucide-react"
import { AppLink } from "@/components/ui/app-link"
import { fetchJson } from "@/core/usecases/fetch-json"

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
      const result = await fetchJson<{ ok?: boolean }>("/api/access/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          school: trimmedSchool,
        }),
      })

      if (!result.ok) {
        setError(
          result.error ??
            (result.status === 0
              ? "Tidak bisa mengirim permintaan. Periksa koneksi lalu coba lagi."
              : "Tidak bisa mengirim permintaan. Coba lagi.")
        )
        return
      }

      const message = encodeURIComponent(
        `Halo Admin Trekin,\n\nSaya ingin mengajukan akses ke fitur Trekin.\n\nNama: ${trimmedName}\nEmail: ${trimmedEmail}\nSekolah / Bimbel: ${trimmedSchool || "-"}\n\nMohon kirimkan kunci akses.\n\nTerima kasih.`
      )
      setWaUrl(`https://wa.me/${WHATSAPP_ADMIN}?text=${message}`)
    } finally {
      setSending(false)
    }
  }

  const nameInvalid = Boolean(error) && name.trim().length < 2
  const emailInvalid =
    Boolean(error) && !nameInvalid && !EMAIL_PATTERN.test(email.trim())

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--color-landing)] px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-card">
        {waUrl ? (
          <div role="status" className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  Permintaan tercatat
                </h1>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Lanjutkan kirim pesan ke admin via WhatsApp supaya kunci
                  aksesmu segera diproses.
                </p>
              </div>
            </div>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kirim Pesan ke Admin via WhatsApp"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border-b-2 border-black/25 bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[2px] active:scale-[0.985] active:border-b-0 active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              <span>Kirim Pesan via WhatsApp</span>
            </a>

            <div className="space-y-2 border-t border-border/60 pt-4 text-center text-xs text-muted-foreground">
              <p>
                Sudah dapat kunci dari admin?{" "}
                <AppLink
                  href="/masuk"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Masuk di sini
                </AppLink>
              </p>
              <p>
                <AppLink
                  href="/"
                  className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  Kembali ke beranda
                </AppLink>
              </p>
            </div>
          </div>
        ) : (
          <>
            <h1 className="mb-1.5 text-xl font-bold text-foreground">
              Ajukan Akses Trekin
            </h1>
            <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
              Isi data di bawah, lalu lanjut kirim pesan ke admin via WhatsApp
              untuk dapat kunci akses.
            </p>

            {error && (
              <div
                id="ajukan-akses-error"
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
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (error) setError("")
                    }}
                    autoComplete="name"
                    aria-invalid={nameInvalid ? true : undefined}
                    aria-describedby={
                      nameInvalid ? "ajukan-akses-error" : undefined
                    }
                    className="h-12 w-full rounded-lg border border-input bg-surface pl-9 pr-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-foreground/85"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (error) setError("")
                    }}
                    autoComplete="email"
                    aria-invalid={emailInvalid ? true : undefined}
                    aria-describedby={
                      emailInvalid ? "ajukan-akses-error" : undefined
                    }
                    className="h-12 w-full rounded-lg border border-input bg-surface pl-9 pr-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                </div>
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
                <div className="relative">
                  <School
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="school"
                    type="text"
                    value={school}
                    onChange={(e) => {
                      setSchool(e.target.value)
                      if (error) setError("")
                    }}
                    className="h-12 w-full rounded-lg border border-input bg-surface pl-9 pr-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border-b-2 border-black/25 bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[2px] active:scale-[0.985] active:border-b-0 active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
              >
                {sending ? "Mengirim permintaan..." : "Ajukan Akses"}
              </button>

              <div className="mt-5 space-y-2 border-t border-border/60 pt-4 text-center text-xs text-muted-foreground">
                <p>
                  Sudah punya kunci?{" "}
                  <AppLink
                    href="/masuk"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Masuk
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
          </>
        )}
      </div>
    </main>
  )
}
