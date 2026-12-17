import { NextResponse } from 'next/server'

export async function GET() {
  const db = process.env.DB as unknown as {
    prepare: (sql: string) => {
      bind: (...args: unknown[]) => {
        all: () => Promise<{ results: unknown[] }>
      }
    }
  }

  if (!db) {
    return NextResponse.json({ error: 'Database tidak tersedia.' }, { status: 500 })
  }

  const { results } = await db
    .prepare('SELECT * FROM access_requests ORDER BY created_at DESC')
    .bind()
    .all()

  return NextResponse.json({ data: results })
}
