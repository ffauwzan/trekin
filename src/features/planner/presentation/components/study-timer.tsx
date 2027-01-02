"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react"
import {
  Flame,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from "lucide-react"
import { STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import {
  DEFAULT_TIMER,
  MAX_REVIEW_COUNT,
  type ChecklistState,
  type StudyMaterialSelection,
  type TimerSettings,
  type TimerStats,
} from "@/core/types"
import {
  getChecklistItemStatus,
  lastNDays,
  localDateKey,
} from "@/core/usecases/utils"
import { useLocalStorageState } from "@/core/database/use-local-storage"
import { activeStreak } from "@/features/gamification/domain/usecases/streak"
import {
  normalizeChecklistProgress,
  normalizeStudyMaterialSelection,
  normalizeTimerSettings,
  normalizeTimerStats,
} from "@/core/usecases/normalize"
import { calculateReviewStatus } from "@/features/checklist/domain/usecases/spaced-repetition"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import {
  QUESTION_LOG_MAX,
  QUESTION_LOG_MIN,
  QUESTION_QUICK_ADD,
  logQuestionCount,
} from "@/features/gamification/domain/usecases/question-milestones"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select } from "@/components/ui/select"

type Phase = "work" | "break"
type Stage = "idle" | "active" | "paused"

type TimerSession = {
  phase: Phase
  stage: Stage
  endAt: number | null
  timeLeft: number
}

const DEFAULT_TIMER_SETTINGS: TimerSettings = { workMin: 25, breakMin: 5 }
const DEFAULT_ANNOUNCEMENT =
  "Siap mulai? Pilih subtes, atur durasi, lalu tekan Mulai belajar."

function parseTimerSession(value: unknown): TimerSession | null {
  if (typeof value !== "object" || value === null) return null
  const raw = value as Record<string, unknown>

  const phase: Phase | null =
    raw.phase === "work" ? "work" : raw.phase === "break" ? "break" : null
  const stage: Stage | null =
    raw.stage === "idle" || raw.stage === "active" || raw.stage === "paused"
      ? raw.stage
      : null
  const timeLeft = Number(raw.timeLeft)
  if (phase === null || stage === null || !Number.isFinite(timeLeft)) {
    return null
  }

  const endAt = raw.endAt === null ? null : Number(raw.endAt)
  if (endAt !== null && !Number.isFinite(endAt)) return null

  return {
    phase,
    stage,
    endAt,
    timeLeft: Math.max(0, Math.round(timeLeft)),
  }
}

function readTimerSession(): TimerSession | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.timerSession)
    return raw ? parseTimerSession(JSON.parse(raw)) : null
  } catch (err) {
    console.warn("Gagal membaca sesi timer:", err)
    return null
  }
}

function writeTimerSession(session: TimerSession): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.timerSession,
      JSON.stringify(session)
    )
  } catch (err) {
    console.warn("Gagal menyimpan sesi timer:", err)
  }
}

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

export function StudyTimer({ subtesId }: { subtesId?: string | null }) {
  const [stats, setStats, statsReady] =
    useLocalStorageState<TimerStats>(
      STORAGE_KEYS.timer,
      DEFAULT_TIMER,
      normalizeTimerStats
    )
  const [selectedMaterial, , selectedMaterialReady, saveSelectedMaterial] =
    useLocalStorageState<StudyMaterialSelection | null>(
      STORAGE_KEYS.studyMaterial,
      null,
      normalizeStudyMaterialSelection
    )
  const [checklist, , checklistReady, saveChecklist] =
    useLocalStorageState<ChecklistState>(
      STORAGE_KEYS.checklist,
      {},
      normalizeChecklistProgress
    )
  const [settings, setSettings, settingsReady] =
    useLocalStorageState<TimerSettings>(
      STORAGE_KEYS.timerSettings,
      DEFAULT_TIMER_SETTINGS,
      normalizeTimerSettings
    )

  const weekDays = lastNDays(7)
  const [isZenMode, setIsZenMode] = useState(false)
  const [selectionSubtesId, setSelectionSubtesId] = useState<string | null>(null)
  const [selectionItemIndex, setSelectionItemIndex] = useState<number | null>(
    null
  )
  const [pickerOpen, setPickerOpen] = useState(false)
  const [focusPickerOpen, setFocusPickerOpen] = useState(false)
  const [autoPickerDismissed, setAutoPickerDismissed] = useState(false)
  const [selectionError, setSelectionError] = useState<string | null>(null)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [planDraftError, setPlanDraftError] = useState<string | null>(null)
  const [questionPromptSubtes, setQuestionPromptSubtes] = useState<string | null>(null)
  const [questionPromptInput, setQuestionPromptInput] = useState("10")
  const [questionPromptError, setQuestionPromptError] = useState<string | null>(null)
  const appliedSubtesRef = useRef<string | null>(null)
  const endAtRef = useRef<number | null>(null)
  const sessionHydratedRef = useRef(false)

  const [manualFocusId, setManualFocusId] = useLocalStorageState<string | null>(
    STORAGE_KEYS.manualFocusSubtes,
    null,
    (value) =>
      typeof value === "string" && SUBTES.some((item) => item.id === value)
        ? value
        : null
  )

  const workMin = Math.max(1, settings.workMin || 25)
  const breakMin = Math.max(1, settings.breakMin || 5)
  const requestedSubtes = SUBTES.find((item) => item.id === subtesId)?.id ?? null
  const manualFocusSubtes = SUBTES.find((item) => item.id === manualFocusId)?.id ?? null
  const selectedSubtes = SUBTES.find(
    (item) => item.id === selectedMaterial?.subtesId
  )?.id
  const activeSubtes =
    requestedSubtes ??
    manualFocusSubtes ??
    selectedSubtes ??
    (SUBTES.some((item) => item.id === stats.lastSubtes)
      ? (stats.lastSubtes as string)
      : SUBTES[0].id)
  const isManualFocusActive =
    manualFocusSubtes !== null && activeSubtes === manualFocusSubtes
  const activeSubtesData =
    SUBTES.find((item) => item.id === activeSubtes) ?? SUBTES[0]
  const activeMaterial =
    selectedMaterial?.subtesId === activeSubtes ? selectedMaterial : null
  const activeMaterialText = activeMaterial
    ? activeSubtesData.items[activeMaterial.itemIndex]
    : null
  const activeMaterialProgress = activeMaterial
    ? checklist[activeMaterial.subtesId]?.[activeMaterial.itemIndex]
    : undefined
  const activeMaterialStatus = getChecklistItemStatus(activeMaterialProgress)
  const activeReviewCount = activeMaterialProgress?.reviewCount ?? 0
  const dialogSubtes =
    SUBTES.find((item) => item.id === selectionSubtesId) ?? activeSubtesData
  const dialogItemIndex =
    selectionItemIndex ??
    (selectedMaterial?.subtesId === dialogSubtes.id
      ? selectedMaterial.itemIndex
      : 0)
  const dialogOpen =
    pickerOpen || (subtesId === "pilih-materi" && !autoPickerDismissed)

  const [phase, setPhase] = useState<Phase>("work")
  const [stage, setStage] = useState<Stage>("idle")
  const [timeLeft, setTimeLeft] = useState(DEFAULT_TIMER_SETTINGS.workMin * 60)
  const [announcement, setAnnouncement] = useState(DEFAULT_ANNOUNCEMENT)

  const allReady =
    statsReady && settingsReady && selectedMaterialReady && checklistReady
  const running = stage === "active"
  const phaseSeconds = (phase === "work" ? workMin : breakMin) * 60
  const progress =
    phaseSeconds > 0
      ? Math.min(
          100,
          Math.max(0, ((phaseSeconds - timeLeft) / phaseSeconds) * 100)
        )
      : 0

  const requestFullscreenSafely = useCallback(() => {
    if (
      typeof document !== "undefined" &&
      !document.fullscreenElement &&
      document.documentElement.requestFullscreen
    ) {
      document.documentElement.requestFullscreen().catch(() => {
        // Abaikan jika browser/iframe menolak; Zen Mode tetap aktif sebagai fallback
      })
    }
  }, [])

  const exitFullscreenSafely = useCallback(() => {
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    }
  }, [])

  const toggleZenMode = () => {
    setIsZenMode((previous) => {
      const next = !previous
      if (next) {
        requestFullscreenSafely()
      } else {
        exitFullscreenSafely()
      }
      return next
    })
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsZenMode(false)
      }
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  useEffect(() => {
    if (!isZenMode) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsZenMode(false)
        exitFullscreenSafely()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [exitFullscreenSafely, isZenMode])

  useEffect(() => {
    if (stage === "active") {
      document.title = `⏳ ${formatClock(timeLeft)} - ${phase === "work" ? "Fokus" : "Istirahat"} | Trekin`
    } else {
      document.title = "Deep Learning | Trekin"
    }

    return () => {
      document.title = "Trekin"
    }
  }, [timeLeft, stage, phase])

  const logWorkSession = useCallback(() => {
    const today = localDateKey()
    setStats((previous) => {
      const dailyMinutes = previous.dailyMinutes ?? {}
      const dailySessions = previous.dailySessions ?? {}
      const dailySubtesMinutes = previous.dailySubtesMinutes ?? {}
      const todaySubtes = dailySubtesMinutes[today] ?? {}
      const nextMinutes = (dailyMinutes[today] ?? 0) + workMin
      const nextSessions = (dailySessions[today] ?? 0) + 1
      const nextSubtesMinutes = (todaySubtes[activeSubtes] ?? 0) + workMin

      let nextStreak = previous.streak ?? 0
      if (previous.lastActiveDate !== today) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        nextStreak =
          previous.lastActiveDate === localDateKey(yesterday)
            ? (previous.streak ?? 0) + 1
            : 1
      }

      return {
        ...previous,
        dailyMinutes: { ...dailyMinutes, [today]: nextMinutes },
        dailySessions: { ...dailySessions, [today]: nextSessions },
        dailySubtesMinutes: {
          ...dailySubtesMinutes,
          [today]: { ...todaySubtes, [activeSubtes]: nextSubtesMinutes },
        },
        lastSubtes: activeSubtes,
        streak: nextStreak,
        lastActiveDate: today,
      }
    })
  }, [activeSubtes, setStats, workMin])

  const recordMaterialProgress = useCallback(() => {
    if (!activeMaterial) return null

    const existing =
      checklist[activeMaterial.subtesId]?.[activeMaterial.itemIndex]
    if (getChecklistItemStatus(existing) === "paham") {
      return "Materi ini sudah Paham (3/3)."
    }

    const today = localDateKey()
    let nextItem: NonNullable<typeof existing>
    let message: string
    if (
      !existing ||
      getChecklistItemStatus(existing) === "belum" ||
      !existing.tanggalMulai
    ) {
      nextItem = {
        status: "dipelajari",
        tanggalMulai: existing?.tanggalMulai ?? today,
        lastReviewDate: existing?.lastReviewDate ?? null,
        reviewCount: existing?.reviewCount ?? 0,
      }
      message =
        "Materi dicatat sebagai Dipelajari. Review pertama dijadwalkan H+2."
    } else {
      const review = calculateReviewStatus(
        existing.tanggalMulai,
        existing.reviewCount
      )
      if (!review.isDue) return null

      const reviewCount = Math.min(
        MAX_REVIEW_COUNT,
        existing.reviewCount + 1
      )
      nextItem = {
        ...existing,
        status: "dipelajari",
        lastReviewDate: today,
        reviewCount,
      }
      message =
        reviewCount === MAX_REVIEW_COUNT
          ? "Review 3/3 selesai. Materi kini berstatus Paham."
          : `Review ${reviewCount}/3 selesai.`
    }

    const nextChecklist: ChecklistState = {
      ...checklist,
      [activeMaterial.subtesId]: {
        ...(checklist[activeMaterial.subtesId] ?? {}),
        [activeMaterial.itemIndex]: nextItem,
      },
    }
    if (!saveChecklist(nextChecklist)) {
      setProgressError(
        "Sesi fokus selesai, tetapi progres materi belum tersimpan. Periksa penyimpanan browser lalu coba lagi."
      )
      return null
    }

    setProgressError(null)
    return message
  }, [activeMaterial, checklist, saveChecklist])

  const applyCompletion = useCallback(
    (session: TimerSession) => {
      const latest = readTimerSession()
      const claimed =
        latest?.stage === "active" && latest.endAt === session.endAt

      const nextPhase: Phase = session.phase === "work" ? "break" : "work"
      const nextTime = (nextPhase === "work" ? workMin : breakMin) * 60

      endAtRef.current = null
      setPhase(nextPhase)
      setStage("idle")
      setTimeLeft(nextTime)
      setIsZenMode(false)
      exitFullscreenSafely()

      if (!claimed) {
        setAnnouncement("Sesi sebelumnya sudah tercatat.")
        return
      }

      writeTimerSession({
        phase: nextPhase,
        stage: "idle",
        endAt: null,
        timeLeft: nextTime,
      })

      const materialMessage =
        session.phase === "work"
          ? (logWorkSession(), setQuestionPromptSubtes(activeSubtes), setQuestionPromptError(null), recordMaterialProgress())
          : null

      setAnnouncement(
        session.phase === "work"
          ? `Sesi fokus ${workMin} menit beres. Waktunya istirahat ${breakMin} menit!${
              materialMessage ? ` ${materialMessage}` : ""
            }`
          : "Istirahat selesai. Lanjut ke sesi fokus berikutnya?"
      )
    },
    [
      activeSubtes,
      breakMin,
      exitFullscreenSafely,
      logWorkSession,
      recordMaterialProgress,
      setAnnouncement,
      workMin,
    ]
  )

  /* eslint-disable react-hooks/set-state-in-effect -- data timer session baru bisa dibaca setelah hidrasi */
  useEffect(() => {
    if (!allReady || sessionHydratedRef.current) return
    sessionHydratedRef.current = true

    const session = readTimerSession()
    if (!session) {
      setTimeLeft(workMin * 60)
      return
    }

    if (session.stage === "active" && session.endAt !== null) {
      const remaining = Math.max(
        0,
        Math.ceil((session.endAt - Date.now()) / 1000)
      )
      if (remaining > 0) {
        endAtRef.current = session.endAt
        setPhase(session.phase)
        setStage("active")
        setTimeLeft(remaining)
        setIsZenMode(true)
        setAnnouncement(
          session.phase === "work"
            ? "Sesi fokus dilanjutkan."
            : "Istirahat dilanjutkan."
        )
      } else {
        applyCompletion(session)
      }
      return
    }

    if (session.stage === "paused") {
      setPhase(session.phase)
      setStage("paused")
      setTimeLeft(Math.max(0, session.timeLeft))
      setAnnouncement("Sesi dijeda. Lanjutkan kalau sudah siap.")
      return
    }

    setPhase(session.phase)
    setStage("idle")
    setTimeLeft((session.phase === "work" ? workMin : breakMin) * 60)
  }, [allReady, applyCompletion, breakMin, workMin])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!statsReady || !requestedSubtes) return
    if (appliedSubtesRef.current === requestedSubtes) return
    appliedSubtesRef.current = requestedSubtes
    setStats((previous) =>
      previous.lastSubtes === requestedSubtes
        ? previous
        : { ...previous, lastSubtes: requestedSubtes }
    )
  }, [requestedSubtes, setStats, statsReady])

  const finishPhase = useCallback(() => {
    const endAt = endAtRef.current
    if (endAt === null) return
    applyCompletion({ phase, stage: "active", endAt, timeLeft: 0 })
  }, [applyCompletion, phase])

  useEffect(() => {
    if (!running) return

    const interval = window.setInterval(() => {
      const endAt = endAtRef.current
      if (endAt === null) return
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setTimeLeft(remaining)

      if (remaining === 0) {
        window.clearInterval(interval)
        finishPhase()
      }
    }, 250)

    return () => window.clearInterval(interval)
  }, [finishPhase, running])

  const start = () => {
    const fallback = (phase === "work" ? workMin : breakMin) * 60
    const seconds = timeLeft > 0 ? timeLeft : fallback
    if (timeLeft <= 0) setTimeLeft(seconds)
    endAtRef.current = Date.now() + seconds * 1000
    setStage("active")
    setIsZenMode(true)
    requestFullscreenSafely()
    writeTimerSession({
      phase,
      stage: "active",
      endAt: endAtRef.current,
      timeLeft: seconds,
    })
    setAnnouncement(
      phase === "work" ? "Sesi fokus dimulai." : "Istirahat dimulai."
    )
  }

  const pause = () => {
    const endAt = endAtRef.current
    const remaining =
      endAt === null
        ? timeLeft
        : Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
    setTimeLeft(remaining)
    endAtRef.current = null
    setStage("paused")
    writeTimerSession({
      phase,
      stage: "paused",
      endAt: null,
      timeLeft: remaining,
    })
    setAnnouncement("Timer dijeda. Sisa waktumu aman.")
  }

  const reset = () => {
    endAtRef.current = null
    setStage("idle")
    setPhase("work")
    setTimeLeft(workMin * 60)
    writeTimerSession({
      phase: "work",
      stage: "idle",
      endAt: null,
      timeLeft: workMin * 60,
    })
    setAnnouncement("Timer direset ke sesi fokus.")
    setIsZenMode(false)
    exitFullscreenSafely()
  }

  const openMaterialPicker = () => {
    setSelectionSubtesId(activeSubtes)
    setSelectionItemIndex(activeMaterial?.itemIndex ?? 0)
    setSelectionError(null)
    setPickerOpen(true)
  }

  const closeMaterialPicker = () => {
    setPickerOpen(false)
    setAutoPickerDismissed(true)
    if (subtesId === "pilih-materi") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#deep-learning`
      )
    }
  }

  const scheduleActiveMaterial = () => {
    if (!activeMaterialText) return
    try {
      window.sessionStorage.setItem(
        STORAGE_KEYS.weeklyPlanDraft,
        JSON.stringify({
          title: activeMaterialText,
          subtesId: activeSubtesData.singkat,
        })
      )
    } catch (error) {
      console.error("Gagal menyiapkan materi ke Rencana Belajar:", error)
      setPlanDraftError(
        "Materi belum bisa dibawa ke Rencana Belajar. Periksa penyimpanan browser lalu coba lagi."
      )
      return
    }

    setPlanDraftError(null)
    window.location.hash = "#rencana"
  }

  const saveMaterialSelection = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (running) return

    const itemIndex = dialogItemIndex
    const text = dialogSubtes.items[itemIndex]
    if (!text) {
      setSelectionError("Pilih materi yang tersedia.")
      return
    }

    const selection = { subtesId: dialogSubtes.id, itemIndex }
    if (!saveSelectedMaterial(selection)) {
      setSelectionError(
        "Pilihan materi belum tersimpan. Periksa penyimpanan browser lalu coba lagi."
      )
      return
    }

    setStats((previous) => ({ ...previous, lastSubtes: dialogSubtes.id }))
    setSelectionError(null)
    setPickerOpen(false)
    setAutoPickerDismissed(true)
    if (subtesId === "pilih-materi") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#deep-learning/${dialogSubtes.id}`
      )
    }
    setAnnouncement(`Target belajar dipilih: ${text}`)
  }

  const updateSetting = (key: keyof TimerSettings, rawValue: string) => {
    const parsed = Number(rawValue)
    const safe = Number.isFinite(parsed)
      ? Math.min(120, Math.max(1, Math.round(parsed)))
      : DEFAULT_TIMER_SETTINGS[key]
    setSettings((previous) => ({ ...previous, [key]: safe }))

    if (!running && stage === "idle") {
      if (key === "workMin" && phase === "work") setTimeLeft(safe * 60)
      if (key === "breakMin" && phase === "break") setTimeLeft(safe * 60)
    }
  }

  const days = weekDays
  const minutesByDay = days.map(
    (day) => (stats.dailyMinutes ?? {})[day.key] ?? 0
  )
  const maxMinutes = Math.max(...minutesByDay, 1)
  const weekTotal = minutesByDay.reduce((total, minutes) => total + minutes, 0)
  const today = days.length > 0 ? days[days.length - 1].key : null
  const todayMinutes = today ? (stats.dailyMinutes ?? {})[today] ?? 0 : 0
  const todaySessions = today ? (stats.dailySessions ?? {})[today] ?? 0 : 0
  const streak = activeStreak(stats, today)

  const ringRadius = 96
  const ringLength = 2 * Math.PI * ringRadius
  const ringOffset = ringLength - (progress / 100) * ringLength
  const ringColor =
    phase === "work" ? "var(--color-primary)" : "var(--color-success)"

  const startLabel =
    stage === "paused"
      ? "Lanjutkan"
      : phase === "work"
        ? "Mulai belajar"
        : "Mulai istirahat"

  if (!allReady) {
    return (
      <Card className="p-4" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">
          Menyiapkan timer belajar...
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Mengambil data sesi belajarmu di perangkat ini.
        </p>
      </Card>
    )
  }

  return (
    <div
      className={`space-y-4 transition-all duration-500 ${isZenMode ? "fixed inset-0 z-50 flex flex-col justify-center overflow-y-auto bg-background p-4 sm:p-4" : ""}`}
    >
      <div
        className={`grid gap-4 ${isZenMode ? "mx-auto w-full max-w-2xl grid-cols-1" : "lg:grid-cols-[1.15fr_0.85fr]"}`}
      >
        {/* KARTU UTAMA TIMER */}
        <div
          className={`relative mx-auto flex w-full flex-col items-center text-center text-foreground ${isZenMode ? "p-3 sm:p-4" : "max-w-sm"}`}
        >
          {isZenMode && (
            <button
              type="button"
              onClick={toggleZenMode}
              aria-label="Keluar dari mode fokus"
              className="absolute top-4 right-4 p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              <Minimize className="size-6" />
            </button>
          )}

          {!isZenMode && (
            <>
              <div className="flex w-full items-center justify-between gap-3">
                {phase === "work" ? (
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => setFocusPickerOpen(true)}
                    aria-label={`Fokus subtes ${activeSubtesData.nama}. Ketuk untuk mengganti fokus subtes`}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-bold text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-default disabled:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Timer aria-hidden="true" className="size-4 text-primary" />
                    <span>Fokus · {activeSubtesData.singkat}</span>
                    {isManualFocusActive ? (
                      <span className="rounded-full bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        Manual
                      </span>
                    ) : null}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-bold text-foreground">
                    <Timer aria-hidden="true" className="size-4 text-primary" />
                    Mode Istirahat
                  </span>
                )}
                <span className="text-xs font-semibold text-muted-foreground">
                  {workMin}/ {breakMin}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleZenMode}
                  aria-label="Buka mode fokus"
                  title="Buka mode fokus"
                >
                  <Maximize aria-hidden="true" className="size-4" />
                </Button>
              </div>

              <div className="mt-4 w-full max-w-xs text-left">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={openMaterialPicker}
                  disabled={running}
                  className="w-full"
                >
                  Apa yang akan dipelajari?
                </Button>
                {activeMaterialText ? (
                  <div className="mt-3 space-y-2 rounded-md border border-border bg-background p-3 text-left">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Target materi · {activeSubtesData.singkat}
                    </p>
                    <p className="text-sm font-semibold text-foreground">
                      {activeMaterialText}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {activeMaterialStatus === "paham"
                        ? "Paham · 3/3"
                        : activeMaterialStatus === "dipelajari"
                          ? `Dipelajari · ${activeReviewCount}/3`
                          : "Belum dipelajari · 0/3"}
                    </p>
                    <a
                      href={`#materi/${activeSubtesData.id}`}
                      className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      Lihat progres materi
                    </a>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={scheduleActiveMaterial}
                      className="min-h-11"
                    >
                      Tambahkan ke Rencana Belajar
                    </Button>
                  </div>
                ) : (
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    Pilih subtes dan materi agar sesi fokusmu punya target yang
                    jelas.
                  </p>
                )}
                {selectionError ? (
                  <p
                    className="mt-2 text-sm text-destructive-strong"
                    role="alert"
                  >
                    {selectionError}
                  </p>
                ) : null}
                {progressError ? (
                  <p
                    className="mt-2 text-sm text-destructive-strong"
                    role="alert"
                  >
                    {progressError}
                  </p>
                ) : null}
                {planDraftError ? (
                  <p
                    className="mt-2 text-sm text-destructive-strong"
                    role="alert"
                  >
                    {planDraftError}
                  </p>
                ) : null}
              </div>
            </>
          )}

          {/* Lingkaran Timer */}
          <div
            className={`relative flex items-center justify-center transition-all duration-500 ${isZenMode ? "mt-0 size-56 min-[400px]:size-64 sm:size-96" : "mt-6 size-60 sm:size-64"}`}
          >
            {isZenMode && (
              <div className="absolute inset-0 z-0 rounded-full bg-primary/20 blur-[80px]" />
            )}

            <svg
              aria-hidden="true"
              viewBox="0 0 224 224"
              className="absolute inset-0 z-10 size-full -rotate-90"
            >
              <circle
                cx="112"
                cy="112"
                r={ringRadius}
                fill="none"
                stroke="var(--color-progress-track)"
                strokeWidth={isZenMode ? "8" : "12"}
              />
              <circle
                cx="112"
                cy="112"
                r={ringRadius}
                fill="none"
                stroke={ringColor}
                strokeWidth={isZenMode ? "8" : "12"}
                strokeLinecap="round"
                strokeDasharray={ringLength}
                strokeDashoffset={ringOffset}
                className="transition-[stroke-dashoffset] duration-500"
              />
            </svg>

            <div
              role="timer"
              aria-label={`Sisa waktu ${formatClock(timeLeft)}`}
              className="relative z-20"
            >
              <p
                className={`font-mono leading-none font-bold text-foreground tabular-nums transition-all duration-500 ${isZenMode ? "text-7xl sm:text-9xl" : "text-4xl sm:text-6xl"}`}
              >
                {formatClock(timeLeft)}
              </p>
              <p
                className={`mt-3 font-semibold text-muted-foreground ${isZenMode ? "text-lg" : "text-sm"}`}
              >
                {phase === "work" ? "Waktu Fokus" : "Waktu Istirahat"}
              </p>
            </div>
          </div>

          {/* Tombol Kontrol */}
          <div
            className={`flex flex-wrap items-center justify-center gap-3 ${isZenMode ? "mt-12" : "mt-7"}`}
          >
            {running ? (
              <Button
                variant="primary"
                onClick={pause}
                className={isZenMode ? "rounded-xl px-10 py-6 text-lg" : ""}
              >
                <Pause
                  aria-hidden="true"
                  className={isZenMode ? "mr-2 size-6" : "size-4"}
                />
                Jeda
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={start}
                className={isZenMode ? "rounded-xl px-10 py-6 text-lg" : ""}
              >
                <Play
                  aria-hidden="true"
                  className={isZenMode ? "mr-2 size-6" : "size-4"}
                />
                {startLabel}
              </Button>
            )}
            {!isZenMode && (
              <Button variant="secondary" onClick={reset}>
                <RotateCcw aria-hidden="true" className="size-4" />
                Reset sesi
              </Button>
            )}
          </div>

          {!isZenMode && (
            <>
              <p
                role="status"
                aria-live="polite"
                className="mt-5 flex min-h-12 max-w-md items-center justify-center text-sm leading-6 text-muted-foreground"
              >
                {announcement}
              </p>

              {questionPromptSubtes && (
                <div className="mt-3 w-full max-w-sm rounded-xl border border-border bg-surface p-3 text-left">
                  <p className="text-xs font-semibold text-foreground">
                    Catat jumlah soal sesi ini ({SUBTES.find((s) => s.id === questionPromptSubtes)?.singkat ?? questionPromptSubtes.toUpperCase()})
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Opsional — masuk ke milestone soal di halaman Profil.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {QUESTION_QUICK_ADD.map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => {
                          const res = logQuestionCount(questionPromptSubtes, qty)
                          if (res.ok) {
                            const code = SUBTES.find((s) => s.id === questionPromptSubtes)?.singkat ?? questionPromptSubtes.toUpperCase()
                            setAnnouncement(`+${qty} soal ${code} tercatat (total ${res.nextTotal ?? qty} soal).`)
                            setQuestionPromptSubtes(null)
                          } else {
                            setQuestionPromptError(res.error ?? "Gagal mencatat soal.")
                          }
                        }}
                        className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-3 font-mono text-xs font-semibold tabular-nums text-foreground hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        +{qty}
                      </button>
                    ))}
                  </div>
                  <form
                    className="mt-2 flex flex-wrap items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const res = logQuestionCount(questionPromptSubtes, questionPromptInput)
                      if (res.ok) {
                        const code = SUBTES.find((s) => s.id === questionPromptSubtes)?.singkat ?? questionPromptSubtes.toUpperCase()
                        setAnnouncement(`+${res.entry?.count ?? 0} soal ${code} tercatat (total ${res.nextTotal ?? 0} soal).`)
                        setQuestionPromptSubtes(null)
                        setQuestionPromptError(null)
                      } else {
                        setQuestionPromptError(res.error ?? "Input tidak valid.")
                      }
                    }}
                  >
                    <input
                      type="number"
                      inputMode="numeric"
                      min={QUESTION_LOG_MIN}
                      max={QUESTION_LOG_MAX}
                      value={questionPromptInput}
                      onChange={(e) => setQuestionPromptInput(e.target.value)}
                      aria-label="Jumlah soal sesi ini"
                      className="min-h-11 w-20 rounded-md border border-input bg-background px-2.5 font-mono text-base tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center rounded-md bg-primary-strong px-3.5 text-xs font-semibold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQuestionPromptSubtes(null)
                        setQuestionPromptError(null)
                      }}
                      className="inline-flex min-h-11 items-center rounded-md px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Lewati
                    </button>
                  </form>
                  {questionPromptError && (
                    <p role="alert" className="mt-1.5 text-xs text-destructive-strong">
                      {questionPromptError}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-4 w-full max-w-sm">
                <Progress
                  value={progress}
                  label={`Progres ${phase === "work" ? "sesi belajar" : "istirahat"}`}
                  tone={phase === "work" ? "primary" : "success"}
                />
              </div>
            </>
          )}
        </div>

        {/* SIDEBAR KANAN */}
        {!isZenMode && (
          <div className="space-y-4">
            <Card className="p-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    Streak Belajar
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Satu sesi fokus tuntas menambah streak satu hari.
                  </p>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning-strong">
                  <Flame aria-hidden="true" className="size-5" />
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-black text-foreground tabular-nums sm:text-5xl">
                  {streak}
                </span>
                <span className="text-sm font-semibold text-muted-foreground">
                  hari streak
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 divide-y sm:divide-y-0 sm:divide-x">
                <div className="rounded-md bg-background p-3">
                  <dt className="text-xs text-muted-foreground">
                    Fokus hari ini
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-foreground tabular-nums">
                    {todayMinutes} mnt
                  </dd>
                </div>
                <div className="rounded-md bg-background p-3">
                  <dt className="text-xs text-muted-foreground">Sesi tuntas</dt>
                  <dd className="mt-1 text-lg font-bold text-foreground tabular-nums">
                    {todaySessions}
                  </dd>
                </div>
                <div className="rounded-md bg-background p-3">
                  <dt className="text-xs text-muted-foreground">
                    7 hari terakhir
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-foreground tabular-nums">
                    {weekTotal} mnt
                  </dd>
                </div>
              </dl>
            </Card>

            <Card className="p-3 sm:p-4">
              <h2 className="text-lg font-bold text-foreground">
                Set your focus
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Focus" htmlFor="work-min">
                  <Input
                    id="work-min"
                    type="number"
                    min={1}
                    max={120}
                    value={workMin}
                    onChange={(event) =>
                      updateSetting("workMin", event.target.value)
                    }
                    disabled={running}
                  />
                </Field>
                <Field label="Break" htmlFor="break-min">
                  <Input
                    id="break-min"
                    type="number"
                    min={1}
                    max={120}
                    value={breakMin}
                    onChange={(event) =>
                      updateSetting("breakMin", event.target.value)
                    }
                    disabled={running}
                  />
                </Field>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* CHART 7 HARI */}
      {!isZenMode && (
        <>
          <Card className="p-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Ritme Belajar 7 Hari
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tinggi grafik sejalan dengan lama waktu fokus belajarmu.
                </p>
              </div>
              <p className="text-xs font-semibold text-muted-foreground">
                Total {weekTotal} menit
              </p>
            </div>

            <div className="mt-6">
              <div
                aria-hidden="true"
                className="flex h-32 items-end gap-2 sm:gap-3"
              >
                {days.map((day, index) => {
                  const minutes = minutesByDay[index]
                  const height =
                    minutes === 0
                      ? 0
                      : Math.max(6, Math.round((minutes / maxMinutes) * 100))
                  return (
                    <div
                      key={day.key}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="relative flex h-24 w-full items-end overflow-hidden rounded-sm bg-background">
                        <div
                          className="w-full rounded-sm bg-primary-strong transition-[height] duration-300"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        {day.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </Card>

          <p className="text-xs leading-5 text-muted-foreground">
            Menit tercatat saat satu sesi fokus selesai penuh. Data timer dan
            streak tersimpan di perangkat ini saja.
          </p>
        </>
      )}

      <Dialog
        open={dialogOpen}
        onClose={closeMaterialPicker}
        title="Apa yang akan dipelajari?"
        description="Pilih subtes dan satu materi sebagai target sesi fokus."
      >
        <form onSubmit={saveMaterialSelection} className="space-y-4">
          <Field label={dialogSubtes.singkat} htmlFor="study-material-subtes">
            <Select
              id="study-material-subtes"
              aria-label="Subtes"
              value={dialogSubtes.id}
              disabled={running}
              onChange={(event) => {
                setSelectionSubtesId(event.target.value)
                setSelectionItemIndex(0)
              }}
            >
              {SUBTES.map((subtes) => (
                <option key={subtes.id} value={subtes.id}>
                  {subtes.singkat} · {subtes.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Materi" htmlFor="study-material-item">
            <Select
              id="study-material-item"
              value={String(dialogItemIndex)}
              disabled={running}
              onChange={(event) =>
                setSelectionItemIndex(Number(event.target.value))
              }
            >
              {dialogSubtes.items.map((item, index) => (
                <option key={index} value={index}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
          {running ? (
            <p className="text-sm text-muted-foreground" role="status">
              Jeda sesi fokus sebelum mengganti target materi.
            </p>
          ) : null}
          {selectionError ? (
            <p className="text-sm text-destructive-strong" role="alert">
              {selectionError}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Button type="submit" disabled={running}>
              Simpan pilihan
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={focusPickerOpen}
        onClose={() => setFocusPickerOpen(false)}
        title="Pilih Fokus Subtes"
        description="Simpan subtes fokus manual untuk Rencana Belajar dan Timer, atau kembali mengikuti rekomendasi sistem."
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SUBTES.map((item) => {
              const isManual = manualFocusSubtes === item.id
              const isActive = activeSubtes === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isManual}
                  onClick={() => {
                    setManualFocusId(item.id)
                    setStats((previous) => ({ ...previous, lastSubtes: item.id }))
                    setFocusPickerOpen(false)
                    setAnnouncement(`Fokus subtes diubah ke ${item.nama}.`)
                    if (typeof window !== "undefined") {
                      window.history.replaceState(
                        null,
                        "",
                        `${window.location.pathname}${window.location.search}#deep-learning/${item.id}`
                      )
                    }
                  }}
                  className={`flex min-h-12 cursor-pointer flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                    isManual
                      ? "border-primary bg-primary text-primary-foreground"
                      : isActive
                        ? "border-primary/50 bg-primary-soft/50 text-foreground"
                        : "border-border bg-background text-foreground hover:border-primary/50"
                  }`}
                >
                  <span className="text-xs font-bold">{item.singkat}</span>
                  <span
                    className={`line-clamp-1 text-[11px] ${
                      isManual ? "text-primary-foreground/85" : "text-muted-foreground"
                    }`}
                  >
                    {item.nama}
                  </span>
                </button>
              )
            })}
          </div>

          {manualFocusSubtes ? (
            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              <p className="text-xs text-muted-foreground">
                Fokus manual aktif: <strong className="text-foreground">{activeSubtesData.singkat}</strong>
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setManualFocusId(null)
                  setFocusPickerOpen(false)
                  setAnnouncement("Fokus subtes kembali mengikuti rekomendasi sistem.")
                }}
              >
                Ikuti rekomendasi
              </Button>
            </div>
          ) : null}
        </div>
      </Dialog>
    </div>
  )
}


