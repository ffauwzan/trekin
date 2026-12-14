"use client"

import { useMemo, useState } from "react"
import {
  BookOpen,
  Calculator,
  Compass,
  Languages,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Dialog } from "@/components/ui/dialog"
import { BadgeCard } from "@/components/features/badge-card"
import { BadgeDetail } from "@/components/features/badge-detail"
import {
  EmptyUnlockedIllustration,
  EmptyNearestIllustration,
} from "@/components/features/badge-illustrations"
import {
  badgeFilterLabel,
  filterSubtestBadges,
  type BadgeFilter,
  type SubtestBadge,
} from "@/lib/badge-progress"

const subtestIcons: Record<string, LucideIcon> = {
  PU: Compass,
  PPU: BookOpen,
  PBM: Sparkles,
  PK: Calculator,
  LBI: Languages,
  LBE: Languages,
  PM: Target,
}

type LencanaPanelProps = {
  open: boolean
  onClose: () => void
  subtests: Omit<SubtestBadge, "icon">[]
  unlockedSubtests: number
  pinnedSet: Set<string>
  onTogglePin: (code: string) => void
}

export function LencanaPanel({
  open,
  onClose,
  subtests,
  unlockedSubtests,
  pinnedSet,
  onTogglePin,
}: LencanaPanelProps) {
  const [filter, setFilter] = useState<BadgeFilter>("all")
  const [focusedTabIndex, setFocusedTabIndex] = useState(0)
  const [selectedCode, setSelectedCode] = useState<string | null>(null)

  const badges = useMemo(
    () =>
      subtests.map((badge) => ({
        ...badge,
        icon: subtestIcons[badge.code] ?? Sparkles,
      })),
    [subtests]
  )
  const filtered = filterSubtestBadges(badges, filter)

  const tabs: [BadgeFilter, string][] = [
    ["all", `Semua (${badges.length})`],
    ["unlocked", badgeFilterLabel("unlocked", unlockedSubtests)],
    ["nearest", badgeFilterLabel("nearest", 0)],
  ]

  const emptyUnlocked = filter === "unlocked" && filtered.length === 0
  const emptyNearest = filter === "nearest" && filtered.length === 0

  const selected = selectedCode
    ? badges.find((badge) => badge.code === selectedCode) ?? null
    : null

  const handleClose = () => {
    setSelectedCode(null)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={selected ? selected.badgeTitle : "Lencana subtes"}
      description={
        selected
          ? undefined
          : "Selesaikan sesi fokus untuk membuka lencana."
      }
    >
      {selected ? (
        <BadgeDetail
          badge={selected}
          isPinned={pinnedSet.has(selected.code)}
          onTogglePin={onTogglePin}
          onBack={() => setSelectedCode(null)}
        />
      ) : (
        <div className="space-y-4">
          <div
            role="tablist"
            aria-label="Filter lencana subtes"
            className="flex flex-wrap gap-2"
          >
            {tabs.map(([key, label], index) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                tabIndex={filter === key ? 0 : -1}
                autoFocus={focusedTabIndex === index}
                onClick={() => {
                  setFilter(key)
                  setFocusedTabIndex(index)
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault()
                    setFocusedTabIndex((index + 1) % tabs.length)
                  } else if (event.key === "ArrowLeft") {
                    event.preventDefault()
                    setFocusedTabIndex((index - 1 + tabs.length) % tabs.length)
                  } else if (event.key === " " || event.key === "Enter") {
                    event.preventDefault()
                    setFilter(key)
                    setFocusedTabIndex(index)
                  }
                }}
                className={cn(
                  "min-h-12 rounded-md border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  filter === key
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {emptyUnlocked ? (
            <div
              className="flex flex-col items-center gap-2 text-center"
              role="status"
              aria-live="polite"
            >
              <EmptyUnlockedIllustration />
              <p className="text-sm text-muted-foreground">
                Belum ada lencana yang terbuka. Kumpulkan lebih banyak sesi
                fokus.
              </p>
            </div>
          ) : null}

          {emptyNearest ? (
            <div
              className="flex flex-col items-center gap-2 text-center"
              role="status"
              aria-live="polite"
            >
              <EmptyNearestIllustration />
              <p className="text-sm text-muted-foreground">
                Semua lencana sudah terbuka. Kembali ke filter Semua.
              </p>
            </div>
          ) : null}

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filtered.map((badge) => (
              <BadgeCard
                key={badge.code}
                badge={badge}
                isPinnedBadge={pinnedSet.has(badge.code)}
                remaining={Math.max(
                  0,
                  badge.targetSessions - badge.sessionsCompleted
                )}
                onToggleExpand={(code) => setSelectedCode(code)}
                onTogglePin={onTogglePin}
              />
            ))}
          </ul>
        </div>
      )}
    </Dialog>
  )
}
