import { cn } from "@/lib/utils"

export function ProgressBar({
  value,
  max,
  label,
  complete = false,
}: {
  value: number
  max: number
  label: string
  complete?: boolean
}) {
  const percentage = Math.min(100, Math.round((value / Math.max(max, 1)) * 100))

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-2.5 w-full overflow-hidden rounded-full bg-background ring-1 ring-inset ring-border"
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-300",
          complete ? "bg-success-strong" : "bg-primary-strong"
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}
