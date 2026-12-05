"use client"

import { useEffect, useMemo, useRef, useState, type ComponentType } from "react"
import { useRouter } from "next/navigation"
import { AppShell } from "@/components/layout/app-shell"
import { AppErrorBoundary } from "@/components/error-boundary"
import { Overview } from "@/components/features/overview"
import { FlowGuide } from "@/components/features/flow-guide"
import { ChecklistMateri } from "@/components/features/checklist-materi"
import { TryoutTracker } from "@/components/features/tryout-tracker"
import { StudyTimer } from "@/components/features/study-timer"
import { CountdownPTN } from "@/components/features/countdown-ptn"
import { ErrorLog } from "@/components/features/error-log"
import { routeFromHash, subtesFromHash, type Route } from "@/lib/routes"

const OVERVIEW_PATH = "/overview"

function nextPathAfterOnboarding(): string {
  const hash =
    typeof window === "undefined" ? "" : window.location.hash.trim()
  // `#konten` cuma tautan lompat ke konten, bukan halaman tersendiri.
  return hash !== "" && hash !== "#konten"
    ? `${OVERVIEW_PATH}${hash}`
    : OVERVIEW_PATH
}

const ROUTE_META: Record<
  Route,
  { title: string; Component: ComponentType<{ subtesId?: string | null }> }
> = {
  ringkasan: { title: "Ringkasan progres", Component: Overview },
  panduan: { title: "Alur belajar", Component: FlowGuide },
  materi: { title: "Progres materi", Component: ChecklistMateri },
  tryout: { title: "Tryout Tracker", Component: TryoutTracker },
  timer: { title: "Timer fokus", Component: StudyTimer },
  target: { title: "Hitung mundur PTN", Component: CountdownPTN },
  catatan: { title: "Catatan soal salah", Component: ErrorLog },
}

export default function OverviewPage() {
  const router = useRouter()
  const [isReady, setIsReady] = useState(false)
  const [route, setRoute] = useState<Route>("ringkasan")
  const [subtesId, setSubtesId] = useState<string | null>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    const bounceToOnboarding = () => {
      router.replace(
        `/?next=${encodeURIComponent(nextPathAfterOnboarding())}`
      )
    }

    try {
      const saved = localStorage.getItem("trekin_onboarding")
      if (!saved) {
        bounceToOnboarding()
        return
      }
      const parsed = JSON.parse(saved)
      if (!parsed?.completed || !parsed?.data) {
        bounceToOnboarding()
        return
      }
    } catch {
      bounceToOnboarding()
      return
    }

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual"
    }

    const applyHash = () => {
      if (window.location.hash === "#konten") {
        document.getElementById("konten")?.focus({ preventScroll: true })
        return
      }
      setRoute(routeFromHash(window.location.hash))
      setSubtesId(subtesFromHash(window.location.hash))
    }

    applyHash()
    window.addEventListener("hashchange", applyHash)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- gerbang onboarding hanya bisa dibaca setelah hidrasi
    setIsReady(true)

    return () => window.removeEventListener("hashchange", applyHash)
  }, [router])

  useEffect(() => {
    if (!isReady) return

    document.title = `${ROUTE_META[route].title} | Trekin`

    if (firstRender.current) {
      firstRender.current = false
      return
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
    document.getElementById("konten")?.focus({ preventScroll: true })
  }, [route, isReady])

  const Active = useMemo(() => ROUTE_META[route].Component, [route])

  if (!isReady) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background">
        <p className="animate-pulse text-muted-foreground">
          Memuat dashboard...
        </p>
      </main>
    )
  }

  return (
    <AppShell activeRoute={route}>
      <div role="status" aria-live="polite" className="sr-only">
        {ROUTE_META[route].title}
      </div>
      <AppErrorBoundary>
        <Active key={subtesId ?? route} subtesId={subtesId} />
      </AppErrorBoundary>
    </AppShell>
  )
}
