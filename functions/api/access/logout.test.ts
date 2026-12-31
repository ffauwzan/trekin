// @vitest-environment node
import { describe, expect, it } from "vitest"
import { onRequestPost } from "./logout"
import {
  ACCESS_COOKIE_NAME,
  createSession,
  ensureInternalUser,
  getSessionByToken,
} from "../../../src/core/network/access-server"
import { createTestDb } from "../../test-utils/db"

const SECRET = "test-session-secret"

describe("logout endpoint", () => {
  it("deletes the session and clears the cookie", async () => {
    const { db } = createTestDb()
    await ensureInternalUser(db, {
      id: "user-1",
      name: "Budi",
      email: "budi@example.com",
      role: "student",
    })
    const { token } = await createSession(db, SECRET, "user-1")
    const res = await onRequestPost({
      request: new Request("https://example.com/api/access/logout", {
        method: "POST",
        headers: { Cookie: `${ACCESS_COOKIE_NAME}=${token}` },
      }),
      env: { DB: db, SESSION_SECRET: SECRET },
    })
    expect(res.status).toBe(200)
    expect(res.headers.get("Set-Cookie")).toContain("Max-Age=0")
    expect(await getSessionByToken(db, SECRET, token)).toBeNull()
  })

  it("is safe without a cookie or configuration", async () => {
    const res = await onRequestPost({
      request: new Request("https://example.com/api/access/logout", {
        method: "POST",
      }),
      env: {},
    })
    expect(res.status).toBe(200)
    expect(res.headers.get("Set-Cookie")).toContain("Max-Age=0")
  })
})
