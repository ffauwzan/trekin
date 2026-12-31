"use client"

import { ArrowLeft, Lock, Pin } from "lucide-react"
import { cn } from "@/core/usecases/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { SubtestBadge } from "@/features/gamification/domain/usecases/badge-progress"

type BadgeDetailProps = {
  badge: SubtestBadge
  isPinned: boolean
  onTogglePin: (code: string) => void
  onBack: () => void
}

export function BadgeDetail({
  badge,
  isPinned,
  onTogglePin,
  onBack,
}: BadgeDetailProps) {
  const Icon = badge.icon
  const pct = Math.round(
    (badge.sessionsCompleted / Math.max(1, badge.targetSessions)) * 100
  )

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Kembali ke daftar
      </Button>

      <div className="flex flex-col items-center gap-3 text-center">
        <span
          className={cn(
            "inline-flex size-16 items-center justify-center rounded-full border border-border",
            badge.unlocked
              ? "bg-primary-soft text-primary"
              : "bg-surface text-muted-foreground"
          )}
        >
          {badge.unlocked ? (
            <Icon aria-hidden="true" className="size-8" />
          ) : (
            <Lock aria-hidden="true" className="size-6" />
          )}
        </span>

        <h3 className="text-balance text-xl font-bold text-foreground">
          {badge.badgeTitle}
        </h3>
        <p className="text-sm text-muted-foreground">{badge.name}</p>
        <p className="font-mono text-xs font-semibold tabular-nums text-primary">
          Kode: {badge.code}
        </p>
      </div>

      <dl className="space-y-3 text-sm">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">Status</dt>
          <dd
            className={cn(
              "font-semibold",
              badge.unlocked ? "text-success-strong" : "text-muted-foreground"
            )}
          >
            {badge.unlocked ? `Terbuka · ${badge.unlockedAt}` : "Belum terbuka"}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">Sesi</dt>
          <dd className="font-mono font-semibold tabular-nums text-foreground">
            {badge.sessionsCompleted} / {badge.targetSessions}
          </dd>
        </div>
      </dl>

      <Progress value={pct} label={`Progres lencana ${badge.name}`} />

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="secondary" onClick={onBack} className="flex-1">
          Tutup detail
        </Button>
        <Button
          variant="soft"
          onClick={() => onTogglePin(badge.code)}
          aria-pressed={isPinned}
          aria-label={
            isPinned
              ? `Lepas pin ${badge.badgeTitle}`
              : `Sematkan ${badge.badgeTitle} ke profil`
          }
          className="flex-1"
        >
          <Pin
            aria-hidden="true"
            className={cn("size-4", isPinned && "fill-current")}
          />
          {isPinned ? "Lepas pin" : "Sematkan ke profil"}
        </Button>
      </div>
    </div>
  )
}
