import {
  ACCESS_COOKIE_NAME,
  clearSessionCookie,
  destroySessionByToken,
  readCookie,
  type AccessEnv,
} from "../../../src/core/network/access-server"

type PagesContext = {
  request: Request
  env: AccessEnv
}

export const onRequestPost = async (
  context: PagesContext
): Promise<Response> => {
  const token = readCookie(
    context.request.headers.get("Cookie"),
    ACCESS_COOKIE_NAME
  )
  await destroySessionByToken(
    context.env.DB,
    context.env.SESSION_SECRET,
    token
  )
  const isHttps = new URL(context.request.url).protocol === "https:"
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Set-Cookie": clearSessionCookie(isHttps),
    },
  })
}
