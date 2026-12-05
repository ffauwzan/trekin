import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "selected" | "destructive" | "outline"
}

const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants: Record<string, string> = {
      default: "bg-neutral text-foreground border border-transparent",
      selected:
        "bg-primary text-primary-foreground border border-transparent",
      destructive:
        "bg-destructive text-destructive-foreground border border-transparent",
      outline: "text-foreground border border-input bg-background",
    }

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-sm border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          className
        )}
        {...props}
      />
    )
  }
)
Chip.displayName = "Chip"

export { Chip, cn }
