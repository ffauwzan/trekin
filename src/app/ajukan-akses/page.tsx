"use client"

import { useState } from "react"
import type { FormEvent } from "react"

const WHATSAPP_ADMIN = "6281234567890" // Ganti dengan nomor WA admin Trekin

export default function AjukanAksesPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [school, setSchool] = useState("")
  const [sending, setSending] = useState(false)

  const handleSend = (event: FormEvent) => {
    event.preventDefault()

    if (!name.trim() || !email.trim()) {
      alert("Nama dan email wajib diisi.")
      return
    }

    const message = encodeURIComponent(
      `Halo Admin Trekin,\n\nSaya ingin mengajukan akses ke fitur Trekin.\n\nNama: ${name.trim()}\nEmail: ${email.trim()}\nSekolah / Bimbel: ${school.trim() || "-"}\n\nMohon kirimkan kunci akses.\n\nTerima kasih.`
    )

    const waUrl = `https://wa.me/${WHATSAPP_ADMIN}?text=${message}`
    setSending(true)
    window.open(waUrl, "_blank")
    setSending(false)
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--color-landing)] px-4">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="mb-6 text-xl font-bold text-foreground">Ajukan Akses Trekin</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Isi data di bawah ini. Kami akan membuka WhatsApp untuk mengirimkan
          permintaan akses ke admin. Admin akan membalas dengan kunci akses
          melalui WhatsApp.
        </p>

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
              className="h-12 w-full rounded-lg border border-[#E2E5E9] bg-surface pr-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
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
              className="h-12 w-full rounded-lg border border-[#E2E5E9] bg-surface pr-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="school"
              className="mb-1.5 block text-xs font-semibold text-foreground/85"
            >
              Sekolah / Bimbel
            </label>
            <input
              id="school"
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="Cth: SMP Bimbel Cerdas"
              className="h-12 w-full rounded-lg border border-[#E2E5E9] bg-surface pr-3 text-base text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[1px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
          >
            {sending ? "Membuka WhatsApp..." : "Kirim Permintaan via WhatsApp"}
          </button>

          <p className="mt-4 text-xs text-center text-muted-foreground">
            Setelah klik, WhatsApp akan terbuka dengan pesan yang sudah diisi.
            Silakan kirim ke admin dan tunggu balasan kunci akses.
          </p>
        </form>
      </div>
    </div>
  )
}

