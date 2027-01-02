import {
  ADMIN_USER_ID,
  DEVICE_COOKIE_NAME,
  EMERGENCY_USER_ID,
  buildDeviceCookie,
  buildSessionCookie,
  createSession,
  ensureInternalUser,
  generateOpaqueToken,
  hashAccessKey,
  hashDeviceId,
  isValidAccessKey,
  isValidDeviceId,
  readCookie,
  type AccessEnv,
  type D1Database,
} from "../../../src/core/network/access-server"
import {
  checkAccessKeyRateLimit,
  clearAccessKeyAttempts,
  getClientIp,
  recordFailedAccessKeyAttempt,
  type RateLimitDb,
} from "../../lib/rate-limit"
import { parseJsonObject, validateAccessVerifyInput } from "../../lib/validation"

type PagesContext = {
  request: Request
  env: AccessEnv & { DB?: D1Database }
}

type AccessKeyRow = {
  id: string
  user_id: string
  device_hash: string | null
  revoked_at: string | null
  expires_at: string | null
}

function json(
  body: unknown,
  status = 200,
  options: { headers?: Record<string, string>; cookies?: string[] } = {}
): Response {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  })
  for (const [name, value] of Object.entries(options.headers ?? {})) {
    headers.set(name, value)
  }
  for (const cookie of options.cookies ?? []) {
    headers.append("Set-Cookie", cookie)
  }
  return new Response(JSON.stringify(body), { status, headers })
}

async function failKey(
  db: RateLimitDb | undefined,
  ip: string,
  message = "Kunci tidak valid."
): Promise<Response> {
  await recordFailedAccessKeyAttempt(db, ip)
  return json({ error: message }, 401)
}

export const onRequestPost = async (
  context: PagesContext
): Promise<Response> => {
  const { ACCESS_KEY, ADMIN_KEY, SESSION_SECRET, DB } = context.env
  if (!SESSION_SECRET) {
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
    return json({ error: message }, status, {
      headers: { "Retry-After": String(limit.retryAfterSeconds) },
    })
  }
  if (!DB) {
    return json(
      { error: "Layanan akses sedang tidak tersedia. Coba lagi." },
      503
    )
  }

  const parsed = await parseJsonObject(context.request)
  if (!parsed.ok) return json({ error: parsed.error }, 400)

  const verified = validateAccessVerifyInput(parsed.data)
  if (!verified.ok) return failKey(DB, ip)

  const key = verified.data.key

  const isHttps = new URL(context.request.url).protocol === "https:"
  const userAgent = context.request.headers.get("User-Agent")

  if (ADMIN_KEY && isValidAccessKey(key, ADMIN_KEY)) {
    await clearAccessKeyAttempts(DB, ip)
    await ensureInternalUser(DB, {
      id: ADMIN_USER_ID,
      name: "Admin Trekin",
      email: "admin@trekin.internal",
      role: "admin",
    })
    const session = await createSession(DB, SESSION_SECRET, ADMIN_USER_ID, {
      ip,
      userAgent,
    })
    return json(
      { ok: true, role: "admin" },
      200,
      { cookies: [buildSessionCookie(session.token, isHttps)] }
    )
  }

  if (ACCESS_KEY && isValidAccessKey(key, ACCESS_KEY)) {
    await clearAccessKeyAttempts(DB, ip)
    await ensureInternalUser(DB, {
      id: EMERGENCY_USER_ID,
      name: "Akses Darurat",
      email: "darurat@trekin.internal",
      role: "student",
    })
    const session = await createSession(DB, SESSION_SECRET, EMERGENCY_USER_ID, {
      ip,
      userAgent,
    })
    return json(
      { ok: true, role: "student" },
      200,
      { cookies: [buildSessionCookie(session.token, isHttps)] }
    )
  }

  const keyHash = await hashAccessKey(key)
  const row = await DB.prepare(
    `SELECT id, user_id, device_hash, revoked_at, expires_at
     FROM access_keys WHERE key_hash = ? LIMIT 1`
  )
    .bind(keyHash)
    .first<AccessKeyRow>()

  if (!row) return failKey(DB, ip)
  if (row.revoked_at) {
    return failKey(DB, ip, "Kunci sudah dicabut. Hubungi admin.")
  }
  if (row.expires_at) {
    const expiresAt = new Date(row.expires_at).getTime()
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      return failKey(DB, ip, "Kunci sudah kedaluwarsa. Hubungi admin.")
    }
  }

  const cookieHeader = context.request.headers.get("Cookie")
  const cookieDevice = readCookie(cookieHeader, DEVICE_COOKIE_NAME)
  const deviceId = isValidDeviceId(cookieDevice)
    ? cookieDevice
    : generateOpaqueToken(32)
  const deviceHash = await hashDeviceId(deviceId)

  if (row.device_hash && row.device_hash !== deviceHash) {
    return json(
      { error: "Kunci sudah terikat ke perangkat lain. Minta admin reset." },
      403
    )
  }

  const nowIso = new Date().toISOString()
  if (!row.device_hash) {
    await DB.prepare(
      `UPDATE access_keys
       SET device_hash = ?, bound_at = ?, last_used_at = ?
       WHERE id = ? AND device_hash IS NULL`
    )
      .bind(deviceHash, nowIso, nowIso, row.id)
      .run()
    const bound = await DB.prepare(
      "SELECT device_hash FROM access_keys WHERE id = ?"
    )
      .bind(row.id)
      .first<{ device_hash: string | null }>()
    if (bound?.device_hash !== deviceHash) {
      return json(
        { error: "Kunci sudah terikat ke perangkat lain. Minta admin reset." },
        403
      )
    }
  } else {
    await DB.prepare("UPDATE access_keys SET last_used_at = ? WHERE id = ?")
      .bind(nowIso, row.id)
      .run()
  }

  await clearAccessKeyAttempts(DB, ip)
  const session = await createSession(DB, SESSION_SECRET, row.user_id, {
    ip,
    userAgent,
  })
  return json(
    { ok: true, role: "student" },
    200,
    {
      cookies: [
        buildSessionCookie(session.token, isHttps),
        buildDeviceCookie(deviceId, isHttps),
      ],
    }
  )
}
