"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { AppShell } from "@/components/layout/app-shell"
import { AppErrorBoundary } from "@/components/error-boundary"
import { Overview } from "@/components/features/overview"
import { ChecklistMateri } from "@/components/features/checklist-materi"
import { TryoutTracker } from "@/components/features/tryout-tracker"
import { StudyTimer } from "@/components/features/study-timer"
import { CountdownPTN } from "@/components/features/countdown-ptn"
import { ErrorLog } from "@/components/features/error-log"
import { routeFromHash, type Route } from "@/lib/routes"

const ROUTE_META: Record<
  Route,
  { title: string; Component: React.ComponentType }
> = {
  ringkasan: { title: "Ringkasan progres", Component: Overview },
  materi: { title: "Progres materi", Component: ChecklistMateri },
  tryout: { title: "Riwayat skor tryout", Component: TryoutTracker },
  timer: { title: "Timer fokus", Component: StudyTimer },
  target: { title: "Hitung mundur PTN", Component: CountdownPTN },
  catatan: { title: "Catatan soal salah", Component: ErrorLog },
}

export default function Dashboard() {
  const [route, setRoute] = useState<Route>("ringkasan")
  const firstRender = useRef(true)

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual"
    }
    const applyHash = () => {
      if (window.location.hash === "#konten") {
        document.getElementById("konten")?.focus({ preventScroll: true })
        return
      }
      setRoute(routeFromHash(window.location.hash))
    }
    applyHash()
    window.addEventListener("hashchange", applyHash)
    return () => window.removeEventListener("hashchange", applyHash)
  }, [])

  useEffect(() => {
    const { title } = ROUTE_META[route]
    document.title = `${title} — Trekin`

    if (firstRender.current) {
      firstRender.current = false
      return
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
    document.getElementById("konten")?.focus({ preventScroll: true })
  }, [route])

  const Active = useMemo(
    () => ROUTE_META[route].Component,
    [route]
  )

  return (
    <AppShell activeRoute={route}>
      <div role="status" aria-live="polite" className="sr-only">
        {ROUTE_META[route].title}
      </div>
      <AppErrorBoundary>
        <Active />
      </AppErrorBoundary>
    </AppShell>
  )
}