"use client"

import { useSyncExternalStore } from "react"
import { usePathname } from "next/navigation"
import { ROUTES, routeFromHash } from "@/core/config/routes"

const ROUTE_LABELS: Record<(typeof ROUTES)[number], string> = {
  today: "Today",
  ringkasan: "Ringkasan",
  rencana: "Rencana",
  materi: "Materi",
  tryout: "Tryout",
  profil: "Profil",
  "deep-learning": "Deep Learning",
  catatan: "Jurnal",
  konsultasi: "Konsultasi",
}

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback)
  return () => window.removeEventListener("hashchange", callback)
}

function getRouteFromHash() {
  return routeFromHash(window.location.hash)
}

function getServerRoute() {
  return "today" as const
}

export function PageIndicator() {
  const pathname = usePathname()
  const activeRoute = useSyncExternalStore(
    subscribeToHash,
    getRouteFromHash,
    getServerRoute
  )

  if (pathname !== "/overview") return null

  return (
    // bottom-24 agar tidak menutupi Bottom Navigation utama
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 flex gap-1.5 px-3 py-2 rounded-full bg-background/80 backdrop-blur-md border border-border shadow-lg lg:hidden pointer-events-auto">
      {ROUTES.map((route) => (
        <button
          key={route}
          onClick={() => {
            window.location.hash = route
          }}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            route === activeRoute
              ? "w-5 bg-primary"
              : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
          }`}
          aria-label={`Ke halaman ${ROUTE_LABELS[route]}`}
          aria-current={route === activeRoute ? "page" : undefined}
        />
      ))}
    </div>
  )
}