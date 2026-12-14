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
  return (
    <section
      aria-labelledby="materi-dipelajari-heading"
      className="space-y-3 rounded-xl border border-border bg-surface p-3 sm:p-3"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="materi-dipelajari-heading"
            className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-lg font-bold text-transparent"
          >
            Materi yang dipelajari
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {studiedMaterials.length} materi ·{" "}
            {studiedMaterials.filter((item) => item.isDue).length} perlu diulang
          </p>
        </div>
        <a
          href="#materi"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        <p className="rounded-md bg-background p-4 text-sm text-muted-foreground">
          Materi yang selesai dipelajari akan muncul di sini beserta jadwal
          pengulangannya.
        </p>
      ) : (
        <ul className="max-h-96 divide-y divide-border/50 overflow-y-auto">
          {studiedMaterials.map((material) => (
            <li
              key={`${material.subtesId}:${material.itemIndex}`}
              className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4"
            >
              <div className="min-w-0">
                <span className="inline-flex items-center rounded-sm border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {material.singkat}
                </span>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {material.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {material.isPaham
                    ? "Paham · 3/3"
                    : material.isDue
                      ? `Perlu diulang · ${material.reviewCount}/3`
                      : `Dipelajari · ${material.reviewCount}/3 · review in ${material.nextReviewDays}days`}
                </p>
              </div>
              {material.isDue ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => startDueReview(material)}
                  className="min-h-11 shrink-0"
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
