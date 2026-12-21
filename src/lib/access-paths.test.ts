// @vitest-environment node
import { describe, expect, it } from "vitest"
import { isProtectedPath } from "./access-server"

describe("protected path coverage", () => {
  it("protects dashboard routes including nested and html variants", () => {
    for (const p of [
      "/overview",
      "/overview/",
      "/overview/materi",
      "/overview.html",
      "/today",
      "/rencana",
      "/student",
      "/admin",
      "/admin/requests/123",
    ]) {
      expect(isProtectedPath(p)).toBe(true)
    }
  })

  it("keeps public routes public", () => {
    for (const p of ["/", "/masuk", "/masuk/", "/ajukan-akses", "/privacy", "/terms", "/wa-preview", "/favicon.ico"]) {
      expect(isProtectedPath(p)).toBe(false)
    }
  })
})
