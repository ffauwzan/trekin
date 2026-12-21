import {
  buildSessionCookie,
  createSessionToken,
  isValidAccessKey,
  type AccessEnv,
} from "../../../src/lib/access-server"
import {
  checkAccessKeyRateLimit,
  clearAccessKeyAttempts,
  getClientIp,
  recordFailedAccessKeyAttempt,
  type RateLimitDb,
} from "../../lib/rate-limit"

type PagesContext = {
  request: Request
  env: AccessEnv & { DB?: RateLimitDb }
}

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...headers,
    },
  })
}

export const onRequestPost = async (
  context: PagesContext
): Promise<Response> => {
  const { ACCESS_KEY, SESSION_SECRET, DB } = context.env
  if (!ACCESS_KEY || !SESSION_SECRET) {
    return json({ error: "Akses belum dikonfigurasi." }, 500)
  }

  const ip = getClientIp(context.request)
  const limit = await checkAccessKeyRateLimit(DB, ip)
  if (!limit.allowed) {
    const status = limit.reason === "unavailable" ? 503 : 429
    const message =
      limit.reason === "unavailable"
        ? "Layanan akses sedang tidak tersedia. Coba lagi."
        : "Terlalu banyak percobaan. Coba lagi nanti."
    return json({ error: message }, status, { "Retry-After": String(limit.retryAfterSeconds) })
  }

  let body: unknown
  try {
    body = await context.request.json()
  } catch {
    return json({ error: "Permintaan tidak valid." }, 400)
  }

  const key = (body as { key?: unknown } | null)?.key
  if (!isValidAccessKey(key, ACCESS_KEY)) {
    await recordFailedAccessKeyAttempt(DB, ip)
    return json({ error: "Kunci tidak valid." }, 401)
  }

  await clearAccessKeyAttempts(DB, ip)
  const token = await createSessionToken(SESSION_SECRET)
  const isHttps = new URL(context.request.url).protocol === "https:"
  return json(
    { ok: true },
    200,
    { "Set-Cookie": buildSessionCookie(token, isHttps) }
  )
}
