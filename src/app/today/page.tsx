"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Clock,
  Flame,
  CheckCircle2,
  Pencil,
  Target,
  X,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/core/usecases/utils"
import { AppLink } from "@/components/ui/app-link"
import { PageHeader } from "@/components/ui/page-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { ProgressRing } from "@/components/ui/progress-ring"
import { EmptyState } from "@/components/ui/empty-state"
import { EmptyTryout } from "@/components/illustrations/empty-tryout"
import {
  RoadmapStageCard,
  type RoadmapItemTone,
} from "@/components/ui/roadmap-stage-card"
import { STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import {
  DEFAULT_ERRORS,
  DEFAULT_TARGET,
  DEFAULT_TIMER,
  DEFAULT_TRYOUT,
  type ChecklistState,
  type ErrorState,
  type TargetState,
  type TimerStats,
  type TryoutState,
} from "@/core/types"

import { buildRecommendations } from "@/features/checklist/domain/usecases/recommendation"
import { useLocalStorageState } from "@/core/database/use-local-storage"
import {
  localDateKey,
  getChecklistItemStatus,
  parseDateKey,
  parseTargetScore,
} from "@/core/usecases/utils"

const DEFAULT_CHECKLIST: ChecklistState = {}
import {
  normalizeChecklistProgress,
  normalizeErrorState,
  normalizeStudyMaterialSelection,
  normalizeTargetState,
  normalizeTimerStats,
  normalizeTryoutState,
} from "@/core/usecases/normalize"

type PlanItem = {
  id: string
  date: string
  startTime: string
  endTime: string
  title: string
  isCompleted: boolean
}

function readTodayPlan(): PlanItem[] {
  if (typeof window === "undefined") return []
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.weeklyPlan)
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return []
    }
    const todayTasks = (parsed as Record<string, unknown>)[localDateKey()]
    if (!Array.isArray(todayTasks)) return []
    return todayTasks.filter(
      (t): t is PlanItem =>
        Boolean(t) &&
        typeof t === "object" &&
        typeof (t as Record<string, unknown>).id === "string"
    )
  } catch {
    return []
  }
}

function readUserName(): string | null {
  if (typeof window === "undefined") return null
  try {
    const saved = window.localStorage.getItem("trekin_onboarding")
    if (!saved) return null
    const parsed = JSON.parse(saved)
    const name = parsed?.data?.name
    return typeof name === "string" && name.trim() !== "" ? name.trim() : null
  } catch {
    return null
  }
}

function materialStatusFor(
  checklist: ChecklistState,
  subtesId: string,
  materialText: string
): { status: "belum" | "dipelajari" | "paham"; itemIndex: number } {
  const subtes = SUBTES.find((s) => s.id === subtesId)
  const itemIndex = subtes ? subtes.items.indexOf(materialText) : -1
  const statuses = checklist[subtesId] ?? {}
  const status =
    itemIndex >= 0 ? getChecklistItemStatus(statuses[itemIndex]) : "belum"
  return { status, itemIndex: itemIndex >= 0 ? itemIndex : 0 }
}

function statusLabel(status: string): string {
  switch (status) {
    case "paham":
      return "Selesai"
    case "dipelajari":
      return "Berlangsung"
    default:
      return "Belum mulai"
  }
}

function statusIcon(status: string): LucideIcon {
  switch (status) {
    case "paham":
      return CheckCircle2
    case "dipelajari":
      return Clock
    default:
      return BookOpen
  }
}

export function TodayPage() {
  const [tasks, setTasks] = useState<PlanItem[]>(readTodayPlan)
  const [promoDismissed, setPromoDismissed] = useState(false)

  useEffect(() => {
    try {
      if (window.localStorage.getItem("trekin_promo_dismissed") === "true") {
        setPromoDismissed(true)
      }
    } catch {}
  }, [])

  const dismissPromo = () => {
    setPromoDismissed(true)
    try {
      window.localStorage.setItem("trekin_promo_dismissed", "true")
    } catch {}
  }

  const [checklist] = useLocalStorageState<ChecklistState>(
    STORAGE_KEYS.checklist,
    DEFAULT_CHECKLIST,
    normalizeChecklistProgress
  )
  const [tryout] = useLocalStorageState<TryoutState>(
    STORAGE_KEYS.tryout,
    DEFAULT_TRYOUT,
    normalizeTryoutState
  )
  const [timer] = useLocalStorageState<TimerStats>(
    STORAGE_KEYS.timer,
    DEFAULT_TIMER,
    normalizeTimerStats
  )
  const [target, , , saveTarget] = useLocalStorageState<TargetState>(
    STORAGE_KEYS.target,
    DEFAULT_TARGET,
    normalizeTargetState
  )
  const [targetDialogOpen, setTargetDialogOpen] = useState(false)
  const [draftScore, setDraftScore] = useState("")
  const [draftDate, setDraftDate] = useState("")
  const [targetError, setTargetError] = useState<string | null>(null)
  const scoreInputRef = useRef<HTMLInputElement | null>(null)
  const dateInputRef = useRef<HTMLInputElement | null>(null)

  const openTargetDialog = (focus: "score" | "date") => {
    setDraftScore(target.skorAman ?? "")
    setDraftDate(target.targetDate ?? "")
    setTargetError(null)
    setTargetDialogOpen(true)
    setTimeout(() => {
      if (focus === "date") {
        dateInputRef.current?.focus()
      } else {
        scoreInputRef.current?.focus()
      }
    }, 50)
  }

  const handleSaveTarget = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedScore = draftScore.trim()
    if (trimmedScore !== "") {
      const parsed = Number(trimmedScore)
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1000) {
        setTargetError("Skor target harus berupa angka antara 0 sampai 1.000.")
        return
      }
    }

    const updated: TargetState = {
      ...target,
      skorAman: trimmedScore,
      targetDate: draftDate.trim(),
    }
    if (!saveTarget(updated)) {
      setTargetError("Target belum tersimpan. Periksa penyimpanan browser lalu coba lagi.")
      return
    }
    setTargetError(null)
    setTargetDialogOpen(false)
  }
  const [errors] = useLocalStorageState<ErrorState>(
    STORAGE_KEYS.errors,
    DEFAULT_ERRORS,
    normalizeErrorState
  )
  const [, , , saveStudyMaterial] = useLocalStorageState<{
    subtesId: string
    itemIndex: number
  } | null>(
    STORAGE_KEYS.studyMaterial,
    null,
    normalizeStudyMaterialSelection
  )

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.weeklyPlan) setTasks(readTodayPlan())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const todayKey = localDateKey()
  const userName = readUserName()
  const completed = tasks.filter((task) => task.isCompleted).length
  const totalMissions = tasks.length
  const progressPct =
    totalMissions > 0 ? Math.round((completed / totalMissions) * 100) : 0

  const recommendations = useMemo(
    () =>
      buildRecommendations({
        checklist,
        tryout,
        timer,
        target,
        errors,
        todayKey,
      }),
    [checklist, tryout, timer, target, errors, todayKey]
  )

  const missions = recommendations
    .slice(0, 3)
    .map((rec) => {
      const firstMaterial = rec.suggestedMaterials[0]
      const { status, itemIndex } = materialStatusFor(
        checklist,
        rec.id,
        firstMaterial ?? ""
      )
      return {
        ...rec,
        material: firstMaterial ?? rec.nama,
        itemIndex,
        status,
        duration: "25 menit",
      }
    })

  const hasTryoutData = tryout.entries.length > 0
  const targetScoreValue = parseTargetScore(target.skorAman)
  const latestTryoutScore = useMemo(() => {
    const withScores = [...tryout.sessions]
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.platform.localeCompare(a.platform)
      )
      .find((s) => s.overallScore !== null && s.overallScore !== undefined)
    if (withScores?.overallScore !== undefined && withScores.overallScore !== null) {
      return withScores.overallScore
    }
    if (tryout.entries.length === 0) return null
    const sum = tryout.entries.reduce((acc, e) => acc + e.score, 0)
    return Math.round(sum / tryout.entries.length)
  }, [tryout.sessions, tryout.entries])

  const utbkDaysLeft = useMemo(() => {
    const targetDate = parseDateKey(target.targetDate)
    const today = parseDateKey(todayKey)
    if (!targetDate || !today) return null
    return Math.ceil(
      (targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    )
  }, [target.targetDate, todayKey])

  const masteryOverview = useMemo(() => {
    let total = 0
    let mastered = 0
    SUBTES.forEach((subtes) => {
      total += subtes.items.length
      const statuses = checklist[subtes.id] ?? {}
      subtes.items.forEach((_, idx) => {
        if (getChecklistItemStatus(statuses[idx]) === "paham") {
          mastered += 1
        }
      })
    })
    return {
      pct: total > 0 ? Math.round((mastered / total) * 100) : 0,
      mastered,
      total,
    }
  }, [checklist])

  const topRec = recommendations[0]
  const conditionBadge = (() => {
    switch (topRec?.priority) {
      case "tinggi":
        return {
          label: "Perlu Dikejar",
          sentence: "perlu dikejar",
          className: "border-destructive/30 bg-destructive-soft text-destructive-strong",
        }
      case "sedang":
        return {
          label: "Perlu Perhatian",
          sentence: "perlu perhatian",
          className: "border-warning/30 bg-warning-soft text-warning-strong",
        }
      default:
        return {
          label: "Jalur Aman",
          sentence: "di jalur aman",
          className: "border-success/30 bg-success-soft text-success-strong",
        }
    }
  })()

  const startMission = useCallback(
    (subtesId: string, materialText: string, itemIndex: number) => {
      const selection = { subtesId, itemIndex }
      if (!saveStudyMaterial(selection)) return
      window.location.hash = `#deep-learning/${subtesId}`
    },
    [saveStudyMaterial]
  )

  const progressMessage = useMemo(() => {
    if (totalMissions === 0) {
      return "Belum ada misi hari ini. Atur jadwal di Rencana Belajar."
    }
    if (completed === 0) {
      return "Belum ada misi selesai hari ini."
    }
    if (completed === totalMissions) {
      return "Semua misi hari ini selesai."
    }
    return `${completed}/${totalMissions} misi selesai hari ini.`
  }, [completed, totalMissions])

  return (
    <div className="space-y-3 sm:space-y-4">
      {!promoDismissed ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary-soft px-3 py-1.5 text-xs text-foreground sm:text-sm">
          <p className="min-w-0 truncate">
            <span className="font-medium">Free: Today&apos;s Focus</span>
            <span aria-hidden="true" className="mx-1.5 text-muted-foreground">
              ·
            </span>
            <AppLink
              href="/ajukan-akses"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Akses Penuh
            </AppLink>
          </p>
          <button
            type="button"
            onClick={dismissPromo}
            aria-label="Tutup banner Akses Penuh"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
      <PageHeader
        title="Today's Focus"
        description="Kondisi belajarmu hari ini dan misi yang perlu kamu kerjakan."
      />

      {/* Strip ringkas Snapshot Kesiapan UTBK-SNBT */}
      <section
        aria-label="Snapshot kesiapan UTBK-SNBT"
        className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary/10 via-surface to-surface"
      >
        <button
          type="button"
          onClick={() => openTargetDialog("date")}
          aria-label="Ubah tanggal ujian UTBK"
          className="flex cursor-pointer flex-col items-center px-2.5 py-2.5 text-center transition-colors hover:bg-background/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-4 sm:py-3"
        >
          <span className="inline-flex size-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <CalendarClock className="size-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
            <span>Sisa hari</span>
            <Pencil className="size-2.5 opacity-60" aria-hidden="true" />
          </p>
          <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground sm:text-base">
            {utbkDaysLeft === null
              ? "—"
              : utbkDaysLeft > 0
                ? `H-${utbkDaysLeft}`
                : utbkDaysLeft === 0
                  ? "Hari H"
                  : "Selesai"}
          </p>
        </button>
        <button
          type="button"
          onClick={() => openTargetDialog("score")}
          aria-label="Ubah skor target SNBT"
          className="flex cursor-pointer flex-col items-center px-2.5 py-2.5 text-center transition-colors hover:bg-background/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-4 sm:py-3"
        >
          <span className="inline-flex size-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <Target className="size-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
            <span>Skor / Target</span>
            <Pencil className="size-2.5 opacity-60" aria-hidden="true" />
          </p>
          <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground sm:text-base">
            {latestTryoutScore !== null ? latestTryoutScore : "—"}
            <span className="text-xs font-medium text-muted-foreground">
              /{targetScoreValue ?? "—"}
            </span>
          </p>
        </button>
        <a
          href="#materi"
          aria-label={`Penguasaan materi ${masteryOverview.pct} persen. Buka halaman Materi`}
          className="flex flex-col items-center justify-center px-2.5 py-2.5 text-center transition-colors hover:bg-background/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-4 sm:py-3"
        >
          <ProgressRing
            value={masteryOverview.pct}
            size={44}
            strokeWidth={3.5}
            trackClassName="text-sky-500/20"
            indicatorClassName="text-sky-500 dark:text-sky-400"
            label={`Penguasaan materi ${masteryOverview.pct} persen`}
          >
            <span className="font-mono text-[11px] font-bold tabular-nums text-sky-600 dark:text-sky-400">
              {masteryOverview.pct}%
            </span>
          </ProgressRing>
          <p className="mt-1 text-[11px] font-medium text-muted-foreground">Materi</p>
        </a>
      </section>

      {/* ================================================================
         SECTION A – LEARNING CONDITION
         ================================================================ */}
      <section aria-label="Kondisi belajar">
        {hasTryoutData ? (
          <Card className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">
                  Halo, {userName ?? "Siswa Trekin"}!
                </p>
                <p className="mt-1 text-lg font-bold text-foreground">
                  Persiapan SNBT-mu {conditionBadge.sentence}.
                </p>
                {topRec && (topRec.priority === "tinggi" || topRec.priority === "sedang") ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {topRec.reasons[0] ?? "Beberapa materi perlu perhatian lebih dari tryout terakhir."}
                  </p>
                ) : topRec ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Ritme belajar terjaga.
                  </p>
                ) : null}
              </div>
              <div className="flex items-end gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                    conditionBadge.className
                  )}
                >
                  <Flame className="size-3.5" aria-hidden="true" />
                  {conditionBadge.label}
                </span>
                <a
                  href="#ringkasan"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Lihat analisis lengkap <ArrowRight className="size-3.5 ml-1" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Card>
        ) : (
          <EmptyState
            illustration={<EmptyTryout className="h-24 w-auto text-muted-foreground" />}
            title="Belum ada data evaluasi."
            description={
              "Masukkan hasil tryout pertamamu agar Trekin dapat membantu menentukan prioritas belajar."
            }
            action={
              <Button
                onClick={() => {
                  window.location.hash = "#tryout"
                }}
              >
                Catat Tryout Pertama
              </Button>
            }
          />
        )}
      </section>

      {/* ================================================================
         SECTION B – TODAY'S LEARNING MISSION
         ================================================================ */}
      <section aria-labelledby="fokus-hari-ini-heading">
        {missions.length === 0 ? (
          <EmptyState
            title="Belum ada rekomendasi misi."
            description={
              "Susun rencana belajar terlebih dahulu di Rencana Belajar, sehingga Trekin dapat menampilkan misi harian untukmu."
            }
            action={
              <Button
                className="min-h-12"
                onClick={() => {
                  window.location.hash = "#rencana"
                }}
              >
                Buka Rencana Belajar
              </Button>
            }
          />
        ) : (
          (() => {
            const completedMissions = missions.filter(
              (m) => m.status === "paham"
            ).length
            const remainingMissions = missions.length - completedMissions
            const totalMinutes = missions.length * 25

            return (
              <RoadmapStageCard
                headingId="fokus-hari-ini-heading"
                stageLabel="Fokus Hari Ini"
                title="Prioritas Belajar"
                description={
                  hasTryoutData
                    ? "Kerjakan berurutan dari prioritas tertinggi berdasarkan hasil evaluasi terakhir."
                    : "Mulai dari progres terendah dulu. Log tryout pertamamu untuk prioritas yang lebih tajam."
                }
                headerAction={
                  <a
                    href="#rencana"
                    className="inline-flex min-h-12 items-center justify-center rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-semibold transition-colors hover:border-border-strong hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Jadwal lengkap{" "}
                    <ArrowRight className="ml-1 size-3.5" aria-hidden="true" />
                  </a>
                }
                items={missions.map((mission) => {
                  const Icon = statusIcon(mission.status)
                  const tone: RoadmapItemTone =
                    mission.status === "paham"
                      ? "success"
                      : mission.status === "dipelajari"
                        ? "primary"
                        : "muted"
                  return {
                    id: mission.id,
                    title: mission.nama,
                    subtitle: mission.material,
                    tone,
                    meta: (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 font-semibold",
                            mission.status === "paham"
                              ? "text-success-strong"
                              : mission.status === "dipelajari"
                                ? "text-primary"
                                : "text-muted-foreground"
                          )}
                        >
                          <Icon aria-hidden="true" className="size-3.5" />
                          {statusLabel(mission.status)}
                        </span>
                        <span className="text-muted-foreground" aria-hidden="true">
                          •
                        </span>
                        <span className="font-mono tabular-nums text-muted-foreground">
                          {mission.duration}
                        </span>
                      </div>
                    ),
                    action: (
                      <Button
                        onClick={() =>
                          startMission(
                            mission.id,
                            mission.material,
                            mission.itemIndex
                          )
                        }
                        className="min-h-12 w-full text-sm sm:w-auto"
                      >
                        Mulai belajar
                      </Button>
                    ),
                  }
                })}
                highlight={{
                  label: "Ringkasan Sesi",
                  title:
                    remainingMissions === 0
                      ? "Semua prioritas hari ini selesai"
                      : `${remainingMissions} misi tersisa · estimasi ${totalMinutes} menit`,
                  description:
                    remainingMissions === 0
                      ? "Lanjutkan review terjadwal atau catat hasil tryout berikutnya."
                      : "Jalankan timer fokus agar setiap sesi tercatat otomatis.",
                  action: (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                      {remainingMissions === 0 ? "Buka jadwal" : "Buka timer"}{" "}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                  ),
                  onClick: () => {
                    window.location.hash =
                      remainingMissions === 0 ? "#rencana" : "#deep-learning"
                  },
                }}
                progress={{
                  current: completedMissions,
                  total: missions.length,
                  label: `Progres prioritas belajar: ${completedMissions} dari ${missions.length} selesai`,
                }}
              />
            )
          })()
        )}
      </section>

      {/* ================================================================
         SECTION C – DAILY SCHEDULE PROGRESS (terpisah dari prioritas)
         ================================================================ */}
      <section aria-label="Progres jadwal harian">
        <Card className="p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Jadwal hari ini: {completed} dari {totalMissions} tugas selesai
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Dihitung dari daftar rencana belajar tanggal hari ini.
              </p>
            </div>
            <Progress value={progressPct} label="Progres jadwal harian" />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {progressMessage}
          </p>
        </Card>
      </section>

      <Dialog
        open={targetDialogOpen}
        onClose={() => setTargetDialogOpen(false)}
        title="Atur Target UTBK"
        description="Ubah target skor atau tanggal ujian agar hitungan mundur dan evaluasi di Today's Focus selalu akurat."
      >
        <form className="space-y-4" onSubmit={handleSaveTarget}>
          <Field label="Target skor (0–1.000)" htmlFor="today-target-score">
            <Input
              ref={scoreInputRef}
              id="today-target-score"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000}
              placeholder="Contoh: 700"
              value={draftScore}
              onChange={(event) => {
                setDraftScore(event.target.value)
                setTargetError(null)
              }}
            />
          </Field>

          <Field label="Tanggal ujian UTBK" htmlFor="today-target-date">
            <Input
              ref={dateInputRef}
              id="today-target-date"
              type="date"
              value={draftDate}
              onChange={(event) => {
                setDraftDate(event.target.value)
                setTargetError(null)
              }}
            />
          </Field>

          {targetError ? (
            <p className="text-sm text-destructive-strong" role="alert">
              {targetError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <a
              href="#tryout"
              onClick={() => setTargetDialogOpen(false)}
              className="inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              <span>Catat / lihat tryout</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setTargetDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">Simpan</Button>
            </div>
          </div>
        </form>
      </Dialog>
    </div>
  )
}

export default TodayPage
