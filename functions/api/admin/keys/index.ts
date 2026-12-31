import { jsonResponse, requireAdmin } from "../../../lib/admin"
import type {
  AccessEnv,
  D1Database,
} from "../../../../src/core/network/access-server"

type KeyRow = {
  id: string
  user_id: string
  request_id: string | null
  device_hash: string | null
  bound_at: string | null
  last_used_at: string | null
  revoked_at: string | null
  expires_at: string | null
  created_at: string
  name: string
  email: string
}

type PagesContext = {
  request: Request
  env: AccessEnv & { DB?: D1Database }
}

export const onRequestGet = async (
  context: PagesContext
): Promise<Response> => {
  const auth = await requireAdmin(context)
  if (auth instanceof Response) return auth

  const { results } = await auth.db
    .prepare(
      `SELECT k.id, k.user_id, k.request_id, k.device_hash, k.bound_at,
              k.last_used_at, k.revoked_at, k.expires_at, k.created_at,
              u.name, u.email
       FROM access_keys k JOIN users u ON u.id = k.user_id
       ORDER BY k.created_at DESC`
    )
    .all<KeyRow>()

  const keys = results.map((row) => ({
    id: row.id,
    userId: row.user_id,
    requestId: row.request_id,
    name: row.name,
    email: row.email,
    bound: row.device_hash !== null,
    boundAt: row.bound_at,
    lastUsedAt: row.last_used_at,
    revokedAt: row.revoked_at,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  }))
  return jsonResponse({ keys })
}
