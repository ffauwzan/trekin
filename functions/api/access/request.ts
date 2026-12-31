import {
  generateOpaqueToken,
  type AccessEnv,
  type D1Database,
} from "../../../src/core/network/access-server"
import {
  checkAccessRequestRateLimit,
  getClientIp,
  recordAccessRequest,
} from "../../lib/rate-limit"

type PagesContext = {
  request: Request
  env: AccessEnv & { DB?: D1Database }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function json(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...headers,
    },
  })
}

function rateLimited(limit: {
  reason: "locked" | "unavailable"
  retryAfterSeconds: number
}): Response {
  const status = limit.reason === "unavailable" ? 503 : 429
  const message =
    limit.reason === "unavailable"
      ? "Layanan akses sedang tidak tersedia. Coba lagi."
      : "Terlalu banyak pengajuan. Coba lagi nanti."
  return json({ error: message }, status, {
    "Retry-After": String(limit.retryAfterSeconds),
  })
}

export const onRequestPost = async (
  context: PagesContext
): Promise<Response> => {
  const { DB } = context.env
  const ip = getClientIp(context.request)
  const limit = await checkAccessRequestRateLimit(DB, ip)
  if (!limit.allowed) return rateLimited(limit)
  if (!DB) {
    return json(
      { error: "Layanan akses sedang tidak tersedia. Coba lagi." },
      503
    )
  }

  let body: unknown
  try {
    body = await context.request.json()
  } catch {
    return json({ error: "Permintaan tidak valid." }, 400)
  }

  const payload = (body ?? {}) as {
    name?: unknown
    email?: unknown
    school?: unknown
  }
  const name = typeof payload.name === "string" ? payload.name.trim() : ""
  const email =
    typeof payload.email === "string" ? payload.email.trim().toLowerCase() : ""
  const school =
    typeof payload.school === "string" ? payload.school.trim() : ""

  if (name.length < 2 || name.length > 120) {
    return json({ error: "Nama wajib diisi (2–120 karakter)." }, 400)
  }
  if (email.length > 200 || !EMAIL_PATTERN.test(email)) {
    return json({ error: "Email tidak valid." }, 400)
  }
  if (school.length > 160) {
    return json({ error: "Nama sekolah maksimal 160 karakter." }, 400)
  }

  try {
    const approved = await DB.prepare(
      `SELECT r.id FROM access_requests r
       WHERE lower(r.email) = ? AND r.status = 'approved' LIMIT 1`
    )
      .bind(email)
      .first<{ id: string }>()
    if (approved) {
      return json(
        {
          error:
            "Email ini sudah terdaftar. Silakan masuk dengan kunci dari admin.",
        },
        409
      )
    }

    const pending = await DB.prepare(
      `SELECT id FROM access_requests
       WHERE lower(email) = ? AND status = 'pending' LIMIT 1`
    )
      .bind(email)
      .first<{ id: string }>()
    if (pending) {
      await recordAccessRequest(DB, ip)
      return json({ ok: true, id: pending.id, existing: true }, 200)
    }

    const id = generateOpaqueToken(16)
    await DB.prepare(
      "INSERT INTO access_requests (id, name, email, school) VALUES (?, ?, ?, ?)"
    )
      .bind(id, name, email, school || null)
      .run()
    await recordAccessRequest(DB, ip)
    return json({ ok: true, id }, 201)
  } catch {
    return json(
      { error: "Layanan akses sedang tidak tersedia. Coba lagi." },
      503
    )
  }
}
