import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Flame,
  Pencil,
  Pin,
  Plus,
  Timer,
  Trophy,
  Upload,
} from "lucide-react"
import {
  LencanaPanel,
  subtestIcons,
} from "@/src/components/features/lencana-panel"
import { PencapaianPanel } from "@/src/components/features/pencapaian-panel"
import { SubtestBadgeEmblem } from "@/src/components/features/subtest-badge-emblem"
import { ProfileTargetModal } from "@/src/components/features/profile-target-modal"
import { ProgressBar } from "@/src/components/ui/progress-bar"
import { TrekinToast } from "@/src/components/ui/trekin-toast"
import { UndoToast } from "@/src/components/ui/undo-toast"
import { MAX_BADGE_PINS } from "@/src/lib/badge-progress"
import { SUBTEST_BADGE_THEME } from "@/src/lib/milestone-theme"
import {
  DATA_CHANGED_EVENT,
  ONBOARDING_STORAGE_KEY,
  STORAGE_ERROR_EVENT,
  STORAGE_KEYS,
} from "@/src/lib/constants"
import {
  ensureStarterData,
  readDashboardData,
  readOnboardingProfile,
  type OnboardingProfile,
} from "@/src/lib/dashboard-data"
import { normalizeStringList } from "@/src/lib/normalize"
import { computeProfileStats, type ProfileStats } from "@/src/lib/profile-stats"
import { useLocalStorageState } from "@/src/lib/use-local-storage"
import { usePinnedIds } from "@/src/lib/use-pinned"
import { cn, localDateKey, startOfWeekKey } from "@/src/lib/utils"

const MISSION_REWARD_MAP: Record<string, number> = {
  "daily-focus": 50,
  "weekly-pk": 80,
  "tryout-sync": 100,
  "weekly-sessions": 75,
}

export function TrekinProfile() {
  const [panel, setPanel] = useState<"lencana" | "pencapaian" | null>(null)
  const [targetModalOpen, setTargetModalOpen] = useState(false)
  const [toastOpen, setToastOpen] = useState(false)
  const [toastTitle, setToastTitle] = useState("")
  const [toastDescription, setToastDescription] = useState("")

  const [profile, setProfile] = useState<OnboardingProfile>({
    name: "",
    campus: "",
    major: "",
    score: null,
  })
  const [lastClaim, setLastClaim] = useState<{ xp: number } | null>(null)
  const [actionNotice, setActionNotice] = useState<string | null>(null)
  const [lastEvicted, setLastEvicted] = useState<string | null>(null)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [rawStatsInput, setRawStatsInput] = useState<{
    data: ReturnType<typeof readDashboardData>
    onboarding: OnboardingProfile
  } | null>(null)

  const [missionsExpanded, setMissionsExpanded] = useState(true)

  const [backupStatus, setBackupStatus] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [todayKey, setTodayKey] = useState<string>("")
  const [weekKeyValue, setWeekKeyValue] = useState<string>("")

  const {
    pinnedIds,
    setPinnedIds,
    pinnedSet,
    togglePin,
    ready: pinsReady,
  } = usePinnedIds(STORAGE_KEYS.PINNED_BADGES, { max: MAX_BADGE_PINS })

  const [claimedIds, setClaimedIds, claimsReady] = useLocalStorageState<
    string[]
  >(STORAGE_KEYS.CLAIMED_MISSIONS, [], normalizeStringList)

  const claimedBonusXp = useMemo(() => {
    return claimedIds.reduce((sum, key) => {
      const missionId = key.split(":")[0] ?? ""
      return sum + (MISSION_REWARD_MAP[missionId] ?? 0)
    }, 0)
  }, [claimedIds])

  useEffect(() => {
    ensureStarterData()
    setTodayKey(localDateKey())
    setWeekKeyValue(startOfWeekKey())

    let mounted = true
    const load = () => {
      const data = readDashboardData()
      const onboarding = readOnboardingProfile()
      if (!mounted) return
      setProfile(onboarding)
      setRawStatsInput({ data, onboarding })
    }

    load()

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === ONBOARDING_STORAGE_KEY ||
        event.key === STORAGE_KEYS.TIMER ||
        event.key === STORAGE_KEYS.CHECKLIST ||
        event.key === STORAGE_KEYS.TRYOUT
      ) {
        load()
      }
    }

    const handleDataError = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string }>).detail
      if (!detail) return
      setStorageError(
        `Gagal menyimpan data ke browser (${detail.key}). Pastikan mode privat tidak aktif lalu muat ulang halaman.`
      )
    }

    window.addEventListener("storage", handleStorage)
    window.addEventListener(STORAGE_ERROR_EVENT, handleDataError)
    window.addEventListener(DATA_CHANGED_EVENT, load)

    return () => {
      mounted = false
      window.removeEventListener("storage", handleStorage)
      window.removeEventListener(STORAGE_ERROR_EVENT, handleDataError)
      window.removeEventListener(DATA_CHANGED_EVENT, load)
    }
  }, [])

  const stats: ProfileStats | null = useMemo(() => {
    if (!rawStatsInput) return null
    const { data, onboarding } = rawStatsInput
    return computeProfileStats({
      checklist: data.checklist,
      tryout: { entries: data.tryout ?? [], sessions: [] },
      timer: data.timer,
      name: onboarding.name || "",
      campus: onboarding.campus || "",
      major: onboarding.major || "",
      targetScore: onboarding.score ?? null,
      claimedBonusXp,
    })
  }, [rawStatsInput, claimedBonusXp])

  const BACKUP_STORAGE_KEYS = [
    ...Object.values(STORAGE_KEYS),
    ONBOARDING_STORAGE_KEY,
  ]

  function exportAllData() {
    const data: Record<string, string> = {}
    let hasData = false

    for (const key of BACKUP_STORAGE_KEYS) {
      const value = localStorage.getItem(key)
      if (value !== null) {
        data[key] = value
        hasData = true
      }
    }

    if (!hasData) {
      setBackupStatus({
        type: "error",
        message: "Tidak ada data yang dapat diekspor.",
      })
      return
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `trekin-backup-${localDateKey()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setBackupStatus({
      type: "success",
      message: "Data berhasil diekspor ke file JSON.",
    })
    window.setTimeout(() => setBackupStatus(null), 4500)
  }

  async function importAllData(file: File) {
    try {
      const text = await file.text()
      const data = JSON.parse(text)

      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Format file cadangan tidak valid.")
      }

      const allowedKeys = new Set<string>(BACKUP_STORAGE_KEYS)
      let imported = 0
      for (const [key, value] of Object.entries(
        data as Record<string, unknown>
      )) {
        if (allowedKeys.has(key) && typeof value === "string") {
          try {
            JSON.parse(value)
            localStorage.setItem(key, value)
            imported++
          } catch {
            // Abaikan entri yang bukan JSON valid
          }
        }
      }

      window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT))

      setBackupStatus({
        type: "success",
        message: `Berhasil memulihkan ${imported} item data.`,
      })
      window.setTimeout(() => setBackupStatus(null), 4500)
    } catch (error) {
      setBackupStatus({
        type: "error",
        message:
          error instanceof Error
            ? `Gagal memulihkan data: ${error.message}`
            : "Gagal memulihkan data.",
      })
      window.setTimeout(() => setBackupStatus(null), 4500)
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const showNotice = (message: string) => {
    setActionNotice(message)
    window.setTimeout(() => {
      setActionNotice((prev) => (prev === message ? null : prev))
    }, 4500)
  }

  if (storageError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center" role="status" aria-live="polite">
        <p className="text-base font-bold text-destructive-strong">
          Tidak bisa menyimpan data
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">{storageError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground shadow-press-sm hover:bg-background transition-colors"
        >
          <ArrowRight aria-hidden="true" className="size-4" />
          Muat ulang halaman
        </button>
      </div>
    )
  }

  if (!stats || !pinsReady || !claimsReady) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">
          Menyiapkan profil...
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Memuat data progres belajar di browser ini.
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
    streakDays,
    subtests,
    milestones,
    missions,
    unlockedSubtests,
    unlockedMilestones,
    completedMissions,
  } = stats

  /* Deteksi unlock badge baru untuk toast + animasi pop kartu. */
  const prevUnlockedCodes = useRef<Set<string>>(new Set())
  useEffect(() => {
    const currentCodes = new Set(
      subtests.filter((s) => s.unlocked).map((s) => s.code)
    )
    const prevCodes = prevUnlockedCodes.current
    if (prevCodes.size === 0) {
      prevUnlockedCodes.current = currentCodes
      return
    }
    const newCode = [...currentCodes].find((c) => !prevCodes.has(c))
    if (newCode) {
      const b = subtests.find((x) => x.code === newCode)
      setToastOpen(true)
      setToastTitle("Lencana baru terbuka")
      setToastDescription(b?.badgeTitle ?? "")
    }
    prevUnlockedCodes.current = currentCodes
  }, [subtests])

  const dismissToast = () => {
    setToastOpen(false)
  }

  const profileInitials = profile.name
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
        return `${mission.id}:${todayKey}`
      case "Mingguan":
        return `${mission.id}:${weekKeyValue}`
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
    setActionNotice(null)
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
      return [lastEvicted, ...prev.slice(0, MAX_BADGE_PINS - 1)]
    })
    setLastEvicted(null)
  }

  const pinnedBadges = pinnedIds
    .map((id) => subtests.find((badge) => badge.code === id))
    .filter((badge): badge is (typeof subtests)[number] => Boolean(badge))

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Bar: strict 3-zone contract */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#profil"
            className="text-lg font-extrabold tracking-tight text-foreground whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Trekin
          </a>

          <nav
            aria-label="Navigasi halaman profil"
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
          >
            <a
              href="#profil"
              className="hover:text-foreground hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Profil
            </a>
            <a
              href="#misi"
              className="hover:text-foreground hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Misi
            </a>
            <a
              href="#lencana"
              className="hover:text-foreground hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Lencana
            </a>
            <a
              href="#pencapaian"
              className="hover:text-foreground hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pencapaian
            </a>
            <a
              href="#cadangan"
              className="hover:text-foreground hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cadangan
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setTargetModalOpen(true)}
            aria-label="Ubah Target"
            className="inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg bg-primary-strong px-3 py-2 text-xs font-semibold text-white shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 whitespace-nowrap shrink-0 sm:px-4"
          >
            <Pencil aria-hidden="true" className="size-4 sm:size-3.5" />
            <span className="hidden sm:inline">Ubah Target</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8">
        {/* Hero Profile & XP Card */}
        <section
          id="profil"
          aria-labelledby="profil-level-heading"
          className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3.5">
              <div
                aria-hidden="true"
                className="flex size-13 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft font-mono text-base font-bold text-primary"
              >
                {profileInitials || "TR"}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h1
                    id="profil-level-heading"
                    className="text-balance text-xl font-extrabold tracking-tight text-foreground sm:text-2xl"
                  >
                    {profile.name || "Pelajar Trekin"}
                  </h1>
                  <span className="text-xs font-semibold text-primary">
                    Lv. {level} · {rankTitle}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                  <span>
                    Target{" "}
                    <strong className="font-semibold text-foreground">
                      {profile.campus || "PTN Impian"} ·{" "}
                      {profile.major || "Jurusan"}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                    Skor {profile.score ?? "-"}
                  </span>
                  <button
                    type="button"
                    aria-label="Ubah target"
                    onClick={() => setTargetModalOpen(true)}
                    className="inline-flex min-h-8 min-w-8 items-center justify-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold text-primary hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0"
                  >
                    <Pencil aria-hidden="true" className="size-3.5 sm:size-3" />
                    <span className="hidden sm:inline">Ubah target</span>
                  </button>
                </div>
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
                <span>
                  {xpRemaining > 0
                    ? `Butuh ${xpRemaining} XP lagi untuk naik level.`
                    : "Level berikutnya terbuka."}
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {xpPercent}%
                </span>
              </p>
              {lastClaim ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-semibold text-success-strong"
                >
                  +{lastClaim.xp} XP dari misi diklaim.
                </p>
              ) : null}
              {actionNotice ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-semibold text-primary"
                >
                  {actionNotice}
                </p>
              ) : null}
            </div>
          </div>

          {/* Slot showcase lencana (3 slot) di header profil */}
          <div className="mt-5 flex flex-wrap gap-2">
            {[0, 1, 2].map((slotIndex) => {
              const pinnedBadge = pinnedBadges[slotIndex]
              return (
                <button
                  key={slotIndex}
                  type="button"
                  onClick={() => {
                    if (!pinnedBadge) setPanel("lencana")
                  }}
                  aria-label={
                    pinnedBadge
                      ? `Lencana unggulan ${pinnedBadge.badgeTitle}`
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
                        subtestName: pinnedBadge.subtestName,
                        badgeTitle: pinnedBadge.badgeTitle,
                        description: pinnedBadge.description,
                        sessionsCompleted: pinnedBadge.sessionsCompleted,
                        targetSessions: pinnedBadge.targetSessions,
                        focusMinutes: pinnedBadge.focusMinutes,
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

          {/* 3-Column Metric Strip */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-border border-t border-border pt-3.5 sm:mt-6 sm:pt-4">
            <button
              type="button"
              onClick={() => setPanel("pencapaian")}
              aria-label={`Pencapaian ${unlockedMilestones} dari ${milestones.length}`}
              aria-haspopup="dialog"
              aria-expanded={panel === "pencapaian"}
              className="flex min-h-12 min-w-0 flex-col items-center justify-center rounded-lg px-2 py-1.5 text-center transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:block sm:px-4 sm:text-left"
            >
              <span className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground sm:justify-start">
                <Trophy
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary sm:size-3.5"
                />
                <span className="hidden truncate sm:inline">Pencapaian</span>
                <ChevronRight
                  aria-hidden="true"
                  className="hidden size-3.5 shrink-0 sm:inline"
                />
              </span>
              <span className="mt-1 block font-mono text-lg font-extrabold tabular-nums text-foreground sm:text-2xl">
                {unlockedMilestones}
                <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                  /{milestones.length}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPanel("lencana")}
              aria-label={`Lencana ${unlockedSubtests} dari ${subtests.length}`}
              aria-haspopup="dialog"
              aria-expanded={panel === "lencana"}
              className="flex min-h-12 min-w-0 flex-col items-center justify-center rounded-lg px-2 py-1.5 text-center transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:block sm:px-4 sm:text-left"
            >
              <span className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground sm:justify-start">
                <Award
                  aria-hidden="true"
                  className="size-4 shrink-0 text-success-strong sm:size-3.5"
                />
                <span className="hidden truncate sm:inline">Lencana</span>
                <ChevronRight
                  aria-hidden="true"
                  className="hidden size-3.5 shrink-0 sm:inline"
                />
              </span>
              <span className="mt-1 block font-mono text-lg font-extrabold tabular-nums text-foreground sm:text-2xl">
                {unlockedSubtests}
                <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                  /{subtests.length}
                </span>
              </span>
            </button>

            <div
              aria-label={`Total fokus ${focusMinutesTotal} menit, streak ${streakDays} hari`}
              className="flex min-w-0 flex-col items-center justify-center px-2 py-1.5 text-center sm:block sm:px-4 sm:text-left"
            >
              <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground sm:justify-start">
                <Timer
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary sm:size-3.5"
                />
                <span className="hidden truncate sm:inline">Fokus</span>
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold tabular-nums text-foreground sm:text-2xl">
                {focusMinutesTotal}
                <span className="text-xs font-medium text-muted-foreground">
                  m
                  <span className="hidden sm:inline">
                    {" "}
                    · {streakDays} hr
                  </span>
                </span>
              </p>
              {streakDays >= 1 && (
                <p className="mt-1 flex items-center gap-1 text-xs font-medium">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 shrink-0",
                      "trekin-flame-active"
                    )}
                    style={{ color: "#F59E0B" }}
                  >
                    <Flame />
                  </span>
                  <span className="font-mono tabular-nums text-foreground">
                    streak {streakDays} hari
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Unggulan (Pinned Badges) */}
          <div className="mt-4 border-t border-border pt-3.5 sm:pt-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">
                Unggulan ({pinnedBadges.length}/{MAX_BADGE_PINS})
              </p>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                Klik lencana terpin untuk melepas
              </span>
            </div>

            {pinnedBadges.length > 0 ? (
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {pinnedBadges.map((badge) => {
                  const BadgeIcon = subtestIcons[badge.code] ?? Award
                  return (
                    <li key={badge.code}>
                      <button
                        type="button"
                        aria-label={`Lepas pin ${badge.badgeTitle}`}
                        aria-pressed={true}
                        onClick={() => handleTogglePin(badge.code)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-primary/25 bg-primary-soft px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap shrink-0 sm:px-3"
                      >
                        <BadgeIcon
                          aria-hidden="true"
                          className="size-3.5 shrink-0 sm:hidden"
                        />
                        <Pin
                          aria-hidden="true"
                          className="hidden size-3.5 shrink-0 fill-current sm:inline"
                        />
                        <span className="font-mono">{badge.code}</span>
                        <span aria-hidden="true" className="hidden sm:inline">
                          ·
                        </span>
                        <span className="hidden sm:inline">
                          {badge.badgeTitle}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">
                Belum ada lencana disematkan.
                <span className="hidden sm:inline">
                  {" "}
                  Tekan ikon pin pada daftar lencana di bawah untuk menampilkan
                  hingga {MAX_BADGE_PINS} unggulan.
                </span>
              </p>
            )}
          </div>
        </section>

        {/* Main 2-Column 1-Page Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Primary Column: Misi Belajar + Lencana Subtes */}
          <div className="space-y-6 lg:col-span-7">
            {/* Misi Belajar */}
            <section
              id="misi"
              aria-labelledby="misi-heading"
              className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3.5 sm:px-6">
                <h2
                  id="misi-heading"
                  className="text-balance text-lg font-bold text-foreground"
                >
                  <button
                    type="button"
                    aria-label={
                      missionsExpanded
                        ? "Sembunyikan misi belajar"
                        : "Tampilkan misi belajar"
                    }
                    aria-expanded={missionsExpanded}
                    aria-controls="missions-list"
                    onClick={() =>
                      setMissionsExpanded((expanded) => !expanded)
                    }
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Misi belajar
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "size-4 text-muted-foreground transition-transform duration-150",
                        missionsExpanded && "rotate-180"
                      )}
                    />
                  </button>
                </h2>
                <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                  {completedMissions} / {missions.length} misi selesai
                </span>
              </div>

              <ul
                id="missions-list"
                aria-label="Daftar misi belajar"
                hidden={!missionsExpanded}
                className="divide-y divide-border"
              >
                {missions.map((mission) => {
                  const isDone = mission.isDone
                  const isDoneClaimed = isDone && isClaimed(mission)
                  return (
                    <li
                      key={mission.id}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-medium text-muted-foreground">
                            {mission.category}
                          </span>
                          <span aria-hidden="true" className="text-muted-foreground">
                            ·
                          </span>
                          <span className="font-mono font-bold tabular-nums text-primary">
                            +{mission.rewardXp} XP
                          </span>
                          {isDone ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="text-muted-foreground"
                              >
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1 font-semibold text-success-strong">
                                <Check aria-hidden="true" className="size-3.5" />
                                Selesai
                              </span>
                            </>
                          ) : null}
                        </div>

                        <div>
                          <h3 className="text-balance text-sm font-bold text-foreground">
                            {mission.title}
                          </h3>
                          <p className="mt-0.5 hidden text-sm leading-5 text-muted-foreground sm:block">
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
                            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-success-strong px-4 py-2 text-sm font-semibold text-white shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-success-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none whitespace-nowrap sm:w-auto"
                          >
                            Klaim +{mission.rewardXp} XP
                          </button>
                        ) : isDoneClaimed ? (
                          <span className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-muted-foreground whitespace-nowrap sm:w-auto">
                            <Check aria-hidden="true" className="size-4 text-success-strong" />
                            Terklaim
                          </span>
                        ) : (
                          <span className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-border bg-background/60 px-3.5 py-2 text-xs font-semibold text-muted-foreground whitespace-nowrap sm:w-auto">
                            Belum selesai
                          </span>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>

            {/* Lencana Subtes Inline Section */}
            <section
              id="lencana"
              aria-labelledby="lencana-heading"
              className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2
                    id="lencana-heading"
                    className="text-balance text-lg font-bold text-foreground"
                  >
                    Lencana subtes
                  </h2>
                  <p className="mt-0.5 hidden text-sm text-muted-foreground sm:block">
                    Selesaikan sesi fokus untuk membuka lencana atau klik kartu
                    untuk detail.
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                  {unlockedSubtests} / {subtests.length} terbuka
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Buka modal Lencana untuk mengelola dan memasang badge.
              </p>
            </section>
          </div>

          {/* Secondary Column: Pencapaian + Cadangan Data */}
          <div className="space-y-6 lg:col-span-5">
            {/* Pencapaian Inline Section */}
            <section
              id="pencapaian"
              aria-labelledby="pencapaian-heading"
              className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6"
            >
              <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h2
                    id="pencapaian-heading"
                    className="text-balance text-lg font-bold text-foreground"
                  >
                    Pencapaian
                  </h2>
                  <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                    Target konsistensi belajar jangka panjang
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-success-strong">
                  {unlockedMilestones} / {milestones.length}
                </span>
              </div>

              <p className="text-sm text-muted-foreground">
                Buka modal Pencapaian untuk melihat detail milestone.
              </p>
            </section>

            {/* Backup Data */}
            <section
              id="cadangan"
              aria-labelledby="backup-data-heading"
              className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6"
            >
              <div>
                <h2
                  id="backup-data-heading"
                  className="text-balance text-lg font-bold text-foreground"
                >
                  Cadangan Data
                </h2>
                <p className="mt-1 hidden text-sm leading-5 text-muted-foreground sm:block">
                  Ekspor atau pulihkan seluruh data belajar yang tersimpan di
                  browser ini.
                </p>
              </div>

              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={exportAllData}
                  aria-label="Export Data JSON"
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-surface px-3 py-2 text-sm font-semibold text-foreground shadow-press-sm transition-colors hover:bg-background active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring whitespace-nowrap sm:px-4"
                >
                  <Download aria-hidden="true" className="size-4" />
                  <span>Export</span>
                  <span className="hidden sm:inline">Data</span>
                </button>
                <label
                  aria-label="Import Data JSON"
                  className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-surface px-3 py-2 text-sm font-semibold text-foreground shadow-press-sm transition-colors hover:bg-background active:translate-y-[1px] focus-within:ring-2 focus-within:ring-ring whitespace-nowrap sm:px-4"
                >
                  <Upload aria-hidden="true" className="size-4" />
                  <span>Import</span>
                  <span className="hidden sm:inline">Data</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) {
                        importAllData(file)
                      }
                    }}
                  />
                </label>
              </div>

              {backupStatus ? (
                <p
                  role="status"
                  aria-live="polite"
                  className={cn(
                    "mt-3 rounded-lg border px-3 py-2 text-xs font-semibold",
                    backupStatus.type === "success"
                      ? "border-success-strong/20 bg-success-soft text-success-strong"
                      : "border-destructive-strong/20 bg-destructive-soft text-destructive-strong"
                  )}
                >
                  {backupStatus.message}
                </p>
              ) : null}
            </section>
          </div>
        </div>
      </main>

      {lastEvicted ? (
        <UndoToast
          key={lastEvicted}
          title={`Pin ${lastEvicted} digeser dari unggulan`}
          description="Lencana terpin paling lama digeser untuk memberi ruang."
          undoLabel="Kembalikan"
          onUndo={handleUndoEviction}
          onDismiss={() => setLastEvicted(null)}
        />
      ) : null}

      <LencanaPanel
        open={panel === "lencana"}
        onClose={() => setPanel(null)}
        subtests={subtests}
        unlockedSubtests={unlockedSubtests}
        pinnedSet={pinnedSet}
        onTogglePin={handleTogglePin}
      />

      <PencapaianPanel
        open={panel === "pencapaian"}
        onClose={() => setPanel(null)}
        milestones={milestones}
      />

      <ProfileTargetModal
        open={targetModalOpen}
        onClose={() => setTargetModalOpen(false)}
        profile={profile}
        onSaved={showNotice}
      />

      <TrekinToast
        open={toastOpen}
        title={toastTitle}
        description={toastDescription}
        onClose={dismissToast}
      />
    </div>
  )
}
