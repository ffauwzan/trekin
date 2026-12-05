export const ROUTES = [
  "ringkasan",
  "materi",
  "tryout",
  "timer",
  "target",
  "catatan",
] as const

export type Route = (typeof ROUTES)[number]

export function isRoute(value: string): value is Route {
  return (ROUTES as readonly string[]).includes(value)
}

export function routeFromHash(hash: string): Route {
  const value = hash.replace(/^#/, "")
  return isRoute(value) ? value : "ringkasan"
}
