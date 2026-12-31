import { describe, expect, it } from "vitest"
import { SUBTES } from "../config/constants"
import { SUBTES_STARTER_GUIDE } from "@/features/overview/presentation/components/overview-spark"

describe("UI text guardrails", () => {
  it("does not expose PUEBI in user-facing subtes text", () => {
    for (const sub of SUBTES) {
      expect(sub.nama).not.toMatch(/PUEBI/i)
      expect(sub.badgeDescription).not.toMatch(/PUEBI/i)
      expect(sub.badgeTitle).not.toMatch(/PUEBI/i)
    }
    for (const guide of Object.values(SUBTES_STARTER_GUIDE)) {
      expect(guide.focus).not.toMatch(/PUEBI/i)
      expect(guide.firstStep).not.toMatch(/PUEBI/i)
    }
  })

  it("does not expose LBI label to users (uses LIP)", () => {
    for (const sub of SUBTES) {
      expect(sub.nama).not.toMatch(/\bLBI\b/)
      expect(sub.singkat).not.toBe("LBI")
      expect(sub.badgeDescription).not.toMatch(/\bLBI\b/)
    }
    // internal id remains lowercase 'lbi' (not rendered as label)
    const lip = SUBTES.find((s) => s.id === "lbi")
    expect(lip?.singkat).toBe("LIP")
    expect(lip?.nama).toBe("Literasi Ilmu Pengetahuan")
  })
})
