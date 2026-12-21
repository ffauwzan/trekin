import {
  buildSessionCookie,
  createSessionToken,
  isValidAccessKey,
  type AccessEnv,
} from "../../../src/lib/access-server"

type PagesContext = {
  request: Request
  env: AccessEnv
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
  const { ACCESS_KEY, SESSION_SECRET } = context.env
  if (!ACCESS_KEY || !SESSION_SECRET) {
    return json({ error: "Akses belum dikonfigurasi." }, 500)
  }

  let body: unknown
  try {
    body = await context.request.json()
  } catch {
    return json({ error: "Permintaan tidak valid." }, 400)
  }

  const key = (body as { key?: unknown } | null)?.key
  if (!isValidAccessKey(key, ACCESS_KEY)) {
    return json({ error: "Kunci tidak valid." }, 401)
  }

  const token = await createSessionToken(SESSION_SECRET)
  const isHttps = new URL(context.request.url).protocol === "https:"
  return json(
    { ok: true },
    200,
    { "Set-Cookie": buildSessionCookie(token, isHttps) }
  )
}
