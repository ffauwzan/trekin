"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ArrowRight,
  BookOpen,
  Clock,
  Flame,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/core/usecases/utils"
import { AppLink } from "@/components/ui/app-link"
import { PageHeader } from "@/components/ui/page-header"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { EmptyState } from "@/components/ui/empty-state"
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
import { localDateKey, getChecklistItemStatus } from "@/core/usecases/utils"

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
  const [target] = useLocalStorageState<TargetState>(
    STORAGE_KEYS.target,
    DEFAULT_TARGET,
    normalizeTargetState
  )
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
  const topRec = recommendations[0]
  const conditionBadge = (() => {
    switch (topRec?.priority) {
      case "tinggi":
        return {
          label: "Prioritas Tinggi",
          className: "border-destructive/30 bg-destructive-soft text-destructive-strong",
        }
      case "sedang":
        return {
          label: "Perlu Perhatian",
          className: "border-warning/30 bg-warning-soft text-warning-strong",
        }
      default:
        return {
          label: "Kondisi Baik",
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
      return "Belum ada misi yang dijadwalkan untuk hari ini. Buat jadwal belajar di Rencana Belajar."
    }
    if (completed === 0) {
      return "Mulai dengan satu misi kecil. Setiap langkah berharga bagi persiapan SNBT-mu."
    }
    if (completed === totalMissions) {
      return "Luar biasa! Semua misi hari ini telah terselesaikan. Jaga konsistensi."
    }
    return `Bagus! Kamu telah menyelesaikan ${completed} dari ${totalMissions} misi hari ini. Teruskan semangatmu.`
  }, [completed, totalMissions])

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="mb-4 rounded-lg border border-primary/30 bg-primary-soft px-4 py-3 text-sm leading-6 text-foreground sm:p-4">
        <p className="font-semibold">Today&apos;s Focus gratis untuk semua.</p>
        <p className="mt-0.5 text-muted-foreground">
          Buka materi, tryout, deep learning, rencana, jurnal, dan konsultasi
          dengan{" "}
          <AppLink
            href="/ajukan-akses"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Akses Penuh
          </AppLink>
          .
        </p>
      </div>
      <PageHeader
        title="Today's Focus"
        description="Kondisi belajarmu hari ini dan misi yang perlu kamu kerjakan."
      />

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
                  Persiapan SNBT-mu {conditionBadge.label}.
                </p>
                {topRec && (topRec.priority === "tinggi" || topRec.priority === "sedang") ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {topRec.reasons[0] ?? "Beberapa materi membutuhkan perhatian lebih berdasarkan hasil tryout terakhirmu."}
                  </p>
                ) : topRec ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Kondisi belajar kamu cukup baik. Terus pertahankan ritme konsistensi.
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
      <section aria-label="Misi belajar hari ini">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-foreground">
            Fokus Hari Ini
          </h2>
          {missions.length > 0 && (
            <a
              href="#rencana"
              className="min-h-[44px] inline-flex items-center justify-center rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Lihat jadwal lengkap <ArrowRight className="size-3.5 ml-1" aria-hidden="true" />
            </a>
          )}
        </div>

        {missions.length === 0 ? (
          <EmptyState
            title="Belum ada rekomendasi misi."
            description={
              "Susun rencana belajar terlebih dahulu di Rencana Belajar, sehingga Trekin dapat menampilkan misi harian untukmu."
            }
            action={
              <Button onClick={() => { window.location.hash = "#rencana" }}>
                Buka Rencana Belajar
              </Button>
            }
          />
        ) : (
          <ul className="mt-3 space-y-2">
            {missions.map((mission) => {
              const Icon = statusIcon(mission.status)
              return (
                <li
                  key={mission.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-border bg-surface p-3 sm:p-4"
                >
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full",
                        mission.status === "paham"
                          ? "bg-success-soft text-success-strong"
                          : mission.status === "dipelajari"
                            ? "bg-primary-soft text-primary"
                            : "bg-background text-muted-foreground"
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {mission.duration}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">
                      {mission.nama}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground truncate" title={mission.material}>
                      {mission.material}
                    </p>
                    <p className="mt-1 text-xs font-medium">
                      <span className={cn("font-semibold", mission.status === "paham" ? "text-success-strong" : mission.status === "dipelajari" ? "text-primary" : "text-muted-foreground")}>
                        {statusLabel(mission.status)}
                      </span>
                    </p>
                  </div>
                  <Button
                    onClick={() =>
                      startMission(mission.id, mission.material, mission.itemIndex)
                    }
                    className="min-h-[44px] text-sm"
                  >
                    Mulai belajar
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* ================================================================
         SECTION C – DAILY PROGRESS
         ================================================================ */}
      <section aria-label="Progres harian">
        <Card className="p-3 sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {completed} dari {totalMissions} misi selesai
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Progres harian berdasarkan aktivitas aktual hari ini.
              </p>
            </div>
            <Progress value={progressPct} label="Progres misi harian" />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {progressMessage}
          </p>
        </Card>
      </section>
    </div>
  )
}

export default TodayPage
