import { useState } from "react"
import { ChartLine, Check, Flame, Timer, Trophy, type LucideIcon } from "lucide-react"
import { Dialog } from "@/src/components/ui/dialog"
import { SlideDeck } from "@/src/components/ui/slide-deck"
import type { ProfileStats } from "@/src/lib/profile-stats"
import { cn } from "@/src/lib/utils"

const milestoneIcons: Record<string, LucideIcon> = {
  "streak-7": Flame,
  "to-eval": ChartLine,
  "deep-15": Timer,
  "all-subtest": Trophy,
}

const milestoneShortCodes: Record<string, string> = {
  "streak-7": "7 HARI",
  "to-eval": "TRYOUT",
  "deep-15": "15 SESI",
  "all-subtest": "7 SUBTES",
}

export function PencapaianList({
  milestones,
  slideMode = false,
}: {
  milestones: ProfileStats["milestones"]
  slideMode?: boolean
}) {
  const [activeId, setActiveId] = useState<string | null>(
    milestones[0]?.id ?? null
  )
  const activeMilestone =
    milestones.find((item) => item.id === activeId) ?? milestones[0] ?? null

  if (slideMode) {
    return (
      <div className="space-y-3">
        <SlideDeck
          itemCount={milestones.length}
          label="Pencapaian"
          headerExtra={
            <p className="text-xs text-muted-foreground">
              Geser & ketuk kartu untuk detail
            </p>
          }
        >
          {milestones.map((item) => {
            const Icon = milestoneIcons[item.id] ?? Trophy
            const shortCode = milestoneShortCodes[item.id] ?? item.id
            const selected = activeMilestone?.id === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                aria-label={`${item.title} (${item.progressLabel})`}
                aria-pressed={selected}
                className={cn(
                  "flex w-[calc(50%-0.375rem)] shrink-0 snap-start flex-col justify-between rounded-xl border p-3.5 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "border-primary bg-primary-soft/50"
                    : "border-border bg-surface hover:border-input hover:bg-background/60"
                )}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <span
                    className={cn(
                      "relative inline-flex size-10 shrink-0 items-center justify-center rounded-xl border",
                      item.unlocked
                        ? "border-success-strong/25 bg-success-soft text-success-strong"
                        : "border-border bg-background text-muted-foreground"
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4.5" />
                    {item.unlocked ? (
                      <span className="absolute -right-1 -bottom-1 inline-flex size-4 items-center justify-center rounded-full bg-success-strong text-white ring-2 ring-surface">
                        <Check aria-hidden="true" className="size-2.5" />
                      </span>
                    ) : null}
                  </span>
                </div>

                <div className="mt-3 flex w-full items-baseline justify-between gap-1.5">
                  <span className="font-mono text-xs font-extrabold tracking-tight text-foreground">
                    {shortCode}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-xs font-semibold tabular-nums",
                      item.unlocked
                        ? "text-success-strong"
                        : "text-muted-foreground"
                    )}
                  >
                    {item.progressLabel}
                  </span>
                </div>
              </button>
            )
          })}
        </SlideDeck>

        {activeMilestone ? (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/70 px-3.5 py-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h3 className="text-xs font-bold text-foreground sm:text-sm">
                  {activeMilestone.title}
                </h3>
                {activeMilestone.unlocked ? (
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-success-strong">
                    <Check aria-hidden="true" className="size-3" />
                    Tercapai
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                {activeMilestone.criteria}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 font-mono text-xs font-bold tabular-nums",
                activeMilestone.unlocked
                  ? "text-success-strong"
                  : "text-muted-foreground"
              )}
            >
              {activeMilestone.progressLabel}
            </span>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border">
      {milestones.map((item) => {
        const Icon = milestoneIcons[item.id] ?? Trophy
        return (
          <li
            key={item.id}
            className="flex min-w-0 items-center gap-3 py-3.5 first:pt-0 last:pb-0"
          >
            <span
              className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-full border",
                item.unlocked
                  ? "border-success-strong/20 bg-success-soft text-success-strong"
                  : "border-border bg-background text-muted-foreground"
              )}
            >
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h3 className="text-balance text-sm font-semibold text-foreground">
                  {item.title}
                </h3>
                {item.unlocked ? (
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-success-strong">
                    <Check aria-hidden="true" className="size-3" />
                    Tercapai
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                {item.criteria}
              </p>
            </div>
            <p
              className={cn(
                "shrink-0 text-right font-mono text-xs font-semibold tabular-nums",
                item.unlocked ? "text-success-strong" : "text-muted-foreground"
              )}
            >
              {item.progressLabel}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

type PencapaianPanelProps = {
  open: boolean
  onClose: () => void
  milestones: ProfileStats["milestones"]
}

export function PencapaianPanel({
  open,
  onClose,
  milestones,
}: PencapaianPanelProps) {
  const unlocked = milestones.filter((item) => item.unlocked).length

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Pencapaian"
      description={`${unlocked} dari ${milestones.length} pencapaian terbuka.`}
    >
      <PencapaianList milestones={milestones} />
    </Dialog>
  )
}
