/**
 * profile-stats.ts
 *
 * Menghitung level, XP, lencana, pencapaian, dan misi dari state nyata
 * (checklist, tryout, timer, target, onboarding). Tidak ada data demo.
 * Fungsi murni — aman dipakai di useMemo / server component.
 */

import { SUBTES, type Subtes } from "@/core/config/constants"
import { getChecklistItemStatus } from "@/features/checklist/domain/usecases/spaced-repetition"
import { localDateKey } from "@/core/usecases/utils"
import type { ChecklistState, QuestionLogEntry, TimerStats, TryoutState } from "@/core/types"
import {
  SUBTEST_BADGE_THEME,
  formatIdNumber,
  type MilestoneCategory,
} from "@/features/gamification/data/models/milestone-theme"
import {
  computeSubtestQuestionProgress,
  type SubtestQuestionProgress,
} from "@/features/gamification/domain/usecases/question-milestones"

const XP_PER_MINUTE = 1
const XP_PER_SESSION = 5
const XP_PER_MATERI = 10
const XP_PER_TRYOUT = 25
const XP_PER_LEVEL = 200

const SESSION_MINUTES = 25

type SubtestStats = {
  code: string
  name: string
  badgeTitle: string
  targetSessions: number
  sessionsCompleted: number
  unlocked: boolean
  unlockedAt?: string
}

type MilestoneStat = {
  id: string
  title: string
  criteria: string
  category: MilestoneCategory
  binary: boolean
  unlocked: boolean
  progressLabel: string
  progressCurrent: number
  progressTarget: number
}

type MissionStat = {
  id: string
  title: string
  description: string
  category: string
  current: number
  target: number
  unit: string
  rewardXp: number
  isDone: boolean
}

export type ProfileStats = {
  name: string
  campus: string
  major: string
  targetScore: number | null
  level: number
  rankTitle: string
  xp: number
  nextLevelXp: number
  focusMinutesTotal: number
  totalSessions: number
  totalQuestions: number
  questionBonusXp: number
  questionProgress: SubtestQuestionProgress[]
  lastQuestionLog: QuestionLogEntry | null
  pahamCount: number
  streak: number
  unlockedSubtests: number
  subtests: SubtestStats[]
  unlockedMilestones: number
  milestones: MilestoneStat[]
  missions: MissionStat[]
  bonusXp: number
  completedMissions: number
}

const SUBTEST_TARGETS: Record<string, { badgeTitle: string; target: number }> = {
  pu: { badgeTitle: SUBTEST_BADGE_THEME.PU.label, target: 6 },
  ppu: { badgeTitle: SUBTEST_BADGE_THEME.PPU.label, target: 5 },
  pbm: { badgeTitle: SUBTEST_BADGE_THEME.PBM.label, target: 5 },
  pk: { badgeTitle: SUBTEST_BADGE_THEME.PK.label, target: 6 },
  lbi: { badgeTitle: SUBTEST_BADGE_THEME.LIP.label, target: 5 },
  lbe: { badgeTitle: SUBTEST_BADGE_THEME.LBE.label, target: 5 },
  pm: { badgeTitle: SUBTEST_BADGE_THEME.PM.label, target: 6 },
}

const RANKS: [number, string][] = [
  [1, "Pemula"],
  [3, "Penjelajah"],
  [5, "Pejuang Fokus"],
  [7, "Penjelajah Konsisten"],
  [10, "Master UTBK"],
]

function rankForLevel(level: number): string {
  let title = RANKS[0][1]
  for (const [min, t] of RANKS) {
    if (level >= min) title = t
  }
  return title
}

function sessionFromMinutes(minutes: number): number {
  return Math.ceil(Math.max(0, minutes) / SESSION_MINUTES)
}

function relativeDateId(key: string): string {
  const today = localDateKey()
  if (key === today) return "Hari ini"
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (key === localDateKey(yesterday)) return "Kemarin"
  const d = new Date(`${key}T00:00:00`)
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d)
}

function pahamCount(checklist: ChecklistState, subtes: Subtes): number {
  const progress = checklist[subtes.id] ?? {}
  return subtes.items.filter(
    (_, i) => getChecklistItemStatus(progress[i]) === "paham"
  ).length
}

export function computeProfileStats({
  checklist,
  tryout,
  timer,
  name = "",
  campus = "",
  major = "",
  targetScore = null,
}: {
  checklist: ChecklistState
  tryout: TryoutState
  timer: TimerStats
  name?: string
  campus?: string
  major?: string
  targetScore?: number | null
}): ProfileStats {
  const dailyMinutes = timer.dailyMinutes ?? {}
  const dailySessions = timer.dailySessions ?? {}
  const dailySubtesMinutes = timer.dailySubtesMinutes ?? {}
  const dailySubtesQuestions = timer.dailySubtesQuestions ?? {}
  const streak = timer.streak ?? 0

  const focusMinutesTotal = Object.values(dailyMinutes).reduce(
    (sum, m) => sum + m,
    0
  )
  const totalSessions = Object.values(dailySessions).reduce(
    (sum, s) => sum + s,
    0
  )
  const totalPaham = SUBTES.reduce((sum, s) => sum + pahamCount(checklist, s), 0)
  const totalMateriItems = SUBTES.reduce((sum, s) => sum + s.items.length, 0)
  const tryoutCount = (tryout.entries ?? []).length

  const questionProgress: SubtestQuestionProgress[] = SUBTES.map((subtes) =>
    computeSubtestQuestionProgress(
      subtes.id,
      subtes.singkat,
      subtes.nama,
      dailySubtesQuestions,
      dailySubtesMinutes
    )
  )
  const totalQuestions = questionProgress.reduce(
    (sum, item) => sum + item.totalQuestions,
    0
  )
  const questionBonusXp = questionProgress.reduce(
    (sum, item) => sum + item.bonusXp,
    0
  )

  const xp =
    focusMinutesTotal * XP_PER_MINUTE +
    totalSessions * XP_PER_SESSION +
    totalPaham * XP_PER_MATERI +
    tryoutCount * XP_PER_TRYOUT +
    questionBonusXp
  const level = Math.floor(xp / XP_PER_LEVEL) + 1
  const nextLevelXp = level * XP_PER_LEVEL

  // ---------- Lencana subtes ----------
  // Akumulasi menit per subtes per tanggal, cari tanggal pertama target tercapai.
  const subtesAccum: Record<string, Record<string, number>> = {}
  const subtesFirstTarget: Record<string, string | undefined> = {}
  const dates = Object.keys(dailySubtesMinutes).sort()

  for (const date of dates) {
    const bySubtes = dailySubtesMinutes[date] ?? {}
    for (const [code, minutes] of Object.entries(bySubtes)) {
      if (!(code in subtesAccum)) subtesAccum[code] = {}
      subtesAccum[code][date] = (subtesAccum[code][date] ?? 0) + minutes
      const total = Object.values(subtesAccum[code]).reduce(
        (sum, m) => sum + m,
        0
      )
      if (
        !subtesFirstTarget[code] &&
        sessionFromMinutes(total) >= (SUBTEST_TARGETS[code]?.target ?? 0)
      ) {
        subtesFirstTarget[code] = date
      }
    }
  }

  const subtests: SubtestStats[] = SUBTES.map((subtes) => {
    const id = subtes.id
    const code = subtes.singkat
    const target = SUBTEST_TARGETS[id]?.target ?? 0
    const totalMinutes = Object.values(
      dailySubtesMinutes
    ).reduce((sum, bySubtes) => sum + (bySubtes[id] ?? 0), 0)
    const sessionsCompleted = sessionFromMinutes(totalMinutes)
    const unlocked = sessionsCompleted >= target
    return {
      code,
      name: subtes.nama,
      badgeTitle: SUBTEST_TARGETS[id]?.badgeTitle ?? code,
      targetSessions: target,
      sessionsCompleted,
      unlocked,
      unlockedAt: subtesFirstTarget[id]
        ? relativeDateId(subtesFirstTarget[id])
        : undefined,
    }
  })
  const unlockedSubtests = subtests.filter((s) => s.unlocked).length

  // Hitung jumlah hari tryout lengkap (7 subtes berbeda dalam satu tanggal)
  const entries = tryout.entries ?? []
  const byDate: Record<string, Set<string>> = {}
  for (const e of entries) {
    if (!byDate[e.date]) byDate[e.date] = new Set()
    byDate[e.date].add(e.subtes)
  }
  const fullTryoutDaysCount = Object.values(byDate).filter(
    (s) => s.size >= 7
  ).length
  const hasTargetSet = Boolean(
    campus.trim() && major.trim() && targetScore !== null && targetScore > 0
  )

  const milestones: MilestoneStat[] = [
    // --- Setup / Target ---
    {
      id: "target-locked",
      title: "Target Terpasang",
      criteria: "Atur kampus, jurusan, dan skor target UTBK",
      category: "setup",
      binary: true,
      unlocked: hasTargetSet,
      progressLabel: hasTargetSet ? "Tercapai" : "Belum",
      progressCurrent: hasTargetSet ? 1 : 0,
      progressTarget: 1,
    },
    // --- Fokus ---
    {
      id: "deep-1",
      title: "Sesi Pertama",
      criteria: "Selesaikan 1 sesi fokus 25 menit",
      category: "focus",
      binary: false,
      unlocked: totalSessions >= 1,
      progressLabel: `${Math.min(totalSessions, 1)} / 1 sesi`,
      progressCurrent: Math.min(totalSessions, 1),
      progressTarget: 1,
    },
    {
      id: "deep-15",
      title: "15 Sesi Fokus",
      criteria: "Selesaikan 15 sesi fokus 25 menit",
      category: "focus",
      binary: false,
      unlocked: totalSessions >= 15,
      progressLabel: `${Math.min(totalSessions, 15)} / 15 sesi`,
      progressCurrent: Math.min(totalSessions, 15),
      progressTarget: 15,
    },
    {
      id: "focus-1000",
      title: "1.000 Menit",
      criteria: "Kumpulkan 1.000 menit total waktu fokus",
      category: "focus",
      binary: false,
      unlocked: focusMinutesTotal >= 1000,
      progressLabel: `${formatIdNumber(
        Math.min(focusMinutesTotal, 1000)
      )} / ${formatIdNumber(1000)} mnt · ${Math.round(
        (Math.min(focusMinutesTotal, 1000) / 1000) * 100
      )}%`,
      progressCurrent: Math.min(focusMinutesTotal, 1000),
      progressTarget: 1000,
    },
    // --- Streak ---
    {
      id: "streak-3",
      title: "Streak 3 Hari",
      criteria: "Belajar 3 hari berturut-turut",
      category: "streak",
      binary: false,
      unlocked: streak >= 3,
      progressLabel: streak >= 3 ? "Tercapai" : `${streak} / 3 hari`,
      progressCurrent: Math.min(streak, 3),
      progressTarget: 3,
    },
    {
      id: "streak-7",
      title: "Streak 7 Hari",
      criteria: "Belajar 7 hari berturut-turut",
      category: "streak",
      binary: false,
      unlocked: streak >= 7,
      progressLabel: streak >= 7 ? "Tercapai" : `${streak} / 7 hari`,
      progressCurrent: Math.min(streak, 7),
      progressTarget: 7,
    },
    {
      id: "streak-14",
      title: "Streak 14 Hari",
      criteria: "Belajar 14 hari berturut-turut",
      category: "streak",
      binary: false,
      unlocked: streak >= 14,
      progressLabel: streak >= 14 ? "Tercapai" : `${streak} / 14 hari`,
      progressCurrent: Math.min(streak, 14),
      progressTarget: 14,
    },
    // --- Materi ---
    {
      id: "materi-10",
      title: "10 Materi Paham",
      criteria: "Tandai 10 materi dengan status Paham",
      category: "material",
      binary: false,
      unlocked: totalPaham >= 10,
      progressLabel: `${Math.min(totalPaham, 10)} / 10 materi`,
      progressCurrent: Math.min(totalPaham, 10),
      progressTarget: 10,
    },
    {
      id: "materi-35",
      title: "35 Materi Paham",
      criteria: "Tandai 35 materi dengan status Paham",
      category: "material",
      binary: false,
      unlocked: totalPaham >= 35,
      progressLabel: `${Math.min(totalPaham, 35)} / 35 materi`,
      progressCurrent: Math.min(totalPaham, 35),
      progressTarget: 35,
    },
    {
      id: "materi-all",
      title: "Semua Materi Paham",
      criteria: "Selesaikan seluruh 80 materi checklist",
      category: "material",
      binary: false,
      unlocked: totalMateriItems > 0 && totalPaham >= totalMateriItems,
      progressLabel: `${totalPaham} / ${formatIdNumber(
        totalMateriItems
      )} materi · ${Math.round((totalPaham / Math.max(1, totalMateriItems)) * 100)}%`,
      progressCurrent: totalPaham,
      progressTarget: Math.max(1, totalMateriItems),
    },
    // --- Tryout ---
    {
      id: "to-eval",
      title: "Tryout Pertama",
      criteria: "Catat skor 7 subtes dalam 1 paket TO",
      category: "tryout",
      binary: true,
      unlocked: fullTryoutDaysCount >= 1,
      progressLabel: fullTryoutDaysCount >= 1 ? "Tercapai" : "Belum",
      progressCurrent: Math.min(fullTryoutDaysCount, 1),
      progressTarget: 1,
    },
    {
      id: "to-veteran",
      title: "3 Paket Tryout",
      criteria: "Selesaikan pencatatan 3 paket tryout lengkap",
      category: "tryout",
      binary: false,
      unlocked: fullTryoutDaysCount >= 3,
      progressLabel: `${Math.min(fullTryoutDaysCount, 3)} / 3 paket TO`,
      progressCurrent: Math.min(fullTryoutDaysCount, 3),
      progressTarget: 3,
    },
    // --- Badge ---
    {
      id: "all-subtest",
      title: "7 Subtes Aktif",
      criteria: "Buka seluruh 7 badge subtes UTBK",
      category: "badge",
      binary: false,
      unlocked: unlockedSubtests >= 7,
      progressLabel: `${unlockedSubtests} / 7 subtes`,
      progressCurrent: unlockedSubtests,
      progressTarget: 7,
    },
  ]
  const unlockedMilestones = milestones.filter((m) => m.unlocked).length

  // ---------- Misi ----------
  const today = localDateKey()
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 6)
  const weekKeys: string[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    weekKeys.push(localDateKey(d))
  }

  const pkSessionsWeek = weekKeys.reduce(
    (sum, k) => sum + sessionFromMinutes((dailySubtesMinutes[k] ?? {})["pk"] ?? 0),
    0
  )

  const latestTryoutDate = entries.length > 0 ? entries[entries.length - 1].date : null
  const latestSubtes = latestTryoutDate
    ? new Set(entries.filter((e) => e.date === latestTryoutDate).map((e) => e.subtes)).size
    : 0

  const missions: MissionStat[] = [
    {
      id: "daily-focus",
      title: "Satu subtes, satu sesi fokus",
      description:
        "Jalankan 1 sesi timer 25 menit pada subtes prioritas hari ini.",
      category: "Harian",
      current: dailySessions[today] ?? 0,
      target: 1,
      unit: "sesi",
      rewardXp: 80,
      isDone: (dailySessions[today] ?? 0) >= 1,
    },
    {
      id: "weekly-pk",
      title: "Kejar Pengetahuan Kuantitatif",
      description:
        "Selesaikan 2 sesi tambahan di subtes PK untuk membuka lencana Eksekutor Angka.",
      category: "Mingguan",
      current: pkSessionsWeek,
      target: 6,
      unit: "sesi",
      rewardXp: 200,
      isDone: pkSessionsWeek >= 6,
    },
    {
      id: "tryout-sync",
      title: "Evaluasi tryout lintas sesi",
      description:
        "Input skor TO terbaru beserta rincian 7 subtes untuk memperbarui prioritas.",
      category: "Target",
      current: latestSubtes >= 7 ? 1 : 0,
      target: 1,
      unit: "tryout",
      rewardXp: 250,
      isDone: latestSubtes >= 7,
    },
  ]
  const completedMissions = missions.filter((m) => m.isDone).length
  const bonusXp = missions
    .filter((m) => m.isDone)
    .reduce((acc, m) => acc + m.rewardXp, 0)

  return {
    name,
    campus,
    major,
    targetScore,
    level,
    rankTitle: rankForLevel(level),
    xp,
    nextLevelXp,
    focusMinutesTotal,
    totalSessions,
    totalQuestions,
    questionBonusXp,
    questionProgress,
    lastQuestionLog: timer.lastQuestionLog ?? null,
    pahamCount: totalPaham,
    streak,
    unlockedSubtests,
    subtests,
    unlockedMilestones,
    milestones,
    missions,
    bonusXp,
    completedMissions,
  }
}