import * as React from "react"
import { cn } from "@/core/usecases/utils"

export function FilterChip({
  active,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-12 items-center justify-center rounded-sm border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        active
          ? "border-primary bg-primary-soft text-primary"
          : "border-input bg-surface text-foreground hover:bg-background",
        className
      )}
      {...props}
    />
  )
}
