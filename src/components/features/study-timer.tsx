"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Flame, Pause, Play, RotateCcw, Timer } from "lucide-react"
import { STORAGE_KEYS, SUBTES } from "@/lib/constants"
import {
  DEFAULT_TIMER,
  type TimerSettings,
  type TimerStats,
} from "@/lib/types"
import { lastNDays, localDateKey, parseDateKey } from "@/lib/utils"
import { useLocalStorageState } from "@/lib/use-local-storage"
import {
  normalizeTimerSettings,
  normalizeTimerStats,
} from "@/lib/normalize"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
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

function activeStreak(stats: TimerStats, todayKey: string | null): number {
  if (!stats.lastStudyDate || !todayKey) return 0
  const today = parseDateKey(todayKey)
  if (!today) return 0
  const yesterday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1
  )
  if (
    stats.lastStudyDate === todayKey ||
    stats.lastStudyDate === localDateKey(yesterday)
  ) {
    return stats.streak ?? 0
  }
  return 0
}

export function StudyTimer() {
  const [stats, setStats, statsReady] = useLocalStorageState<TimerStats>(
    STORAGE_KEYS.timer,
    DEFAULT_TIMER,
    normalizeTimerStats
  )
  const [settings, setSettings, settingsReady] =
    useLocalStorageState<TimerSettings>(
      STORAGE_KEYS.timerSettings,
      DEFAULT_TIMER_SETTINGS,
      normalizeTimerSettings
    )
  const [weekDays, setWeekDays] = useState<{ key: string; label: string }[]>([])
  const restoredRef = useRef(false)

  const workMin = Math.max(1, settings.workMin || 25)
  const breakMin = Math.max(1, settings.breakMin || 5)
  const activeSubtes = SUBTES.some((item) => item.id === stats.lastSubtes)
    ? (stats.lastSubtes as string)
    : SUBTES[0].id

  const [phase, setPhase] = useState<Phase>("work")
  const [stage, setStage] = useState<Stage>("idle")
  const [timeLeft, setTimeLeft] = useState(workMin * 60)
  const [announcement, setAnnouncement] = useState(
    "Timer siap. Tekan mulai belajar kalau kamu sudah siap."
  )
  const endAtRef = useRef<number | null>(null)

  const running = stage === "active"
  const phaseSeconds = (phase === "work" ? workMin : breakMin) * 60
  const progress =
    phaseSeconds > 0
      ? Math.min(
          100,
          Math.max(0, ((phaseSeconds - timeLeft) / phaseSeconds) * 100)
        )
      : 0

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
      if (previous.lastStudyDate !== today) {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        nextStreak =
          previous.lastStudyDate === localDateKey(yesterday)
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
        lastStudyDate: today,
      }
    })
  }, [activeSubtes, setStats, workMin])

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

      if (session.phase === "work") logWorkSession()

      setAnnouncement(
        session.phase === "work"
          ? `Sesi fokus ${workMin} menit beres. Waktunya istirahat ${breakMin} menit!`
          : "Istirahat selesai. Lanjut ke sesi fokus berikutnya?"
      )
    },
    [breakMin, logWorkSession, workMin]
  )

  useEffect(() => {
    // Label 7 hari butuh jam perangkat, jadi dihitung setelah hidrasi.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWeekDays(lastNDays(7))
  }, [])

  /* eslint-disable react-hooks/set-state-in-effect -- sesi timer dipulihkan dari localStorage setelah hidrasi */
  useEffect(() => {
    if (!settingsReady || !statsReady || restoredRef.current) return
    restoredRef.current = true

    const stored = readTimerSession()
    if (!stored) {
      setTimeLeft(workMin * 60)
      return
    }

    if (stored.stage === "active" && stored.endAt !== null) {
      const remaining = Math.max(
        0,
        Math.ceil((stored.endAt - Date.now()) / 1000)
      )
      if (remaining > 0) {
        endAtRef.current = stored.endAt
        setPhase(stored.phase)
        setStage("active")
        setTimeLeft(remaining)
        setAnnouncement(
          stored.phase === "work"
            ? "Sesi fokus dilanjutkan."
            : "Istirahat dilanjutkan."
        )
        return
      }

      applyCompletion(stored)
      return
    }

    if (stored.stage === "paused") {
      endAtRef.current = null
      setPhase(stored.phase)
      setStage("paused")
      setTimeLeft(Math.max(0, stored.timeLeft))
      setAnnouncement("Sesi dijeda. Lanjutkan kalau sudah siap.")
      return
    }

    setPhase(stored.phase)
    setStage("idle")
    setTimeLeft((stored.phase === "work" ? workMin : breakMin) * 60)
  }, [applyCompletion, breakMin, settingsReady, statsReady, workMin])
  /* eslint-enable react-hooks/set-state-in-effect */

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
        setStage("idle")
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

  if (!statsReady || !settingsReady) {
    return (
      <Card className="p-6" role="status" aria-live="polite">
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
    <div className="space-y-6">
      <PageHeader
        title="Timer Fokus Belajar"
        description="Atur ritme fokus dan istirahat. Tiap sesi selesai akan menambah menit belajar serta streak harianmu."
      />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="flex flex-col items-center p-6 text-center sm:p-8">
          <div className="flex w-full items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-bold text-foreground">
              <Timer aria-hidden="true" className="size-4 text-primary" />
              {phase === "work" ? "Mode Fokus" : "Mode Istirahat"}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">
              {workMin} menit / {breakMin} menit
            </span>
          </div>

          <div className="mt-4 w-full max-w-xs text-left">
            <Field label="Subtes yang dipelajari" htmlFor="timer-subtes">
              <Select
                id="timer-subtes"
                value={activeSubtes}
                disabled={running}
                onChange={(event) => {
                  const next = event.target.value
                  setStats((previous) => ({ ...previous, lastSubtes: next }))
                }}
              >
                {SUBTES.map((subtes) => (
                  <option key={subtes.id} value={subtes.id}>
                    {subtes.singkat} - {subtes.nama}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="relative mt-6 flex size-60 items-center justify-center sm:size-64">
            <svg
              aria-hidden="true"
              viewBox="0 0 224 224"
              className="absolute inset-0 size-full -rotate-90"
            >
              <circle
                cx="112"
                cy="112"
                r={ringRadius}
                fill="none"
                stroke="var(--color-progress-track)"
                strokeWidth="12"
              />
              <circle
                cx="112"
                cy="112"
                r={ringRadius}
                fill="none"
                stroke={ringColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ringLength}
                strokeDashoffset={ringOffset}
                className="transition-[stroke-dashoffset] duration-500"
              />
            </svg>
            <div
              role="timer"
              aria-label={`Sisa waktu ${formatClock(timeLeft)}`}
              className="relative"
            >
              <p className="font-mono text-5xl font-bold leading-none tabular-nums text-foreground sm:text-6xl">
                {formatClock(timeLeft)}
              </p>
              <p className="mt-3 text-sm font-semibold text-muted-foreground">
                {phase === "work" ? "Sedang fokus" : "Waktunya istirahat"}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {running ? (
              <Button variant="primary" onClick={pause}>
                <Pause aria-hidden="true" className="size-4" />
                Jeda
              </Button>
            ) : (
              <Button variant="primary" onClick={start}>
                <Play aria-hidden="true" className="size-4" />
                {startLabel}
              </Button>
            )}
            <Button variant="secondary" onClick={reset}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Reset sesi
            </Button>
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-5 flex min-h-12 max-w-md items-center justify-center text-sm leading-6 text-muted-foreground"
          >
            {announcement}
          </p>

          <div className="mt-4 w-full max-w-sm">
            <Progress
              value={progress}
              label={`Progres ${phase === "work" ? "sesi belajar" : "istirahat"}`}
              tone={phase === "work" ? "primary" : "success"}
            />
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Konsistensi Belajar
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Streak dihitung dari hari dengan minimal satu sesi fokus
                  tuntas.
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning-strong">
                <Flame aria-hidden="true" className="size-5" />
              </span>
            </div>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-mono text-4xl font-bold tabular-nums text-foreground">
                {streak}
              </span>
              <span className="text-sm font-semibold text-muted-foreground">
                hari streak
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-md bg-background p-3">
                <dt className="text-xs text-muted-foreground">Fokus hari ini</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums text-foreground">
                  {todayMinutes} mnt
                </dd>
              </div>
              <div className="rounded-md bg-background p-3">
                <dt className="text-xs text-muted-foreground">Sesi tuntas</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums text-foreground">
                  {todaySessions}
                </dd>
              </div>
              <div className="rounded-md bg-background p-3">
                <dt className="text-xs text-muted-foreground">7 hari terakhir</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums text-foreground">
                  {weekTotal} mnt
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-bold text-foreground">
              Atur Durasi Sesi
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Jeda dulu sebelum ubah durasi biar sesi yang lagi jalan nggak
              terpotong.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Fokus (menit)" htmlFor="work-min">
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
              <Field label="Istirahat (menit)" htmlFor="break-min">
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
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Ritme Belajar 7 Hari
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Semakin tinggi batang, makin banyak menit fokus yang tuntas di
              hari itu.
            </p>
          </div>
          <p className="text-xs font-semibold text-muted-foreground">
            Total {weekTotal} menit
          </p>
        </div>

        <div className="mt-6">
          <div aria-hidden="true" className="flex h-32 items-end gap-2 sm:gap-3">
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
          <ul className="sr-only">
            {days.map((day, index) => (
              <li key={day.key}>
                {day.label}: {minutesByDay[index]} menit belajar.
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <p className="text-xs leading-5 text-muted-foreground">
        Menit tercatat saat satu sesi fokus selesai penuh. Data timer dan streak
        tersimpan di perangkat ini saja.
      </p>
    </div>
  )
}