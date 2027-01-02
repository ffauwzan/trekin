import * as React from "react"
import { cn } from "@/core/usecases/utils"

type ButtonVariant =
  | "primary"
  | "secondary"
  | "soft"
  | "ghost"
  | "destructive"
  | "link"
type ButtonSize = "sm" | "md" | "lg" | "icon"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 motion-reduce:transform-none"

const variants: Record<ButtonVariant, string> = {
  primary:
    "border-b-2 border-black/25 bg-primary-strong text-primary-foreground shadow-press hover:bg-primary-hover active:translate-y-[2px] active:scale-[0.985] active:border-b-0 active:bg-primary-active active:shadow-press-sm",
  secondary:
    "border border-input bg-surface text-foreground hover:bg-background active:bg-primary-soft",
  soft: "bg-primary-soft text-primary hover:bg-primary-soft-hover active:bg-primary-soft-hover",
  ghost:
    "text-foreground hover:bg-background active:bg-primary-soft",
  destructive:
    "border border-destructive/30 bg-surface text-destructive-strong hover:bg-destructive-soft active:bg-destructive-soft",
  link: "h-auto min-h-0 rounded-none p-0 text-primary underline-offset-4 hover:underline",
}

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-[44px] h-12 px-4 text-sm",
  md: "min-h-[44px] h-12 px-6 text-sm",
  lg: "min-h-[44px] h-14 px-7 text-base",
  icon: "min-h-[44px] size-12 p-0",
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }

