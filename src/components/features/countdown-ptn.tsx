"use client"

import { useEffect, useRef, useState } from "react"
import { CalendarDays, Target } from "lucide-react"
import { STORAGE_KEYS } from "@/lib/constants"
import { DEFAULT_TARGET, type TargetState } from "@/lib/types"
import {
  DATE_KEY_MAX,
  DATE_KEY_MIN,
  formatLongDateId,
  isDateWithin,
  parseDateKey,
  parseTargetScore,
  TARGET_SCORE_MAX,
  TARGET_SCORE_MIN,
} from "@/lib/utils"
import { useLocalStorageState } from "@/lib/use-local-storage"
import { normalizeTargetState } from "@/lib/normalize"
import { Card } from "@/components/ui/card"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { CompassTarget } from "@/components/illustrations/compass-target"

const DAY_MS = 1000 * 60 * 60 * 24

function pad(value: number): string {
  return String(value).padStart(2, "0")
}

function CountdownUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-md border border-white/20 bg-white/10 px-2 py-3 text-center">
      <p className="text-2xl font-mono font-bold tabular-nums text-white sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-[11px] font-semibold text-white">{label}</p>
    </div>
  )
}

export function CountdownPTN() {
  const [target, setTarget, ready] = useLocalStorageState<TargetState>(
    STORAGE_KEYS.target,
    DEFAULT_TARGET,
    normalizeTargetState
  )
  const [now, setNow] = useState<number | null>(null)
  const [scoreDraft, setScoreDraft] = useState<string | null>(null)
  const [dateDraft, setDateDraft] = useState<string | null>(null)
  const dateInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setNow(Date.now()))
    if (!target.targetDate) {
      return () => window.cancelAnimationFrame(frame)
    }
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearInterval(interval)
    }
  }, [target.targetDate])

  const update = (key: keyof TargetState, value: string) => {
    setTarget((previous) => ({ ...previous, [key]: value }))
  }

  const updateScore = (value: string) => {
    setScoreDraft(value)
    if (value === "" || parseTargetScore(value) !== null) {
      update("skorAman", value)
    }
  }

  const updateDate = (value: string) => {
    setDateDraft(value)
    if (value === "" || isDateWithin(value, DATE_KEY_MIN, DATE_KEY_MAX)) {
      update("targetDate", value)
    }
  }

  const focusForm = () => {
    dateInputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" })
    dateInputRef.current?.focus({ preventScroll: true })
  }

  if (!ready || now === null) {
    return (
      <Card className="p-6" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">
          Menyiapkan target PTN...
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Mengambil target belajarmu di perangkat ini.
        </p>
      </Card>
    )
  }

  const targetDay =
    target.targetDate &&
    isDateWithin(target.targetDate, DATE_KEY_MIN, DATE_KEY_MAX)
      ? parseDateKey(target.targetDate)
      : null
  const current = new Date(now)
  const todayStart = new Date(
    current.getFullYear(),
    current.getMonth(),
    current.getDate()
  )

  const daysLeft = targetDay
    ? Math.ceil((targetDay.getTime() - todayStart.getTime()) / DAY_MS)
    : null
  const diff = targetDay
    ? daysLeft === 0
      ? Math.max(0, targetDay.getTime() + DAY_MS - now)
      : targetDay.getTime() - now
    : 0
  const hours = Math.floor((diff % DAY_MS) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  const hasTarget = targetDay !== null
  const targetScore = parseTargetScore(target.skorAman)
  const scoreValue = scoreDraft ?? target.skorAman
  const scoreInvalid =
    scoreValue.trim() !== "" && parseTargetScore(scoreValue) === null
  const dateValue = dateDraft ?? target.targetDate
  const dateInvalid =
    dateValue !== "" && !isDateWithin(dateValue, DATE_KEY_MIN, DATE_KEY_MAX)
  const campusMajorLabel = [target.kampus, target.jurusan]
    .filter(Boolean)
    .join(" — ")

  return (
    <div className="space-y-6">
      <PageHeader
        title="Target PTN & SNBT 2027"
        description="Atur tanggal ujian, kampus dan jurusan impian, serta skor aman biar arah belajarmu makin jelas."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <Card className="relative flex flex-col justify-between overflow-hidden border-primary-strong bg-primary-strong p-6 text-white shadow-press sm:p-8">
          <CompassTarget className="pointer-events-none absolute -bottom-8 -right-6 size-44 text-white/20 sm:size-52" />
          <div className="relative">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Target aria-hidden="true" className="size-4" />
              Countdown SNBT 2027
            </p>

            {!hasTarget ? (
              <>
                <h2 className="mt-4 text-balance text-3xl font-bold text-white">
                  Targetmu belum diatur
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-white">
                  Pilih tanggal UTBK dulu. Setelah tersimpan, hitung mundur
                  hari, jurusan tujuan, dan skor amanmu akan muncul di sini.
                </p>
                <button
                  type="button"
                  onClick={focusForm}
                  className="mt-6 inline-flex h-12 items-center justify-center rounded-md bg-white px-5 text-sm font-bold text-primary-strong transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-strong"
                >
                  Atur target sekarang
                </button>
              </>
            ) : daysLeft !== null && daysLeft > 0 ? (
              <>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono text-6xl font-bold leading-none tabular-nums text-white sm:text-8xl">
                    {daysLeft}
                  </span>
                  <span className="text-lg font-semibold text-white">
                    hari lagi
                  </span>
                </p>
                <p className="mt-4 max-w-md text-base font-semibold text-white">
                  {campusMajorLabel || "Lengkapi kampus dan jurusan impianmu."}
                </p>
                <p className="mt-1 text-sm text-white">
                  {formatLongDateId(targetDay ?? undefined)}
                </p>

                <div className="mt-6 grid max-w-sm grid-cols-3 gap-2">
                  <CountdownUnit value={pad(hours)} label="jam" />
                  <CountdownUnit value={pad(minutes)} label="menit" />
                  <CountdownUnit value={pad(seconds)} label="detik" />
                </div>
              </>
            ) : daysLeft === 0 ? (
              <>
                <h2 className="mt-4 text-4xl font-bold text-white">
                  Hari-H UTBK!
                </h2>
                <p className="mt-2 text-sm leading-6 text-white">
                  Hari targetmu sudah tiba. Sisa waktu hari ini:
                </p>
                <p className="mt-4 font-mono text-4xl font-bold tabular-nums text-white">
                  {pad(hours)}:{pad(minutes)}:{pad(seconds)}
                </p>
                <p className="mt-4 text-sm leading-6 text-white">
                  Cek kembali jadwal resmi, dokumen, dan lokasi ujian. Tarik
                  napas dulu—kamu sudah berjuang sampai sini.
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-4 text-3xl font-bold text-white">
                  Jadwal target sudah lewat
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-white">
                  Sesuaikan tanggal UTBK dengan jadwal resmi terbaru. Kampus dan
                  jurusan impianmu tetap tersimpan.
                </p>
                <button
                  type="button"
                  onClick={focusForm}
                  className="mt-6 inline-flex h-12 items-center justify-center rounded-md bg-white px-5 text-sm font-bold text-primary-strong transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-strong"
                >
                  Perbarui tanggal
                </button>
              </>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {targetScore !== null ? (
              <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-bold text-primary-strong">
                Target skor {targetScore}
              </span>
            ) : null}
            {hasTarget && daysLeft !== null && daysLeft > 0 ? (
              <button
                type="button"
                onClick={focusForm}
                className="inline-flex h-12 items-center justify-center rounded-md border border-white/35 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-strong"
              >
                Edit target
              </button>
            ) : null}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary">
              <CalendarDays aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Atur Detail Target
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Perubahan otomatis tersimpan di perangkat ini.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            <Field
              label="Tanggal UTBK SNBT"
              htmlFor="target-date"
              hint="Pastikan tanggal sesuai jadwal resmi SNPMB."
              error={
                dateInvalid
                  ? "Tanggal target harus antara tahun 2000 dan 2100."
                  : undefined
              }
            >
              <Input
                ref={dateInputRef}
                id="target-date"
                type="date"
                min={DATE_KEY_MIN}
                max={DATE_KEY_MAX}
                value={dateValue}
                onChange={(event) => updateDate(event.target.value)}
                onBlur={() => setDateDraft(null)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kampus impian" htmlFor="target-campus">
                <Input
                  id="target-campus"
                  value={target.kampus}
                  onChange={(event) => update("kampus", event.target.value)}
                  placeholder="Contoh: ITB"
                  autoComplete="organization"
                />
              </Field>
              <Field label="Jurusan impian" htmlFor="target-major">
                <Input
                  id="target-major"
                  value={target.jurusan}
                  onChange={(event) => update("jurusan", event.target.value)}
                  placeholder="Contoh: Kedokteran"
                />
              </Field>
            </div>

            <Field
              label="Skor aman"
              htmlFor="target-score"
              hint="Sesuaikan dengan skala skor tryout yang kamu gunakan."
              error={
                scoreInvalid
                  ? "Skor aman harus berada di rentang 0 sampai 1000."
                  : undefined
              }
            >
              <Input
                id="target-score"
                type="number"
                inputMode="decimal"
                min={TARGET_SCORE_MIN}
                max={TARGET_SCORE_MAX}
                value={scoreValue}
                onChange={(event) => updateScore(event.target.value)}
                onBlur={() => setScoreDraft(null)}
                placeholder="Contoh: 720"
              />
            </Field>
          </div>

          <div className="mt-5 rounded-md bg-background p-4">
            <p className="text-xs font-semibold text-foreground">
              Ringkasan Targetmu
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {campusMajorLabel || "Kampus dan jurusan belum kamu isi."}
            </p>
            {targetScore !== null ? (
              <p className="mt-1 text-xs font-semibold text-primary">
                Target skor aman: {targetScore}
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        Catatan: Trekin adalah alat bantu belajar pribadi. Jadwal, aturan, dan
        skor resmi mengikuti pengumuman SNPMB.
      </p>
    </div>
  )
}