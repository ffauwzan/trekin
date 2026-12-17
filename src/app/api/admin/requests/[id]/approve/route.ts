import { NextResponse } from 'next/server'

function makeKeyCode(): string {
  const arr = new Uint8Array(4)
  crypto.getRandomValues(arr)
  return 'TRK-' + Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')
}

function makeId(): string {
  const arr = new Uint8Array(16)
  crypto.getRandomValues(arr)
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const db = process.env.DB as unknown as {
    prepare: (sql: string) => {
      bind: (...args: unknown[]) => {
        first: () => Promise<unknown | null>
        run: () => Promise<unknown>
      }
    }
  }

  if (!db) {
    return NextResponse.json({ error: 'Database tidak tersedia.' }, { status: 500 })
  }

  const request = (await db
    .prepare('SELECT * FROM access_requests WHERE id = ?')
    .bind(id)
    .first()) as Record<string, unknown> | null

  if (!request) {
    return NextResponse.json({ error: 'Request tidak ditemukan.' }, { status: 404 })
  }

  if (request.status !== 'pending') {
    return NextResponse.json({ error: 'Request sudah diproses.' }, { status: 400 })
  }

  const keyCode = makeKeyCode()
  const now = new Date().toISOString()

  await db
    .prepare(
      'UPDATE access_requests SET status = ?, reviewed_at = ? WHERE id = ?'
    )
    .bind('approved', now, id)
    .run()

  await db
    .prepare(
      'INSERT INTO access_keys (key_code, email_target, created_by, created_at) VALUES (?, ?, ?, ?)'
    )
    .bind(keyCode, String(request.email), id, now)
    .run()

  return NextResponse.json({ ok: true, keyCode })
}
