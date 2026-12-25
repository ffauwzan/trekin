const CACHE_NAME = "trekin-static-v1"
const PRECACHE = [
  "/",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/fonts/PlusJakartaSans-VariableFont_wght.ttf",
  "/fonts/JetBrainsMono-VariableFont_wght.ttf",
  "/images/campus-hero-640.webp",
  "/images/campus-hero-1200.webp",
]

const CACHE_FIRST_PREFIXES = ["/_next/static/", "/fonts/", "/images/"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

function putInCache(request, response) {
  if (!response.ok || response.headers.get("Cache-Control") === "no-store") {
    return
  }
  const copy = response.clone()
  void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
}

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          putInCache(request, response)
          return response
        })
        .catch(async () => {
          return (
            (await caches.match(request)) ??
            (await caches.match("/")) ??
            Response.error()
          )
        })
    )
    return
  }

  const isStaticAsset =
    url.pathname === "/manifest.json" ||
    CACHE_FIRST_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response.type === "basic") putInCache(request, response)
          return response
        })
      })
    )
  }
})
