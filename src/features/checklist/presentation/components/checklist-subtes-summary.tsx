"use client"

import { Star } from "lucide-react"
import { cn } from "@/core/usecases/utils"

export interface SubtesProgressSummaryRow {
  id: string
  singkat: string
  nama: string
  total: number
  paham: number
  dipelajari: number
  pct: number
  due?: number
}

export function SubtesProgressSummary({
  rows,
  isPinned,
  onTogglePin,
  onSelect,
  activeId,
  isOpen,
}: {
  rows: SubtesProgressSummaryRow[]
  isPinned: (id: string) => boolean
  onTogglePin: (id: string) => void
  onSelect: (id: string) => void
  activeId: string | null
  isOpen: (id: string) => boolean
}) {
  const sortedRows = [...rows].sort((a, b) => {
    const aPin = isPinned(a.id) ? 0 : 1
    const bPin = isPinned(b.id) ? 0 : 1
    return aPin - bPin
  })

  return (
    <section
      id="ringkasan-subtes"
      aria-labelledby="judul-ringkasan-subtes"
      className="space-y-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="judul-ringkasan-subtes"
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          Ringkasan 7 Subtes
        </h2>
        <p className="text-xs text-muted-foreground">
          <span className="sm:hidden">Ketuk untuk geser ke subtes</span>
          <span className="hidden sm:inline">
            Klik subtes untuk langsung geser ke panel materinya
          </span>
        </p>
      </div>

      {/* Tampilan Mobile: Strip 1 Baris Horizontal Ringkas */}
      <div className="editorial-scroll-x flex snap-x snap-mandatory items-stretch gap-2 overflow-x-auto pb-1.5 sm:hidden">
        {sortedRows.map((row) => {
          const pinned = isPinned(row.id)
          const open = isOpen(row.id)
          const highlighted = activeId === row.id
          const dueCount = row.due ?? 0

          return (
            <button
              key={row.id}
              type="button"
              onClick={() => onSelect(row.id)}
              aria-label={`${row.nama}, ${row.paham} dari ${row.total} materi yakin`}
              aria-current={open ? "true" : undefined}
              className={cn(
                "flex min-h-14 min-w-[72px] shrink-0 snap-start cursor-pointer flex-col items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-center transition-[border-color,background-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
                highlighted
                  ? "border-primary bg-primary-soft/60 ring-1 ring-primary/30"
                  : open
                    ? "border-primary/40 bg-primary-soft/25"
                    : "border-border bg-background hover:border-foreground/30"
              )}
            >
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold tracking-wide text-primary">
                <span>{row.singkat}</span>
                {pinned ? (
                  <Star
                    aria-hidden="true"
                    className="size-3 fill-amber-400 text-amber-500"
                  />
                ) : null}
              </span>

              <span
                className={cn(
                  "font-mono text-[11px] font-medium leading-none tabular-nums",
                  dueCount > 0 ? "text-warning-strong" : "text-muted-foreground"
                )}
              >
                {row.paham}/{row.total}
              </span>

              <span className="h-1 w-full overflow-hidden rounded-full bg-surface">
                <span
                  className="block h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                  style={{ width: `${row.pct}%` }}
                />
              </span>
            </button>
          )
        })}
      </div>

      {/* Tampilan Tablet & Desktop: Kartu Ringkasan Penuh */}
      <div className="hidden gap-2.5 sm:grid sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {sortedRows.map((row) => {
          const pinned = isPinned(row.id)
          const open = isOpen(row.id)
          const highlighted = activeId === row.id
          const dueCount = row.due ?? 0

          return (
            <div
              key={row.id}
              className={cn(
                "group relative flex h-full min-h-40 flex-col justify-between rounded-lg border bg-background p-3.5 transition-[border-color,background-color] duration-150",
                highlighted
                  ? "border-primary bg-primary-soft/60 ring-1 ring-primary/30"
                  : open
                    ? "border-primary/40 bg-primary-soft/25"
                    : "border-border hover:border-foreground/30"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(row.id)}
                  className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <div className="flex items-baseline justify-between gap-1.5">
                    <span className="font-mono text-xs font-semibold tracking-wide text-primary">
                      {row.singkat}
                    </span>
                    <span className="font-mono text-xs font-medium tabular-nums text-foreground">
                      {row.paham}/{row.total}
                    </span>
                  </div>
                  <p
                    className="mt-1 min-h-[3.25rem] text-xs font-semibold leading-snug text-foreground group-hover:text-primary"
                    title={row.nama}
                  >
                    {row.nama}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onTogglePin(row.id)}
                  aria-label={
                    pinned
                      ? `Hapus prioritas subtes ${row.nama}`
                      : `Tandai prioritas subtes ${row.nama}`
                  }
                  aria-pressed={pinned}
                  className="-mr-1 -mt-1 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 transition-colors",
                      pinned
                        ? "fill-amber-400 text-amber-500"
                        : "text-muted-foreground/60"
                    )}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onSelect(row.id)}
                className="mt-3 w-full cursor-pointer text-left focus-visible:outline-none"
                tabIndex={-1}
              >
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-1 text-[11px] text-muted-foreground">
                  <span className="font-mono tabular-nums">{row.pct}% yakin</span>
                  {dueCount > 0 ? (
                    <span className="font-medium tabular-nums text-warning-strong">
                      {dueCount} jatuh tempo
                    </span>
                  ) : row.dipelajari > 0 ? (
                    <span className="tabular-nums">
                      {row.dipelajari} review
                    </span>
                  ) : (
                    <span>0 review</span>
                  )}
                </div>
              </button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
