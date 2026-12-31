import {
  getRequestSession,
  type AccessEnv,
} from "../../../src/core/network/access-server"

type PagesContext = {
  request: Request
  env: AccessEnv
}

export const onRequestGet = async (
  context: PagesContext
): Promise<Response> => {
  const session = await getRequestSession(context.request, context.env)
  const body = session
    ? {
        authenticated: true,
        role: session.role,
        user: { name: session.name, email: session.email },
      }
    : { authenticated: false }
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  })
}
