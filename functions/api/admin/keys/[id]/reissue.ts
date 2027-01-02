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

type KeyRow = {
  id: string
  user_id: string
  request_id: string | null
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
  const { db, session } = auth

  const keyId = context.params.id
  const idValidation = validateParamId(keyId, "ID kunci")
  if (!idValidation.ok) return jsonResponse({ error: idValidation.error }, 400)
  const key = await db
    .prepare(
      "SELECT id, user_id, request_id, revoked_at FROM access_keys WHERE id = ?"
    )
    .bind(keyId)
    .first<KeyRow>()
  if (!key) return jsonResponse({ error: "Kunci tidak ditemukan." }, 404)
  if (!key.revoked_at) {
    return jsonResponse(
      { error: "Cabut kunci lama dulu sebelum menerbitkan kunci baru." },
      409
    )
  }

  let issued: { id: string; key: string }
  try {
    issued = await issueAccessKeyForUser(db, {
      userId: key.user_id,
      requestId: key.request_id,
      createdBy: session.userId,
    })
  } catch (error) {
    if (error instanceof ActiveKeyExistsError) {
      return jsonResponse(
        {
          error:
            "Pengguna ini masih punya kunci aktif lain. Cabut dulu kunci itu.",
        },
        409
      )
    }
    throw error
  }

  return jsonResponse({ ok: true, key: issued.key, keyId: issued.id }, 201)
}
