// @vitest-environment node
import { describe, expect, it } from "vitest"
import {
  ACCESS_COOKIE_NAME,
  ACCESS_SESSION_TTL_SECONDS,
  buildSessionCookie,
  createSessionToken,
  isAuthenticated,
  isProtectedPath,
  isValidAccessKey,
  readCookie,
  verifySessionToken,
} from "./access-server"

const SECRET = "test-session-secret"

describe("access key validation", () => {
  it("accepts the expected key case-insensitively and trimmed", () => {
    expect(isValidAccessKey(" KunciUji123 ", "KunciUji123")).toBe(true)
    expect(isValidAccessKey("kunciuji123", "KunciUji123")).toBe(true)
  })

  it("rejects wrong or empty keys", () => {
    expect(isValidAccessKey("salah", "KunciUji123")).toBe(false)
    expect(isValidAccessKey("", "KunciUji123")).toBe(false)
    expect(isValidAccessKey("KunciUji123", undefined)).toBe(false)
  })
})

describe("session token", () => {
  it("creates and verifies a signed token", async () => {
    const token = await createSessionToken(SECRET)
    expect(await verifySessionToken(token, SECRET)).toBe(true)
    expect(await verifySessionToken(token, "other-secret")).toBe(false)
  })

  it("rejects expired tokens", async () => {
    const issuedAt = Date.now() - (ACCESS_SESSION_TTL_SECONDS + 60) * 1000
    const token = await createSessionToken(SECRET, issuedAt)
    expect(await verifySessionToken(token, SECRET)).toBe(false)
  })

  it("rejects tampered tokens", async () => {
    const token = await createSessionToken(SECRET)
    const [expires, signature] = token.split(".")
    expect(
      await verifySessionToken(`${Number(expires) + 1}.${signature}`, SECRET)
    ).toBe(false)
    expect(await verifySessionToken("not-a-token", SECRET)).toBe(false)
  })

  it("reads the session cookie and builds HttpOnly cookies", async () => {
    const token = await createSessionToken(SECRET)
    const header = `other=1; ${ACCESS_COOKIE_NAME}=${token}`
    expect(readCookie(header, ACCESS_COOKIE_NAME)).toBe(token)
    expect(await isAuthenticated(header, SECRET)).toBe(true)

    const cookie = buildSessionCookie(token, true)
    expect(cookie).toContain("HttpOnly")
    expect(cookie).toContain("Secure")
    expect(cookie).toContain("SameSite=Lax")
    expect(buildSessionCookie(token, false)).not.toContain("Secure")
  })
})

describe("protected paths", () => {
  it("protects dashboard routes only", () => {
    expect(isProtectedPath("/overview")).toBe(true)
    expect(isProtectedPath("/overview/materi")).toBe(true)
    expect(isProtectedPath("/today")).toBe(true)
    expect(isProtectedPath("/admin")).toBe(true)
    expect(isProtectedPath("/")).toBe(false)
    expect(isProtectedPath("/masuk")).toBe(false)
    expect(isProtectedPath("/ajukan-akses")).toBe(false)
  })
})
