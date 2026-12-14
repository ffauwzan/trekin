"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/ui/page-header"
import { StudyTimer } from "@/components/features/study-timer"
import { Card } from "@/components/ui/card"
import { STORAGE_KEYS } from "@/lib/constants"
import { localDateKey } from "@/lib/utils"

type PlanItem = {
  id: string
  date: string
  startTime: string
  endTime: string
  title: string
  isCompleted: boolean
}

function readTodayPlan(): PlanItem[] {
  if (typeof window === "undefined") return []
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.weeklyPlan)
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return []
    }
    const todayTasks = (parsed as Record<string, unknown>)[localDateKey()]
    if (!Array.isArray(todayTasks)) return []
    return todayTasks.filter(
      (t): t is PlanItem =>
        Boolean(t) &&
        typeof t === "object" &&
        typeof (t as Record<string, unknown>).id === "string"
    )
  } catch {
    return []
  }
}

export function TodayPage() {
  const [tasks, setTasks] = useState<PlanItem[]>([])

  useEffect(() => {
    setTasks(readTodayPlan())
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.weeklyPlan) setTasks(readTodayPlan())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const completed = tasks.filter((task) => task.isCompleted).length

  return (
    <div className="space-y-3 sm:space-y-4">
      <PageHeader
        title="Today's Focus"
        description="Selesaikan misi belajar hari ini dan jaga ritme fokus dengan timer."
      />
      <Card className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-primary">
              Rencana Hari Ini
            </p>
            <h2 className="mt-1 text-lg font-bold text-balance text-foreground">
              {completed} dari {tasks.length} misi selesai
            </h2>
          </div>
        </div>
        {tasks.length === 0 ? (
          <p className="mt-3 text-pretty text-sm text-muted-foreground">
            Belum ada jadwal untuk hari ini. Susun jadwal di Rencana Belajar.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {tasks.slice(0, 5).map((task) => (
              <li key={task.id} className="flex items-center gap-3 rounded-lg bg-background px-3 py-2">
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {task.startTime}
                </span>
                <span
                  className={cn(
                    "truncate text-sm font-medium",
                    task.isCompleted
                      ? "line-through text-muted-foreground"
                      : "text-foreground"
                  )}
                >
                  {task.title}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <StudyTimer />
    </div>
  )
}

export default TodayPage
