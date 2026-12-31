"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react"
import Image from "next/image"
import { Pause, Play } from "lucide-react"
import type { CampusLogo } from "@/features/campus/data/datasources/campuses"
import { cn } from "@/core/usecases/utils"

const SPEED_PX_PER_SECOND = 20
const RESUME_DELAY_MS = 1400

function CampusMark({ campus, alt }: { campus: CampusLogo; alt: string }) {
  return (
    <div
      title={campus.name}
      className="group relative flex h-10 w-28 items-center justify-center"
    >
      <Image
        src={campus.logo}
        alt={alt}
        fill
        unoptimized
        sizes="112px"
        draggable={false}
        className="campus-logo-rest object-contain"
      />
      <Image
        src={campus.logo}
        alt=""
        aria-hidden="true"
        fill
        unoptimized
        sizes="112px"
        draggable={false}
        className="pointer-events-none object-contain opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />
    </div>
  )
}

export function CampusMarquee({ campuses }: { campuses: CampusLogo[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)
  const draggingRef = useRef(false)
  const resumeAtRef = useRef(0)
  const halfWidthRef = useRef(0)
  const offsetRef = useRef(0)
  const drag = useRef({ active: false, startX: 0, startLeft: 0 })
  const [isPaused, setIsPaused] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [canScroll, setCanScroll] = useState(false)

  useEffect(() => {
    pausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    const element = scrollerRef.current
    if (!element) return

    const measure = () => {
      halfWidthRef.current = element.scrollWidth / 2
      setCanScroll(element.scrollWidth > element.clientWidth + 8)
    }
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(element)

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReduced) return () => observer.disconnect()

    let frame = 0
    let last = performance.now()
    offsetRef.current = element.scrollLeft

    const tick = (now: number) => {
      const delta = Math.min(now - last, 64)
      last = now

      if (
        !draggingRef.current &&
        !pausedRef.current &&
        now >= resumeAtRef.current
      ) {
        offsetRef.current += (delta / 1000) * SPEED_PX_PER_SECOND
        const half = halfWidthRef.current
        if (half > 0 && offsetRef.current >= half) {
          offsetRef.current -= half
        }
        element.scrollLeft = offsetRef.current
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [campuses.length])

  const normalize = useCallback(() => {
    const element = scrollerRef.current
    const half = halfWidthRef.current
    if (!element || half <= 0) return
    if (element.scrollLeft >= half) element.scrollLeft -= half
    if (element.scrollLeft < 0) element.scrollLeft += half
    offsetRef.current = element.scrollLeft
  }, [])

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return
    const element = scrollerRef.current
    if (!element) return
    drag.current = {
      active: true,
      startX: event.clientX,
      startLeft: element.scrollLeft,
    }
    offsetRef.current = element.scrollLeft
    draggingRef.current = true
    setIsDragging(true)
    element.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return
    const element = scrollerRef.current
    if (!element) return
    element.scrollLeft = drag.current.startLeft - (event.clientX - drag.current.startX)
    offsetRef.current = element.scrollLeft
  }

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return
    drag.current.active = false
    draggingRef.current = false
    setIsDragging(false)
    if (scrollerRef.current?.hasPointerCapture(event.pointerId)) {
      scrollerRef.current.releasePointerCapture(event.pointerId)
    }
    normalize()
    resumeAtRef.current = performance.now() + RESUME_DELAY_MS
  }

  if (campuses.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">
          Dirancang untuk calon mahasiswa di:
        </p>
        {canScroll ? (
          <button
            type="button"
            onClick={() => setIsPaused((current) => !current)}
            aria-pressed={isPaused}
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:hidden"
          >
            {isPaused ? (
              <Play aria-hidden="true" className="size-3.5" />
            ) : (
              <Pause aria-hidden="true" className="size-3.5" />
            )}
            <span className="sr-only">
              {isPaused ? "Lanjutkan slide logo kampus" : "Jeda slide logo kampus"}
            </span>
          </button>
        ) : null}
      </div>

      <div
        ref={scrollerRef}
        role="group"
        aria-label="Logo kampus yang sering jadi target siswa Trekin"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        className={cn(
          "campus-track relative -mx-1 touch-pan-y overflow-x-auto px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          isDragging ? "cursor-grabbing select-none" : "cursor-grab"
        )}
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0, black 6%, black 94%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0, black 6%, black 94%, transparent 100%)",
        }}
      >
        <ul className="flex w-max items-center gap-3 sm:gap-4">
          {campuses.map((campus) => (
            <li key={campus.abbr} className="shrink-0">
              <CampusMark campus={campus} alt={campus.name} />
            </li>
          ))}
          {campuses.map((campus) => (
            <li
              key={`${campus.abbr}-duplicate`}
              className="shrink-0"
              aria-hidden="true"
            >
              <CampusMark campus={campus} alt="" />
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[11px] leading-5 text-muted-foreground">
        Geser untuk lihat kampus lain. Logo milik masing-masing universitas,
        bukan afiliasi resmi.
      </p>
    </div>
  )
}
