export type DB = {
  prepare: (sql: string) => {
    bind: (...args: unknown[]) => {
      first: () => Promise<unknown | null>
      run: () => Promise<unknown>
    }
  }
}

export async function redeemAccessKey(
  db: DB,
  keyCode: string,
  userId: string
) {
  const row = (await db
    .prepare('SELECT * FROM access_keys WHERE key_code = ?')
    .bind(keyCode)
    .first()) as Record<string, unknown> | null

  if (!row) throw new Error('Kunci tidak valid')

  if (row.is_used) throw new Error('Kunci tidak valid')

  if (
    row.expires_at &&
    new Date(String(row.expires_at)) < new Date()
  ) {
    throw new Error('Kunci tidak valid')
  }

  await db
    .prepare(
      'UPDATE access_keys SET is_used = 1, used_by = ? WHERE id = ?'
    )
    .bind(userId, row.id)
    .run()

  return { ok: true }
}
