"use client"

import { JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal, useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  XCircle,
} from "lucide-react"
import { STORAGE_KEYS, SUBTES } from "@/lib/constants"
import {
  normalizeChecklistProgress,
  normalizeStudyMaterialSelection,
} from "@/lib/normalize"
import { getTopicStudyContent } from "@/lib/study-content"
import {
  MAX_REVIEW_COUNT,
  type ChecklistProgress,
  type ChecklistState,
  type StudyMaterialSelection,
} from "@/lib/types"
import { useLocalStorageState } from "@/lib/use-local-storage"
import {
  calculateReviewStatus,
  cn,
  getChecklistItemStatus,
  getMasteryLabel,
  localDateKey,
} from "@/lib/utils"
import { Button } from "@/components/ui/button"

const OPTION_LETTERS = ["A", "B", "C", "D", "E"] as const
const REVIEW_LOGS_STORAGE_KEY = "trekin-review-logs-v1"

interface ReviewSessionLog {
  subtesId: string
  itemIndex: number
  completedAt: string
  correctCount: number
  totalQuestions: number
  reviewCountAfter: number
}

function isReviewDue(item?: ChecklistProgress): boolean {
  if (!item) return false
  if (getChecklistItemStatus(item) !== "dipelajari") return false
  if (!item.tanggalMulai) return true
  return calculateReviewStatus(item.tanggalMulai, item.reviewCount).isDue
}

function formatIndonesianDate(dateKey: string | null): string {
  if (!dateKey) return "—"
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey)
  if (!parts) return dateKey
  const date = new Date(
    Number(parts[1]),
    Number(parts[2]) - 1,
    Number(parts[3])
  )
  if (Number.isNaN(date.getTime())) return dateKey
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

function normalizeReviewLogs(raw: unknown): ReviewSessionLog[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (entry): entry is ReviewSessionLog =>
        Boolean(entry) &&
        typeof entry === "object" &&
        typeof (entry as ReviewSessionLog).subtesId === "string" &&
        typeof (entry as ReviewSessionLog).itemIndex === "number" &&
        typeof (entry as ReviewSessionLog).completedAt === "string" &&
        typeof (entry as ReviewSessionLog).correctCount === "number" &&
        typeof (entry as ReviewSessionLog).totalQuestions === "number" &&
        typeof (entry as ReviewSessionLog).reviewCountAfter === "number"
    )
    .slice(-100)
}

export function DeepLearningReview({
  subtesId,
  onBackToChecklist,
}: {
  subtesId: string
  onBackToChecklist: (focusSubtesId?: string) => void
}) {
  const [progress, setProgress, progressReady] =
    useLocalStorageState<ChecklistState>(
      STORAGE_KEYS.checklist,
      {},
      normalizeChecklistProgress
    )
  const [selection, setSelection, selectionReady] =
    useLocalStorageState<StudyMaterialSelection | null>(
      STORAGE_KEYS.studyMaterial,
      null,
      normalizeStudyMaterialSelection
    )
  const [reviewLogs, setReviewLogs] = useLocalStorageState<ReviewSessionLog[]>(
    REVIEW_LOGS_STORAGE_KEY,
    [],
    normalizeReviewLogs
  )

  const subtes = useMemo(
    () => SUBTES.find((item) => item.id === subtesId) ?? SUBTES[0],
    [subtesId]
  )

  const activeItemIndex = useMemo(() => {
    if (selection && selection.subtesId === subtes.id) {
      return selection.itemIndex
    }
    const dueIdx = subtes.items.findIndex((_, idx) =>
      isReviewDue(progress[subtes.id]?.[idx])
    )
    if (dueIdx >= 0) return dueIdx
    return 0
  }, [progress, selection, subtes])

  const topicTitle = subtes.items[activeItemIndex] ?? subtes.items[0]
  const itemProgress = progress[subtes.id]?.[activeItemIndex]
  const currentStatus = getChecklistItemStatus(itemProgress)
  const currentReviewCount = itemProgress?.reviewCount ?? 0

  const studyContent = useMemo(
    () => getTopicStudyContent(subtes.id, activeItemIndex, topicTitle),
    [activeItemIndex, subtes.id, topicTitle]
  )

  const [showTrap, setShowTrap] = useState(false)
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({})
  const [checkedQuestions, setCheckedQuestions] = useState<
    Record<string, boolean>
  >({})
  const [sessionOutcome, setSessionOutcome] = useState<
    null | { type: "advanced" | "repeat"; newCount: number }
  >(null)

  useEffect(() => {
    setShowTrap(false)
    setSelectedAnswers({})
    setCheckedQuestions({})
    setSessionOutcome(null)
  }, [subtes.id, activeItemIndex])

  const allQuestionsChecked = studyContent.questions.every(
    (q: { id: string | number }) => checkedQuestions[q.id]
  )
  const correctCount = studyContent.questions.reduce((sum: number, q: { id: string | number; correctIndex: number }) => {
    if (checkedQuestions[q.id] && selectedAnswers[q.id] === q.correctIndex) {
      return sum + 1
    }
    return sum
  }, 0)

  const nextDueTopic = useMemo(() => {
    for (const s of SUBTES) {
      for (let i = 0; i < s.items.length; i += 1) {
        if (s.id === subtes.id && i === activeItemIndex) continue
        if (isReviewDue(progress[s.id]?.[i])) {
          return {
            subtesId: s.id,
            subtesSingkat: s.singkat,
            itemIndex: i,
            title: s.items[i],
          }
        }
      }
    }
    return null
  }, [activeItemIndex, progress, subtes.id])

  const topicLogs = useMemo(
    () =>
      reviewLogs
        .filter(
          (log) =>
            log.subtesId === subtes.id && log.itemIndex === activeItemIndex
        )
        .slice(-3)
        .reverse(),
    [activeItemIndex, reviewLogs, subtes.id]
  )

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (checkedQuestions[questionId]) return
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  const handleCheckQuestion = (questionId: string) => {
    if (selectedAnswers[questionId] === undefined) return
    setCheckedQuestions((prev) => ({ ...prev, [questionId]: true }))
  }

  const handleAdvanceReview = () => {
    const existing = progress[subtes.id]?.[activeItemIndex]
    const nextCount = Math.min(MAX_REVIEW_COUNT, (existing?.reviewCount ?? 0) + 1)
    const today = localDateKey()

    setProgress((prev) => ({
      ...prev,
      [subtes.id]: {
        ...(prev[subtes.id] ?? {}),
        [activeItemIndex]: {
          status: "dipelajari",
          tanggalMulai: existing?.tanggalMulai ?? today,
          lastReviewDate: today,
          reviewCount: nextCount,
        },
      },
    }))

    setReviewLogs((prev) => [
      ...prev,
      {
        subtesId: subtes.id,
        itemIndex: activeItemIndex,
        completedAt: today,
        correctCount,
        totalQuestions: studyContent.questions.length,
        reviewCountAfter: nextCount,
      },
    ])

    setSessionOutcome({ type: "advanced", newCount: nextCount })
  }

  const handleRepeatTomorrow = () => {
    const existing = progress[subtes.id]?.[activeItemIndex]
    const keepCount = Math.min(MAX_REVIEW_COUNT - 1, existing?.reviewCount ?? 0)
    const today = localDateKey()

    setProgress((prev) => ({
      ...prev,
      [subtes.id]: {
        ...(prev[subtes.id] ?? {}),
        [activeItemIndex]: {
          status: "dipelajari",
          tanggalMulai: today,
          lastReviewDate: today,
          reviewCount: keepCount,
        },
      },
    }))

    setSessionOutcome({ type: "repeat", newCount: keepCount })
  }

  const handleOpenNextDue = () => {
    if (!nextDueTopic) return
    setSelection({
      subtesId: nextDueTopic.subtesId,
      itemIndex: nextDueTopic.itemIndex,
    })
    window.location.hash = `#deep-learning/${nextDueTopic.subtesId}`
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (!progressReady || !selectionReady) {
    return (
      <div className="py-16 text-center" role="status" aria-live="polite">
        <p className="text-sm font-semibold text-foreground">
          Memuat sesi pendalaman...
        </p>
      </div>
    )
  }

  const schedule = calculateReviewStatus(
    itemProgress?.tanggalMulai ?? null,
    currentReviewCount
  )

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Topic Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <button
          type="button"
          onClick={() => onBackToChecklist(subtes.id)}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Kembali ke Checklist {subtes.singkat}</span>
        </button>

        <div className="flex items-center gap-2">
          <label
            htmlFor="pilih-topik-pendalaman"
            className="text-xs font-medium text-muted-foreground"
          >
            Topik dalam {subtes.singkat}:
          </label>
          <select
            id="pilih-topik-pendalaman"
            value={activeItemIndex}
            onChange={(event) => {
              const idx = Number(event.target.value)
              setSelection({ subtesId: subtes.id, itemIndex: idx })
            }}
            className="min-h-11 max-w-\[260px\] rounded-lg border border-input bg-background px-3 text-base font-medium text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {subtes.items.map((title, idx) => (
              <option key={title} value={idx}>
                {idx + 1}. {title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Header Topik Sesi Pendalaman */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
          <span className="font-mono font-semibold text-primary">
            {subtes.singkat}
          </span>
          <span aria-hidden="true">·</span>
          <span>{subtes.nama}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-medium tabular-nums text-foreground">
            {currentStatus === "paham"
              ? "Yakin (3/3)"
              : getMasteryLabel(currentReviewCount)}
          </span>
          {currentStatus === "dipelajari" ? (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-medium tabular-nums",
                  schedule.isDue ? "text-warning-strong" : "text-muted-foreground"
                )}
              >
                <CalendarClock aria-hidden="true" className="size-3.5" />
                <span>
                  {!itemProgress?.tanggalMulai
                    ? "Siap dimulai"
                    : schedule.isDue
                      ? schedule.isOverdue
                        ? `Telat ${schedule.lateDays} hari`
                        : "Jatuh tempo hari ini"
                      : `Berikutnya H+${schedule.targetDays}`}
                </span>
              </span>
            </>
          ) : null}
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-balance text-foreground sm:text-3xl">
          {topicTitle}
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="space-y-8">
          {/* Tahap 1: Kilas Konsep & Jebakan Soal */}
          <section
            aria-labelledby="tahap-kilas-konsep"
            className="space-y-4 rounded-xl border border-border bg-background p-4 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BookOpen aria-hidden="true" className="size-4 text-primary" />
                <h2
                  id="tahap-kilas-konsep"
                  className="text-lg font-semibold text-foreground"
                >
                  01. Kilas Konsep &amp; Strategi
                </h2>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                Active Recall
              </span>
            </div>

            <p className="text-[15px] leading-relaxed text-foreground/90">
              {studyContent.summary}
            </p>

            <ul className="space-y-2 border-t border-border pt-4">
              {studyContent.keyPoints.map((point: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined, index: Key | null | undefined) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                >
                  <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-primary">
                    {String(index + 1).padStart(2, "0")}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setShowTrap((prev) => !prev)}
                aria-expanded={showTrap}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-semibold text-warning-strong hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {showTrap ? (
                  <EyeOff aria-hidden="true" className="size-3.5" />
                ) : (
                  <Eye aria-hidden="true" className="size-3.5" />
                )}
                <span>
                  {showTrap
                    ? "Sembunyikan catatan jebakan umum"
                    : "Lihat jebakan umum yang sering mengecoh"}
                </span>
              </button>

              {showTrap ? (
                <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm leading-relaxed text-warning-strong">
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <p>{studyContent.commonTrap}</p>
                </div>
              ) : null}
            </div>
          </section>

          {/* Tahap 2: Latihan Soal HOTS Interaktif */}
          <section aria-labelledby="tahap-latihan-soal" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="tahap-latihan-soal"
                className="text-lg font-semibold text-foreground"
              >
                02. Latihan Soal HOTS Interaktif
              </h2>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {Object.keys(checkedQuestions).length}/
                {studyContent.questions.length} diperiksa
                {Object.keys(checkedQuestions).length > 0
                  ? ` · ${correctCount} benar`
                  : ""}
              </span>
            </div>

            <div className="space-y-5">
              {studyContent.questions.map((question: { id: Key | null | undefined; correctIndex: number; passage: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; prompt: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; options: any[]; explanation: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined }, qIndex: number) => {
                const chosen = selectedAnswers[question.id]
                const isChecked = Boolean(checkedQuestions[question.id])
                const isCorrect = isChecked && chosen === question.correctIndex

                return (
                  <article
                    key={question.id}
                    className="space-y-4 rounded-xl border border-border bg-background p-4 sm:p-6"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="font-mono font-semibold text-foreground">
                        Soal {qIndex + 1} dari {studyContent.questions.length}
                      </span>
                      {isChecked ? (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 font-semibold",
                            isCorrect
                              ? "text-success-strong"
                              : "text-destructive-strong"
                          )}
                        >
                          {isCorrect ? (
                            <CheckCircle2 aria-hidden="true" className="size-4" />
                          ) : (
                            <XCircle aria-hidden="true" className="size-4" />
                          )}
                          <span>
                            {isCorrect ? "Jawaban Benar" : "Perlu Tinjauan"}
                          </span>
                        </span>
                      ) : null}
                    </div>

                    {question.passage ? (
                      <blockquote className="rounded-lg border border-border bg-surface/70 px-4 py-3.5 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                        {question.passage}
                      </blockquote>
                    ) : null}

                    <p className="text-[15px] font-medium leading-relaxed text-foreground">
                      {question.prompt}
                    </p>

                    <div
                      className="space-y-2"
                      role="radiogroup"
                      aria-label={`Pilihan soal ${qIndex + 1}`}
                    >
                      {question.options.map((optionText: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined, optIndex: Key | null | undefined) => {
                        const selected = chosen === optIndex
                        const isRightOption = optIndex === question.correctIndex

                        return (
                          <button
                            key={optIndex}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={isChecked}
                            onClick={() =>
                              handleSelectOption(question.id, optIndex)
                            }
                            className={cn(
                              "flex min-h-11 w-full cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
                              !isChecked &&
                                selected &&
                                "border-primary bg-primary-soft/60 text-foreground",
                              !isChecked &&
                                !selected &&
                                "border-border bg-background text-foreground hover:bg-surface/70",
                              isChecked &&
                                isRightOption &&
                                "border-success/50 bg-success-soft text-success-strong",
                              isChecked &&
                                selected &&
                                !isRightOption &&
                                "border-destructive/40 bg-destructive-soft text-destructive-strong",
                              isChecked &&
                                !selected &&
                                !isRightOption &&
                                "border-border/70 bg-background text-muted-foreground opacity-75"
                            )}
                          >
                            <span className="mt-0.5 font-mono text-xs font-semibold">
                              {OPTION_LETTERS[optIndex]}.
                            </span>
                            <span className="flex-1 leading-snug">
                              {optionText}
                            </span>
                          </button>
                        )
                      })}
                    </div>

                    {!isChecked ? (
                      <div className="pt-1">
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={chosen === undefined}
                          onClick={() => handleCheckQuestion(question.id)}
                        >
                          Periksa Jawaban
                        </Button>
                      </div>
                    ) : (
                      <div className="rounded-lg border border-border bg-surface/60 px-4 py-3.5 text-sm leading-relaxed text-foreground/90">
                        <p className="text-xs font-semibold text-foreground">
                          Pembahasan
                        </p>
                        <p className="mt-1 text-muted-foreground">
                          {question.explanation}
                        </p>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </section>
        </div>

        {/* Panel Kanan: Evaluasi Spaced Repetition */}
        <aside className="space-y-4 lg:sticky lg:top-20">
          <div className="space-y-4 rounded-xl border border-border bg-background p-4 sm:p-5">
            <div className="border-b border-border pb-3">
              <h2 className="text-base font-semibold text-foreground">
                03. Evaluasi &amp; Jadwal Review
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Catat hasil sesi ini untuk memperbarui tahap penguasaan materi
                di checklist.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tahap saat ini</span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {currentReviewCount}/{MAX_REVIEW_COUNT}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Skor latihan sesi ini
                </span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {correctCount}/{studyContent.questions.length} benar
                </span>
              </div>
            </div>

            {sessionOutcome ? (
              <div
                role="status"
                className="space-y-2 rounded-lg border border-success/30 bg-success-soft p-4"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-success-strong">
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  <span>
                    {sessionOutcome.type === "advanced"
                      ? sessionOutcome.newCount >= MAX_REVIEW_COUNT
                        ? "Topik ini resmi Yakin (3/3)"
                        : `Pendalaman ${sessionOutcome.newCount}/3 tercatat`
                      : "Dijadwalkan ulang untuk besok"}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-success-strong/90">
                  {sessionOutcome.type === "advanced"
                    ? sessionOutcome.newCount >= MAX_REVIEW_COUNT
                      ? "Seluruh tiga tahap spaced repetition selesai. Kamu bisa fokus ke topik lain yang masih jatuh tempo."
                      : "Jadwal review berikutnya disesuaikan otomatis untuk penguatan memori jangka panjang."
                    : "Tahap tidak dinaikkan dulu agar kamu bisa mengulang konsep ini besok."}
                </p>

                <div className="flex flex-col gap-2 pt-2">
                  {nextDueTopic ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleOpenNextDue}
                      className="w-full justify-between"
                    >
                      <span className="truncate">
                        Lanjut: {nextDueTopic.subtesSingkat} ·{" "}
                        {nextDueTopic.title}
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                    </Button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onBackToChecklist(subtes.id)}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Kembali ke Checklist
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                <Button
                  variant="primary"
                  onClick={handleAdvanceReview}
                  className="h-11 w-full"
                >
                  <CheckCircle2 aria-hidden="true" className="size-4" />
                  <span>
                    {currentReviewCount >= MAX_REVIEW_COUNT - 1
                      ? "Tandai Yakin (3/3)"
                      : `Selesaikan Pendalaman (${currentReviewCount + 1}/3)`}
                  </span>
                </Button>

                <button
                  type="button"
                  onClick={handleRepeatTomorrow}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  <span>Masih Ragu, Ulangi Besok</span>
                </button>

                {!allQuestionsChecked ? (
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Tip: Periksa seluruh soal latihan terlebih dahulu sebelum
                    mencatat pendalaman agar evaluasi lebih akurat.
                  </p>
                ) : null}
              </div>
            )}

            {topicLogs.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-3">
                <h3 className="text-xs font-semibold text-foreground">
                  Riwayat Sesi Topik Ini
                </h3>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  {topicLogs.map((log, i) => (
                    <li
                      key={`${log.completedAt}-${i}`}
                      className="flex items-center justify-between gap-2 tabular-nums"
                    >
                      <span>{formatIndonesianDate(log.completedAt)}</span>
                      <span className="font-mono text-foreground">
                        {log.correctCount}/{log.totalQuestions} benar · Tahap{" "}
                        {log.reviewCountAfter}/3
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  )
}
