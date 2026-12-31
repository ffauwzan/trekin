import { readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import { DatabaseSync } from "node:sqlite"
import type { D1Database, D1Statement } from "../../src/core/network/access-server"

export type TestDb = {
  db: D1Database
  raw: DatabaseSync
}

/**
 * D1 tiruan di atas SQLite asli (node:sqlite). Semua file migrasi dijalankan
 * berurutan sehingga tes juga memvalidasi skema terbaru.
 */
export function createTestDb(): TestDb {
  const raw = new DatabaseSync(":memory:")
  const migrationsDir = resolve(process.cwd(), "migrations")
  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort()
  for (const file of files) {
    raw.exec(readFileSync(resolve(migrationsDir, file), "utf8"))
  }

  const db: D1Database = {
    prepare(sql: string): D1Statement {
      let values: unknown[] = []
      const statement: D1Statement = {
        bind(...args: unknown[]) {
          values = args
          return statement
        },
        async first<T = Record<string, unknown>>() {
          const row = raw.prepare(sql).get(...(values as never[]))
          return (row ?? null) as T | null
        },
        async run() {
          raw.prepare(sql).run(...(values as never[]))
          return { success: true }
        },
        async all<T = Record<string, unknown>>() {
          return { results: raw.prepare(sql).all(...(values as never[])) as T[] }
        },
      }
      return statement
    },
  }

  return { db, raw }
}
