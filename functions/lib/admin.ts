import {
  generateAccessKey,
  getRequestSession,
  hashAccessKey,
  type AccessEnv,
  type AuthSession,
  type D1Database,
  type SessionRole,
} from "../../src/core/network/access-server"

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  })
}

export async function requireAdmin(context: {
  request: Request
  env: AccessEnv
}): Promise<{ session: AuthSession; db: D1Database } | Response> {
  const session = await getRequestSession(context.request, context.env)
  if (!session) return jsonResponse({ error: "Akses diperlukan." }, 401)
  if (session.role !== "admin") return jsonResponse({ error: "Khusus admin." }, 403)
  if (!context.env.DB) {
    return jsonResponse({ error: "Database belum dikonfigurasi." }, 500)
  }
  return { session, db: context.env.DB }
}

export class ActiveKeyExistsError extends Error {
  constructor() {
    super("Pengguna ini sudah punya kunci aktif.")
    this.name = "ActiveKeyExistsError"
  }
}

export async function issueAccessKeyForUser(
  db: D1Database,
  input: {
    userId: string
    requestId: string | null
    createdBy: string
    ptnCode?: string
    role?: SessionRole
  }
): Promise<{ id: string; key: string }> {
  const existing = await db
    .prepare(
      "SELECT id FROM access_keys WHERE user_id = ? AND revoked_at IS NULL LIMIT 1"
    )
    .bind(input.userId)
    .first<{ id: string }>()
  if (existing) throw new ActiveKeyExistsError()

  const key = generateAccessKey({
    ptnCode: input.ptnCode,
    role: input.role,
  })
  const keyHash = await hashAccessKey(key)
  const id = `key-${crypto.randomUUID().replace(/-/g, "")}`
  try {
    await db
      .prepare(
        `INSERT INTO access_keys
           (id, key_hash, user_id, request_id, created_by)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(id, keyHash, input.userId, input.requestId, input.createdBy)
      .run()
  } catch (error) {
    if (error instanceof Error && /unique/i.test(error.message)) {
      throw new ActiveKeyExistsError()
    }
    throw error
  }
  return { id, key }
}
