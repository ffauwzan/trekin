import { Check, Pin } from "lucide-react"
import type { SubtestBadge } from "@/src/lib/badge-progress"
import { cn } from "@/src/lib/utils"
import { ProgressBar } from "@/src/components/ui/progress-bar"

type BadgeCardProps = {
  badge: SubtestBadge
  isPinnedBadge: boolean
  onToggleExpand: (code: string) => void
}

export function BadgeCard({
  badge,
  isPinnedBadge,
  onToggleExpand,
}: BadgeCardProps) {
  const Icon = badge.icon

  return (
    <button
      type="button"
      onClick={() => onToggleExpand(badge.code)}
      aria-label={`${badge.code} — ${badge.badgeTitle} (${badge.sessionsCompleted}/${badge.targetSessions} sesi). Ketuk untuk detail.`}
      className="group relative flex w-[calc(50%-0.375rem)] shrink-0 snap-start flex-col justify-between rounded-xl border border-border bg-surface p-3.5 text-left transition-[border-color,background-color,transform] duration-150 hover:border-input hover:bg-background/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex w-full items-start justify-between gap-2">
        <span
          className={cn(
            "relative inline-flex size-10 shrink-0 items-center justify-center rounded-xl border",
            badge.unlocked
              ? "border-success-strong/25 bg-success-soft text-success-strong"
              : "border-border bg-background text-primary"
          )}
        >
          <Icon aria-hidden="true" className="size-4.5" />
          {badge.unlocked ? (
            <span className="absolute -right-1 -bottom-1 inline-flex size-4 items-center justify-center rounded-full bg-success-strong text-white ring-2 ring-surface">
              <Check aria-hidden="true" className="size-2.5" />
            </span>
          ) : null}
        </span>

        {isPinnedBadge ? (
          <span
            aria-label="Terpin di Unggulan"
            className="inline-flex size-6 items-center justify-center rounded-md bg-primary-soft text-primary"
          >
            <Pin aria-hidden="true" className="size-3 fill-current" />
          </span>
        ) : null}
      </div>

      <div className="mt-3 w-full space-y-2">
        <div className="flex items-baseline justify-between gap-1.5">
          <span className="font-mono text-sm font-extrabold tracking-tight text-foreground group-hover:text-primary transition-colors">
            {badge.code}
          </span>
          <span
            className={cn(
              "font-mono text-xs font-semibold tabular-nums",
              badge.unlocked ? "text-success-strong" : "text-muted-foreground"
            )}
          >
            {badge.sessionsCompleted}/{badge.targetSessions}
          </span>
        </div>

        <ProgressBar
          value={badge.sessionsCompleted}
          max={badge.targetSessions}
          label={`Progres lencana ${badge.code}`}
          complete={badge.unlocked}
          className="h-1.5"
        />
      </div>
    </button>
  )
}
