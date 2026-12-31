"use client"

import { motion } from "motion/react"
import { cn } from "@/core/usecases/utils"

type RiveCompanionProps = {
  /**
   * Jumlah langkah/field yang sudah terisi (0..total).
   * Saat file `.riv` sudah tersedia di `public/animations/trekin-mascot.riv`,
   * hubungkan `@rive-app/react-canvas` (lazy-loaded dengan next/dynamic ssr: false)
   * ke nilai `progress` ini tanpa mengubah halaman pemanggil.
   */
  completedSteps: number
  totalSteps?: number
  className?: string
  /**
   * Slot path file Rive opsional untuk integrasi `.riv` di masa depan.
   * Dibiarkan opsional agar bundle 4G tidak memuat WASM sebelum aset siap.
   */
  riveSrc?: string
}

const RING_RADIUS = 17
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

/**
 * Pendamping interaktif ringan di kartu onboarding Trekin (Rive-ready).
 * Menggunakan SVG reaktif <2KB yang jarum & cincin progresnya langsung merespons
 * pengisian target 0 -> 4 secara real-time.
 */
export function RiveCompanion({
  completedSteps,
  totalSteps = 4,
  className,
}: RiveCompanionProps) {
  const safeTotal = Math.max(1, totalSteps)
  const clamped = Math.max(0, Math.min(safeTotal, completedSteps))
  const progress = clamped / safeTotal
  const isComplete = clamped >= safeTotal

  // Jarum berputar dari -135° (belum mulai) ke 45° (target lengkap 4/4).
  const needleAngle = -135 + progress * 180
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress)

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-2.5 py-1.5 shadow-card",
        isComplete && "border-primary/40 bg-primary-soft/70",
        className
      )}
      aria-label={`Progres pengisian target ${clamped} dari ${safeTotal}`}
      title={`Target terisi ${clamped}/${safeTotal}`}
    >
      <motion.svg
        viewBox="0 0 42 42"
        className="size-8 shrink-0"
        aria-hidden="true"
        animate={isComplete ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.42, ease: [0.34, 1.56, 0.64, 1] }}
      >
        {/* Track cincin progres */}
        <circle
          cx="21"
          cy="21"
          r={RING_RADIUS}
          fill="none"
          stroke="var(--color-progress-track)"
          strokeWidth="3.2"
        />
        {/* Isi cincin progres */}
        <motion.circle
          cx="21"
          cy="21"
          r={RING_RADIUS}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          initial={false}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          transform="rotate(-90 21 21)"
        />
        {/* Jarum kompas target yang mengikuti jumlah field */}
        <motion.g
          initial={false}
          animate={{ rotate: needleAngle }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          style={{ transformOrigin: "21px 21px" }}
        >
          <path
            d="M21 10 L23.4 21 L21 23 L18.6 21 Z"
            fill={isComplete ? "var(--color-primary)" : "var(--color-foreground)"}
          />
        </motion.g>
        <circle cx="21" cy="21" r="2.2" fill="var(--color-surface)" />
        <circle cx="21" cy="21" r="1.2" fill="var(--color-primary)" />
      </motion.svg>

      <div className="pr-1 leading-none">
        <span className="block font-mono text-[11px] font-bold tabular-nums text-foreground">
          {clamped}/{safeTotal}
        </span>
        <span className="mt-0.5 block text-[10px] font-medium text-muted-foreground">
          {isComplete ? "Siap!" : "Target"}
        </span>
      </div>
    </div>
  )
}
