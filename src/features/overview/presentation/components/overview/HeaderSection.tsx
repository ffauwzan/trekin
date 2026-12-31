"use client"

import { ArrowRight, CalendarDays, Flame } from "lucide-react"
import { cn, formatDateId } from "@/core/usecases/utils"
import { type TargetState } from "@/core/types"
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
      className="rounded-xl bg-gradient-to-br from-surface to-cyan-500/10 p-3.5 sm:p-4"
    >
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="min-w-0 max-w-2xl space-y-2">
          <h1
            id="ringkasan-heading"
            className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-xl font-bold tracking-tight text-transparent sm:text-2xl"
          >
            {studiedToday ? "Pertahankan ritme belajarmu" : "Lets Study!"}
          </h1>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            {headline}
          </p>
          <div className="grid grid-cols-1 gap-2 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:pt-2">
            <Button
              variant="primary"
              onClick={() =>
                go(
                  focusSubtesId
                    ? `deep-learning/${focusSubtesId}`
                    : "deep-learning"
                )
              }
              className="min-h-11 w-full cursor-pointer sm:min-h-10 sm:w-auto"
            >
              <Flame aria-hidden="true" className="size-4" />
              Mulai sesi {focusLabel}
            </Button>
            <a
              href="#materi"
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-10 sm:w-auto sm:justify-start"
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
          className="flex min-h-11 w-full shrink-0 cursor-pointer items-center gap-3 rounded-xl border border-border/60 bg-background px-3.5 py-2.5 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface/80 lg:w-auto"
        >
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-500"
          >
            <CalendarDays className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p
              className="truncate text-xs font-medium text-muted-foreground"
              title={`Menuju UTBK · ${formatDateId(target.targetDate)}`}
            >
              Menuju UTBK · {formatDateId(target.targetDate)}
            </p>
            <p
              className={cn(
                "mt-1 font-mono font-black leading-none tabular-nums text-foreground",
                utbkDaysLeft === null
                  ? "text-xl sm:text-2xl"
                  : "text-3xl sm:text-5xl"
              )}
            >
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