"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { ChartLine, Trash2 } from "lucide-react"
import { STORAGE_KEYS, SUBTES } from "@/lib/constants"
import { normalizeTryoutState } from "@/lib/normalize"
import { createId } from "@/lib/id"
import {
  DEFAULT_TRYOUT,
  type TryoutEntry,
  type TryoutState,
} from "@/lib/types"
import {
  DATE_KEY_MIN,
  formatDateId,
  isRealDateKey,
  localDateKey,
  cn,
} from "@/lib/utils"
import { useLocalStorageState } from "@/lib/use-local-storage"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { Select } from "@/components/ui/select"
import { UndoToast } from "@/components/ui/undo-toast"
import { EmptyTryout } from "@/components/illustrations/empty-tryout"

const SUBTES_NAMES = SUBTES.map((subtes) => subtes.nama)

type ChartPoint = {
  date: string
  label: string
  score: number
  platform: string
  subtes: string
}

function ScoreTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: ChartPoint }>
}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null

  return (
    <div className="rounded-md border border-border bg-surface p-3 shadow-card">
      <p className="font-mono text-sm font-bold tabular-nums text-foreground">
        {point.score} poin
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {formatDateId(point.date)} • {point.platform}
      </p>
      <p className="text-xs text-muted-foreground">{point.subtes}</p>
    </div>
  )
}

function Stat({
  label,
  value,
  hint,
  mono = false,
}: {
  label: string
  value: string
  hint: string
  mono?: boolean
}) {
  const isNumeric = /^-?\d/.test(value)
  return (
    <div className="rounded-md border border-border bg-surface p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-xl font-bold tabular-nums text-foreground",
          mono && isNumeric && "font-mono"
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  )
}

export function TryoutTracker() {
  const [state, , ready, persist] = useLocalStorageState<TryoutState>(
    STORAGE_KEYS.tryout,
    DEFAULT_TRYOUT,
    normalizeTryoutState
  )
  const [platform, setPlatform] = useState("")
  const [subtes, setSubtes] = useState(SUBTES_NAMES[0])
  const [score, setScore] = useState("")
  const [date, setDate] = useState("")
  const [selected, setSelected] = useState(SUBTES_NAMES[0])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [announcement, setAnnouncement] = useState("")
  const [announcementFailed, setAnnouncementFailed] = useState(false)
  const [lastDeleted, setLastDeleted] = useState<TryoutEntry | null>(null)
  const platformRef = useRef<HTMLInputElement>(null)

  const entries = useMemo(() => state.entries ?? [], [state.entries])

  const focusForm = () => {
    if (!date) setDate(localDateKey())
    window.setTimeout(() => {
      platformRef.current?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      })
      platformRef.current?.focus({ preventScroll: true })
    }, 0)
  }

  const addEntry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    const scoreNum = Number(score)
    const trimmedPlatform = platform.trim()

    if (!trimmedPlatform) {
      nextErrors.platform = "Tulis dulu nama platform tryout-nya."
    }
    if (!SUBTES_NAMES.includes(subtes)) {
      nextErrors.subtes = "Pilih subtes yang kamu kerjakan."
    }
    if (
      !score.trim() ||
      !Number.isFinite(scoreNum) ||
      scoreNum < 0 ||
      scoreNum > 1000
    ) {
      nextErrors.score = "Skor harus berada di rentang 0 sampai 1000."
    }
    if (!date) {
      nextErrors.date = "Pilih tanggal tryout-nya dulu."
    } else if (!isRealDateKey(date)) {
      nextErrors.date = "Tanggal tryout tidak valid."
    } else if (date < DATE_KEY_MIN) {
      nextErrors.date = "Tanggal tryout terlalu lama."
    } else if (date > localDateKey()) {
      nextErrors.date = "Tanggal tryout tidak boleh di masa depan."
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setAnnouncement("")
      const firstInvalid = nextErrors.platform
        ? "tryout-platform"
        : nextErrors.subtes
          ? "tryout-subtes"
          : nextErrors.score
            ? "tryout-score"
            : "tryout-date"

      requestAnimationFrame(() => {
        const el = document.getElementById(firstInvalid)
        el?.scrollIntoView({ block: "center" })
        el?.focus({ preventScroll: true })
      })
      return
    }

    const entry: TryoutEntry = {
      id: createId("tryout"),
      platform: trimmedPlatform,
      subtes,
      score: scoreNum,
      date,
    }

    const nextState: TryoutState = { entries: [...entries, entry] }

    if (!persist(nextState)) {
      setAnnouncementFailed(true)
      setAnnouncement(
        "Skor belum tersimpan. Periksa ruang penyimpanan browser."
      )
      return
    }

    setSelected(subtes)
    setPlatform("")
    setScore("")
    setDate(localDateKey())
    setErrors({})
    setAnnouncementFailed(false)
    setAnnouncement(
      `Skor ${subtes} (${trimmedPlatform}): ${scoreNum} tersimpan.`
    )
    platformRef.current?.focus()
  }

  const removeEntry = useCallback(
    (id: string) => {
      const target = entries.find((entry) => entry.id === id) ?? null
      const nextState: TryoutState = {
        entries: entries.filter((entry) => entry.id !== id),
      }

      if (!persist(nextState)) {
        setAnnouncementFailed(true)
        setAnnouncement(
          "Catatan skor belum dihapus. Periksa ruang penyimpanan browser."
        )
        return
      }

      setLastDeleted(target)
      setAnnouncementFailed(false)
      setAnnouncement("Catatan skor dihapus.")
    },
    [entries, persist]
  )

  const undoDelete = useCallback(() => {
    if (!lastDeleted) return
    const restored = lastDeleted
    const nextState: TryoutState = { entries: [...entries, restored] }

    if (!persist(nextState)) {
      setAnnouncementFailed(true)
      setAnnouncement(
        "Skor belum dikembalikan. Periksa ruang penyimpanan browser."
      )
      return
    }

    setSelected(restored.subtes)
    setLastDeleted(null)
    setAnnouncementFailed(false)
    setAnnouncement(`Skor ${restored.subtes} dikembalikan.`)
    requestAnimationFrame(() => {
      const rows = Array.from(
        document.querySelectorAll<HTMLElement>("[data-tryout-id]")
      )
      const row = rows.find(
        (node) =>
          node.dataset.tryoutId === restored.id &&
          node.getClientRects().length > 0
      )
      const target = row?.querySelector<HTMLElement>("button")
      if (!target) return
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: "center" })
    })
  }, [entries, lastDeleted, persist])

  const selectedEntries = useMemo(
    () =>
      entries
        .filter((entry) => entry.subtes === selected)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [entries, selected]
  )

  const chartData = useMemo(() => {
    const latestByDate = new Map<string, TryoutEntry>()
    selectedEntries.forEach((entry) => latestByDate.set(entry.date, entry))
    return Array.from(latestByDate.values()).map((entry) => ({
      date: entry.date,
      label: formatDateId(entry.date),
      score: entry.score,
      platform: entry.platform,
      subtes: entry.subtes,
    }))
  }, [selectedEntries])

  const latest = selectedEntries.at(-1) ?? null
  const best =
    selectedEntries.length > 0
      ? Math.max(...selectedEntries.map((entry) => entry.score))
      : null
  const average =
    selectedEntries.length > 0
      ? Math.round(
          (selectedEntries.reduce((total, entry) => total + entry.score, 0) /
            selectedEntries.length) *
            10
        ) / 10
      : null

  const history = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
    [entries]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skor Tryout SNBT"
        description="Catat nilai tryout dari platform mana pun, lalu pantau tren skor tiap subtesmu."
        actions={
          <Button variant="soft" onClick={focusForm}>
            Tambah skor
          </Button>
        }
      />

      <Card className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary">
            <ChartLine aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Catat Hasil Tryout
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Masukkan satu skor per subtes biar grafik tren tetap rapi dan
              gampang dibaca.
            </p>
          </div>
        </div>

        <form
          onSubmit={addEntry}
          noValidate
          className="mt-5 grid gap-4 md:grid-cols-2"
        >
          <Field
            label="Platform tryout"
            htmlFor="tryout-platform"
            error={errors.platform}
          >
            <Input
              ref={platformRef}
              id="tryout-platform"
              value={platform}
              onChange={(event) => setPlatform(event.target.value)}
              placeholder="Contoh: Adzkia"
              autoComplete="off"
              aria-invalid={Boolean(errors.platform)}
            />
          </Field>

          <Field label="Subtes" htmlFor="tryout-subtes" error={errors.subtes}>
            <Select
              id="tryout-subtes"
              value={subtes}
              onChange={(event) => setSubtes(event.target.value)}
              aria-invalid={Boolean(errors.subtes)}
            >
              {SUBTES.map((option) => (
                <option key={option.id} value={option.nama}>
                  {option.nama}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Skor"
            htmlFor="tryout-score"
            hint="Isi dengan jujur—yang penting progres belajarmu sendiri."
            error={errors.score}
          >
            <Input
              id="tryout-score"
              type="number"
              inputMode="decimal"
              min={0}
              max={1000}
              step="0.1"
              value={score}
              onChange={(event) => setScore(event.target.value)}
              placeholder="Contoh: 700"
              aria-invalid={Boolean(errors.score)}
            />
          </Field>

          <Field
            label="Tanggal tryout"
            htmlFor="tryout-date"
            error={errors.date}
          >
            <Input
              id="tryout-date"
              type="date"
              min={DATE_KEY_MIN}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={Boolean(errors.date)}
            />
          </Field>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center md:col-span-2">
            <Button type="submit" variant="primary">
              Simpan skor
            </Button>
            <p
              role="status"
              aria-live="polite"
              className={
                announcementFailed
                  ? "text-sm font-medium text-destructive-strong"
                  : "text-sm font-medium text-success-strong"
              }
            >
              {announcement}
            </p>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Skor Terakhir"
          value={latest ? `${latest.score}` : "Belum tercatat"}
          hint={
            latest ? `${formatDateId(latest.date)}` : "Catat tryout pertama"
          }
          mono
        />
        <Stat
          label="Rata-rata Subtes"
          value={average === null ? "Belum tercatat" : `${average}`}
          hint={selected}
          mono
        />
        <Stat
          label="Skor Tertinggi"
          value={best === null ? "Belum tercatat" : `${best}`}
          hint="Subtes terpilih"
          mono
        />
        <Stat
          label="Total Catatan"
          value={`${entries.length}`}
          hint="Semua subtes"
        />
      </div>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Tren Skor per Subtes
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Tiap titik mewakili satu tanggal tryout. Ganti subtes untuk cek
              pergerakan nilainya.
            </p>
          </div>
          <Field
            label="Subtes di grafik"
            htmlFor="tryout-chart-subtes"
            className="w-full sm:w-72"
          >
            <Select
              id="tryout-chart-subtes"
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
            >
              {SUBTES.map((option) => (
                <option key={option.id} value={option.nama}>
                  {option.nama}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="mt-5 h-72 w-full" aria-hidden="true">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-md border border-dashed border-input bg-background px-6 text-center">
              <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                Grafik muncul otomatis setelah kamu mencatat skor {selected}.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 12, bottom: 0, left: -12 }}
              >
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={20}
                  tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 1000]}
                  ticks={[0, 250, 500, 750, 1000]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
                  width={52}
                />
                <Tooltip content={<ScoreTooltip />} />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="Skor"
                  stroke="var(--color-primary)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "var(--color-primary)", strokeWidth: 0 }}
                  activeDot={{
                    r: 6,
                    fill: "var(--color-primary)",
                    strokeWidth: 0,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {chartData.length > 0 ? (
          <ul className="sr-only">
            {chartData.map((point) => (
              <li key={point.date}>
                {formatDateId(point.date)}: {point.score} poin dari{" "}
                {point.platform}.
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      <Card className="overflow-hidden bg-background md:bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6 md:border-b md:border-border">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Riwayat Skor Tryout
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {history.length} skor tercatat.
            </p>
          </div>
        </div>

        {!ready ? (
          <p className="p-6 text-sm text-muted-foreground" role="status">
            Menyiapkan riwayat tryout...
          </p>
        ) : history.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              illustration={
                <EmptyTryout className="h-28 w-auto text-primary sm:h-32" />
              }
              title="Belum ada skor tryout"
              description="Catat hasil tryout pertamamu dulu—riwayat dan grafik trennya bakal muncul di sini."
              action={
                <Button variant="primary" onClick={focusForm}>
                  Catat skor pertama
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="px-5 py-3 font-semibold sm:px-6">Tanggal</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Platform</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Subtes</th>
                    <th className="px-5 py-3 text-right font-semibold sm:px-6">
                      Skor
                    </th>
                    <th className="px-5 py-3 text-right font-semibold sm:px-6">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((entry) => (
                    <tr
                      key={entry.id}
                      data-tryout-id={entry.id}
                      className="border-b border-border last:border-b-0 hover:bg-background"
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-sm text-foreground sm:px-6">
                        {formatDateId(entry.date)}
                      </td>
                      <td className="px-5 py-3 text-sm text-foreground sm:px-6">
                        {entry.platform}
                      </td>
                      <td className="px-5 py-3 text-sm text-foreground sm:px-6">
                        {entry.subtes}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-sm font-bold tabular-nums text-foreground sm:px-6">
                        {entry.score}
                      </td>
                      <td className="px-5 py-3 text-right sm:px-6">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeEntry(entry.id)}
                          aria-label={`Hapus skor ${entry.subtes} tanggal ${formatDateId(entry.date)}`}
                          className="text-destructive-strong hover:bg-destructive-soft"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="space-y-3 px-4 pb-4 md:hidden">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  data-tryout-id={entry.id}
                  className="rounded-md border border-border bg-card p-4 shadow-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">
                        {entry.subtes}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {entry.platform} • {formatDateId(entry.date)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-xl font-bold tabular-nums text-foreground">
                        {entry.score}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeEntry(entry.id)}
                        aria-label={`Hapus skor ${entry.subtes} tanggal ${formatDateId(entry.date)}`}
                        className="text-destructive-strong hover:bg-destructive-soft"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <p className="text-xs leading-5 text-muted-foreground">
        Skor tersimpan otomatis di perangkat ini. Skala 0–1000 dipakai supaya
        nilai dari berbagai platform bisa dibandingkan apa adanya.
      </p>

      {lastDeleted && (
        <UndoToast
          key={lastDeleted.id}
          title="Skor tryout dihapus."
          description="Hanya 1 skor terakhir yang bisa diurungkan."
          onUndo={undoDelete}
          onDismiss={() => setLastDeleted(null)}
        />
      )}
    </div>
  )
}