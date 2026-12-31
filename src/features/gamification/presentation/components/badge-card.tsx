"use client"

import { Lock, Pin } from "lucide-react"
import { cn } from "@/core/usecases/utils"
import { ProgressBar } from "@/components/ui/progress-bar"
import type { SubtestBadge } from "@/features/gamification/domain/usecases/badge-progress"

type BadgeCardProps = {
  badge: SubtestBadge
  isPinnedBadge: boolean
  remaining: number
  onToggleExpand: (code: string) => void
  onTogglePin: (code: string) => void
}

export function BadgeCard({
  badge,
  isPinnedBadge,
  remaining,
  onToggleExpand,
  onTogglePin,
}: BadgeCardProps) {
  const Icon = badge.icon

  return (
    <li
      className={cn(
        "flex flex-col justify-between rounded-lg border border-border p-4 transition-colors",
        !badge.unlocked && "bg-background/60"
      )}
    >
      {/*
        Tombol buka detail hanya membungkus isi kartu. Tombol pin sengaja
        diletakkan sebagai saudara (bukan di dalam), supaya tidak ada
        <button> bersarang yang memicu hydration error.
      */}
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => onToggleExpand(badge.code)}
        className="w-full rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold tabular-nums text-primary">
            {badge.code}
          </span>
          <span
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-md border border-border",
              badge.unlocked
                ? "bg-background text-primary"
                : "bg-surface text-muted-foreground"
            )}
          >
            {badge.unlocked ? (
              <Icon aria-hidden="true" className="size-4" />
            ) : (
              <Lock
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
            )}
          </span>
        </div>

        <h3 className="mt-2.5 text-sm font-bold text-foreground">
          {badge.badgeTitle}
        </h3>
        <p className="text-xs text-muted-foreground">{badge.name}</p>
      </button>

      <div className="mt-3 space-y-2 border-t border-border pt-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className={
              badge.unlocked
                ? "font-semibold text-success-strong"
                : "text-muted-foreground"
            }
          >
            {badge.unlocked
              ? `Terbuka · ${badge.unlockedAt}`
              : `${remaining} sesi lagi`}
          </span>
          <span className="font-mono font-semibold tabular-nums">
            {badge.sessionsCompleted}/{badge.targetSessions}
          </span>
        </div>
        <ProgressBar
          value={badge.sessionsCompleted}
          max={badge.targetSessions}
          label={`Progres lencana ${badge.name}`}
          complete={badge.unlocked}
        />

        <button
          type="button"
          onClick={() => onTogglePin(badge.code)}
          aria-pressed={isPinnedBadge}
          aria-label={
            isPinnedBadge
              ? `Lepas pin ${badge.badgeTitle}`
              : `Sematkan ${badge.badgeTitle} ke profil`
          }
          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Pin
            aria-hidden="true"
            className={cn(
              "size-4",
              isPinnedBadge
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground"
            )}
          />
          {isPinnedBadge ? "Lepas pin" : "Sematkan ke profil"}
        </button>
      </div>
    </li>
  )
}
