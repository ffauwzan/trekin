"use client"

import { useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { Alasan } from "@/lib/constants"
import type { DashboardData } from "@/lib/dashboard-data"
import { formatDateId } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"

const SUBTES_SERIES = [
  { id: "pu", label: "PU", color: "var(--color-chart-pu)" },
  { id: "ppu", label: "PPU", color: "var(--color-chart-ppu)" },
  { id: "pbm", label: "PBM", color: "var(--color-chart-pbm)" },
  { id: "pk", label: "PK", color: "var(--color-chart-pk)" },
  { id: "lbi", label: "LBI", color: "var(--color-chart-lbi)" },
  { id: "lbe", label: "LBE", color: "var(--color-chart-lbe)" },
  { id: "pm", label: "PM", color: "var(--color-chart-pm)" },
] as const

const ERROR_COLORS: Record<Alasan, string> = {
  "Kurang teliti": "var(--color-chart-teliti)",
  "Lupa rumus": "var(--color-chart-rumus)",
  "Kehabisan waktu": "var(--color-chart-waktu)",
}

const ERROR_TIPS: Record<Alasan, string> = {
  "Kurang teliti": "Sisihkan 1 hingga 2 menit di akhir untuk cek ulang jawaban.",
  "Lupa rumus": "Kumpulkan rumus yang sering terlewat ke catatan ringkas.",
  "Kehabisan waktu":
    "Latih batas waktu per soal dan tandai soal sulit lebih awal.",
}

function EmptyChartState({
  title,
  description,
  href,
  ctaLabel,
}: {
  title: string
  description: string
  href: string
  ctaLabel: string
}) {
  return (
    <div className="mt-4 rounded-lg border border-dashed border-input bg-background p-4">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <a
        href={href}
        className="mt-3 inline-flex h-12 items-center rounded-md bg-primary-soft px-4 text-sm font-bold text-primary transition-colors hover:bg-primary-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {ctaLabel}
      </a>
    </div>
  )
}

type RadarRow = {
  singkat: string
  nama: string
  skor: number
  hasData: boolean
  count: number
  target?: number
}

function RadarTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: RadarRow }>
}) {
  const row = payload?.[0]?.payload
  if (!active || !row) return null

  return (
    <div className="rounded-md border border-border bg-surface p-3 shadow-card">
      <p className="text-xs font-bold text-foreground">
        {row.singkat}: {row.nama}
      </p>
      <p className="mt-1 font-mono text-sm font-bold tabular-nums text-primary">
        {row.hasData ? `${row.skor} / 1000` : "Belum ada data tryout"}
      </p>
      <p className="text-xs text-muted-foreground">
        {row.hasData
          ? `Dari ${row.count} tryout`
          : "Titik di pusat karena subtes ini belum diisi"}
      </p>
      {row.target !== undefined ? (
        <p className="mt-1 text-xs font-semibold text-warning-strong">
          Target skor: {row.target}
        </p>
      ) : null}
    </div>
  )
}

export function SubtesRadarChart({ data }: { data: DashboardData }) {
  const [showTarget, setShowTarget] = useState(true)
  const hasTryout = data.tryout.length > 0
  const hasTarget = data.targetScore !== null

  const chartData: RadarRow[] = useMemo(
    () =>
      data.subtesScores.map((item) => ({
        singkat: item.singkat,
        nama: item.nama,
        skor: item.avgScore ?? 0,
        hasData: item.avgScore !== null,
        count: item.count,
        target:
          showTarget && data.targetScore !== null
            ? data.targetScore
            : undefined,
      })),
    [data.subtesScores, data.targetScore, showTarget]
  )

  return (
    <Card className="flex min-w-0 flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-foreground">
            Peta kekuatan 7 subtes
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Bandingkan rata-rata skor tiap subtes dengan target PTN kamu.
          </p>
        </div>
        {hasTarget ? (
          <button
            type="button"
            onClick={() => setShowTarget((prev) => !prev)}
            aria-pressed={showTarget}
            className="inline-flex h-12 shrink-0 items-center rounded-md border border-border bg-background px-4 text-xs font-bold text-foreground transition-colors hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {showTarget ? "Sembunyikan target" : "Tampilkan target"}
          </button>
        ) : null}
      </div>

      {!hasTryout ? (
        <EmptyChartState
          title="Belum ada data tryout"
          description="Catat minimal satu hasil tryout dulu biar peta skor 7 subtesmu muncul."
          href="#tryout"
          ctaLabel="Catat tryout"
        />
      ) : (
        <>
          <div className="mt-4 h-72 w-full min-w-0 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="72%"
                data={chartData}
              >
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis
                  dataKey="singkat"
                  tick={{
                    fill: "var(--color-foreground)",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 1000]}
                  tick={false}
                  axisLine={false}
                />
                {showTarget && hasTarget ? (
                  <Radar
                    name="Target PTN"
                    dataKey="target"
                    stroke="var(--color-warning-strong)"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    fill="var(--color-warning)"
                    fillOpacity={0.08}
                  />
                ) : null}
                <Radar
                  name="Rata-rata subtes"
                  dataKey="skor"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  fill="var(--color-primary)"
                  fillOpacity={0.22}
                />
                <Tooltip content={<RadarTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full bg-primary-strong"
                />
                Rata-rata subtes
              </span>
              {hasTarget && showTarget ? (
                <span className="inline-flex items-center gap-2 font-semibold text-warning-strong">
                  <span
                    aria-hidden="true"
                    className="h-0.5 w-4 border-t-2 border-dashed border-warning-strong"
                  />
                  Target ({data.targetScore})
                </span>
              ) : null}
            </div>
            {!hasTarget ? (
              <a
                href="#target"
                className="font-bold text-primary underline-offset-4 hover:underline"
              >
                Atur target skor
              </a>
            ) : null}
          </div>
        </>
      )}
    </Card>
  )
}

type DonutRow = {
  alasan: Alasan
  count: number
  pct: number
  color: string
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: DonutRow }>
}) {
  const row = payload?.[0]?.payload
  if (!active || !row) return null

  return (
    <div className="rounded-md border border-border bg-surface p-3 shadow-card">
      <p className="text-xs font-bold text-foreground">{row.alasan}</p>
      <p className="mt-1 text-sm font-bold tabular-nums text-foreground">
        {row.count} catatan ({row.pct}%)
      </p>
    </div>
  )
}

export function ErrorCategoryDonutChart({ data }: { data: DashboardData }) {
  const [selectedReason, setSelectedReason] = useState<Alasan | null>(null)
  const totalErrors = data.errorCount

  const chartData: DonutRow[] = useMemo(
    () =>
      data.errorBreakdown.map((item) => ({
        ...item,
        color: ERROR_COLORS[item.alasan],
      })),
    [data.errorBreakdown]
  )

  const nonZeroData = useMemo(
    () => chartData.filter((item) => item.count > 0),
    [chartData]
  )

  const activeItem =
    chartData.find((item) => item.alasan === selectedReason) ??
    [...chartData].sort((a, b) => b.count - a.count)[0]

  return (
    <Card className="flex min-w-0 flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-foreground">
            Pola kesalahan tryout
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Porsi penyebab salah dari catatan evaluasi soalmu.
          </p>
        </div>
        <Badge variant={totalErrors > 0 ? "primary" : "neutral"}>
          {totalErrors} catatan salah
        </Badge>
      </div>

      {totalErrors === 0 ? (
        <EmptyChartState
          title="Belum ada catatan salah"
          description="Catat soal yang sering meleset beserta alasannya biar ketahuan pola perbaikannya."
          href="#catatan"
          ctaLabel="Catat kesalahan"
        />
      ) : (
        <div className="mt-4 grid items-center gap-4 sm:grid-cols-[1fr_1.1fr]">
          <div className="relative h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZeroData}
                  dataKey="count"
                  nameKey="alasan"
                  cx="50%"
                  cy="50%"
                  innerRadius="64%"
                  outerRadius="90%"
                  paddingAngle={3}
                  stroke="var(--color-surface)"
                  strokeWidth={2}
                  onClick={(_sector, index) => {
                    const clicked = nonZeroData[index]
                    if (!clicked) return
                    setSelectedReason((prev) =>
                      prev === clicked.alasan ? null : clicked.alasan
                    )
                  }}
                >
                  {nonZeroData.map((item) => {
                    const isDimmed =
                      selectedReason !== null && selectedReason !== item.alasan
                    return (
                      <Cell
                        key={item.alasan}
                        fill={item.color}
                        fillOpacity={isDimmed ? 0.35 : 1}
                        className="cursor-pointer outline-none"
                      />
                    )
                  })}
                </Pie>
                <Tooltip content={<DonutTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span className="text-xl font-bold leading-none tabular-nums text-foreground">
                {activeItem ? `${activeItem.pct}%` : "0%"}
              </span>
              <span className="mt-1 max-w-[104px] text-[11px] font-semibold leading-tight text-muted-foreground">
                {activeItem ? activeItem.alasan : ""}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {chartData.map((item) => {
              const isSelected = selectedReason === item.alasan
              return (
                <button
                  key={item.alasan}
                  type="button"
                  onClick={() =>
                    setSelectedReason((prev) =>
                      prev === item.alasan ? null : item.alasan
                    )
                  }
                  aria-pressed={isSelected}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                    isSelected
                      ? "border-primary bg-primary-soft"
                      : "border-border bg-background hover:bg-surface"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-sm font-semibold text-foreground">
                      {item.alasan}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-muted-foreground">
                    {item.count} ({item.pct}%)
                  </span>
                </button>
              )
            })}

            {activeItem ? (
              <p className="mt-1 rounded-md bg-background p-3 text-xs leading-5 text-muted-foreground">
                <span className="font-bold text-foreground">
                  Saran buat &ldquo;{activeItem.alasan}&rdquo;:
                </span>{" "}
                {ERROR_TIPS[activeItem.alasan]}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </Card>
  )
}

function StudyStackTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: ReadonlyArray<{
    name?: string
    value?: number
    color?: string
  }>
  label?: string
}) {
  if (!active || !payload || payload.length === 0) return null
  const nonZero = payload.filter((entry) => (entry.value ?? 0) > 0)
  const total = nonZero.reduce((sum, entry) => sum + (entry.value ?? 0), 0)

  return (
    <div className="rounded-md border border-border bg-surface p-3 shadow-card">
      <p className="text-xs font-bold text-foreground">
        {label}: {total} menit
      </p>
      {nonZero.length > 0 ? (
        <ul className="mt-1.5 space-y-1">
          {nonZero.map((entry) => (
            <li
              key={entry.name}
              className="flex items-center justify-between gap-4 text-xs"
            >
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                {entry.name}
              </span>
              <span className="font-bold tabular-nums text-foreground">
                {entry.value} mnt
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-xs text-muted-foreground">Belum ada sesi</p>
      )}
    </div>
  )
}

export function StudyDurationStackedBarChart({
  data,
}: {
  data: DashboardData
}) {
  const [selectedSubtes, setSelectedSubtes] = useState<string>("all")

  const total7Days = data.study7Days.reduce((sum, day) => sum + day.total, 0)
  const hasUncategorized = data.study7Days.some((day) => day.umum > 0)

  const visibleSeries =
    selectedSubtes === "all"
      ? SUBTES_SERIES
      : SUBTES_SERIES.filter((series) => series.id === selectedSubtes)

  return (
    <Card className="flex min-w-0 flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-foreground">
            Waktu belajar 7 hari terakhir
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Total menit belajar per subtes dari sesi timer kamu.
          </p>
        </div>
        <Badge variant={total7Days > 0 ? "success" : "neutral"}>
          {total7Days} menit
        </Badge>
      </div>

      {total7Days === 0 ? (
        <EmptyChartState
          title="Belum ada waktu belajar 7 hari ini"
          description="Jalankan satu sesi fokus di Timer Belajar untuk mulai merekam progresmu."
          href="#timer"
          ctaLabel="Buka Timer Belajar"
        />
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubtes("all")}
              aria-pressed={selectedSubtes === "all"}
              className={`inline-flex min-h-11 items-center rounded-md border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:h-12 sm:px-3.5 ${
                selectedSubtes === "all"
                  ? "border-primary-strong bg-primary-strong text-white"
                  : "border-border bg-background text-foreground hover:bg-primary-soft"
              }`}
            >
              Semua
            </button>
            {SUBTES_SERIES.map((series) => {
              const active = selectedSubtes === series.id
              return (
                <button
                  key={series.id}
                  type="button"
                  onClick={() =>
                    setSelectedSubtes((prev) =>
                      prev === series.id ? "all" : series.id
                    )
                  }
                  aria-pressed={active}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:h-12 sm:px-3 ${
                    active
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-background text-foreground hover:bg-surface"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: series.color }}
                  />
                  {series.label}
                </button>
              )
            })}
          </div>

          <div className="mt-4 h-64 w-full min-w-0 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.study7Days}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  stroke="var(--color-border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--color-border)" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <Tooltip
                  cursor={{ fill: "var(--color-background)", opacity: 0.6 }}
                  content={<StudyStackTooltip />}
                />
                {visibleSeries.map((series) => (
                  <Bar
                    key={series.id}
                    dataKey={series.id}
                    name={series.label}
                    stackId="study"
                    fill={series.color}
                    radius={[0, 0, 0, 0]}
                    maxBarSize={36}
                  />
                ))}
                {selectedSubtes === "all" && hasUncategorized ? (
                  <Bar
                    dataKey="umum"
                    name="Tanpa label subtes"
                    stackId="study"
                    fill="var(--color-muted)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </Card>
  )
}

export function TryoutTargetBulletChart({ data }: { data: DashboardData }) {
  const [mode, setMode] = useState<"latest" | "overall">("latest")
  const hasTryout = data.tryout.length > 0

  const activeScore =
    mode === "latest" ? data.latestTryoutDateAvg : data.averageTryout
  const targetScore = data.targetScore
  const isInvalidTarget =
    data.targetScoreRaw !== null && data.targetScore === null

  const chartData = useMemo(
    () => [
      {
        label: mode === "latest" ? "Tryout terakhir" : "Rata-rata semua",
        fullScale: 1000,
        score: activeScore ?? 0,
      },
    ],
    [activeScore, mode]
  )

  const gap =
    activeScore !== null && targetScore !== null
      ? Math.round((activeScore - targetScore) * 10) / 10
      : null

  return (
    <Card className="flex min-w-0 flex-col p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-foreground">
            Skor tryout vs target PTN
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.latestTryout
              ? `Tryout terakhir ${formatDateId(data.latestTryout.date)} (${data.latestTryoutDateCount} subtes).`
              : "Bandingkan rata-rata skor tryout terakhir dengan target PTN."}
          </p>
        </div>
        {hasTryout ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("latest")}
              aria-pressed={mode === "latest"}
              className={`inline-flex h-12 items-center rounded-md border px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                mode === "latest"
                  ? "border-primary-strong bg-primary-strong text-white"
                  : "border-border bg-background text-foreground hover:bg-primary-soft"
              }`}
            >
              Tryout terakhir
            </button>
            <button
              type="button"
              onClick={() => setMode("overall")}
              aria-pressed={mode === "overall"}
              className={`inline-flex h-12 items-center rounded-md border px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                mode === "overall"
                  ? "border-primary-strong bg-primary-strong text-white"
                  : "border-border bg-background text-foreground hover:bg-primary-soft"
              }`}
            >
              Semua tryout
            </button>
          </div>
        ) : null}
      </div>

      {!hasTryout ? (
        <EmptyChartState
          title="Belum ada data tryout untuk dibandingkan"
          description="Catat skor tryout dan isi skor aman di Target PTN untuk melihat jarak menuju target."
          href="#tryout"
          ctaLabel="Catat skor tryout"
        />
      ) : (
        <>
          <div className="mt-5 h-32 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 28, right: 28, left: 8, bottom: 0 }}
                barGap={-28}
              >
                <XAxis
                  type="number"
                  domain={[0, 1000]}
                  ticks={[0, 250, 500, 750, 1000]}
                  tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--color-border)" }}
                  tickLine={false}
                />
                <YAxis type="category" dataKey="label" hide />
                <Bar
                  dataKey="fullScale"
                  fill="var(--color-progress-track)"
                  barSize={28}
                  radius={[8, 8, 8, 8]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="score"
                  name="Skor kamu"
                  fill={
                    gap !== null && gap >= 0
                      ? "var(--color-success)"
                      : "var(--color-primary-strong)"
                  }
                  barSize={16}
                  radius={[6, 6, 6, 6]}
                />
                {targetScore !== null ? (
                  <ReferenceLine
                    x={targetScore}
                    stroke="var(--color-warning-strong)"
                    strokeWidth={3}
                    label={{
                      value: `Target ${targetScore}`,
                      position: "top",
                      fill: "var(--color-warning-strong)",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md bg-background p-3">
              <p className="text-xs font-medium text-muted-foreground">
                {mode === "latest" ? "Tryout terakhir" : "Rata-rata semua"}
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-foreground">
                {activeScore ?? "-"}
                <span className="font-sans text-xs font-medium text-muted-foreground">
                  {" "}
                  / 1000
                </span>
              </p>
            </div>
            <div className="rounded-md bg-background p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Target PTN
              </p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-foreground">
                {targetScore !== null
                  ? targetScore
                  : isInvalidTarget
                    ? "Di luar skala"
                    : "Belum diisi"}
              </p>
              {isInvalidTarget ? (
                <p className="text-[11px] text-warning-strong">
                  Gunakan angka 1 sampai 1000
                </p>
              ) : targetScore !== null ? (
                <p className="text-[11px] text-muted-foreground">
                  Skala 0 sampai 1000
                </p>
              ) : null}
            </div>
            <div className="rounded-md bg-background p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Jarak ke target
              </p>
              {gap !== null ? (
                <p
                  className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                    gap >= 0 ? "text-success-strong" : "text-warning-strong"
                  }`}
                >
                  {gap >= 0 ? `+${gap} poin` : `${gap} poin`}
                </p>
              ) : (
                <a
                  href="#target"
                  className="mt-1 inline-block text-sm font-bold text-primary underline-offset-4 hover:underline"
                >
                  Atur skor aman
                </a>
              )}
            </div>
          </div>
        </>
      )}
    </Card>
  )
}