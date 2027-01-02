import type { ReactNode } from "react"
import { cn } from "@/core/usecases/utils"

export type RoadmapItemTone = "primary" | "success" | "warning" | "muted"

export interface RoadmapStageItem {
  id: string
  title: string
  subtitle?: string
  meta?: ReactNode
  badge?: ReactNode
  action?: ReactNode
  tone?: RoadmapItemTone
}

export interface RoadmapStageHighlight {
  label: string
  title: string
  description?: string
  action?: ReactNode
  onClick?: () => void
}

export interface SegmentedProgressProps {
  current: number
  total: number
  label: string
  maxSegments?: number
  className?: string
}

export function SegmentedProgress({
  current,
  total,
  label,
  maxSegments = 10,
  className,
}: SegmentedProgressProps) {
  const safeTotal = Math.max(total, 1)
  const clamped = Math.max(0, Math.min(current, safeTotal))
  const percentage = Math.round((clamped / safeTotal) * 100)

  if (safeTotal > maxSegments) {
    return (
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={clamped}
        className={cn(
          "h-1.5 w-full overflow-hidden rounded-full bg-progress-track",
          className
        )}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-150 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    )
  }

  const segments = Array.from({ length: safeTotal }, (_, index) => index < clamped)

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-valuenow={clamped}
      className={cn("flex w-full items-center gap-1.5", className)}
    >
      {segments.map((filled, idx) => (
        <span
          key={idx}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors duration-150",
            filled ? "bg-primary" : "bg-progress-track"
          )}
        />
      ))}
    </div>
  )
}

function accentBarClass(tone: RoadmapItemTone | undefined): string {
  switch (tone) {
    case "success":
      return "before:bg-success"
    case "warning":
      return "before:bg-warning"
    case "muted":
      return "before:bg-border-strong"
    case "primary":
    default:
      return "before:bg-primary"
  }
}

export interface RoadmapStageCardProps {
  headingId?: string
  stageLabel: string
  title: string
  description?: string
  headerAction?: ReactNode
  items: RoadmapStageItem[]
  highlight?: RoadmapStageHighlight
  progress?: {
    current: number
    total: number
    label: string
  }
  className?: string
}

export function RoadmapStageCard({
  headingId,
  stageLabel,
  title,
  description,
  headerAction,
  items,
  highlight,
  progress,
  className,
}: RoadmapStageCardProps) {
  const highlightContent = highlight ? (
    <>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
          {highlight.label}
        </p>
        <p className="mt-1 text-base font-bold text-foreground">
          {highlight.title}
        </p>
        {highlight.description ? (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {highlight.description}
          </p>
        ) : null}
      </div>
      {highlight.action ? <div className="shrink-0">{highlight.action}</div> : null}
    </>
  ) : null

  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        "roadmap-stage-surface relative overflow-hidden rounded-xl border border-border p-4 shadow-[var(--shadow-card)] sm:p-6",
        className
      )}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center rounded-full bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white dark:text-[#111315]">
            {stageLabel}
          </span>
          <h2
            id={headingId}
            className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            {title}
          </h2>
          {description ? (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
      </header>

      {items.length > 0 && (
        <ul className="mt-5 grid grid-cols-1 gap-2.5">
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                "relative flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-surface p-3.5 pl-5 shadow-[var(--shadow-card)] transition-colors before:absolute before:inset-y-0 before:left-0 before:w-1.5 hover:border-border-strong sm:flex-row sm:items-center sm:p-4 sm:pl-5",
                accentBarClass(item.tone)
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-foreground sm:text-base">
                    {item.title}
                  </h3>
                  {item.badge}
                </div>
                {item.subtitle ? (
                  <p
                    className="mt-0.5 text-xs text-muted-foreground sm:text-sm"
                    title={item.subtitle}
                  >
                    {item.subtitle}
                  </p>
                ) : null}
                {item.meta ? <div className="mt-1.5">{item.meta}</div> : null}
              </div>
              {item.action ? (
                <div className="flex shrink-0 items-center">{item.action}</div>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {highlight && highlightContent && (
        highlight.onClick ? (
          <button
            type="button"
            onClick={highlight.onClick}
            className="mt-5 flex min-h-12 w-full flex-col gap-3 rounded-xl border border-dashed border-primary/70 bg-primary-soft/50 p-4 text-left transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-primary-soft/30 dark:hover:bg-primary-soft/50 sm:flex-row sm:items-center sm:justify-between"
          >
            {highlightContent}
          </button>
        ) : (
          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-dashed border-primary/70 bg-primary-soft/50 p-4 dark:bg-primary-soft/30 sm:flex-row sm:items-center sm:justify-between">
            {highlightContent}
          </div>
        )
      )}

      {progress ? (
        <div className="mt-5">
          <SegmentedProgress
            current={progress.current}
            total={progress.total}
            label={progress.label}
          />
        </div>
      ) : null}
    </article>
  )
}
