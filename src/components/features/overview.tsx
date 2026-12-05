"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import {
  BookOpen,
  Clock,
  Flame,
  NotebookPen,
  Target as TargetIcon,
  TrendingUp,
  Trophy,
} from "lucide-react"
import {
  STORAGE_KEYS,
  SUBTES,
  TOTAL_MATERI,
} from "@/lib/constants"
import {
  DEFAULT_ERRORS,
  DEFAULT_TARGET,
  DEFAULT_TIMER,
  DEFAULT_TRYOUT,
  type ChecklistProgress,
  type ErrorState,
  type TargetState,
  type TimerStats,
  type TryoutEntry,
  type TryoutState,
} from "@/lib/types"
import {
  DATE_KEY_MAX,
  DATE_KEY_MIN,
  formatDateId,
  isDateWithin,
  localDateKey,
  parseDateKey,
  parseTargetScore,
} from "@/lib/utils"
import { useLocalStorageState } from "@/lib/use-local-storage"
import { activeStreak } from "@/lib/streak"
import {
  normalizeChecklistProgress,
  normalizeErrorState,
  normalizeTargetState,
  normalizeTimerStats,
  normalizeTryoutState,
} from "@/lib/normalize"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { PageHeader } from "@/components/ui/page-header"

const DEFAULT_CHECKLIST: ChecklistProgress = {}

function go(route: string) {
  if (typeof window === "undefined") return
  window.location.hash = `#${route}`
}

export function Overview() {
  const [checklist] = useLocalStorageState<ChecklistProgress>(
    STORAGE_KEYS.checklist,
    DEFAULT_CHECKLIST,
    normalizeChecklistProgress
  )
  const [tryout] = useLocalStorageState<TryoutState>(
    STORAGE_KEYS.tryout,
    DEFAULT_TRYOUT,
    normalizeTryoutState
  )
  const [timer] = useLocalStorageState<TimerStats>(
    STORAGE_KEYS.timer,
    DEFAULT_TIMER,
    normalizeTimerStats
  )
  const [target] = useLocalStorageState<TargetState>(
    STORAGE_KEYS.target,
    DEFAULT_TARGET,
    normalizeTargetState
  )
  const [errors] = useLocalStorageState<ErrorState>(
    STORAGE_KEYS.errors,
    DEFAULT_ERRORS,
    normalizeErrorState
  )

  const [nowMs, setNowMs] = useState<number | null>(null)

  useEffect(() => {
    const update = () => setNowMs(Date.now())
    update()
    const onVisibility = () => {
      if (document.visibilityState === "visible") update()
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])

  const todayKey = nowMs === null ? null : localDateKey(new Date(nowMs))

  const perSubtest = useMemo(() => {
    return SUBTES.map((subtes) => {
      const progress = checklist[subtes.id] ?? {}
      const total = subtes.items.length
      let paham = 0
      let sedang = 0
      for (let i = 0; i < total; i++) {
        if (progress[i] === "paham") paham++
        else if (progress[i] === "sedang") sedang++
      }
      return { subtes, paham, sedang, belum: total - paham - sedang, total }
    })
  }, [checklist])

  const totalPaham = perSubtest.reduce((sum, s) => sum + s.paham, 0)
  const totalProgressPct = TOTAL_MATERI > 0 ? (totalPaham / TOTAL_MATERI) * 100 : 0
  const studiedToday =
    todayKey !== null && (timer.dailyMinutes?.[todayKey] ?? 0) > 0
  const streak = activeStreak(timer, todayKey)

  const sortedTryouts = useMemo(
    () => [...(tryout.entries ?? [])].sort((a, b) => b.date.localeCompare(a.date)),
    [tryout.entries]
  )
  const lastTryout = sortedTryouts[0] ?? null

  const targetScoreNum = useMemo(
    () => parseTargetScore(target.skorAman),
    [target.skorAman]
  )

  const daysRemaining = useMemo(() => {
    if (
      nowMs === null ||
      !isDateWithin(target.targetDate, DATE_KEY_MIN, DATE_KEY_MAX)
    ) {
      return null
    }
    const targetDate = parseDateKey(target.targetDate)
    if (!targetDate) return null
    const now = new Date(nowMs)
    now.setHours(0, 0, 0, 0)
    targetDate.setHours(0, 0, 0, 0)
    return Math.round(
      (targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    )
  }, [target.targetDate, nowMs])

  const lastTryoutDaysAgo = useMemo(() => {
    if (
      !lastTryout ||
      nowMs === null ||
      !isDateWithin(lastTryout.date, DATE_KEY_MIN, DATE_KEY_MAX)
    ) {
      return null
    }
    const tryoutDate = parseDateKey(lastTryout.date)
    if (!tryoutDate) return null
    const now = new Date(nowMs)
    now.setHours(0, 0, 0, 0)
    tryoutDate.setHours(0, 0, 0, 0)
    return Math.round(
      (now.getTime() - tryoutDate.getTime()) / (1000 * 60 * 60 * 24)
    )
  }, [lastTryout, nowMs])

  const weakest = useMemo(() => {
    const sorted = [...perSubtest].sort(
      (a, b) => a.paham / a.total - b.paham / b.total
    )
    const w = sorted[0]
    return w && w.paham < w.total ? w : null
  }, [perSubtest])

  const headline = useMemo(() => {
    if (daysRemaining == null) {
      return "Atur target PTN dulu supaya hitungan mundur mulai jalan."
    }
    if (daysRemaining < 0) {
      return "Tanggal targetmu sudah lewat. Perbarui target atau evaluasi kesiapanmu."
    }
    if (!studiedToday) {
      return "Mulai streak hari ini — satu sesi 25 menit sudah cukup."
    }
    if (totalPaham === 0) {
      return "Pilih satu subtes, tandai item pertamamu, dan mulai dari situ."
    }
    if (lastTryoutDaysAgo != null && lastTryoutDaysAgo > 7) {
      return `Sudah ${lastTryoutDaysAgo} hari tanpa tryout. Jadwalkan satu sebelum akhir minggu.`
    }
    if (weakest) {
      return `${weakest.subtes.singkat} baru ${weakest.paham} dari ${weakest.total} item. Sisihkan 20 menit untuk ${weakest.subtes.nama.toLowerCase()}.`
    }
    return "Progresmu jalan. Jaga ritme dengan satu sesi pendek hari ini."
  }, [daysRemaining, studiedToday, totalPaham, lastTryoutDaysAgo, weakest])

  const deltaText = useMemo(() => {
    if (targetScoreNum == null || !lastTryout) return ""
    const delta = lastTryout.score - targetScoreNum
    return delta >= 0
      ? `${delta} poin di atas target`
      : `${Math.abs(delta)} poin di bawah target`
  }, [targetScoreNum, lastTryout])

  const recentActivity = useMemo(() => {
    type Item = {
      id: string
      kind: "tryout" | "error"
      title: string
      meta: string
      date: string
      href: string
    }
    const items: Item[] = []
    sortedTryouts.slice(0, 3).forEach((t) => {
      items.push({
        id: `tryout-${t.id}`,
        kind: "tryout",
        title: `${t.subtes} · ${t.platform}`,
        meta: `Skor ${t.score}`,
        date: t.date,
        href: "#tryout",
      })
    })
    const sortedErrors = [...(errors.entries ?? [])].sort((a, b) =>
      b.date.localeCompare(a.date)
    )
    sortedErrors.slice(0, 2).forEach((e) => {
      items.push({
        id: `error-${e.id}`,
        kind: "error",
        title: e.topik,
        meta: e.alasan,
        date: e.date,
        href: "#catatan",
      })
    })
    return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  }, [sortedTryouts, errors.entries])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ringkasan progres"
        description={headline}
        actions={
          <Button variant="primary" onClick={() => go("timer")}>
            <Flame aria-hidden="true" className="size-4" />
            Start lock in!
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          icon={<BookOpen className="size-4" />}
          label="Progres materi"
          value={`${totalPaham}/${TOTAL_MATERI}`}
          hint={`${Math.round(totalProgressPct)}% item berstatus paham`}
          progress={totalProgressPct}
        />
        <MetricCard
          icon={<Flame className="size-4" />}
          label="Streak belajar"
          value={`${streak} hari`}
          hint={studiedToday ? "Sudah belajar hari ini" : "Belum belajar hari ini"}
        />
        <MetricCard
          icon={<Trophy className="size-4" />}
          label="Tryout terakhir"
          value={lastTryout ? String(lastTryout.score) : "—"}
          hint={
            lastTryout
              ? `${formatDateId(lastTryout.date)}${deltaText ? ` · ${deltaText}` : ""}`
              : "Belum ada tryout"
          }
        />
        <MetricCard
          icon={<TargetIcon className="size-4" />}
          label="Menuju SNBT"
          value={daysRemaining != null ? `${Math.max(0, daysRemaining)} hari` : "—"}
          hint={
            target.jurusan && target.kampus
              ? `${target.jurusan} · ${target.kampus}`
              : "Atur target di halaman PTN"
          }
        />
      </div>

      <Card className="p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-foreground">Tren skor tryout</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {targetScoreNum != null
              ? `Dibandingkan dengan target skor amanmu (${targetScoreNum}).`
              : "Tetapkan target skor aman di halaman PTN supaya garis pembanding muncul."}
          </p>
        </div>
        <div className="mt-4">
          <TryoutChart entries={sortedTryouts} targetScore={targetScoreNum} />
        </div>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-bold text-foreground">
          Progres per subtes
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {perSubtest.map((s) => (
            <SubtestCard key={s.subtes.id} data={s} />
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-border p-5 sm:p-6">
          <h2 className="text-lg font-bold text-foreground">Aktivitas terbaru</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Jejak belajar lima terakhir, dari tryout dan catatan soal salah.
          </p>
        </div>
        {recentActivity.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={<Clock aria-hidden="true" className="size-5" />}
              title="Belum ada aktivitas"
              description="Catat tryout atau soal salah pertamamu supaya riwayat mulai terisi."
            />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {recentActivity.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="flex items-center gap-3 p-5 hover:bg-background sm:px-6"
                >
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary"
                    aria-hidden="true"
                  >
                    {item.kind === "tryout" ? (
                      <Trophy className="size-4" />
                    ) : (
                      <NotebookPen className="size-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.meta} · {formatDateId(item.date)}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-primary">Lihat</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function MetricCard({
  icon,
  label,
  value,
  hint,
  progress,
}: {
  icon: ReactNode
  label: string
  value: string
  hint?: string
  progress?: number
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <span
          className="flex size-8 items-center justify-center rounded-sm bg-primary-soft text-primary"
          aria-hidden="true"
        >
          {icon}
        </span>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      </div>
      <p className="mt-3 text-2xl font-bold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs leading-5 text-muted-foreground">{hint}</p>}
      {progress != null && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
    </Card>
  )
}

function SubtestCard({
  data,
}: {
  data: {
    subtes: (typeof SUBTES)[number]
    paham: number
    sedang: number
    belum: number
    total: number
  }
}) {
  const pctPaham = (data.paham / data.total) * 100
  const pctSedang = (data.sedang / data.total) * 100
  return (
    <button
      type="button"
      onClick={() => go("materi")}
      className="w-full min-w-0 text-left"
      aria-label={`Buka progres materi ${data.subtes.nama}: ${data.paham} paham, ${data.sedang} sedang, ${data.belum} belum`}
    >
      <Card className="p-4 transition hover:border-primary">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">{data.subtes.singkat}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {data.subtes.nama}
            </p>
          </div>
          <Badge variant="tertiary">
            {data.subtes.grup === "Tes Potensi Skolastik" ? "TPS" : "Literasi"}
          </Badge>
        </div>
        <div
          className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={`${data.paham} paham, ${data.sedang} sedang, ${data.belum} belum dari ${data.total} item`}
        >
          <div className="h-full bg-primary" style={{ width: `${pctPaham}%` }} />
          <div className="h-full bg-primary/40" style={{ width: `${pctSedang}%` }} />
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          <span className="font-semibold text-foreground">{data.paham}</span> paham
          {" · "}
          <span className="font-semibold text-foreground">{data.sedang}</span> sedang
          {" · "}
          <span className="font-semibold text-foreground">{data.belum}</span> belum
        </p>
      </Card>
    </button>
  )
}

function TryoutChart({
  entries,
  targetScore,
}: {
  entries: TryoutEntry[]
  targetScore: number | null
}) {
  const byDate = useMemo(() => {
    const map = new Map<string, number>()
    entries.forEach((e) => {
      map.set(e.date, (map.get(e.date) ?? 0) + e.score)
    })
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
  }, [entries])

  if (byDate.length < 2) {
    return (
      <EmptyState
        icon={<TrendingUp aria-hidden="true" className="size-5" />}
        title={
          entries.length === 0
            ? "Belum ada skor tryout"
            : "Butuh minimal 2 titik data"
        }
        description={
          entries.length === 0
            ? "Catat satu tryout pertamamu supaya grafik tren mulai terbentuk."
            : "Catat satu tryout lagi supaya pergerakan skor bisa dilihat."
        }
        action={
          <Button variant="primary" onClick={() => go("tryout")}>
            Catat tryout
          </Button>
        }
      />
    )
  }

  const width = 640
  const height = 220
  const padding = { top: 20, right: 24, bottom: 32, left: 44 }
  const innerW = width - padding.left - padding.right
  const innerH = height - padding.top - padding.bottom

  const values = byDate.map(([, v]) => v)
  const allValues = targetScore != null ? [...values, targetScore] : values
  const dataMax = Math.max(...allValues)
  const dataMin = Math.min(...allValues)
  const extraPad = Math.max((dataMax - dataMin) * 0.15, 20)
  const yMax = Math.ceil(dataMax + extraPad)
  const yMin = Math.max(0, Math.floor(dataMin - extraPad))

  const points = byDate.map(([date, score], i) => ({
    date,
    score,
    x: padding.left + (i / (byDate.length - 1)) * innerW,
    y: padding.top + (1 - (score - yMin) / (yMax - yMin)) * innerH,
  }))

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ")

  const targetY =
    targetScore != null
      ? padding.top + (1 - (targetScore - yMin) / (yMax - yMin)) * innerH
      : null

  const gridLevels = [0, 0.25, 0.5, 0.75, 1]
  const yLabels = gridLevels.map((t) =>
    Math.round(yMax - t * (yMax - yMin))
  )

  const labelIndices = Array.from(
    new Set([0, Math.floor(points.length / 2), points.length - 1])
  )

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Grafik tren skor tryout dari ${formatDateId(points[0].date)} sampai ${formatDateId(points[points.length - 1].date)}`}
        className="w-full text-primary"
      >
        {gridLevels.map((t, i) => {
          const y = padding.top + t * innerH
          return (
            <g key={i}>
              <line
                x1={padding.left}
                x2={padding.left + innerW}
                y1={y}
                y2={y}
                className="stroke-border"
                strokeWidth={1}
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-muted-foreground text-[10px]"
              >
                {yLabels[i]}
              </text>
            </g>
          )
        })}

        {targetY != null && (
          <g>
            <line
              x1={padding.left}
              x2={padding.left + innerW}
              y1={targetY}
              y2={targetY}
              className="stroke-destructive-strong"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <text
              x={padding.left + innerW}
              y={targetY - 6}
              textAnchor="end"
              className="fill-destructive-strong text-[10px] font-semibold"
            >
              Target {targetScore}
            </text>
          </g>
        )}

        <path
          d={pathD}
          fill="none"
          className="stroke-primary"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {points.map((p) => (
          <circle key={p.date} cx={p.x} cy={p.y} r={4} className="fill-primary">
            <title>{`${formatDateId(p.date)}: ${p.score}`}</title>
          </circle>
        ))}

        {labelIndices.map((idx) => (
          <text
            key={idx}
            x={points[idx].x}
            y={height - 10}
            textAnchor="middle"
            className="fill-muted-foreground text-[10px]"
          >
            {formatDateId(points[idx].date)}
          </text>
        ))}
      </svg>
      <p className="text-xs leading-5 text-muted-foreground">
        Skor total per tanggal tryout. Garis putus-putus = target skor aman.
      </p>
    </div>
  )
}