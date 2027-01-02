import {
  ActiveKeyExistsError,
  issueAccessKeyForUser,
  jsonResponse,
  requireAdmin,
} from "../../../../lib/admin"
import { validateParamId } from "../../../../lib/validation"
import type {
  AccessEnv,
  D1Database,
} from "../../../../../src/core/network/access-server"

type RequestRow = {
  id: string
  name: string
  email: string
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
  const idValidation = validateParamId(requestId, "ID permintaan")
  if (!idValidation.ok) return jsonResponse({ error: idValidation.error }, 400)
  const accessRequest = await db
    .prepare(
      "SELECT id, name, email, status FROM access_requests WHERE id = ?"
    )
    .bind(requestId)
    .first<RequestRow>()
  if (!accessRequest) {
    return jsonResponse({ error: "Permintaan tidak ditemukan." }, 404)
  }
  if (accessRequest.status !== "pending") {
    return jsonResponse({ error: "Permintaan ini sudah diproses." }, 409)
  }

  const email = accessRequest.email.trim().toLowerCase()
  const existingUser = await db
    .prepare("SELECT id FROM users WHERE lower(email) = ? LIMIT 1")
    .bind(email)
    .first<{ id: string }>()

  let userId = existingUser?.id
  if (!userId) {
    userId = crypto.randomUUID().replace(/-/g, "")
    await db
      .prepare(
        "INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, 'student')"
      )
      .bind(userId, accessRequest.name, email)
      .run()
  }

  let issued: { id: string; key: string }
  try {
    issued = await issueAccessKeyForUser(db, {
      userId,
      requestId,
      createdBy: session.userId,
    })
  } catch (error) {
    if (error instanceof ActiveKeyExistsError) {
      return jsonResponse(
        {
          error:
            "Pengguna ini sudah punya kunci aktif. Cabut dulu kunci lamanya.",
        },
        409
      )
    }
    throw error
  }

  await db
    .prepare(
      `UPDATE access_requests
       SET status = 'approved', reviewed_by = ?, reviewed_at = datetime('now')
       WHERE id = ?`
    )
    .bind(session.userId, requestId)
    .run()

  return jsonResponse(
    { ok: true, key: issued.key, keyId: issued.id, userId },
    201
  )
}
