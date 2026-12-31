"use client"

import { useMemo, useState, type ReactNode } from "react"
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
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { Alasan } from "@/core/config/constants"
import type {
  DailySubtesStudyPoint,
  ErrorCategoryStat,
  SubtesScorePoint,
} from "@/features/overview/domain/usecases/dashboard-data"
import { cn } from "@/core/usecases/utils"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"

const SUBTES_SERIES = [
  { id: "pu", label: "PU", color: "var(--color-chart-pu)" },
  { id: "ppu", label: "PPU", color: "var(--color-chart-ppu)" },
  { id: "pbm", label: "PBM", color: "var(--color-chart-pbm)" },
  { id: "pk", label: "PK", color: "var(--color-chart-pk)" },
  { id: "lbi", label: "LIP", color: "var(--color-chart-lbi)" },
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

function ChartLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {children}
    </a>
  )
}

function ChartEmpty({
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
    <EmptyState
      className="mt-4 border-0 bg-transparent px-0 py-8"
      title={title}
      description={description}
      action={<ChartLink href={href}>{ctaLabel}</ChartLink>}
    />
  )
}

function ChartHeader({
  title,
  description,
  aside,
}: {
  title: string
  description: string
  aside?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="mt-0.5 text-sm leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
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
      <p className="text-xs font-semibold text-foreground">
        {row.singkat}: {row.nama}
      </p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-foreground">
        {row.hasData ? `${row.skor} / 1000` : "Belum ada data tryout"}
      </p>
      <p className="text-xs text-muted-foreground">
        {row.hasData
          ? `Dari ${row.count} tryout`
          : "Titik di pusat karena subtes ini belum diisi"}
      </p>
      {row.target !== undefined ? (
        <p className="mt-1 text-xs font-medium text-warning-strong">
          Target skor: {row.target}
        </p>
      ) : null}
    </div>
  )
}

export function SubtesRadarChart({
  rows,
  targetScore,
}: {
  rows: SubtesScorePoint[]
  targetScore: number | null
}) {
  const [showTarget, setShowTarget] = useState(true)
  const hasData = rows.some((row) => row.avgScore !== null)
  const hasTarget = targetScore !== null

  const chartData: RadarRow[] = useMemo(
    () =>
      rows.map((item) => ({
        singkat: item.singkat,
        nama: item.nama,
        skor: item.avgScore ?? 0,
        hasData: item.avgScore !== null,
        count: item.count,
        target:
          showTarget && targetScore !== null ? targetScore : undefined,
      })),
    [rows, targetScore, showTarget]
  )

  return (
    <Card className="flex min-w-0 flex-col p-3.5 sm:p-4">
      <ChartHeader
        title="Peta kekuatan 7 subtes"
        description="Rata-rata skor tiap subtes dibanding target PTN kamu."
      />

      {!hasData ? (
        <ChartEmpty
          title="Belum ada data tryout"
          description="Catat minimal satu hasil tryout dulu biar peta skor 7 subtesmu muncul."
          href="#tryout"
          ctaLabel="Catat tryout"
        />
      ) : (
        <>
          <div className="mt-3 h-60 w-full min-w-0 touch-pan-y select-none sm:mt-4 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="68%"
                margin={{ top: 8, right: 16, bottom: 8, left: 16 }}
                data={chartData}
              >
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis
                  dataKey="singkat"
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 11,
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
                    stroke="var(--color-warning)"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    fill="transparent"
                    isAnimationActive={false}
                  />
                ) : null}
                <Radar
                  name="Rata-rata subtes"
                  dataKey="skor"
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                  fill="var(--color-primary)"
                  fillOpacity={0.12}
                  dot={{ r: 3, fill: "var(--color-primary)" }}
                  activeDot={{ r: 5 }}
                />
                <Tooltip
                  content={<RadarTooltip />}
                  wrapperStyle={{ zIndex: 20, pointerEvents: "none" }}
                  allowEscapeViewBox={{ x: false, y: false }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border pt-2 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 py-1.5">
              <span className="inline-flex items-center gap-2 font-medium text-foreground">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-primary"
                />
                Rata-rata subtes
              </span>
              {hasTarget && showTarget ? (
                <span className="inline-flex items-center gap-2 font-medium text-warning-strong">
                  <span
                    aria-hidden="true"
                    className="h-0 w-4 border-t-2 border-dashed border-warning"
                  />
                  Target ({targetScore})
                </span>
              ) : null}
            </div>
            {!hasTarget ? (
              <a
                href="#catatan"
                className="-mr-2 inline-flex min-h-11 items-center px-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Atur target skor
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setShowTarget((prev) => !prev)}
                aria-pressed={showTarget}
                className="-mr-2 inline-flex min-h-11 items-center rounded-md px-2 text-xs font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {showTarget ? "Sembunyikan target" : "Tampilkan target"}
              </button>
            )}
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
      <p className="text-xs font-semibold text-foreground">{row.alasan}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-foreground">
        {row.count} catatan ({row.pct}%)
      </p>
    </div>
  )
}

export function ErrorCategoryDonutChart({
  breakdown,
  totalErrors,
}: {
  breakdown: ErrorCategoryStat[]
  totalErrors: number
}) {
  const [selectedReason, setSelectedReason] = useState<Alasan | null>(null)

  const chartData: DonutRow[] = useMemo(
    () =>
      breakdown.map((item) => ({
        ...item,
        color: ERROR_COLORS[item.alasan],
      })),
    [breakdown]
  )

  const nonZeroData = useMemo(
    () => chartData.filter((item) => item.count > 0),
    [chartData]
  )

  const activeItem =
    chartData.find((item) => item.alasan === selectedReason) ??
    [...chartData].sort((a, b) => b.count - a.count)[0]

  return (
    <Card className="flex min-w-0 flex-col p-3.5 sm:p-4">
      <ChartHeader
        title="Pola kesalahan tryout"
        description="Porsi penyebab salah dari catatan evaluasi soalmu."
        aside={
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {totalErrors} catatan
          </span>
        }
      />

      {totalErrors === 0 ? (
        <ChartEmpty
          title="Belum ada catatan salah"
          description="Catat soal yang sering meleset beserta alasannya agar dapat dipelajari."
          href="#catatan"
          ctaLabel="Catat kesalahan"
        />
      ) : (
        <div className="mt-3 grid items-center gap-4 sm:mt-4 sm:grid-cols-[1fr_1.1fr]">
          <div className="relative h-52 w-full min-w-0 touch-pan-y select-none sm:h-56">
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
                  paddingAngle={2}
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
                <Tooltip
                  content={<DonutTooltip />}
                  wrapperStyle={{ zIndex: 20, pointerEvents: "none" }}
                  allowEscapeViewBox={{ x: false, y: false }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span className="text-lg font-semibold leading-none tabular-nums text-foreground sm:text-xl">
                {activeItem ? `${activeItem.pct}%` : "0%"}
              </span>
              <span className="mt-1 max-w-[112px] text-xs font-medium leading-tight text-muted-foreground">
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
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isSelected
                      ? "bg-primary-soft"
                      : "hover:bg-background active:bg-background"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-sm font-medium text-foreground">
                      {item.alasan}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                    {item.count} ({item.pct}%)
                  </span>
                </button>
              )
            })}

            {activeItem ? (
              <p className="mt-1 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
                <span className="font-semibold text-foreground">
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
      <p className="text-xs font-semibold text-foreground">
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
              <span className="font-semibold tabular-nums text-foreground">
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

export function StudyDurationBarChart({
  days,
}: {
  days: DailySubtesStudyPoint[]
}) {
  const [selectedDayLabel, setSelectedDayLabel] = useState<string | null>(null)
  const total7Days = days.reduce((sum, day) => sum + day.total, 0)
  const hasUncategorized = days.some((day) => day.umum > 0)
  const presentSeries = SUBTES_SERIES.filter((series) =>
    days.some((day) => day[series.id] > 0)
  )

  const selectedDay = useMemo(
    () =>
      selectedDayLabel
        ? days.find((day) => day.label === selectedDayLabel) ?? null
        : null,
    [days, selectedDayLabel]
  )

  const selectedDayBreakdown = useMemo(() => {
    if (!selectedDay) return []
    const items: { id: string; label: string; color: string; minutes: number }[] =
      SUBTES_SERIES.filter((s) => selectedDay[s.id] > 0).map(
        (s) => ({
          id: s.id,
          label: s.label,
          color: s.color,
          minutes: selectedDay[s.id],
        })
      )
    if (selectedDay.umum > 0) {
      items.push({
        id: "umum",
        label: "Lainnya",
        color: "var(--color-chart-lain)",
        minutes: selectedDay.umum,
      })
    }
    return items
  }, [selectedDay])

  return (
    <Card className="flex min-w-0 flex-col p-3.5 sm:p-4">
      <ChartHeader
        title="Waktu belajar 7 hari terakhir"
        description="Menit belajar per subtes dari sesi timer kamu."
        aside={
          <span className="text-right">
            <span className="block text-xl font-semibold leading-none tabular-nums text-foreground">
              {total7Days}
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              menit total
            </span>
          </span>
        }
      />

      {total7Days === 0 ? (
        <ChartEmpty
          title="Belum ada waktu belajar minggu ini"
          description="Jalankan satu sesi fokus di Deep Learning untuk mulai merekam progresmu."
          href="#deep-learning"
          ctaLabel="Buka Deep Learning"
        />
      ) : (
        <>
          <div className="mt-3 h-52 w-full min-w-0 touch-pan-y select-none sm:mt-4 sm:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={days}
                margin={{ top: 8, right: 4, left: -4, bottom: 0 }}
                onClick={(state) => {
                  if (state?.activeLabel === undefined) return
                  const clicked = String(state.activeLabel)
                  setSelectedDayLabel((prev) =>
                    prev === clicked ? null : clicked
                  )
                }}
              >
                <CartesianGrid
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  interval={0}
                  tickMargin={6}
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 11,
                  }}
                  axisLine={{ stroke: "var(--color-border)" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{
                    fill: "var(--color-muted-foreground)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                />
                <Tooltip
                  cursor={{ fill: "var(--color-background)", opacity: 0.6 }}
                  content={<StudyStackTooltip />}
                  wrapperStyle={{ zIndex: 20, pointerEvents: "none" }}
                  allowEscapeViewBox={{ x: false, y: false }}
                />
                {SUBTES_SERIES.map((series) => (
                  <Bar
                    key={series.id}
                    dataKey={series.id}
                    name={series.label}
                    stackId="study"
                    fill={series.color}
                    maxBarSize={28}
                    className="cursor-pointer"
                  />
                ))}
                {hasUncategorized ? (
                  <Bar
                    dataKey="umum"
                    name="Tanpa label subtes"
                    stackId="study"
                    fill="var(--color-chart-lain)"
                    maxBarSize={28}
                    className="cursor-pointer"
                  />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {selectedDay ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold text-foreground">
                  {selectedDay.label}: {selectedDay.total} mnt
                </span>
                {selectedDayBreakdown.length > 0 ? (
                  selectedDayBreakdown.map((item) => (
                    <span
                      key={item.label}
                      className="inline-flex items-center gap-1.5 text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label} {item.minutes}m
                    </span>
                  ))
                ) : (
                  <span className="text-muted-foreground">Belum ada sesi</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedDayLabel(null)}
                className="-mr-1 inline-flex min-h-9 items-center px-2 font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Tutup
              </button>
            </div>
          ) : null}

          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-border pt-3">
            {presentSeries.map((series) => (
              <li
                key={series.id}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: series.color }}
                />
                {series.label}
              </li>
            ))}
            {hasUncategorized ? (
              <li className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{ backgroundColor: "var(--color-chart-lain)" }}
                />
                Lainnya
              </li>
            ) : null}
          </ul>
        </>
      )}
    </Card>
  )
}

const BULLET_MAX = 1000

export function TryoutTargetBar({
  score,
  targetScore,
  caption,
}: {
  score: number | null
  targetScore: number | null
  caption: string
}): import("react").JSX.Element {
  const clamped = score === null ? 0 : Math.min(BULLET_MAX, Math.max(0, score))
  const delta =
    score !== null && targetScore !== null ? score - targetScore : null

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <p className="text-xs font-medium text-muted-foreground">{caption}</p>
        {delta !== null ? (
          <p
            className={cn(
              "text-xs font-semibold tabular-nums",
              delta >= 0 ? "text-success-strong" : "text-warning-strong"
            )}
          >
            {delta >= 0
              ? `+${Math.round(delta * 10) / 10}`
              : Math.round(delta * 10) / 10}{" "}
            dari target
          </p>
        ) : null}
      </div>

      <div className="relative mt-2.5 h-2.5 w-full rounded-full bg-progress-track sm:h-2">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
          style={{ width: `${(clamped / BULLET_MAX) * 100}%` }}
        />
        {targetScore !== null ? (
          <span
            aria-hidden="true"
            className="absolute -top-1 h-4.5 w-0.5 -translate-x-1/2 rounded-full bg-foreground sm:h-4"
            style={{
              left: `${(Math.min(BULLET_MAX, Math.max(0, targetScore)) / BULLET_MAX) * 100}%`,
            }}
          />
        ) : null}
      </div>

      <div className="mt-1.5 flex items-baseline justify-between gap-2 text-xs tabular-nums text-muted-foreground">
        <span>0</span>
        <span>
          {score !== null ? (
            <span className="font-semibold text-foreground">{score}</span>
          ) : (
            "Belum ada skor"
          )}
          {targetScore !== null ? ` · target ${targetScore}` : null}
        </span>
        <span>{BULLET_MAX}</span>
      </div>
    </div>
  )
}