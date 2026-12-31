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
  caption = "Belajar SNBT itu marathon: ritme konsisten hari ini mengantar ke garis finis.",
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
        @keyframes marathon-bob {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-3px);
          }
        }

        @keyframes marathon-stride-a {
          0%, 100% {
            transform: rotate(-22deg);
          }
          50% {
            transform: rotate(22deg);
          }
        }

        @keyframes marathon-stride-b {
          0%, 100% {
            transform: rotate(22deg);
          }
          50% {
            transform: rotate(-22deg);
          }
        }

        @keyframes marathon-track-run {
          0% {
            transform: translateX(0px);
          }
          50% {
            transform: translateX(18px);
          }
          100% {
            transform: translateX(0px);
          }
        }

        .runner-bob {
          animation: marathon-bob 0.55s ease-in-out infinite;
        }

        .runner-limb-a {
          transform-box: fill-box;
          transform-origin: top center;
          animation: marathon-stride-a 0.55s ease-in-out infinite;
        }

        .runner-limb-b {
          transform-box: fill-box;
          transform-origin: top center;
          animation: marathon-stride-b 0.55s ease-in-out infinite;
        }

        .runner-advance {
          animation: marathon-track-run 2.4s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .runner-bob,
          .runner-limb-a,
          .runner-limb-b,
          .runner-advance {
            animation: none !important;
          }
        }
      `}</style>

      <div className="w-full max-w-xs">
        <svg
          viewBox="0 0 280 92"
          className={cn("mx-auto w-full overflow-visible", compact ? "h-16" : "h-24")}
          aria-hidden="true"
        >
          {/* Garis lintasan lari */}
          <line
            x1="16"
            y1="74"
            x2="256"
            y2="74"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="text-border"
          />

          {/* Garis finis & tiang bendera */}
          <line
            x1="244"
            y1="22"
            x2="244"
            y2="74"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="text-foreground"
          />
          <path
            d="M244 24 H268 L260 33 L268 42 H244 Z"
            fill="currentColor"
            className="text-primary"
          />

          {/* Pelari menuju garis finis */}
          <g className="runner-advance">
            <g className="runner-bob" transform="translate(46, 22)">
              {/* Lengan belakang */}
              <line
                x1="14"
                y1="18"
                x2="6"
                y2="30"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="runner-limb-b text-muted-foreground"
              />
              {/* Kaki belakang */}
              <line
                x1="14"
                y1="30"
                x2="6"
                y2="48"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                className="runner-limb-b text-muted-foreground"
              />

              {/* Badan */}
              <path
                d="M14 16 L15 31"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                className="text-primary"
              />

              {/* Kepala & headband */}
              <circle
                cx="16"
                cy="9"
                r="5.5"
                fill="currentColor"
                className="text-foreground"
              />
              <line
                x1="11"
                y1="8"
                x2="21"
                y2="8"
                stroke="currentColor"
                strokeWidth="2"
                className="text-primary"
              />

              {/* Kaki depan */}
              <line
                x1="15"
                y1="31"
                x2="25"
                y2="48"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                className="runner-limb-a text-foreground"
              />
              {/* Lengan depan */}
              <line
                x1="14"
                y1="18"
                x2="24"
                y2="27"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className="runner-limb-a text-foreground"
              />
            </g>
          </g>
        </svg>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-bold text-foreground">{label}</p>
        {!compact ? (
          <p className="max-w-sm text-xs leading-5 text-muted-foreground">
            {caption}
          </p>
        ) : null}
      </div>
    </div>
  )
}