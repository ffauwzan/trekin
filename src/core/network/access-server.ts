import { COLLAGE_PTN_ITEMS } from "../../features/campus/data/datasources/collage-ptn"

export type D1Statement = {
  bind: (...args: unknown[]) => D1Statement
  first: <T = Record<string, unknown>>() => Promise<T | null>
  run: () => Promise<unknown>
  all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>
}

export type D1Database = {
  prepare: (sql: string) => D1Statement
}

export type AccessEnv = {
  ACCESS_KEY?: string
  ADMIN_KEY?: string
  SESSION_SECRET?: string
  DB?: D1Database
}

export const PTN_CODES: readonly string[] = COLLAGE_PTN_ITEMS.map(
  (item) => item.short
) as readonly string[]


export const ACCESS_COOKIE_NAME = "trekin_access"
export const DEVICE_COOKIE_NAME = "trekin_device"
export const ACCESS_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30
export const DEVICE_COOKIE_TTL_SECONDS = 60 * 60 * 24 * 365

export const ADMIN_USER_ID = "admin-system"
export const EMERGENCY_USER_ID = "emergency-access"

export type SessionRole = "student" | "admin"

export type AuthSession = {
  id: string
  userId: string
  name: string
  email: string
  role: SessionRole
  expiresAt: string
}

const PROTECTED_PREFIXES = [
  "/overview",
  "/rencana",
  "/student",
  "/admin",
]

const encoder = new TextEncoder()

export function normalizeAccessKey(value: unknown): string {
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/[\s-]+/g, "")
    : ""
}

export function isValidAccessKey(input: unknown, expected: unknown): boolean {
  const a = normalizeAccessKey(input)
  const b = normalizeAccessKey(expected)
  if (a === "" || b === "") return false
  if (a.length !== b.length) return false
  let diff = 0
  for (let index = 0; index < a.length; index += 1) {
    diff |= a.charCodeAt(index) ^ b.charCodeAt(index)
  }
  return diff === 0
}

export function isProtectedPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || "/"
  return PROTECTED_PREFIXES.some(
    (prefix) =>
      normalized === prefix ||
      normalized === `${prefix}.html` ||
      normalized.startsWith(`${prefix}/`)
  )
}

export function isAdminPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || "/"
  return (
    normalized === "/admin" ||
    normalized === "/admin.html" ||
    normalized.startsWith("/admin/")
  )
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value))
  return toHex(new Uint8Array(digest))
}

async function hmacSha256(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value))
  return toHex(new Uint8Array(signature))
}

export async function hashAccessKey(key: string): Promise<string> {
  return sha256(`trekin-key:${normalizeAccessKey(key)}`)
}

export async function hashDeviceId(deviceId: string): Promise<string> {
  return sha256(`trekin-device:${deviceId}`)
}

export async function hashSessionToken(
  secret: string,
  token: string
): Promise<string> {
  return hmacSha256(secret, `trekin-session:${token}`)
}

export function generateOpaqueToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return toBase64Url(bytes)
}

export function isValidDeviceId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{20,128}$/.test(value)
}

export function generateAccessKey(options: {
  ptnCode?: string
  role?: SessionRole
} = {}): string {
  const { ptnCode = PTN_CODES[0], role = "student" } = options

  let prefix: string
  if (role === "admin") {
    prefix = "Admin"
  } else {
    if (!PTN_CODES.includes(ptnCode)) {
      throw new Error(`Kode PTN tidak valid: ${ptnCode}`)
    }
    prefix = ptnCode
  }

  const bytes = new Uint8Array(3)
  crypto.getRandomValues(bytes)
  const digits = Array.from(bytes, (b) => String(b % 10)).join("")

  return `Trekin${prefix}${digits}`
}

export function readCookie(
  cookieHeader: string | null | undefined,
  name: string
): string | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=")
    if (separator === -1) continue
    if (part.slice(0, separator).trim() === name) {
      return decodeURIComponent(part.slice(separator + 1).trim())
    }
  }
  return null
}

export function buildSessionCookie(token: string, isHttps: boolean): string {
  return [
    `${ACCESS_COOKIE_NAME}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${ACCESS_SESSION_TTL_SECONDS}`,
    isHttps ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ")
}

export function clearSessionCookie(isHttps: boolean): string {
  return [
    `${ACCESS_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
    isHttps ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ")
}

export function buildDeviceCookie(
  deviceId: string,
  isHttps: boolean
): string {
  return [
    `${DEVICE_COOKIE_NAME}=${deviceId}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${DEVICE_COOKIE_TTL_SECONDS}`,
    isHttps ? "Secure" : null,
  ]
    .filter(Boolean)
    .join("; ")
}

export async function ensureInternalUser(
  db: D1Database,
  user: { id: string; name: string; email: string; role: SessionRole }
): Promise<void> {
  await db
    .prepare(
      `INSERT OR IGNORE INTO users (id, name, email, password_hash, role, is_active)
       VALUES (?, ?, ?, NULL, ?, 1)`
    )
    .bind(user.id, user.name, user.email, user.role)
    .run()
}

export async function createSession(
  db: D1Database,
  secret: string,
  userId: string,
  options: {
    ip?: string | null
    userAgent?: string | null
    nowMs?: number
  } = {}
): Promise<{ token: string; expiresAt: string }> {
  const token = generateOpaqueToken(32)
  const tokenHash = await hashSessionToken(secret, token)
  const nowMs = options.nowMs ?? Date.now()
  const expiresAt = new Date(
    nowMs + ACCESS_SESSION_TTL_SECONDS * 1000
  ).toISOString()
  await db
    .prepare(
      `INSERT INTO sessions (id, user_id, token, expires_at, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(
      generateOpaqueToken(12),
      userId,
      tokenHash,
      expiresAt,
      options.ip ?? null,
      options.userAgent ?? null
    )
    .run()
  return { token, expiresAt }
}

type SessionRow = {
  id: string
  user_id: string
  name: string
  email: string
  role: string
  expires_at: string
}

function isSessionRole(value: unknown): value is SessionRole {
  return value === "student" || value === "admin"
}

export async function getSessionByToken(
  db: D1Database | undefined,
  secret: string | undefined,
  token: string | null | undefined,
  nowMs = Date.now()
): Promise<AuthSession | null> {
  if (!db || !secret || !token) return null
  const tokenHash = await hashSessionToken(secret, token)
  const row = await db
    .prepare(
      `SELECT s.id, s.user_id, s.expires_at, u.name, u.email, u.role
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?
       LIMIT 1`
    )
    .bind(tokenHash, new Date(nowMs).toISOString())
    .first<SessionRow>()
  if (!row || !isSessionRole(row.role)) return null
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    role: row.role,
    expiresAt: row.expires_at,
  }
}

export async function getRequestSession(
  request: Request,
  env: { DB?: D1Database; SESSION_SECRET?: string },
  nowMs = Date.now()
): Promise<AuthSession | null> {
  const token = readCookie(
    request.headers.get("Cookie"),
    ACCESS_COOKIE_NAME
  )
  return getSessionByToken(env.DB, env.SESSION_SECRET, token, nowMs)
}

export async function destroySessionByToken(
  db: D1Database | undefined,
  secret: string | undefined,
  token: string | null | undefined
): Promise<void> {
  if (!db || !secret || !token) return
  const tokenHash = await hashSessionToken(secret, token)
  await db
    .prepare("DELETE FROM sessions WHERE token = ?")
    .bind(tokenHash)
    .run()
}

export async function destroyUserSessions(
  db: D1Database,
  userId: string
): Promise<void> {
  await db
    .prepare("DELETE FROM sessions WHERE user_id = ?")
    .bind(userId)
    .run()
}
