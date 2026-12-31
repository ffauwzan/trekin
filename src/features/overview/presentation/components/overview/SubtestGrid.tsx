"use client"

import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

type StudiedMaterial = {
  subtesId: string
  itemIndex: number
  singkat: string
  title: string
  reviewCount: number
  isPaham: boolean
  isDue: boolean
  nextReviewDays: number | null
}

export function SubtestGrid({
  studiedMaterials,
  startDueReview,
  reviewLaunchError,
}: {
  studiedMaterials: StudiedMaterial[]
  startDueReview: (material: StudiedMaterial) => void
  reviewLaunchError: string
}) {
  const dueCount = studiedMaterials.filter((item) => item.isDue).length

  return (
    <section
      aria-labelledby="materi-dipelajari-heading"
      className="space-y-3 rounded-xl border border-border bg-surface p-3.5 sm:p-4"
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h2
            id="materi-dipelajari-heading"
            className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-lg font-bold text-transparent"
          >
            Materi yang dipelajari
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {studiedMaterials.length} materi · {dueCount} perlu diulang
          </p>
        </div>
        <a
          href="#materi"
          className="inline-flex min-h-11 w-fit items-center gap-1.5 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9"
        >
          Buka checklist materi
          <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>

      {reviewLaunchError ? (
        <p className="text-sm font-medium text-destructive-strong" role="alert">
          {reviewLaunchError}
        </p>
      ) : null}

      {studiedMaterials.length === 0 ? (
        <p className="rounded-lg bg-background p-3.5 text-sm text-muted-foreground sm:p-4">
          Materi yang selesai dipelajari akan muncul di sini beserta jadwal
          pengulangannya.
        </p>
      ) : (
        <ul className="max-h-80 divide-y divide-border/50 overflow-y-auto overscroll-y-contain sm:max-h-96">
          {studiedMaterials.map((material) => (
            <li
              key={`${material.subtesId}:${material.itemIndex}`}
              className="flex flex-col gap-2.5 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-3.5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-sm border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {material.singkat}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {material.isPaham
                      ? "Paham · 3/3"
                      : material.isDue
                        ? `Perlu diulang · ${material.reviewCount}/3`
                        : `Dipelajari · ${material.reviewCount}/3 · review in ${material.nextReviewDays} days`}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold leading-snug text-foreground">
                  {material.title}
                </p>
              </div>
              {material.isDue ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => startDueReview(material)}
                  className="min-h-11 w-full shrink-0 cursor-pointer sm:min-h-10 sm:w-auto"
                >
                  Review sekarang
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}