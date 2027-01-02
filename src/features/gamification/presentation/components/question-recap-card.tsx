"use client"

import { useEffect, useState } from "react"
import { Download, X } from "lucide-react"
import { formatIdNumber, SUBTEST_BADGE_THEME } from "@/features/gamification/data/models/milestone-theme"
import { formatShortDateId } from "@/features/gamification/domain/usecases/question-milestones"

export type QuestionRecapData = {
  subtesId: string
  code: string
  name: string
  milestone: 100 | 500
  achievedDate?: string
  totalMinutes: number
  streak: number
  userName?: string
  campus?: string
  major?: string
}

const CONFETTI_PIECES = [
  { left: "8%", delay: "0ms", color: "#116D51", rot: "18deg" },
  { left: "18%", delay: "80ms", color: "#F59E0B", rot: "-24deg" },
  { left: "28%", delay: "40ms", color: "#FAF7EE", rot: "40deg" },
  { left: "40%", delay: "120ms", color: "#10B981", rot: "-15deg" },
  { left: "52%", delay: "20ms", color: "#38BDF8", rot: "30deg" },
  { left: "64%", delay: "100ms", color: "#116D51", rot: "-35deg" },
  { left: "76%", delay: "60ms", color: "#F59E0B", rot: "22deg" },
  { left: "88%", delay: "140ms", color: "#10B981", rot: "-20deg" },
]

function drawRecapCanvas(
  data: QuestionRecapData,
  accentColor: string,
  showTarget: boolean
): HTMLCanvasElement {
  const width = 1080
  const height = 1350
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) return canvas

  // Background krem hangat flat minimalist
  ctx.fillStyle = "#FAF7EE"
  ctx.fillRect(0, 0, width, height)

  // Garis aksen atas
  ctx.fillStyle = accentColor
  ctx.fillRect(0, 0, width, 18)

  // Border frame halus
  ctx.strokeStyle = "#E2DCCB"
  ctx.lineWidth = 3
  ctx.strokeRect(56, 72, width - 112, height - 144)

  // Badge kode subtes
  ctx.fillStyle = accentColor
  ctx.beginPath()
  ctx.roundRect(108, 132, 138, 56, 12)
  ctx.fill()

  ctx.fillStyle = "#FFFFFF"
  ctx.font = "700 28px system-ui, -apple-system, sans-serif"
  ctx.textBaseline = "middle"
  ctx.fillText(data.code, 108 + (138 - ctx.measureText(data.code).width) / 2, 160)

  // Label tahap
  ctx.fillStyle = "#4B5563"
  ctx.font = "600 28px system-ui, -apple-system, sans-serif"
  ctx.fillText(
    data.milestone === 500 ? "TAHAP 2 SELESAI" : "TAHAP 1 SELESAI",
    272,
    160
  )

  // Nama subtes
  ctx.fillStyle = "#18181B"
  ctx.font = "600 44px system-ui, -apple-system, sans-serif"
  ctx.fillText(data.name, 108, 260)

  // Angka besar
  ctx.fillStyle = "#116D51"
  ctx.font = "800 200px system-ui, -apple-system, sans-serif"
  ctx.fillText(formatIdNumber(data.milestone), 108, 500)

  ctx.fillStyle = "#18181B"
  ctx.font = "700 64px system-ui, -apple-system, sans-serif"
  ctx.fillText("soal selesai", 108, 625)

  // Garis pemisah tipis
  ctx.strokeStyle = "#DDD6C3"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(108, 720)
  ctx.lineTo(width - 108, 720)
  ctx.stroke()

  // Statistik 3 kolom
  const stats = [
    { label: "Tanggal", value: formatShortDateId(data.achievedDate) },
    { label: "Streak Aktif", value: `${formatIdNumber(data.streak)} hari` },
    { label: "Waktu Fokus", value: `${formatIdNumber(data.totalMinutes)} mnt` },
  ]
  const colW = (width - 216) / 3
  stats.forEach((stat, idx) => {
    const x = 108 + idx * colW
    ctx.fillStyle = "#6B7280"
    ctx.font = "500 26px system-ui, -apple-system, sans-serif"
    ctx.fillText(stat.label, x, 795)

    ctx.fillStyle = "#18181B"
    ctx.font = "700 36px system-ui, -apple-system, sans-serif"
    ctx.fillText(stat.value, x, 850)
  })

  // Target kampus opsional
  if (showTarget && (data.campus || data.major)) {
    ctx.fillStyle = "#F0EBD9"
    ctx.beginPath()
    ctx.roundRect(108, 945, width - 216, 130, 16)
    ctx.fill()

    ctx.fillStyle = "#6B7280"
    ctx.font = "500 24px system-ui, -apple-system, sans-serif"
    ctx.fillText("Target", 144, 988)

    ctx.fillStyle = "#18181B"
    ctx.font = "700 32px system-ui, -apple-system, sans-serif"
    const targetText = [data.major, data.campus].filter(Boolean).join(" · ")
    ctx.fillText(targetText.slice(0, 42), 144, 1036)
  }

  // Footer
  ctx.fillStyle = "#116D51"
  ctx.font = "700 32px system-ui, -apple-system, sans-serif"
  ctx.fillText("Trekin", 108, 1205)

  ctx.fillStyle = "#6B7280"
  ctx.font = "500 26px system-ui, -apple-system, sans-serif"
  ctx.fillText("Track your progress", 220, 1205)

  if (data.userName) {
    const nameWidth = ctx.measureText(data.userName).width
    ctx.fillStyle = "#4B5563"
    ctx.font = "600 26px system-ui, -apple-system, sans-serif"
    ctx.fillText(data.userName, width - 108 - nameWidth, 1205)
  }

  return canvas
}

export function QuestionRecapCard({
  data,
  celebrate = false,
  onClose,
}: {
  data: QuestionRecapData | null
  celebrate?: boolean
  onClose: () => void
}) {
  const [prevData, setPrevData] = useState(data)
  const [showTarget, setShowTarget] = useState(Boolean(data?.campus || data?.major))
  const [downloaded, setDownloaded] = useState(false)

  if (data !== prevData) {
    setPrevData(data)
    if (data) {
      setShowTarget(Boolean(data.campus || data.major))
      setDownloaded(false)
    }
  }

  useEffect(() => {
    if (!data) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [data, onClose])

  if (!data) return null

  const theme = SUBTEST_BADGE_THEME[data.code] ?? {
    label: data.name,
    color: "#116D51",
    bg: "rgba(17, 109, 81, 0.12)",
  }
  const hasTarget = Boolean(data.campus || data.major)

  const handleDownload = () => {
    const canvas = drawRecapCanvas(data, theme.color, showTarget)
    const url = canvas.toDataURL("image/png")
    const link = document.createElement("a")
    link.href = url
    link.download = `trekin-rekap-${data.code.toLowerCase()}-${data.milestone}-soal.png`
    link.click()
    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 3000)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Kartu rekap ${data.milestone} soal ${data.code}`}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
    >
      <style>{`
        @keyframes trekin-confetti-fall {
          0% { transform: translateY(-16px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(180px) rotate(220deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .trekin-confetti-piece { animation: none !important; opacity: 0 !important; }
        }
      `}</style>

      <div className="relative my-auto max-h-[92svh] w-full max-w-sm overflow-y-auto rounded-xl border border-border bg-surface">
        {celebrate && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden">
            {CONFETTI_PIECES.map((piece, idx) => (
              <span
                key={idx}
                className="trekin-confetti-piece absolute top-0 h-2.5 w-1.5 rounded-xs"
                style={{
                  left: piece.left,
                  backgroundColor: piece.color,
                  transform: `rotate(${piece.rot})`,
                  animation: `trekin-confetti-fall 950ms ease-out ${piece.delay} forwards`,
                }}
              />
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold text-foreground">
            {celebrate ? "Target tercapai" : "Kartu rekap"}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kartu rekap"
            className="inline-flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-4">
          {/* Preview rasio 4:5 bergaya Strava */}
          <div
            className="relative mx-auto flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-lg border border-[#E2DCCB] bg-[#FAF7EE] p-5 text-[#18181B]"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5"
              style={{ backgroundColor: theme.color }}
            />

            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-md px-2.5 py-1 text-xs font-bold text-white"
                  style={{ backgroundColor: theme.color }}
                >
                  {data.code}
                </span>
                <span className="text-xs font-semibold tracking-wide text-[#4B5563]">
                  {data.milestone === 500 ? "TAHAP 2 SELESAI" : "TAHAP 1 SELESAI"}
                </span>
              </div>
              <p className="text-base font-semibold leading-snug">{data.name}</p>
            </div>

            <div className="my-auto py-4">
              <p className="font-mono text-6xl font-extrabold leading-none tabular-nums text-[#116D51]">
                {formatIdNumber(data.milestone)}
              </p>
              <p className="mt-1 text-xl font-bold">soal selesai</p>
              {data.milestone === 100 && (
                <p className="mt-2 inline-flex rounded-md border border-[#116D51]/30 bg-[#116D51]/10 px-2 py-0.5 text-xs font-semibold text-[#116D51]">
                  Tahap 2 terbuka · menuju 500
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2 border-t border-[#DDD6C3] pt-3">
                <div>
                  <p className="text-[11px] text-[#6B7280]">Tanggal</p>
                  <p className="text-xs font-bold tabular-nums">
                    {formatShortDateId(data.achievedDate)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#6B7280]">Streak</p>
                  <p className="text-xs font-bold tabular-nums">
                    {formatIdNumber(data.streak)} hari
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#6B7280]">Fokus</p>
                  <p className="text-xs font-bold tabular-nums">
                    {formatIdNumber(data.totalMinutes)} mnt
                  </p>
                </div>
              </div>

              {showTarget && hasTarget && (
                <div className="rounded-md bg-[#F0EBD9] px-3 py-2">
                  <p className="text-[11px] text-[#6B7280]">Target</p>
                  <p className="truncate text-xs font-semibold">
                    {[data.major, data.campus].filter(Boolean).join(" · ")}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-1 text-[11px]">
                <p>
                  <span className="font-bold text-[#116D51]">Trekin</span>{" "}
                  <span className="text-[#6B7280]">Track your progress</span>
                </p>
                {data.userName && (
                  <p className="truncate font-semibold text-[#4B5563]">
                    {data.userName}
                  </p>
                )}
              </div>
            </div>
          </div>

          {hasTarget && (
            <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-between rounded-md border border-border px-3 text-xs font-medium text-foreground">
              <span>Tampilkan target kampus</span>
              <input
                type="checkbox"
                checked={showTarget}
                onChange={(e) => setShowTarget(e.target.checked)}
                className="size-4 accent-[#116D51]"
              />
            </label>
          )}

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-primary-strong px-4 text-sm font-semibold text-white hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Download aria-hidden="true" className="size-4" />
              {downloaded ? "Tersimpan PNG" : "Unduh PNG"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-sm font-semibold text-foreground hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
