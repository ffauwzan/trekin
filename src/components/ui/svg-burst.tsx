"use client"

import { motion, AnimatePresence } from "motion/react"

type SvgBurstProps = {
  /** Naikkan angka ini untuk memicu satu kali animasi ledakan SVG. */
  burstKey: number
  className?: string
}

const PARTICLES = [
  { angle: 0, distance: 46, color: "#047857", size: 5, kind: "dot" },
  { angle: 30, distance: 56, color: "#0369a1", size: 4, kind: "line" },
  { angle: 60, distance: 44, color: "#b45309", size: 5, kind: "dot" },
  { angle: 90, distance: 58, color: "#34d399", size: 4, kind: "line" },
  { angle: 120, distance: 46, color: "#047857", size: 4, kind: "dot" },
  { angle: 150, distance: 54, color: "#0369a1", size: 5, kind: "line" },
  { angle: 180, distance: 48, color: "#b45309", size: 4, kind: "dot" },
  { angle: 210, distance: 56, color: "#34d399", size: 4, kind: "line" },
  { angle: 240, distance: 44, color: "#047857", size: 5, kind: "dot" },
  { angle: 270, distance: 54, color: "#0369a1", size: 4, kind: "line" },
  { angle: 300, distance: 48, color: "#b45309", size: 5, kind: "dot" },
  { angle: 330, distance: 56, color: "#34d399", size: 4, kind: "line" },
] as const

/**
 * Selebrasi satu kali (SVG burst) sesuai design.md (450ms ease-out spring).
 * Ringan (<2KB), tanpa canvas, otomatis dimatikan oleh MotionConfig reducedMotion.
 */
export function SvgBurst({ burstKey, className }: SvgBurstProps) {
  return (
    <AnimatePresence>
      {burstKey > 0 ? (
        <motion.svg
          key={burstKey}
          viewBox="-72 -72 144 144"
          aria-hidden="true"
          className={
            className ??
            "pointer-events-none absolute left-1/2 top-1/2 z-30 size-36 -translate-x-1/2 -translate-y-1/2 overflow-visible"
          }
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <motion.circle
            cx="0"
            cy="0"
            r="16"
            fill="none"
            stroke="#047857"
            strokeWidth="2.5"
            initial={{ scale: 0.5, opacity: 0.85 }}
            animate={{ scale: 2.3, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
          />
          {PARTICLES.map((p, index) => {
            const rad = (p.angle * Math.PI) / 180
            const x = Math.cos(rad) * p.distance
            const y = Math.sin(rad) * p.distance
            if (p.kind === "dot") {
              return (
                <motion.circle
                  key={index}
                  cx="0"
                  cy="0"
                  r={p.size / 2}
                  fill={p.color}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{ x, y, scale: 1.1, opacity: 0 }}
                  transition={{
                    duration: 0.48,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              )
            }
            return (
              <motion.line
                key={index}
                x1="0"
                y1="0"
                x2={Math.cos(rad) * 9}
                y2={Math.sin(rad) * 9}
                stroke={p.color}
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ x: 0, y: 0, opacity: 1 }}
                animate={{ x: x * 0.85, y: y * 0.85, opacity: 0 }}
                transition={{
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            )
          })}
        </motion.svg>
      ) : null}
    </AnimatePresence>
  )
}
