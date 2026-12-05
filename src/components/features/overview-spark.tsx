"use client"

import { useState } from "react"
import {
  ArrowRight,
  Flame,
  Sparkles,
} from "lucide-react"
import { SUBTES } from "@/lib/constants"
import type { SubtesRecommendation } from "@/lib/recommendation"
import { cn } from "@/lib/utils"
import { WeeklyHeatmap, type HeatmapDay } from "@/components/ui/weekly-heatmap"

type OverviewSparkSectionProps = {
  streakDays?: number
  studiedToday?: boolean
  recommendations?: SubtesRecommendation[]
  onPickSubtes?: (subtesName: string) => void
}

const SUBTES_STARTER_GUIDE: Record<
  string,
  { focus: string; firstStep: string }
> = {
  PU: {
    focus: "Silogisme, deduksi/induksi, dan hubungan sebab-akibat.",
    firstStep: "Kerjakan 8 soal penalaran logis lalu cek pola jebakan opsi.",
  },
  PPU: {
    focus: "Makna kata konteks, sinonim/antonim, dan frasa idiomatik.",
    firstStep: "Baca 2 paragraf pendek dan catat istilah baru yang muncul.",
  },
  PBM: {
    focus: "Ejaan (PUEBI/EYD), tanda baca, kalimat efektif, dan struktur paragraf.",
    firstStep: "Latihan 10 soal perbaikan kalimat dan periksa alasan aturan bakunya.",
  },
  PK: {
    focus: "Aljabar dasar, persamaan, pecahan, dan logika angka cepat.",
    firstStep: "Selesaikan 6 soal hitungan tanpa kalkulator dalam batas 10 menit.",
  },
  LBI: {
    focus: "Ide pokok, simpulan tersirat, dan argumen penulis pada teks panjang.",
    firstStep: "Baca 1 teks opini dan rangkum inti tiap paragraf dalam 1 kalimat.",
  },
  LBE: {
    focus: "Main idea, inference, vocabulary in context, dan tone penulis.",
    firstStep: "Baca 1 passage bahasa Inggris lalu tandai kalimat kunci tiap paragraf.",
  },
  PM: {
    focus: "Penerapan konsep matematika ke soal cerita, grafik, dan peluang.",
    firstStep: "Pilih 3 soal cerita, gambar sketsanya dulu, baru hitung angkanya.",
  },
}

type FlameStage = "off" | "spark" | "steady" | "blazing"

function getFlameStage(days: number): {
  stage: FlameStage
  label: string
  caption: string
} {
  if (days <= 0) {
    return {
      stage: "off",
      label: "Api belum menyala",
      caption: "Jalankan 1 sesi fokus hari ini untuk menyalakan streak pertamamu.",
    }
  }
  if (days < 3) {
    return {
      stage: "spark",
      label: "Nyala awal",
      caption: "Langkah pertama sudah tercatat. Lanjutkan besok biar apinya stabil.",
    }
  }
  if (days < 7) {
    return {
      stage: "steady",
      label: "Nyala stabil",
      caption: "Ritme belajarmu mulai terbentuk. Pertahankan satu sesi tiap hari.",
    }
  }
  return {
    stage: "blazing",
    label: "Konsisten penuh",
    caption: "Tujuh hari atau lebih tanpa putus. Jaga tempo tanpa perlu memaksakan durasi.",
  }
}

export function StreakFlameIllustration({ days }: { days: number }) {
  const { stage } = getFlameStage(days)
  const isLit = stage !== "off"

  return (
    <div
      className={cn(
        "relative flex size-16 shrink-0 items-center justify-center rounded-xl sm:size-20",
        isLit ? "bg-warning-soft" : "bg-background"
      )}
    >
      <svg
        viewBox="0 0 64 72"
        className="h-12 w-12 transition-transform duration-200 motion-reduce:transition-none sm:h-14 sm:w-14"
        aria-hidden="true"
      >
        <ellipse
          cx="32"
          cy="64"
          rx={stage === "blazing" ? 17 : isLit ? 14 : 11}
          ry="3.5"
          className={cn(
            isLit ? "fill-warning/25" : "fill-muted-foreground/20"
          )}
        />

        {stage === "off" ? (
          <path
            d="M34 14 C40 22, 46 29, 46 41 C46 50, 40 57, 32 57 C24 57, 18 50, 18 41 C18 33, 23 27, 26 22 C26.5 26, 29 27.5, 30.5 27.5 C29.5 22.5, 31.5 17.5, 34 14 Z"
            className="fill-none stroke-muted-foreground stroke-[2.2]"
            strokeLinejoin="round"
          />
        ) : null}

        {stage === "spark" ? (
          <>
            <path
              d="M33 22 C38 29, 43 34, 43 43 C43 50.5, 38 56, 32 56 C26 56, 21 50.5, 21 43 C21 36, 25 31, 28 27 C28.5 30, 30 31.5, 31 31.5 C30.5 27.5, 31.5 24.5, 33 22 Z"
              className="fill-warning"
            />
            <path
              d="M32 38 C34.8 41.5, 36.5 44.5, 36.5 48 C36.5 51, 34.5 53.5, 32 53.5 C29.5 53.5, 27.5 51, 27.5 48 C27.5 45, 29.5 42, 32 38 Z"
              className="fill-warning-soft"
            />
          </>
        ) : null}

        {stage === "steady" || stage === "blazing" ? (
          <>
            <path
              d="M34 10 C42 20, 50 28, 50 41 C50 51.5, 42 59, 32 59 C21.5 59, 14 51.5, 14 40.5 C14 31, 20 24, 24 18 C24.5 23, 27.5 25, 29.5 25 C28 19, 30.5 13.5, 34 10 Z"
              className="fill-warning"
            />
            <path
              d="M32 33 C36.5 38.5, 39 43, 39 48.5 C39 52.8, 35.9 56, 32 56 C28.1 56, 25 52.8, 25 48.5 C25 44.5, 27.5 41, 30 38.5 C30 41, 31.2 42.2, 32 42.2 C32.5 39.5, 32.2 36.5, 32 33 Z"
              className="fill-warning-soft"
            />
          </>
        ) : null}

        {stage === "blazing" ? (
          <>
            <circle cx="13" cy="21" r="2.2" className="fill-warning" />
            <circle cx="51" cy="17" r="2" className="fill-warning" />
            <circle cx="48" cy="28" r="1.5" className="fill-warning/75" />
          </>
        ) : null}
      </svg>
    </div>
  )
}

// --- PERUBAHAN 1: Menambahkan prop recommendations untuk Quick Actions ---
export function StreakPanel({
  streakDays,
  studiedToday = false,
  recommendations = [],
  weekDays = [],
  todayKey = null,
}: {
  streakDays: number
  studiedToday?: boolean
  recommendations?: { id: string; singkat: string }[]
  weekDays?: HeatmapDay[]
  todayKey?: string | null
}) {
  const { label, caption } = getFlameStage(streakDays)
  const isLit = streakDays > 0

  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between gap-4 rounded-xl border p-5 sm:p-6",
        isLit
          ? "border-warning/30 bg-warning-soft/45"
          : "border-border bg-surface"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-warning-strong">
            <Flame className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Streak Belajar · {label}</span>
          </div>
          <p className="font-mono text-3xl font-bold leading-none tabular-nums text-foreground">
            {streakDays}{" "}
            <span className="font-sans text-sm font-semibold text-muted-foreground">
              hari
            </span>
          </p>
        </div>

        <StreakFlameIllustration days={streakDays} />
      </div>

      {/* Weekly heatmap — 7 bar vertikal Mon–Sun */}
      {weekDays.length === 7 ? (
        <WeeklyHeatmap days={weekDays} todayKey={todayKey} />
      ) : null}

      {/* Caption di bawah heatmap */}
      <p className="text-xs leading-5 text-muted-foreground">{caption}</p>

      {/* PERUBAHAN 2: Mengganti link "Mulai timer" dengan Quick Actions (Tombol Belajar) */}
      <div className="mt-auto border-t border-border/80 pt-4">
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          {studiedToday
            ? "Mau tambah sesi belajar lagi?"
            : "Belum ada sesi hari ini. Ayo mulai:"}
        </p>
        <div className="flex flex-wrap gap-2">
          {recommendations.length > 0 ? (
            recommendations.map((sub) => (
              <a
                key={sub.id}
                href={`#timer/${sub.id}`}
                className="inline-flex min-h-11 flex-1 items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-none"
              >
                <span>
                  Mulai Belajar <span className="font-mono font-bold">{sub.singkat}</span>
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            ))
          ) : (
            <a
              href="#timer"
              className="inline-flex min-h-11 flex-1 items-center justify-between gap-2 rounded-lg bg-primary-strong px-4 py-2 text-xs font-bold text-primary-foreground shadow-press transition-colors hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none"
            >
              <span>Mulai Sesi Fokus</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export function OverviewSparkSection({
  recommendations,
  onPickSubtes,
}: Pick<OverviewSparkSectionProps, "recommendations" | "onPickSubtes">) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const recommended = recommendations?.[0] ?? null
  const activeId = selectedId ?? recommended?.id ?? SUBTES[0].id
  const currentSubtes =
    SUBTES.find((subtes) => subtes.id === activeId) ?? SUBTES[0]
  const currentRecommendation =
    recommendations?.find((item) => item.id === currentSubtes.id) ?? null
  const guide = SUBTES_STARTER_GUIDE[currentSubtes.singkat] ?? {
    focus: "Pahami konsep dasar lalu kerjakan latihan bertahap.",
    firstStep: "Mulai dari 5-10 soal dan bahas bagian yang masih ragu.",
  }
  const statusTone = currentRecommendation
    ? currentRecommendation.status === "Sudah aman"
      ? "bg-success-soft text-success-strong"
      : currentRecommendation.status === "Perlu peningkatan"
        ? "bg-destructive-soft text-destructive-strong"
        : currentRecommendation.status === "Cukup stabil"
          ? "bg-warning-soft text-warning-strong"
          : "bg-surface text-muted-foreground"
    : ""

  return (
    <section
      aria-labelledby="starter-subtes-heading"
      className="rounded-xl border border-border bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        
        {/* Sisi Kiri: Informasi & Pemilihan Subtes */}
        <div className="space-y-4 lg:col-span-5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <span>
              {recommended ? "Rekomendasi Hari Ini" : "Langkah Pertama"} · 1
              dari {SUBTES.length} Subtes
            </span>
          </div>
          <div>
            <h2
              id="starter-subtes-heading"
              className="text-base font-bold tracking-tight text-foreground sm:text-lg"
            >
              {recommended
                ? `Mulai dari ${recommended.singkat}, satu langkah kecil hari ini`
                : "Bingung mulai dari mana?"}
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {recommended
                ? "Rekomendasi dihitung dari skor tryout, progres materi, dan ritme belajarmu. Alasan lengkapnya ada di panel kanan."
                : "Pilih satu subtes dulu biar fokusmu tidak pecah."}
            </p>
          </div>

          {/* PERUBAHAN 3: Membuat tombol pilihan subtes menjadi Pill/Badge kecil (Hanya Singkatan) */}
          <div
            role="group"
            aria-label="Pilih salah satu dari 7 subtes SNBT"
            className="flex flex-wrap gap-2"
          >
            {SUBTES.map((item) => {
              const isSelected = item.id === currentSubtes.id
              const isRecommended = item.id === recommended?.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  title={`${item.nama}${isRecommended ? " — direkomendasikan" : ""}`}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  )}
                >
                  {item.singkat}
                  {isRecommended ? (
                    <Sparkles
                      aria-hidden="true"
                      className={cn(
                        "size-3",
                        isSelected ? "text-primary-foreground" : "text-primary"
                      )}
                    />
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        {/* Sisi Kanan: Detail Materi yang Dipilih (dipisah dengan garis struktural, bukan nested card) */}
        <div className="flex flex-col justify-between gap-4 border-t border-border pt-5 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold tracking-tight text-foreground">
                {currentSubtes.nama}
              </h3>
              {currentRecommendation ? (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-bold",
                    statusTone
                  )}
                >
                  {currentRecommendation.status}
                </span>
              ) : (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-primary">
                  {currentSubtes.singkat}
                </span>
              )}
            </div>

            {currentRecommendation ? (
              <>
                <ul className="space-y-1.5">
                  {currentRecommendation.reasons.map((reason) => (
                    <li
                      key={reason}
                      className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>

                <dl className="grid grid-cols-3 divide-x divide-border border-y border-border py-2.5 text-center">
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Rata-rata
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                      {currentRecommendation.averageScore ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Vs acuan
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                      {currentRecommendation.scoreGap === null
                        ? "—"
                        : currentRecommendation.scoreGap >= 0
                          ? `+${currentRecommendation.scoreGap}`
                          : currentRecommendation.scoreGap}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Materi
                    </dt>
                    <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-foreground">
                      {currentRecommendation.masteryPct}%
                    </dd>
                    {/* Mini progress bar dengan shimmer jika masih awal */}
                    <div
                      aria-hidden="true"
                      className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-progress-track"
                    >
                      <div
                        className={cn(
                          "h-full rounded-full bg-primary transition-all",
                          currentRecommendation.masteryPct > 0 &&
                            currentRecommendation.masteryPct < 25
                            ? "animate-pulse motion-reduce:animate-none"
                            : ""
                        )}
                        style={{ width: `${currentRecommendation.masteryPct}%` }}
                      />
                    </div>
                  </div>
                </dl>

                {currentRecommendation.suggestedMaterials.length > 0 ? (
                  <div className="border-t border-border pt-3">
                    <p className="text-xs font-semibold text-foreground">
                      Materi yang bisa dipelajari
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {currentRecommendation.suggestedMaterials.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs leading-5 text-muted-foreground"
                        >
                          <span aria-hidden="true" className="font-mono text-primary">
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
                    Semua materi sudah paham. Jaga dengan latihan campuran dan
                    cek konsistensi skor tryout.
                  </p>
                )}
              </>
            ) : (
              <dl className="grid gap-3 pt-1 text-sm leading-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold text-foreground">
                    Fokus materi
                  </dt>
                  <dd className="mt-1 text-xs leading-5 text-muted-foreground">
                    {guide.focus}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-foreground">
                    Langkah pertama
                  </dt>
                  <dd className="mt-1 text-xs leading-5 text-muted-foreground">
                    {guide.firstStep}
                  </dd>
                </div>
              </dl>
            )}
          </div>

          <div className="mt-2 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span>Satu subtes tuntas lebih berdampak.</span>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
              {onPickSubtes ? (
                <button
                  type="button"
                  onClick={() => onPickSubtes(currentSubtes.nama)}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary-strong px-5 text-xs font-bold text-primary-foreground shadow-press transition-colors hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none sm:w-auto"
                >
                  <span>Buka Materi</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              ) : (
                <a
                  href={`#materi/${currentSubtes.id}`}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary-strong px-5 text-xs font-bold text-primary-foreground shadow-press transition-colors hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none sm:w-auto"
                >
                  <span>Buka Materi</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </a>
              )}
              <a
                href={`#timer/${currentSubtes.id}`}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-surface px-5 text-xs font-bold text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
              >
                <span>Sesi fokus {currentSubtes.singkat}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {recommendations && recommendations.length > 1 ? (
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-xs font-semibold text-foreground">
            Cadangan kalau masih ada waktu
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {recommendations.slice(1, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="flex min-h-11 min-w-0 items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-left transition-colors hover:border-primary hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-foreground">
                    {item.singkat} · {item.nama}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                    {item.reasons[0]}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-muted-foreground"
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}