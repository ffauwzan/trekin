"use client"

import { ArrowRight, CalendarDays, Flame } from "lucide-react"
import { formatDateId } from "@/lib/utils"
import { type TargetState } from "@/lib/types"
import { Button } from "@/components/ui/button"

export function HeaderSection({
  studiedToday,
  headline,
  focusSubtesId,
  focusLabel,
  target,
  utbkDaysLeft,
  onOpenDateDialog,
}: {
  studiedToday: boolean
  headline: string
  focusSubtesId: string | undefined
  focusLabel: string
  target: TargetState
  utbkDaysLeft: number | null
  onOpenDateDialog: () => void
}) {
  function go(hash: string) {
    if (typeof window === "undefined") return
    window.location.hash = hash
  }

  return (
    <section
      aria-labelledby="ringkasan-heading"
      className="rounded-xl bg-gradient-to-br from-surface to-cyan-500/10 p-3 sm:p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1
            id="ringkasan-heading"
            className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-xl font-bold tracking-tight text-transparent sm:text-2xl"
          >
            {studiedToday ? "Pertahankan ritme belajarmu" : "Lets Study!"}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {headline}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              onClick={() =>
                go(
                  focusSubtesId
                    ? `deep-learning/${focusSubtesId}`
                    : "deep-learning"
                )
              }
              className="min-h-10 cursor-pointer"
            >
              <Flame aria-hidden="true" className="size-4" />
              Mulai sesi {focusLabel}
            </Button>
            <a
              href="#materi"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Cek daftar materi
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenDateDialog}
          aria-label="Ubah tanggal UTBK"
          className="flex min-h-10 shrink-0 cursor-pointer items-center gap-3 rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-500"
          >
            <CalendarDays className="size-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Menuju UTBK · {formatDateId(target.targetDate)}
            </p>
            <p className="mt-0.5 font-mono text-4xl sm:text-5xl font-black tabular-nums text-foreground">
              {utbkDaysLeft === null
                ? "Atur tanggal"
                : utbkDaysLeft > 0
                  ? `${utbkDaysLeft}d`
                  : utbkDaysLeft === 0
                    ? "Hari ini"
                    : `Lewat ${Math.abs(utbkDaysLeft)}d`}
            </p>
          </div>
        </button>
      </div>
    </section>
  )
}
