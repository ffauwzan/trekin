import * as React from "react"
import { cn } from "@/core/usecases/utils"

type BadgeVariant =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "tertiary"

const variants: Record<BadgeVariant, string> = {
  neutral: "border border-border bg-background text-muted-foreground",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success-strong",
  warning: "bg-warning-soft text-warning-strong",
  danger: "bg-destructive-soft text-destructive-strong",
  tertiary: "bg-tertiary-soft text-tertiary-strong",
}

export function Badge({
  variant = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-3 py-1 text-xs font-semibold leading-4",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}
