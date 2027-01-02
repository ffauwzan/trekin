"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { STORAGE_KEYS, SUBTES } from "@/core/config/constants"
import { normalizeTargetState, normalizeTryoutState } from "@/core/usecases/normalize"
import { createId } from "@/core/usecases/id"
import {
  DEFAULT_TARGET,
  DEFAULT_TRYOUT,
  type TargetState,
  type TryoutEntry,
  type TryoutSession,
  type TryoutState,
} from "@/core/types"
import { formatDateId, cn, parseDateKey } from "@/core/usecases/utils"
import { useLocalStorageState } from "@/core/database/use-local-storage"
import { round1 } from "@/features/tryout/domain/usecases/tryout-evaluation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { ChartLine, ScanLine, Trash2 } from "lucide-react"
import { EmptyTryout } from "@/components/illustrations/empty-tryout"
import { TryoutTargetBar } from "@/features/overview/presentation/components/dashboard-charts"
import { TryoutSessionDialog } from "./tryout-session-dialog"
import { TryoutScanDialog } from "./tryout-scan-dialog"

const SUBTES_NAMES = SUBTES.map((subtes) => subtes.nama)

type SessionView = TryoutSession & {
  subtesScores: Record<string, TryoutEntry>
  subtesAvg: number | null
  filledCount: number
  completeness: "Lengkap" | "Sebagian" | "Belum ada nilai"
}

export function TryoutTracker() {
  const [state, , ready, persist] = useLocalStorageState<TryoutState>(
    STORAGE_KEYS.tryout,
    DEFAULT_TRYOUT,
    normalizeTryoutState
  )
  const [target] = useLocalStorageState<TargetState>(
    STORAGE_KEYS.target,
    DEFAULT_TARGET,
    normalizeTargetState
  )

  // Form sesi TO (skor keseluruhan dulu).
  const [sessionLabel, setSessionLabel] = useState("")
  const [platform, setPlatform] = useState("")
  const [score, setScore] = useState("")
  const [date, setDate] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [announcement, setAnnouncement] = useState("")
  const [announcementFailed, setAnnouncementFailed] = useState(false)

  // Dialog detail & scan gambar.
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogSessionId, setDialogSessionId] = useState<string | null>(null)
  const [scanDialogOpen, setScanDialogOpen] = useState(false)

  const platformRef = useRef<HTMLInputElement>(null)

  const entries = useMemo(() => state.entries ?? [], [state.entries])
  const sessions = useMemo<SessionView[]>(() => {
    return [...state.sessions]
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.platform.localeCompare(a.platform)
      )
      .map((session) => {
        const subtesScores: Record<string, TryoutEntry> = {}
        entries
          .filter((entry) => entry.sessionId === session.id)
          .forEach((entry) => {
            if (SUBTES_NAMES.includes(entry.subtes)) {
              subtesScores[entry.subtes] = entry
            }
          })
        const filled = Object.values(subtesScores)
        const filledCount = filled.length
        const subtesAvg =
          filledCount > 0
            ? round1(
                filled.reduce((sum, entry) => sum + entry.score, 0) /
                  filledCount
              )
            : null
        return {
          ...session,
          subtesScores,
          subtesAvg,
          filledCount,
          completeness:
            filledCount === SUBTES.length
              ? "Lengkap"
              : filledCount > 0
                ? "Sebagian"
                : "Belum ada nilai",
        }
      })
  }, [state.sessions, entries])

  const targetScore = useMemo(() => {
    const trimmed = target.skorAman.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) && parsed > 0 && parsed <= 1000
      ? parsed
      : null
  }, [target.skorAman])

  const sessionScores = useMemo(
    () =>
      sessions
        .map((session) => session.overallScore ?? session.subtesAvg)
        .filter((value): value is number => value !== null),
    [sessions]
  )

  const overallAverage = useMemo(
    () =>
      sessionScores.length === 0
        ? null
        : round1(
            sessionScores.reduce((sum, value) => sum + value, 0) /
              sessionScores.length
          ),
    [sessionScores]
  )

  const latestSession = sessions[0] ?? null
  const latestSessionScore =
    latestSession !== null
      ? (latestSession.overallScore ?? latestSession.subtesAvg)
      : null

  const validateDate = (value: string): string | null => {
    if (!value) return "Pilih tanggal tryout-nya dulu."
    return null
  }

  const focusForm = () => {
    if (!date) setDate(new Date().toISOString().slice(0, 10))
    requestAnimationFrame(() => {
      platformRef.current?.scrollIntoView({ block: "center", behavior: "smooth" })
      platformRef.current?.focus({ preventScroll: true })
    })
  }

  const addSession = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    const scoreNum = Number(score)
    const trimmedPlatform = platform.trim()
    const trimmedLabel = sessionLabel.trim().slice(0, 40)

    if (!trimmedPlatform) {
      nextErrors.platform = "Tulis dulu nama platform tryout-nya."
    }
    if (
      !score.trim() ||
      !Number.isFinite(scoreNum) ||
      scoreNum < 0 ||
      scoreNum > 1000
    ) {
      nextErrors.score = "Skor keseluruhan harus di rentang 0 sampai 1000."
    }
    const dateError = validateDate(date)
    if (dateError) nextErrors.date = dateError

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstInvalid = nextErrors.platform
        ? "tryout-platform"
        : nextErrors.score
          ? "tryout-score"
          : "tryout-date"
      requestAnimationFrame(() => {
        const element = document.getElementById(firstInvalid)
        element?.scrollIntoView({ block: "center" })
        element?.focus({ preventScroll: true })
      })
      return
    }

    const sessionId = createId("session")
    const label = trimmedLabel || `TO ${sessions.length + 1}`

    const nextSessions = [
      ...state.sessions,
      {
        id: sessionId,
        label,
        platform: trimmedPlatform,
        date,
        overallScore: scoreNum,
      },
    ]

    if (!persist({ ...state, sessions: nextSessions })) {
      setAnnouncementFailed(true)
      setAnnouncement("Sesi TO belum tersimpan. Periksa ruang penyimpanan browser.")
      return
    }

    setSessionLabel("")
    setPlatform("")
    setScore("")
    setDate(new Date().toISOString().slice(0, 10))
    setErrors({})
    setAnnouncementFailed(false)
    setAnnouncement(
      `Sesi ${label} (${trimmedPlatform}) tersimpan. Buka detail untuk isi 7 subtes.`
    )

    requestAnimationFrame(() => {
      document.getElementById(`session-${sessionId}`)?.scrollIntoView({ block: "start", behavior: "smooth" })
      document.getElementById(`session-toggle-${sessionId}`)?.focus({ preventScroll: true })
    })
  }

  const deleteSession = useCallback(
    (session: SessionView) => {
      const nextState: TryoutState = {
        entries: entries.filter((entry) => entry.sessionId !== session.id),
        sessions: state.sessions.filter((item) => item.id !== session.id),
      }
      if (!persist(nextState)) {
        setAnnouncementFailed(true)
        setAnnouncement("Sesi belum bisa dihapus. Periksa ruang penyimpanan browser.")
        return
      }
      setAnnouncementFailed(false)
      setAnnouncement(`Sesi ${session.label} dihapus.`)
    },
    [entries, state.sessions, persist]
  )

  return (
    <div className="space-y-4">
      <PageHeader
        title="Progres TO"
        description="Pantau hasil dan perkembangan tryoutmu."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => setScanDialogOpen(true)}>
              <ScanLine aria-hidden="true" className="size-4" />
              Scan Gambar TO
            </Button>
            <Button variant="soft" onClick={focusForm}>
              Tambah Skor
            </Button>
          </div>
        }
      />

      {/* 1. Ringkasan keseluruhan */}
      <Card className="p-3 sm:p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Ringkasan Tryout
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
              Histori dari {sessions.length} sesi TO yang tercatat.
            </p>
          </div>
          <p className="rounded-sm bg-surface px-3 py-1 text-xs font-semibold text-muted-foreground">
            {sessions.length} sesi ·{" "}
            {sessions.filter((s) => s.filledCount > 0).length} dengan skor subtes
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-border bg-border min-[380px]:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Skor TO Terakhir"
            value={latestSessionScore !== null ? `${latestSessionScore}` : "Belum ada"}
            hint={latestSession ? `${latestSession.label} (${latestSession.platform})` : "Catat TO pertamamu"}
            mono
          />
          <Stat
            label="Rata-rata Keseluruhan"
            value={overallAverage === null ? "Belum ada" : `${overallAverage}`}
            hint={`Dari ${sessionScores.length} sesi TO`}
            mono
          />
          <Stat
            label="Skor Tertinggi"
            value={
              sessionScores.length > 0 ? `${Math.max(...sessionScores)}` : "Belum ada"
            }
            hint="Nilai keseluruhan terbaik"
            mono
          />
          <Stat
            label="Total Sesi TO"
            value={`${sessions.length}`}
            hint={`${entries.length} entri skor subtes`}
          />
        </div>

        <div className="mt-5 border-t border-border pt-4 space-y-3">
          <TryoutTargetBar
            score={latestSessionScore}
            targetScore={targetScore}
            caption={
              latestSession
                ? `${latestSession.label} (${latestSession.platform}) dibanding target`
                : "Skor tryout terakhir dibanding target"
            }
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <p className="tabular-nums">
              {(() => {
                if (latestSessionScore === null || targetScore === null) {
                  return "Catat skor TO dan atur target untuk melihat gap poin."
                }
                const gap = Math.round(targetScore - latestSessionScore)
                if (gap <= 0) {
                  return `Skor sudah melampaui target (+${Math.abs(gap)} poin). Pertahankan konsistensi.`
                }
                const targetDate = parseDateKey(target.targetDate)
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                if (targetDate) {
                  targetDate.setHours(0, 0, 0, 0)
                  const daysLeft = Math.ceil(
                    (targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                  )
                  if (daysLeft > 0) {
                    const monthsLeft = Math.max(1, daysLeft / 30)
                    const perMonth = Math.ceil(gap / monthsLeft)
                    return `Kurang ${gap} poin · sisa ${daysLeft} hari (~+${perMonth} poin/bulan)`
                  }
                }
                return `Kurang ${gap} poin menuju target ${targetScore}.`
              })()}
            </p>
            <a
              href="#catatan"
              className="inline-flex min-h-9 shrink-0 items-center font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Catat soal salah →
            </a>
          </div>
        </div>
      </Card>

      {/* 2. Input skor keseluruhan */}
      <Card className="p-3 sm:p-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary">
            <ChartLine aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-foreground">Catat Sesi TO</h2>
            <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
              Simpan skor keseluruhan dulu, lalu buka detail sesi untuk isi 7 subtes.
            </p>
          </div>
        </div>

        <form onSubmit={addSession} noValidate className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Nama sesi" htmlFor="tryout-session-label">
            <Input
              id="tryout-session-label"
              value={sessionLabel}
              onChange={(event) => setSessionLabel(event.target.value)}
              placeholder="TO 1"
              maxLength={40}
              autoComplete="off"
            />
          </Field>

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

          <Field
            label="Skor rata-rata"
            htmlFor="tryout-score"
            hint="Rentang 0–1000."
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
              placeholder="Contoh: 650"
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
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-invalid={Boolean(errors.date)}
            />
          </Field>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center md:col-span-2 xl:col-span-4">
            <Button type="submit" variant="primary" className="w-full sm:w-auto">
              Simpan sesi TO
            </Button>
            {announcement ? (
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
            ) : null}
          </div>
        </form>
      </Card>

      {/* 3. Daftar sesi terbaru (ringkas, buka detail lewat dialog) */}
      <Card className="p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-3 sm:p-0">
          <h2 className="text-lg font-bold text-foreground">Daftar Sesi TO</h2>
          {sessions.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDialogSessionId(null)
                setDialogOpen(true)
              }}
            >
              Lihat detail semua
            </Button>
          )}
        </div>

        {!ready ? (
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            Menyiapkan sesi tryout...
          </p>
        ) : sessions.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              illustration={<EmptyTryout className="h-28 w-auto text-primary sm:h-32" />}
              title="Belum ada sesi tryout"
              description="Catat rata-rata skor TO, lalu lengkapi skor subtesnya."
              action={<Button variant="primary" onClick={focusForm}>Catat TO perdana</Button>}
            />
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {sessions.map((session) => (
              <li
                key={session.id}
                id={`session-${session.id}`}
                className="scroll-mt-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-md border border-border bg-background p-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm bg-primary-soft px-2 py-0.5 font-mono text-xs font-bold text-primary">
                      {session.label}
                    </span>
                    <h3 className="text-sm font-bold text-foreground">
                      {session.platform}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      • {formatDateId(session.date)}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        session.completeness === "Lengkap" &&
                          "bg-success-soft text-success-strong",
                        session.completeness === "Sebagian" &&
                          "bg-warning-soft text-warning-strong",
                        session.completeness === "Belum ada nilai" &&
                          "bg-surface text-muted-foreground"
                      )}
                    >
                      {session.completeness}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Skor sesi {session.overallScore ?? "-"} · Rata-rata subtes{" "}
                    {session.subtesAvg ?? "-"} · {session.filledCount}/{SUBTES.length} terisi
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    id={`session-toggle-${session.id}`}
                    variant="ghost"
                    size="sm"
                    className="min-h-11 px-3"
                    onClick={() => {
                      setDialogSessionId(session.id)
                      setDialogOpen(true)
                    }}
                  >
                    Buka detail
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteSession(session)}
                    aria-label={`Hapus sesi ${session.label}`}
                    className="size-12 text-destructive-strong hover:bg-destructive-soft"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Dialog detail ringkas (ringkasan, 7 subtes, dan grafik). */}
      <TryoutSessionDialog
        open={dialogOpen}
        initialSessionId={dialogSessionId}
        sessions={state.sessions}
        entries={entries}
        target={target}
        state={state}
        persist={persist}
        onClose={() => {
          setDialogOpen(false)
          setDialogSessionId(null)
        }}
        onAnnouncement={(msg, failed) => {
          setAnnouncement(msg)
          setAnnouncementFailed(failed)
        }}
      />

      <TryoutScanDialog
        open={scanDialogOpen}
        nextSessionNumber={sessions.length + 1}
        state={state}
        persist={persist}
        onClose={() => setScanDialogOpen(false)}
        onSaved={(sessionId, label, subtestCount) => {
          setAnnouncementFailed(false)
          setAnnouncement(
            `Sesi ${label} tersimpan (${subtestCount}/${SUBTES.length} subtes terisi).`
          )
          requestAnimationFrame(() => {
            document
              .getElementById(`session-${sessionId}`)
              ?.scrollIntoView({ block: "start", behavior: "smooth" })
            document
              .getElementById(`session-toggle-${sessionId}`)
              ?.focus({ preventScroll: true })
          })
        }}
      />

      <p className="text-xs leading-5 text-muted-foreground">
        Skor tersimpan otomatis di perangkat ini. Skala 0 sampai 1000 dipakai
        supaya nilai dari berbagai platform bisa dibandingkan apa adanya.
      </p>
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
    <div className="min-w-0 bg-surface p-3.5 sm:p-4">
      <p
        className="truncate text-xs font-medium text-muted-foreground"
        title={label}
      >
        {label}
      </p>
      <p
        className={cn(
          "mt-1 whitespace-nowrap text-lg font-black tabular-nums text-foreground sm:text-2xl",
          mono && isNumeric && "font-mono"
        )}
        title={value}
      >
        {value}
      </p>
      <p className="mt-1 text-xs leading-4 text-muted-foreground">{hint}</p>
    </div>
  )
}



