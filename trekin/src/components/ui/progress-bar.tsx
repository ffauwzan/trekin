import { cn } from "@/src/lib/utils"

type ProgressBarProps = {
  value: number
  max: number
  label: string
  complete?: boolean
  className?: string
}

export function ProgressBar({
  value,
  max,
  label,
  complete = false,
  className,
}: ProgressBarProps) {
  const safeMax = Math.max(1, max)
  const clamped = Math.min(safeMax, Math.max(0, value))
  const percent = Math.round((clamped / safeMax) * 100)

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full bg-surface-muted ring-1 ring-inset ring-border/70",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
          complete ? "bg-success-strong" : "bg-primary"
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
