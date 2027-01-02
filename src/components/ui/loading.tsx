"use client"

import { cn } from "@/core/usecases/utils"

type MarathonLoadingProps = {
  label?: string
  caption?: string
  className?: string
  compact?: boolean
}

export function MarathonLoading({
  label = "Menyiapkan ruang belajarmu...",
  caption = "",
  className,
  compact = false,
}: MarathonLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center bg-background text-center",
        compact ? "gap-2.5 py-6" : "min-h-[60dvh] gap-4 px-4 py-10",
        className
      )}
    >
      <style jsx>{`
        @keyframes trekin-tile-pulse {
          0%, 34%, 100% {
            transform: scale(1);
          }
          48% {
            transform: scale(1.05);
          }
          62% {
            transform: scale(1);
          }
        }

        @keyframes trekin-top-snap {
          0% {
            transform: translate(-11px, -11px);
            opacity: 0.25;
          }
          34%, 72% {
            transform: translate(0px, 0px);
            opacity: 1;
          }
          92%, 100% {
            transform: translate(-11px, -11px);
            opacity: 0.25;
          }
        }

        @keyframes trekin-bottom-snap {
          0% {
            transform: translate(11px, 11px);
            opacity: 0.25;
          }
          34%, 72% {
            transform: translate(0px, 0px);
            opacity: 1;
          }
          92%, 100% {
            transform: translate(11px, 11px);
            opacity: 0.25;
          }
        }

        @keyframes trekin-ring-ripple {
          0%, 32% {
            transform: scale(0.92);
            opacity: 0;
          }
          42% {
            opacity: 0.35;
          }
          72%, 100% {
            transform: scale(1.42);
            opacity: 0;
          }
        }

        @keyframes trekin-sheen {
          0%, 36% {
            transform: translateX(-140%) skewX(-18deg);
            opacity: 0;
          }
          44% {
            opacity: 0.32;
          }
          60%, 100% {
            transform: translateX(220%) skewX(-18deg);
            opacity: 0;
          }
        }

        .trekin-logo-tile {
          transform-origin: center;
          animation: trekin-tile-pulse 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        .trekin-piece-top {
          transform-box: view-box;
          animation: trekin-top-snap 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        .trekin-piece-bottom {
          transform-box: view-box;
          animation: trekin-bottom-snap 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        .trekin-ripple {
          transform-origin: center;
          animation: trekin-ring-ripple 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        .trekin-sheen-bar {
          animation: trekin-sheen 2.2s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .trekin-logo-tile,
          .trekin-piece-top,
          .trekin-piece-bottom,
          .trekin-ripple,
          .trekin-sheen-bar {
            animation: none !important;
          }
        }
      `}</style>

      <div
        className={cn(
          "relative flex items-center justify-center",
          compact ? "size-14" : "size-20"
        )}
      >
        {/* Ring pulse halus saat logo mengunci */}
        <span
          aria-hidden="true"
          className="trekin-ripple pointer-events-none absolute inset-0 rounded-2xl border-2 border-primary"
        />

        <div
          className={cn(
            "trekin-logo-tile relative overflow-hidden bg-[#116B4F] shadow-sm",
            compact ? "size-12 rounded-xl" : "size-16 rounded-2xl"
          )}
        >
          <svg
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false"
            className="size-full"
          >
            <rect width="100" height="100" fill="#116B4F" />
            <path
              d="M30 30H70L62 40H55V49L52 52.75L45 47.5V40H30Z"
              fill="#F8F4EB"
              className="trekin-piece-top"
            />
            <path
              d="M45 53.5L52.8 59.4L70 38V51.4L55.2 70H45Z"
              fill="#F8F4EB"
              className="trekin-piece-bottom"
            />
          </svg>

          {/* Kilau diagonal singkat setelah kedua bagian menyatu */}
          <span
            aria-hidden="true"
            className="trekin-sheen-bar pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-white/40 blur-[2px]"
          />
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-semibold tracking-tight text-foreground">
          {label}
        </p>
        {!compact && caption ? (
          <p className="max-w-xs text-xs leading-5 text-muted-foreground">
            {caption}
          </p>
        ) : null}
      </div>
    </div>
  )
}
