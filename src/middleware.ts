import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (pathname.startsWith('/student') || pathname.startsWith('/admin')) {
    const token = req.cookies.get('session_token')?.value
    if (!token) {
      const url = req.nextUrl.clone()
      url.pathname = '/masuk'
      return NextResponse.redirect(url)
    }

    const db = process.env.DB as unknown as {
      prepare: (sql: string) => {
        bind: (...args: unknown[]) => {
          first: () => Promise<unknown | null>
          run: () => Promise<unknown>
        }
      }
    }

    if (db) {
      const session = (await db
        .prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ?')
        .bind(token, new Date().toISOString())
        .first()) as Record<string, unknown> | null

      if (!session) {
        const url = req.nextUrl.clone()
        url.pathname = '/masuk'
        return NextResponse.redirect(url)
      }

      if (pathname.startsWith('/admin')) {
        const user = (await db
          .prepare('SELECT * FROM users WHERE id = ?')
          .bind(session.user_id)
          .first()) as Record<string, unknown> | null

        if (!user || user.role !== 'admin') {
          return new NextResponse('Forbidden', { status: 403 })
        }
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/student/:path*', '/admin/:path*'],
}
