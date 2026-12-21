import { useMemo, useRef, useState } from "react"
import {
  BookOpen,
  Calculator,
  Compass,
  Languages,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react"
import { BadgeCard } from "@/src/components/features/badge-card"
import { BadgeDetail } from "@/src/components/features/badge-detail"
import {
  EmptyNearestIllustration,
  EmptyUnlockedIllustration,
} from "@/src/components/features/badge-illustrations"
import { Dialog } from "@/src/components/ui/dialog"
import { SlideDeck } from "@/src/components/ui/slide-deck"
import type { SubtestBadge } from "@/src/lib/badge-progress"
import {
  badgeFilterLabel,
  filterSubtestBadges,
  type BadgeFilter,
} from "@/src/lib/badge-progress"
import { cn } from "@/src/lib/utils"

export const subtestIcons: Record<string, LucideIcon> = {
  PU: Compass,
  PPU: BookOpen,
  PBM: Sparkles,
  PK: Calculator,
  LIP: Languages,
  LBE: Languages,
  PM: Target,
}

type LencanaCatalogProps = {
  subtests: Omit<SubtestBadge, "icon">[]
  unlockedSubtests: number
  pinnedSet: Set<string>
  onTogglePin: (code: string) => void
  selectedCode?: string | null
  onSelectCode?: (code: string | null) => void
}

export function LencanaCatalog({
  subtests,
  unlockedSubtests,
  pinnedSet,
  onTogglePin,
  selectedCode: controlledSelectedCode,
  onSelectCode,
}: LencanaCatalogProps) {
  const [filter, setFilter] = useState<BadgeFilter>("all")
  const [internalSelectedCode, setInternalSelectedCode] = useState<string | null>(
    null
  )
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const selectedCode =
    controlledSelectedCode !== undefined
      ? controlledSelectedCode
      : internalSelectedCode

  const setSelectedCode = (code: string | null) => {
    if (onSelectCode) {
      onSelectCode(code)
    } else {
      setInternalSelectedCode(code)
    }
  }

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

  if (selected) {
    return (
      <BadgeDetail
        badge={selected}
        isPinned={pinnedSet.has(selected.code)}
        onTogglePin={onTogglePin}
        onBack={() => setSelectedCode(null)}
      />
    )
  }

  const filterBar = (
    <div
      role="tablist"
      aria-label="Filter lencana subtes"
      className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-surface-muted p-1"
    >
      {tabs.map(([key, label], index) => (
        <button
          key={key}
          ref={(el) => {
            tabRefs.current[index] = el
          }}
          type="button"
          role="tab"
          aria-selected={filter === key}
          tabIndex={filter === key ? 0 : -1}
          onClick={() => setFilter(key)}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault()
              const nextIndex = (index + 1) % tabs.length
              setFilter(tabs[nextIndex][0])
              tabRefs.current[nextIndex]?.focus()
            } else if (event.key === "ArrowLeft") {
              event.preventDefault()
              const prevIndex = (index - 1 + tabs.length) % tabs.length
              setFilter(tabs[prevIndex][0])
              tabRefs.current[prevIndex]?.focus()
            } else if (event.key === " " || event.key === "Enter") {
              event.preventDefault()
              setFilter(key)
            }
          }}
          className={cn(
            "min-h-9 rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0 sm:px-3",
            filter === key
              ? "bg-surface text-primary shadow-sm ring-1 ring-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )

  return (
    <div className="space-y-3">
      {emptyUnlocked ? (
        <div className="space-y-3">
          {filterBar}
          <div
            className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-background/60 px-4 py-6 text-center"
            role="status"
            aria-live="polite"
          >
            <EmptyUnlockedIllustration />
            <p className="text-sm text-muted-foreground">
              Belum ada lencana yang terbuka. Kumpulkan lebih banyak sesi fokus.
            </p>
          </div>
        </div>
      ) : emptyNearest ? (
        <div className="space-y-3">
          {filterBar}
          <div
            className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-background/60 px-4 py-6 text-center"
            role="status"
            aria-live="polite"
          >
            <EmptyNearestIllustration />
            <p className="text-sm text-muted-foreground">
              Semua lencana sudah terbuka. Kembali ke filter Semua.
            </p>
          </div>
        </div>
      ) : (
        <SlideDeck
          itemCount={filtered.length}
          label="Lencana subtes"
          resetKey={filter}
          headerExtra={filterBar}
        >
          {filtered.map((badge) => (
            <BadgeCard
              key={badge.code}
              badge={badge}
              isPinnedBadge={pinnedSet.has(badge.code)}
              onToggleExpand={(code) => setSelectedCode(code)}
            />
          ))}
        </SlideDeck>
      )}
    </div>
  )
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
  const [selectedCode, setSelectedCode] = useState<string | null>(null)

  const selectedBadge = selectedCode
    ? subtests.find((badge) => badge.code === selectedCode) ?? null
    : null

  const handleClose = () => {
    setSelectedCode(null)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={selectedBadge ? selectedBadge.badgeTitle : "Lencana subtes"}
      description={
        selectedBadge
          ? undefined
          : "Geser kanan-kiri dan ketuk kartu untuk melihat detail atau menyematkan ke Unggulan."
      }
    >
      <LencanaCatalog
        subtests={subtests}
        unlockedSubtests={unlockedSubtests}
        pinnedSet={pinnedSet}
        onTogglePin={onTogglePin}
        selectedCode={selectedCode}
        onSelectCode={setSelectedCode}
      />
    </Dialog>
  )
}

