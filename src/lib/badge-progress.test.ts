import { describe, it, expect } from "vitest"
import {
  badgeProgress,
  computeBonusXp,
  filterSubtestBadges,
  badgeFilterLabel,
  type SubtestBadge,
} from "./badge-progress"

const base: SubtestBadge = {
  code: "PU",
  name: "Penalaran Umum",
  badgeTitle: "Logika Tajam",
  sessionsCompleted: 6,
  targetSessions: 6,
  unlocked: true,
  icon: {} as never,
}

function makeBadge(overrides: Partial<SubtestBadge>): SubtestBadge {
  return { ...base, ...overrides }
}

describe("badgeProgress", () => {
  it("returns completed ratio", () => {
    expect(badgeProgress(makeBadge({ sessionsCompleted: 3, targetSessions: 6 }))).toBe(0.5)
  })

  it("guards against zero target sessions", () => {
    expect(badgeProgress(makeBadge({ sessionsCompleted: 0, targetSessions: 0 }))).toBe(0)
  })
})

describe("filterSubtestBadges", () => {
  const badges: SubtestBadge[] = [
    makeBadge({ code: "PU", unlocked: true, sessionsCompleted: 6, targetSessions: 6 }),
    makeBadge({ code: "PPU", unlocked: true, sessionsCompleted: 5, targetSessions: 5 }),
    makeBadge({ code: "PBM", unlocked: true, sessionsCompleted: 5, targetSessions: 5 }),
    makeBadge({ code: "PK", unlocked: false, sessionsCompleted: 4, targetSessions: 6 }),
    makeBadge({ code: "LBI", unlocked: true, sessionsCompleted: 5, targetSessions: 5 }),
    makeBadge({ code: "LBE", unlocked: false, sessionsCompleted: 3, targetSessions: 5 }),
    makeBadge({ code: "PM", unlocked: false, sessionsCompleted: 2, targetSessions: 6 }),
  ]

  it("all returns all 7 badges", () => {
    expect(filterSubtestBadges(badges, "all")).toHaveLength(7)
  })

  it("unlocked returns only unlocked badges", () => {
    const result = filterSubtestBadges(badges, "unlocked")
    expect(result).toHaveLength(4)
    expect(result.every((b) => b.unlocked)).toBe(true)
  })

  it("nearest returns locked badges ordered by progress", () => {
    const result = filterSubtestBadges(badges, "nearest")
    expect(result).toHaveLength(3)
    expect(result.map((b) => b.code)).toEqual(["PK", "LBE", "PM"])
  })

  it("nearest breaks ties by sessions completed", () => {
    const tied: SubtestBadge[] = [
      makeBadge({ code: "A", unlocked: false, sessionsCompleted: 2, targetSessions: 6 }),
      makeBadge({ code: "B", unlocked: false, sessionsCompleted: 4, targetSessions: 6 }),
    ]
    const result = filterSubtestBadges(tied, "nearest")
    expect(result.map((b) => b.code)).toEqual(["B", "A"])
  })
})

describe("computeBonusXp", () => {
  const missions = [
    { id: "daily-focus", rewardXp: 80 },
    { id: "weekly-pk", rewardXp: 200 },
    { id: "tryout-sync", rewardXp: 250 },
  ]

  it("sums rewardXp for claimed missions only", () => {
    expect(computeBonusXp(missions, ["daily-focus"])).toBe(80)
    expect(computeBonusXp(missions, ["daily-focus", "weekly-pk"])).toBe(280)
    expect(computeBonusXp(missions, [])).toBe(0)
    expect(computeBonusXp(missions, ["unknown-id"])).toBe(0)
  })

  it("ignores unknown claimed ids", () => {
    expect(computeBonusXp(missions, ["daily-focus", "tidak-ada"])).toBe(80)
  })
})

describe("badgeFilterLabel", () => {
  it("returns Semua (7) for all filter", () => {
    expect(badgeFilterLabel("all", 0)).toBe("Semua (7)")
  })

  it("returns Terbuka with count for unlocked filter", () => {
    expect(badgeFilterLabel("unlocked", 4)).toBe("Terbuka (4)")
    expect(badgeFilterLabel("unlocked", 0)).toBe("Terbuka (0)")
  })

  it("returns Hampir Terbuka for nearest filter", () => {
    expect(badgeFilterLabel("nearest", 0)).toBe("Hampir Terbuka")
  })
})
