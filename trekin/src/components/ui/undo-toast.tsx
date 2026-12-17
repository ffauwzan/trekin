import { useEffect } from "react"
import { RotateCcw, X } from "lucide-react"

type UndoToastProps = {
  title: string
  description: string
  undoLabel: string
  onUndo: () => void
  onDismiss: () => void
}

export function UndoToast({
  title,
  description,
  undoLabel,
  onUndo,
  onDismiss,
}: UndoToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDismiss()
    }, 6500)
    return () => window.clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-lg sm:left-auto"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-xs leading-4 text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary-soft px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          {undoLabel}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  )
}
