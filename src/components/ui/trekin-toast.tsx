"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/core/usecases/utils"
import { CheckCircle2 } from "lucide-react"

type TrekinToastProps = {
  open: boolean
  title: string
  description?: string
  onClose: () => void
}

export function TrekinToast({
  open,
  title,
  description,
  onClose,
}: TrekinToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    if (!open) return
    timerRef.current = setTimeout(() => onClose(), 4000)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-x-4 bottom-4 z-50 flex max-w-md flex-col items-center gap-1 sm:bottom-6 sm:flex-row sm:justify-end sm:items-start",
        "animate-badge-pop"
      )}
    >
      <div
        className={cn(
          "flex w-full items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 shadow-card"
        )}
      >
        <CheckCircle2 aria-hidden="true" className="size-5 text-success-strong" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="shrink-0 inline-flex min-h-8 min-w-8 items-center justify-center rounded-md p-1 text-muted-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="sr-only">Tutup</span>
        </button>
      </div>
    </div>
  )
}
