// @vitest-environment node
import { describe, expect, it } from "vitest"
import type { DatabaseSync } from "node:sqlite"
import { onRequestPost } from "./verify"
import {
  ACCESS_COOKIE_NAME,
  DEVICE_COOKIE_NAME,
  hashAccessKey,
  hashDeviceId,
} from "../../../src/core/network/access-server"
import { recordFailedAccessKeyAttempt } from "../../lib/rate-limit"
import { createTestDb } from "../../test-utils/db"

const SECRET = "test-session-secret"
const ADMIN_KEY = "AdminKunciRahasia123"
const ACCESS_KEY = "KunciDarurat456"
const USER_KEY = "TRK-AAAAA-BBBBB-CCCCC-DDDDD"

function setCookies(response: Response): string[] {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[]
  }
  return headers.getSetCookie
    ? headers.getSetCookie()
    : [response.headers.get("Set-Cookie") ?? ""]
}

function cookieValue(response: Response, name: string): string | null {
  for (const cookie of setCookies(response)) {
    const match = cookie.match(new RegExp(`^${name}=([^;]+)`))
    if (match) return match[1]
  }
  return null
}

async function seedUserKey(
  raw: DatabaseSync,
  options: {
    key?: string
    userId?: string
    revokedAt?: string | null
    expiresAt?: string | null
    deviceHash?: string | null
  } = {}
) {
  const userId = options.userId ?? "user-1"
  const key = options.key ?? USER_KEY
  raw
    .prepare(
      "INSERT OR IGNORE INTO users (id, name, email, role) VALUES (?, ?, ?, 'student')"
    )
    .run(userId, `Siswa ${userId}`, `${userId}@example.com`)
  raw
    .prepare(
      `INSERT INTO access_keys
         (id, key_hash, user_id, device_hash, revoked_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      `key-${userId}`,
      await hashAccessKey(key),
      userId,
      options.deviceHash ?? null,
      options.revokedAt ?? null,
      options.expiresAt ?? null
    )
  return { userId, key }
}

function ctx(
  body: unknown,
  options: {
    secret?: string
    adminKey?: string
    accessKey?: string
    db?: unknown
    ip?: string
    https?: boolean
    cookie?: string
  } = {}
) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "CF-Connecting-IP": options.ip ?? "1.2.3.4",
  })
  if (options.cookie) headers.set("Cookie", options.cookie)
  return {
    request: new Request(
      `http${options.https ? "s" : ""}://example.com/api/access/verify`,
      {
        method: "POST",
        headers,
        body: typeof body === "string" ? body : JSON.stringify(body),
      }
    ),
    env: {
      SESSION_SECRET: options.secret ?? SECRET,
      ADMIN_KEY: options.adminKey ?? ADMIN_KEY,
      ACCESS_KEY: options.accessKey ?? ACCESS_KEY,
      DB: options.db as never,
    },
  }
}

describe("verify access key endpoint", () => {
  it("returns 500 when session secret is not configured", async () => {
    const { db } = createTestDb()
    const res = await onRequestPost(ctx({ key: "x" }, { secret: "", db }))
    expect(res.status).toBe(500)
  })

  it("rejects bad json body", async () => {
    const { db } = createTestDb()
    const res = await onRequestPost(ctx("{", { db }))
    expect(res.status).toBe(400)
  })

  it("rejects a wrong key with 401 and records the attempt", async () => {
    const { db, raw } = createTestDb()
    const res = await onRequestPost(ctx({ key: "salah" }, { db }))
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: "Kunci tidak valid." })
    const row = raw
      .prepare("SELECT failed_count FROM access_key_attempts WHERE ip = ?")
      .get("1.2.3.4") as { failed_count: number } | undefined
    expect(row?.failed_count).toBe(1)
  })

  it("rejects an empty key", async () => {
    const { db } = createTestDb()
    const res = await onRequestPost(ctx({ key: "   " }, { db }))
    expect(res.status).toBe(401)
  })

  it("rate limits repeated failures", async () => {
    const { db } = createTestDb()
    const now = Date.now()
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await recordFailedAccessKeyAttempt(db, "1.2.3.4", now)
    }
    const res = await onRequestPost(ctx({ key: "salah" }, { db }))
    expect(res.status).toBe(429)
    expect(res.headers.get("Retry-After")).toBeTruthy()
  })

  it("fails closed when the rate-limit DB is unavailable", async () => {
    const res = await onRequestPost(ctx({ key: ACCESS_KEY }, { db: undefined }))
    expect(res.status).toBe(503)
  })

  it("accepts the emergency ACCESS_KEY as a regular student session", async () => {
    const { db, raw } = createTestDb()
    const res = await onRequestPost(
      ctx({ key: ACCESS_KEY }, { db, https: true })
    )
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, role: "student" })
    const sessionCookie = setCookies(res).find((cookie) =>
      cookie.startsWith(`${ACCESS_COOKIE_NAME}=`)
    )
    expect(sessionCookie).toContain("HttpOnly")
    expect(sessionCookie).toContain("SameSite=Lax")
    expect(sessionCookie).toContain("Secure")
    expect(cookieValue(res, DEVICE_COOKIE_NAME)).toBeNull()
    const session = raw
      .prepare("SELECT user_id FROM sessions LIMIT 1")
      .get() as { user_id: string }
    expect(session.user_id).toBe("emergency-access")
  })

  it("accepts ADMIN_KEY as an admin session and seeds the internal admin user", async () => {
    const { db, raw } = createTestDb()
    const res = await onRequestPost(ctx({ key: ADMIN_KEY }, { db }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, role: "admin" })
    expect(cookieValue(res, ACCESS_COOKIE_NAME)).toBeTruthy()
    const session = raw
      .prepare(
        "SELECT u.role FROM sessions s JOIN users u ON u.id = s.user_id LIMIT 1"
      )
      .get() as { role: string }
    expect(session.role).toBe("admin")
  })

  it("binds a per-user key to the first device and allows reuse on that device", async () => {
    const { db, raw } = createTestDb()
    await seedUserKey(raw)

    const first = await onRequestPost(ctx({ key: USER_KEY }, { db }))
    expect(first.status).toBe(200)
    const deviceId = cookieValue(first, DEVICE_COOKIE_NAME)
    expect(deviceId).toBeTruthy()
    expect(cookieValue(first, ACCESS_COOKIE_NAME)).toBeTruthy()

    const row = raw
      .prepare("SELECT device_hash, bound_at FROM access_keys WHERE id = 'key-user-1'")
      .get() as { device_hash: string | null; bound_at: string | null }
    expect(row.device_hash).toBe(await hashDeviceId(deviceId as string))
    expect(row.bound_at).toBeTruthy()

    const second = await onRequestPost(
      ctx({ key: USER_KEY }, { db, cookie: `${DEVICE_COOKIE_NAME}=${deviceId}` })
    )
    expect(second.status).toBe(200)
    const count = raw.prepare("SELECT COUNT(*) AS total FROM sessions").get() as {
      total: number
    }
    expect(count.total).toBe(2)
  })

  it("rejects a per-user key from a different device until admin resets it", async () => {
    const { db, raw } = createTestDb()
    await seedUserKey(raw, {
      deviceHash: await hashDeviceId("perangkat-lama-1234567890"),
    })

    const res = await onRequestPost(ctx({ key: USER_KEY }, { db }))
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({
      error: "Kunci sudah terikat ke perangkat lain. Minta admin reset.",
    })
    const count = raw.prepare("SELECT COUNT(*) AS total FROM sessions").get() as {
      total: number
    }
    expect(count.total).toBe(0)

    const sameDevice = await onRequestPost(
      ctx(
        { key: USER_KEY },
        { db, cookie: `${DEVICE_COOKIE_NAME}=perangkat-lama-1234567890` }
      )
    )
    expect(sameDevice.status).toBe(200)
  })

  it("rejects revoked, expired, and unknown user keys", async () => {
    const revoked = createTestDb()
    await seedUserKey(revoked.raw, { revokedAt: "2026-01-01 00:00:00" })
    const revokedRes = await onRequestPost(ctx({ key: USER_KEY }, { db: revoked.db }))
    expect(revokedRes.status).toBe(401)
    expect(await revokedRes.json()).toEqual({
      error: "Kunci sudah dicabut. Hubungi admin.",
    })

    const expired = createTestDb()
    await seedUserKey(expired.raw, { expiresAt: "2020-01-01T00:00:00.000Z" })
    const expiredRes = await onRequestPost(ctx({ key: USER_KEY }, { db: expired.db }))
    expect(expiredRes.status).toBe(401)
    expect(await expiredRes.json()).toEqual({
      error: "Kunci sudah kedaluwarsa. Hubungi admin.",
    })

    const missing = createTestDb()
    const missingRes = await onRequestPost(ctx({ key: USER_KEY }, { db: missing.db }))
    expect(missingRes.status).toBe(401)
    expect(await missingRes.json()).toEqual({ error: "Kunci tidak valid." })
  })
})
