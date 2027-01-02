/**
 * profile-stats.ts
 *
 * Menghitung level, XP, lencana, pencapaian, dan misi dari state nyata
 * (checklist, tryout, timer, target, onboarding). Tidak ada data demo.
 * Fungsi murni — aman dipakai di useMemo / server component.
 */

import { STORAGE_KEYS, SUBTES, type Subtes } from "@/core/config/constants"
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

  const manualFocusRaw =
    typeof window !== "undefined"
      ? window.localStorage.getItem(STORAGE_KEYS.manualFocusSubtes)
      : null
  let parsedManualFocusId: string | null = null
  if (manualFocusRaw) {
    try {
      const parsed: unknown = JSON.parse(manualFocusRaw)
      if (typeof parsed === "string") parsedManualFocusId = parsed
    } catch {
      parsedManualFocusId = manualFocusRaw.replace(/"/g, "")
    }
  }
  const activeFocusSubtes =
    SUBTES.find((s) => s.id === parsedManualFocusId) ??
    SUBTES.find((s) => s.id === "pk") ??
    SUBTES[0]

  const focusSessionsWeek = weekKeys.reduce(
    (sum, k) =>
      sum + sessionFromMinutes((dailySubtesMinutes[k] ?? {})[activeFocusSubtes.id] ?? 0),
    0
  )

  const todayQuestionsMap = (timer?.dailySubtesQuestions ?? {})[today] ?? {}
  const todayQuestionsTotal = Object.values(todayQuestionsMap).reduce(
    (sum, n) => sum + (Number.isFinite(n) ? Number(n) : 0),
    0
  )

  let weeklyPlanCompleted = 0
  if (typeof window !== "undefined") {
    try {
      const rawPlan = window.localStorage.getItem(STORAGE_KEYS.weeklyPlan)
      if (rawPlan) {
        const parsedPlan: unknown = JSON.parse(rawPlan)
        if (parsedPlan && typeof parsedPlan === "object" && !Array.isArray(parsedPlan)) {
          const planRecord = parsedPlan as Record<string, unknown>
          for (const key of weekKeys) {
            const list = planRecord[key]
            if (Array.isArray(list)) {
              weeklyPlanCompleted += list.filter(
                (item) =>
                  item &&
                  typeof item === "object" &&
                  Boolean((item as Record<string, unknown>).isCompleted)
              ).length
            }
          }
        }
      }
    } catch {
      weeklyPlanCompleted = 0
    }
  }

  const todayMinutes = (timer?.dailyMinutes ?? {})[today] ?? 0
  const todaySessions = dailySessions[today] ?? 0

  let todayPlanCompleted = 0
  if (typeof window !== "undefined") {
    try {
      const rawPlan = window.localStorage.getItem(STORAGE_KEYS.weeklyPlan)
      if (rawPlan) {
        const parsedPlan: unknown = JSON.parse(rawPlan)
        if (parsedPlan && typeof parsedPlan === "object" && !Array.isArray(parsedPlan)) {
          const todayList = (parsedPlan as Record<string, unknown>)[today]
          if (Array.isArray(todayList)) {
            todayPlanCompleted = todayList.filter(
              (item) =>
                item &&
                typeof item === "object" &&
                Boolean((item as Record<string, unknown>).isCompleted)
            ).length
          }
        }
      }
    } catch {
      todayPlanCompleted = 0
    }
  }

  const weekMinutesTotal = weekKeys.reduce(
    (sum, k) => sum + ((timer?.dailyMinutes ?? {})[k] ?? 0),
    0
  )

  const weekQuestionsTotal = weekKeys.reduce((sum, k) => {
    const qMap = (timer?.dailySubtesQuestions ?? {})[k] ?? {}
    return (
      sum +
      Object.values(qMap).reduce(
        (s, n) => s + (Number.isFinite(n) ? Number(n) : 0),
        0
      )
    )
  }, 0)

  const weekActiveSubtesSet = new Set<string>()
  for (const k of weekKeys) {
    const mMap = dailySubtesMinutes[k] ?? {}
    for (const [subId, mins] of Object.entries(mMap)) {
      if (mins > 0) weekActiveSubtesSet.add(subId)
    }
  }
  const weekActiveSubtesCount = weekActiveSubtesSet.size

  const latestTryoutDate = entries.length > 0 ? entries[entries.length - 1].date : null
  const latestSubtes = latestTryoutDate
    ? new Set(entries.filter((e) => e.date === latestTryoutDate).map((e) => e.subtes)).size
    : 0

  const missions: MissionStat[] = [
    // --- Daily (5 misi) ---
    {
      id: "daily-focus",
      title: "Satu subtes, satu sesi fokus",
      description:
        "Jalankan 1 sesi timer 25 menit pada subtes prioritas hari ini.",
      category: "Daily",
      current: todaySessions,
      target: 1,
      unit: "sesi",
      rewardXp: 80,
      isDone: todaySessions >= 1,
    },
    {
      id: "daily-questions",
      title: "Catat 10 soal hari ini",
      description:
        "Tambahkan minimal 10 soal yang kamu kerjakan hari ini ke Milestone soal.",
      category: "Daily",
      current: todayQuestionsTotal,
      target: 10,
      unit: "soal",
      rewardXp: 50,
      isDone: todayQuestionsTotal >= 10,
    },
    {
      id: "daily-minutes-45",
      title: "Fokus 45 menit hari ini",
      description:
        "Kumpulkan total 45 menit waktu fokus lewat timer dalam satu hari.",
      category: "Daily",
      current: Math.min(todayMinutes, 45),
      target: 45,
      unit: "mnt",
      rewardXp: 70,
      isDone: todayMinutes >= 45,
    },
    {
      id: "daily-2-sessions",
      title: "2 sesi fokus hari ini",
      description:
        "Tuntaskan 2 sesi timer fokus dalam sehari untuk menjaga ritme belajar.",
      category: "Daily",
      current: Math.min(todaySessions, 2),
      target: 2,
      unit: "sesi",
      rewardXp: 100,
      isDone: todaySessions >= 2,
    },
    {
      id: "daily-plan-1",
      title: "Selesaikan 1 misi jadwal",
      description:
        "Centang minimal 1 tugas dari daftar Rencana Belajar tanggal hari ini.",
      category: "Daily",
      current: Math.min(todayPlanCompleted, 1),
      target: 1,
      unit: "misi",
      rewardXp: 60,
      isDone: todayPlanCompleted >= 1,
    },
    // --- Weekly (5 misi) ---
    {
      id: "weekly-pk",
      title: `Fokus ${activeFocusSubtes.singkat} minggu ini`,
      description: `Selesaikan 3 sesi fokus di subtes ${activeFocusSubtes.nama} dalam 7 hari terakhir.`,
      category: "Weekly",
      current: Math.min(focusSessionsWeek, 3),
      target: 3,
      unit: "sesi",
      rewardXp: 200,
      isDone: focusSessionsWeek >= 3,
    },
    {
      id: "weekly-plan",
      title: "Tuntas 3 misi jadwal",
      description:
        "Selesaikan 3 tugas yang sudah kamu susun di Rencana Belajar minggu ini.",
      category: "Weekly",
      current: Math.min(weeklyPlanCompleted, 3),
      target: 3,
      unit: "misi",
      rewardXp: 150,
      isDone: weeklyPlanCompleted >= 3,
    },
    {
      id: "weekly-minutes-150",
      title: "150 menit fokus minggu ini",
      description:
        "Kumpulkan minimal 150 menit total belajar fokus dalam 7 hari terakhir.",
      category: "Weekly",
      current: Math.min(weekMinutesTotal, 150),
      target: 150,
      unit: "mnt",
      rewardXp: 180,
      isDone: weekMinutesTotal >= 150,
    },
    {
      id: "weekly-questions-50",
      title: "Catat 50 soal minggu ini",
      description:
        "Rekam latihan minimal 50 soal di seluruh subtes dalam 7 hari terakhir.",
      category: "Weekly",
      current: Math.min(weekQuestionsTotal, 50),
      target: 50,
      unit: "soal",
      rewardXp: 160,
      isDone: weekQuestionsTotal >= 50,
    },
    {
      id: "weekly-3-subtes",
      title: "Sentuh 3 subtes berbeda",
      description:
        "Jalankan sesi fokus di minimal 3 subtes berbeda selama 7 hari terakhir.",
      category: "Weekly",
      current: Math.min(weekActiveSubtesCount, 3),
      target: 3,
      unit: "subtes",
      rewardXp: 170,
      isDone: weekActiveSubtesCount >= 3,
    },
    // --- Rare (5 misi) ---
    {
      id: "tryout-sync",
      title: "Evaluasi tryout lintas sesi",
      description:
        "Input skor TO terbaru beserta rincian 7 subtes untuk memperbarui prioritas.",
      category: "Rare",
      current: latestSubtes >= 7 ? 1 : 0,
      target: 1,
      unit: "tryout",
      rewardXp: 250,
      isDone: latestSubtes >= 7,
    },
    {
      id: "rare-streak-7",
      title: "Streak 7 hari",
      description:
        "Jaga konsistensi minimal 1 sesi fokus setiap hari selama 7 hari beruntun.",
      category: "Rare",
      current: Math.min(streak, 7),
      target: 7,
      unit: "hari",
      rewardXp: 300,
      isDone: streak >= 7,
    },
    {
      id: "rare-1000-minutes",
      title: "Total 1.000 menit fokus",
      description:
        "Akumulasi 1.000 menit waktu fokus dari seluruh sesi timer yang selesai.",
      category: "Rare",
      current: Math.min(focusMinutesTotal, 1000),
      target: 1000,
      unit: "mnt",
      rewardXp: 400,
      isDone: focusMinutesTotal >= 1000,
    },
    {
      id: "rare-25-paham",
      title: "Kuasai 25 materi",
      description:
        "Tandai minimal 25 topik materi dengan status Paham di checklist.",
      category: "Rare",
      current: Math.min(totalPaham, 25),
      target: 25,
      unit: "materi",
      rewardXp: 350,
      isDone: totalPaham >= 25,
    },
    {
      id: "rare-3-tryouts",
      title: "Catat 3 paket tryout",
      description:
        "Rekam 3 paket tryout lengkap (7 subtes) untuk melihat tren skor.",
      category: "Rare",
      current: Math.min(fullTryoutDaysCount, 3),
      target: 3,
      unit: "tryout",
      rewardXp: 400,
      isDone: fullTryoutDaysCount >= 3,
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