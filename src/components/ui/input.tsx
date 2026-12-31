import * as React from "react"
import { cn } from "@/core/usecases/utils"

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      "h-12 w-full rounded-md border border-input bg-surface px-4 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:bg-background disabled:text-muted-foreground",
      "aria-[invalid=true]:border-destructive-strong aria-[invalid=true]:ring-destructive-strong",
      className
    )}
    {...props}
  />
))
Input.displayName = "Input"

export { Input }
