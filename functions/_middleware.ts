import {
  getRequestSession,
  isAdminPath,
  isProtectedPath,
  type AccessEnv,
} from "../src/lib/access-server"

type PagesContext = {
  request: Request
  env: AccessEnv
  next: () => Promise<Response>
}

export const onRequest = async (context: PagesContext): Promise<Response> => {
  const url = new URL(context.request.url)
  if (!isProtectedPath(url.pathname)) return context.next()

  const session = await getRequestSession(context.request, context.env)
  if (session) {
    if (isAdminPath(url.pathname) && session.role !== "admin") {
      return new Response("Halaman ini khusus admin.", {
        status: 403,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      })
    }
    return context.next()
  }

  if (context.request.method !== "GET") {
    return new Response(JSON.stringify({ error: "Akses diperlukan." }), {
      status: 401,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    })
  }

  const redirectUrl = new URL(url.toString())
  redirectUrl.pathname = "/masuk"
  redirectUrl.search = `?next=${encodeURIComponent(`${url.pathname}${url.search}`)}`
  return Response.redirect(redirectUrl.toString(), 302)
}
