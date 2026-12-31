"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { ROUTES, routeFromHash } from "@/core/config/routes"

const MIN_SWIPE_DISTANCE = 70
const MAX_VERTICAL_DELTA = 60
// Rasio minimum supaya gestur diagonal tidak dianggap swipe horizontal.
const AXIS_LOCK_RATIO = 1.2
const AXIS_LOCK_THRESHOLD = 10

type Axis = "x" | "y" | null

function startsInHorizontalScroller(target: HTMLElement): boolean {
  let node: HTMLElement | null = target
  while (node && node !== document.body) {
    const overflowX = window.getComputedStyle(node).overflowX
    if (
      (overflowX === "auto" || overflowX === "scroll") &&
      node.scrollWidth > node.clientWidth + 4
    ) {
      return true
    }
    node = node.parentElement
  }
  return false
}

export function SwipeNavigator({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const touchStartX = useRef(0)
  const touchStartY = useRef(0)
  const axis = useRef<Axis>(null)
  const isBlocked = useRef(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    const isMobile = () => window.matchMedia("(max-width: 1024px)").matches

    const handleStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement

      axis.current = null
      isBlocked.current =
        !isMobile() ||
        !!target.closest(
          "[data-no-swipe], input, textarea, select, button, a, [contenteditable]"
        ) ||
        startsInHorizontalScroller(target)
      if (isBlocked.current) return

      touchStartX.current = e.touches[0].clientX
      touchStartY.current = e.touches[0].clientY
    }

    const handleMove = (e: TouchEvent) => {
      if (isBlocked.current || axis.current) return

      const dx = Math.abs(e.touches[0].clientX - touchStartX.current)
      const dy = Math.abs(e.touches[0].clientY - touchStartY.current)
      if (Math.max(dx, dy) < AXIS_LOCK_THRESHOLD) return

      // Kunci sumbu sekali per gestur agar scroll vertikal tidak berubah arah.
      axis.current = dx > dy * AXIS_LOCK_RATIO ? "x" : "y"
    }

    const handleEnd = (e: TouchEvent) => {
      if (isBlocked.current || axis.current !== "x") return

      const dx = e.changedTouches[0].clientX - touchStartX.current
      const dy = e.changedTouches[0].clientY - touchStartY.current

      if (Math.abs(dx) < MIN_SWIPE_DISTANCE) return
      if (Math.abs(dy) > MAX_VERTICAL_DELTA) return
      if (pathname !== "/overview") return

      const currentRoute = ROUTES.indexOf(routeFromHash(window.location.hash))
      const targetIdx = currentRoute + (dx < 0 ? 1 : -1)
      if (targetIdx >= 0 && targetIdx < ROUTES.length) {
        window.location.hash = ROUTES[targetIdx]
      }
    }

    const handleCancel = () => {
      axis.current = null
      isBlocked.current = true
    }

    document.addEventListener("touchstart", handleStart, { passive: true })
    document.addEventListener("touchmove", handleMove, { passive: true })
    document.addEventListener("touchend", handleEnd, { passive: true })
    document.addEventListener("touchcancel", handleCancel, { passive: true })

    return () => {
      document.removeEventListener("touchstart", handleStart)
      document.removeEventListener("touchmove", handleMove)
      document.removeEventListener("touchend", handleEnd)
      document.removeEventListener("touchcancel", handleCancel)
    }
  }, [pathname])

  return <>{children}</>
}
