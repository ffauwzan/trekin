// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest"
import { onRequestGet, onRequestPost, type ScanEnv } from "./scan"
import {
  ACCESS_COOKIE_NAME,
  createSession,
  ensureInternalUser,
} from "../../../src/core/network/access-server"
import { createTestDb } from "../../test-utils/db"

const SECRET = "test-session-secret"
const API_KEY = "test-gemini-key"
const SAMPLE_IMAGE = {
  mimeType: "image/jpeg",
  dataBase64: "data:image/jpeg;base64,aGVsbG8=",
}

function makeGeminiResponse(payload: unknown, status = 200): Response {
  return new Response(
    JSON.stringify({
      candidates: [
        {
          content: {
            parts: [{ text: JSON.stringify(payload) }],
          },
        },
      ],
    }),
    { status, headers: { "Content-Type": "application/json" } }
  )
}

function makeGeminiErrorResponse(
  statusCode: number,
  status: string,
  message: string
): Response {
  return new Response(
    JSON.stringify({ error: { code: statusCode, status, message } }),
    { status: statusCode, headers: { "Content-Type": "application/json" } }
  )
}

async function createAuthedEnv(userId = "user-scan-1") {
  const { db } = createTestDb()
  await ensureInternalUser(db, {
    id: userId,
    name: "Siti",
    email: `${userId}@example.com`,
    role: "student",
  })
  const { token } = await createSession(db, SECRET, userId)
  const env: ScanEnv = {
    SESSION_SECRET: SECRET,
    GEMINI_API_KEY: API_KEY,
    DB: db,
  }
  return { db, token, env }
}

function postScanRequest(body: unknown, token?: string): Request {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }
  if (token) headers.Cookie = `${ACCESS_COOKIE_NAME}=${token}`
  return new Request("https://x/api/tryout/scan", {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  })
}

function getScanRequest(token?: string): Request {
  const headers: Record<string, string> = {}
  if (token) headers.Cookie = `${ACCESS_COOKIE_NAME}=${token}`
  return new Request("https://x/api/tryout/scan", {
    method: "GET",
    headers,
  })
}

describe("tryout scan endpoint", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("menolak GET dan POST tanpa sesi valid dengan 401", async () => {
    const { env } = await createAuthedEnv()
    const getRes = await onRequestGet({ request: getScanRequest(), env })
    expect(getRes.status).toBe(401)

    const postRes = await onRequestPost({
      request: postScanRequest({ images: [SAMPLE_IMAGE] }),
      env,
    })
    expect(postRes.status).toBe(401)
  })

  it("memvalidasi payload gambar dan menolak input tidak valid dengan 400", async () => {
    const { token, env } = await createAuthedEnv()

    const badJson = await onRequestPost({
      request: postScanRequest("{not-json", token),
      env,
    })
    expect(badJson.status).toBe(400)

    const emptyImages = await onRequestPost({
      request: postScanRequest({ images: [] }, token),
      env,
    })
    expect(emptyImages.status).toBe(400)

    const tooManyImages = await onRequestPost({
      request: postScanRequest(
        { images: [SAMPLE_IMAGE, SAMPLE_IMAGE, SAMPLE_IMAGE] },
        token
      ),
      env,
    })
    expect(tooManyImages.status).toBe(400)

    const unsupportedMime = await onRequestPost({
      request: postScanRequest(
        { images: [{ mimeType: "image/gif", dataBase64: "abc" }] },
        token
      ),
      env,
    })
    expect(unsupportedMime.status).toBe(400)

    const emptyData = await onRequestPost({
      request: postScanRequest(
        { images: [{ mimeType: "image/png", dataBase64: "   " }] },
        token
      ),
      env,
    })
    expect(emptyData.status).toBe(400)
  })

  it("menormalisasi alias LBI menjadi LIP serta memvalidasi skor dan 7 subtes", async () => {
    const { token, env } = await createAuthedEnv()
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      makeGeminiResponse({
        isTryoutResult: true,
        platform: "  Pahamify  ",
        label: "TO 12 - Evaluasi UTBK 2027 Sangat Panjang Sekali",
        date: "2026-12-20",
        overallScore: "642,5",
        subtests: [
          { code: "PU", score: 650, confidence: "high" },
          { code: "LBI", score: 640.5, confidence: "high" },
          { code: "LING", score: 1200, confidence: "high" }, // di luar rentang -> null
          { code: "PM", score: 627.5, confidence: "medium" },
        ],
      })
    )

    const res = await onRequestPost({
      request: postScanRequest({ images: [SAMPLE_IMAGE] }, token),
      env,
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      data: {
        isTryoutResult: boolean
        platform: string | null
        label: string | null
        date: string | null
        overallScore: number | null
        subtests: Array<{ code: string; score: number | null; confidence: string }>
      }
      remainingToday: number
    }

    expect(body.remainingToday).toBe(2)
    expect(body.data.platform).toBe("Pahamify")
    expect(body.data.label).toHaveLength(40)
    expect(body.data.date).toBe("2026-12-20")
    expect(body.data.overallScore).toBe(642.5)
    expect(body.data.subtests).toHaveLength(7)

    const lip = body.data.subtests.find((s) => s.code === "LIP")
    expect(lip).toEqual({ code: "LIP", score: 640.5, confidence: "high" })

    const lbe = body.data.subtests.find((s) => s.code === "LBE")
    expect(lbe).toEqual({ code: "LBE", score: null, confidence: "low" })

    const ppu = body.data.subtests.find((s) => s.code === "PPU")
    expect(ppu).toEqual({ code: "PPU", score: null, confidence: "low" })

    // Pastikan prefix data URL sudah dilepas sebelum dikirim ke Gemini.
    const sentBody = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body)) as {
      contents: Array<{
        parts: Array<{ inline_data?: { mime_type: string; data: string } }>
      }>
    }
    expect(sentBody.contents[0]?.parts[0]?.inline_data).toEqual({
      mime_type: "image/jpeg",
      data: "aGVsbG8=",
    })
  })

  it("menjelaskan API key Gemini tidak valid tanpa mengungkap key", async () => {
    const { token, env } = await createAuthedEnv()
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      makeGeminiErrorResponse(
        400,
        "INVALID_ARGUMENT",
        "API_KEY_INVALID: test-gemini-key"
      )
    )

    const res = await onRequestPost({
      request: postScanRequest({ images: [SAMPLE_IMAGE] }, token),
      env,
    })
    expect(res.status).toBe(502)
    const body = await res.json()
    expect(body).toMatchObject({
      error: expect.stringContaining("API key Gemini tidak valid"),
    })
    expect(JSON.stringify(body)).not.toContain(API_KEY)
  })

  it("menjelaskan jika model Gemini tidak tersedia", async () => {
    const { token, env } = await createAuthedEnv()
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      makeGeminiErrorResponse(404, "NOT_FOUND", "Model not found")
    )

    const res = await onRequestPost({
      request: postScanRequest({ images: [SAMPLE_IMAGE] }, token),
      env,
    })
    expect(res.status).toBe(502)
    expect(await res.json()).toMatchObject({
      error: expect.stringContaining("Model Gemini tidak tersedia"),
    })
  })

  it("retry sekali ketika Gemini mengembalikan error server 5xx", async () => {
    const { token, env } = await createAuthedEnv()
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        makeGeminiErrorResponse(503, "UNAVAILABLE", "Server unavailable")
      )
      .mockResolvedValueOnce(
        makeGeminiResponse({
          isTryoutResult: true,
          platform: "Pahamify",
          label: "TO 1",
          date: "2027-01-02",
          overallScore: 600,
          subtests: [],
        })
      )

    const res = await onRequestPost({
      request: postScanRequest({ images: [SAMPLE_IMAGE] }, token),
      env,
    })
    expect(res.status).toBe(200)
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })

  it("membatasi maksimal 3 scan per hari per userId dan mengembalikan 429 pada scan ke-4", async () => {
    const { db, token, env } = await createAuthedEnv("user-quota-1")
    await ensureInternalUser(db, {
      id: "user-quota-2",
      name: "Budi",
      email: "user-quota-2@example.com",
      role: "student",
    })
    const { token: otherToken } = await createSession(db, SECRET, "user-quota-2")

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(() =>
      Promise.resolve(
        makeGeminiResponse({
          isTryoutResult: true,
          platform: "Ruangguru",
          label: "TO 1",
          date: "2026-12-30",
          overallScore: 600,
          subtests: [],
        })
      )
    )

    for (const expectedRemaining of [2, 1, 0]) {
      const res = await onRequestPost({
        request: postScanRequest({ images: [SAMPLE_IMAGE] }, token),
        env,
      })
      expect(res.status).toBe(200)
      const json = (await res.json()) as { remainingToday: number }
      expect(json.remainingToday).toBe(expectedRemaining)
    }

    // Scan ke-4 ditolak 429 tanpa memanggil Gemini.
    const blocked = await onRequestPost({
      request: postScanRequest({ images: [SAMPLE_IMAGE] }, token),
      env,
    })
    expect(blocked.status).toBe(429)
    expect(await blocked.json()).toMatchObject({ remainingToday: 0 })
    expect(fetchSpy).toHaveBeenCalledTimes(3)

    // GET melaporkan kuota habis untuk user-quota-1, namun user lain masih penuh.
    const quotaSelf = await onRequestGet({ request: getScanRequest(token), env })
    expect(await quotaSelf.json()).toMatchObject({
      limit: 3,
      usedToday: 3,
      remainingToday: 0,
    })

    const quotaOther = await onRequestGet({
      request: getScanRequest(otherToken),
      env,
    })
    expect(await quotaOther.json()).toMatchObject({
      limit: 3,
      usedToday: 0,
      remainingToday: 3,
    })
  })
})
