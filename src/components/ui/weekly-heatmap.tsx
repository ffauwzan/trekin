/**
 * WeeklyHeatmap
 *
 * Renders 7 vertical bars (Mon–Sun) representing daily study minutes.
 * Inspired by Sparkle's weekly progress view: progress you can actually see,
 * day by day. Fully controlled — no internal state, no side effects.
 *
 * Props:
 *   days      — exactly 7 items in chronological order (Mon first),
 *               each with { dateKey: string; label: string; minutes: number }
 *   todayKey  — YYYY-MM-DD string for today; used to highlight the current day
 */

import { cn } from "@/core/usecases/utils"

export type HeatmapDay = {
  dateKey: string
  /** Short day label: "Sen", "Sel", … "Min" */
  label: string
  minutes: number
}

type WeeklyHeatmapProps = {
  days: HeatmapDay[]
  todayKey: string | null
  className?: string
}

export function WeeklyHeatmap({ days, todayKey, className }: WeeklyHeatmapProps) {
  const maxMinutes = Math.max(...days.map((d) => d.minutes), 1)

  return (
    <div
      className={cn("flex items-end justify-between gap-1", className)}
      role="list"
      aria-label="Aktivitas belajar 7 hari terakhir"
    >
      {days.map((day) => {
        const isToday = day.dateKey === todayKey
        const hasActivity = day.minutes > 0
        // Height: min 4px for days with activity, 0 for empty.
        // The tallest bar fills the available height (defined by parent).
        const heightPct = hasActivity
          ? Math.max(10, Math.round((day.minutes / maxMinutes) * 100))
          : 0

        return (
          <div
            key={day.dateKey}
            role="listitem"
            className="flex flex-1 flex-col items-center gap-1.5"
            aria-label={
              hasActivity
                ? `${day.label}: ${day.minutes} menit belajar`
                : `${day.label}: tidak ada sesi`
            }
          >
            {/* Bar container — fixed height so all bars share the same axis */}
            <div className="relative flex h-10 w-full items-end justify-center">
              <div
                aria-hidden="true"
                style={{ height: `${heightPct}%` }}
                className={cn(
                  "w-full min-h-0 rounded-sm transition-all duration-300 motion-reduce:transition-none",
                  hasActivity
                    ? isToday
                      ? "bg-primary"
                      : "bg-primary/50"
                    : "bg-progress-track"
                )}
              />
            </div>

            {/* Day label + today dot */}
            <div className="flex flex-col items-center gap-0.5">
              <span
                className={cn(
                  "text-[10px] font-semibold leading-none tabular-nums",
                  isToday ? "text-primary" : "text-muted-foreground"
                )}
              >
                {day.label}
              </span>
              {/* Today indicator dot */}
              <span
                aria-hidden="true"
                className={cn(
                  "size-1 rounded-full transition-colors",
                  isToday ? "bg-primary" : "bg-transparent"
                )}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
