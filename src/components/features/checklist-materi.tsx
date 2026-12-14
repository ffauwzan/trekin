"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Check,
  CheckCircle2,
  ChevronDown,
  RotateCw,
  Search,
  Star,
} from "lucide-react"
import {
  STATUS_LABEL,
  STATUS_ORDER,
  STORAGE_KEYS,
  SUBTES,
  TOTAL_MATERI,
  type Status,
} from "@/lib/constants"
import { buildSubtesProgress } from "@/lib/dashboard-data"
import { normalizeChecklistProgress } from "@/lib/normalize"
import type {
  ChecklistProgress,
  ChecklistState,
  StudyMaterialSelection,
} from "@/lib/types"
import { MAX_REVIEW_COUNT } from "@/lib/types"
import { useLocalStorageState } from "@/lib/use-local-storage"
import { usePinnedIds } from "@/lib/use-pinned"
import {
  calculateReviewStatus,
  cn,
  getChecklistItemStatus,
  getMasteryLabel,
  localDateKey,
} from "@/lib/utils"
import { normalizeStudyMaterialSelection } from "@/lib/normalize"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Progress } from "@/components/ui/progress"
import { SubtesProgressSummary } from "./checklist-subtes-summary"

type Filter = "all" | Status | "due"

function isReviewDue(item?: ChecklistProgress): boolean {
  if (!item) return false
  if (getChecklistItemStatus(item) !== "dipelajari") return false
  const baseDate = item.tanggalMulai
  if (!baseDate) return true
  return calculateReviewStatus(baseDate, item.reviewCount).isDue
}

function matchesFilter(
  item: ChecklistProgress | undefined,
  filter: Filter
): boolean {
  if (filter === "all") return true
  if (filter === "due") return isReviewDue(item)
  return getChecklistItemStatus(item) === filter
}


function StatusControl({
  value,
  onChange,
}: {
  value: Status
  onChange: (status: Status) => void
}) {
  return (
    <div
      role="group"
      aria-label="Status materi"
      className="grid w-full grid-cols-3 gap-1 rounded-md bg-surface p-1 sm:w-auto sm:min-w-[15rem]"
    >
      {STATUS_ORDER.map((status) => {
        const active = value === status
        return (
          <button
            key={status}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(status)}
            className={cn(
              "inline-flex h-12 min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-sm px-2 text-xs font-semibold transition-[background-color,color,transform] duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
              active &&
                status === "belum" &&
                "bg-destructive-soft text-destructive-strong ring-1 ring-destructive/30",
              active &&
                status === "dipelajari" &&
                "bg-warning-soft text-warning-strong",
              active &&
                status === "paham" &&
                "bg-success-soft text-success-strong",
              !active && "text-muted-foreground hover:bg-background/60"
            )}
          >
            {active ? (
              <Check
                aria-hidden="true"
                className="size-3.5 motion-safe:animate-[check-pop_120ms_ease-out]"
              />
            ) : null}
            {STATUS_LABEL[status]}
          </button>
        )
      })}
    </div>
  )
}

function materiPinId(subtesId: string, index: number) {
  return `${subtesId}:${index}`
}

function goToStudyMaterial(subtesId: string) {
  window.location.hash = `#deep-learning/${subtesId}`
}

function ReviewMeta({
  item,
  text,
  onReview,
}: {
  item?: ChecklistProgress
  text: string
  onReview: () => void
}) {
  if (!item) return null

  const status = getChecklistItemStatus(item)
  if (status === "belum") return null

  if (status === "paham") {
    return (
      <p className="flex items-center gap-1.5 text-xs font-medium text-success-strong">
        <CheckCircle2 aria-hidden="true" className="size-3.5" />
        Yakin (3/3) · 3 pendalaman selesai
      </p>
    )
  }

  const baseDate = item.tanggalMulai
  const review = calculateReviewStatus(baseDate, item.reviewCount)
  const mastery =
    item.reviewCount > 0
      ? getMasteryLabel(item.reviewCount)
      : "Belum ada pendalaman"
  const schedule = !baseDate
    ? "Siap dimulai"
    : review.isDue
      ? review.isOverdue
        ? `Telat ${review.lateDays} hari`
        : "Jatuh tempo hari ini"
      : `Berikutnya H+${review.targetDays}`

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
      <span
        className={cn(
          "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold",
          review.isDue
            ? "bg-warning-soft text-warning-strong"
            : "bg-surface text-muted-foreground"
        )}
      >
        {mastery}
      </span>
      <span
        className={cn(
          "text-[11px] font-medium",
          !baseDate || review.isDue
            ? "text-warning-strong"
            : "text-muted-foreground"
        )}
      >
        {schedule}
      </span>
      {!baseDate || review.isDue ? (
        <Button
          variant="soft"
          size="sm"
          onClick={onReview}
          aria-label={
            baseDate
              ? `Catat review untuk ${text}`
              : `Mulai pendalaman untuk ${text}`
          }
          className="h-11 min-h-11 cursor-pointer rounded-md px-3 text-xs"
        >
          <RotateCw aria-hidden="true" className="size-3.5" />
          {baseDate ? "Review sekarang" : "Mulai pendalaman"}
        </Button>
      ) : null}
    </div>
  )
}

function MateriRow({
  text,
  subtesSingkat,
  item,
  isPinned,
  onTogglePin,
  onStatusChange,
  onReview,
}: {
  text: string
  subtesSingkat?: string
  item?: ChecklistProgress
  isPinned: boolean
  onTogglePin: () => void
  onStatusChange: (next: Status) => void
  onReview: () => void
}) {
  const status = getChecklistItemStatus(item)

  return (
    <li
      className={cn(
        "flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:gap-4",
        isPinned && "-mx-2 rounded-md bg-accent/25 px-2"
      )}
    >
      <div className="flex flex-1 items-start gap-2 sm:items-center">
        <button
          type="button"
          onClick={onTogglePin}
          aria-label={isPinned ? `Hapus prioritas ${text}` : `Tandai prioritas ${text}`}
          aria-pressed={isPinned}
          className="mt-0.5 inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mt-0"
        >
          <Star
            aria-hidden="true"
            className={cn(
              "size-4 transition-colors",
              isPinned ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
            )}
          />
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {subtesSingkat ? (
              <Badge variant="neutral" className="shrink-0 font-mono text-[11px] font-bold">
                {subtesSingkat}
              </Badge>
            ) : null}
            <p className="min-w-0 flex-1 text-sm leading-5 text-foreground">
              {text}
            </p>
          </div>
          <ReviewMeta item={item} text={text} onReview={onReview} />
        </div>
      </div>
      <StatusControl value={status} onChange={onStatusChange} />
    </li>
  )
}

export function ChecklistMateri({
  subtesId,
}: {
  subtesId?: string | null
}) {
  const [progress, setProgress, ready] = useLocalStorageState<ChecklistState>(
    STORAGE_KEYS.checklist,
    {},
    normalizeChecklistProgress
  )
  const [, , , saveStudyMaterialSelection] =
    useLocalStorageState<StudyMaterialSelection | null>(
      STORAGE_KEYS.studyMaterial,
      null,
      normalizeStudyMaterialSelection
    )
  const { isPinned: isMateriPinned, togglePin: toggleMateriPin } = usePinnedIds(
    STORAGE_KEYS.pinnedMateri
  )
  const { isPinned: isSubtesPinned, togglePin: toggleSubtesPin } = usePinnedIds(
    STORAGE_KEYS.pinnedSubtes
  )
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set())
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectionError, setSelectionError] = useState<string | null>(null)

  /* Sorotan sementara pada cell grid yang baru saja diklik. */
  useEffect(() => {
    if (!activeId) return
    const timer = setTimeout(() => setActiveId(null), 1200)
    return () => clearTimeout(timer)
  }, [activeId])

  useEffect(() => {
    if (!ready || !subtesId) return
    if (!SUBTES.some((subtes) => subtes.id === subtesId)) return

    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(`subtes-${subtesId}`)
        ?.scrollIntoView({ block: "start" })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [ready, subtesId])
  const setStatus = (subtesId: string, index: number, status: Status) => {
    setProgress((prev) => {
      const existing = prev[subtesId]?.[index]
      let nextItem: ChecklistProgress
      if (status === "belum") {
        nextItem = {
          status: "belum",
          tanggalMulai: null,
          lastReviewDate: null,
          reviewCount: 0,
        }
      } else if (status === "dipelajari") {
        nextItem = {
          status: "dipelajari",
          tanggalMulai: existing?.tanggalMulai ?? localDateKey(),
          lastReviewDate: existing?.lastReviewDate ?? null,
          reviewCount:
            existing && existing.reviewCount < MAX_REVIEW_COUNT
              ? existing.reviewCount
              : 0,
        }
      } else {
        nextItem = {
          status: "dipelajari",
          tanggalMulai: existing?.tanggalMulai ?? localDateKey(),
          lastReviewDate: localDateKey(),
          reviewCount: MAX_REVIEW_COUNT,
        }
      }
      return {
        ...prev,
        [subtesId]: { ...(prev[subtesId] ?? {}), [index]: nextItem },
      }
    })
  }

  const startReview = (subtesId: string, index: number) => {
    setSelectionError(null)
    if (!saveStudyMaterialSelection({ subtesId, itemIndex: index })) {
      setSelectionError(
        "Target review belum tersimpan. Periksa penyimpanan browser lalu coba lagi."
      )
      return
    }
    goToStudyMaterial(subtesId)
  }

  const counts = useMemo(() => {
    let paham = 0
    let dipelajari = 0
    let due = 0
    let belum = 0
    SUBTES.forEach((subtes) => {
      subtes.items.forEach((_, index) => {
        const item = progress[subtes.id]?.[index]
        const status = getChecklistItemStatus(item)
        if (status === "paham") paham += 1
        else if (status === "dipelajari") {
          dipelajari += 1
          if (isReviewDue(item)) due += 1
        } else belum += 1
      })
    })
    return { paham, dipelajari, due, belum }
  }, [progress])

  const overallPct =
    TOTAL_MATERI === 0 ? 0 : Math.round((counts.paham / TOTAL_MATERI) * 100)

  const subtesProgress = useMemo(() => buildSubtesProgress(progress), [progress])
  const progressById = useMemo(
    () => new Map(subtesProgress.map((row) => [row.id, row])),
    [subtesProgress]
  )

  const openSubtes = (id: string) => {
    setSearch("")
    setFilter("all")
    setOpenIds(new Set([id]))
    setActiveId(id)
    requestAnimationFrame(() => {
      const el = document.getElementById(`subtes-${id}`)
      if (!el) return
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
      el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" })
    })
  }

  const filterOptions: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "Semua", count: TOTAL_MATERI },
    { value: "due", label: "Jatuh tempo", count: counts.due },
    { value: "belum", label: "Belum", count: counts.belum },
    { value: "dipelajari", label: STATUS_LABEL.dipelajari, count: counts.dipelajari },
    { value: "paham", label: STATUS_LABEL.paham, count: counts.paham },
  ]

  const term = search.trim().toLowerCase()
  const forceOpen = term !== "" || filter !== "all"

  const pinnedItems = useMemo(() => {
    const result: {
      subtes: (typeof SUBTES)[number]
      text: string
      index: number
    }[] = []
    SUBTES.forEach((subtes) => {
      const nameMatches = subtes.nama.toLowerCase().includes(term)
      subtes.items.forEach((text, index) => {
        if (!isMateriPinned(materiPinId(subtes.id, index))) return
        const matchesSearch =
          term === "" || nameMatches || text.toLowerCase().includes(term)
        const itemMatches = matchesFilter(
          progress[subtes.id]?.[index],
          filter
        )
        if (matchesSearch && itemMatches) {
          result.push({ subtes, text, index })
        }
      })
    })
    return result
  }, [filter, isMateriPinned, progress, term])

  const groups = useMemo(() => {
    const groupOrder = ["Tes Potensi Skolastik", "Tes Literasi"] as const
    return groupOrder
      .map((group) => {
        const subtesList = SUBTES.filter((subtes) => subtes.grup === group)
          .map((subtes) => {
            const nameMatches = subtes.nama.toLowerCase().includes(term)
            const items = subtes.items
              .map((text, index) => ({ text, index }))
              .filter((item) => {
                const matchesSearch =
                  term === "" ||
                  nameMatches ||
                  item.text.toLowerCase().includes(term)
                const itemMatches = matchesFilter(
                  progress[subtes.id]?.[item.index],
                  filter
                )
                return matchesSearch && itemMatches
              })
              .sort((a, b) => {
                const aPinned = isMateriPinned(materiPinId(subtes.id, a.index))
                  ? 0
                  : 1
                const bPinned = isMateriPinned(materiPinId(subtes.id, b.index))
                  ? 0
                  : 1
                return aPinned - bPinned
              })
            return { subtes, items }
          })
          .filter((entry) => entry.items.length > 0)

        const totalShownItems = subtesList.reduce(
          (sum, entry) => sum + entry.items.length,
          0
        )

        return { group, subtesList, totalShownItems }
      })
      .filter((entry) => entry.subtesList.length > 0)
  }, [filter, isMateriPinned, progress, term])

  const allOpen = openIds.size === SUBTES.length

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => {
      if (prev.size === 1 && prev.has(id)) return new Set()
      return new Set([id])
    })
  }

  const toggleAll = () => {
    setOpenIds(
      allOpen ? new Set() : new Set(SUBTES.map((subtes) => subtes.id))
    )
  }

  if (!ready) {
    return (
      <div className="py-10 text-center" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">
          Menyiapkan checklist materi...
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Mengambil progres belajarmu di perangkat ini.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header Editorial + Progres Menyatu (Tanpa Bento Card) */}
      <header className="space-y-3 border-b border-border pb-4">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-[28px]">
              Checklist Materi SNBT
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              {SUBTES.length} subtes · {counts.paham} dari {TOTAL_MATERI} materi dikuasai
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Klik Review jika masih perlu latihan soal, dan ubah ke Yakin jika sudah lancar mengerjakan tipe soal HOTS.
            </p>
          </div>
          <span className="shrink-0 font-mono text-2xl font-bold leading-none tabular-nums text-foreground sm:text-3xl">
            {overallPct}%
          </span>
        </div>

        <Progress
          value={overallPct}
          label="Progres keseluruhan checklist materi"
        />
      </header>
      {selectionError ? (
        <p className="text-sm font-medium text-destructive-strong" role="alert">
          {selectionError}
        </p>
      ) : null}

      {/* Ringkasan progres 7 subtes (flat, hairline border, tanpa bento) */}
      <SubtesProgressSummary
        rows={subtesProgress}
        isPinned={isSubtesPinned}
        onTogglePin={toggleSubtesPin}
        onSelect={openSubtes}
        activeId={activeId}
        isOpen={(id) => forceOpen || openIds.has(id)}
      />

      {/* Toolbar Search + Unified Filter (Tanpa Kotak) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="cari-materi" className="sr-only">
              Cari topik atau subtes
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="cari-materi"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari materi atau subtes..."
              className="h-12 w-full rounded-full border border-input bg-surface/60 pl-10 pr-4 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {!forceOpen ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleAll}
              className="h-12 shrink-0 rounded-full text-xs"
            >
              {allOpen ? "Lipat semua" : "Buka semua"}
            </Button>
          ) : null}
        </div>

        {/* Filter sekaligus counter status dalam 1 baris (wrap agar tidak terpotong di layar sempit). */}
        <div
          role="group"
          aria-label="Filter materi"
          className="flex flex-wrap gap-1.5"
        >
          {filterOptions.map((option) => {
            const active = filter === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option.value)}
                className={cn(
                  "inline-flex h-12 min-h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                    : "bg-surface/70 text-muted-foreground hover:text-foreground"
                )}
              >
                <span>{option.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-75">
                  {option.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Materi Prioritas */}
      {pinnedItems.length > 0 ? (
        <section aria-labelledby="grup-prioritas" className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="grup-prioritas"
              className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base"
            >
              <Star
                aria-hidden="true"
                className="size-4 fill-yellow-400 text-yellow-400"
              />
              Materi Prioritas
            </h2>
            <span className="text-xs text-muted-foreground">
              {pinnedItems.length} ditandai
            </span>
          </div>
          <ul className="divide-y divide-border border-y border-border">
            {pinnedItems.map(({ subtes, text, index }) => {
              const pinId = materiPinId(subtes.id, index)
              return (
                <MateriRow
                  key={pinId}
                  text={text}
                  subtesSingkat={subtes.singkat}
                  item={progress[subtes.id]?.[index]}
                  isPinned={true}
                  onTogglePin={() => toggleMateriPin(pinId)}
                  onStatusChange={(next) => setStatus(subtes.id, index, next)}
                  onReview={() => startReview(subtes.id, index)}
                />
              )
            })}
          </ul>
        </section>
      ) : null}

      {/* Daftar Subtes (Hairline Accordion) */}
      {groups.length === 0 ? (
        <EmptyState
          icon={<Search aria-hidden="true" className="size-5" />}
          title="Belum ada materi yang cocok"
          description="Coba ganti kata kunci atau tampilkan lagi semua status materi."
          action={
            <Button
              variant="primary"
              onClick={() => {
                setSearch("")
                setFilter("all")
              }}
            >
              Reset filter &amp; pencarian
            </Button>
          }
        />
      ) : (
        groups.map(({ group, subtesList, totalShownItems }) => {
          const groupId =
            group === "Tes Potensi Skolastik" ? "tps" : "tes-literasi"
          return (
            <section key={group} aria-labelledby={`grup-${groupId}`} className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id={`grup-${groupId}`}
                  className="text-sm font-bold text-foreground sm:text-base"
                >
                  {group}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {forceOpen
                    ? `${totalShownItems} materi · ${subtesList.length} subtes`
                    : `${subtesList.length} subtes`}
                </p>
              </div>

              <div className="divide-y divide-border border-y border-border">
                {subtesList.map(({ subtes, items }) => {
                  const row = progressById.get(subtes.id)
                  const statuses = progress[subtes.id] ?? {}
                  const paham = row?.paham ?? 0
                  const isOpen = forceOpen || openIds.has(subtes.id)

                  return (
                    <div
                      key={subtes.id}
                      id={`subtes-${subtes.id}`}
                      className="scroll-mt-20"
                    >
                      <h3>
                        <button
                          type="button"
                          onClick={() => toggleOpen(subtes.id)}
                          aria-expanded={isOpen}
                          aria-controls={`materi-${subtes.id}`}
                          className="flex min-h-12 w-full cursor-pointer items-center gap-3 py-3.5 text-left transition-colors hover:bg-surface/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                        >
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft font-mono text-xs font-bold text-primary">
                            {subtes.singkat}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-foreground sm:text-base leading-snug">
                              {subtes.nama}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground sm:text-sm">
                            {paham}/{subtes.items.length}
                          </span>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "size-4 shrink-0 text-muted-foreground transition-transform",
                              isOpen && "rotate-180"
                            )}
                          />
                        </button>
                      </h3>

                      <div
                        id={`materi-${subtes.id}`}
                        role="region"
                        aria-label={`Butir materi ${subtes.nama}`}
                        hidden={!isOpen}
                      >
                        <ul className="divide-y divide-border/70 border-t border-border/70 pl-1">
                          {items.map(({ text, index }) => {
                            const pinId = materiPinId(subtes.id, index)
                            return (
                              <MateriRow
                                key={index}
                                text={text}
                                item={statuses[index]}
                                isPinned={isMateriPinned(pinId)}
                                onTogglePin={() => toggleMateriPin(pinId)}
                                onStatusChange={(next) =>
                                  setStatus(subtes.id, index, next)
                                }
                                onReview={() => startReview(subtes.id, index)}
                              />
                            )
                          })}
                        </ul>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })
      )}

      <p className="text-xs text-muted-foreground">
        Status otomatis tersimpan di perangkat ini.
      </p>
    </div>
  )
}