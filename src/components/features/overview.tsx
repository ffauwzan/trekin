"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Flame, X } from "lucide-react"
import { STORAGE_KEYS, SUBTES, TOTAL_MATERI } from "@/lib/constants"
import {
  DEFAULT_ERRORS,
  DEFAULT_TARGET,
  DEFAULT_TIMER,
  DEFAULT_TRYOUT,
  type ChecklistState,
  type ErrorState,
  type StudyMaterialSelection,
  type TargetState,
  type TimerStats,
  type TryoutState,
} from "@/lib/types"
import {
  DATE_KEY_MAX,
  DATE_KEY_MIN,
  calculateReviewStatus,
  cn,
  formatDateId,
  getChecklistItemStatus,
  isDateWithin,
  lastNDays,
  localDateKey,
  parseDateKey,
} from "@/lib/utils"
import { dateRangeDays } from "./overview/TrendChart"
import { useLocalStorageState } from "@/lib/use-local-storage"
import { activeStreak } from "@/lib/streak"
import {
  normalizeChecklistProgress,
  normalizeErrorState,
  normalizeStudyMaterialSelection,
  normalizeTargetState,
  normalizeTimerStats,
  normalizeTryoutState,
} from "@/lib/normalize"
import { buildStudyDays } from "@/lib/dashboard-data"
import { buildRecommendations } from "@/lib/recommendation"
import { Button } from "@/components/ui/button"
import { OverviewSparkSection } from "./overview-spark"
import { HeaderSection } from "./overview/HeaderSection"
import { ActionCenter } from "./overview/ActionCenter"
import { SubtestGrid } from "./overview/SubtestGrid"
import { TrendChart, type StudyDayPoint } from "./overview/TrendChart"

const DEFAULT_CHECKLIST: ChecklistState = {}

function go(hash: string) {
  if (typeof window === "undefined") return
  window.location.hash = hash
}

export function Overview() {
  const dateDialogRef = useRef<HTMLDialogElement>(null)
  const [dateDialogOpen, setDateDialogOpen] = useState(false)
  const [draftTargetDate, setDraftTargetDate] = useState("")
  const [dateSaveError, setDateSaveError] = useState("")
  const [selectedDay, setSelectedDay] = useState<StudyDayPoint | null>(null)
  const [heatmapRange, setHeatmapRange] = useState(() => {
    const days = lastNDays(14)
    return { start: days[0].key, end: days[days.length - 1].key }
  })

  const [checklist] = useLocalStorageState<ChecklistState>(
    STORAGE_KEYS.checklist,
    DEFAULT_CHECKLIST,
    normalizeChecklistProgress
  )
  const [, , , saveStudyMaterialSelection] =
    useLocalStorageState<StudyMaterialSelection | null>(
      STORAGE_KEYS.studyMaterial,
      null,
      normalizeStudyMaterialSelection
    )
  const [tryout] = useLocalStorageState<TryoutState>(
    STORAGE_KEYS.tryout,
    DEFAULT_TRYOUT,
    normalizeTryoutState
  )
  const [timer] = useLocalStorageState<TimerStats>(
    STORAGE_KEYS.timer,
    DEFAULT_TIMER,
    normalizeTimerStats
  )
  const [target, , , persistTarget] = useLocalStorageState<TargetState>(
    STORAGE_KEYS.target,
    DEFAULT_TARGET,
    normalizeTargetState
  )
  const [errors] = useLocalStorageState<ErrorState>(
    STORAGE_KEYS.errors,
    DEFAULT_ERRORS,
    normalizeErrorState
  )
  const [nowMs, setNowMs] = useState<number | null>(null)

  useEffect(() => {
    const update = () => setNowMs(Date.now())
    update()
    const onVisibility = () => {
      if (document.visibilityState === "visible") update()
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])

  const todayKey = nowMs === null ? null : localDateKey(new Date(nowMs))

  const utbkDaysLeft = useMemo(() => {
    if (nowMs === null) return null
    const targetDate = parseDateKey(target.targetDate)
    if (!targetDate) return null
    const today = new Date(nowMs)
    today.setHours(0, 0, 0, 0)
    targetDate.setHours(0, 0, 0, 0)
    return Math.ceil(
      (targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    )
  }, [nowMs, target.targetDate])

  useEffect(() => {
    const dialog = dateDialogRef.current
    if (!dialog) return
    if (dateDialogOpen && !dialog.open) dialog.showModal()
    else if (!dateDialogOpen && dialog.open) dialog.close()
  }, [dateDialogOpen])

  const openDateDialog = () => {
    setDraftTargetDate(target.targetDate)
    setDateSaveError("")
    setDateDialogOpen(true)
  }

  const saveTargetDate = () => {
    if (!isDateWithin(draftTargetDate, DATE_KEY_MIN, DATE_KEY_MAX)) {
      setDateSaveError("Pilih tanggal UTBK yang valid.")
      return
    }

    const nextTarget = { ...target, targetDate: draftTargetDate }
    if (!persistTarget(nextTarget)) {
      setDateSaveError("Tanggal belum bisa disimpan. Coba lagi.")
      return
    }

    try {
      const saved = localStorage.getItem("trekin_onboarding")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed?.data) {
          localStorage.setItem(
            "trekin_onboarding",
            JSON.stringify({
              ...parsed,
              data: { ...parsed.data, date: draftTargetDate },
            })
          )
        }
      }
    } catch {}

    setDateSaveError("")
    setDateDialogOpen(false)
  }

  const [reviewLaunchError, setReviewLaunchError] = useState("")

  const { totalPaham, totalProgressPct, weakest } = useMemo(() => {
    let pahamCount = 0
    let weakestSubtest: (typeof SUBTES)[number] | null = null
    let lowestRatio = 1

    for (const subtes of SUBTES) {
      const progress = checklist[subtes.id] ?? {}
      const total = subtes.items.length
      let paham = 0
      for (let i = 0; i < total; i++) {
        if (getChecklistItemStatus(progress[i]) === "paham") paham++
      }
      pahamCount += paham
      const ratio = total > 0 ? paham / total : 1
      if (paham < total && ratio <= lowestRatio) {
        lowestRatio = ratio
        weakestSubtest = subtes
      }
    }

    const pct = TOTAL_MATERI > 0 ? Math.round((pahamCount / TOTAL_MATERI) * 100) : 0
    return {
      totalPaham: pahamCount,
      totalProgressPct: pct,
      weakest: weakestSubtest,
    }
  }, [checklist])

  const studiedMaterials = useMemo(() => {
    const materials: {
      subtesId: string
      itemIndex: number
      singkat: string
      title: string
      reviewCount: number
      isPaham: boolean
      isDue: boolean
      nextReviewDays: number | null
    }[] = []

    SUBTES.forEach((subtes) => {
      subtes.items.forEach((title, itemIndex) => {
        const progress = checklist[subtes.id]?.[itemIndex]
        const status = getChecklistItemStatus(progress)
        if (status === "belum") return

        const review =
          status === "paham"
            ? null
            : calculateReviewStatus(
                progress?.tanggalMulai ?? null,
                progress?.reviewCount ?? 0
              )
        materials.push({
          subtesId: subtes.id,
          itemIndex,
          singkat: subtes.singkat,
          title,
          reviewCount: progress?.reviewCount ?? 0,
          isPaham: status === "paham",
          isDue: review?.isDue ?? false,
          nextReviewDays: review?.targetDays ?? null,
        })
      })
    })

    return materials.sort((left, right) => {
      const priority = (item: (typeof materials)[number]) =>
        item.isDue ? 0 : item.isPaham ? 2 : 1
      return (
        priority(left) - priority(right) ||
        left.reviewCount - right.reviewCount ||
        left.title.localeCompare(right.title)
      )
    })
  }, [checklist])

  const startDueReview = (material: (typeof studiedMaterials)[number]) => {
    setReviewLaunchError("")
    if (
      !saveStudyMaterialSelection({
        subtesId: material.subtesId,
        itemIndex: material.itemIndex,
      })
    ) {
      setReviewLaunchError(
        "Target review belum tersimpan. Periksa penyimpanan browser lalu coba lagi."
      )
      return
    }
    go(`deep-learning/${material.subtesId}`)
  }

  const studiedToday =
    todayKey !== null && (timer.dailyMinutes?.[todayKey] ?? 0) > 0
  const streak = activeStreak(timer, todayKey)

  const recommendations = useMemo(
    () =>
      buildRecommendations({
        checklist,
        tryout,
        timer,
        target,
        errors,
        todayKey,
      }),
    [checklist, tryout, timer, target, errors, todayKey]
  )

  const heatmapDays = useMemo(
    () =>
      buildStudyDays(
        timer,
        dateRangeDays(heatmapRange.start, heatmapRange.end)
      ) as StudyDayPoint[],
    [timer, heatmapRange]
  )

  const heatmapStats = useMemo(() => {
    const activeDays = heatmapDays.filter((d) => d.total > 0).length
    const totalMinutes = heatmapDays.reduce((sum, d) => sum + d.total, 0)
    return { activeDays, totalMinutes }
  }, [heatmapDays])

  const headline = useMemo(() => {
    if (!studiedToday) {
      return "Start altough its hard."
    }
    if (totalPaham === 0) {
      return "Buka halaman Progres materi, tandai materi pertamamu, lalu lanjutkan dengan sesi fokus."
    }
    if (weakest) {
      return `Fokus berikutnya:`
    }
    return "Progresmu terus berjalan. Jaga konsistensi dengan satu sesi fokus hari ini."
  }, [studiedToday, totalPaham, weakest])

  const focusSubtesId = weakest?.id
  const focusLabel = weakest?.singkat ?? "Fokus"

  return (
    <div className="space-y-3 sm:space-y-4">
      <HeaderSection
        studiedToday={studiedToday}
        headline={headline}
        focusSubtesId={focusSubtesId}
        focusLabel={focusLabel}
        target={target}
        utbkDaysLeft={utbkDaysLeft}
        onOpenDateDialog={openDateDialog}
      />

      <ActionCenter
        totalPaham={totalPaham}
        totalProgressPct={totalProgressPct}
        streak={streak}
        studiedToday={studiedToday}
      />

      <SubtestGrid
        studiedMaterials={studiedMaterials}
        startDueReview={startDueReview}
        reviewLaunchError={reviewLaunchError}
      />

      <TrendChart
        heatmapDays={heatmapDays}
        todayKey={todayKey}
        heatmapRange={heatmapRange}
        onRangeChange={setHeatmapRange}
        onSelectDay={setSelectedDay}
        heatmapStats={heatmapStats}
      />

      <OverviewSparkSection recommendations={recommendations} />

      <DayDetailDialog
        day={selectedDay}
        todayKey={todayKey}
        onClose={() => setSelectedDay(null)}
      />

      <dialog
        ref={dateDialogRef}
        aria-labelledby="ubah-tanggal-utbk-heading"
        onClose={() => setDateDialogOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setDateDialogOpen(false)
        }}
        className={cn(
          "fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none items-end justify-center border-none bg-transparent p-0 backdrop:bg-secondary/40 sm:items-center sm:p-4",
          dateDialogOpen ? "flex" : "hidden"
        )}
      >
        {dateDialogOpen ? (
          <div className="max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-card sm:max-w-sm sm:rounded-xl sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="ubah-tanggal-utbk-heading"
                  className="text-lg font-bold tracking-tight text-foreground"
                >
                  Ubah tanggal UTBK
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pilih tanggal pelaksanaan UTBK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDateDialogOpen(false)}
                aria-label="Tutup kalender"
                className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <label
              htmlFor="target-utbk-date"
              className="mt-4 block text-xs font-semibold text-foreground/85 sm:mt-5"
            >
              Tanggal UTBK
            </label>
            <input
              id="target-utbk-date"
              type="date"
              min={DATE_KEY_MIN}
              max={DATE_KEY_MAX}
              value={draftTargetDate}
              onChange={(event) => {
                setDraftTargetDate(event.target.value)
                setDateSaveError("")
              }}
              className="mt-1.5 min-h-11 w-full min-w-0 appearance-none rounded-md border border-border bg-background px-3 text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
            {dateSaveError ? (
              <p role="alert" className="mt-2 text-xs font-medium text-destructive-strong">
                {dateSaveError}
              </p>
            ) : null}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() => setDateDialogOpen(false)}
                className="min-h-11 w-full cursor-pointer sm:min-h-9 sm:w-auto"
              >
                Batal
              </Button>
              <Button
                variant="primary"
                onClick={saveTargetDate}
                className="min-h-11 w-full cursor-pointer sm:min-h-9 sm:w-auto"
              >
                Simpan
              </Button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  )
}

function DayDetailDialog({
  day,
  todayKey,
  onClose,
}: {
  day: StudyDayPoint | null
  todayKey: string | null
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (day && !dialog.open) dialog.showModal()
    else if (!day && dialog.open) dialog.close()
  }, [day])

  const breakdown = [
    { label: "Penalaran Umum (PU)", value: day?.pu ?? 0 },
    { label: "Pengetahuan & Pemahaman Umum (PPU)", value: day?.ppu ?? 0 },
    { label: "Pemahaman Bacaan & Menulis (PBM)", value: day?.pbm ?? 0 },
    { label: "Pengetahuan Kuantitatif (PK)", value: day?.pk ?? 0 },
    { label: "Literasi Ilmu Pengetahuan (LIP)", value: day?.lbi ?? 0 },
    { label: "Literasi Bahasa Inggris (LBE)", value: day?.lbe ?? 0 },
    { label: "Penalaran Matematika (PM)", value: day?.pm ?? 0 },
    { label: "Sesi fokus umum", value: day?.umum ?? 0 },
  ].filter((r) => r.value > 0)

  const isToday = day?.key === todayKey

  return (
    <dialog
      ref={ref}
      aria-labelledby="detail-hari-heading"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={cn(
        "fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none items-end justify-center border-none bg-transparent p-0 backdrop:bg-secondary/40 sm:items-center sm:p-4",
        day ? "flex" : "hidden"
      )}
    >
      {day ? (
        <div className="max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-border bg-surface p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-card sm:max-w-md sm:rounded-xl sm:p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Detail sesi fokus
              </p>
              <h2
                id="detail-hari-heading"
                className="mt-1 flex flex-wrap items-center gap-2 text-lg font-bold tracking-tight text-foreground"
              >
                <span>{formatDateId(day.key)}</span>
                {isToday ? (
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                    Hari ini
                  </span>
                ) : null}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail hari"
              className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-9"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-border bg-background p-3.5 sm:mt-5 sm:p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Total waktu belajar
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
              {day.total} menit
            </p>
            {day.total > 0 ? (
              <p className="mt-1 text-xs text-muted-foreground">
                {day.total} menit tercatat dari sesi fokus.
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                Belum ada sesi fokus di hari ini. Satu sesi singkat pun cukup untuk menjaga ritme.
              </p>
            )}
          </div>

          {breakdown.length > 0 ? (
            <div className="mt-4 sm:mt-5">
              <p className="text-xs font-semibold text-foreground/85">
                Materi yang dipelajari
              </p>
              <ul className="mt-2.5 space-y-2.5 sm:mt-3">
                {breakdown.map((row) => {
                  const pct = day.total > 0 ? Math.round((row.value / day.total) * 100) : 0
                  return (
                    <li key={row.label}>
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="min-w-0 leading-snug font-medium text-foreground">
                          {row.label}
                        </span>
                        <span className="shrink-0 whitespace-nowrap font-mono text-xs tabular-nums text-muted-foreground">
                          {row.value} menit · {pct}%
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-progress-track">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:mt-6 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              onClick={onClose}
              className="min-h-11 w-full cursor-pointer sm:min-h-9 sm:w-auto"
            >
              Tutup
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                onClose()
                go("deep-learning")
              }}
              className="min-h-11 w-full cursor-pointer sm:min-h-9 sm:w-auto"
            >
              <Flame aria-hidden="true" className="size-4" />
              Mulai sesi fokus
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}