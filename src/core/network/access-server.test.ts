// @vitest-environment node
import { describe, expect, it } from "vitest"
import {
  ACCESS_COOKIE_NAME,
  ACCESS_SESSION_TTL_SECONDS,
  ADMIN_USER_ID,
  DEVICE_COOKIE_NAME,
  buildDeviceCookie,
  buildSessionCookie,
  clearSessionCookie,
  createSession,
  destroySessionByToken,
  destroyUserSessions,
  ensureInternalUser,
  generateAccessKey,
  generateOpaqueToken,
  getRequestSession,
  getSessionByToken,
  hashAccessKey,
  hashDeviceId,
  hashSessionToken,
  isAdminPath,
  isProtectedPath,
  isValidAccessKey,
  isValidDeviceId,
  normalizeAccessKey,
  readCookie,
} from "./access-server"
import { createTestDb } from "../../../functions/test-utils/db"

const SECRET = "test-session-secret"
const KEY_PATTERN = /^Trekin[A-Z]{2,6}\d{3}(\d{3})?$/

describe("access key validation", () => {
  it("accepts the expected key case-insensitively, trimmed, without dashes", () => {
    expect(isValidAccessKey(" KunciUji123 ", "KunciUji123")).toBe(true)
    expect(isValidAccessKey("kunciuji123", "KunciUji123")).toBe(true)
    expect(
      isValidAccessKey("trk-abcde-fghjk-mnpqr", "TRKABCDEFGHJKMNPQR")
    ).toBe(true)
  })

  it("rejects wrong or empty keys", () => {
    expect(isValidAccessKey("salah", "KunciUji123")).toBe(false)
    expect(isValidAccessKey("", "KunciUji123")).toBe(false)
    expect(isValidAccessKey("KunciUji123", undefined)).toBe(false)
    expect(normalizeAccessKey(123)).toBe("")
  })
})

describe("key generation and hashing", () => {
  it("generates unique formatted Crockford keys", () => {
    const first = generateAccessKey()
    const second = generateAccessKey()
    expect(first).toMatch(KEY_PATTERN)
    expect(second).toMatch(KEY_PATTERN)
    expect(first).not.toBe(second)
  })

  it("hashes the normalized key so formatting does not matter", async () => {
    const key = "TRK-ABCDE-FGHJK-MNPQR"
    const a = await hashAccessKey(key)
    const b = await hashAccessKey(" trkabcde fghjkmnpqr ")
    const c = await hashAccessKey("TRK-ABCDE-FGHJK-MNPQS")
    expect(a).toBe(b)
    expect(a).not.toBe(c)
    expect(a).not.toContain("ABCDE")
  })

  it("hashes device ids and session tokens distinctly", async () => {
    const deviceA = await hashDeviceId("device-a")
    const deviceB = await hashDeviceId("device-b")
    expect(deviceA).not.toBe(deviceB)
    const sessionA = await hashSessionToken(SECRET, "token-a")
    const sessionB = await hashSessionToken("other", "token-a")
    expect(sessionA).not.toBe(sessionB)
  })

  it("generates url-safe device ids", () => {
    const token = generateOpaqueToken(32)
    expect(isValidDeviceId(token)).toBe(true)
    expect(isValidDeviceId("short")).toBe(false)
    expect(isValidDeviceId(undefined)).toBe(false)
  })
})

describe("cookies", () => {
  it("reads session and device cookies", () => {
    const header = `other=1; ${ACCESS_COOKIE_NAME}=abc; ${DEVICE_COOKIE_NAME}=dev`
    expect(readCookie(header, ACCESS_COOKIE_NAME)).toBe("abc")
    expect(readCookie(header, DEVICE_COOKIE_NAME)).toBe("dev")
    expect(readCookie(undefined, ACCESS_COOKIE_NAME)).toBeNull()
    expect(readCookie("novalue", ACCESS_COOKIE_NAME)).toBeNull()
  })

  it("builds session, device, and clearing cookies", () => {
    const session = buildSessionCookie("tok", true)
    expect(session).toContain(`${ACCESS_COOKIE_NAME}=tok`)
    expect(session).toContain("HttpOnly")
    expect(session).toContain("Secure")
    expect(session).toContain("SameSite=Lax")
    expect(session).toContain(`Max-Age=${ACCESS_SESSION_TTL_SECONDS}`)
    expect(buildSessionCookie("tok", false)).not.toContain("Secure")

    const device = buildDeviceCookie("dev", true)
    expect(device).toContain(`${DEVICE_COOKIE_NAME}=dev`)
    expect(device).toContain("HttpOnly")
    expect(device).toContain("Secure")

    const cleared = clearSessionCookie(false)
    expect(cleared).toContain(`${ACCESS_COOKIE_NAME}=;`)
    expect(cleared).toContain("Max-Age=0")
  })
})

describe("protected paths", () => {
  it("protects dashboard routes only", () => {
    expect(isProtectedPath("/overview")).toBe(true)
    expect(isProtectedPath("/overview/materi")).toBe(true)
    expect(isProtectedPath("/today")).toBe(false)
    expect(isProtectedPath("/admin")).toBe(true)
    expect(isProtectedPath("/")).toBe(false)
    expect(isProtectedPath("/masuk")).toBe(false)
    expect(isProtectedPath("/ajukan-akses")).toBe(false)
  })

  it("detects admin paths", () => {
    expect(isAdminPath("/admin")).toBe(true)
    expect(isAdminPath("/admin/")).toBe(true)
    expect(isAdminPath("/admin.html")).toBe(true)
    expect(isAdminPath("/admin/requests")).toBe(true)
    expect(isAdminPath("/administrator")).toBe(false)
    expect(isAdminPath("/overview")).toBe(false)
  })
})

describe("database sessions", () => {
  it("creates, reads, and destroys a session", async () => {
    const { db } = createTestDb()
    await ensureInternalUser(db, {
      id: ADMIN_USER_ID,
      name: "Admin Trekin",
      email: "admin@trekin.internal",
      role: "admin",
    })
    const { token, expiresAt } = await createSession(db, SECRET, ADMIN_USER_ID, {
      ip: "1.2.3.4",
      userAgent: "vitest",
    })
    expect(new Date(expiresAt).getTime()).toBeGreaterThan(Date.now())

    const session = await getSessionByToken(db, SECRET, token)
    expect(session?.role).toBe("admin")
    expect(session?.userId).toBe(ADMIN_USER_ID)
    expect(await getSessionByToken(db, "wrong-secret", token)).toBeNull()
    expect(await getSessionByToken(db, SECRET, "not-a-token")).toBeNull()
    expect(await getSessionByToken(undefined, SECRET, token)).toBeNull()

    const expiredNow = Date.now() + (ACCESS_SESSION_TTL_SECONDS + 60) * 1000
    expect(await getSessionByToken(db, SECRET, token, expiredNow)).toBeNull()

    const request = new Request("https://example.com/overview", {
      headers: { Cookie: `${ACCESS_COOKIE_NAME}=${token}` },
    })
    const fromRequest = await getRequestSession(request, { DB: db, SESSION_SECRET: SECRET })
    expect(fromRequest?.userId).toBe(ADMIN_USER_ID)
    expect(await getRequestSession(new Request("https://example.com"), { DB: db, SESSION_SECRET: SECRET })).toBeNull()

    await destroySessionByToken(db, SECRET, token)
    expect(await getSessionByToken(db, SECRET, token)).toBeNull()
  })

  it("destroys all sessions of a user", async () => {
    const { db } = createTestDb()
    await ensureInternalUser(db, {
      id: "user-1",
      name: "Siswa",
      email: "siswa@example.com",
      role: "student",
    })
    const first = await createSession(db, SECRET, "user-1")
    const second = await createSession(db, SECRET, "user-1")
    await destroyUserSessions(db, "user-1")
    expect(await getSessionByToken(db, SECRET, first.token)).toBeNull()
    expect(await getSessionByToken(db, SECRET, second.token)).toBeNull()
  })
})
