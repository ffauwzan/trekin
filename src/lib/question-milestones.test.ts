import { describe, expect, it } from "vitest"
import {
  computeSubtestQuestionProgress,
  getNewlyReachedMilestones,
  getQuestionMilestoneBonusXp,
  validateQuestionCount,
} from "./question-milestones"

describe("question-milestones", () => {
  it("handles empty question logs (backward compatibility)", () => {
    const res = computeSubtestQuestionProgress("pu", "PU", "Penalaran Umum", {}, {})
    expect(res.totalQuestions).toBe(0)
    expect(res.stage).toBe(1)
    expect(res.stageMax).toBe(100)
    expect(res.nodes.map((n) => n.value)).toEqual([10, 25, 50, 75, 100])
    expect(res.unlocked100).toBe(false)
    expect(res.unlocked500).toBe(false)
    expect(res.bonusXp).toBe(0)
    expect(res.nextTarget).toBe(10)
    expect(res.remaining).toBe(10)
  })

  it("tracks Stage 1 progress below 100", () => {
    const res = computeSubtestQuestionProgress(
      "pk",
      "PK",
      "Kuantitatif",
      { "2026-12-28": { pk: 20 }, "2026-12-29": { pk: 35 } },
      { "2026-12-29": { pk: 50 } }
    )
    expect(res.totalQuestions).toBe(55)
    expect(res.totalMinutes).toBe(50)
    expect(res.stage).toBe(1)
    expect(res.nodes.filter((n) => n.reached).map((n) => n.value)).toEqual([10, 25, 50])
    expect(res.bonusXp).toBe(15 + 30 + 50)
    expect(res.nextTarget).toBe(75)
    expect(res.remaining).toBe(20)
  })

  it("unlocks Stage 2 (100 to 500) at exactly 100 questions", () => {
    const res = computeSubtestQuestionProgress(
      "lbi",
      "LIP",
      "Literasi Ilmu Pengetahuan",
      { "2026-12-20": { lbi: 60 }, "2026-12-25": { lbi: 40 } },
      {}
    )
    expect(res.totalQuestions).toBe(100)
    expect(res.stage).toBe(2)
    expect(res.stageMin).toBe(100)
    expect(res.stageMax).toBe(500)
    expect(res.nodes.map((n) => n.value)).toEqual([100, 200, 300, 400, 500])
    expect(res.unlocked100).toBe(true)
    expect(res.unlocked100At).toBe("2026-12-25")
    expect(res.unlocked500).toBe(false)
    expect(res.bonusXp).toBe(320)
    expect(res.nextTarget).toBe(200)
  })

  it("completes Stage 2 at 500 questions with full bonus XP", () => {
    const res = computeSubtestQuestionProgress(
      "pm",
      "PM",
      "Penalaran Matematika",
      { "2026-12-01": { pm: 250 }, "2026-12-10": { pm: 250 } },
      {}
    )
    expect(res.unlocked500).toBe(true)
    expect(res.unlocked500At).toBe("2026-12-10")
    expect(res.bonusXp).toBe(getQuestionMilestoneBonusXp(500))
    expect(res.bonusXp).toBe(1320)
    expect(res.nextTarget).toBeNull()
    expect(res.remaining).toBe(0)
  })

  it("validates question count boundaries", () => {
    expect(validateQuestionCount(0)).toBeNull()
    expect(validateQuestionCount(-5)).toBeNull()
    expect(validateQuestionCount(201)).toBeNull()
    expect(validateQuestionCount("abc")).toBeNull()
    expect(validateQuestionCount("15")).toBe(15)
    expect(validateQuestionCount(200)).toBe(200)
  })

  it("detects newly crossed milestones across multiple thresholds", () => {
    const crossed = getNewlyReachedMilestones("pu", 8, 30)
    expect(crossed.map((c) => c.threshold)).toEqual([10, 25])
    expect(crossed.reduce((s, c) => s + c.xp, 0)).toBe(45)
  })
})
