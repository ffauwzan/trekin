import { cn } from "@/core/usecases/utils"

export function ProgressBar({
  value,
  max,
  label,
  complete = false,
  color,
  className,
}: {
  value: number
  max: number
  label: string
  complete?: boolean
  color?: string
  className?: string
}) {
  const percentage = Math.min(100, Math.round((value / Math.max(max, 1)) * 100))

  const barColor = complete
    ? "bg-success-strong"
    : color
      ? `bg-[${color}]`
      : "bg-primary-strong"

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full bg-background ring-1 ring-inset ring-border",
        className
      )}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-300", barColor)}
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}
