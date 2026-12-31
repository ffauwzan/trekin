import {
  getRequestSession,
  type AccessEnv,
} from "../../../src/core/network/access-server"

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  })
}

type AdminContext = {
  request: Request
  env: AccessEnv
  next: () => Promise<Response>
}

export const onRequest = async (context: AdminContext): Promise<Response> => {
  const session = await getRequestSession(context.request, context.env)
  if (!session) return json({ error: "Akses diperlukan." }, 401)
  if (session.role !== "admin") return json({ error: "Khusus admin." }, 403)
  return context.next()
}
