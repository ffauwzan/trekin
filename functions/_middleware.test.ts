// @vitest-environment node
import { describe, expect, it, vi } from "vitest"
import { onRequest } from "./_middleware"
import { ACCESS_COOKIE_NAME, createSessionToken } from "../src/lib/access-server"

const SECRET = "test-session-secret"

function makeContext(url: string, opts: { cookie?: string; method?: string; secret?: string } = {}) {
  const headers = new Headers()
  if (opts.cookie) headers.set("Cookie", opts.cookie)
  const request = new Request(url, { method: opts.method ?? "GET", headers })
  const next = vi.fn(async () => new Response("ok", { status: 200 }))
  return { request, env: { SESSION_SECRET: opts.secret ?? SECRET }, next }
}

describe("functions/_middleware access gate", () => {
  it("allows public routes without cookie", async () => {
    const ctx = makeContext("https://example.com/masuk")
    const res = await onRequest(ctx)
    expect(res.status).toBe(200)
    expect(ctx.next).toHaveBeenCalledOnce()
  })

  it("redirects unauthenticated GET on protected route to /masuk with safe next", async () => {
    const ctx = makeContext("https://example.com/overview/materi?x=1")
    const res = await onRequest(ctx)
    expect(res.status).toBe(302)
    expect(res.headers.get("Location")).toBe(
      "https://example.com/masuk?next=%2Foverview%2Fmateri%3Fx%3D1"
    )
    expect(ctx.next).not.toHaveBeenCalled()
  })

  it("returns 401 JSON for unauthenticated non-GET on protected route", async () => {
    const ctx = makeContext("https://example.com/overview", { method: "POST" })
    const res = await onRequest(ctx)
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: "Akses diperlukan." })
  })

  it("rejects expired/invalid cookie", async () => {
    const ctx = makeContext("https://example.com/today", { cookie: `${ACCESS_COOKIE_NAME}=bad.token` })
    const res = await onRequest(ctx)
    expect(res.status).toBe(302)
  })

  it("allows valid cookie on protected route", async () => {
    const token = await createSessionToken(SECRET)
    const ctx = makeContext("https://example.com/admin/requests/1", {
      cookie: `${ACCESS_COOKIE_NAME}=${token}`,
    })
    const res = await onRequest(ctx)
    expect(res.status).toBe(200)
    expect(ctx.next).toHaveBeenCalledOnce()
  })
})
