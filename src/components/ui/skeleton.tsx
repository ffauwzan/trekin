import { cn } from "@/core/usecases/utils"

type SkeletonProps = {
  label?: string
  className?: string
}

export function Skeleton({ label, className }: SkeletonProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex min-h-dvh w-full flex-col items-center justify-center gap-4 bg-background px-4 py-10 text-center",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="w-full max-w-sm space-y-3 animate-pulse motion-reduce:animate-none"
      >
        <div className="h-3 w-2/5 rounded-sm bg-muted" />
        <div className="h-9 w-full rounded-md border border-border bg-surface" />
        <div className="h-9 w-4/5 rounded-md border border-border bg-surface" />
      </div>
      {label ? (
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      ) : null}
    </div>
  )
}
