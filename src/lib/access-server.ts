export type AccessEnv = {
  ACCESS_KEY?: string
  SESSION_SECRET?: string
}

export const ACCESS_COOKIE_NAME = "trekin_access"
export const ACCESS_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30

const PROTECTED_PREFIXES = [
  "/overview",
  "/today",
  "/rencana",
  "/student",
  "/admin",
]

export function normalizeAccessKey(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : ""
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

function toBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(value: string): Uint8Array | null {
  try {
    const base64 = value
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(value.length / 4) * 4, "=")
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index)
    }
    return bytes
  } catch {
    return null
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  )
}

export async function createSessionToken(
  secret: string,
  nowMs = Date.now()
): Promise<string> {
  const expiresAt = Math.floor(nowMs / 1000) + ACCESS_SESSION_TTL_SECONDS
  const payload = String(expiresAt)
  const key = await importHmacKey(secret)
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload)
  )
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`
}

export async function verifySessionToken(
  token: string | null | undefined,
  secret: string | undefined,
  nowMs = Date.now()
): Promise<boolean> {
  if (!token || !secret) return false
  const [payload, signature, ...rest] = token.split(".")
  if (!payload || !signature || rest.length > 0) return false
  const expiresAt = Number(payload)
  if (!Number.isFinite(expiresAt) || expiresAt * 1000 <= nowMs) return false
  const signatureBytes = fromBase64Url(signature)
  if (!signatureBytes) return false
  const key = await importHmacKey(secret)
  return crypto.subtle.verify(
    "HMAC",
    key,
    signatureBytes.buffer.slice(
      signatureBytes.byteOffset,
      signatureBytes.byteOffset + signatureBytes.byteLength
    ) as ArrayBuffer,
    new TextEncoder().encode(payload)
  )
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

export async function isAuthenticated(
  cookieHeader: string | null | undefined,
  secret: string | undefined,
  nowMs = Date.now()
): Promise<boolean> {
  const token = readCookie(cookieHeader, ACCESS_COOKIE_NAME)
  return verifySessionToken(token, secret, nowMs)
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
