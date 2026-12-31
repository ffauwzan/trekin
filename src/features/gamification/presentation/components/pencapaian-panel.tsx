"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Award,
  BookOpen,
  Flame,
  LineChart,
  Target,
  Timer,
  Trophy,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/core/usecases/utils"
import { Dialog } from "@/components/ui/dialog"
import { ProgressBar } from "@/components/ui/progress-bar"
import type { ProfileStats } from "@/features/overview/domain/usecases/profile-stats"
import {
  MILESTONE_THEME,
  formatIdNumber,
  shouldShowPercent,
  type MilestoneCategory,
} from "@/features/gamification/data/models/milestone-theme"

const categoryIcons: Record<string, LucideIcon> = {
  setup: Target,
  focus: Timer,
  streak: Flame,
  material: BookOpen,
  tryout: LineChart,
  badge: Award,
}

type PencapaianPanelProps = {
  open: boolean
  onClose: () => void
  milestones: ProfileStats["milestones"]
  onMilestoneUnlocked?: (milestoneId: string, title: string) => void
}

export function PencapaianPanel({
  open,
  onClose,
  milestones,
  onMilestoneUnlocked,
}: PencapaianPanelProps) {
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

  // "Berikutnya (Paling Dekat)": 1–2 milestone belum tercapai dengan progres tertinggi (>0% diprioritaskan)
  const upcoming = useMemo(() => {
    const notUnlocked = milestones.filter(
      (item) => !item.unlocked && item.progressCurrent > 0
    )
    notUnlocked.sort(
      (a, b) =>
        b.progressCurrent / b.progressTarget -
        a.progressCurrent / a.progressTarget
    )
    return notUnlocked.slice(0, 2)
  }, [milestones])

  const themeFor = (category: MilestoneCategory) =>
    MILESTONE_THEME[category] ?? MILESTONE_THEME.focus

  const handleClose = useCallback(() => {
    onClose()
  }, [onClose])

  const getIcon = (category: MilestoneCategory) =>
    categoryIcons[category] ?? Trophy

  /* Deteksi unlock baru di dalam panel untuk memicu callback toast
   * dan animasi pop pada kartu tanpa membaca ref saat render. */
  const prevUnlockedIds = useRef<Set<string>>(new Set())
  const [recentlyUnlocked, setRecentlyUnlocked] = useState<Set<string>>(() => new Set())
  useEffect(() => {
    const currentIds = new Set(milestones.filter((m) => m.unlocked).map((m) => m.id))
    const prevIds = prevUnlockedIds.current

    if (prevIds.size === 0) {
      prevUnlockedIds.current = currentIds
      return
    }

    const newlyUnlocked = [...currentIds].filter((id) => !prevIds.has(id))
    if (newlyUnlocked.length > 0) {
      if (onMilestoneUnlocked) {
        const first = newlyUnlocked[0]
        const m = milestones.find((x) => x.id === first)
        onMilestoneUnlocked(first, m?.title ?? "")
      }
      const timer = setTimeout(() => {
        setRecentlyUnlocked(new Set(newlyUnlocked))
      }, 0)
      prevUnlockedIds.current = currentIds
      return () => clearTimeout(timer)
    }
    prevUnlockedIds.current = currentIds
  }, [milestones, onMilestoneUnlocked])

  const isRecentlyUnlocked = (id: string) => recentlyUnlocked.has(id)

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Pencapaian"
      description={`${formatIdNumber(unlocked)} dari ${formatIdNumber(total)} pencapaian (${percent}%)`}
    >
      {/* Header progres total */}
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

      {/* Tab filter */}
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

      {/* Seksi Berikutnya (Paling Dekat) */}
      {filter === "aktif" && upcoming.length > 0 && (
        <section className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Berikutnya (Paling Dekat)
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {upcoming.map((item) => {
              const category = item.category as MilestoneCategory
              const theme = themeFor(category)
              const Icon = getIcon(category)
              const ratio =
                item.progressTarget === 0
                  ? 0
                  : item.progressCurrent / item.progressTarget
              const showPercent = shouldShowPercent(item.progressTarget)
              const unlockedRecently = isRecentlyUnlocked(item.id)
              return (
                <li
                  key={item.id}
                  className={cn(
                    "flex min-w-0 items-center gap-3 rounded-lg border border-border/50 bg-surface/50 p-3",
                    unlockedRecently && "animate-badge-pop ring-1 ring-[color:var(--ring-color)]"
                  )}
                >
                  <span
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: theme.bg }}
                  >
                    <Icon
                      aria-hidden="true"
                      className="size-4"
                      style={{ color: theme.color }}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-balance text-sm font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.criteria}
                    </p>
                    <div className="mt-1.5 flex items-baseline gap-1.5">
                      <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                        {item.progressCurrent}/{item.progressTarget}
                      </span>
                      {showPercent && (
                        <span className="text-xs text-muted-foreground">
                          · {Math.round(ratio * 100)}%
                        </span>
                      )}
                    </div>
                    <ProgressBar
                      value={item.progressCurrent}
                      max={item.progressTarget}
                      label={`Progres ${item.title}`}
                      className="h-1.5 mt-1"
                      color={theme.color}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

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
            const category = item.category as MilestoneCategory
            const theme = themeFor(category)
            const Icon = getIcon(category)
            const isBinary = item.binary
            const ratio =
              item.progressTarget === 0 ? 0 : item.progressCurrent / item.progressTarget
            const showPercent = shouldShowPercent(item.progressTarget)
            const unlockedRecently = isRecentlyUnlocked(item.id)

            return (
              <li
                key={item.id}
                className={cn(
                  "flex min-w-0 items-start gap-3 py-3 first:pt-0 last:pb-0 transition-all duration-300",
                  unlockedRecently && "animate-badge-pop ring-1 ring-[color:var(--ring-color)]"
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                    item.unlocked
                      ? `bg-[${theme.bg}] text-[${theme.color}]`
                      : "bg-background text-muted-foreground"
                  )}
                  style={{ backgroundColor: item.unlocked ? theme.bg : undefined }}
                >
                  <Icon
                    aria-hidden="true"
                    className="size-4"
                    style={{ color: theme.color }}
                  />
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
                        <span
                          className={cn(
                            "font-mono text-xs font-semibold tabular-nums",
                            item.unlocked ? "text-success-strong" : "text-muted-foreground"
                          )}
                        >
                          {item.progressCurrent}/{item.progressTarget}
                        </span>
                        {showPercent && (
                          <span className="text-xs text-muted-foreground">
                            · {Math.round(ratio * 100)}%
                          </span>
                        )}
                      </div>
                      <ProgressBar
                        value={item.progressCurrent}
                        max={item.progressTarget}
                        label={`Progres ${item.title}`}
                        className="h-1.5"
                        color={theme.color}
                      />
                    </>
                  )}
                </div>
              </li>
            )
          })
        )}
      </ul>
    </Dialog>
  )
}
