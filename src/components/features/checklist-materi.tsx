"use client"

import { useMemo, useState } from "react"
import { Check, ChevronDown, Search } from "lucide-react"
import {
  STATUS_LABEL,
  STATUS_ORDER,
  STORAGE_KEYS,
  SUBTES,
  TOTAL_MATERI,
  type Status,
} from "@/lib/constants"
import { normalizeChecklistProgress } from "@/lib/normalize"
import type { ChecklistProgress } from "@/lib/types"
import { useLocalStorageState } from "@/lib/use-local-storage"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { FilterChip } from "@/components/ui/filter-chip"
import { PageHeader } from "@/components/ui/page-header"
import { Progress } from "@/components/ui/progress"

type Filter = "all" | Status

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "belum", label: "Belum" },
  { value: "sedang", label: "Dipelajari" },
  { value: "paham", label: "Paham" },
]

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
      className="grid w-full grid-cols-3 gap-1 rounded-md bg-background p-1 sm:w-auto sm:min-w-[16rem]"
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
              "inline-flex min-h-12 items-center justify-center gap-1.5 rounded-sm px-2 text-xs font-semibold transition-[background-color,color,transform] duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
              active &&
                status === "belum" &&
                "bg-surface text-foreground ring-1 ring-border",
              active &&
                status === "sedang" &&
                "bg-tertiary-soft text-tertiary-strong",
              active &&
                status === "paham" &&
                "bg-success-soft text-success-strong",
              !active && "text-muted-foreground hover:bg-surface"
            )}
          >
            {active ? (
              <Check
                aria-hidden="true"
                className="size-3.5 motion-safe:animate-[check-pop_120ms_ease-out]"
              />
            ) : null}
            {status === "sedang" ? "Dipelajari" : STATUS_LABEL[status]}
          </button>
        )
      })}
    </div>
  )
}

export function ChecklistMateri() {
  const [progress, setProgress, ready] = useLocalStorageState<ChecklistProgress>(
    STORAGE_KEYS.checklist,
    {},
    normalizeChecklistProgress
  )
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set([SUBTES[0].id])
  )

  const setStatus = (subtesId: string, index: number, status: Status) => {
    setProgress((prev) => ({
      ...prev,
      [subtesId]: { ...(prev[subtesId] ?? {}), [index]: status },
    }))
  }

  const counts = useMemo(() => {
    let paham = 0
    let sedang = 0
    let belum = 0
    SUBTES.forEach((subtes) => {
      subtes.items.forEach((_, index) => {
        const status = progress[subtes.id]?.[index] ?? "belum"
        if (status === "paham") paham += 1
        else if (status === "sedang") sedang += 1
        else belum += 1
      })
    })
    return { paham, sedang, belum }
  }, [progress])

  const overallPct =
    TOTAL_MATERI === 0 ? 0 : Math.round((counts.paham / TOTAL_MATERI) * 100)

  const term = search.trim().toLowerCase()
  const forceOpen = term !== "" || filter !== "all"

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
                const status = progress[subtes.id]?.[item.index] ?? "belum"
                const matchesSearch =
                  term === "" ||
                  nameMatches ||
                  item.text.toLowerCase().includes(term)
                const matchesFilter = filter === "all" || status === filter
                return matchesSearch && matchesFilter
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
  }, [filter, progress, term])

  const allOpen = openIds.size === SUBTES.length

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    setOpenIds(
      allOpen ? new Set() : new Set(SUBTES.map((subtes) => subtes.id))
    )
  }

  if (!ready) {
    return (
      <Card className="p-6" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">
          Menyiapkan checklist materi...
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Mengambil progres belajarmu di perangkat ini.
        </p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Checklist Materi SNBT 2027"
        description={`Pilih status tiap materi sesuai kondisimu sekarang—total ${SUBTES.length} subtes dan ${TOTAL_MATERI} butir materi.`}
      />

      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Progres Keseluruhan
            </p>
            <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-foreground">
              {overallPct}%
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">{counts.paham} paham</Badge>
            <Badge variant="tertiary">{counts.sedang} dipelajari</Badge>
            <Badge variant="neutral">{counts.belum} belum</Badge>
          </div>
        </div>
        <Progress
          value={overallPct}
          label="Progres keseluruhan checklist materi"
          className="mt-4"
        />
        <p className="mt-2 text-xs text-muted-foreground">
          {counts.paham} dari {TOTAL_MATERI} materi sudah kamu kuasai.
        </p>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="cari-materi"
              className="text-sm font-semibold text-foreground"
            >
              Cari topik atau subtes
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="cari-materi"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Misalnya: silogisme, peluang, atau EYD"
                className="h-12 w-full rounded-md border border-input bg-surface pl-11 pr-4 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-foreground/40 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-foreground">
              Filter status
            </p>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter status"
            >
              {FILTERS.map((option) => (
                <FilterChip
                  key={option.value}
                  active={filter === option.value}
                  onClick={() => setFilter(option.value)}
                >
                  {option.label}
                </FilterChip>
              ))}
            </div>
          </div>
        </div>

        {!forceOpen ? (
          <div className="mt-4 flex justify-end">
            <Button variant="ghost" size="sm" onClick={toggleAll}>
              {allOpen ? "Lipat semua subtes" : "Buka semua subtes"}
            </Button>
          </div>
        ) : null}
      </Card>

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
            <section key={group} aria-labelledby={`grup-${groupId}`}>
              <div className="mb-3">
                <h2
                  id={`grup-${groupId}`}
                  className="text-base font-bold text-foreground"
                >
                  {group}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {forceOpen
                    ? `Menampilkan ${totalShownItems} materi di ${subtesList.length} subtes`
                    : `Menampilkan ${subtesList.length} subtes`}
                </p>
              </div>

              <div className="space-y-3">
                {subtesList.map(({ subtes, items }) => {
                  const statuses = progress[subtes.id] ?? {}
                  const paham = subtes.items.filter(
                    (_, index) => (statuses[index] ?? "belum") === "paham"
                  ).length
                  const pct = Math.round((paham / subtes.items.length) * 100)
                  const isOpen = forceOpen || openIds.has(subtes.id)

                  return (
                    <Card key={subtes.id} className="overflow-hidden">
                      <h3>
                        <button
                          type="button"
                          onClick={() => toggleOpen(subtes.id)}
                          aria-expanded={isOpen}
                          aria-controls={`materi-${subtes.id}`}
                          className={cn(
                            "flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5",
                            isOpen && "bg-background/60"
                          )}
                        >
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-xs font-bold text-primary">
                            {subtes.singkat}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-foreground sm:text-base">
                              {subtes.nama}
                            </span>
                            <span className="mt-1.5 flex items-center gap-3">
                              <Progress
                                value={pct}
                                label={`Progres ${subtes.nama}`}
                                className="max-w-40"
                              />
                              <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                                {paham}/{subtes.items.length} paham
                                {forceOpen
                                  ? ` · ${items.length} cocok`
                                  : ""}
                              </span>
                            </span>
                          </span>
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "size-5 shrink-0 text-muted-foreground transition-transform",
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
                        <ul className="divide-y divide-border border-t border-border">
                          {items.map(({ text, index }) => {
                            const status = statuses[index] ?? "belum"
                            return (
                              <li
                                key={index}
                                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
                              >
                                <p className="flex-1 text-sm leading-6 text-foreground">
                                  {text}
                                </p>
                                <StatusControl
                                  value={status}
                                  onChange={(next) =>
                                    setStatus(subtes.id, index, next)
                                  }
                                />
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    </Card>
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