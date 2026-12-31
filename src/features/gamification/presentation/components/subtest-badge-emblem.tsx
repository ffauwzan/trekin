"use client"

import { cn } from "@/core/usecases/utils"
import { SUBTEST_BADGE_THEME } from "@/features/gamification/data/models/milestone-theme"
import type { SubtestBadge } from "@/features/gamification/domain/usecases/badge-progress"

type SubtestBadgeEmblemProps = {
  badge: SubtestBadge
  size?: number
  className?: string
}

export function SubtestBadgeEmblem({
  badge,
  size = 48,
  className,
}: SubtestBadgeEmblemProps) {
  const theme = SUBTEST_BADGE_THEME[badge.code]
  const color = theme?.color ?? "#94a3b8"
  const progress = badge.sessionsCompleted / Math.max(1, badge.targetSessions)
  const strokeDashoffset = Math.max(0, 1 - progress) * 100

  return (
    <span
      className={cn("relative inline-flex shrink-0", className)}
      aria-label={badge.badgeTitle}
      aria-busy={!badge.unlocked}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "text-foreground transition-all duration-300",
          badge.unlocked ? `text-[${color}]` : "text-muted-foreground"
        )}
      >
        {/* Hexagon ring track */}
        <path
          d="M12 2 L20 7 L20 17 L12 22 L4 17 L4 7 Z"
          stroke="#2A3330"
          strokeWidth="1.5"
          fill="none"
          className="opacity-40"
        />
        {/* Hexagon progress ring */}
        <path
          d="M12 2 L20 7 L20 17 L12 22 L4 17 L4 7 Z"
          stroke={color}
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="100"
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={cn(
            "transition-all duration-500 ease-out",
            badge.unlocked ? "opacity-100" : "opacity-30"
          )}
        />
        {/* Center filled dot */}
        <circle
          cx="12"
          cy="12"
          r={badge.unlocked ? 3 : 2.5}
          fill={badge.unlocked ? color : "#2A3330"}
          className={cn(
            "transition-all duration-300",
            badge.unlocked ? "animate-badge-pop" : "opacity-50"
          )}
        />
      </svg>
      {badge.unlocked && (
        <span
          className="absolute -inset-px flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <span
            className="relative inline-flex size-4 items-center justify-center rounded-full ring-1 ring-offset-1 ring-offset-surface pointer-events-none"
          />
        </span>
      )}
    </span>
  )
}
