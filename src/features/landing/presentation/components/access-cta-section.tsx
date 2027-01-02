"use client"

import { AppLink } from "@/components/ui/app-link"
import { TiltCard } from "@/components/ui/tilt-card"

export function AccessCtaSection() {
  return (
    <section
      id="akses-penuh"
      aria-labelledby="akses-penuh-heading"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
    >
      <TiltCard
        maxTilt={4}
        className="rounded-2xl border border-border bg-card p-6 text-center shadow-card sm:p-8"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Akses Penuh
        </p>
        <h2
          id="akses-penuh-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          Buka semua fitur persiapan SNBT
        </h2>
        <p className="mx-auto mt-3 max-w-[480px] text-sm leading-relaxed text-muted-foreground sm:text-base">
          Landing dan Today&apos;s Focus gratis untuk semua. Untuk materi 80
          topik, tryout, deep learning, rencana, jurnal, dan konsultasi, ajukan
          akses ke admin.
        </p>
        <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <AppLink
            href="/ajukan-akses"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
          >
            Ajukan Akses Penuh
          </AppLink>
          <AppLink
            href="/masuk"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-border bg-surface px-5 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
          >
            Sudah punya kunci? Masuk
          </AppLink>
        </div>
      </TiltCard>
    </section>
  )
}
