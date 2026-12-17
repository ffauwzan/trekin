import { describe, it, expect } from 'vitest'

type DBRow = Record<string, unknown>

type DB = {
  prepare: (sql: string) => {
    bind: (...args: unknown[]) => {
      first: () => Promise<DBRow | null>
      run: () => Promise<void>
    }
  }
}

function makeDb(rows: DBRow[]): DB {
  const state: DBRow[] = [...rows]
  return {
    prepare: (sql: string) => {
      let bound: unknown[] = []
      return {
        bind: (...args: unknown[]) => {
          bound = args
          return {
            first: async () => {
              const s = sql.toLowerCase()
              if (s.includes('access_keys') && s.includes('key_code')) {
                return (state.find((r) => r.key_code === bound[0]) ?? null)
              }
              return null
            },
            run: async () => {
              if (sql.toLowerCase().includes('update access_keys')) {
                const idx = state.findIndex(
                  (r) => r.key_code === bound[0]
                )
                if (idx !== -1) {
                  state[idx] = { ...state[idx], is_used: 1, used_by: bound[0] }
                }
              }
            },
          }
        },
      }
    },
  }
}

describe('redeemAccessKey', () => {
  it('rejects invalid key', async () => {
    const db = makeDb([])
    const mod = await import('./access')
    await expect(mod.redeemAccessKey(db, 'TRK-FAKE', 'user-1')).rejects.toThrow(
      'Kunci tidak valid'
    )
  })

  it('rejects already used key', async () => {
    const db = makeDb([
      { key_code: 'TRK-USED', is_used: 1, expires_at: '2099-01-01' },
    ])
    const mod = await import('./access')
    await expect(mod.redeemAccessKey(db, 'TRK-USED', 'user-1')).rejects.toThrow(
      'Kunci tidak valid'
    )
  })

  it('rejects expired key', async () => {
    const db = makeDb([
      { key_code: 'TRK-EXP', is_used: 0, expires_at: '2020-01-01' },
    ])
    const mod = await import('./access')
    await expect(mod.redeemAccessKey(db, 'TRK-EXP', 'user-1')).rejects.toThrow(
      'Kunci tidak valid'
    )
  })

  it('accepts valid key and marks used', async () => {
    const rows = [{ key_code: 'TRK-GOOD', is_used: 0, expires_at: '2099-01-01', id: 'key-1' }]
    const db = makeDb(rows)
    const mod = await import('./access')
    const result = await mod.redeemAccessKey(db, 'TRK-GOOD', 'user-1')
    expect(result.ok).toBe(true)
  })
})
