import { describe, expect, it } from "vitest"
import { computeProfileStats } from "./profile-stats"

const emptyTimer = {
  dailyMinutes: {},
  dailySessions: {},
  dailySubtesMinutes: {},
  streak: 0,
  lastActiveDate: null,
}

const emptyChecklist = {}
const emptyTryout = { entries: [], sessions: [] }

describe("computeProfileStats", () => {
  it("user baru: Lv. 1, 0 XP, tanpa pencapaian dan lencana", () => {
    const stats = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: emptyTimer,
    })

    expect(stats.level).toBe(1)
    expect(stats.rankTitle).toBe("Pemula")
    expect(stats.xp).toBe(0)
    expect(stats.nextLevelXp).toBe(200)
    expect(stats.focusMinutesTotal).toBe(0)
    expect(stats.totalSessions).toBe(0)
    expect(stats.pahamCount).toBe(0)
    expect(stats.unlockedSubtests).toBe(0)
    expect(stats.unlockedMilestones).toBe(0)
    expect(stats.completedMissions).toBe(0)
    expect(stats.bonusXp).toBe(0)
    expect(stats.subtests.every((s) => !s.unlocked)).toBe(true)
    expect(stats.milestones.every((m) => !m.unlocked)).toBe(true)
    expect(stats.missions.every((m) => !m.isDone)).toBe(true)
  })

  it("naik level pada ambang 200 XP (1 menit = 1 XP)", () => {
    const stats199 = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: { ...emptyTimer, dailyMinutes: { "2027-04-15": 199 } },
    })
    expect(stats199.level).toBe(1)
    expect(stats199.xp).toBe(199)

    const stats200 = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: { ...emptyTimer, dailyMinutes: { "2027-04-15": 200 } },
    })
    expect(stats200.level).toBe(2)
    expect(stats200.rankTitle).toBe("Pemula")
    expect(stats200.nextLevelXp).toBe(400)
  })

  it("lencana subtes terbuka saat sesi >= target (ceil menit/25)", () => {
    // PU target 6. 150 menit = 6 sesi -> unlocked. 149 = 5 -> locked.
    const unlocked = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: {
        ...emptyTimer,
        dailySubtesMinutes: { "2027-04-15": { pu: 150 } },
      },
    }).subtests.find((s) => s.code === "PU")
    expect(unlocked?.unlocked).toBe(true)
    expect(unlocked?.sessionsCompleted).toBe(6)

    const locked = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: {
        ...emptyTimer,
        dailySubtesMinutes: { "2027-04-15": { pu: 125 } },
      },
    }).subtests.find((s) => s.code === "PU")
    expect(locked?.unlocked).toBe(false)
    expect(locked?.sessionsCompleted).toBe(5)
  })

  it("milestone streak-7 Tercapai saat streak >= 7", () => {
    const stats = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: { ...emptyTimer, streak: 7 },
    })
    const m = stats.milestones.find((x) => x.id === "streak-7")
    expect(m?.unlocked).toBe(true)
    expect(m?.progressLabel).toBe("Tercapai")
    expect(stats.unlockedMilestones).toBe(1)
  })

  it("milestone deep-15 mencakup total sesi", () => {
    const stats = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: {
        ...emptyTimer,
        dailySessions: { "2027-04-15": 3, "2027-04-16": 4 },
      },
    })
    const m = stats.milestones.find((x) => x.id === "deep-15")
    expect(m?.progressCurrent).toBe(7)
    expect(m?.unlocked).toBe(false)
  })

  it("misi harian selesai saat ada sesi hari ini", () => {
    const stats = computeProfileStats({
      checklist: emptyChecklist,
      tryout: emptyTryout,
      timer: { ...emptyTimer, dailySessions: { "2027-04-15": 1 } },
    })
    // localDateKey() hari ini bukan 2027-04-15, jadi isDone false (hari ini 0 sesi)
    const m = stats.missions.find((x) => x.id === "daily-focus")
    expect(m?.isDone).toBe(false)
    expect(stats.completedMissions).toBe(0)
    expect(stats.bonusXp).toBe(0)
  })
})
