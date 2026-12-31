import { jsonResponse, requireAdmin } from "../../../../lib/admin"
import {
  destroyUserSessions,
  type AccessEnv,
  type D1Database,
} from "../../../../../src/core/network/access-server"

type KeyRow = {
  id: string
  user_id: string
  revoked_at: string | null
}

type PagesContext = {
  request: Request
  env: AccessEnv & { DB?: D1Database }
  params: { id: string }
}

export const onRequestPost = async (
  context: PagesContext
): Promise<Response> => {
  const auth = await requireAdmin(context)
  if (auth instanceof Response) return auth
  const { db } = auth

  const key = await db
    .prepare("SELECT id, user_id, revoked_at FROM access_keys WHERE id = ?")
    .bind(context.params.id)
    .first<KeyRow>()
  if (!key) return jsonResponse({ error: "Kunci tidak ditemukan." }, 404)
  if (key.revoked_at) {
    return jsonResponse({ error: "Kunci sudah dicabut." }, 409)
  }

  await db
    .prepare(
      "UPDATE access_keys SET device_hash = NULL, bound_at = NULL WHERE id = ?"
    )
    .bind(key.id)
    .run()
  await destroyUserSessions(db, key.user_id)
  return jsonResponse({ ok: true })
}
