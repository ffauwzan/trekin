"use client"

import { useEffect, useMemo, useState, type ComponentType } from "react"
import { useRouter } from "next/navigation"
import { AppShell } from "@/components/layout/app-shell"
import { AppErrorBoundary } from "@/core/error/error-boundary"
import { Skeleton } from "@/components/ui/skeleton"
import { Overview } from "@/features/overview/presentation/components/overview"
import { WeeklyPlanFull } from "@/features/planner/presentation/components/weekly-plan-full"
import { TodayPage } from "@/app/today/page"
import { ChecklistMateri } from "@/features/checklist/presentation/components/checklist-materi"
import { DeepLearningReview } from "@/features/checklist/presentation/components/deep-learning-review"
import { TryoutTracker } from "@/features/tryout/presentation/components/tryout-tracker"
import { StudyTimer } from "@/features/planner/presentation/components/study-timer"
import { JurnalPribadi } from "@/features/journal/presentation/components/jurnal-pribadi"
import { TrekinProfile } from "@/features/overview/presentation/components/trekin-profile"
import { Consultation } from "@/features/campus/presentation/components/consultation"
import {
  migrateLegacyHash,
  routeFromHash,
  subtesFromHash,
  type Route,
} from "@/core/config/routes"
import { cn } from "@/core/usecases/utils"

const OVERVIEW_PATH = "/overview"

function nextPathAfterOnboarding(): string {
  const hash =
    typeof window === "undefined"
      ? ""
      : migrateLegacyHash(window.location.hash.trim())
  // `#konten` cuma tautan lompat ke konten, bukan halaman tersendiri.
  return hash !== "" && hash !== "#konten"
    ? `${OVERVIEW_PATH}${hash}`
    : OVERVIEW_PATH
}

function DeepLearningPanel({ subtesId }: { subtesId?: string | null }) {
  const [mode, setMode] = useState<"quiz" | "timer">(
    subtesId ? "quiz" : "timer"
  )

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Mode Deep Learning"
        className="grid w-full grid-cols-2 rounded-lg border border-border bg-surface p-1 sm:inline-flex sm:w-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "timer"}
          onClick={() => setMode("timer")}
          className={cn(
            "inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-md px-2.5 text-center text-xs font-semibold leading-tight whitespace-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9 sm:w-auto sm:px-3.5 sm:whitespace-nowrap",
            mode === "timer"
              ? "bg-background text-foreground ring-1 ring-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Timer Fokus
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "quiz"}
          onClick={() => setMode("quiz")}
          className={cn(
            "inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-md px-2.5 text-center text-xs font-semibold leading-tight whitespace-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-9 sm:w-auto sm:px-3.5 sm:whitespace-nowrap",
            mode === "quiz"
              ? "bg-background text-foreground ring-1 ring-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Pendalaman &amp; Kuis HOTS
        </button>
      </div>

      {mode === "quiz" ? (
        <DeepLearningReview
          subtesId={subtesId ?? "pu"}
          onBackToChecklist={(focusSubtesId) => {
            window.location.hash = focusSubtesId
              ? `#materi/${focusSubtesId}`
              : "#materi"
          }}
        />
      ) : (
        <StudyTimer subtesId={subtesId} />
      )}
    </div>
  )
}

const ROUTE_META: Record<
  Route,
  { title: string; Component: ComponentType<{ subtesId?: string | null }> }
> = {
  today: { title: "Today's Focus", Component: TodayPage },
  ringkasan: { title: "Ringkasan progres", Component: Overview },
  rencana: { title: "Rencana Belajar", Component: WeeklyPlanFull },
  materi: { title: "Progres materi", Component: ChecklistMateri },
  tryout: { title: "Tryout Tracker", Component: TryoutTracker },
  "deep-learning": { title: "Deep Learning", Component: DeepLearningPanel },
  catatan: { title: "Jurnal Pribadi", Component: JurnalPribadi },
  profil: { title: "Profil Belajar Trekin", Component: TrekinProfile },
  konsultasi: { title: "Konsultasi", Component: Consultation },
}

export default function OverviewPage() {
  const router = useRouter()
  const [isReady, setIsReady] = useState(false)
  const [route, setRoute] = useState<Route>("ringkasan")
  const [subtesId, setSubtesId] = useState<string | null>(null)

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

      // Hash lama `#timer...` dipindahkan permanen ke `#deep-learning...`.
      const rawHash = window.location.hash
      const nextHash = migrateLegacyHash(rawHash)
      if (nextHash !== rawHash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${nextHash}`
        )
      }

      setRoute(routeFromHash(nextHash))
      setSubtesId(subtesFromHash(nextHash))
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

    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
    document.getElementById("konten")?.focus({ preventScroll: true })
  }, [route, isReady])

  const Active = useMemo(() => ROUTE_META[route].Component, [route])

  if (!isReady) {
    return <Skeleton label="Memuat dashboard..." />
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