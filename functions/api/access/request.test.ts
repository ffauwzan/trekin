// @vitest-environment node
import { describe, expect, it } from "vitest"
import { onRequestPost } from "./request"
import {
  recordAccessRequest,
} from "../../lib/rate-limit"
import { createTestDb } from "../../test-utils/db"

function ctx(
  body: unknown,
  options: { db?: unknown; ip?: string } = {}
) {
  return {
    request: new Request("https://example.com/api/access/request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CF-Connecting-IP": options.ip ?? "1.2.3.4",
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
    env: { DB: options.db as never },
  }
}

describe("access request endpoint", () => {
  it("stores a valid request", async () => {
    const { db, raw } = createTestDb()
    const res = await onRequestPost(
      ctx({ name: " Budi Santoso ", email: "Budi@Example.com", school: "SMA 1" }, { db })
    )
    expect(res.status).toBe(201)
    const body = (await res.json()) as { ok: boolean; id: string }
    expect(body.ok).toBe(true)
    const row = raw
      .prepare("SELECT name, email, school, status FROM access_requests WHERE id = ?")
      .get(body.id) as {
      name: string
      email: string
      school: string | null
      status: string
    }
    expect(row).toMatchObject({
      name: "Budi Santoso",
      email: "budi@example.com",
      school: "SMA 1",
      status: "pending",
    })
  })

  it("returns the existing pending request for a duplicate email", async () => {
    const { db, raw } = createTestDb()
    const first = await onRequestPost(
      ctx({ name: "Budi", email: "budi@example.com" }, { db })
    )
    expect(first.status).toBe(201)
    const firstBody = (await first.json()) as { id: string }

    const second = await onRequestPost(
      ctx({ name: "Budi Lain", email: "BUDI@example.com" }, { db })
    )
    expect(second.status).toBe(200)
    expect(await second.json()).toEqual({
      ok: true,
      id: firstBody.id,
      existing: true,
    })
    const count = raw
      .prepare("SELECT COUNT(*) AS total FROM access_requests")
      .get() as { total: number }
    expect(count.total).toBe(1)
  })

  it("rejects an email that is already approved", async () => {
    const { db, raw } = createTestDb()
    raw
      .prepare(
        "INSERT INTO access_requests (id, name, email, status) VALUES (?, ?, ?, 'approved')"
      )
      .run("req-1", "Budi", "budi@example.com")
    const res = await onRequestPost(
      ctx({ name: "Budi", email: "budi@example.com" }, { db })
    )
    expect(res.status).toBe(409)
    expect(((await res.json()) as { error: string }).error).toContain("sudah terdaftar")
  })

  it("validates name, email, and school", async () => {
    const { db, raw } = createTestDb()
    expect(
      (await onRequestPost(ctx({ name: "B", email: "budi@example.com" }, { db }))).status
    ).toBe(400)
    expect(
      (await onRequestPost(ctx({ name: "Budi", email: "bukan-email" }, { db }))).status
    ).toBe(400)
    expect(
      (
        await onRequestPost(
          ctx({ name: "Budi", email: "budi@example.com", school: "x".repeat(161) }, { db })
        )
      ).status
    ).toBe(400)
    expect(
      (await onRequestPost(ctx("{", { db }))).status
    ).toBe(400)
    const count = raw.prepare("SELECT COUNT(*) AS total FROM access_requests").get() as {
      total: number
    }
    expect(count.total).toBe(0)
  })

  it("throttles repeated submissions and fails closed without a DB", async () => {
    const { db } = createTestDb()
    const now = Date.now()
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await recordAccessRequest(db, "1.2.3.4", now)
    }
    const limited = await onRequestPost(
      ctx({ name: "Budi", email: "budi@example.com" }, { db })
    )
    expect(limited.status).toBe(429)
    expect(limited.headers.get("Retry-After")).toBeTruthy()

    const unavailable = await onRequestPost(
      ctx({ name: "Budi", email: "budi@example.com" }, { db: undefined })
    )
    expect(unavailable.status).toBe(503)
  })
})
