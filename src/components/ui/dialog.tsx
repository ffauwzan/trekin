"use client"

import type { ReactNode } from "react"
import { useEffect, useId, useRef } from "react"
import { X } from "lucide-react"
import { cn } from "@/core/usecases/utils"
import { Button } from "@/components/ui/button"

type DialogProps = {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  variant?: "sheet" | "modal"
  children: ReactNode
  className?: string
}

/**
 * Satu primitive dialog di atas <dialog> native: fokus terkunci di dalam panel,
 * Escape dan klik backdrop menutup, dan tampilannya bottom sheet di layar kecil
 * lalu modal tengah di desktop.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  variant = "sheet",
  children,
  className,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className={cn(
        "dialog-enter fixed inset-0 z-50 m-0 w-full max-w-none overflow-hidden border border-border bg-surface p-0 text-foreground shadow-card backdrop:bg-black/50",
        variant === "sheet"
          ? "mt-auto max-h-[85dvh] rounded-t-xl sm:m-auto sm:max-h-[85vh] sm:max-w-2xl sm:rounded-xl"
          : "m-auto max-h-[85dvh] rounded-xl sm:max-h-[85vh] sm:max-w-2xl",
        className
      )}
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-border bg-surface p-4 sm:p-5">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-balance text-lg font-bold text-foreground"
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="mt-1 text-sm leading-5 text-muted-foreground"
              >
                {description}
              </p>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label={`Tutup ${title.toLowerCase()}`}
            className="-mr-1 -mt-1 shrink-0"
          >
            <X aria-hidden="true" className="size-5" />
          </Button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {children}
        </div>
      </div>
    </dialog>
  )
}
