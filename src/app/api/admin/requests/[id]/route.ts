import { NextResponse } from 'next/server'

export async function GET(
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

  return NextResponse.json({ data: request })
}
