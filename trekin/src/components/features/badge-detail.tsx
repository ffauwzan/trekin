import { ArrowLeft, Check, Clock, Pin } from "lucide-react"
import type { SubtestBadge } from "@/src/lib/badge-progress"
import { cn } from "@/src/lib/utils"
import { ProgressBar } from "@/src/components/ui/progress-bar"
import { SUBTEST_BADGE_THEME } from "@/src/lib/milestone-theme"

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
  const theme = SUBTEST_BADGE_THEME[badge.code]
  const color = theme?.color ?? "#94a3b8"
  const remaining = Math.max(0, badge.targetSessions - badge.sessionsCompleted)

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Kembali ke daftar
      </button>

      <div className="rounded-xl border border-border bg-background/60 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "inline-flex size-12 shrink-0 items-center justify-center rounded-xl border",
                badge.unlocked
                  ? `border-[${color}]/25 bg-[${color}]/10 text-[${color}]`
                  : "border-primary/20 bg-primary-soft text-primary"
              )}
            >
              <badge.icon aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                <span className="font-mono font-semibold text-foreground">
                  {badge.code}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{badge.subtestName}</span>
              </p>
              <h3 className="mt-0.5 text-base font-bold text-foreground">
                {badge.badgeTitle}
              </h3>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">
                {badge.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={isPinned}
            onClick={() => onTogglePin(badge.code)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-[background-color,transform,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0",
              isPinned
                ? "border-primary/30 bg-primary-soft text-primary hover:bg-primary-soft-hover"
                : "border-input bg-surface text-foreground shadow-press-sm hover:bg-background active:translate-y-[1px]"
            )}
          >
            <Pin
              aria-hidden="true"
              className={cn("size-3.5", isPinned && "fill-current")}
            />
            {isPinned ? "Terpin di Unggulan" : "Pasang ke Unggulan"}
          </button>
        </div>

        <div className="mt-4 space-y-2 border-t border-border pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">
              Progres sesi fokus subtes
            </span>
            <span className="font-mono font-bold tabular-nums text-foreground">
              {badge.sessionsCompleted} / {badge.targetSessions} sesi
            </span>
          </div>
          <ProgressBar
            value={badge.sessionsCompleted}
            max={badge.targetSessions}
            label={`Detail progres ${badge.badgeTitle}`}
            complete={badge.unlocked}
            color={color}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
              <Clock aria-hidden="true" className="size-3.5 text-primary" />
              Total durasi:{" "}
              <strong className="font-mono tabular-nums text-foreground">
                {badge.focusMinutes} mnt
              </strong>
            </span>

            {badge.unlocked ? (
              <span className="inline-flex items-center gap-1 font-semibold text-success-strong">
                <Check aria-hidden="true" className="size-3.5" />
                Lencana sudah terbuka
              </span>
            ) : (
              <span className="font-medium text-muted-foreground">
                Selesaikan {remaining} sesi lagi untuk membuka lencana
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
