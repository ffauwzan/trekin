"use client"

import { useState, useEffect } from "react"
import { CalendarDays, Clock3 } from "lucide-react"
import {
  DATE_KEY_MIN,
  formatDateId,
  isDateWithin,
  localDateKey,
  lastNDays,
  parseDateKey,
} from "@/core/usecases/utils"
import { cn } from "@/core/usecases/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export type StudyDayPoint = {
  key: string
  label: string
  total: number
  pu: number
  ppu: number
  pbm: number
  pk: number
  lbi: number
  lbe: number
  pm: number
  umum: number
}

function intensityClass(minutes: number) {
  if (minutes <= 0) return "bg-progress-track"
  if (minutes < 15) return "bg-primary/25"
  if (minutes < 30) return "bg-primary/50"
  if (minutes < 60) return "bg-primary/75"
  return "bg-primary"
}

function minutesLabel(minutes: number) {
  if (minutes <= 0) return "Belum ada sesi"
  if (minutes < 60) return `${minutes} menit`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h} jam ${m} menit` : `${h} jam`
}

export function dateRangeDays(startKey: string, endKey: string) {
  const start = parseDateKey(startKey)
  const end = parseDateKey(endKey)
  if (!start || !end || start > end) return []

  const days: { key: string; label: string }[] = []
  for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    days.push({
      key: localDateKey(date),
      label: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date),
    })
  }
  return days
}

function StudyHeatmap({
  days,
  todayKey,
  onSelectDay,
}: {
  days: StudyDayPoint[]
  todayKey: string | null
  onSelectDay: (day: StudyDayPoint) => void
}) {
  const maxMinutes = Math.max(...days.map((d) => d.total), 1)
  const firstDay = days[0]?.key
  const lastDay = days[days.length - 1]?.key

  return (
    <div>
      <div
        className="grid grid-cols-7 gap-2 sm:grid-cols-15 sm:gap-2"
        aria-label="Heatmap aktivitas belajar"
      >
        {days.map((day) => {
          const isToday = day.key === todayKey
          const isFuture = todayKey ? day.key > todayKey : false
          return (
            <button
              key={day.key}
              type="button"
              disabled={isFuture}
              onClick={() => onSelectDay(day)}
              title={`${formatDateId(day.key)}: ${minutesLabel(day.total)}`}
              aria-label={`${formatDateId(day.key)}, ${minutesLabel(day.total)}. Klik untuk lihat detail sesi fokus.`}
              className={cn(
                "aspect-square w-full rounded-md border border-transparent transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                isFuture
                  ? "cursor-default bg-muted/40"
                  : cn(
                      intensityClass(day.total),
                      "cursor-pointer active:scale-95 sm:hover:scale-105 sm:hover:border-primary/50"
                    ),
                isToday && "ring-2 ring-primary ring-offset-2 ring-offset-surface"
              )}
              style={
                !isFuture && day.total > 0
                  ? {
                      opacity:
                        0.45 + 0.55 * Math.min(1, day.total / Math.max(60, maxMinutes)),
                    }
                  : undefined
              }
            />
          )
        })}
      </div>

      <div className="mt-3 flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <span>
          {firstDay && lastDay
            ? `${formatDateId(firstDay)} – ${formatDateId(lastDay)} · Klik kotak untuk detail sesi fokus`
            : "Klik kotak untuk detail sesi fokus"}
        </span>
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <span>Sepi</span>
          <span aria-hidden="true" className="size-3 rounded-[3px] bg-progress-track" />
          <span aria-hidden="true" className="size-3 rounded-[3px] bg-primary/25" />
          <span aria-hidden="true" className="size-3 rounded-[3px] bg-primary/50" />
          <span aria-hidden="true" className="size-3 rounded-[3px] bg-primary/75" />
          <span aria-hidden="true" className="size-3 rounded-[3px] bg-primary" />
          <span>Padat</span>
        </div>
      </div>
    </div>
  )
}

export function TrendChart({
  heatmapDays,
  todayKey,
  heatmapRange,
  onRangeChange,
  onSelectDay,
  heatmapStats,
}: {
  heatmapDays: StudyDayPoint[]
  todayKey: string | null
  heatmapRange: { start: string; end: string }
  onRangeChange: (range: { start: string; end: string }) => void
  onSelectDay: (day: StudyDayPoint) => void
  heatmapStats: { activeDays: number; totalMinutes: number }
}) {
  const [draftHeatmapRange, setDraftHeatmapRange] = useState(heatmapRange)
  const [editingHeatmapRange, setEditingHeatmapRange] = useState(false)
  const [heatmapRangeError, setHeatmapRangeError] = useState("")

  /* eslint-disable react-hooks/set-state-in-effect -- draft harus disinkronkan saat prop berubah */
  useEffect(() => {
    setDraftHeatmapRange(heatmapRange)
  }, [heatmapRange])
  /* eslint-enable react-hooks/set-state-in-effect */

  const openHeatmapRangeEditor = () => {
    setDraftHeatmapRange(heatmapRange)
    setHeatmapRangeError("")
    setEditingHeatmapRange(true)
  }

  const applyHeatmapRange = () => {
    const maxDate = todayKey ?? localDateKey()
    const validStart = isDateWithin(draftHeatmapRange.start, DATE_KEY_MIN, maxDate)
    const validEnd = isDateWithin(draftHeatmapRange.end, DATE_KEY_MIN, maxDate)
    if (!validStart || !validEnd || draftHeatmapRange.start > draftHeatmapRange.end) {
      setHeatmapRangeError("Pilih rentang tanggal yang valid hingga hari ini.")
      return
    }

    onRangeChange(draftHeatmapRange)
    setHeatmapRangeError("")
    setEditingHeatmapRange(false)
  }

  return (
    <section aria-labelledby="heatmap-heading" className="space-y-3 sm:space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h2
            id="heatmap-heading"
            className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-base font-semibold tracking-tight text-transparent"
          >
            {heatmapRange.start === lastNDays(14)[0].key &&
            heatmapRange.end === (todayKey ?? localDateKey())
              ? "Aktivitas 14 hari terakhir"
              : "Aktivitas belajar pada rentang pilihan"}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {heatmapStats.activeDays} dari {heatmapDays.length} hari aktif belajar.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={openHeatmapRangeEditor}
            className="min-h-11 cursor-pointer sm:min-h-9"
          >
            <CalendarDays aria-hidden="true" className="size-4" />
            Ubah tanggal
          </Button>
          <div className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 sm:min-h-0">
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-md bg-yellow-400/10 text-yellow-400"
            >
              <Clock3 className="size-4" />
            </span>
            <span className="font-mono text-sm font-bold tabular-nums text-foreground">
              {heatmapStats.totalMinutes} menit
            </span>
            <span className="text-xs text-muted-foreground">
              total {heatmapDays.length} hari
            </span>
          </div>
        </div>
      </div>

      {editingHeatmapRange ? (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            applyHeatmapRange()
          }}
          className="grid gap-3 rounded-xl border border-border bg-surface p-3.5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-4"
        >
          <div className="min-w-0">
            <label
              htmlFor="activity-start-date"
              className="mb-1.5 block text-xs font-semibold text-foreground/85"
            >
              Tanggal mulai
            </label>
            <Input
              id="activity-start-date"
              type="date"
              required
              min={DATE_KEY_MIN}
              max={draftHeatmapRange.end || todayKey || undefined}
              value={draftHeatmapRange.start}
              aria-invalid={heatmapRangeError ? true : undefined}
              aria-describedby={heatmapRangeError ? "activity-range-error" : undefined}
              className="min-h-11 w-full min-w-0 text-base sm:min-h-10 sm:text-sm"
              onChange={(event) =>
                setDraftHeatmapRange((range) => ({
                  ...range,
                  start: event.target.value,
                }))
              }
            />
          </div>
          <div className="min-w-0">
            <label
              htmlFor="activity-end-date"
              className="mb-1.5 block text-xs font-semibold text-foreground/85"
            >
              Tanggal akhir
            </label>
            <Input
              id="activity-end-date"
              type="date"
              required
              min={draftHeatmapRange.start || DATE_KEY_MIN}
              max={todayKey ?? undefined}
              value={draftHeatmapRange.end}
              aria-invalid={heatmapRangeError ? true : undefined}
              aria-describedby={heatmapRangeError ? "activity-range-error" : undefined}
              className="min-h-11 w-full min-w-0 text-base sm:min-h-10 sm:text-sm"
              onChange={(event) =>
                setDraftHeatmapRange((range) => ({
                  ...range,
                  end: event.target.value,
                }))
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditingHeatmapRange(false)}
              className="min-h-11 w-full cursor-pointer sm:min-h-10 sm:w-auto"
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="min-h-11 w-full cursor-pointer sm:min-h-10 sm:w-auto"
            >
              Terapkan
            </Button>
          </div>
          {heatmapRangeError ? (
            <p
              id="activity-range-error"
              role="alert"
              className="text-xs font-medium text-destructive-strong sm:col-span-3"
            >
              {heatmapRangeError}
            </p>
          ) : null}
        </form>
      ) : null}

      <div className="rounded-xl border border-border bg-surface p-3.5 sm:p-4">
        <StudyHeatmap
          days={heatmapDays}
          todayKey={todayKey}
          onSelectDay={onSelectDay}
        />
      </div>
    </section>
  )
}