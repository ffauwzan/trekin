/**
 * AchievementBadges
 *
 * Renders a horizontal row of small achievement badge chips.
 * Earned badges are highlighted; unearned badges appear muted.
 *
 * Inspired by Sparkle's trophy/badge collection: tangible milestones
 * children (and students) can see accumulate over time.
 *
 * No external dependencies beyond Tailwind utilities and cn().
 */

import type { Achievement } from "@/features/gamification/domain/usecases/achievements"
import { cn } from "@/core/usecases/utils"

type AchievementBadgesProps = {
  badges: Achievement[]
  className?: string
}

export function AchievementBadges({ badges, className }: AchievementBadgesProps) {
  if (badges.length === 0) return null

  return (
    <div
      className={cn("flex flex-wrap gap-2", className)}
      role="list"
      aria-label="Pencapaian belajar"
    >
      {badges.map((badge) => (
        <div
          key={badge.id}
          role="listitem"
          title={badge.description}
          aria-label={
            badge.earned
              ? `${badge.label} — sudah diraih`
              : `${badge.label} — belum diraih: ${badge.description}`
          }
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors select-none",
            badge.earned
              ? "border-primary/20 bg-primary-soft text-primary"
              : "border-border/50 bg-background text-muted-foreground/50 opacity-60"
          )}
        >
          {/* Filled or empty circle indicator */}
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 shrink-0 rounded-full",
              badge.earned ? "bg-primary" : "bg-muted-foreground/30"
            )}
          />
          {badge.label}
        </div>
      ))}
    </div>
  )
}
