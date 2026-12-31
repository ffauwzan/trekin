import * as React from "react"
import { cn } from "@/core/usecases/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, rows = 3, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    className={cn(
      "w-full resize-y rounded-md border border-input bg-surface px-4 py-3 text-base leading-6 text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:bg-background disabled:text-muted-foreground",
      "aria-[invalid=true]:border-destructive-strong aria-[invalid=true]:ring-destructive-strong",
      className
    )}
    {...props}
  />
))
Textarea.displayName = "Textarea"

export { Textarea }
