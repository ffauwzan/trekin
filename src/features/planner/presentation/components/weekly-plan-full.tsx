"use client"

import { useState, useMemo, type FormEvent } from "react"
import { AlertCircle, CheckCircle2, Plus, Trash2 } from "lucide-react"
import { STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import {
  cn,
  formatLongDateId,
  localDateKey,
  parseDateKey,
  saveToStorage,
} from "@/core/usecases/utils"
import { buildRecommendations } from "@/features/checklist/domain/usecases/recommendation"
import { OverviewSparkSection } from "@/features/overview/presentation/components/overview-spark"
import { useLocalStorageState } from "@/core/database/use-local-storage"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Dialog } from "@/components/ui/dialog"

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
import {
  normalizeChecklistProgress,
  normalizeErrorState,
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
  subtesId: string
  type: "materi" | "latihan" | "tryout" | "review"
  isCompleted: boolean
}

type ActivityType = PlanItem["type"]

const ACTIVITY_LABELS: Record<ActivityType, string> = {
  materi: "Belajar konsep",
  latihan: "Latihan soal",
  tryout: "Tryout",
  review: "Review kesalahan",
}

const ACTIVITY_BADGE: Record<ActivityType, string> = {
  materi: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  latihan: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  tryout: "border-purple-500/20 bg-purple-500/10 text-purple-600 dark:text-purple-400",
  review: "border-border bg-muted/30 text-muted-foreground",
}

const ACTIVITY_TEXT: Record<ActivityType, string> = {
  materi: "text-emerald-600 dark:text-emerald-400",
  latihan: "text-amber-600 dark:text-amber-400",
  tryout: "text-purple-600 dark:text-purple-400",
  review: "text-muted-foreground",
}

const ACTIVITY_DOT: Record<ActivityType, string> = {
  materi: "bg-emerald-500",
  latihan: "bg-amber-500",
  tryout: "bg-purple-500",
  review: "bg-muted-foreground",
}

const DEFAULT_CHECKLIST: ChecklistState = {}

function isActivityType(value: string): value is ActivityType {
  return Object.prototype.hasOwnProperty.call(ACTIVITY_LABELS, value)
}

function isPlanItem(value: unknown): value is PlanItem {
  if (!value || typeof value !== "object") return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.date === "string" &&
    typeof item.startTime === "string" &&
    typeof item.endTime === "string" &&
    typeof item.title === "string" &&
    typeof item.subtesId === "string" &&
    typeof item.type === "string" &&
    isActivityType(item.type) &&
    typeof item.isCompleted === "boolean"
  )
}

function isPlanData(value: unknown): value is Record<string, PlanItem[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  return Object.values(value).every(
    (tasks) => Array.isArray(tasks) && tasks.every(isPlanItem)
  )
}

function readStoredPlan(): {
  data: Record<string, PlanItem[]>
  error: string | null
} {
  if (typeof window === "undefined") return { data: {}, error: null }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.weeklyPlan)
    if (!saved) return { data: {}, error: null }

    const parsed: unknown = JSON.parse(saved)
    if (!isPlanData(parsed)) throw new Error("Format rencana belajar tidak valid.")

    return { data: parsed, error: null }
  } catch (error) {
    console.error("Gagal memuat rencana belajar:", error)
    return {
      data: {},
      error: "Rencana tidak dapat dimuat. Data lama tidak dihapus; periksa penyimpanan browser.",
    }
  }
}

function readStudyPlanDraft(): {
  draft: { title: string; subtesId: string } | null
  error: string | null
} {
  if (typeof window === "undefined") return { draft: null, error: null }

  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEYS.weeklyPlanDraft)
    if (!saved) return { draft: null, error: null }

    const parsed: unknown = JSON.parse(saved)
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof (parsed as Record<string, unknown>).title !== "string" ||
      typeof (parsed as Record<string, unknown>).subtesId !== "string" ||
      !SUBTES.some(
        (subtes) => subtes.singkat === (parsed as Record<string, unknown>).subtesId
      )
    ) {
      throw new Error("Format materi pilihan tidak valid.")
    }

    const draft = parsed as { title: string; subtesId: string }
    window.sessionStorage.removeItem(STORAGE_KEYS.weeklyPlanDraft)
    return { draft, error: null }
  } catch (error) {
    console.error("Gagal membaca draft materi Rencana Belajar:", error)
    return {
      draft: null,
      error: "Materi pilihan belum bisa dimasukkan ke rencana. Tambahkan kembali dari Deep Learning.",
    }
  }
}

export function WeeklyPlanFull() {
  const [initialPlan] = useState(readStoredPlan)
  const [initialDraft] = useState(readStudyPlanDraft)
  const [planData, setPlanData] = useState(initialPlan.data)
  const [activeDay, setActiveDay] = useState<string>(() => localDateKey())
  const [isAdding, setIsAdding] = useState(Boolean(initialDraft.draft))
  const [taskError, setTaskError] = useState<string | null>(null)
  const [planError, setPlanError] = useState(
    initialPlan.error ?? initialDraft.error
  )
  const [pendingDelete, setPendingDelete] = useState<PlanItem | null>(null)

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
  const [manualFocusId] = useLocalStorageState<string | null>(
    STORAGE_KEYS.manualFocusSubtes,
    null,
    (value) =>
      typeof value === "string" && SUBTES.some((item) => item.id === value)
        ? value
        : null
  )
  const defaultSubtesSingkat =
    SUBTES.find((item) => item.id === manualFocusId)?.singkat ?? "PU"
  const todayKey = localDateKey()

  const [weekDays] = useState<
    { key: string; label: string; date: number; accessibleLabel: string }[]
  >(() => {
    const days = []
    const today = new Date()
    for (let i = 0; i < 7; i++) {
      const d = new Date(today)
      d.setDate(today.getDate() + i)
      days.push({
        key: localDateKey(d),
        label: d.toLocaleDateString("id-ID", { weekday: "short" }),
        date: d.getDate(),
        accessibleLabel: new Intl.DateTimeFormat("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(d),
      })
    }
    return days
  })

  const [newTask, setNewTask] = useState(() => ({
    title: initialDraft.draft?.title ?? "",
    startTime: "08:00",
    endTime: "09:30",
    subtesId: initialDraft.draft?.subtesId ?? "PU",
    type: "materi" as PlanItem["type"],
  }))

  const saveData = (newData: Record<string, PlanItem[]>) => {
    if (!saveToStorage(STORAGE_KEYS.weeklyPlan, newData)) {
      setPlanError("Jadwal belum tersimpan. Periksa penyimpanan browser lalu coba lagi.")
      return false
    }

    setPlanData(newData)
    setPlanError(null)
    return true
  }

  const handleAddTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newTask.title.trim()) {
      setTaskError("Judul misi tidak boleh kosong.")
      return
    }
    if (newTask.endTime <= newTask.startTime) {
      setTaskError("Jam selesai harus setelah jam mulai.")
      return
    }
    setTaskError(null)

    const item: PlanItem = {
      id: Date.now().toString(),
      date: activeDay,
      startTime: newTask.startTime,
      endTime: newTask.endTime,
      title: newTask.title.trim(),
      subtesId: newTask.subtesId,
      type: newTask.type,
      isCompleted: false,
    }

    const currentTasks = planData[activeDay] || []
    const updatedTasks = [...currentTasks, item].sort((a, b) => a.startTime.localeCompare(b.startTime))

    if (saveData({ ...planData, [activeDay]: updatedTasks })) {
      setIsAdding(false)
      setNewTask({
        title: "",
        startTime: "08:00",
        endTime: "09:30",
        subtesId: defaultSubtesSingkat,
        type: "materi",
      })
    }
  }

  const toggleTask = (taskId: string) => {
    const currentTasks = planData[activeDay] || []
    const updatedTasks = currentTasks.map((t) =>
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
    )
    saveData({ ...planData, [activeDay]: updatedTasks })
  }

  const deleteTask = (taskId: string) => {
    const currentTasks = planData[activeDay] || []
    const updatedTasks = currentTasks.filter((t) => t.id !== taskId)
    if (saveData({ ...planData, [activeDay]: updatedTasks })) {
      setPendingDelete(null)
    }
  }

  const activeTasks = planData[activeDay] || []
  const activeDate = parseDateKey(activeDay) ?? new Date()

  const [selectedFocusId, setSelectedFocusId] = useState<string | null>(null)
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

  const weekSummary = useMemo(() => {
    let total = 0
    let done = 0
    for (const day of weekDays) {
      const items = planData[day.key] || []
      total += items.length
      done += items.filter((item) => item.isCompleted).length
    }
    return {
      total,
      done,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    }
  }, [planData, weekDays])

  return (
    <div className="space-y-3">
      <OverviewSparkSection
        recommendations={recommendations}
        selectedSubtesId={selectedFocusId}
        onSelectSubtes={setSelectedFocusId}
      />

      {/* Ringkasan target 7 hari */}
      {weekSummary.total > 0 ? (
        <div className="rounded-xl border border-border bg-surface px-3.5 py-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-foreground">
              Progres 7 hari
            </span>
            <span className="font-mono font-bold tabular-nums text-primary">
              {weekSummary.done} / {weekSummary.total} misi ({weekSummary.pct}%)
            </span>
          </div>
          <div
            aria-hidden="true"
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-progress-track"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${weekSummary.pct}%` }}
            />
          </div>
        </div>
      ) : null}

      {/* Grafik batang horizontal 7 subtes (interaktif) */}
      <details className="group rounded-xl border border-border bg-surface px-3.5 py-3">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-foreground">
          <span>Bandingkan penguasaan 7 subtes</span>
          <span className="text-[11px] font-medium text-muted-foreground transition-colors group-open:text-primary">
            Ketuk batang untuk fokus
          </span>
        </summary>
        <div className="mt-3 space-y-2">
          {SUBTES.map((sub) => {
            const rec = recommendations.find((item) => item.id === sub.id)
            const pct = rec?.masteryPct ?? 0
            const isSelected = selectedFocusId === sub.id
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  setSelectedFocusId(sub.id)
                  document
                    .getElementById("starter-subtes-heading")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" })
                }}
                aria-label={`Pilih fokus ${sub.nama}, penguasaan ${pct} persen`}
                className={cn(
                  "flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected ? "bg-primary-soft/60" : "hover:bg-background"
                )}
              >
                <span className="w-9 shrink-0 font-mono text-xs font-bold text-foreground">
                  {sub.singkat}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-progress-track">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: `var(--color-chart-${sub.id}, var(--color-primary))`,
                    }}
                  />
                </div>
                <span className="w-9 shrink-0 text-right font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                  {pct}%
                </span>
              </button>
            )
          })}
        </div>
      </details>

      <div className="p-3 sm:p-4 rounded-xl border border-border/50 bg-surface/30">
        <div
          role="group"
          aria-label="Pilih hari untuk melihat rencana belajar"
          className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {weekDays.map((day) => (
            <button
              key={day.key}
              type="button"
              aria-label={day.accessibleLabel}
              aria-pressed={activeDay === day.key}
              onClick={() => {
                setActiveDay(day.key)
                setTaskError(null)
                setIsAdding(true)
              }}
              className={`flex min-h-14 min-w-14 shrink-0 snap-start flex-col items-center justify-center rounded-lg border px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-w-0 ${
                activeDay === day.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/60 bg-background text-muted-foreground hover:border-primary/50"
              }`}
            >
              <span className="text-xs font-semibold">{day.label}</span>
              <span className="mt-0.5 text-base font-bold tabular-nums">{day.date}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 sm:p-4 space-y-3 bg-transparent">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-lg font-bold text-transparent sm:text-xl">
              Timeline Belajar
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatLongDateId(activeDate)}
            </p>
          </div>
          <Button
            type="button"
            onClick={() => {
              setTaskError(null)
              setIsAdding((current) => !current)
            }}
            aria-expanded={isAdding}
            aria-controls={isAdding ? "new-study-task" : undefined}
            variant="primary"
            className="w-full sm:w-auto"
          >
            <Plus aria-hidden="true" className="size-4" />
            {isAdding ? "Tutup Form" : "Tambah Misi"}
          </Button>
        </div>

        {isAdding && (
          <form
            id="new-study-task"
            aria-labelledby="new-study-task-heading"
            onSubmit={handleAddTask}
            className="mb-6 rounded-lg border border-border bg-background p-3 sm:p-4"
          >
            <h3
              id="new-study-task-heading"
              className="mb-3 text-sm font-bold text-foreground"
            >
              Buat misi belajar
            </h3>
            <div className="mb-3 grid gap-3 sm:grid-cols-2">
              <Field label="Judul kegiatan" htmlFor="weekly-plan-title">
                <Input
                  id="weekly-plan-title"
                  placeholder="Contoh: Latihan soal PU"
                  value={newTask.title}
                  onChange={(event) => {
                    setTaskError(null)
                    setNewTask({ ...newTask, title: event.target.value })
                  }}
                  required
                />
              </Field>
              <Field label="Subtes" htmlFor="weekly-plan-subtes">
                <Select
                  id="weekly-plan-subtes"
                  value={newTask.subtesId}
                  onChange={(event) =>
                    setNewTask({ ...newTask, subtesId: event.target.value })
                  }
                >
                  {SUBTES.map((subtes) => (
                    <option key={subtes.id} value={subtes.singkat}>
                      {subtes.singkat} · {subtes.nama}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Jam mulai" htmlFor="weekly-plan-start">
                <Input
                  id="weekly-plan-start"
                  type="time"
                  value={newTask.startTime}
                  onChange={(event) => {
                    setTaskError(null)
                    setNewTask({ ...newTask, startTime: event.target.value })
                  }}
                  required
                />
              </Field>
              <Field label="Jam selesai" htmlFor="weekly-plan-end">
                <Input
                  id="weekly-plan-end"
                  type="time"
                  value={newTask.endTime}
                  onChange={(event) => {
                    setTaskError(null)
                    setNewTask({ ...newTask, endTime: event.target.value })
                  }}
                  required
                />
              </Field>
              <Field label="Jenis kegiatan" htmlFor="weekly-plan-type">
                <Select
                  id="weekly-plan-type"
                  value={newTask.type}
                  onChange={(event) => {
                    if (isActivityType(event.target.value)) {
                      setNewTask({
                        ...newTask,
                        type: event.target.value,
                      })
                    }
                  }}
                >
                  {Object.entries(ACTIVITY_LABELS).map(([type, label]) => (
                    <option key={type} value={type}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {taskError ? (
              <p
                className="mb-3 text-sm font-medium text-destructive-strong"
                role="alert"
              >
                {taskError}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsAdding(false)}
              >
                Batal
              </Button>
              <Button type="submit">Simpan misi</Button>
            </div>
          </form>
        )}

        {planError ? (
          <p
            className="mb-3 text-sm font-medium text-destructive-strong"
            role="alert"
          >
            {planError}
          </p>
        ) : null}

        <div className="space-y-4">
          {activeTasks.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-border py-8 text-center sm:py-10">
              <p className="text-sm font-medium text-foreground">
                Belum ada jadwal untuk tanggal ini.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Buat satu misi pertama untuk mulai menyusun rencana.
              </p>
              <Button
                type="button"
                className="mt-4"
                onClick={() => {
                  setTaskError(null)
                  setIsAdding(true)
                }}
              >
                <Plus aria-hidden="true" className="size-4" />
                Tambah misi pertama
              </Button>
            </div>
          ) : (
            activeTasks.map((task, index) => {
              const now = new Date()
              const taskEndTime = new Date(`${task.date}T${task.endTime}`)
              const isMissed = !task.isCompleted && taskEndTime < now

              return (
                <div key={task.id} className="group flex gap-3 sm:gap-4">
                  <div className="w-14 sm:w-16 shrink-0 pt-2 text-right">
                    <p className={`text-sm font-bold ${isMissed ? "text-destructive" : "text-foreground"}`}>{task.startTime}</p>
                    <p className="text-xs text-muted-foreground">{task.endTime}</p>
                  </div>

                  <div className="flex flex-col items-center mt-2">
                    <div className={`size-3 rounded-full ${task.isCompleted ? "bg-primary" : isMissed ? "bg-destructive" : ACTIVITY_DOT[task.type]}`} />
                    {index !== activeTasks.length - 1 && <div className="w-px h-full bg-border my-1" />}
                  </div>

                  <div className="flex min-w-0 flex-1 items-stretch gap-2">
                    <button
                      type="button"
                      aria-pressed={task.isCompleted}
                      aria-label={`${task.isCompleted ? "Tandai belum selesai" : "Tandai selesai"}: ${task.title}`}
                      onClick={() => toggleTask(task.id)}
                      className={`flex min-h-16 min-w-0 flex-1 flex-col items-start justify-center text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        task.isCompleted
                          ? "border-l-2 border-success pl-4 bg-transparent"
                          : isMissed
                            ? "border-l-2 border-destructive pl-4 bg-transparent"
                            : "border-l-2 border-primary pl-4 bg-transparent"
                      }`}
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        {task.isCompleted ? (
                          <CheckCircle2
                            aria-hidden="true"
                            className="size-4 text-success-strong"
                          />
                        ) : null}
                        <span
                          className={cn(
                            "rounded-sm border px-2 py-0.5 text-xs font-semibold",
                            ACTIVITY_BADGE[task.type]
                          )}
                        >
                          {task.subtesId}
                        </span>
                        {isMissed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive-strong">
                            <AlertCircle aria-hidden="true" className="size-3.5" />
                            Terlewat
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={`mt-2 text-sm font-semibold ${
                          task.isCompleted
                            ? "text-muted-foreground line-through"
                            : "text-foreground"
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className={cn("mt-1 text-xs font-medium", ACTIVITY_TEXT[task.type])}>
                        {ACTIVITY_LABELS[task.type]}
                      </span>
                    </button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Hapus misi: ${task.title}`}
                      onClick={() => setPendingDelete(task)}
                      className="size-12 shrink-0 self-center text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      <Dialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Hapus misi?"
        description={
          pendingDelete
            ? `Misi "${pendingDelete.title}" akan dihapus dari rencana hari ini.`
            : undefined
        }
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setPendingDelete(null)}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (pendingDelete) deleteTask(pendingDelete.id)
            }}
          >
            Hapus misi
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
