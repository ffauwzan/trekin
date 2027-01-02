"use client"

import { useState } from "react"
import { Award, Check, ChevronDown, Plus, RotateCcw, X } from "lucide-react"
import { SUBTES } from "@/core/config/constants"
import { formatIdNumber, SUBTEST_BADGE_THEME } from "@/features/gamification/data/models/milestone-theme"
import {
  QUESTION_LOG_MAX,
  QUESTION_LOG_MIN,
  QUESTION_QUICK_ADD,
  logQuestionCount,
  markQuestionMilestoneCelebrated,
  undoLastQuestionLog,
  type SubtestQuestionProgress,
} from "@/features/gamification/domain/usecases/question-milestones"
import type { QuestionLogEntry } from "@/core/types"
import {
  QuestionRecapCard,
  type QuestionRecapData,
} from "@/features/gamification/presentation/components/question-recap-card"
import { cn } from "@/core/usecases/utils"

export function QuestionMilestoneSection({
  questionProgress,
  totalQuestions,
  lastQuestionLog,
  streak,
  userName,
  campus,
  major,
  onToast,
}: {
  questionProgress: SubtestQuestionProgress[]
  totalQuestions: number
  lastQuestionLog: QuestionLogEntry | null
  streak: number
  userName?: string
  campus?: string
  major?: string
  onToast: (title: string, description: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [logOpen, setLogOpen] = useState(false)
  const [selectedSubtes, setSelectedSubtes] = useState<string>(SUBTES[0].id)
  const [countInput, setCountInput] = useState("10")
  const [error, setError] = useState<string | null>(null)
  const [recap, setRecap] = useState<{
    data: QuestionRecapData
    celebrate: boolean
  } | null>(null)
  const [justReachedIds, setJustReachedIds] = useState<Set<string>>(new Set())

  const openRecapFor = (
    item: SubtestQuestionProgress,
    milestone: 100 | 500,
    celebrate: boolean
  ) => {
    setRecap({
      celebrate,
      data: {
        subtesId: item.subtesId,
        code: item.code,
        name: item.name,
        milestone,
        achievedDate:
          milestone === 500 ? item.unlocked500At : item.unlocked100At,
        totalMinutes: item.totalMinutes,
        streak,
        userName,
        campus,
        major,
      },
    })
  }

  const submitLog = (rawValue: number | string) => {
    setError(null)
    const result = logQuestionCount(selectedSubtes, rawValue)
    if (!result.ok) {
      setError(result.error ?? "Input tidak valid.")
      return
    }

    const subtesItem = questionProgress.find((s) => s.subtesId === selectedSubtes)
    const subtesCode = subtesItem?.code ?? selectedSubtes.toUpperCase()

    if (result.crossedMilestones.length > 0) {
      const nextPulse = new Set(result.crossedMilestones.map((m) => m.id))
      setJustReachedIds(nextPulse)
      setTimeout(() => setJustReachedIds(new Set()), 1200)

      const totalXp = result.crossedMilestones.reduce((s, m) => s + m.xp, 0)
      const highest = result.crossedMilestones[result.crossedMilestones.length - 1]
      onToast(
        `${formatIdNumber(highest.threshold)} Soal ${subtesCode} tercapai`,
        `Bonus +${formatIdNumber(totalXp)} XP masuk ke levelmu.`
      )

      // Cek selebrasi sekali tampil untuk 100 / 500
      const majorHit = [...result.crossedMilestones]
        .reverse()
        .find(
          (m) =>
            (m.threshold === 100 || m.threshold === 500) &&
            !result.celebratedIds.includes(m.id)
        )
      if (majorHit && subtesItem) {
        markQuestionMilestoneCelebrated(majorHit.id)
        setRecap({
          celebrate: true,
          data: {
            subtesId: subtesItem.subtesId,
            code: subtesItem.code,
            name: subtesItem.name,
            milestone: majorHit.threshold as 100 | 500,
            achievedDate: result.entry?.date,
            totalMinutes: subtesItem.totalMinutes,
            streak,
            userName,
            campus,
            major,
          },
        })
      }
    } else {
      onToast(
        `+${result.entry?.count ?? 0} soal ${subtesCode} tercatat`,
        `Total ${subtesCode} sekarang ${formatIdNumber(result.nextTotal ?? 0)} soal.`
      )
    }

    setLogOpen(false)
  }

  const handleUndo = () => {
    const res = undoLastQuestionLog()
    if (res.ok && res.undone) {
      const code =
        SUBTES.find((s) => s.id === res.undone?.subtesId)?.singkat ??
        res.undone.subtesId.toUpperCase()
      onToast(
        `Log ${code} dibatalkan`,
        `Mengurangi ${formatIdNumber(res.undone.count)} soal dari catatan terakhir.`
      )
    }
  }

  const lastLogSubtesCode = lastQuestionLog
    ? SUBTES.find((s) => s.id === lastQuestionLog.subtesId)?.singkat ??
      lastQuestionLog.subtesId.toUpperCase()
    : null

  return (
    <section
      aria-labelledby="milestone-soal-heading"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className={cn("flex items-center justify-between gap-2 p-3 sm:p-4", (expanded || logOpen) && "border-b border-border")}>
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          aria-controls="milestone-soal-list"
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="min-w-0">
            <h2
              id="milestone-soal-heading"
              className="flex items-center gap-1.5 text-balance text-base font-bold text-foreground sm:text-lg"
            >
              <span>Milestone soal</span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                  expanded && "rotate-180"
                )}
              />
            </h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums">
              {formatIdNumber(totalQuestions)} soal tercatat
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setError(null)
            setLogOpen((open) => !open)
          }}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary-strong px-3.5 text-xs font-semibold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 sm:text-sm"
        >
          {logOpen ? (
            <>
              <X aria-hidden="true" className="size-4" />
              Tutup
            </>
          ) : (
            <>
              <Plus aria-hidden="true" className="size-4" />
              Log Soal
            </>
          )}
        </button>
      </div>

      {/* Form Log Soal cepat (manual / offline) */}
      {logOpen && (
        <div className="border-b border-border bg-background/60 p-3 sm:p-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Pilih subtes">
              {SUBTES.map((subtes) => {
                const active = selectedSubtes === subtes.id
                const theme = SUBTEST_BADGE_THEME[subtes.singkat]
                return (
                  <button
                    key={subtes.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedSubtes(subtes.id)}
                    className={cn(
                      "min-h-11 rounded-md border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-transparent text-white"
                        : "border-border bg-surface text-foreground hover:bg-background"
                    )}
                    style={
                      active ? { backgroundColor: theme?.color ?? "#116D51" } : undefined
                    }
                  >
                    {subtes.singkat}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {QUESTION_QUICK_ADD.map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => submitLog(qty)}
                  className="inline-flex min-h-11 items-center rounded-md border border-border bg-surface px-3 font-mono text-xs font-semibold tabular-nums text-foreground hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  +{qty}
                </button>
              ))}

              <form
                className="flex flex-1 items-center gap-2 sm:flex-none"
                onSubmit={(e) => {
                  e.preventDefault()
                  submitLog(countInput)
                }}
              >
                <input
                  type="number"
                  inputMode="numeric"
                  min={QUESTION_LOG_MIN}
                  max={QUESTION_LOG_MAX}
                  value={countInput}
                  onChange={(e) => setCountInput(e.target.value)}
                  aria-label="Jumlah soal dikerjakan"
                  className="min-h-11 w-24 rounded-md border border-input bg-surface px-3 font-mono text-base tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-md bg-primary-strong px-4 text-sm font-semibold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Simpan
                </button>
              </form>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-destructive-strong">
                {error}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Riwayat 1 baris + undo */}
      {lastQuestionLog && lastLogSubtesCode && (
        <div className="flex items-center justify-between gap-2 border-b border-border bg-background/30 px-3 py-2 text-xs sm:px-4">
          <span className="text-muted-foreground tabular-nums">
            Terakhir:{" "}
            <span className="font-semibold text-foreground">
              +{formatIdNumber(lastQuestionLog.count)} soal {lastLogSubtesCode}
            </span>
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex min-h-11 items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-muted-foreground hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Urungkan
          </button>
        </div>
      )}

      {/* 7 baris progresif (1 per subtes) */}
      <ul
        id="milestone-soal-list"
        hidden={!expanded}
        className="divide-y divide-border"
        aria-label="Progres milestone soal per subtes"
      >
        {questionProgress.map((item) => {
          const theme = SUBTEST_BADGE_THEME[item.code] ?? {
            label: item.name,
            color: "#116D51",
            bg: "rgba(17, 109, 81, 0.12)",
          }
          const span = Math.max(1, item.stageMax - item.stageMin)
          const fillPct = Math.min(
            100,
            Math.max(0, ((item.totalQuestions - item.stageMin) / span) * 100)
          )

          return (
            <li key={item.subtesId} className="space-y-2.5 p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex min-w-11 items-center justify-center rounded-md px-2 py-0.5 text-xs font-bold",
                      item.unlocked500 && "ring-2 ring-offset-1 ring-offset-surface"
                    )}
                    style={{
                      backgroundColor: theme.bg,
                      color: theme.color,
                      ...(item.unlocked500 ? { boxShadow: `0 0 0 1px ${theme.color}` } : {}),
                    }}
                  >
                    {item.code}
                  </span>
                  <span className="text-sm font-semibold text-foreground">
                    {item.stage === 2 ? "Tahap 2" : "Tahap 1"}
                  </span>
                  {item.unlocked100 && !item.unlocked500 && (
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                      100+
                    </span>
                  )}
                  {item.unlocked500 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-strong">
                      <Check aria-hidden="true" className="size-3" />
                      500
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                    {formatIdNumber(item.totalQuestions)} / {formatIdNumber(item.stageMax)} soal
                  </span>
                  {(item.unlocked100 || item.unlocked500) && (
                    <button
                      type="button"
                      onClick={() =>
                        openRecapFor(item, item.unlocked500 ? 500 : 100, false)
                      }
                      className="inline-flex min-h-11 items-center gap-1 rounded-md border border-border bg-surface px-3 text-xs font-semibold text-foreground hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Award aria-hidden="true" className="size-3.5" style={{ color: theme.color }} />
                      Kartu Rekap
                    </button>
                  )}
                </div>
              </div>

              {/* Garis node bertingkat */}
              <div className="relative pt-1">
                <div className="h-1.5 w-full rounded-full bg-background">
                  <div
                    className="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${fillPct}%`, backgroundColor: theme.color }}
                  />
                </div>
                <div className="mt-2 grid grid-cols-5 gap-1">
                  {item.nodes.map((node) => {
                    const pulse = justReachedIds.has(node.id)
                    return (
                      <div
                        key={node.id}
                        className="flex flex-col items-center text-center"
                      >
                        <span
                          className={cn(
                            "flex size-5 items-center justify-center rounded-full border text-[11px] font-bold transition-transform duration-200 motion-reduce:transition-none",
                            node.reached
                              ? "border-transparent text-white"
                              : "border-border bg-surface text-muted-foreground",
                            pulse && "scale-125"
                          )}
                          style={
                            node.reached ? { backgroundColor: theme.color } : undefined
                          }
                          aria-label={`${node.value} soal ${node.reached ? "tercapai" : "belum tercapai"}`}
                        >
                          {node.reached ? <Check className="size-3" /> : ""}
                        </span>
                        <span
                          className={cn(
                            "mt-1 font-mono text-[11px] tabular-nums",
                            node.reached
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground"
                          )}
                        >
                          {node.value}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {item.nextTarget !== null && item.remaining <= 25 && item.stage === 1 && (
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  Tinggal {formatIdNumber(item.remaining)} soal lagi ke {item.nextTarget}
                </p>
              )}
              {item.nextTarget !== null && item.remaining <= 100 && item.stage === 2 && (
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  Tinggal {formatIdNumber(item.remaining)} soal lagi ke {item.nextTarget}
                </p>
              )}
            </li>
          )
        })}
      </ul>

      <QuestionRecapCard
        data={recap?.data ?? null}
        celebrate={recap?.celebrate ?? false}
        onClose={() => setRecap(null)}
      />
    </section>
  )
}
