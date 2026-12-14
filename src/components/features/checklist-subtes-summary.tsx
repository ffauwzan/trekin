"use client"

import type { SubtesProgress } from "@/lib/dashboard-data"
import { SUBTES } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Star } from "lucide-react"

type SubtesProgressSummaryProps = {
  rows: SubtesProgress[]
  isPinned: (id: string) => boolean
  onTogglePin: (id: string) => void
  onSelect: (id: string) => void
  /** ID subtes yang baru saja dipilih dari grid — diberi sorotan sementara. */
  activeId: string | null
  /** Apakah subtes dengan ID tersebut sedang terbuka (accordion). */
  isOpen: (id: string) => boolean
}

export function SubtesProgressSummary({
  rows,
  isPinned,
  onTogglePin,
  onSelect,
  activeId,
  isOpen,
}: SubtesProgressSummaryProps) {
  const byId = new Map(rows.map((row) => [row.id, row]))
  const isActive = (id: string) => activeId === id

  return (
    <section
      aria-labelledby="subtes-progress-heading"
      className="space-y-1 border-y border-border pt-1 pb-1 sm:pt-2 sm:pb-2"
    >
      <div className="flex items-baseline justify-between gap-2 pb-1 sm:pb-2">
        <div>
          <h2
            id="subtes-progress-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Progres per subtes
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Klik subtes untuk membuka daftar materinya.
          </p>
        </div>
      </div>

      {/* Grid navigasi ringkas: 3 kolom mobile, 4 sm, 7 lg. Setiap cell flat, hairline border, tanpa bintang kosong. */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {SUBTES.map((subtes) => {
          const row = byId.get(subtes.id)
          if (!row) return null
          const pct = row.total > 0 ? Math.round((row.paham / row.total) * 100) : 0
          const pinned = isPinned(subtes.id)

          return (
            <div
              key={subtes.id}
              className={cn(
                "relative min-h-[76px] rounded-md border border-border bg-background",
                pinned && "bg-primary-soft/20 border-primary-soft/40",
                isActive(subtes.id) &&
                  "ring-2 ring-primary/50 bg-primary-soft/40 border-primary-strong/40"
              )}
            >
              <button
                type="button"
                aria-label={`Buka materi ${subtes.nama}: ${pct}% paham (${row.paham}/${row.total})`}
                aria-expanded={isOpen(subtes.id)}
                aria-controls={`materi-${subtes.id}`}
                onClick={() => onSelect(subtes.id)}
                className={cn(
                  "flex min-h-[76px] w-full flex-col items-start gap-1 rounded-md p-2.5 text-left transition-colors hover:bg-surface/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive(subtes.id) &&
                    "ring-2 ring-primary/50 bg-primary-soft/40"
                )}
              >
              {/* Baris atas: kode subtes dengan warna aksen tipis sesuai token tema. */}
              <span
                className={cn(
                  "inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-mono font-bold ring-1",
                  `bg-chart-${subtes.id}/10 text-chart-${subtes.id}`,
                  `ring-chart-${subtes.id}/20`
                )}
              >
                {subtes.singkat}
              </span>

              {/* Baris tengah: progress bar tipis + rasio selesai/total. */}
              <Progress
                value={pct}
                label={`Progres ${subtes.nama}`}
                className="h-1 w-full"
              />
              <span className="font-mono text-xs tabular-nums text-foreground">
                {row.paham}/{row.total}
              </span>

              {/* Baris bawah: persentase. */}
              <span className="text-xs text-muted-foreground">{pct}%</span>
              </button>
              {/* Penanda pin hanya muncul saat subtes ini diprioritaskan (tidak ada bintang kosong). */}
              {pinned && (
                <button
                  type="button"
                  aria-label={`Hapus prioritas ${subtes.nama}`}
                  aria-pressed="true"
                  onClick={() => onTogglePin(subtes.id)}
                  className="absolute right-0 top-0 z-10 inline-flex size-12 shrink-0 items-center justify-center rounded-md text-warning transition-colors hover:bg-warning/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star aria-hidden="true" className="size-3.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
