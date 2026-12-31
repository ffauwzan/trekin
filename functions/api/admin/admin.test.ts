// @vitest-environment node
import { describe, expect, it, vi } from "vitest"
import type { DatabaseSync } from "node:sqlite"
import { onRequest as adminMiddleware } from "./_middleware"
import { onRequestGet as listRequests } from "./requests/index"
import { onRequestPost as approveRequest } from "./requests/[id]/approve"
import { onRequestPost as rejectRequest } from "./requests/[id]/reject"
import { onRequestGet as listKeys } from "./keys/index"
import { onRequestPost as resetDevice } from "./keys/[id]/reset-device"
import { onRequestPost as revokeKey } from "./keys/[id]/revoke"
import { onRequestPost as reissueKey } from "./keys/[id]/reissue"
import { onRequestPost as verifyKey } from "../access/verify"
import {
  ACCESS_COOKIE_NAME,
  ADMIN_USER_ID,
  DEVICE_COOKIE_NAME,
  createSession,
  ensureInternalUser,
  hashAccessKey,
  hashSessionToken,
} from "../../../src/core/network/access-server"
import { createTestDb } from "../../test-utils/db"

const SECRET = "test-session-secret"
const KEY_PATTERN = /^Trekin[A-Z]{2,6}\d{3}(\d{3})?$/

async function setup() {
  const { db, raw } = createTestDb()
  await ensureInternalUser(db, {
    id: ADMIN_USER_ID,
    name: "Admin Trekin",
    email: "admin@trekin.internal",
    role: "admin",
  })
  await ensureInternalUser(db, {
    id: "student-1",
    name: "Siswa",
    email: "siswa@example.com",
    role: "student",
  })
  const admin = await createSession(db, SECRET, ADMIN_USER_ID)
  const student = await createSession(db, SECRET, "student-1")
  return {
    db,
    raw,
    adminCookie: `${ACCESS_COOKIE_NAME}=${admin.token}`,
    studentCookie: `${ACCESS_COOKIE_NAME}=${student.token}`,
  }
}

function ctx(
  db: unknown,
  cookie: string | null,
  options: { id?: string; method?: string; body?: string } = {}
) {
  const headers = new Headers()
  if (cookie) headers.set("Cookie", cookie)
  return {
    request: new Request("https://example.com/api/admin/test", {
      method: options.method ?? "POST",
      headers,
      body: options.body,
    }),
    env: { DB: db as never, SESSION_SECRET: SECRET },
    params: { id: options.id ?? "req-1" },
  }
}

function seedRequest(
  raw: DatabaseSync,
  overrides: {
    id?: string
    name?: string
    email?: string
    status?: string
  } = {}
) {
  raw
    .prepare(
      "INSERT INTO access_requests (id, name, email, school, status) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      overrides.id ?? "req-1",
      overrides.name ?? "Budi",
      overrides.email ?? "budi@example.com",
      "SMA 1",
      overrides.status ?? "pending"
    )
}

async function approveNew(
  db: unknown,
  adminCookie: string,
  raw: DatabaseSync,
  id = "req-1",
  email = "budi@example.com"
) {
  seedRequest(raw, { id, email })
  const res = await approveRequest(
    ctx(db, adminCookie, { id }) as never
  )
  expect(res.status).toBe(201)
  const body = (await res.json()) as { key: string; userId: string }
  return body
}

describe("admin API authorization middleware", () => {
  it("rejects requests without a session", async () => {
    const { db } = await setup()
    const next = vi.fn(async () => new Response("ok"))
    const res = await adminMiddleware(
      { request: ctx(db, null).request, env: { DB: db, SESSION_SECRET: SECRET }, next } as never
    )
    expect(res.status).toBe(401)
    expect(next).not.toHaveBeenCalled()
  })

  it("rejects non-admin sessions", async () => {
    const { db, studentCookie } = await setup()
    const next = vi.fn(async () => new Response("ok"))
    const res = await adminMiddleware({
      request: ctx(db, studentCookie).request,
      env: { DB: db, SESSION_SECRET: SECRET },
      next,
    })
    expect(res.status).toBe(403)
    expect(next).not.toHaveBeenCalled()
  })

  it("allows admin sessions through", async () => {
    const { db, adminCookie } = await setup()
    const next = vi.fn(async () => new Response("ok"))
    const res = await adminMiddleware({
      request: ctx(db, adminCookie).request,
      env: { DB: db, SESSION_SECRET: SECRET },
      next,
    })
    expect(res.status).toBe(200)
    expect(next).toHaveBeenCalledOnce()
  })

  it("rejects non-admin roles inside handlers", async () => {
    const { db, studentCookie, raw } = await setup()
    seedRequest(raw)
    const res = await approveRequest(
      ctx(db, studentCookie, { id: "req-1" }) as never
    )
    expect(res.status).toBe(403)
  })
})

describe("admin requests API", () => {
  it("lists access requests with pending first", async () => {
    const { db, adminCookie, raw } = await setup()
    seedRequest(raw, { id: "req-1", status: "approved", email: "a@example.com" })
    seedRequest(raw, { id: "req-2", status: "pending", email: "b@example.com" })
    const res = await listRequests(ctx(db, adminCookie, { method: "GET" }) as never)
    expect(res.status).toBe(200)
    const body = (await res.json()) as { requests: Array<{ id: string }> }
    expect(body.requests.map((request) => request.id)).toEqual([
      "req-2",
      "req-1",
    ])
  })

  it("approves a pending request and issues a unique hashed key", async () => {
    const { db, raw, adminCookie } = await setup()
    seedRequest(raw)
    const res = await approveRequest(
      ctx(db, adminCookie, { id: "req-1" }) as never
    )
    expect(res.status).toBe(201)
    const body = (await res.json()) as {
      ok: boolean
      key: string
      keyId: string
      userId: string
    }
    expect(body.ok).toBe(true)
    expect(body.key).toMatch(KEY_PATTERN)

    const keyRow = raw
      .prepare(
        "SELECT key_hash, user_id, request_id, created_by FROM access_keys WHERE id = ?"
      )
      .get(body.keyId) as {
      key_hash: string
      user_id: string
      request_id: string
      created_by: string
    }
    expect(keyRow.key_hash).toBe(await hashAccessKey(body.key))
    expect(keyRow.key_hash).not.toContain("TRK")
    expect(keyRow).toMatchObject({
      user_id: body.userId,
      request_id: "req-1",
      created_by: ADMIN_USER_ID,
    })

    const user = raw
      .prepare("SELECT name, email, role FROM users WHERE id = ?")
      .get(body.userId) as { name: string; email: string; role: string }
    expect(user).toEqual({ name: "Budi", email: "budi@example.com", role: "student" })

    const request = raw
      .prepare("SELECT status, reviewed_by, reviewed_at FROM access_requests WHERE id = 'req-1'")
      .get() as { status: string; reviewed_by: string; reviewed_at: string }
    expect(request.status).toBe("approved")
    expect(request.reviewed_by).toBe(ADMIN_USER_ID)
    expect(request.reviewed_at).toBeTruthy()
  })

  it("rejects requests that are already processed or already have an active key", async () => {
    const { db, raw, adminCookie } = await setup()
    await approveNew(db, adminCookie, raw, "req-1", "budi@example.com")

    const again = await approveRequest(
      ctx(db, adminCookie, { id: "req-1" }) as never
    )
    expect(again.status).toBe(409)

    seedRequest(raw, { id: "req-2", email: "budi@example.com" })
    const duplicate = await approveRequest(
      ctx(db, adminCookie, { id: "req-2" }) as never
    )
    expect(duplicate.status).toBe(409)
    expect(((await duplicate.json()) as { error: string }).error).toContain(
      "kunci aktif"
    )

    const missing = await approveRequest(
      ctx(db, adminCookie, { id: "tidak-ada" }) as never
    )
    expect(missing.status).toBe(404)
  })

  it("rejects a pending request", async () => {
    const { db, raw, adminCookie } = await setup()
    seedRequest(raw)
    const res = await rejectRequest(
      ctx(db, adminCookie, { id: "req-1" }) as never
    )
    expect(res.status).toBe(200)
    const row = raw
      .prepare("SELECT status, reviewed_by FROM access_requests WHERE id = 'req-1'")
      .get() as { status: string; reviewed_by: string }
    expect(row).toEqual({ status: "rejected", reviewed_by: ADMIN_USER_ID })

    const again = await rejectRequest(
      ctx(db, adminCookie, { id: "req-1" }) as never
    )
    expect(again.status).toBe(409)
    const missing = await rejectRequest(
      ctx(db, adminCookie, { id: "tidak-ada" }) as never
    )
    expect(missing.status).toBe(404)
  })
})

describe("admin keys API", () => {
  it("lists keys without exposing hashes or plaintext", async () => {
    const { db, raw, adminCookie } = await setup()
    const issued = await approveNew(db, adminCookie, raw)
    const res = await listKeys(ctx(db, adminCookie, { method: "GET" }) as never)
    expect(res.status).toBe(200)
    const text = await res.text()
    expect(text).not.toContain("key_hash")
    expect(text).not.toContain("device_hash")
    expect(text).not.toContain(issued.key)
    const body = JSON.parse(text) as {
      keys: Array<{ email: string; bound: boolean; name: string }>
    }
    expect(body.keys).toHaveLength(11)
    const issuedKey = body.keys.find((key) => key.email === "budi@example.com")
    expect(issuedKey).toMatchObject({
      email: "budi@example.com",
      name: "Budi",
      bound: false,
    })
    expect(
      body.keys.filter((key) => key.email.endsWith("@trekin.internal"))
    ).toHaveLength(10)
  })

  it("resets the bound device, revokes sessions, and lets the key bind to a new device", async () => {
    const { db, raw, adminCookie } = await setup()
    const issued = await approveNew(db, adminCookie, raw)

    const first = await verifyKey({
      request: new Request("https://example.com/api/access/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "CF-Connecting-IP": "1.2.3.4",
        },
        body: JSON.stringify({ key: issued.key }),
      }),
      env: { DB: db, SESSION_SECRET: SECRET },
    })
    expect(first.status).toBe(200)

    const keyIdRow = raw
      .prepare("SELECT id FROM access_keys WHERE user_id = ?")
      .get(issued.userId) as { id: string }
    expect(
      (
        raw
          .prepare("SELECT COUNT(*) AS total FROM sessions WHERE user_id = ?")
          .get(issued.userId) as { total: number }
      ).total
    ).toBe(1)

    const reset = await resetDevice(
      ctx(db, adminCookie, { id: keyIdRow.id }) as never
    )
    expect(reset.status).toBe(200)
    const afterReset = raw
      .prepare("SELECT device_hash, bound_at FROM access_keys WHERE id = ?")
      .get(keyIdRow.id) as { device_hash: string | null; bound_at: string | null }
    expect(afterReset).toEqual({ device_hash: null, bound_at: null })
    expect(
      (
        raw
          .prepare("SELECT COUNT(*) AS total FROM sessions WHERE user_id = ?")
          .get(issued.userId) as { total: number }
      ).total
    ).toBe(0)

    const newDeviceId = "perangkat-baru-1234567890"
    const rebound = await verifyKey({
      request: new Request("https://example.com/api/access/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "CF-Connecting-IP": "1.2.3.5",
          Cookie: `${DEVICE_COOKIE_NAME}=${newDeviceId}`,
        },
        body: JSON.stringify({ key: issued.key }),
      }),
      env: { DB: db, SESSION_SECRET: SECRET },
    })
    expect(rebound.status).toBe(200)
    const reboundRow = raw
      .prepare("SELECT device_hash FROM access_keys WHERE id = ?")
      .get(keyIdRow.id) as { device_hash: string }
    expect(reboundRow.device_hash).not.toBeNull()

    const missing = await resetDevice(
      ctx(db, adminCookie, { id: "tidak-ada" }) as never
    )
    expect(missing.status).toBe(404)
  })

  it("revokes a key, deletes its sessions, and allows reissuing a new key", async () => {
    const { db, raw, adminCookie } = await setup()
    const issued = await approveNew(db, adminCookie, raw)
    const oldKeyId = raw
      .prepare("SELECT id FROM access_keys WHERE user_id = ?")
      .get(issued.userId) as { id: string }
    const userSession = await createSession(db, SECRET, issued.userId)

    const blockedReissue = await reissueKey(
      ctx(db, adminCookie, { id: oldKeyId.id }) as never
    )
    expect(blockedReissue.status).toBe(409)

    const revoke = await revokeKey(
      ctx(db, adminCookie, { id: oldKeyId.id }) as never
    )
    expect(revoke.status).toBe(200)
    const revokedRow = raw
      .prepare("SELECT revoked_at FROM access_keys WHERE id = ?")
      .get(oldKeyId.id) as { revoked_at: string | null }
    expect(revokedRow.revoked_at).toBeTruthy()
    const sessionTokenHash = await hashSessionToken(SECRET, userSession.token)
    expect(
      (
        raw
          .prepare("SELECT COUNT(*) AS total FROM sessions WHERE token = ?")
          .get(sessionTokenHash) as { total: number }
      ).total
    ).toBe(0)

    const resetRevoked = await resetDevice(
      ctx(db, adminCookie, { id: oldKeyId.id }) as never
    )
    expect(resetRevoked.status).toBe(409)

    const reissue = await reissueKey(
      ctx(db, adminCookie, { id: oldKeyId.id }) as never
    )
    expect(reissue.status).toBe(201)
    const reissued = (await reissue.json()) as { key: string; keyId: string }
    expect(reissued.key).toMatch(KEY_PATTERN)
    expect(reissued.key).not.toBe(issued.key)

    const active = raw
      .prepare(
        "SELECT COUNT(*) AS total FROM access_keys WHERE user_id = ? AND revoked_at IS NULL"
      )
      .get(issued.userId) as { total: number }
    expect(active.total).toBe(1)

    const secondRevoke = await revokeKey(
      ctx(db, adminCookie, { id: oldKeyId.id }) as never
    )
    expect(secondRevoke.status).toBe(200)

    const missing = await reissueKey(
      ctx(db, adminCookie, { id: "tidak-ada" }) as never
    )
    expect(missing.status).toBe(404)
    const revokeMissing = await revokeKey(
      ctx(db, adminCookie, { id: "tidak-ada" }) as never
    )
    expect(revokeMissing.status).toBe(404)
  })
})
