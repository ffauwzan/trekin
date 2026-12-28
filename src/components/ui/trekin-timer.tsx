"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play, RefreshCw, Timer } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SubtestCode } from "@/lib/constants"
import { TrekinToast } from "@/components/ui/trekin-toast"

const DEFAULT_MINUTES = 25

type TrekinTimerProps = {
  defaultMinutes?: number
  subtest?: SubtestCode | null
  onSessionComplete?: (minutes: number) => void
  className?: string
}

export function TrekinTimer({
  defaultMinutes = DEFAULT_MINUTES,
  subtest = null,
  onSessionComplete,
  className,
}: TrekinTimerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(defaultMinutes * 60)
  const [toastOpen, setToastOpen] = useState(false)
  const [sessionMinutes, setSessionMinutes] = useState(0)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const initialMinutesRef = useRef(defaultMinutes)

  const totalSeconds = initialMinutesRef.current * 60

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [])

  // Auto-stop when time reaches 0 and notify parent
  useEffect(() => {
    if (timeLeft <= 0 && isRunning) {
      setIsRunning(false)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      const completedMinutes = Math.round((totalSeconds - timeLeft) / 60)
      setSessionMinutes(completedMinutes)
      setToastOpen(true)
      onSessionComplete?.(completedMinutes)
    }
  }, [timeLeft, isRunning, totalSeconds, onSessionComplete])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
  }

  const start = useCallback(() => {
    if (timeLeft <= 0) return
    setIsRunning(true)
  }, [timeLeft])

  const pause = useCallback(() => {
    setIsRunning(false)
  }, [])

  const reset = useCallback(() => {
    setIsRunning(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setTimeLeft(initialMinutesRef.current * 60)
    setSessionMinutes(0)
    setToastOpen(false)
  }, [])

  const handleToggle = useCallback(() => {
    if (timeLeft <= 0) {
      reset()
      return
    }
    if (isRunning) {
      pause()
    } else {
      start()
    }
  }, [isRunning, timeLeft, pause, start, reset])

  // Tick the timer every second when running
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isRunning, timeLeft])

  const dismissToast = () => {
    setToastOpen(false)
  }

  const progress = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0

  return (
    <div className={cn("space-y-3", className)}>
      {/* Timer trigger button – always visible, clickable */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={isOpen ? "Sembunyikan timer fokus" : "Buka timer fokus"}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Timer
          aria-hidden="true"
          className="size-4 shrink-0 text-primary"
        />
        <span>Timer Fokus {defaultMinutes} Menit</span>
        {isRunning && (
          <span className="text-xs font-medium text-muted-foreground">
            berjalan
          </span>
        )}
      </button>

      {/* Timer panel – opens when trigger is clicked */}
      {isOpen && (
        <div
          className="rounded-xl border border-border bg-surface shadow-card p-4 sm:p-6 animate-badge-pop"
          role="region"
          aria-label="Panel timer fokus"
        >
          <div className="flex flex-col items-center justify-center gap-4">
            <div
              role="timer"
              aria-live="polite"
              aria-label="Sisa waktu timer"
              className="font-mono text-3xl font-bold tabular-nums text-foreground sm:text-5xl"
            >
              {formatTime(timeLeft)}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggle}
                aria-pressed={isRunning}
                aria-label={isRunning ? "Jeda timer" : "Mulai timer"}
                className="min-h-11 size-12 rounded-lg bg-primary-strong text-white shadow-press hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm transition-[background-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {isRunning ? (
                  <Pause className="size-5" aria-hidden="true" />
                ) : (
                  <Play className="size-5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={reset}
                aria-label="Reset timer"
                className="min-h-11 size-12 rounded-lg border border-border bg-surface text-foreground hover:bg-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RefreshCw className="size-5" aria-hidden="true" />
              </button>
            </div>

            {timeLeft > 0 && timeLeft < totalSeconds && (
              <div className="w-full h-1.5 overflow-hidden rounded-full bg-background ring-1 ring-inset ring-border">
                <div
                  className="h-full rounded-full bg-primary-strong transition-[width] duration-1000 ease-linear"
                  style={{ width: `${Math.round(progress)}%` }}
                />
              </div>
            )}

            {isRunning && (
              <p className="text-xs text-muted-foreground">
                Sesi fokus berlangsung. Waktu akan otomatis tersimpan saat selesai.
              </p>
            )}

            {!isRunning && timeLeft <= 0 && (
              <p className="text-xs text-success-strong">
                Selesai! Sesi otomatis tersimpan.
              </p>
            )}
          </div>
        </div>
      )}

      <TrekinToast
        open={toastOpen}
        title="Sesi Fokus Selesai"
        description={
          sessionMinutes > 0
            ? `Kamu telah fokus selama ${sessionMinutes} menit. Sesi telah otomatis tersimpan.`
            : "Waktu timer habis."
        }
        onClose={dismissToast}
      />
    </div>
  )
}
