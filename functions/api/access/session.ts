import {
  isAuthenticated,
  type AccessEnv,
} from "../../../src/lib/access-server"

type PagesContext = {
  request: Request
  env: AccessEnv
}

export const onRequestGet = async (
  context: PagesContext
): Promise<Response> => {
  const authenticated = await isAuthenticated(
    context.request.headers.get("Cookie"),
    context.env.SESSION_SECRET
  )
  return new Response(JSON.stringify({ authenticated }), {
    status: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  })
}
