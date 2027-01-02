"use client"

import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Flame,
  Pin,
  Plus,
  Timer,
  Trophy,
  Upload,
  User,
} from "lucide-react"
import { ProgressBar } from "@/components/ui/progress-bar"
import { ProgressRing } from "@/components/ui/progress-ring"
import { cn } from "@/core/usecases/utils"
import { LencanaPanel } from "@/features/gamification/presentation/components/lencana-panel"
import { PencapaianPanel } from "@/features/gamification/presentation/components/pencapaian-panel"
import { SubtestBadgeEmblem } from "@/features/gamification/presentation/components/subtest-badge-emblem"
import { UndoToast } from "@/components/ui/undo-toast"
import { TrekinToast } from "@/components/ui/trekin-toast"
import { MAX_BADGE_PINS } from "@/features/gamification/domain/usecases/badge-progress"
import { SUBTEST_BADGE_THEME } from "@/features/gamification/data/models/milestone-theme"
import { usePinnedIds } from "@/core/database/use-pinned"
import { useLocalStorageState } from "@/core/database/use-local-storage"
import { normalizeStringList, normalizeTimerStats } from "@/core/usecases/normalize"
import {
  STORAGE_ERROR_EVENT,
  STORAGE_KEYS,
  SUBTES,
  type SubtestCode,
} from "@/core/config/constants"
import { DEFAULT_TIMER, type TimerStats } from "@/core/types"
import { loadFromStorage, localDateKey } from "@/core/usecases/utils"
import { computeProfileStats, type ProfileStats } from "@/features/overview/domain/usecases/profile-stats"
import { readDashboardData } from "@/features/overview/domain/usecases/dashboard-data"
import { exportAllData } from "@/core/database/export-data"
import { ExportReminderPopup } from "@/features/overview/presentation/components/export-reminder"
import { QuestionMilestoneSection } from "@/features/gamification/presentation/components/question-milestone-section"


const ONBOARDING_STORAGE_KEY = "trekin_onboarding"

type OnboardingProfile = {
  name: string
  campus: string
  major: string
  score: number | null
}

function readOnboardingProfile(): OnboardingProfile {
  const stored = loadFromStorage<unknown>(ONBOARDING_STORAGE_KEY, null)
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
    return { name: "", campus: "", major: "", score: null }
  }
  const data = (stored as { data?: unknown }).data
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { name: "", campus: "", major: "", score: null }
  }
  const profile = data as {
    name?: unknown
    campus?: unknown
    major?: unknown
    score?: unknown
  }
  const score = Number(profile.score)
  return {
    name: typeof profile.name === "string" ? profile.name.trim() : "",
    campus: typeof profile.campus === "string" ? profile.campus.trim() : "",
    major: typeof profile.major === "string" ? profile.major.trim() : "",
    score:
      profile.score !== "" &&
      profile.score !== null &&
      profile.score !== undefined &&
      Number.isFinite(score)
        ? score
        : null,
  }
}

function ActionLink({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string
  children: ReactNode
  variant?: "primary" | "secondary"
  className?: string
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none sm:w-auto",
        variant === "primary"
          ? "bg-primary-strong text-white shadow-press hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm"
          : "border border-input bg-surface text-foreground hover:bg-background active:bg-primary-soft",
        className
      )}
    >
      {children}
    </a>
  )
}

export function TrekinProfile() {
  const [panel, setPanel] = useState<"lencana" | "pencapaian" | null>(null)
  const [lencanaInitialFilter, setLencanaInitialFilter] = useState<"all" | "unlocked">("all")
  const [profileName, setProfileName] = useState("")
  const [profileTarget, setProfileTarget] = useState({
    university: "",
    major: "",
    score: null as number | null,
  })
  const [lastClaim, setLastClaim] = useState<{ xp: number } | null>(null)
  const [lastEvicted, setLastEvicted] = useState<string | null>(null)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [stats, setStats] = useState<ProfileStats | null>(null)
  const [missionsExpanded, setMissionsExpanded] = useState(false)
  const [missionFilter, setMissionFilter] = useState<"all" | "Daily" | "Weekly" | "Rare">("all")
  const [backupOpen, setBackupOpen] = useState(false)
  const [backupStatus, setBackupStatus] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const [toastOpen, setToastOpen] = useState(false)
  const [toastTitle, setToastTitle] = useState("")
  const [toastDescription, setToastDescription] = useState("")

  /* today dan weekKey dihitung di useEffect agar tidak menyebabkan
   * hydration mismatch antara SSR (server) dan render awal di klien. */
  const [todayKey, setTodayKey] = useState<string | null>(null)
  const [weekKeyValue, setWeekKeyValue] = useState<string | null>(null)

  const [manualFocusId] = useLocalStorageState<string | null>(
    STORAGE_KEYS.manualFocusSubtes,
    null,
    (value) =>
      typeof value === "string" && SUBTES.some((item) => item.id === value)
        ? value
        : null
  )
  const [timerStats] = useLocalStorageState<TimerStats>(
    STORAGE_KEYS.timer,
    DEFAULT_TIMER,
    normalizeTimerStats
  )

  const manualFocusSubtes =
    SUBTES.find((item) => item.id === manualFocusId) ?? null

  const subtesFocusBreakdown = SUBTES.map((sub) => {
    let minutes = 0
    for (const dayMap of Object.values(timerStats.dailySubtesMinutes ?? {})) {
      minutes += dayMap?.[sub.id] ?? 0
    }
    return { id: sub.id, singkat: sub.singkat, minutes }
  })
    .filter((item) => item.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes)

  const totalBreakdownMinutes = subtesFocusBreakdown.reduce(
    (sum, item) => sum + item.minutes,
    0
  )

  const handleExportData = () => {
    const result = exportAllData()
    setBackupStatus({
      type: result.success ? "success" : "error",
      message: result.message,
    })
    setTimeout(() => setBackupStatus(null), 4000)
  }

  async function importAllData(file: File) {
    try {
      const text = await file.text()
      const data = JSON.parse(text)

      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Format file cadangan tidak valid.")
      }

      let imported = 0
      for (const [key, value] of Object.entries(
        data as Record<string, unknown>
      )) {
        if (typeof value === "string") {
          try {
            JSON.parse(value) // validasi bahwa nilai adalah JSON yang valid
            localStorage.setItem(key, value)
            imported++
          } catch {
            // abaikan nilai yang bukan JSON valid
          }
        }
      }

      window.dispatchEvent(new CustomEvent("trekin:data-changed"))

      setBackupStatus({
        type: "success",
        message: `Berhasil memulihkan ${imported} item data.`,
      })
      setTimeout(() => setBackupStatus(null), 4000)
    } catch (error) {
      setBackupStatus({
        type: "error",
        message:
          error instanceof Error
            ? `Gagal memulihkan data: ${error.message}`
            : "Gagal memulihkan data.",
      })
      setTimeout(() => setBackupStatus(null), 4000)
    }
  }

  const { pinnedIds, setPinnedIds, pinnedSet, togglePin, ready: pinsReady } =
    usePinnedIds("profile:pinned-badges", { max: MAX_BADGE_PINS })

  const [claimedIds, setClaimedIds, claimsReady] =
    useLocalStorageState<string[]>("profile:claimed-missions", [], normalizeStringList)

  useEffect(() => {
    let mounted = true
    const load = () => {
      const data = readDashboardData()
      const onboarding = readOnboardingProfile()
      setProfileName(onboarding.name || "")
      setProfileTarget({
        university: onboarding.campus || "",
        major: onboarding.major || "",
        score: onboarding.score ?? null,
      })
      if (mounted) {
        setStats(
          computeProfileStats({
            checklist: data.checklist,
            tryout: { entries: data.tryout ?? [], sessions: [] },
            timer: data.timer,
            name: onboarding.name || "",
            campus: onboarding.campus || "",
            major: onboarding.major || "",
            targetScore: onboarding.score ?? null,
          })
        )
      }
    }
    load()
    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === ONBOARDING_STORAGE_KEY ||
        event.key === "trekin-timer" ||
        event.key === "trekin-checklist-v2" ||
        event.key === "trekin-tryout-v2"
      ) {
        load()
      }
    }
    const handleDataError = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string }>).detail
      if (!detail) return
      setStorageError(
        `Gagal menyimpan data ke browser Anda (${detail.key}). Pastikan mode pribadi tidak aktif dan coba muat ulang halaman.`
      )
    }
    window.addEventListener("storage", handleStorage)
    window.addEventListener(STORAGE_ERROR_EVENT, handleDataError)
    window.addEventListener("trekin:data-changed", load)
    return () => {
      mounted = false
      window.removeEventListener("storage", handleStorage)
      window.removeEventListener(STORAGE_ERROR_EVENT, handleDataError)
      window.removeEventListener("trekin:data-changed", load)
    }
  }, [])

  /* eslint-disable react-hooks/set-state-in-effect -- tanggal hanya bisa dihitung di sisi klien setelah hidrasi */
  useEffect(() => {
    setTodayKey(localDateKey())
    const d = new Date()
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
    setWeekKeyValue(localDateKey(d))
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  if (storageError) {
    return (
      <div className="py-10 text-center" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-destructive-strong">
          Tidak bisa menyimpan data
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{storageError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border px-3 py-1 text-xs font-semibold hover:bg-background transition-colors"
        >
          <ArrowRight aria-hidden="true" className="size-4" /> Muat ulang halaman
        </button>
      </div>
    )
  }

  if (!stats || !pinsReady || !claimsReady) {
    return (
      <div className="py-10 text-center" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">Menyiapkan profil...</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Memuat data pribadi di browser ini.
        </p>
      </div>
    )
  }

  const {
    level,
    rankTitle,
    xp,
    nextLevelXp,
    focusMinutesTotal,
    totalQuestions,
    questionProgress,
    lastQuestionLog,
    streak,
    subtests,
    milestones,
    missions,
    unlockedSubtests,
    unlockedMilestones,
    completedMissions,
  } = stats

  const handleMilestoneUnlocked = (milestoneId: string, title: string) => {
    setToastOpen(true)
    setToastTitle("Pencapaian baru terbuka")
    setToastDescription(title)
  }

  const handleBadgeUnlocked = (badgeCode: string, badgeTitle: string) => {
    setToastOpen(true)
    setToastTitle("Lencana baru terbuka")
    setToastDescription(badgeTitle)
  }

  const dismissToast = () => {
    setToastOpen(false)
  }

  const profileInitials = profileName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

  const xpPercent = Math.min(100, Math.round((xp / nextLevelXp) * 100))
  const xpRemaining = Math.max(0, nextLevelXp - xp)
  const claimKey = (mission: (typeof missions)[number]) => {
    switch (mission.category) {
      case "Harian":
        return `${mission.id}:${todayKey ?? ""}`
      case "Mingguan":
        return `${mission.id}:${weekKeyValue ?? ""}`
      default:
        return mission.id
    }
  }

  const isClaimed = (mission: (typeof missions)[number]) =>
    claimedIds.includes(claimKey(mission))

  const claimMission = (mission: (typeof missions)[number]) => {
    if (isClaimed(mission)) return
    setClaimedIds((prev) => [...prev, claimKey(mission)])
    setLastClaim({ xp: mission.rewardXp })
  }

  const handleTogglePin = (code: string) => {
    if (!pinnedSet.has(code) && pinnedIds.length >= MAX_BADGE_PINS) {
      setLastEvicted(pinnedIds[0])
    }
    togglePin(code)
  }

  const handleUndoEviction = () => {
    if (!lastEvicted) return
    setPinnedIds((prev) => {
      if (prev.includes(lastEvicted)) return prev
      return [lastEvicted, ...prev.filter((id) => id !== lastEvicted)]
    })
    setLastEvicted(null)
  }

  const handleStartSession = (code: string) => {
    window.location.hash = `#deep-learning/${code.toLowerCase()}`
  }

  const pinnedBadges = pinnedIds
    .map((id) => subtests.find((badge) => badge.code === id))
    .filter((badge): badge is (typeof subtests)[number] => Boolean(badge))

  return (
    <div className="space-y-4 sm:space-y-5">
      <section
        aria-labelledby="profil-level-heading"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-card"
      >
        <div className="p-3 sm:p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <ProgressRing
                value={xpPercent}
                size={58}
                strokeWidth={4}
                trackClassName="text-primary/15"
                indicatorClassName="text-emerald-500 dark:text-emerald-400"
                label={`Progres XP level ${level}: ${xpPercent} persen`}
              >
                <div
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft font-mono text-sm font-bold text-primary"
                >
                  {profileInitials || <User className="size-5" />}
                </div>
              </ProgressRing>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h2
                    id="profil-level-heading"
                    className="text-balance text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-foreground to-foreground/60 sm:text-xl"
                  >
                    {profileName || "Pengguna"}
                  </h2>
                  <span className="rounded-full bg-primary-soft px-2 py-1 text-xs font-semibold text-primary">
                    Lv. {level} · {rankTitle}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  {profileTarget.university || profileTarget.major || profileTarget.score !== null ? (
                    <>
                      Target{" "}
                      {[profileTarget.university, profileTarget.major].filter(Boolean).length > 0 ? (
                        <span className="font-medium text-foreground">
                          {[profileTarget.university, profileTarget.major].filter(Boolean).join(" · ")}
                        </span>
                      ) : null}
                      {[profileTarget.university, profileTarget.major].filter(Boolean).length > 0 && profileTarget.score !== null ? (
                        <span aria-hidden="true"> · </span>
                      ) : null}
                      {profileTarget.score !== null ? `Skor ${profileTarget.score}` : null}
                    </>
                  ) : (
                    "Target belum diatur"
                  )}
                </p>
              </div>
            </div>

            <div className="w-full space-y-2 sm:max-w-xs">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-muted-foreground">
                  Menuju level {level + 1}
                </span>
                <span className="font-mono font-bold tabular-nums text-primary">
                  {xp} / {nextLevelXp} XP
                </span>
              </div>
              <ProgressBar
                value={xp}
                max={nextLevelXp}
                label="Progres XP menuju level berikutnya"
              />
              <p className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                {xpRemaining > 0
                  ? `Butuh ${xpRemaining} XP lagi untuk naik level.`
                  : "Level berikutnya terbuka."}
                <span className="font-mono tabular-nums">{xpPercent}%</span>
              </p>
              {lastClaim && (
                <p role="status" className="text-xs text-success-strong">
                  +{lastClaim.xp} XP dari misi diklaim.
                </p>
              )}
            </div>
          </div>

          {/* Slot showcase lencana (3 slot) di header profil */}
          {unlockedSubtests > 0 || pinnedBadges.length > 0 ? (
            <div className="mt-5 space-y-1.5">
              <p className="text-[11px] font-medium text-muted-foreground">
                Pinned Badges (maks. 3)
              </p>
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2].map((slotIndex) => {
                  const pinnedBadge = pinnedBadges[slotIndex]
                  return (
                    <button
                      key={slotIndex}
                      type="button"
                      onClick={() => {
                        setLencanaInitialFilter("unlocked")
                        setPanel("lencana")
                      }}
                      aria-label={
                        pinnedBadge
                          ? `Lencana unggulan ${pinnedBadge.badgeTitle}. Ketuk untuk kelola lencana`
                          : "Tambah badge ke profil"
                      }
                      aria-pressed={Boolean(pinnedBadge)}
                      className={cn(
                        "relative min-w-[44px] h-12 shrink-0 rounded-lg border px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        pinnedBadge
                          ? `border-[${SUBTEST_BADGE_THEME[pinnedBadge.code]?.color}]/50 bg-surface`
                          : "border-border border-dashed bg-surface hover:bg-background"
                      )}
                    >
                      {pinnedBadge ? (
                        <SubtestBadgeEmblem
                          badge={{
                            code: pinnedBadge.code,
                            name: pinnedBadge.name,
                            badgeTitle: pinnedBadge.badgeTitle,
                            sessionsCompleted: pinnedBadge.sessionsCompleted,
                            targetSessions: pinnedBadge.targetSessions,
                            unlocked: true,
                            icon: Award,
                          }}
                          size={20}
                        />
                      ) : (
                        <Plus
                          aria-hidden="true"
                          className="size-4 text-muted-foreground"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-muted-foreground">
              Selesaikan 1 subtes untuk memasang lencana di profil.
            </p>
          )}

          <div className="mt-5 grid grid-cols-2 gap-y-4 divide-x divide-border border-t border-border pt-4 sm:grid-cols-3 sm:gap-y-0">
            <button
              type="button"
              onClick={() => setPanel("pencapaian")}
              aria-haspopup="dialog"
              aria-expanded={panel === "pencapaian"}
              className="group min-h-12 min-w-0 rounded-md px-2 text-left transition-colors hover:bg-background active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-400">
                  <Trophy
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={2.2}
                  />
                </span>
                Pencapaian
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                />
              </span>
              <span className="mt-1.5 block font-mono text-xl font-black tabular-nums text-foreground sm:text-2xl">
                {unlockedMilestones}
                <span className="text-sm font-medium text-muted-foreground">
                  {" "}
                  / {milestones.length}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPanel("lencana")}
              aria-haspopup="dialog"
              aria-expanded={panel === "lencana"}
              className="group min-h-12 min-w-0 rounded-md px-2 text-left transition-colors hover:bg-background active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <Award
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={2.2}
                  />
                </span>
                Lencana
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                />
              </span>
              <span className="mt-1.5 block font-mono text-xl font-black tabular-nums text-foreground sm:text-2xl">
                {unlockedSubtests}
                <span className="text-sm font-medium text-muted-foreground">
                  {" "}
                  / {subtests.length}
                </span>
              </span>
            </button>

            <div className="col-span-2 min-w-0 border-t border-border pt-4 px-2 sm:col-span-1 sm:border-t-0 sm:pt-0 sm:px-4">
              <div
                aria-label={`Total fokus ${focusMinutesTotal} menit, streak ${streak} hari`}
                className={cn(
                  "flex w-full flex-col items-center justify-center gap-1 rounded-lg py-2 sm:w-auto sm:py-0",
                  streak >= 1 ? "bg-amber-500/5 sm:bg-transparent" : ""
                )}
              >
                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-400">
                    <Timer
                      aria-hidden="true"
                      className="size-3.5"
                      strokeWidth={2.2}
                    />
                  </span>
                  <span>Fokus</span>
                </div>
                <p className="mt-1 font-mono text-xl font-black tabular-nums text-foreground sm:text-2xl">
                  {focusMinutesTotal}{" "}
                  <span className="text-xs font-medium">mnt</span>
                </p>
                {streak >= 1 && (
                  <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-medium">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex size-3.5 shrink-0 items-center justify-center",
                        "trekin-flame-active"
                      )}
                      style={{ color: "#F59E0B" }}
                    >
                      <Flame className="size-3.5" />
                    </span>
                    <span className="font-mono tabular-nums text-foreground">
                      {streak} hari
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      streak
                    </span>
                  </p>
                )}
              </div>

              {subtesFocusBreakdown.length > 0 && totalBreakdownMinutes > 0 ? (
                <div className="mt-2.5 space-y-1.5">
                  <div
                    role="img"
                    aria-label="Distribusi menit fokus per subtes"
                    className="flex h-1.5 w-full overflow-hidden rounded-full bg-progress-track"
                  >
                    {subtesFocusBreakdown.map((item) => (
                      <div
                        key={item.id}
                        title={`${item.singkat}: ${item.minutes} mnt`}
                        className="h-full transition-all duration-500 ease-out"
                        style={{
                          width: `${(item.minutes / totalBreakdownMinutes) * 100}%`,
                          backgroundColor: `var(--color-chart-${item.id}, var(--color-primary))`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[10px] font-medium text-muted-foreground">
                    {subtesFocusBreakdown.slice(0, 3).map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1 font-mono tabular-nums"
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full"
                          style={{
                            backgroundColor: `var(--color-chart-${item.id}, var(--color-primary))`,
                          }}
                        />
                        {item.singkat} {item.minutes}m
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <a
                href={
                  manualFocusSubtes
                    ? `#deep-learning/${manualFocusSubtes.id}`
                    : "#deep-learning"
                }
                className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Timer aria-hidden="true" className="size-3.5 text-primary" />
                <span>
                  {manualFocusSubtes
                    ? `Mulai fokus ${manualFocusSubtes.singkat}`
                    : "Mulai sesi fokus"}
                </span>
                <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <QuestionMilestoneSection
        questionProgress={questionProgress}
        totalQuestions={totalQuestions}
        lastQuestionLog={lastQuestionLog}
        streak={streak}
        userName={profileName}
        campus={profileTarget.university}
        major={profileTarget.major}
        onToast={(title, description) => {
          setToastOpen(true)
          setToastTitle(title)
          setToastDescription(description)
        }}
      />

      <section
        aria-labelledby="misi-heading"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-card"
      >
        <div className={cn("flex items-center justify-between gap-2 p-3 sm:p-4", missionsExpanded && "border-b border-border")}>
          <h2 id="misi-heading" className="min-w-0 text-balance text-base font-bold text-foreground sm:text-lg">
            <button
              type="button"
              aria-label={
                missionsExpanded
                  ? "Sembunyikan misi belajar"
                  : "Tampilkan misi belajar"
              }
              aria-expanded={missionsExpanded}
              aria-controls="missions-list"
              onClick={() => setMissionsExpanded((expanded) => !expanded)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Misi belajar
              <ChevronDown
                aria-hidden="true"
                className={`size-4 text-muted-foreground transition-transform ${
                  missionsExpanded ? "rotate-180" : ""
                }`}
              />
            </button>
          </h2>
          <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
            {completedMissions} / {missions.length} selesai
          </span>
        </div>

        <div id="missions-list" hidden={!missionsExpanded}>
          <div
            role="tablist"
            aria-label="Filter kategori misi"
            className="flex flex-wrap gap-1.5 border-b border-border px-3 py-2.5 sm:px-4"
          >
            {(["all", "Daily", "Weekly", "Rare"] as const).map((tab) => {
              const items =
                tab === "all"
                  ? missions
                  : missions.filter((m) => m.category === tab)
              const doneCount = items.filter((m) => m.isDone).length
              const active = missionFilter === tab
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMissionFilter(tab)}
                  className={cn(
                    "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  )}
                >
                  <span>{tab === "all" ? "Semua" : tab}</span>
                  <span
                    className={cn(
                      "font-mono text-[10px] tabular-nums",
                      active ? "text-primary-foreground/85" : "text-muted-foreground"
                    )}
                  >
                    {doneCount}/{items.length}
                  </span>
                </button>
              )
            })}
          </div>

          <ul
            aria-label="Daftar misi belajar"
            className="divide-y divide-border"
          >
            {(missionFilter === "all"
              ? missions
              : missions.filter((m) => m.category === missionFilter)
            ).map((mission) => {
              const isDone = mission.isDone
              const isDoneClaimed = isDone && isClaimed(mission)
              const badgeTone =
                mission.category === "Daily"
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                  : mission.category === "Weekly"
                    ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                    : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              const ctaHref =
                mission.id === "tryout-sync" || mission.id === "rare-3-tryouts"
                  ? "#tryout"
                  : mission.id === "weekly-pk"
                    ? "#deep-learning/pilih-materi"
                    : mission.id === "weekly-plan" || mission.id === "daily-plan-1"
                      ? "#rencana"
                      : mission.id === "daily-questions" ||
                          mission.id === "weekly-questions-50"
                        ? "#profil"
                        : mission.id === "rare-25-paham"
                          ? "#materi"
                          : "#deep-learning"
              const ctaLabel =
                mission.id === "weekly-pk"
                  ? "Apa yang akan dipelajari?"
                  : mission.id === "tryout-sync" || mission.id === "rare-3-tryouts"
                    ? "Catat skor TO"
                    : mission.id === "weekly-plan" || mission.id === "daily-plan-1"
                      ? "Buka rencana"
                      : mission.id === "daily-questions" ||
                          mission.id === "weekly-questions-50"
                        ? "Log soal"
                        : mission.id === "rare-25-paham"
                          ? "Buka materi"
                          : "Sesi fokus"

              return (
                <li
                  key={mission.id}
                  className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-semibold",
                          badgeTone
                        )}
                      >
                        {mission.category}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-primary">
                        +{mission.rewardXp} XP
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success-strong">
                          <Check aria-hidden="true" className="size-3.5" />
                          Selesai
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-balance text-sm font-semibold text-foreground">
                        {mission.title}
                      </h3>
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">
                        {mission.description}
                      </p>
                    </div>

                    <div className="max-w-md space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progres</span>
                        <span className="font-mono font-semibold tabular-nums text-foreground">
                          {mission.current} / {mission.target} {mission.unit}
                        </span>
                      </div>
                      <ProgressBar
                        value={mission.current}
                        max={mission.target}
                        label={`Progres ${mission.title}`}
                        complete={isDone}
                      />
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isDone && !isDoneClaimed ? (
                      <button
                        type="button"
                        onClick={() => claimMission(mission)}
                        className="min-h-12 w-full rounded-md bg-success-strong px-4 text-sm font-semibold text-white shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-success-strong active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none sm:w-auto"
                      >
                        Klaim +{mission.rewardXp} XP
                      </button>
                    ) : (
                      <ActionLink
                        href={ctaHref}
                        variant={isDone ? "secondary" : "primary"}
                      >
                        {isDone ? "Terklaim" : ctaLabel}
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </ActionLink>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Backup Data - Baris ringkas dengan modal popup */}
      <section aria-labelledby="backup-data-heading">
        <button
          type="button"
          onClick={() => setBackupOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={backupOpen}
          className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="min-w-0">
            <h2
              id="backup-data-heading"
              className="text-sm font-bold text-foreground sm:text-base"
            >
              Cadangan Data
            </h2>
            <p className="truncate text-xs text-muted-foreground">
              Export atau import data lokal
            </p>
          </div>
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
        </button>
      </section>

      {backupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="backup-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBackupOpen(false)
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
        >
          <div className="w-full max-w-md space-y-4 rounded-xl border border-border bg-surface p-4 shadow-card sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="backup-dialog-title"
                  className="text-base font-bold text-foreground"
                >
                  Cadangan Data
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Cadangkan atau pulihkan seluruh progres belajar yang tersimpan di browser ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBackupOpen(false)}
                aria-label="Tutup dialog cadangan data"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span aria-hidden="true" className="text-lg leading-none">×</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Download aria-hidden="true" className="size-4" />
                Export Data
              </button>
              <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Upload aria-hidden="true" className="size-4" />
                Import Data
                <input
                  type="file"
                  accept=".json"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) {
                      importAllData(file)
                    }
                  }}
                />
              </label>
            </div>

            {backupStatus && (
              <p
                role="status"
                aria-live="polite"
                className={`rounded-md px-3 py-2 text-xs font-medium ${
                  backupStatus.type === "success"
                    ? "border border-success-soft/30 bg-success-soft text-success-strong"
                    : "border border-destructive-soft/30 bg-destructive-soft text-destructive-strong"
                }`}
              >
                {backupStatus.message}
              </p>
            )}
          </div>
        </div>
      )}

      {lastEvicted && (
        <UndoToast
          key={lastEvicted}
          title={`Pin ${lastEvicted} digeser dari unggulan`}
          description="Badge tertua terpin pindah ke posisi berikutnya untuk memberi ruang."
          undoLabel="Kembalikan"
          onUndo={handleUndoEviction}
          onDismiss={() => setLastEvicted(null)}
        />
      )}

      <LencanaPanel
        open={panel === "lencana"}
        onClose={() => {
          setLencanaInitialFilter("all")
          setPanel(null)
        }}
        subtests={subtests}
        unlockedSubtests={unlockedSubtests}
        pinnedSet={pinnedSet}
        onTogglePin={handleTogglePin}
        initialFilter={lencanaInitialFilter}
        onBadgeUnlocked={handleBadgeUnlocked}
        onStartSession={handleStartSession}
      />

      <PencapaianPanel
        open={panel === "pencapaian"}
        onClose={() => setPanel(null)}
        milestones={milestones}
        onMilestoneUnlocked={handleMilestoneUnlocked}
      />

      <TrekinToast
        open={toastOpen}
        title={toastTitle}
        description={toastDescription}
        onClose={dismissToast}
      />

      <ExportReminderPopup />
    </div>
  )
}

