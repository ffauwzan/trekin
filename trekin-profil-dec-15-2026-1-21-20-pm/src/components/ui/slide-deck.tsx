import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/src/lib/utils"

type SlideDeckProps = {
  children: ReactNode
  itemCount: number
  label: string
  resetKey?: string | number
  headerExtra?: ReactNode
}

export function SlideDeck({
  children,
  itemCount,
  label,
  resetKey,
  headerExtra,
}: SlideDeckProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(itemCount > 2)
  const [activePage, setActivePage] = useState(0)

  const totalPages = Math.max(1, Math.ceil(itemCount / 2))

  const syncScrollState = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const { scrollLeft, scrollWidth, clientWidth } = el
    const maxScroll = Math.max(0, scrollWidth - clientWidth)
    setCanPrev(scrollLeft > 4)
    setCanNext(scrollLeft < maxScroll - 4)
    if (clientWidth > 0) {
      const page = Math.round(scrollLeft / clientWidth)
      setActivePage(Math.min(totalPages - 1, Math.max(0, page)))
    }
  }, [totalPages])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    el.scrollTo({ left: 0, behavior: "auto" })
    const frame = window.requestAnimationFrame(syncScrollState)
    return () => window.cancelAnimationFrame(frame)
  }, [resetKey, itemCount, syncScrollState])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    syncScrollState()
    const observer = new ResizeObserver(syncScrollState)
    observer.observe(el)
    return () => observer.disconnect()
  }, [syncScrollState])

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current
    if (!el) return
    const step = Math.max(200, el.clientWidth)
    el.scrollBy({
      left: direction * step,
      behavior: "smooth",
    })
  }

  const scrollToPage = (pageIndex: number) => {
    const el = trackRef.current
    if (!el) return
    el.scrollTo({
      left: pageIndex * el.clientWidth,
      behavior: "smooth",
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">{headerExtra}</div>

        {totalPages > 1 ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByPage(-1)}
              disabled={!canPrev}
              aria-label={`Geser ${label} ke kiri`}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                canPrev
                  ? "hover:bg-background active:translate-y-[1px]"
                  : "cursor-not-allowed opacity-40"
              )}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByPage(1)}
              disabled={!canNext}
              aria-label={`Geser ${label} ke kanan`}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                canNext
                  ? "hover:bg-background active:translate-y-[1px]"
                  : "cursor-not-allowed opacity-40"
              )}
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : null}
      </div>

      <div
        ref={trackRef}
        onScroll={syncScrollState}
        role="region"
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1"
      >
        {children}
      </div>

      {totalPages > 1 ? (
        <div
          className="flex items-center justify-center gap-1.5"
          aria-label={`Halaman ${label}`}
        >
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToPage(idx)}
              aria-label={`Halaman ${idx + 1} dari ${totalPages}`}
              aria-current={activePage === idx ? "true" : undefined}
              className={cn(
                "h-1.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                activePage === idx
                  ? "w-5 bg-primary"
                  : "w-1.5 bg-border hover:bg-input"
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
