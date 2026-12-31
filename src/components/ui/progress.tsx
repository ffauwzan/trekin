import { cn } from "@/core/usecases/utils"

type ProgressProps = {
  value: number
  label: string
  className?: string
  tone?: "primary" | "success" | "warning" | "gradient"
}

const tones = {
  primary: "bg-primary-strong",
  success: "bg-success-strong",
  warning: "bg-warning",
  gradient: "bg-gradient-to-r from-emerald-500 to-cyan-500",
}

export function Progress({
  value,
  label,
  className,
  tone = "primary",
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-progress-track",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-[120ms] ease-out motion-reduce:transition-none",
          tones[tone]
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
