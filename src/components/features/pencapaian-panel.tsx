"use client"

import { ChartLine, Flame, Timer, Trophy, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Dialog } from "@/components/ui/dialog"
import type { ProfileStats } from "@/lib/profile-stats"

const milestoneIcons: Record<string, LucideIcon> = {
  "streak-7": Flame,
  "to-eval": ChartLine,
  "deep-15": Timer,
  "all-subtest": Trophy,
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
      <ul className="divide-y divide-border">
        {milestones.map((item) => {
          const Icon = milestoneIcons[item.id] ?? Trophy
          return (
            <li key={item.id} className="flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                  item.unlocked
                    ? "bg-primary-soft text-primary"
                    : "bg-background text-muted-foreground"
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-balance text-sm font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                  {item.criteria}
                </p>
              </div>
              <p
                className={cn(
                  "shrink-0 text-right font-mono text-xs font-semibold tabular-nums",
                  item.unlocked
                    ? "text-success-strong"
                    : "text-muted-foreground"
                )}
              >
                {item.progressLabel}
              </p>
            </li>
          )
        })}
      </ul>
    </Dialog>
  )
}
