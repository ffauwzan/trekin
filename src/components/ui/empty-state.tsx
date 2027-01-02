import type { ReactNode } from "react"
import { cn } from "@/core/usecases/utils"

type EmptyStateProps = {
  title: string
  description: string
  icon?: ReactNode
  illustration?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({
  title,
  description,
  icon,
  illustration,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl border border-dashed border-border-strong bg-gradient-to-b from-primary/5 via-background to-background px-4 py-7 text-center sm:px-6 sm:py-9",
        className
      )}
    >
      {illustration ? (
        <div className="mb-4" aria-hidden="true">
          {illustration}
        </div>
      ) : icon ? (
        <span className="mb-4 flex size-12 items-center justify-center rounded-sm bg-primary-soft text-primary">
          {icon}
        </span>
      ) : null}
      <h3 className="text-base font-bold text-foreground">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
