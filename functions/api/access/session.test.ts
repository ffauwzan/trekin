// @vitest-environment node
import { describe, expect, it } from "vitest"
import { onRequestGet } from "./session"
import {
  ACCESS_COOKIE_NAME,
  createSession,
  ensureInternalUser,
} from "../../../src/core/network/access-server"
import { createTestDb } from "../../test-utils/db"

const SECRET = "test-session-secret"

describe("session endpoint", () => {
  it("returns authenticated false without cookie or with invalid cookie", async () => {
    const { db } = createTestDb()
    const env = { SESSION_SECRET: SECRET, DB: db }
    const noCookie = await onRequestGet({
      request: new Request("https://x/api/access/session"),
      env,
    })
    expect(await noCookie.json()).toEqual({ authenticated: false })

    const invalid = await onRequestGet({
      request: new Request("https://x/api/access/session", {
        headers: { Cookie: `${ACCESS_COOKIE_NAME}=bad` },
      }),
      env,
    })
    expect(await invalid.json()).toEqual({ authenticated: false })
  })

  it("returns the role and user for a valid session", async () => {
    const { db } = createTestDb()
    await ensureInternalUser(db, {
      id: "user-1",
      name: "Budi",
      email: "budi@example.com",
      role: "student",
    })
    const { token } = await createSession(db, SECRET, "user-1")
    const res = await onRequestGet({
      request: new Request("https://x/api/access/session", {
        headers: { Cookie: `${ACCESS_COOKIE_NAME}=${token}` },
      }),
      env: { SESSION_SECRET: SECRET, DB: db },
    })
    expect(await res.json()).toEqual({
      authenticated: true,
      role: "student",
      user: { name: "Budi", email: "budi@example.com" },
    })
  })

  it("returns false when the environment is not configured", async () => {
    const res = await onRequestGet({
      request: new Request("https://x/api/access/session"),
      env: {},
    })
    expect(await res.json()).toEqual({ authenticated: false })
  })
})
