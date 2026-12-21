// @vitest-environment node
import { describe, expect, it, vi } from "vitest"
import { onRequestPost } from "./verify"
import { ACCESS_COOKIE_NAME } from "../../../src/lib/access-server"

const SECRET = "test-session-secret"
const ACCESS_KEY = "KunciUji123"

function makeDb(state: { lockedUntil?: number; failed?: number; window?: number } = {}) {
  const row = state.failed !== undefined || state.lockedUntil !== undefined
    ? { ip: "1.2.3.4", failed_count: state.failed ?? 0, window_started_at: state.window ?? Date.now(), locked_until: state.lockedUntil ?? 0 }
    : null
  const run = vi.fn(async () => ({}))
  return {
    run,
    db: {
      prepare: (_sql: string) => ({
        bind: (..._args: unknown[]) => ({
          first: async <T>() => row as T | null,
          run,
        }),
      }),
    },
  }
}

function ctx(body: unknown, opts: { key?: string; secret?: string; db?: unknown; ip?: string; https?: boolean } = {}) {
  return {
    request: new Request(`http${opts.https ? "s" : ""}://example.com/api/access/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": opts.ip ?? "1.2.3.4" },
      body: JSON.stringify(body),
    }),
    env: { ACCESS_KEY: opts.key ?? ACCESS_KEY, SESSION_SECRET: opts.secret ?? SECRET, DB: opts.db as never },
  }
}

describe("verify access key endpoint", () => {
  it("returns 500 when not configured", async () => {
    const res = await onRequestPost(ctx({ key: "x" }, { key: "", db: makeDb().db }))
    expect(res.status).toBe(500)
  })

  it("rejects bad json/body shape", async () => {
    const res = await onRequestPost({
      request: new Request("https://example.com/api/access/verify", { method: "POST", body: "{", headers: { "CF-Connecting-IP": "1.2.3.4" } }),
      env: { ACCESS_KEY, SESSION_SECRET: SECRET, DB: makeDb().db as never },
    })
    expect(res.status).toBe(400)
  })

  it("rejects wrong key with 401 and records attempt", async () => {
    const { db, run } = makeDb()
    const res = await onRequestPost(ctx({ key: "salah" }, { db }))
    expect(res.status).toBe(401)
    expect(run).toHaveBeenCalled()
  })

  it("rejects empty key", async () => {
    const { db } = makeDb()
    const res = await onRequestPost(ctx({ key: "   " }, { db }))
    expect(res.status).toBe(401)
  })

  it("rate limits repeated failures", async () => {
    const { db } = makeDb({ failed: 8, lockedUntil: Date.now() + 60_000, window: Date.now() })
    const res = await onRequestPost(ctx({ key: "salah" }, { db }))
    expect(res.status).toBe(429)
    expect(res.headers.get("Retry-After")).toBeTruthy()
  })

  it("fails closed when rate-limit DB is unavailable", async () => {
    const res = await onRequestPost(ctx({ key: "kunciuji123" }, { db: undefined }))
    expect(res.status).toBe(503)
  })

  it("sets secure HttpOnly cookie on valid key", async () => {
    const { db, run } = makeDb()
    const res = await onRequestPost(ctx({ key: "kunciuji123" }, { db, https: true }))
    expect(res.status).toBe(200)
    const cookie = res.headers.get("Set-Cookie") ?? ""
    expect(cookie).toContain(`${ACCESS_COOKIE_NAME}=`)
    expect(cookie).toContain("HttpOnly")
    expect(cookie).toContain("SameSite=Lax")
    expect(cookie).toContain("Secure")
    expect(run).toHaveBeenCalled() // clear attempts
  })
})
