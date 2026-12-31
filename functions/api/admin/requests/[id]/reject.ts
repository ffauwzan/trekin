import { jsonResponse, requireAdmin } from "../../../../lib/admin"
import type {
  AccessEnv,
  D1Database,
} from "../../../../../src/core/network/access-server"

type RequestRow = {
  id: string
  status: string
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
  const { db, session } = auth

  const requestId = context.params.id
  const accessRequest = await db
    .prepare("SELECT id, status FROM access_requests WHERE id = ?")
    .bind(requestId)
    .first<RequestRow>()
  if (!accessRequest) {
    return jsonResponse({ error: "Permintaan tidak ditemukan." }, 404)
  }
  if (accessRequest.status !== "pending") {
    return jsonResponse({ error: "Permintaan ini sudah diproses." }, 409)
  }

  await db
    .prepare(
      `UPDATE access_requests
       SET status = 'rejected', reviewed_by = ?, reviewed_at = datetime('now')
       WHERE id = ?`
    )
    .bind(session.userId, requestId)
    .run()
  return jsonResponse({ ok: true })
}
