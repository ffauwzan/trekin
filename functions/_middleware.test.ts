// @vitest-environment node
import { describe, expect, it, vi } from "vitest"
import { onRequest } from "./_middleware"
import {
  ACCESS_COOKIE_NAME,
  ADMIN_USER_ID,
  createSession,
  ensureInternalUser,
} from "../src/core/network/access-server"
import { createTestDb } from "./test-utils/db"
import type { D1Database } from "../src/core/network/access-server"

const SECRET = "test-session-secret"

function makeContext(
  url: string,
  options: {
    db?: D1Database
    cookie?: string
    method?: string
  } = {}
) {
  const headers = new Headers()
  if (options.cookie) headers.set("Cookie", options.cookie)
  const request = new Request(url, {
    method: options.method ?? "GET",
    headers,
  })
  const next = vi.fn(async () => new Response("ok", { status: 200 }))
  return {
    request,
    env: { SESSION_SECRET: SECRET, DB: options.db },
    next,
  }
}

async function sessionCookie(
  db: D1Database,
  user: { id: string; email: string; role: "student" | "admin" }
) {
  await ensureInternalUser(db, {
    id: user.id,
    name: user.id,
    email: user.email,
    role: user.role,
  })
  const { token } = await createSession(db, SECRET, user.id)
  return `${ACCESS_COOKIE_NAME}=${token}`
}

describe("functions/_middleware access gate", () => {
  it("allows public routes without cookie", async () => {
    const { db } = createTestDb()
    const ctx = makeContext("https://example.com/masuk", { db })
    const res = await onRequest(ctx)
    expect(res.status).toBe(200)
    expect(ctx.next).toHaveBeenCalledOnce()
  })

  it("redirects unauthenticated GET on protected route to /masuk with safe next", async () => {
    const { db } = createTestDb()
    const ctx = makeContext("https://example.com/overview/materi?x=1", { db })
    const res = await onRequest(ctx)
    expect(res.status).toBe(302)
    expect(res.headers.get("Location")).toBe(
      "https://example.com/masuk?next=%2Foverview%2Fmateri%3Fx%3D1"
    )
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff")
    expect(res.headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    )
    expect(ctx.next).not.toHaveBeenCalled()
  })

  it("returns 401 JSON for unauthenticated non-GET on protected route", async () => {
    const { db } = createTestDb()
    const ctx = makeContext("https://example.com/overview", {
      db,
      method: "POST",
    })
    const res = await onRequest(ctx)
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: "Akses diperlukan." })
  })

  it("rejects invalid or expired cookie", async () => {
    const { db } = createTestDb()
    const ctx = makeContext("https://example.com/overview", {
      db,
      cookie: `${ACCESS_COOKIE_NAME}=bad.token`,
    })
    const res = await onRequest(ctx)
    expect(res.status).toBe(302)
  })

  it("fails closed when the DB is unavailable", async () => {
    const ctx = makeContext("https://example.com/overview", {})
    const res = await onRequest(ctx)
    expect(res.status).toBe(302)
    expect(ctx.next).not.toHaveBeenCalled()
  })

  it("allows a student session on dashboard routes", async () => {
    const { db } = createTestDb()
    const cookie = await sessionCookie(db, {
      id: "student-1",
      email: "siswa@example.com",
      role: "student",
    })
    const ctx = makeContext("https://example.com/overview", { db, cookie })
    const res = await onRequest(ctx)
    expect(res.status).toBe(200)
    expect(ctx.next).toHaveBeenCalledOnce()
  })

  it("blocks a student session from the admin page", async () => {
    const { db } = createTestDb()
    const cookie = await sessionCookie(db, {
      id: "student-1",
      email: "siswa@example.com",
      role: "student",
    })
    const ctx = makeContext("https://example.com/admin", { db, cookie })
    const res = await onRequest(ctx)
    expect(res.status).toBe(403)
    expect(ctx.next).not.toHaveBeenCalled()
  })

  it("allows an admin session on the admin page", async () => {
    const { db } = createTestDb()
    const cookie = await sessionCookie(db, {
      id: ADMIN_USER_ID,
      email: "admin@trekin.internal",
      role: "admin",
    })
    const ctx = makeContext("https://example.com/admin", { db, cookie })
    const res = await onRequest(ctx)
    expect(res.status).toBe(200)
    expect(ctx.next).toHaveBeenCalledOnce()
  })
})
