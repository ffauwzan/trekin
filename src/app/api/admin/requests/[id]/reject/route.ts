import { NextResponse } from 'next/server'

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

  await db
    .prepare(
      'UPDATE access_requests SET status = ?, reviewed_at = ? WHERE id = ?'
    )
    .bind('rejected', new Date().toISOString(), id)
    .run()

  return NextResponse.json({ ok: true })
}
