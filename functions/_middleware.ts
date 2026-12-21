import {
  isAuthenticated,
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

  if (await isAuthenticated(context.request.headers.get("Cookie"), context.env.SESSION_SECRET)) {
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
