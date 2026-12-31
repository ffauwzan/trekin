"use client"

import { useRef, useState, type ReactNode } from "react"
import { cn } from "@/core/usecases/utils"

type TiltCardProps = {
  children: ReactNode
  className?: string
  /** Sudut miring maksimum (derajat). Default 3.5 supaya terasa taktil tanpa mengganggu bacaan. */
  maxTilt?: number
  /** Efek pantulan cahaya lembut mengikuti posisi kursor. */
  sheen?: boolean
}

export function TiltCard({
  children,
  className,
  maxTilt = 3.5,
  sheen = true,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<React.CSSProperties>({})

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return
    const node = ref.current
    if (!node) return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return

    const rect = node.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height

    const rotateY = (px - 0.5) * 2 * maxTilt
    const rotateX = (0.5 - py) * 2 * maxTilt

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(0)`,
      transition: "transform 90ms ease-out",
      ["--tilt-x" as string]: `${(px * 100).toFixed(1)}%`,
      ["--tilt-y" as string]: `${(py * 100).toFixed(1)}%`,
      ["--tilt-opacity" as string]: "1",
    })
  }

  const handlePointerLeave = () => {
    setStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)",
      transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      ["--tilt-opacity" as string]: "0",
    })
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={style}
      className={cn(
        "relative will-change-transform [transform-style:preserve-3d]",
        sheen && "tilt-card-sheen",
        className
      )}
    >
      {children}
    </div>
  )
}
