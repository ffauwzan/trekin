"use client"

import { useState } from "react"
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Flame,
  Pin,
  PinOff,
  Sparkles,
  Timer,
} from "lucide-react"
import { STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import { useLocalStorageState } from "@/core/database/use-local-storage"
import type { SubtesRecommendation } from "@/features/checklist/domain/usecases/recommendation"
import { cn } from "@/core/usecases/utils"
import { WeeklyHeatmap, type HeatmapDay } from "@/components/ui/weekly-heatmap"

function normalizeManualFocusSubtes(value: unknown): string | null {
  if (typeof value !== "string") return null
  return SUBTES.some((item) => item.id === value) ? value : null
}

type OverviewSparkSectionProps = {
  streakDays?: number
  studiedToday?: boolean
  recommendations?: SubtesRecommendation[]
  onPickSubtes?: (subtesName: string) => void
}

export const SUBTES_STARTER_GUIDE: Record<
  string,
  { focus: string; firstStep: string }
> = {
  PU: { focus: "Deduksi dan induksi.", firstStep: "Kerjakan 8 soal penalaran." },
  PPU: { focus: "Makna kata dan frasa idiomatik.", firstStep: "Baca 2 paragraf, catat istilah baru." },
  PBM: { focus: "EYD V, kalimat efektif, struktur paragraf.", firstStep: "10 soal perbaikan kalimat." },
  PK: { focus: "Aljabar dasar, logika angka.", firstStep: "6 soal tanpa kalkulator, 10 menit." },
  LIP: { focus: "Ide pokok, argumen penulis.", firstStep: "Baca 1 teks, rangkum tiap paragraf." },
  LBE: { focus: "Main idea, vocabulary, tone.", firstStep: "Baca 1 teks, tandai kalimat kunci." },
  PM: { focus: "Konsep matematika ke soal cerita.", firstStep: "3 soal cerita, sketsa dulu." },
}

type FlameStage = "off" | "spark" | "steady" | "blazing"

function getFlameStage(days: number): {
  stage: FlameStage
  label: string
  caption: string
} {
  if (days <= 0) {
    return { stage: "off", label: "Belum menyala", caption: "Mulai 1 sesi fokus hari ini." }
  }
  if (days < 3) {
    return { stage: "spark", label: "Nyala awal", caption: "Lanjutkan besok biar stabil." }
  }
  if (days < 7) {
    return { stage: "steady", label: "Nyala stabil", caption: "Pertahankan 1 sesi tiap hari." }
  }
  return { stage: "blazing", label: "Konsisten penuh", caption: "7 hari tanpa putus. Jaga tempo." }
}

export function StreakFlameIllustration({ days }: { days: number }) {
  const { stage } = getFlameStage(days)
  const isLit = stage !== "off"

  return (
    <div
      className={cn(
        "relative flex size-14 shrink-0 items-center justify-center rounded-lg sm:size-16",
        isLit ? "bg-warning-soft" : "bg-background"
      )}
    >
      <svg
        viewBox="0 0 64 72"
        className="h-10 w-10 transition-transform duration-200 motion-reduce:transition-none sm:h-12 sm:w-12"
        aria-hidden="true"
      >
        <ellipse
          cx="32"
          cy="64"
          rx={stage === "blazing" ? 17 : isLit ? 14 : 11}
          ry="3.5"
          className={cn(isLit ? "fill-warning/25" : "fill-muted-foreground/20")}
        />

        {stage === "off" ? (
          <path
            d="M34 14 C40 22, 46 29, 46 41 C46 50, 40 57, 32 57 C24 57, 18 50, 18 41 C18 33, 23 27, 26 22 C26.5 26, 29 27.5, 30.5 27.5 C29.5 22.5, 31.5 17.5, 34 14 Z"
            className="fill-none stroke-muted-foreground stroke-[2.2]"
            strokeLinejoin="round"
          />
        ) : null}

        {stage === "spark" ? (
          <>
            <path
              d="M33 22 C38 29, 43 34, 43 43 C43 50.5, 38 56, 32 56 C26 56, 21 50.5, 21 43 C21 36, 25 31, 28 27 C28.5 30, 30 31.5, 31 31.5 C30.5 27.5, 31.5 24.5, 33 22 Z"
              className="fill-warning"
            />
            <path
              d="M32 38 C34.8 41.5, 36.5 44.5, 36.5 48 C36.5 51, 34.5 53.5, 32 53.5 C29.5 53.5, 27.5 51, 27.5 48 C27.5 45, 29.5 42, 32 38 Z"
              className="fill-warning-soft"
            />
          </>
        ) : null}

        {stage === "steady" || stage === "blazing" ? (
          <>
            <path
              d="M34 10 C42 20, 50 28, 50 41 C50 51.5, 42 59, 32 59 C21.5 59, 14 51.5, 14 40.5 C14 31, 20 24, 24 18 C24.5 23, 27.5 25, 29.5 25 C28 19, 30.5 13.5, 34 10 Z"
              className="fill-warning"
            />
            <path
              d="M32 33 C36.5 38.5, 39 43, 39 48.5 C39 52.8, 35.9 56, 32 56 C28.1 56, 25 52.8, 25 48.5 C25 44.5, 27.5 41, 30 38.5 C30 41, 31.2 42.2, 32 42.2 C32.5 39.5, 32.2 36.5, 32 33 Z"
              className="fill-warning-soft"
            />
          </>
        ) : null}

        {stage === "blazing" ? (
          <>
            <circle cx="13" cy="21" r="2.2" className="fill-warning" />
            <circle cx="51" cy="17" r="2" className="fill-warning" />
            <circle cx="48" cy="28" r="1.5" className="fill-warning/75" />
          </>
        ) : null}
      </svg>
    </div>
  )
}

export function StreakPanel({
  streakDays,
  studiedToday = false,
  recommendations = [],
  weekDays = [],
  todayKey = null,
}: {
  streakDays: number
  studiedToday?: boolean
  recommendations?: { id: string; singkat: string }[]
  weekDays?: HeatmapDay[]
  todayKey?: string | null
}) {
  const { label, caption } = getFlameStage(streakDays)
  const isLit = streakDays > 0

  return (
    <div
      className={cn(
        "flex h-full flex-col gap-3 rounded-xl border p-3 sm:p-4",
        isLit ? "border-warning/30 bg-warning-soft/45" : "border-border bg-surface"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-warning-strong">
            <Flame className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate" title={label}>
              {label}
            </span>
          </div>
          <p className="font-mono text-3xl font-black leading-none tabular-nums text-foreground sm:text-4xl">
            {streakDays}{" "}
            <span className="font-sans text-sm font-semibold text-muted-foreground">hari</span>
          </p>
        </div>
        <StreakFlameIllustration days={streakDays} />
      </div>

      {weekDays.length === 7 ? (
        <WeeklyHeatmap days={weekDays} todayKey={todayKey} />
      ) : null}

      <p className="text-xs leading-5 text-muted-foreground">{caption}</p>

      <div className="mt-auto border-t border-border/80 pt-3">
        <p className="mb-2 text-xs text-muted-foreground">
          {studiedToday ? "Tambah sesi lagi?" : "Belum ada sesi. Ayo mulai:"}
        </p>
        <div className="grid gap-2 sm:flex sm:flex-wrap">
          {recommendations.length > 0 ? (
            recommendations.map((sub) => (
              <a
                key={sub.id}
                href={`#deep-learning/${sub.id}`}
                className="inline-flex min-h-11 items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-none"
              >
                <span>
                  Mulai <span className="font-mono font-bold">{sub.singkat}</span>
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            ))
          ) : (
            <a
              href="#deep-learning"
              className="inline-flex min-h-11 items-center justify-between gap-2 rounded-lg bg-primary-strong px-4 py-2 text-xs font-bold text-primary-foreground shadow-press transition-colors hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none"
            >
              <span>Mulai sesi fokus</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export function OverviewSparkSection({
  recommendations,
  onPickSubtes,
  selectedSubtesId,
  onSelectSubtes,
}: Pick<OverviewSparkSectionProps, "recommendations" | "onPickSubtes"> & {
  selectedSubtesId?: string | null
  onSelectSubtes?: (subtesId: string | null) => void
}) {
  const [manualFocusId, setManualFocusId] = useLocalStorageState<string | null>(
    STORAGE_KEYS.manualFocusSubtes,
    null,
    normalizeManualFocusSubtes
  )
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null)
  const selectedId =
    selectedSubtesId !== undefined ? selectedSubtesId : internalSelectedId
  const setSelectedId = (id: string | null) => {
    setInternalSelectedId(id)
    onSelectSubtes?.(id)
  }
  const recommended = recommendations?.[0] ?? null
  const validManualFocus =
    SUBTES.find((s) => s.id === manualFocusId)?.id ?? null
  const activeFocusId = validManualFocus ?? recommended?.id ?? SUBTES[0].id
  const activeId = selectedId ?? activeFocusId
  const currentSubtes = SUBTES.find((s) => s.id === activeId) ?? SUBTES[0]
  const currentRecommendation =
    recommendations?.find((item) => item.id === currentSubtes.id) ?? null
  const isManualPinned = validManualFocus === currentSubtes.id
  const isRecommended = recommended?.id === currentSubtes.id
  const hasTryoutMetrics =
    currentRecommendation !== null &&
    (currentRecommendation.averageScore !== null ||
      currentRecommendation.scoreGap !== null)

  const guide = SUBTES_STARTER_GUIDE[currentSubtes.singkat] ?? {
    focus: "Pahami konsep dasar lalu latihan bertahap.",
    firstStep: "Mulai 5-10 soal, bahas yang masih ragu.",
  }
  const statusTone = currentRecommendation
    ? currentRecommendation.status === "Sudah aman"
      ? "bg-success-soft text-success-strong"
      : currentRecommendation.status === "Perlu peningkatan"
        ? "bg-destructive-soft text-destructive-strong"
        : currentRecommendation.status === "Cukup stabil"
          ? "bg-warning-soft text-warning-strong"
          : "bg-background text-muted-foreground"
    : ""

  const primaryReason = currentRecommendation?.reasons[0] ?? guide.focus
  const extraReasons = currentRecommendation?.reasons.slice(1) ?? []
  const suggestedMaterials = currentRecommendation?.suggestedMaterials ?? []
  const hasDetails =
    extraReasons.length > 0 || suggestedMaterials.length > 0

  return (
    <section
      aria-labelledby="starter-subtes-heading"
      className="rounded-xl border border-border bg-surface p-3 sm:p-4"
    >
      {/* Strip pilih subtes */}
      <div
        role="group"
        aria-label="Pilih subtes SNBT"
        className="flex flex-wrap gap-1.5 pb-1"
      >
        {SUBTES.map((item) => {
          const isSelected = item.id === currentSubtes.id
          const itemIsManual = item.id === validManualFocus
          const itemIsRecommended = item.id === recommended?.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(item.id)}
              title={`${item.nama}${itemIsManual ? " (fokus manual)" : itemIsRecommended ? " (rekomendasi sistem)" : ""}`}
              className={cn(
                "relative flex min-h-10 min-w-[44px] flex-1 basis-[calc(25%-0.375rem)] cursor-pointer items-center justify-center rounded-lg border px-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:min-h-11 sm:min-w-[52px] sm:flex-none sm:basis-auto sm:px-3",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
              )}
            >
              {item.singkat}
              {itemIsManual ? (
                <Pin
                  aria-hidden="true"
                  className={cn(
                    "absolute right-1 top-1 size-2.5",
                    isSelected ? "text-primary-foreground" : "text-primary"
                  )}
                />
              ) : itemIsRecommended ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-1.5 top-1.5 size-1.5 rounded-full",
                    isSelected ? "bg-primary-foreground" : "bg-primary"
                  )}
                />
              ) : null}
            </button>
          )
        })}
      </div>

      {/* Ringkasan fokus utama */}
      <div className="mt-2 space-y-3 border-t border-border pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            {isManualPinned ? (
              <>
                <Pin className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Fokus manual</span>
              </>
            ) : (
              <>
                <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isRecommended
                    ? "Rekomendasi sistem"
                    : recommended
                      ? "Pilihan subtes"
                      : "Langkah pertama"}
                </span>
              </>
            )}
          </div>

          {isManualPinned ? (
            <button
              type="button"
              onClick={() => {
                setManualFocusId(null)
                setSelectedId(null)
              }}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <PinOff className="size-3" aria-hidden="true" />
              <span>Ikuti rekomendasi</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setManualFocusId(currentSubtes.id)
                setSelectedId(currentSubtes.id)
              }}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Pin className="size-3" aria-hidden="true" />
              <span>Fokus {currentSubtes.singkat}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2
              id="starter-subtes-heading"
              className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
            >
              {currentSubtes.nama}
            </h2>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              {primaryReason}
            </p>
          </div>

          {currentRecommendation ? (
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold",
                statusTone
              )}
            >
              {currentRecommendation.status}
            </span>
          ) : null}
        </div>

        {currentRecommendation ? (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground">
                Progres materi
              </span>
              <span className="font-mono font-bold tabular-nums text-foreground">
                {currentRecommendation.masteryPct}%
              </span>
            </div>
            <div
              aria-hidden="true"
              className="h-1.5 w-full overflow-hidden rounded-full bg-progress-track"
            >
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${currentRecommendation.masteryPct}%` }}
              />
            </div>

            {hasTryoutMetrics ? (
              <dl className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Rata-rata
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                    {currentRecommendation.averageScore ?? "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Vs acuan
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                    {currentRecommendation.scoreGap === null
                      ? "-"
                      : currentRecommendation.scoreGap >= 0
                        ? `+${currentRecommendation.scoreGap}`
                        : currentRecommendation.scoreGap}
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>
        ) : (
          <p className="rounded-lg bg-background px-3 py-2 text-xs leading-5 text-muted-foreground">
            <span className="font-semibold text-foreground">Langkah awal: </span>
            {guide.firstStep}
          </p>
        )}

        {/* CTA utama & sekunder */}
        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
          <a
            href={`#deep-learning/${currentSubtes.id}`}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary-strong px-4 text-xs font-bold text-primary-foreground shadow-press transition-colors hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none sm:flex-none"
          >
            <Timer className="size-3.5" aria-hidden="true" />
            <span>Sesi fokus {currentSubtes.singkat}</span>
          </a>

          {onPickSubtes ? (
            <button
              type="button"
              onClick={() => onPickSubtes(currentSubtes.nama)}
              className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-surface px-4 text-xs font-bold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-none"
            >
              <BookOpen className="size-3.5" aria-hidden="true" />
              <span>Buka materi</span>
            </button>
          ) : (
            <a
              href={`#materi/${currentSubtes.id}`}
              className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-surface px-4 text-xs font-bold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-none"
            >
              <BookOpen className="size-3.5" aria-hidden="true" />
              <span>Buka materi</span>
            </a>
          )}
        </div>

        {/* Detail tersembunyi (progressive disclosure) */}
        {currentRecommendation && hasDetails ? (
          <details className="group border-t border-border pt-3">
            <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-foreground">
              <span>
                {suggestedMaterials.length > 0
                  ? `Detail & ${suggestedMaterials.length} materi terkait`
                  : "Detail alasan"}
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-3.5 text-muted-foreground transition-transform group-open:rotate-90"
              />
            </summary>

            <div className="mt-2.5 space-y-3">
              {extraReasons.length > 0 ? (
                <ul className="space-y-1.5">
                  {extraReasons.map((reason) => (
                    <li
                      key={reason}
                      className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 size-1 shrink-0 rounded-full bg-primary"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {suggestedMaterials.length > 0 ? (
                <ul className="space-y-1">
                  {suggestedMaterials.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                    >
                      <span aria-hidden="true" className="font-mono text-primary">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs leading-5 text-muted-foreground">
                  Semua materi sudah paham. Jaga dengan latihan campuran.
                </p>
              )}
            </div>
          </details>
        ) : null}
      </div>

      {recommendations && recommendations.length > 1 ? (
        <details className="group mt-3 border-t border-border pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-foreground">
            <span>Cadangan kalau ada waktu</span>
            <ChevronRight
              aria-hidden="true"
              className="size-3.5 text-muted-foreground transition-transform group-open:rotate-90"
            />
          </summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {recommendations.slice(1, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="flex min-h-11 min-w-0 items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-left transition-colors hover:border-primary hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="min-w-0">
                  <span
                    className="block truncate text-xs font-bold text-foreground"
                    title={`${item.singkat} · ${item.nama}`}
                  >
                    {item.singkat} · {item.nama}
                  </span>
                  <span
                    className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground"
                    title={item.reasons[0]}
                  >
                    {item.reasons[0]}
                  </span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-muted-foreground"
                />
              </button>
            ))}
          </div>
        </details>
      ) : null}
    </section>
  )
}