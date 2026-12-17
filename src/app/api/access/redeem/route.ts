import { NextResponse } from 'next/server'

const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 5
const attempts = new Map<string, { count: number; resetAt: number }>()

function rateLimit(ip: string): boolean {
  const now = Date.now()
  const rec = attempts.get(ip)
  if (!rec || now > rec.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return true
  }
  if (rec.count >= RATE_LIMIT_MAX) return false
  rec.count += 1
  return true
}

function makeId(): string {
  const arr = new Uint8Array(16)
  crypto.getRandomValues(arr)
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (!rateLimit(ip)) {
    return NextResponse.json(
      { error: 'Terlalu banyak percobaan. Coba lagi nanti.' },
      { status: 429 }
    )
  }

  let body: { keyCode: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json(
      { error: 'Permintaan tidak valid.' },
      { status: 400 }
    )
  }

  const { keyCode } = body
  if (!keyCode || typeof keyCode !== 'string') {
    return NextResponse.json(
      { error: 'Kunci akses wajib diisi.' },
      { status: 400 }
    )
  }

  const db = process.env.DB as unknown as {
    prepare: (sql: string) => {
      bind: (...args: unknown[]) => {
        first: () => Promise<unknown | null>
        run: () => Promise<unknown>
        all: () => Promise<{ results: unknown[] }>
      }
    }
  }

  if (!db) {
    return NextResponse.json(
      { error: 'Kunci tidak valid.' },
      { status: 500 }
    )
  }

  try {
    const row = (await db
      .prepare('SELECT * FROM access_keys WHERE key_code = ?')
      .bind(keyCode)
      .first()) as Record<string, unknown> | null

    if (!row) {
      return NextResponse.json({ error: 'Kunci tidak valid.' }, { status: 401 })
    }

    if (row.is_used) {
      return NextResponse.json({ error: 'Kunci tidak valid.' }, { status: 401 })
    }

    if (
      row.expires_at &&
      new Date(String(row.expires_at)) < new Date()
    ) {
      return NextResponse.json({ error: 'Kunci tidak valid.' }, { status: 401 })
    }

    const userId = makeId()
    const token = makeId()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    if (row.email_target) {
      await db
        .prepare(
          'INSERT OR IGNORE INTO users (id, email, role) VALUES (?, ?, ?)'
        )
        .bind(userId, String(row.email_target), 'student')
        .run()
    }

    await db
      .prepare(
        'INSERT INTO sessions (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)'
      )
      .bind(makeId(), userId, token, expiresAt)
      .run()

    await db
      .prepare('UPDATE access_keys SET is_used = 1, used_by = ? WHERE id = ?')
      .bind(userId, row.id)
      .run()

    const res = NextResponse.json({ ok: true, redirect: '/student' })
    res.cookies.set('session_token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 604800,
    })
    return res
  } catch {
    return NextResponse.json({ error: 'Kunci tidak valid.' }, { status: 500 })
  }
}
