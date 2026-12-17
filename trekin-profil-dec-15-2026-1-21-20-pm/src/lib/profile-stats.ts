import type { SubtestBadge } from "./badge-progress"
import { SUBTEST_CATALOG, type SubtestCode } from "./constants"
import type { ChecklistItem, TimerStore, TryoutEntry } from "./dashboard-data"
import { localDateKey, startOfWeekKey } from "./utils"

export type MilestoneItem = {
  id: "streak-7" | "to-eval" | "deep-15" | "all-subtest"
  title: string
  criteria: string
  unlocked: boolean
  progressLabel: string
}

export type MissionItem = {
  id: "daily-focus" | "weekly-pk" | "tryout-sync" | "weekly-sessions"
  category: "Harian" | "Mingguan" | "Evaluasi"
  title: string
  description: string
  rewardXp: number
  current: number
  target: number
  unit: string
  isDone: boolean
}

export type ProfileStats = {
  level: number
  rankTitle: string
  xp: number
  nextLevelXp: number
  totalXpEarned: number
  focusMinutesTotal: number
  streakDays: number
  subtests: Omit<SubtestBadge, "icon">[]
  milestones: MilestoneItem[]
  missions: MissionItem[]
  unlockedSubtests: number
  unlockedMilestones: number
  completedMissions: number
}

const RANK_TITLES = [
  "Perintis SNBT",
  "Penjelajah Materi",
  "Pengasah Nalar",
  "Pemburu PTN",
  "Kandidat Unggul",
  "Maestro UTBK",
]

function computeStreakDays(dateKeys: Set<string>): number {
  if (dateKeys.size === 0) return 0
  const today = new Date()
  let streak = 0
  for (let offset = 0; offset < 60; offset++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    d.setDate(d.getDate() - offset)
    const key = localDateKey(d)
    if (dateKeys.has(key)) {
      streak++
    } else if (offset === 0) {
      // Allow active streak from yesterday if today hasn't logged yet
      continue
    } else {
      break
    }
  }
  return streak
}

function getLevelInfo(totalXp: number) {
  let level = 1
  let remaining = Math.max(0, totalXp)
  let threshold = 250

  while (remaining >= threshold) {
    remaining -= threshold
    level++
    threshold = 250 + (level - 1) * 100
  }

  const rankTitle =
    RANK_TITLES[Math.min(level - 1, RANK_TITLES.length - 1)] ?? "Maestro UTBK"

  return {
    level,
    rankTitle,
    xp: remaining,
    nextLevelXp: threshold,
  }
}

export function computeProfileStats(input: {
  checklist: ChecklistItem[]
  tryout: { entries: TryoutEntry[]; sessions: unknown[] }
  timer: TimerStore
  name: string
  campus: string
  major: string
  targetScore: number | null
  claimedBonusXp?: number
}): ProfileStats {
  const sessions = input.timer?.sessions ?? []
  const checklist = input.checklist ?? []
  const tryoutEntries = input.tryout?.entries ?? []

  const todayKey = localDateKey()
  const weekKey = startOfWeekKey()

  const focusMinutesTotal = sessions.reduce(
    (sum, s) => sum + (Number.isFinite(s.minutes) ? s.minutes : 0),
    0
  )

  const sessionCountBySubtest = new Map<SubtestCode, number>()
  const minutesBySubtest = new Map<SubtestCode, number>()
  const activeDates = new Set<string>()

  let todaySessions = 0
  let weekSessions = 0
  let deepSessions = 0

  for (const session of sessions) {
    sessionCountBySubtest.set(
      session.subtest,
      (sessionCountBySubtest.get(session.subtest) ?? 0) + 1
    )
    minutesBySubtest.set(
      session.subtest,
      (minutesBySubtest.get(session.subtest) ?? 0) + session.minutes
    )
    if (session.dateKey) {
      activeDates.add(session.dateKey)
      if (session.dateKey === todayKey) todaySessions++
      if (session.dateKey >= weekKey) weekSessions++
    }
    if (session.minutes >= 25) {
      deepSessions++
    }
  }

  const subtests: Omit<SubtestBadge, "icon">[] = SUBTEST_CATALOG.map((meta) => {
    const completed = sessionCountBySubtest.get(meta.code) ?? 0
    const mins = minutesBySubtest.get(meta.code) ?? 0
    return {
      code: meta.code,
      subtestName: meta.subtestName,
      badgeTitle: meta.badgeTitle,
      description: meta.description,
      sessionsCompleted: completed,
      targetSessions: meta.targetSessions,
      focusMinutes: mins,
      unlocked: completed >= meta.targetSessions,
    }
  })

  const streakDays = computeStreakDays(activeDates)
  const evaluatedTryouts = tryoutEntries.filter((t) => t.evaluated).length
  const exploredSubtests = subtests.filter((b) => b.sessionsCompleted > 0).length

  const milestones: MilestoneItem[] = [
    {
      id: "streak-7",
      title: "Konsisten 7 Hari",
      criteria: "Catat minimal 1 sesi fokus setiap hari selama 7 hari beruntun.",
      unlocked: streakDays >= 7,
      progressLabel: `${Math.min(7, streakDays)}/7 hr`,
    },
    {
      id: "to-eval",
      title: "Evaluasi Tryout Perdana",
      criteria: "Catat dan evaluasi minimal 1 hasil skor tryout SNBT.",
      unlocked: evaluatedTryouts >= 1,
      progressLabel: `${Math.min(1, evaluatedTryouts)}/1 TO`,
    },
    {
      id: "deep-15",
      title: "15 Sesi Fokus Mendalam",
      criteria: "Selesaikan 15 sesi belajar berdurasi minimal 25 menit.",
      unlocked: deepSessions >= 15,
      progressLabel: `${Math.min(15, deepSessions)}/15 sesi`,
    },
    {
      id: "all-subtest",
      title: "Penjelajah 7 Subtes",
      criteria: "Latih seluruh 7 subtes SNBT minimal 1 sesi fokus tiap subtes.",
      unlocked: exploredSubtests >= SUBTEST_CATALOG.length,
      progressLabel: `${exploredSubtests}/7 subtes`,
    },
  ]

  const pkItems = checklist.filter((item) => item.subtest === "PK")
  const pkDone = pkItems.filter((item) => item.done).length
  const pkTarget = Math.max(1, pkItems.length)

  const missions: MissionItem[] = [
    {
      id: "daily-focus",
      category: "Harian",
      title: "Satu subtes, satu sesi fokus",
      description:
        "Selesaikan minimal 1 sesi fokus pada subtes pilihanmu hari ini.",
      rewardXp: 50,
      current: Math.min(1, todaySessions),
      target: 1,
      unit: "sesi",
      isDone: todaySessions >= 1,
    },
    {
      id: "weekly-pk",
      category: "Mingguan",
      title: "Kuasai topik Pengetahuan Kuantitatif",
      description:
        "Tuntaskan seluruh daftar materi inti Pengetahuan Kuantitatif.",
      rewardXp: 80,
      current: pkDone,
      target: pkTarget,
      unit: "materi",
      isDone: pkDone >= pkTarget,
    },
    {
      id: "tryout-sync",
      category: "Evaluasi",
      title: "Catat & evaluasi dua hasil Tryout",
      description:
        "Pantau perkembangan skor UTBK dengan mencatat hasil tryout terbarumu.",
      rewardXp: 100,
      current: Math.min(2, evaluatedTryouts),
      target: 2,
      unit: "TO",
      isDone: evaluatedTryouts >= 2,
    },
    {
      id: "weekly-sessions",
      category: "Mingguan",
      title: "Bangun ritme 5 sesi minggu ini",
      description:
        "Kumpulkan 5 sesi belajar terfokus sepanjang minggu berjalan.",
      rewardXp: 75,
      current: Math.min(5, weekSessions),
      target: 5,
      unit: "sesi",
      isDone: weekSessions >= 5,
    },
  ]

  const doneChecklistCount = checklist.filter((item) => item.done).length
  const baseXp =
    focusMinutesTotal * 2 +
    doneChecklistCount * 20 +
    evaluatedTryouts * 45 +
    (input.claimedBonusXp ?? 0)

  const levelInfo = getLevelInfo(baseXp)

  return {
    ...levelInfo,
    totalXpEarned: baseXp,
    focusMinutesTotal,
    streakDays,
    subtests,
    milestones,
    missions,
    unlockedSubtests: subtests.filter((s) => s.unlocked).length,
    unlockedMilestones: milestones.filter((m) => m.unlocked).length,
    completedMissions: missions.filter((m) => m.isDone).length,
  }
}
