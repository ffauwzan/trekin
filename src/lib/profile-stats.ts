/**
 * profile-stats.ts
 *
 * Menghitung level, XP, lencana, pencapaian, dan misi dari state nyata
 * (checklist, tryout, timer, target, onboarding). Tidak ada data demo.
 * Fungsi murni — aman dipakai di useMemo / server component.
 */

import { SUBTES, type Subtes } from "@/lib/constants"
import { getChecklistItemStatus } from "@/lib/spaced-repetition"
import { localDateKey } from "@/lib/utils"
import type { ChecklistState, TimerStats, TryoutState } from "@/lib/types"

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
  pu: { badgeTitle: "Logika Tajam", target: 6 },
  ppu: { badgeTitle: "Wawasan Luas", target: 5 },
  pbm: { badgeTitle: "Penyunting Rapi", target: 5 },
  pk: { badgeTitle: "Eksekutor Angka", target: 6 },
  lbi: { badgeTitle: "Pembaca Kritis", target: 5 },
  lbe: { badgeTitle: "Global Reader", target: 5 },
  pm: { badgeTitle: "Arsitek Pola", target: 6 },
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

  const xp =
    focusMinutesTotal * XP_PER_MINUTE +
    totalSessions * XP_PER_SESSION +
    totalPaham * XP_PER_MATERI +
    tryoutCount * XP_PER_TRYOUT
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
    // --- Fondasi & Awal ---
    {
      id: "target-locked",
      title: "Kompas Terkunci",
      criteria: "Tetapkan kampus, jurusan, dan skor target UTBK",
      unlocked: hasTargetSet,
      progressLabel: hasTargetSet ? "Tercapai" : "Belum lengkap",
      progressCurrent: hasTargetSet ? 1 : 0,
      progressTarget: 1,
    },
    {
      id: "deep-1",
      title: "Inisiasi Fokus",
      criteria: "Selesaikan 1 sesi fokus 25 menit pertama",
      unlocked: totalSessions >= 1,
      progressLabel: `${Math.min(totalSessions, 1)} / 1 sesi`,
      progressCurrent: Math.min(totalSessions, 1),
      progressTarget: 1,
    },

    // --- Konsistensi & Streak ---
    {
      id: "streak-3",
      title: "Momentum Awal",
      criteria: "Jaga streak belajar 3 hari berturut-turut",
      unlocked: streak >= 3,
      progressLabel: streak >= 3 ? "Tercapai" : `${streak} / 3 hari`,
      progressCurrent: Math.min(streak, 3),
      progressTarget: 3,
    },
    {
      id: "streak-7",
      title: "Ritme 7 Hari",
      criteria: "Jaga streak belajar 7 hari berturut-turut",
      unlocked: streak >= 7,
      progressLabel: streak >= 7 ? "Tercapai" : `${streak} / 7 hari`,
      progressCurrent: Math.min(streak, 7),
      progressTarget: 7,
    },
    {
      id: "streak-14",
      title: "Disiplin Baja",
      criteria: "Pertahankan streak belajar selama 14 hari tanpa putus",
      unlocked: streak >= 14,
      progressLabel: streak >= 14 ? "Tercapai" : `${streak} / 14 hari`,
      progressCurrent: Math.min(streak, 14),
      progressTarget: 14,
    },

    // --- Deep Learning & Durasi Fokus ---
    {
      id: "deep-15",
      title: "Maraton Fokus",
      criteria: "Selesaikan 15 sesi fokus 25 menit",
      unlocked: totalSessions >= 15,
      progressLabel: `${Math.min(totalSessions, 15)} / 15 sesi`,
      progressCurrent: Math.min(totalSessions, 15),
      progressTarget: 15,
    },
    {
      id: "focus-1000",
      title: "Seribu Menit Hening",
      criteria: "Kumpulkan total 1.000 menit waktu fokus",
      unlocked: focusMinutesTotal >= 1000,
      progressLabel: `${Math.min(focusMinutesTotal, 1000)} / 1000 mnt`,
      progressCurrent: Math.min(focusMinutesTotal, 1000),
      progressTarget: 1000,
    },

    // --- Penguasaan Materi (Checklist) ---
    {
      id: "materi-10",
      title: "Fondasi Konsep",
      criteria: "Kuasai 10 materi belajar dengan status Paham",
      unlocked: totalPaham >= 10,
      progressLabel: `${Math.min(totalPaham, 10)} / 10 materi`,
      progressCurrent: Math.min(totalPaham, 10),
      progressTarget: 10,
    },
    {
      id: "materi-35",
      title: "Arsitek Kurikulum",
      criteria: "Kuasai 35 materi belajar dengan status Paham",
      unlocked: totalPaham >= 35,
      progressLabel: `${Math.min(totalPaham, 35)} / 35 materi`,
      progressCurrent: Math.min(totalPaham, 35),
      progressTarget: 35,
    },
    {
      id: "materi-all",
      title: "Ensiklopedia SNBT",
      criteria: "Kuasai seluruh materi di daftar checklist subtes",
      unlocked: totalMateriItems > 0 && totalPaham >= totalMateriItems,
      progressLabel: `${totalPaham} / ${totalMateriItems} materi`,
      progressCurrent: totalPaham,
      progressTarget: Math.max(1, totalMateriItems),
    },

    // --- Tryout & Penguasaan Lintas Subtes ---
    {
      id: "to-eval",
      title: "Analis Tryout",
      criteria: "Catat skor & lengkapi 7 subtes TO dalam satu hari",
      unlocked: fullTryoutDaysCount >= 1,
      progressLabel: fullTryoutDaysCount >= 1 ? "Tercapai" : "0 / 1 paket TO",
      progressCurrent: Math.min(fullTryoutDaysCount, 1),
      progressTarget: 1,
    },
    {
      id: "to-veteran",
      title: "Veteran Simulasi",
      criteria: "Selesaikan pencatatan 3 paket tryout lengkap (7 subtes)",
      unlocked: fullTryoutDaysCount >= 3,
      progressLabel: `${Math.min(fullTryoutDaysCount, 3)} / 3 paket TO`,
      progressCurrent: Math.min(fullTryoutDaysCount, 3),
      progressTarget: 3,
    },
    {
      id: "all-subtest",
      title: "Penakluk 7 Subtes",
      criteria: "Buka seluruh 7 lencana subtes UTBK",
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