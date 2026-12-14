"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type UndoToastProps = {
  title: string
  description: string
  undoLabel?: string
  regionLabel?: string
  onUndo: () => void
  onDismiss: () => void
}

const UNDO_TIMEOUT_MS = 10_000

export function UndoToast({
  title,
  description,
  undoLabel = "Urungkan",
  regionLabel = "Urungkan tindakan terakhir",
  onUndo,
  onDismiss,
}: UndoToastProps) {
  const undoRef = useRef<HTMLButtonElement>(null)
  const onDismissRef = useRef(onDismiss)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    onDismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    undoRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => {
      onDismissRef.current()
    }, UNDO_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [paused])

  return (
    <Card
      role="region"
      aria-label={regionLabel}
      className="fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-md items-center justify-between gap-3 p-4 shadow-lg sm:left-auto sm:right-6 sm:mx-0 lg:bottom-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        ) {
          setPaused(false)
        }
      }}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <Button
        ref={undoRef}
        variant="soft"
        onClick={onUndo}
        className="shrink-0"
      >
        {undoLabel}
      </Button>
    </Card>
  )
}
