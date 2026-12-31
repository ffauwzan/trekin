"use client"

import { useEffect, useState } from "react"
import { AppLink } from "@/components/ui/app-link"
import { ArrowRight, Flame } from "lucide-react"
import { STORAGE_KEYS, TOTAL_MATERI } from "@/core/config/constants"
import { cn, localDateKey } from "@/core/usecases/utils"
import { Progress } from "@/components/ui/progress"

type PlanItem = {
  id: string
  date: string
  startTime: string
  endTime: string
  title: string
  isCompleted: boolean
}

function isPlanItem(value: unknown): value is PlanItem {
  if (!value || typeof value !== "object") return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.date === "string" &&
    typeof item.startTime === "string" &&
    typeof item.endTime === "string" &&
    typeof item.title === "string" &&
    typeof item.isCompleted === "boolean"
  )
}

function readTodayPlan(): PlanItem[] {
  const saved = localStorage.getItem(STORAGE_KEYS.weeklyPlan)
  if (!saved) return []

  const parsed: unknown = JSON.parse(saved)
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Format rencana mingguan tidak valid.")
  }

  const todayTasks = (parsed as Record<string, unknown>)[localDateKey()]
  if (!Array.isArray(todayTasks)) return []
  if (!todayTasks.every(isPlanItem)) {
    throw new Error("Data rencana hari ini tidak valid.")
  }

  return todayTasks
}

function TodayPlanWidget() {
  const [tasks, setTasks] = useState<PlanItem[] | null>(null)

  useEffect(() => {
    const loadPlan = () => {
      try {
        setTasks(readTodayPlan())
      } catch (error) {
        console.error("Gagal memuat rencana belajar hari ini:", error)
        setTasks([])
      }
    }

    loadPlan()
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.weeklyPlan) loadPlan()
    }
    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  }, [])

  const completedCount = tasks?.filter((task) => task.isCompleted).length ?? 0

  return (
    <AppLink
      href="/overview#rencana"
      aria-label="Buka rencana belajar hari ini"
      className="block rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-background/60 sm:p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase text-primary">
            Rencana Hari Ini
          </p>
          <h2 className="mt-1 text-base font-bold text-balance text-foreground sm:text-lg">
            {tasks === null
              ? "Memuat jadwal..."
              : tasks.length === 0
                ? "Belum ada jadwal"
                : `${completedCount} dari ${tasks.length} misi selesai`}
          </h2>
        </div>
        <ArrowRight aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
      </div>

      {tasks && tasks.length > 0 ? (
        <ul className="mt-3 space-y-2 sm:mt-4">
          {tasks.slice(0, 3).map((task) => (
            <li
              key={task.id}
              className="flex items-center gap-2.5 rounded-lg bg-background px-3 py-2 sm:gap-3"
            >
              <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                {task.startTime}
              </span>
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-sm font-medium text-foreground",
                  task.isCompleted && "line-through text-muted-foreground"
                )}
                title={task.title}
              >
                {task.title}
              </span>
            </li>
          ))}
        </ul>
      ) : tasks?.length === 0 ? (
        <p className="mt-2.5 text-pretty text-sm text-muted-foreground sm:mt-3">
          Susun jadwal belajar agar progres hari ini lebih terarah.
        </p>
      ) : null}
    </AppLink>
  )
}

export function ActionCenter({
  totalPaham,
  totalProgressPct,
  streak,
  studiedToday,
}: {
  totalPaham: number
  totalProgressPct: number
  streak: number
  studiedToday: boolean
}) {
  return (
    <section
      aria-label="Progres dan streak belajar"
      className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-4"
    >
      <div className="flex flex-col justify-between space-y-3 rounded-xl border border-border bg-surface p-3.5 sm:p-4 md:col-span-2 md:row-span-2">
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-foreground">
              Progres materi
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{totalPaham}</span>{" "}
              dari {TOTAL_MATERI} materi ditandai paham
            </p>
          </div>
          <p className="shrink-0 font-mono text-3xl font-black leading-none tabular-nums text-primary sm:text-5xl">
            {totalProgressPct}%
          </p>
        </div>
        <Progress
          value={totalProgressPct}
          label="Total progres materi"
          className="h-3"
          tone="gradient"
        />
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-gradient-to-br from-surface to-amber-500/10 p-3.5 sm:p-4 md:col-span-1">
        <div className="min-w-0">
          <h2 className="text-xs font-semibold uppercase text-muted-foreground">
            Streak belajar
          </h2>
          <p className="mt-1 font-mono text-3xl font-black leading-none tabular-nums text-foreground sm:text-5xl">
            {streak}{" "}
            <span className="font-sans text-sm font-semibold text-muted-foreground">
              hari
            </span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {studiedToday
              ? "Sudah belajar hari ini."
              : "Belum ada sesi hari ini."}
          </p>
        </div>
        <span
          aria-hidden="true"
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 sm:size-12",
            streak > 0 ? "text-amber-500" : "text-amber-500/40"
          )}
        >
          <Flame className="size-5 sm:size-6" />
        </span>
      </div>

      <TodayPlanWidget />
    </section>
  )
}