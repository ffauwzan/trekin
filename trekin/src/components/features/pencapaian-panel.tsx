import { useCallback, useMemo, useState } from "react"
import {
  Award,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Flame,
  LineChart,
  Target,
  Timer,
  Trophy,
  type LucideIcon,
} from "lucide-react"
import { Dialog } from "@/src/components/ui/dialog"
import { ProgressBar } from "@/src/components/ui/progress-bar"
import type { ProfileStats } from "@/src/lib/profile-stats"
import {
  MILESTONE_THEME,
  formatIdNumber,
  shouldShowPercent,
  type MilestoneCategory,
} from "@/src/lib/milestone-theme"
import { cn } from "@/src/lib/utils"

const categoryIcons: Record<string, LucideIcon> = {
  setup: Target,
  focus: Timer,
  streak: Flame,
  material: BookOpen,
  tryout: LineChart,
  badge: Award,
}

export function PencapaianPanel({
  open,
  onClose,
  milestones,
}: {
  open: boolean
  onClose: () => void
  milestones: ProfileStats["milestones"]
}) {
  const [filter, setFilter] = useState<"aktif" | "tercapai">("aktif")

  const unlocked = milestones.filter((item) => item.unlocked).length
  const total = milestones.length
  const percent = total === 0 ? 0 : Math.round((unlocked / total) * 100)

  const filtered = useMemo(() => {
    if (filter === "tercapai") {
      return milestones.filter((item) => item.unlocked)
    }
    return milestones.filter((item) => !item.unlocked)
  }, [milestones, filter])

  const categoryFor = (id: string): MilestoneCategory => {
    if (id === "target-locked") return "setup"
    if (id.startsWith("deep-") || id === "focus-1000") return "focus"
    if (id.startsWith("streak-")) return "streak"
    if (id.startsWith("materi-")) return "material"
    if (id.startsWith("to-")) return "tryout"
    return "badge"
  }

  const binaryFor = (id: string): boolean => id === "target-locked" || id === "to-eval"

  const themeFor = (category: MilestoneCategory) =>
    MILESTONE_THEME[category] ?? MILESTONE_THEME.focus

  const getIcon = (category: MilestoneCategory) =>
    categoryIcons[category] ?? Trophy

  const handleClose = useCallback(() => {
    onClose()
  }, [onClose])

  const ratioOf = (item: (typeof milestones)[number]) => {
    const target = Number(item.progressLabel.match(/\d+$/)?.[0]) || 1
    const current = Number(item.progressLabel.match(/^(\d+)\//)?.[1]) || 0
    return target === 0 ? 0 : current / target
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Pencapaian"
      description={`${formatIdNumber(unlocked)} dari ${formatIdNumber(total)} pencapaian (${percent}%)`}
    >
      <div
        role="progressbar"
        aria-label={`Progres pencapaian ${unlocked} dari ${total}`}
        aria-valuenow={unlocked}
        aria-valuemin={0}
        aria-valuemax={total}
        className="mb-4 border border-border rounded-lg bg-surface p-3"
      >
        <div className="flex items-baseline justify-between gap-2 mb-1">
          <span className="font-mono font-semibold tabular-nums text-foreground">
            {formatIdNumber(unlocked)}
          </span>
          <span className="text-xs text-muted-foreground">dari</span>
          <span className="font-mono font-semibold tabular-nums text-muted-foreground">
            {formatIdNumber(total)}
          </span>
          <span className="font-mono font-bold tabular-nums text-primary">
            {percent}%
          </span>
        </div>
        <ProgressBar
          value={unlocked}
          max={total}
          label="Progres total pencapaian"
          className="h-1.5"
          color="#38BDF8"
        />
      </div>

      <div role="tablist" aria-label="Filter pencapaian" className="flex gap-1 mb-3">
        {["aktif", "tercapai"].map((key) => {
          const label = key === "aktif" ? "Aktif" : "Tercapai"
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              tabIndex={filter === key ? 0 : -1}
              onClick={() => setFilter(key as "aktif" | "tercapai")}
              className={cn(
                "min-h-10 rounded-md px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filter === key
                  ? "bg-primary-soft text-primary border border-primary/30"
                  : "border-border bg-surface text-muted-foreground hover:bg-background hover:text-foreground"
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      <ul className="divide-y divide-border">
        {filtered.length === 0 ? (
          <li className="flex flex-col items-center gap-2 p-6 text-center">
            {filter === "tercapai" ? (
              <>
                <Award aria-hidden="true" className="size-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Belum ada pencapaian yang terbuka.
                </p>
              </>
            ) : (
              <>
                <Trophy aria-hidden="true" className="size-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Semua pencapaian sudah tercapai. Hebat!
                </p>
              </>
            )}
          </li>
        ) : (
          filtered.map((item) => {
            const category = categoryFor(item.id)
            const theme = themeFor(category)
            const Icon = getIcon(category)
            const isBinary = binaryFor(item.id)
            const showPercent = item.id !== "streak-7" && item.id !== "to-eval"
            const ratio = ratioOf(item)
            return (
              <li key={item.id} className="flex min-w-0 items-start gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  className={cn(
                    "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                    item.unlocked
                      ? `bg-[${theme.bg}] text-[${theme.color}]`
                      : "bg-background text-muted-foreground"
                  )}
                  style={{ backgroundColor: item.unlocked ? theme.bg : undefined }}
                >
                  <Icon aria-hidden="true" className="size-4" style={{ color: theme.color }} />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="text-balance text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {item.criteria}
                  </p>
                  {isBinary ? (
                    <span className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
                      item.unlocked
                        ? "border-success-soft bg-success-soft text-success-strong"
                        : "border-border bg-background text-muted-foreground"
                    )}>
                      {item.unlocked ? "Tercapai" : "Belum"}
                    </span>
                  ) : (
                    <>
                      <div className="flex items-baseline justify-between gap-1.5 mb-1">
                        <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                          {item.progressLabel}
                        </span>
                        {showPercent && (
                          <span className="text-xs text-muted-foreground">
                            · {Math.round(ratio * 100)}%
                          </span>
                        )}
                      </div>
                      <ProgressBar
                        value={Math.round(ratio * 100)}
                        max={100}
                        label={`Progres ${item.title}`}
                        className="h-1.5"
                        color={theme.color}
                      />
                    </>
                  )
                  }
                </div>
              </li>
              )
            })
          )
        }
        </ul>
    </Dialog>
  )
}
