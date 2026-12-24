export type RateLimitDb = {
  prepare: (sql: string) => {
    bind: (...args: unknown[]) => {
      first: <T = unknown>() => Promise<T | null>
      run: () => Promise<unknown>
    }
  }
}

export type RateLimitConfig = {
  maxFailures: number
  windowMs: number
  lockoutMs: number
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number; reason: "locked" | "unavailable" }

const DEFAULT_CONFIG: RateLimitConfig = {
  maxFailures: 8,
  windowMs: 15 * 60 * 1000,
  lockoutMs: 15 * 60 * 1000,
}

type AttemptRow = {
  ip: string
  failed_count: number
  window_started_at: number
  locked_until: number
}

export function getClientIp(request: Request): string {
  const cf = request.headers.get("CF-Connecting-IP")?.trim()
  if (cf) return cf
  const xff = request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim()
  if (xff) return xff
  return "unknown"
}

export async function checkAccessKeyRateLimit(
  db: RateLimitDb | undefined,
  ip: string,
  nowMs = Date.now(),
  _config: RateLimitConfig = DEFAULT_CONFIG
): Promise<RateLimitResult> {
  if (!db) return { allowed: false, retryAfterSeconds: 60, reason: "unavailable" }
  try {
    const row = (await db
      .prepare(
        "SELECT ip, failed_count, window_started_at, locked_until FROM access_key_attempts WHERE ip = ?"
      )
      .bind(ip)
      .first<AttemptRow>()) ?? null
    if (!row) return { allowed: true }
    if (row.locked_until > nowMs) {
      return {
        allowed: false,
        reason: "locked",
        retryAfterSeconds: Math.max(1, Math.ceil((row.locked_until - nowMs) / 1000)),
      }
    }
    return { allowed: true }
  } catch {
    return { allowed: false, retryAfterSeconds: 60, reason: "unavailable" }
  }
}

export async function recordFailedAccessKeyAttempt(
  db: RateLimitDb | undefined,
  ip: string,
  nowMs = Date.now(),
  config: RateLimitConfig = DEFAULT_CONFIG
): Promise<void> {
  if (!db) return
  try {
    const row = (await db
      .prepare(
        "SELECT ip, failed_count, window_started_at, locked_until FROM access_key_attempts WHERE ip = ?"
      )
      .bind(ip)
      .first<AttemptRow>()) ?? null

    const inWindow =
      !!row && nowMs - row.window_started_at <= config.windowMs && row.locked_until <= nowMs
    const failedCount = inWindow ? row.failed_count + 1 : 1
    const windowStartedAt = inWindow ? row.window_started_at : nowMs
    const lockedUntil = failedCount >= config.maxFailures ? nowMs + config.lockoutMs : 0

    await db
      .prepare(
        `INSERT INTO access_key_attempts (ip, failed_count, window_started_at, locked_until)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(ip) DO UPDATE SET
           failed_count = excluded.failed_count,
           window_started_at = excluded.window_started_at,
           locked_until = excluded.locked_until`
      )
      .bind(ip, failedCount, windowStartedAt, lockedUntil)
      .run()
  } catch {
    // best effort; check is fail-closed so broken DB blocks next attempt
  }
}

export async function clearAccessKeyAttempts(
  db: RateLimitDb | undefined,
  ip: string
): Promise<void> {
  if (!db) return
  try {
    await db.prepare("DELETE FROM access_key_attempts WHERE ip = ?").bind(ip).run()
  } catch {
    // best effort
  }
}

type RequestAttemptRow = {
  ip: string
  count: number
  window_started_at: number
}

const REQUEST_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 15 * 60 * 1000,
}

export async function checkAccessRequestRateLimit(
  db: RateLimitDb | undefined,
  ip: string,
  nowMs = Date.now()
): Promise<RateLimitResult> {
  if (!db) return { allowed: false, retryAfterSeconds: 60, reason: "unavailable" }
  try {
    const row =
      (await db
        .prepare(
          "SELECT ip, count, window_started_at FROM access_request_attempts WHERE ip = ?"
        )
        .bind(ip)
        .first<RequestAttemptRow>()) ?? null
    if (!row) return { allowed: true }
    const elapsed = nowMs - row.window_started_at
    if (elapsed > REQUEST_RATE_LIMIT.windowMs) return { allowed: true }
    if (row.count >= REQUEST_RATE_LIMIT.maxRequests) {
      return {
        allowed: false,
        reason: "locked",
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((REQUEST_RATE_LIMIT.windowMs - elapsed) / 1000)
        ),
      }
    }
    return { allowed: true }
  } catch {
    return { allowed: false, retryAfterSeconds: 60, reason: "unavailable" }
  }
}

export async function recordAccessRequest(
  db: RateLimitDb | undefined,
  ip: string,
  nowMs = Date.now()
): Promise<void> {
  if (!db) return
  try {
    const row =
      (await db
        .prepare(
          "SELECT ip, count, window_started_at FROM access_request_attempts WHERE ip = ?"
        )
        .bind(ip)
        .first<RequestAttemptRow>()) ?? null
    const inWindow =
      !!row && nowMs - row.window_started_at <= REQUEST_RATE_LIMIT.windowMs
    const count = inWindow ? row.count + 1 : 1
    const windowStartedAt = inWindow ? row.window_started_at : nowMs
    await db
      .prepare(
        `INSERT INTO access_request_attempts (ip, count, window_started_at)
         VALUES (?, ?, ?)
         ON CONFLICT(ip) DO UPDATE SET
           count = excluded.count,
           window_started_at = excluded.window_started_at`
      )
      .bind(ip, count, windowStartedAt)
      .run()
  } catch {
    // best effort; check is fail-closed so broken DB blocks the next attempt
  }
}
