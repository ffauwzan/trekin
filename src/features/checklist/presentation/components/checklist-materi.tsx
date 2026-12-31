"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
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
} from "@/core/config/constants"
import { buildSubtesProgress } from "@/features/overview/domain/usecases/dashboard-data"
import {
  normalizeChecklistProgress,
  normalizeStudyMaterialSelection,
} from "@/core/usecases/normalize"
import type {
  ChecklistProgress,
  ChecklistState,
  StudyMaterialSelection,
} from "@/core/types"
import { MAX_REVIEW_COUNT } from "@/core/types"
import { useLocalStorageState } from "@/core/database/use-local-storage"
import { usePinnedIds } from "@/core/database/use-pinned"
import {
  calculateReviewStatus,
  cn,
  getChecklistItemStatus,
  getMasteryLabel,
  localDateKey,
} from "@/core/usecases/utils"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Progress } from "@/components/ui/progress"
import {
  SubtesProgressSummary,
  type SubtesProgressSummaryRow,
} from "./checklist-subtes-summary"

type Filter = "all" | Status | "due"

interface DueQueueEntry {
  subtesId: string
  subtesSingkat: string
  subtesNama: string
  itemIndex: number
  topicTitle: string
  reviewCount: number
  tanggalMulai: string | null
  lateDays: number
  isOverdue: boolean
}

const TOPIC_PAGE_SIZE = 8

const SUBTES_DESCRIPTION: Record<string, string> = {
  pu: "Logika deduktif, induktif, dan penalaran kuantitatif",
  ppu: "Makna kata, hubungan semantik, frasa, kalimat efektif, dll .",
  pbm: "Ejaan EYD V, tanda baca, kata baku KBBI, konjungsi, serta kepaduan paragraf.",
  pk: "Aritmetika, aljabar, fungsi, geometri, statistika, peluang, dll.",
  lbi: "Pemahaman teks panjang, analisis argumen, sintesis dua teks, dll.",
  lbe: "Main idea, inference, tone, vocabulary in context, dll.",
  pm: "Pemodelan soal cerita nyata, perbandingan, debit, dll.",
}

function isReviewDue(item?: ChecklistProgress): boolean {
  if (!item) return false
  if (getChecklistItemStatus(item) !== "dipelajari") return false
  const baseDate = item.tanggalMulai
  if (!baseDate) return true
  return calculateReviewStatus(baseDate, item.reviewCount).isDue
}

function formatIndonesianDate(dateKey: string | null): string {
  if (!dateKey) return "-"
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey)
  if (!parts) return dateKey
  const date = new Date(
    Number(parts[1]),
    Number(parts[2]) - 1,
    Number(parts[3])
  )
  if (Number.isNaN(date.getTime())) return dateKey
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

function getDaysUntilDue(tanggalMulai: string, targetDays: number): number {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tanggalMulai)
  if (!parts) return 0
  const start = new Date(
    Number(parts[1]),
    Number(parts[2]) - 1,
    Number(parts[3])
  )
  start.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const elapsed = Math.round(
    (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  )
  return Math.max(0, targetDays - elapsed)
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
  pendingYakin = false,
  onChange,
}: {
  value: Status
  pendingYakin?: boolean
  onChange: (status: Status) => void
}) {
  return (
    <div
      role="group"
      aria-label="Status materi"
      className="grid w-full shrink-0 grid-cols-3 gap-1 rounded-lg border border-border bg-surface p-1 sm:w-auto sm:min-w-[15.5rem]"
    >
      {STATUS_ORDER.map((status) => {
        const active = value === status
        const awaitingConfirm = pendingYakin && status === "paham" && !active
        return (
          <button
            key={status}
            type="button"
            aria-pressed={active}
            aria-expanded={status === "paham" && pendingYakin ? true : undefined}
            onClick={() => onChange(status)}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
              active &&
                status === "belum" &&
                "bg-destructive-soft text-destructive-strong ring-1 ring-destructive/25",
              active &&
                status === "dipelajari" &&
                "bg-warning-soft text-warning-strong ring-1 ring-warning/30",
              active &&
                status === "paham" &&
                "bg-success-soft text-success-strong ring-1 ring-success/30",
              awaitingConfirm &&
                "bg-success-soft/75 text-success-strong ring-1 ring-success/35",
              !active &&
                !awaitingConfirm &&
                "text-muted-foreground hover:bg-background/80 hover:text-foreground"
            )}
          >
            {active ? (
              <Check
                aria-hidden="true"
                className="size-3.5 shrink-0 motion-safe:animate-[check-pop_120ms_ease-out]"
              />
            ) : null}
            <span>{STATUS_LABEL[status]}</span>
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
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-success-strong">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />
          <span>Yakin (3/3)</span>
        </span>
        <span aria-hidden="true" className="text-muted-foreground/60">
          ·
        </span>
        <span className="text-muted-foreground">3 pendalaman selesai</span>
        {item.lastReviewDate ? (
          <>
            <span aria-hidden="true" className="text-muted-foreground/60">
              ·
            </span>
            <span className="text-muted-foreground">
              Terakhir {formatIndonesianDate(item.lastReviewDate)}
            </span>
          </>
        ) : null}
      </div>
    )
  }

  const baseDate = item.tanggalMulai
  const review = calculateReviewStatus(baseDate, item.reviewCount)
  const mastery =
    item.reviewCount > 0
      ? getMasteryLabel(item.reviewCount)
      : "Belum ada pendalaman"
  const daysLeft = baseDate
    ? getDaysUntilDue(baseDate, review.targetDays)
    : 0
  const schedule = !baseDate
    ? "Siap dimulai"
    : review.isDue
      ? review.isOverdue
        ? `Telat ${review.lateDays} hari`
        : "Jatuh tempo hari ini"
      : `Berikutnya H+${review.targetDays} (${daysLeft} hari lagi)`

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 pt-0.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-1 font-semibold tabular-nums",
            review.isDue ? "text-warning-strong" : "text-foreground"
          )}
        >
          <CalendarClock aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{mastery}</span>
        </span>
        <span aria-hidden="true" className="text-muted-foreground/60">
          ·
        </span>
        <span
          className={cn(
            "font-medium tabular-nums",
            !baseDate || review.isDue
              ? "text-warning-strong"
              : "text-muted-foreground"
          )}
        >
          {schedule}
        </span>
      </div>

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
          className="min-h-11 px-3 py-1.5 text-xs"
        >
          <RotateCw aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{baseDate ? "Review sekarang" : "Mulai pendalaman"}</span>
        </Button>
      ) : (
        <button
          type="button"
          onClick={onReview}
          className="cursor-pointer text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Latihan lebih awal
        </button>
      )}
    </div>
  )
}

function MateriRow({
  text,
  subtesSingkat,
  item,
  isPinned,
  confirmingYakin,
  onTogglePin,
  onStatusChange,
  onConfirmYakin,
  onCancelYakin,
  onReview,
}: {
  text: string
  subtesSingkat?: string
  item?: ChecklistProgress
  isPinned: boolean
  confirmingYakin: boolean
  onTogglePin: () => void
  onStatusChange: (next: Status) => void
  onConfirmYakin: () => void
  onCancelYakin: () => void
  onReview: () => void
}) {
  const status = getChecklistItemStatus(item)

  return (
    <li
      className={cn(
        "flex flex-col px-4 py-3.5 transition-colors",
        isPinned ? "bg-primary-soft/30" : "hover:bg-surface/45"
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <button
            type="button"
            onClick={onTogglePin}
            aria-label={
              isPinned ? `Hapus prioritas ${text}` : `Tandai prioritas ${text}`
            }
            aria-pressed={isPinned}
            className="-ml-1.5 mt-0.5 inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Star
              aria-hidden="true"
              className={cn(
                "size-4 transition-colors",
                isPinned
                  ? "fill-amber-400 text-amber-500"
                  : "text-muted-foreground/60"
              )}
            />
          </button>

          <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {subtesSingkat ? (
                <>
                  <span className="shrink-0 font-mono text-xs font-semibold text-primary">
                    {subtesSingkat}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-xs text-muted-foreground/60"
                  >
                    ·
                  </span>
                </>
              ) : null}
              <p className="min-w-0 flex-1 text-[15px] font-medium leading-snug text-foreground">
                {text}
              </p>
            </div>
            <ReviewMeta item={item} text={text} onReview={onReview} />
          </div>
        </div>

        <StatusControl
          value={status}
          pendingYakin={confirmingYakin}
          onChange={onStatusChange}
        />
      </div>

      {confirmingYakin ? (
        <div
          role="region"
          aria-label={`Konfirmasi status yakin untuk ${text}`}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              onCancelYakin()
            }
          }}
          className="mt-3 flex flex-col gap-2.5 rounded-lg border border-border bg-surface/85 px-3.5 py-2.5 sm:ml-10 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs font-medium leading-snug text-foreground sm:text-[13px]">
            Apakah kamu yakin sudah memahami materi ini?
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onConfirmYakin}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-success/30 bg-success-soft px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-success-strong transition-colors hover:bg-success/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Ya, paham
            </button>
            <button
              type="button"
              onClick={onCancelYakin}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Batal
            </button>
          </div>
        </div>
      ) : null}
    </li>
  )
}

export function ChecklistMateri({
  subtesId,
}: {
  subtesId?: string | null
}): import("react").JSX.Element {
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
  const [activeSubtesId, setActiveSubtesId] = useState<string>(SUBTES[0].id)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [subtesPageMap, setSubtesPageMap] = useState<Record<string, number>>({})
  const [openSubtesIds, setOpenSubtesIds] = useState<Set<string>>(
    () => new Set()
  )
  const [selectionError, setSelectionError] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [pendingYakinKey, setPendingYakinKey] = useState<string | null>(null)

  const trackSectionRef = useRef<HTMLElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const scrollRafRef = useRef<number | null>(null)
  const isProgrammaticScrollRef = useRef(false)
  const programmaticTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current)
      }
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current)
      }
    }
  }, [])

  const scrollToSubtesPanel = useCallback(
    (id: string, scrollVertical = false) => {
      const track = trackRef.current
      const panel = panelRefs.current[id]
      if (!track || !panel) return

      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      const behavior: ScrollBehavior = reduce ? "auto" : "smooth"

      const targetLeft = Math.max(
        0,
        track.scrollLeft +
          (panel.getBoundingClientRect().left -
            track.getBoundingClientRect().left)
      )

      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current)
      }
      isProgrammaticScrollRef.current = true
      track.classList.remove("snap-x", "snap-mandatory")

      track.scrollTo({
        left: targetLeft,
        behavior,
      })

      programmaticTimerRef.current = window.setTimeout(
        () => {
          isProgrammaticScrollRef.current = false
          track.classList.add("snap-x", "snap-mandatory")
          programmaticTimerRef.current = null
        },
        reduce ? 60 : 250
      )

      if (scrollVertical) {
        trackSectionRef.current?.scrollIntoView({
          block: "nearest",
          behavior,
        })
      }
    },
    []
  )

  useEffect(() => {
    if (!activeId) return
    const timer = window.setTimeout(() => setActiveId(null), 1200)
    return () => window.clearTimeout(timer)
  }, [activeId])

  /* eslint-disable react-hooks/set-state-in-effect -- navigasi ke subtes dari prop memerlukan sinkronisasi state */
  useEffect(() => {
    if (!ready || !subtesId) return
    if (!SUBTES.some((subtes) => subtes.id === subtesId)) return

    setActiveSubtesId(subtesId)
    setActiveId(subtesId)
    setOpenSubtesIds((prev) => {
      if (prev.has(subtesId)) return prev
      const next = new Set(prev)
      next.add(subtesId)
      return next
    })

    const frame = window.requestAnimationFrame(() => {
      scrollToSubtesPanel(subtesId, true)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [ready, scrollToSubtesPanel, subtesId])
  /* eslint-enable react-hooks/set-state-in-effect */

  const setStatus = (targetSubtesId: string, index: number, status: Status) => {
    setProgress((prev) => {
      const existing = prev[targetSubtesId]?.[index]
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
        [targetSubtesId]: { ...(prev[targetSubtesId] ?? {}), [index]: nextItem },
      }
    })
  }

  const startReview = (targetSubtesId: string, index: number) => {
    setSelectionError(null)
    if (!saveStudyMaterialSelection({ subtesId: targetSubtesId, itemIndex: index })) {
      setSelectionError(
        "Target review belum tersimpan. Periksa penyimpanan browser lalu coba lagi."
      )
      return
    }
    goToStudyMaterial(targetSubtesId)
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

  const dueQueue = useMemo<DueQueueEntry[]>(() => {
    const list: DueQueueEntry[] = []
    SUBTES.forEach((subtes) => {
      subtes.items.forEach((topicTitle, itemIndex) => {
        const item = progress[subtes.id]?.[itemIndex]
        if (!item || !isReviewDue(item)) return
        const schedule = calculateReviewStatus(item.tanggalMulai, item.reviewCount)
        list.push({
          subtesId: subtes.id,
          subtesSingkat: subtes.singkat,
          subtesNama: subtes.nama,
          itemIndex,
          topicTitle,
          reviewCount: item.reviewCount,
          tanggalMulai: item.tanggalMulai,
          lateDays: schedule.lateDays,
          isOverdue: schedule.isOverdue,
        })
      })
    })
    return list.sort((a, b) => b.lateDays - a.lateDays)
  }, [progress])

  const dueBySubtes = useMemo(() => {
    const map = new Map<string, number>()
    dueQueue.forEach((entry) => {
      map.set(entry.subtesId, (map.get(entry.subtesId) ?? 0) + 1)
    })
    return map
  }, [dueQueue])

  const overallPct =
    TOTAL_MATERI === 0 ? 0 : Math.round((counts.paham / TOTAL_MATERI) * 100)

  const subtesSummaryRows = useMemo<SubtesProgressSummaryRow[]>(() => {
    return buildSubtesProgress(progress).map((row) => ({
      id: row.id,
      singkat: row.singkat,
      nama: row.nama,
      total: row.total,
      paham: row.paham,
      dipelajari: row.sedang,
      pct: row.pct,
      due: dueBySubtes.get(row.id) ?? 0,
    }))
  }, [dueBySubtes, progress])

  const progressById = useMemo(
    () => new Map(subtesSummaryRows.map((row) => [row.id, row])),
    [subtesSummaryRows]
  )

  const openSubtes = (id: string) => {
    setSearch("")
    setFilter("all")
    setActiveSubtesId(id)
    setActiveId(id)
    setOpenSubtesIds((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
    window.requestAnimationFrame(() => {
      scrollToSubtesPanel(id, true)
    })
  }

  const toggleSubtesOpen = (id: string) => {
    setOpenSubtesIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
    setPendingYakinKey((prev) =>
      prev && prev.startsWith(`subtes:${id}:`) ? null : prev
    )
  }

  const filterOptions: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "Semua", count: TOTAL_MATERI },
    { value: "due", label: "Jatuh tempo", count: counts.due },
    { value: "belum", label: "Belum", count: counts.belum },
    {
      value: "dipelajari",
      label: STATUS_LABEL.dipelajari,
      count: counts.dipelajari,
    },
    { value: "paham", label: STATUS_LABEL.paham, count: counts.paham },
  ]

  const term = search.trim().toLowerCase()
  const forceExpand = term !== "" || filter !== "all"

  const pinnedItems = useMemo(() => {
    const result: {
      subtes: (typeof SUBTES)[number]
      text: string
      index: number
    }[] = []
    SUBTES.forEach((subtes) => {
      const nameMatches =
        subtes.nama.toLowerCase().includes(term) ||
        subtes.singkat.toLowerCase().includes(term)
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

  const visibleSubtests = useMemo(() => {
    return SUBTES.map((subtes) => {
      const nameMatches =
        subtes.nama.toLowerCase().includes(term) ||
        subtes.singkat.toLowerCase().includes(term)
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
    }).filter((entry) => entry.items.length > 0)
  }, [filter, isMateriPinned, progress, term])

  /* eslint-disable react-hooks/set-state-in-effect -- sinkronisasi subtes aktif saat daftar materi berubah */
  useEffect(() => {
    if (visibleSubtests.length === 0) return
    if (!visibleSubtests.some((entry) => entry.subtes.id === activeSubtesId)) {
      const firstId = visibleSubtests[0].subtes.id
      setActiveSubtesId(firstId)
      window.requestAnimationFrame(() => {
        scrollToSubtesPanel(firstId, false)
      })
    }
  }, [activeSubtesId, scrollToSubtesPanel, visibleSubtests])
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleTrackScroll = () => {
    if (isProgrammaticScrollRef.current) {
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current)
      }
      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false
        trackRef.current?.classList.add("snap-x", "snap-mandatory")
        programmaticTimerRef.current = null
      }, 140)
      return
    }
    if (scrollRafRef.current !== null) {
      window.cancelAnimationFrame(scrollRafRef.current)
    }
    scrollRafRef.current = window.requestAnimationFrame(() => {
      const track = trackRef.current
      if (!track || visibleSubtests.length === 0) return
      const trackLeft = track.getBoundingClientRect().left
      let closestId = visibleSubtests[0].subtes.id
      let closestDist = Infinity

      for (const entry of visibleSubtests) {
        const panel = panelRefs.current[entry.subtes.id]
        if (!panel) continue
        const dist = Math.abs(panel.getBoundingClientRect().left - trackLeft)
        if (dist < closestDist) {
          closestDist = dist
          closestId = entry.subtes.id
        }
      }
      setActiveSubtesId(closestId)
    })
  }

  const activeSubtesIdx = visibleSubtests.findIndex(
    (entry) => entry.subtes.id === activeSubtesId
  )
  const resolvedSubtesIdx = activeSubtesIdx >= 0 ? activeSubtesIdx : 0
  const activeEntry = visibleSubtests[resolvedSubtesIdx]

  const stepSubtes = (delta: -1 | 1) => {
    if (visibleSubtests.length === 0) return
    const nextIdx = Math.max(
      0,
      Math.min(visibleSubtests.length - 1, resolvedSubtesIdx + delta)
    )
    const nextId = visibleSubtests[nextIdx].subtes.id
    setActiveSubtesId(nextId)
    scrollToSubtesPanel(nextId, false)
  }

  const setSubtesPage = (targetId: string, nextPage: number) => {
    setPendingYakinKey(null)
    setSubtesPageMap((prev) => ({ ...prev, [targetId]: nextPage }))
  }

  const handleStatusSelect = (
    rowKey: string,
    targetSubtesId: string,
    index: number,
    nextStatus: Status
  ) => {
    const existing = progress[targetSubtesId]?.[index]
    const currentStatus = getChecklistItemStatus(existing)
    const completedThreeStages = (existing?.reviewCount ?? 0) >= MAX_REVIEW_COUNT

    if (
      nextStatus === "paham" &&
      currentStatus !== "paham" &&
      !completedThreeStages
    ) {
      setPendingYakinKey(rowKey)
      return
    }

    setPendingYakinKey(null)
    setStatus(targetSubtesId, index, nextStatus)
  }

  const handleResetAll = () => {
    setProgress({})
    setConfirmReset(false)
    setPendingYakinKey(null)
  }

  if (!ready) {
    return (
      <div className="py-16 text-center" role="status" aria-live="polite">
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
    <div className="min-w-0 space-y-8">
      {/* Header Editorial + Progres Keseluruhan */}
      <header className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-balance text-foreground sm:text-[34px] sm:leading-tight">
              Checklist Materi
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              
            </p>
          </div>

          <div className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0">
            <span className="font-mono text-3xl font-semibold leading-none tabular-nums text-foreground sm:text-4xl">
              {overallPct}%
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              penguasaan total
            </span>
          </div>
        </div>

        <Progress
          value={overallPct}
          label="Progres keseluruhan checklist materi"
        />

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:text-sm">
          <span className="font-mono font-medium tabular-nums text-foreground">
            {SUBTES.length} subtes
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            <strong className="font-mono font-semibold text-success-strong">
              {counts.paham}
            </strong>{" "}
            dari {TOTAL_MATERI} materi dikuasai
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            <strong className="font-mono font-semibold text-foreground">
              {counts.dipelajari}
            </strong>{" "}
            sedang pendalaman
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            <strong
              className={cn(
                "font-mono font-semibold",
                counts.due > 0 ? "text-warning-strong" : "text-foreground"
              )}
            >
              {counts.due}
            </strong>{" "}
            jatuh tempo hari ini
          </span>
        </div>
      </header>

      {selectionError ? (
        <p
          className="rounded-lg border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive-strong"
          role="alert"
        >
          {selectionError}
        </p>
      ) : null}

      {/* Ringkasan 7 subtes */}
      <SubtesProgressSummary
        rows={subtesSummaryRows}
        isPinned={isSubtesPinned}
        onTogglePin={toggleSubtesPin}
        onSelect={openSubtes}
        activeId={activeId}
        isOpen={(id) => forceExpand || openSubtesIds.has(id)}
      />

      {/* Tata Letak Dua Kolom Desktop: Checklist Utama + Panel Antrean Review */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {/* Toolbar Search & Filter */}
          <div className="space-y-3">
            <div className="relative min-w-0">
              <label htmlFor="cari-materi" className="sr-only">
                Cari Materi
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="cari-materi"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setSubtesPageMap({})
                }}
                placeholder="Cari topik materi atau nama subtes..."
                className="h-11 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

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
                    onClick={() => {
                      setFilter(option.value)
                      setSubtesPageMap({})
                    }}
                    className={cn(
                      "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-primary/40 bg-primary-soft text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-surface hover:text-foreground"
                    )}
                  >
                    <span>{option.label}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-80">
                      {option.count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Materi Prioritas */}
          {pinnedItems.length > 0 ? (
            <section aria-labelledby="grup-prioritas" className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id="grup-prioritas"
                  className="flex items-center gap-2 text-base font-semibold text-foreground"
                >
                  <Star
                    aria-hidden="true"
                    className="size-4 fill-amber-400 text-amber-500"
                  />
                  <span>Materi Prioritas</span>
                </h2>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {pinnedItems.length} ditandai
                </span>
              </div>

              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
                {pinnedItems.map(({ subtes, text, index }) => {
                  const pinId = materiPinId(subtes.id, index)
                  const rowKey = `priority:${pinId}`
                  return (
                    <MateriRow
                      key={pinId}
                      text={text}
                      subtesSingkat={subtes.singkat}
                      item={progress[subtes.id]?.[index]}
                      isPinned={true}
                      confirmingYakin={pendingYakinKey === rowKey}
                      onTogglePin={() => toggleMateriPin(pinId)}
                      onStatusChange={(next) =>
                        handleStatusSelect(rowKey, subtes.id, index, next)
                      }
                      onConfirmYakin={() => {
                        setStatus(subtes.id, index, "paham")
                        setPendingYakinKey(null)
                      }}
                      onCancelYakin={() => setPendingYakinKey(null)}
                      onReview={() => startReview(subtes.id, index)}
                    />
                  )
                })}
              </ul>
            </section>
          ) : null}

          {/* Jalur Geser Horizontal Scroll-Snap Subtes */}
          {visibleSubtests.length === 0 ? (
            <EmptyState
              icon={<Search aria-hidden="true" className="size-5" />}
              title="Belum ada materi yang cocok"
              description="Coba ganti kata kunci pencarian atau tampilkan kembali seluruh status materi."
              action={
                <Button
                  variant="primary"
                  onClick={() => {
                    setSearch("")
                    setFilter("all")
                    setSubtesPageMap({})
                  }}
                >
                  Reset filter &amp; pencarian
                </Button>
              }
            />
          ) : (
            <section
              ref={trackSectionRef}
              aria-label="Daftar materi per subtes"
              className="min-w-0 space-y-3 scroll-mt-20"
            >
              {/* Bilah Navigasi Horizontal Subtes */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                  {activeEntry ? (
                    <>
                      <span className="font-medium text-foreground">
                        {activeEntry.subtes.grup}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Subtes {resolvedSubtesIdx + 1} dari{" "}
                        {visibleSubtests.length}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-primary">
                        {activeEntry.subtes.singkat}
                      </span>
                    </>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepSubtes(-1)}
                    disabled={resolvedSubtesIdx <= 0}
                    aria-label="Geser ke subtes sebelumnya"
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronLeft aria-hidden="true" className="size-4" />
                    <span className="hidden sm:inline">Subtes seb.</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSubtes(1)}
                    disabled={resolvedSubtesIdx >= visibleSubtests.length - 1}
                    aria-label="Geser ke subtes berikutnya"
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="hidden sm:inline">Subtes ber.</span>
                    <ChevronRight aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>

              {/* Track Scroll-Snap */}
              <div
                ref={trackRef}
                onScroll={handleTrackScroll}
                className="editorial-scroll-x relative flex snap-x snap-mandatory items-start gap-4 overflow-x-auto pb-3"
              >
                {visibleSubtests.map(({ subtes, items }) => {
                  const row = progressById.get(subtes.id)
                  const statuses = progress[subtes.id] ?? {}
                  const paham = row?.paham ?? 0
                  const due = row?.due ?? 0
                  const isExpanded = forceExpand || openSubtesIds.has(subtes.id)

                  const totalPages = Math.max(
                    1,
                    Math.ceil(items.length / TOPIC_PAGE_SIZE)
                  )
                  const rawPage = subtesPageMap[subtes.id] ?? 0
                  const currentPage = Math.min(rawPage, totalPages - 1)
                  const startIdx = currentPage * TOPIC_PAGE_SIZE
                  const visibleItems = items.slice(
                    startIdx,
                    startIdx + TOPIC_PAGE_SIZE
                  )
                  const rangeEnd = Math.min(
                    startIdx + TOPIC_PAGE_SIZE,
                    items.length
                  )

                  return (
                    <div
                      key={subtes.id}
                      id={`subtes-${subtes.id}`}
                      ref={(el) => {
                        panelRefs.current[subtes.id] = el
                      }}
                      className={cn(
                        "flex w-full shrink-0 snap-start flex-col overflow-hidden rounded-xl border bg-background transition-colors duration-200 sm:w-[92%]",
                        activeId === subtes.id
                          ? "border-primary ring-1 ring-primary/30"
                          : "border-border"
                      )}
                    >
                      {/* Header Panel Subtes (Buka-Tutup) */}
                      <button
                        type="button"
                        onClick={() => toggleSubtesOpen(subtes.id)}
                        aria-label={`Buka materi ${subtes.nama}`}
                        aria-expanded={isExpanded}
                        aria-controls={`panel-materi-${subtes.id}`}
                        className={cn(
                          "flex w-full cursor-pointer items-start justify-between gap-4 bg-surface/45 px-5 py-4 text-left transition-colors hover:bg-surface/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                          isExpanded && "border-b border-border"
                        )}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className="font-mono font-semibold text-primary">
                              {subtes.singkat}
                            </span>
                            <span
                              aria-hidden="true"
                              className="text-muted-foreground/60"
                            >
                              ·
                            </span>
                            <span className="text-muted-foreground">
                              {subtes.grup}
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold leading-snug text-foreground">
                            {subtes.nama}
                          </h3>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {SUBTES_DESCRIPTION[subtes.id]}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 pt-0.5">
                          <div className="flex flex-col items-end gap-0.5 text-right">
                            <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                              {paham}/{subtes.items.length}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              yakin
                            </span>
                            {due > 0 ? (
                              <span className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-warning-strong">
                                {due} jatuh tempo
                              </span>
                            ) : null}
                          </div>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </div>
                      </button>

                      {isExpanded ? (
                        <div
                          id={`panel-materi-${subtes.id}`}
                          role="region"
                          aria-label={`Daftar materi ${subtes.nama}`}
                          className="flex flex-1 flex-col"
                        >

                      {/* Daftar 8 Topik per Slide */}
                      <ul className="flex-1 divide-y divide-border/80">
                        {visibleItems.map(({ text, index }) => {
                          const pinId = materiPinId(subtes.id, index)
                          const rowKey = `subtes:${pinId}`
                          return (
                            <MateriRow
                              key={index}
                              text={text}
                              item={statuses[index]}
                              isPinned={isMateriPinned(pinId)}
                              confirmingYakin={pendingYakinKey === rowKey}
                              onTogglePin={() => toggleMateriPin(pinId)}
                              onStatusChange={(next) =>
                                handleStatusSelect(
                                  rowKey,
                                  subtes.id,
                                  index,
                                  next
                                )
                              }
                              onConfirmYakin={() => {
                                setStatus(subtes.id, index, "paham")
                                setPendingYakinKey(null)
                              }}
                              onCancelYakin={() => setPendingYakinKey(null)}
                              onReview={() => startReview(subtes.id, index)}
                            />
                          )
                        })}
                      </ul>

                      {/* Kontrol Paginasi Slide di Dalam Subtes */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/40 px-4 py-3">
                        <p className="font-mono text-xs tabular-nums text-muted-foreground">
                          {totalPages > 1
                            ? `Menampilkan ${startIdx + 1}–${rangeEnd} dari ${items.length} topik · Hal ${currentPage + 1}/${totalPages}`
                            : `Menampilkan semua ${items.length} topik`}
                        </p>

                        {totalPages > 1 ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setSubtesPage(
                                  subtes.id,
                                  Math.max(0, currentPage - 1)
                                )
                              }
                              disabled={currentPage <= 0}
                              aria-label={`Halaman topik sebelumnya pada ${subtes.nama}`}
                              className="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <ChevronLeft
                                aria-hidden="true"
                                className="size-3.5"
                              />
                              <span>Seb.</span>
                            </button>

                            <div className="flex items-center gap-1">
                              {Array.from({ length: totalPages }, (_, pageIdx) => {
                                const activePage = pageIdx === currentPage
                                return (
                                  <button
                                    key={pageIdx}
                                    type="button"
                                    onClick={() =>
                                      setSubtesPage(subtes.id, pageIdx)
                                    }
                                    aria-label={`Halaman ${pageIdx + 1} dari ${totalPages}`}
                                    aria-current={
                                      activePage ? "page" : undefined
                                    }
                                    className={cn(
                                      "inline-flex size-9 cursor-pointer items-center justify-center rounded-md font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                      activePage
                                        ? "border border-primary/40 bg-primary-soft text-primary"
                                        : "border border-border bg-background text-muted-foreground hover:bg-surface hover:text-foreground"
                                    )}
                                  >
                                    {pageIdx + 1}
                                  </button>
                                )
                              })}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setSubtesPage(
                                  subtes.id,
                                  Math.min(totalPages - 1, currentPage + 1)
                                )
                              }
                              disabled={currentPage >= totalPages - 1}
                              aria-label={`Halaman topik berikutnya pada ${subtes.nama}`}
                              className="inline-flex h-9 min-h-9 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span>Ber.</span>
                              <ChevronRight
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            </button>
                          </div>
                        ) : null}
                      </div>
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </div>

        {/* Panel Samping: Antrean Review Hari Ini & Panduan Interval */}
        <aside
          id="antrean-review"
          aria-labelledby="judul-antrean-review"
          className="space-y-4 lg:sticky lg:top-20"
        >
          <div className="rounded-xl border border-border bg-background p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-2 border-b border-border pb-3">
              <h2
                id="judul-antrean-review"
                className="text-base font-semibold text-foreground"
              >
                Antrean Review Hari Ini
              </h2>
              <span className="font-mono text-xs font-semibold tabular-nums text-warning-strong">
                {dueQueue.length} topik
              </span>
            </div>

            {dueQueue.length === 0 ? (
              <div className="py-6 text-center">
                <CheckCircle2
                  aria-hidden="true"
                  className="mx-auto mb-2 size-6 text-success-strong"
                />
                <p className="text-sm font-medium text-foreground">
                  Tidak ada review tertunda
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Ubah topik berstatus Belum menjadi Review untuk menjadwalkan
                  sesi pendalaman berikutnya.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {dueQueue.slice(0, 6).map((entry) => (
                  <li
                    key={`${entry.subtesId}:${entry.itemIndex}`}
                    className="py-3 first:pt-3 last:pb-1"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="font-mono font-semibold text-primary">
                            {entry.subtesSingkat}
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-muted-foreground/60"
                          >
                            ·
                          </span>
                          <span className="font-medium tabular-nums text-warning-strong">
                            {!entry.tanggalMulai
                              ? "Siap dimulai"
                              : entry.isOverdue
                                ? `Telat ${entry.lateDays} hari`
                                : "Jatuh tempo"}
                          </span>
                        </div>
                        <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                          {entry.topicTitle}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          Tahap {entry.reviewCount}/3
                        </p>
                      </div>

                      <Button
                        variant="soft"
                        size="sm"
                        onClick={() =>
                          startReview(entry.subtesId, entry.itemIndex)
                        }
                        aria-label={`Mulai review ${entry.topicTitle}`}
                        className="min-h-11 px-2.5 py-1.5 text-xs"
                      >
                        <span>Review</span>
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {dueQueue.length > 6 ? (
              <button
                type="button"
                onClick={() => setFilter("due")}
                className="mt-3 w-full cursor-pointer border-t border-border pt-3 text-center text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Lihat semua {dueQueue.length} materi jatuh tempo
              </button>
            ) : null}
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-background p-5">
            <h3 className="text-sm font-semibold text-foreground">
              Pola Pengulangan Terjadwal
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Setiap topik yang ditandai{" "}
              <strong className="font-semibold text-foreground">Review</strong>{" "}
              melewati tiga tahap pendalaman aktif sebelum berstatus{" "}
              <strong className="font-semibold text-foreground">
                Yakin (3/3)
              </strong>
              :
            </p>
            <ol className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-baseline justify-between gap-2 border-b border-border/60 pb-1.5">
                <span>Pendalaman 1</span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  H+1 sejak mulai
                </span>
              </li>
              <li className="flex items-baseline justify-between gap-2 border-b border-border/60 pb-1.5">
                <span>Pendalaman 2</span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  H+3 sejak mulai
                </span>
              </li>
              <li className="flex items-baseline justify-between gap-2">
                <span>Pendalaman 3 (Yakin)</span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  H+7 sejak mulai
                </span>
              </li>
            </ol>

            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              <span className="text-[11px] text-muted-foreground">
                Tersimpan otomatis di perangkat ini
              </span>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-destructive-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw aria-hidden="true" className="size-3" />
                  <span>Reset</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="cursor-pointer text-[11px] font-semibold text-destructive-strong hover:underline"
                  >
                    Hapus semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
