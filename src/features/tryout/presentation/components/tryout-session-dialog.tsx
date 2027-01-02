"use client"

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ChevronDown, ChevronUp, X } from "lucide-react"
import { SUBTES } from "@/core/config/constants"
import { createId } from "@/core/usecases/id"
import {
  type TargetState,
  type TryoutEntry,
  type TryoutSession,
  type TryoutState,
} from "@/core/types"
import { formatDateId, cn } from "@/core/usecases/utils"
import { evaluateSubtesStatus, round1 } from "@/features/tryout/domain/usecases/tryout-evaluation"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

const SUBTES_NAMES = SUBTES.map((subtes) => subtes.nama)

type DetailTab = "subtests" | "sessions" | "chart"

type ChartPoint = {
  date: string
  label: string
  score: number
  platform: string
  subtes: string
}

type SessionView = TryoutSession & {
  subtesScores: Record<string, TryoutEntry>
  subtesAvg: number | null
  filledCount: number
  diffFromOverall: number | null
  completeness: "Lengkap" | "Sebagian" | "Belum ada nilai"
}

type TryoutSessionDialogProps = {
  open: boolean
  initialSessionId?: string | null
  sessions: TryoutSession[]
  entries: TryoutEntry[]
  target: TargetState
  state: TryoutState
  persist: (next: TryoutState) => boolean
  onClose: () => void
  onAnnouncement?: (message: string, failed: boolean) => void
}

const TABS: Array<{ id: DetailTab; label: string }> = [
  { id: "subtests", label: "7 Subtes" },
  { id: "sessions", label: "Nilai per Sesi" },
  { id: "chart", label: "Grafik" },
]

function formatDelta(delta: number | null): string {
  if (delta === null) return "—"
  const rounded = round1(delta)
  if (rounded === 0) return "sama dengan baseline"
  return rounded > 0
    ? `+${rounded} di atas baseline`
    : `${Math.abs(rounded)} di bawah baseline`
}

function ScoreTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: ChartPoint }>
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  return (
    <div className="rounded-md border border-border bg-surface p-3 shadow-card">
      <p className="font-mono text-sm font-bold tabular-nums text-foreground">
        {point.score} poin
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {formatDateId(point.date)} • {point.platform}
      </p>
      <p className="text-xs text-muted-foreground">{point.subtes}</p>
    </div>
  )
}

export function TryoutSessionDialog({
  open,
  initialSessionId = null,
  sessions: sessionRecordsProp,
  entries: entriesProp,
  target,
  state,
  persist,
  onClose,
  onAnnouncement,
}: TryoutSessionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const [entries, setEntries] = useState(entriesProp)
  const [activeTab, setActiveTab] = useState<DetailTab>("subtests")
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({})
  const [subtesErrors, setSubtesErrors] = useState<
    Record<string, Record<string, string>>
  >({})
  const [sessionAnnouncements, setSessionAnnouncements] = useState<
    Record<string, { message: string; failed: boolean }>
  >({})
  const [selected, setSelected] = useState(SUBTES_NAMES[0])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      setActiveTab(initialSessionId ? "sessions" : "subtests")
      setExpandedSessionId(initialSessionId)
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [initialSessionId, open])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const sessionsView = useMemo<SessionView[]>(() => {
    return [...sessionRecordsProp]
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.platform.localeCompare(a.platform)
      )
      .map((session) => {
        const subtesScores: Record<string, TryoutEntry> = {}
        entries
          .filter((entry) => entry.sessionId === session.id)
          .forEach((entry) => {
            if (SUBTES_NAMES.includes(entry.subtes)) {
              subtesScores[entry.subtes] = entry
            }
          })
        const filled = Object.values(subtesScores)
        const filledCount = filled.length
        const subtesAvg =
          filledCount > 0
            ? round1(
                filled.reduce((sum, entry) => sum + entry.score, 0) /
                  filledCount
              )
            : null
        const diffFromOverall =
          subtesAvg !== null && session.overallScore !== null
            ? round1(subtesAvg - session.overallScore)
            : null

        return {
          ...session,
          subtesScores,
          subtesAvg,
          filledCount,
          diffFromOverall,
          completeness:
            filledCount === SUBTES.length
              ? "Lengkap"
              : filledCount > 0
                ? "Sebagian"
                : "Belum ada nilai",
        }
      })
  }, [entries, sessionRecordsProp])

  const targetScore = useMemo(() => {
    const trimmed = target.skorAman.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) && parsed > 0 && parsed <= 1000
      ? parsed
      : null
  }, [target.skorAman])

  const sessionScores = useMemo(
    () =>
      sessionsView
        .map((session) => session.overallScore ?? session.subtesAvg)
        .filter((value): value is number => value !== null),
    [sessionsView]
  )

  const overallAverage = useMemo(
    () =>
      sessionScores.length === 0
        ? null
        : round1(
            sessionScores.reduce((sum, value) => sum + value, 0) /
              sessionScores.length
          ),
    [sessionScores]
  )

  const baseline = targetScore ?? overallAverage ?? 600

  const perSubtes = useMemo(() => {
    return SUBTES.map((sub) => {
      const list = entries
        .filter((entry) => entry.subtes === sub.nama)
        .sort((a, b) => a.date.localeCompare(b.date))
      const scores = list.map((entry) => entry.score)
      const count = list.length
      const average =
        count > 0
          ? round1(scores.reduce((sum, value) => sum + value, 0) / count)
          : null
      const best = count > 0 ? Math.max(...scores) : null
      const latest = count > 0 ? scores[scores.length - 1] : null
      const evaluation = evaluateSubtesStatus({
        count,
        avg: average,
        baseline,
        scores,
      })

      return {
        id: sub.id,
        nama: sub.nama,
        singkat: sub.singkat,
        count,
        latest,
        average,
        best,
        status: evaluation.status,
        note: evaluation.note,
        deltaBaseline: average === null ? null : round1(average - baseline),
      }
    })
  }, [baseline, entries])

  const selectedEntries = useMemo(
    () =>
      entries
        .filter((entry) => entry.subtes === selected)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [entries, selected]
  )

  const chartData = useMemo(() => {
    const latestByDate = new Map<string, TryoutEntry>()
    selectedEntries.forEach((entry) => latestByDate.set(entry.date, entry))
    return Array.from(latestByDate.values()).map((entry) => ({
      date: entry.date,
      label: formatDateId(entry.date),
      score: entry.score,
      platform: entry.platform,
      subtes: entry.subtes,
    }))
  }, [selectedEntries])

  const handleClose = useCallback(() => {
    dialogRef.current?.close()
  }, [])

  const selectTab = (tab: DetailTab) => {
    setActiveTab(tab)
  }

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    tab: DetailTab
  ) => {
    const currentIndex = TABS.findIndex((item) => item.id === tab)
    let nextIndex = currentIndex

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % TABS.length
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + TABS.length) % TABS.length
    } else if (event.key === "Home") {
      nextIndex = 0
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1
    } else {
      return
    }

    event.preventDefault()
    const nextTab = TABS[nextIndex]
    setActiveTab(nextTab.id)
    requestAnimationFrame(() => {
      document.getElementById(`tryout-tab-${nextTab.id}`)?.focus()
    })
  }

  const toggleSession = (sessionId: string) => {
    setExpandedSessionId((current) =>
      current === sessionId ? null : sessionId
    )
  }

  const updateDraft = (
    sessionId: string,
    subtesName: string,
    value: string
  ) => {
    setDrafts((current) => ({
      ...current,
      [sessionId]: {
        ...(current[sessionId] ?? {}),
        [subtesName]: value,
      },
    }))
    setSubtesErrors((current) => {
      const sessionErrors = current[sessionId]
      if (!sessionErrors?.[subtesName]) return current
      const nextSessionErrors = { ...sessionErrors }
      delete nextSessionErrors[subtesName]
      return { ...current, [sessionId]: nextSessionErrors }
    })
  }

  const saveSessionSubtes = useCallback(
    (session: SessionView) => {
      const sessionDraft = drafts[session.id] ?? {}
      const nextErrors: Record<string, string> = {}
      const nextEntries = [...entries]
      const removeIds = new Set<string>()

      SUBTES.forEach((sub) => {
        const existing = session.subtesScores[sub.nama]
        const raw =
          sessionDraft[sub.nama] !== undefined
            ? sessionDraft[sub.nama]
            : existing
              ? String(existing.score)
              : ""
        const value = raw.trim()

        if (value === "") {
          if (existing) removeIds.add(existing.id)
          return
        }

        const numericValue = Number(value)
        if (
          !Number.isFinite(numericValue) ||
          numericValue < 0 ||
          numericValue > 1000
        ) {
          nextErrors[sub.nama] = "Isi angka 0 sampai 1000."
          return
        }

        if (existing) {
          const index = nextEntries.findIndex(
            (entry) => entry.id === existing.id
          )
          if (index >= 0) {
            nextEntries[index] = { ...existing, score: numericValue }
          }
        } else {
          nextEntries.push({
            id: createId("tryout"),
            platform: session.platform,
            subtes: sub.nama,
            score: numericValue,
            date: session.date,
            sessionId: session.id,
          })
        }
      })

      if (Object.keys(nextErrors).length > 0) {
        setSubtesErrors((current) => ({
          ...current,
          [session.id]: nextErrors,
        }))
        setSessionAnnouncements((current) => ({
          ...current,
          [session.id]: {
            message: "Ada nilai yang belum pas. Cek lagi ya.",
            failed: true,
          },
        }))
        const firstInvalid = SUBTES.find((sub) => nextErrors[sub.nama])
        requestAnimationFrame(() => {
          if (!firstInvalid) return
          document.getElementById(`${session.id}-${firstInvalid.id}`)?.focus()
        })
        return
      }

      const finalEntries = nextEntries.filter(
        (entry) => !removeIds.has(entry.id)
      )

      if (!persist({ ...state, entries: finalEntries })) {
        setSessionAnnouncements((current) => ({
          ...current,
          [session.id]: {
            message:
              "Nilai subtes belum tersimpan. Periksa ruang penyimpanan browser.",
            failed: true,
          },
        }))
        onAnnouncement?.(
          "Nilai subtes belum tersimpan. Periksa ruang penyimpanan browser.",
          true
        )
        return
      }

      setEntries(finalEntries)
      setDrafts((current) => {
        const next = { ...current }
        delete next[session.id]
        return next
      })
      setSubtesErrors((current) => {
        const next = { ...current }
        delete next[session.id]
        return next
      })
      const filled = finalEntries.filter(
        (entry) =>
          entry.sessionId === session.id && SUBTES_NAMES.includes(entry.subtes)
      ).length
      const message =
        filled === 0
          ? `Nilai subtes ${session.label} dikosongkan.`
          : `${filled}/${SUBTES.length} nilai subtes ${session.label} tersimpan.`
      setSessionAnnouncements((current) => ({
        ...current,
        [session.id]: { message, failed: false },
      }))
      onAnnouncement?.(message, false)
    },
    [drafts, entries, onAnnouncement, persist, state]
  )

  const showChartFor = (subtesName: string) => {
    setSelected(subtesName)
    setActiveTab("chart")
    requestAnimationFrame(() => {
      document.getElementById("tryout-tab-chart")?.focus()
    })
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose()
      }}
      className="fixed inset-0 z-50 m-0 max-h-dvh w-full max-w-none overflow-hidden border-none bg-surface p-0 text-foreground shadow-card backdrop:bg-secondary/40 sm:m-auto sm:max-h-[88dvh] sm:max-w-4xl sm:rounded-xl sm:border sm:border-border"
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="border-b border-border bg-surface px-4 pb-0 pt-4 sm:px-6 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id={titleId} className="text-balance text-lg font-bold">
                Detail Tryout
              </h2>
              <p
                id={descriptionId}
                className="mt-1 text-sm leading-5 text-muted-foreground"
              >
                Evaluasi 7 subtes, nilai per sesi, dan grafik skor tryout.
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              aria-label="Tutup detail tryout"
              className="-mr-1 -mt-1 shrink-0"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <div
            role="tablist"
            aria-label="Detail tryout"
            className="mt-4 flex gap-1 overflow-x-auto"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  id={`tryout-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tryout-panel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, tab.id)}
                  className={cn(
                    "min-h-11 whitespace-nowrap border-b-2 px-4 text-sm font-semibold transition-colors",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
          {activeTab === "subtests" ? (
            <section
              id="tryout-panel-subtests"
              role="tabpanel"
              aria-labelledby="tryout-tab-subtests"
              className="space-y-4"
            >
              <div>
                <h3 className="text-balance text-lg font-bold">
                  Detail 7 subtes
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Nilai terakhir, rata-rata, terbaik, dan status evaluasi.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {perSubtes.map((item) => {
                  const isSafe = item.status === "Sudah aman"
                  const isNeedBoost = item.status === "Perlu peningkatan"
                  const isStable = item.status === "Cukup stabil"

                  return (
                    <article
                      key={item.id}
                      className="rounded-md border border-border bg-background p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-primary">
                            {item.singkat}
                          </p>
                          <h4 className="mt-1 text-sm font-bold text-foreground">
                            {item.nama}
                          </h4>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2 py-1 text-[11px] font-semibold",
                            isSafe &&
                              "bg-success-soft text-success-strong",
                            isNeedBoost &&
                              "bg-destructive-soft text-destructive-strong",
                            isStable &&
                              "bg-warning-soft text-warning-strong",
                            !isSafe &&
                              !isNeedBoost &&
                              !isStable &&
                              "bg-surface text-muted-foreground"
                          )}
                        >
                          {item.status}
                        </span>
                      </div>

                      <dl className="mt-4 grid grid-cols-3 gap-1.5 text-center sm:gap-2">
                        <div>
                          <dt className="text-[11px] text-muted-foreground">
                            Terakhir
                          </dt>
                          <dd className="mt-1 font-mono text-sm font-bold tabular-nums">
                            {item.latest ?? "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-muted-foreground">
                            Rata-rata
                          </dt>
                          <dd className="mt-1 font-mono text-sm font-bold tabular-nums">
                            {item.average ?? "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-muted-foreground">
                            Terbaik
                          </dt>
                          <dd className="mt-1 font-mono text-sm font-bold tabular-nums">
                            {item.best ?? "—"}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-3 text-xs leading-5 text-muted-foreground">
                        {item.count === 0
                          ? "Belum ada data."
                          : `${item.count} TO · ${formatDelta(item.deltaBaseline)}`}
                      </p>
                      <Button
                        variant="soft"
                        size="sm"
                        className="mt-3 w-full"
                        onClick={() => showChartFor(item.nama)}
                      >
                        Lihat grafik
                      </Button>
                    </article>
                  )
                })}
              </div>

            </section>
          ) : null}

          {activeTab === "sessions" ? (
            <section
              id="tryout-panel-sessions"
              role="tabpanel"
              aria-labelledby="tryout-tab-sessions"
              className="space-y-4"
            >
              <div>
                <h3 className="text-balance text-lg font-bold">
                  Nilai per sesi
                </h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Buka sesi untuk mengisi atau memperbarui nilai 7 subtes.
                </p>
              </div>

              {sessionsView.length === 0 ? (
                <p className="rounded-md border border-dashed border-input bg-background p-4 text-sm text-muted-foreground">
                  Belum ada sesi. Catat sesi dari formulir di halaman utama.
                </p>
              ) : (
                <div className="space-y-3">
                  {sessionsView.map((session) => {
                    const isOpen = expandedSessionId === session.id
                    const panelId = `dialog-session-panel-${session.id}`
                    const toggleId = `dialog-session-toggle-${session.id}`
                    const sessionDraft = drafts[session.id] ?? {}
                    const sessionErrors = subtesErrors[session.id] ?? {}
                    const sessionAnnouncement =
                      sessionAnnouncements[session.id]

                    return (
                      <article
                        key={session.id}
                        className="overflow-hidden rounded-md border border-border bg-background"
                      >
                        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-sm bg-primary-soft px-2 py-0.5 font-mono text-xs font-bold text-primary">
                                {session.label}
                              </span>
                              <h4 className="text-sm font-bold">
                                {session.platform}
                              </h4>
                              <span className="text-xs text-muted-foreground">
                                • {formatDateId(session.date)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {session.filledCount}/{SUBTES.length} subtes ·
                              Skor sesi {session.overallScore ?? "—"}
                            </p>
                          </div>

                          <Button
                            id={toggleId}
                            variant="soft"
                            size="sm"
                            onClick={() => toggleSession(session.id)}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            className="w-full sm:w-auto"
                          >
                            {isOpen ? "Tutup" : "Isi nilai"}
                            {isOpen ? (
                              <ChevronUp
                                aria-hidden="true"
                                className="size-4"
                              />
                            ) : (
                              <ChevronDown
                                aria-hidden="true"
                                className="size-4"
                              />
                            )}
                          </Button>
                        </div>

                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={toggleId}
                          hidden={!isOpen}
                          className="border-t border-border bg-surface p-3 sm:p-4"
                        >
                          <div className="grid gap-3 sm:grid-cols-2">
                            {SUBTES.map((sub) => {
                              const saved = session.subtesScores[sub.nama]
                              const inputValue =
                                sessionDraft[sub.nama] !== undefined
                                  ? sessionDraft[sub.nama]
                                  : saved
                                    ? String(saved.score)
                                    : ""

                              return (
                                <Field
                                  key={sub.id}
                                  label={`${sub.singkat} · ${sub.nama}`}
                                  htmlFor={`${session.id}-${sub.id}`}
                                  error={sessionErrors[sub.nama]}
                                >
                                  <Input
                                    id={`${session.id}-${sub.id}`}
                                    type="number"
                                    inputMode="decimal"
                                    min={0}
                                    max={1000}
                                    step="0.1"
                                    value={inputValue}
                                    placeholder="0–1000"
                                    onChange={(event) =>
                                      updateDraft(
                                        session.id,
                                        sub.nama,
                                        event.target.value
                                      )
                                    }
                                  />
                                </Field>
                              )
                            })}
                          </div>

                          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Button
                              variant="primary"
                              className="w-full sm:w-auto"
                              onClick={() => saveSessionSubtes(session)}
                            >
                              Simpan nilai subtes
                            </Button>
                            {sessionAnnouncement?.message ? (
                              <p
                                role="status"
                                className={cn(
                                  "text-sm font-medium",
                                  sessionAnnouncement.failed
                                    ? "text-destructive-strong"
                                    : "text-success-strong"
                                )}
                              >
                                {sessionAnnouncement.message}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          ) : null}

          {activeTab === "chart" ? (
            <section
              id="tryout-panel-chart"
              role="tabpanel"
              aria-labelledby="tryout-tab-chart"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-balance text-lg font-bold">
                    Grafik skor per subtes
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Setiap titik mewakili satu tryout.
                  </p>
                </div>
                <Field
                  label="Subtes di grafik"
                  htmlFor="tryout-chart-subtes"
                  className="w-full sm:w-72"
                >
                  <Select
                    id="tryout-chart-subtes"
                    value={selected}
                    onChange={(event) => setSelected(event.target.value)}
                  >
                    {SUBTES.map((option) => (
                      <option key={option.id} value={option.nama}>
                        {option.nama}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <div
                className="mt-5 h-72 w-full"
                role="img"
                aria-label={`Grafik tren skor ${selected}`}
              >
                {chartData.length === 0 ? (
                  <div className="flex h-full items-center justify-center rounded-md border border-dashed border-input bg-background px-6 text-center">
                    <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                      Grafik muncul setelah kamu mencatat skor {selected}.
                    </p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 8, right: 16, bottom: 0, left: -8 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke="var(--color-border)"
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        minTickGap={20}
                        tick={{
                          fill: "var(--color-muted-foreground)",
                          fontSize: 11,
                        }}
                      />
                      <YAxis
                        domain={[0, 1000]}
                        ticks={[0, 250, 500, 750, 1000]}
                        tickLine={false}
                        axisLine={false}
                        tick={{
                          fill: "var(--color-muted-foreground)",
                          fontSize: 11,
                        }}
                        width={42}
                      />
                      <Tooltip
                        content={<ScoreTooltip />}
                        cursor={{
                          stroke: "var(--color-border)",
                          strokeWidth: 1,
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        name="Skor"
                        stroke="var(--color-primary)"
                        strokeWidth={3}
                        dot={{
                          r: 4,
                          fill: "var(--color-primary)",
                          strokeWidth: 0,
                        }}
                        activeDot={{
                          r: 6,
                          fill: "var(--color-primary)",
                          strokeWidth: 0,
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </dialog>
  )
}
