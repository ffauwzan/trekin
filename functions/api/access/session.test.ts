// @vitest-environment node
import { describe, expect, it } from "vitest"
import { onRequestGet } from "./session"
import { ACCESS_COOKIE_NAME, createSessionToken } from "../../../src/lib/access-server"

const SECRET = "test-session-secret"

describe("session endpoint", () => {
  it("returns authenticated false without cookie", async () => {
    const res = await onRequestGet({ request: new Request("https://x/api/access/session"), env: { SESSION_SECRET: SECRET } })
    expect(await res.json()).toEqual({ authenticated: false })
  })

  it("returns authenticated false for invalid cookie", async () => {
    const res = await onRequestGet({
      request: new Request("https://x/api/access/session", { headers: { Cookie: `${ACCESS_COOKIE_NAME}=bad` } }),
      env: { SESSION_SECRET: SECRET },
    })
    expect(await res.json()).toEqual({ authenticated: false })
  })

  it("returns authenticated true for valid cookie", async () => {
    const token = await createSessionToken(SECRET)
    const res = await onRequestGet({
      request: new Request("https://x/api/access/session", { headers: { Cookie: `${ACCESS_COOKIE_NAME}=${token}` } }),
      env: { SESSION_SECRET: SECRET },
    })
    expect(await res.json()).toEqual({ authenticated: true })
  })
})
