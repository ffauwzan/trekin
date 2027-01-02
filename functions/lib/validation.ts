import { normalizeAccessKey } from "../../src/core/network/access-server"

export type ValidationSuccess<T> = {
  ok: true
  data: T
}

export type ValidationFailure = {
  ok: false
  error: string
  status: 400
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure

export type AccessRequestInput = {
  name: string
  email: string
  school: string | null
}

export type AccessVerifyInput = {
  key: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PARAM_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/

function fail(error: string): ValidationFailure {
  return { ok: false, error, status: 400 }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

export async function parseJsonObject(
  request: Request
): Promise<ValidationResult<Record<string, unknown>>> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return fail("Permintaan tidak valid.")
  }
  if (!isPlainObject(body)) {
    return fail("Permintaan tidak valid.")
  }
  return { ok: true, data: body }
}

export function validateStringField(
  value: unknown,
  options: {
    label: string
    required?: boolean
    minLength?: number
    maxLength?: number
    pattern?: RegExp
    patternMessage?: string
  }
): ValidationResult<string> {
  const {
    label,
    required = true,
    minLength = 0,
    maxLength = 500,
    pattern,
    patternMessage,
  } = options

  const text = typeof value === "string" ? value.trim() : ""

  if (!text) {
    if (required) return fail(`${label} wajib diisi.`)
    return { ok: true, data: "" }
  }
  if (minLength > 0 && text.length < minLength) {
    return fail(`${label} wajib diisi (${minLength}–${maxLength} karakter).`)
  }
  if (text.length > maxLength) {
    return fail(`${label} maksimal ${maxLength} karakter.`)
  }
  if (pattern && !pattern.test(text)) {
    return fail(patternMessage ?? `${label} tidak valid.`)
  }
  return { ok: true, data: text }
}

export function validateEmailField(value: unknown): ValidationResult<string> {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : ""
  if (!raw || raw.length > 200 || !EMAIL_PATTERN.test(raw)) {
    return fail("Email tidak valid.")
  }
  return { ok: true, data: raw }
}

export function validateParamId(
  value: unknown,
  label = "ID"
): ValidationResult<string> {
  if (typeof value !== "string" || !PARAM_ID_PATTERN.test(value)) {
    return fail(`${label} tidak valid.`)
  }
  return { ok: true, data: value }
}

export function validateAccessRequestInput(
  body: Record<string, unknown>
): ValidationResult<AccessRequestInput> {
  const name = validateStringField(body.name, {
    label: "Nama",
    required: true,
    minLength: 2,
    maxLength: 120,
  })
  if (!name.ok) return name

  const email = validateEmailField(body.email)
  if (!email.ok) return email

  const school = validateStringField(body.school, {
    label: "Nama sekolah",
    required: false,
    maxLength: 160,
  })
  if (!school.ok) return school

  return {
    ok: true,
    data: {
      name: name.data,
      email: email.data,
      school: school.data || null,
    },
  }
}

export function validateAccessVerifyInput(
  body: Record<string, unknown>
): ValidationResult<AccessVerifyInput> {
  const key = normalizeAccessKey(body.key)
  if (!key) {
    return fail("Kunci tidak valid.")
  }
  return { ok: true, data: { key } }
}
