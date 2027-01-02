type CacheEntry<T> = {
  value: T
  expiresAt: number
}

export const SESSION_CACHE_KEYS = {
  accessSession: "trekin_cache_access_session",
  tryoutScanQuota: "trekin_cache_tryout_scan_quota",
} as const

export function readSessionCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry<T>
    if (
      typeof parsed?.expiresAt !== "number" ||
      Date.now() >= parsed.expiresAt
    ) {
      window.sessionStorage.removeItem(key)
      return null
    }
    return parsed.value
  } catch {
    return null
  }
}

export function writeSessionCache<T>(
  key: string,
  value: T,
  ttlMs: number
): void {
  if (typeof window === "undefined") return
  try {
    const entry: CacheEntry<T> = {
      value,
      expiresAt: Date.now() + ttlMs,
    }
    window.sessionStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // Abaikan jika sessionStorage penuh atau diblokir.
  }
}

export function removeSessionCache(key: string): void {
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.removeItem(key)
  } catch {
    // Abaikan jika sessionStorage tidak tersedia.
  }
}
