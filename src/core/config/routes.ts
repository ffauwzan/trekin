export const ROUTES = [
  "today",
  "ringkasan",
  "rencana",
  "materi",
  "tryout",
  "profil",
  "deep-learning",
  "catatan",
  "konsultasi",
] as const

export type Route = (typeof ROUTES)[number]

export const LEGACY_REDIRECTS = [
  { source: "/rencana", destination: "/overview#rencana", permanent: false },
  { source: "/materi", destination: "/overview#materi", permanent: false },
  { source: "/tryout", destination: "/overview#tryout", permanent: false },
  { source: "/profile", destination: "/overview#profil", permanent: false },
  {
    source: "/timer",
    destination: "/overview#deep-learning",
    permanent: false,
  },
  { source: "/jurnal", destination: "/overview#catatan", permanent: false },
  {
    source: "/konsultasi",
    destination: "/overview#konsultasi",
    permanent: false,
  },
] as const

export function isRoute(value: string): value is Route {
  return (ROUTES as readonly string[]).includes(value)
}

/**
 * Hash lama diarahkan ke route baru agar tautan lama tetap jalan.
 */
export function migrateLegacyHash(hash: string): string {
  if (!hash.startsWith("#")) return hash
  return hash
    .replace(/^#timer(?=\/|$)/, "#deep-learning")
    .replace(/^#panduan(?=\/|$)/, "#rencana")
}

export function routeFromHash(hash: string): Route {
  const value = migrateLegacyHash(hash).replace(/^#/, "").split("/")[0]
  return isRoute(value) ? value : "ringkasan"
}

/** Hash yang benar-benar menunjuk ke salah satu halaman dashboard. */
export function isKnownHash(hash: string): boolean {
  const raw = migrateLegacyHash(hash).replace(/^#/, "")
  if (raw === "") return false
  const [route, id, ...rest] = raw.split("/")
  if (!isRoute(route) || rest.length > 0) return false
  if (id === undefined) return true
  return /^[a-z0-9-]+$/.test(id)
}

/**
 * Hanya menerima tujuan internal `/overview` (dengan hash opsional).
 * Dipakai saat dashboard menolak pengguna yang belum mengisi target,
 * supaya setelah onboarding selesai mereka mendarat di halaman semula.
 */
export function safeNextPath(value: string | null): string | null {
  if (!value) return null
  const [pathname, hash = ""] = value.split("#")
  if (pathname === "/admin" || pathname === "/admin/") return "/admin"
  if (pathname !== "/overview" && pathname !== "/overview/") return null
  if (hash === "") return "/overview"
  const nextHash = migrateLegacyHash(`#${hash}`)
  return isKnownHash(nextHash) ? `/overview${nextHash}` : null
}

export function onboardingDestination(nextPath: string | null): string {
  return nextPath && nextPath !== "/overview"
    ? nextPath
    : "/overview#today"
}

/**
 * `#materi/pm` → `pm`, `#deep-learning/pm` → `pm`.
 * Dipakai untuk membuka satu subtes tertentu di materi atau sesi deep learning.
 */
export function subtesFromHash(hash: string): string | null {
  const match = /^#(?:materi|deep-learning)\/([a-z0-9-]+)$/.exec(
    migrateLegacyHash(hash)
  )
  return match ? match[1] : null
}
