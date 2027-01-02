export type FetchJsonResult<T> =
  | {
      ok: true
      status: number
      data: T
    }
  | {
      ok: false
      status: number
      error: string | null
      aborted?: boolean
    }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function extractErrorMessage(body: unknown): string | null {
  if (!isRecord(body)) return null
  return typeof body.error === "string" && body.error.trim() !== ""
    ? body.error
    : null
}

/**
 * Helper fetch bertipe generic untuk API internal Trekin.
 * Menangani JSON tidak valid dan pembatalan request (AbortError) secara aman.
 */
export async function fetchJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<FetchJsonResult<T>> {
  try {
    const response = await fetch(input, init)
    const rawBody: unknown = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: extractErrorMessage(rawBody),
      }
    }

    return {
      ok: true,
      status: response.status,
      data: rawBody as T,
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        ok: false,
        status: 0,
        error: null,
        aborted: true,
      }
    }
    return {
      ok: false,
      status: 0,
      error: null,
    }
  }
}
