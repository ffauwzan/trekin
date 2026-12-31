import {
  jsonResponse,
  requireAdmin,
} from "../../../lib/admin"
import type { AccessEnv, D1Database } from "../../../../src/core/network/access-server"

type RequestRow = {
  id: string
  name: string
  email: string
  school: string | null
  status: string
  admin_notes: string | null
  created_at: string
  reviewed_at: string | null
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
      `SELECT id, name, email, school, status, admin_notes, created_at, reviewed_at
       FROM access_requests
       ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC`
    )
    .all<RequestRow>()
  return jsonResponse({ requests: results })
}
