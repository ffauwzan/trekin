"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AppLink } from "@/components/ui/app-link"
import { ChevronRight, type LucideIcon } from "lucide-react"
import { cn } from "@/core/usecases/utils"
import { Dialog } from "@/components/ui/dialog"
import { SubtestBadgeEmblem } from "@/features/gamification/presentation/components/subtest-badge-emblem"
import { ProgressBar } from "@/components/ui/progress-bar"
import {
  filterSubtestBadges,
  type BadgeFilter,
  type SubtestBadge,
} from "@/features/gamification/domain/usecases/badge-progress"
import { SUBTEST_BADGE_THEME } from "@/features/gamification/data/models/milestone-theme"

const subtestIcons: Record<string, LucideIcon> = {
  PU: ChevronRight,
  PPU: ChevronRight,
  PBM: ChevronRight,
  PK: ChevronRight,
  LIP: ChevronRight,
  LBE: ChevronRight,
  PM: ChevronRight,
}

type LencanaPanelProps = {
  open: boolean
  onClose: () => void
  subtests: Omit<SubtestBadge, "icon">[]
  unlockedSubtests: number
  pinnedSet: Set<string>
  onTogglePin: (code: string) => void
  onStartSession?: (code: string) => void
  initialFilter?: BadgeFilter
  onBadgeUnlocked?: (badgeCode: string, badgeTitle: string) => void
}

export function LencanaPanel({
  open,
  onClose,
  subtests,
  pinnedSet,
  onTogglePin,
  onStartSession,
  initialFilter = "all",
  onBadgeUnlocked,
}: LencanaPanelProps) {
  const [filter, setFilter] = useState<BadgeFilter>(initialFilter)
  const [selectedCode, setSelectedCode] = useState<string | null>(null)

  const badges = useMemo(
    () =>
      subtests.map((badge) => ({
        ...badge,
        icon: subtestIcons[badge.code],
      })),
    [subtests]
  )
  const filtered = filterSubtestBadges(badges, filter)

  const unlockedCount = badges.filter((b) => b.unlocked).length
  const nearestCount = badges.filter((b) => !b.unlocked && b.sessionsCompleted > 0).length

  const tabs: [BadgeFilter, string][] = [
    ["all", `Semua (${badges.length})`],
    ["unlocked", `Terbuka (${unlockedCount})`],
    ["nearest", `Hampir (${nearestCount})`],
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

  /* Deteksi unlock badge baru di dalam panel untuk memicu callback toast
   * dan animasi pop pada kartu tanpa membaca ref saat render. */
  const prevUnlockedCodes = useRef<Set<string>>(new Set())
  const [recentlyUnlocked, setRecentlyUnlocked] = useState<Set<string>>(() => new Set())
  useEffect(() => {
    const currentCodes = new Set(
      subtests.filter((s) => s.unlocked).map((s) => s.code)
    )
    const prevCodes = prevUnlockedCodes.current

    if (prevCodes.size === 0) {
      prevUnlockedCodes.current = currentCodes
      return
    }

    const newlyUnlocked = [...currentCodes].filter(
      (code) => !prevCodes.has(code)
    )
    if (newlyUnlocked.length > 0) {
      if (onBadgeUnlocked) {
        const first = newlyUnlocked[0]
        const b = subtests.find((x) => x.code === first)
        onBadgeUnlocked(first, b?.badgeTitle ?? "")
      }
      const timer = setTimeout(() => {
        setRecentlyUnlocked(new Set(newlyUnlocked))
      }, 0)
      prevUnlockedCodes.current = currentCodes
      return () => clearTimeout(timer)
    }
    prevUnlockedCodes.current = currentCodes
  }, [subtests, onBadgeUnlocked])

  const isRecentlyUnlocked = (code: string) => recentlyUnlocked.has(code)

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
        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3 text-center">
            <SubtestBadgeEmblem badge={selected} size={64} />
            <h3 className="text-balance text-xl font-bold text-foreground">
              {selected.badgeTitle}
            </h3>
            <p className="text-sm text-muted-foreground">{selected.name}</p>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-muted-foreground">Status</dt>
              <dd
                className={cn(
                  "font-semibold",
                  selected.unlocked ? "text-success-strong" : "text-muted-foreground"
                )}
              >
                {selected.unlocked ? `Terbuka` : "Belum terbuka"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-muted-foreground">Sesi</dt>
              <dd className="font-mono font-semibold tabular-nums text-foreground">
                {selected.sessionsCompleted} / {selected.targetSessions}
              </dd>
            </div>
          </dl>
          <ProgressBar
            value={selected.sessionsCompleted}
            max={selected.targetSessions}
            label={`Progres lencana ${selected.name}`}
            color={SUBTEST_BADGE_THEME[selected.code]?.color}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setSelectedCode(null)}
              className="inline-flex min-h-11 w-full justify-center rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1"
            >
              Kembali ke daftar
            </button>
            {selected.unlocked && (
              <button
                type="button"
                onClick={() => onTogglePin(selected.code)}
                aria-pressed={pinnedSet.has(selected.code)}
                aria-label={
                  pinnedSet.has(selected.code)
                    ? `Lepas pin ${selected.badgeTitle}`
                    : `Pasang ${selected.badgeTitle} ke profil`
                }
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1"
              >
                {pinnedSet.has(selected.code) ? "Lepas pin" : "Pasang"}
              </button>
            )}
            {!selected.unlocked && onStartSession && (
              <AppLink
                href="/today"
                prefetch={false}
                className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1"
              >
                <ChevronRight aria-hidden="true" className="size-4" />
                Mulai sesi
              </AppLink>
            )}
          </div>
        </div>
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
                autoFocus={index === 0}
                onClick={() => {
                  setFilter(key)
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault()
                  } else if (event.key === "ArrowLeft") {
                    event.preventDefault()
                  } else if (event.key === " " || event.key === "Enter") {
                    event.preventDefault()
                    setFilter(key)
                  }
                }}
                className={cn(
                  "min-h-11 rounded-md border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
              <p className="text-sm text-muted-foreground">
                Semua lencana sudah terbuka. Kembali ke filter Semua.
              </p>
            </div>
          ) : null}

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filtered.map((badge) => {
              const theme = SUBTEST_BADGE_THEME[badge.code]
              const color = theme?.color ?? "#94a3b8"
              return (
                <li key={badge.code}>
                  <BadgeCard
                    badge={badge}
                    isPinnedBadge={pinnedSet.has(badge.code)}
                    color={color}
                    onTogglePin={onTogglePin}
                    onStartSession={onStartSession}
                    isRecentlyUnlocked={isRecentlyUnlocked(badge.code)}
                  />
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </Dialog>
  )
}

type BadgeCardProps = {
  badge: SubtestBadge
  isPinnedBadge: boolean
  color: string
  onTogglePin: (code: string) => void
  onStartSession?: (code: string) => void
  isRecentlyUnlocked?: boolean
}

function BadgeCard({
  badge,
  isPinnedBadge,
  color,
  onTogglePin,
  onStartSession,
  isRecentlyUnlocked = false,
}: BadgeCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border p-3 transition-all duration-300",
        badge.unlocked
          ? `border-[${color}]/50 bg-surface`
          : "border-border bg-background/60",
        isRecentlyUnlocked && "animate-badge-pop ring-1 ring-[color:var(--ring-color)]"
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <SubtestBadgeEmblem badge={badge} size={40} />
        <span
          className={cn(
            "inline-flex size-7 shrink-0 items-center justify-center rounded-full",
            badge.unlocked ? `bg-[${color}]/10 text-[${color}]` : "text-muted-foreground"
          )}
          style={{ backgroundColor: badge.unlocked ? `${color}1a` : undefined }}
        >
          {badge.unlocked ? (
            <span className="size-3.5 fill-current" />
          ) : null}
        </span>
      </div>
      <h3 className="text-balance text-sm font-bold text-foreground mb-1">
        {badge.badgeTitle}
      </h3>
      <p className="text-xs text-muted-foreground mb-3">{badge.name}</p>

      <div className="flex items-baseline justify-between gap-1 mb-3">
        <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
          {badge.sessionsCompleted}/{badge.targetSessions} sesi
        </span>
      </div>

      {!badge.unlocked ? (
        <div className="space-y-2">
          <ProgressBar
            value={badge.sessionsCompleted}
            max={badge.targetSessions}
            label={`Progres lencana ${badge.name}`}
            color={color}
            className="h-1.5"
          />
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
              {badge.sessionsCompleted}/{badge.targetSessions} sesi
            </span>
          </div>
          <button
            type="button"
            onClick={() => onStartSession?.(badge.code)}
            aria-label={`Mulai sesi ${badge.badgeTitle}`}
            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Mulai sesi
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onTogglePin(badge.code)}
          aria-pressed={isPinnedBadge}
          aria-label={
            isPinnedBadge
              ? `Lepas pin ${badge.badgeTitle}`
              : `Pasang ${badge.badgeTitle} ke profil`
          }
          className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isPinnedBadge ? "Lepas pin" : "Pasang"}
        </button>
      )}
    </div>
  )
}
