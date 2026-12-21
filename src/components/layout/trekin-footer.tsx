"use client"

import { useState } from "react"
import Image from "next/image"
import {
  COLLAGE_CANVAS,
  COLLAGE_PTN_ITEMS,
  type CollagePtnItem,
} from "@/lib/collage-ptn"

// ─────────────────────────────────────────────────────────────────────────────
// Badge individual PTN
// ─────────────────────────────────────────────────────────────────────────────

function PtnLogoBadge({ item }: { item: CollagePtnItem }) {
  const [imgError, setImgError] = useState(false)

  // Layar sempit: lebih kecil agar kolase tidak mendominasi section footer.
  const compactSize = Math.max(32, Math.round(item.size * 0.52))
  // Kolase: lebar badge sebagai persen kanvas acuan. Karena tinggi kanvas juga
  // mengikuti lebar, seluruh komposisi mengecil bersama wadah tanpa mengubah
  // jarak antar logo.
  const collageWidth = `${((item.size / COLLAGE_CANVAS.width) * 100).toFixed(2)}%`

  return (
    <div
      style={
        {
          "--desk-top": item.top,
          "--desk-left": item.left,
          "--desk-w": collageWidth,
          "--mob-size": `${compactSize}px`,
          "--rot": `${item.rotate}deg`,
        } as React.CSSProperties
      }
      title={item.name}
      tabIndex={0}
      role="img"
      aria-label={`Logo ${item.name} (${item.short})`}
      className={[
        // layout & ukuran
        "group relative flex items-center justify-center select-none",
        "w-[var(--mob-size)] h-[var(--mob-size)]",
        "@min-[900px]:w-[var(--desk-w)] @min-[900px]:h-auto @min-[900px]:aspect-square",
        "@min-[900px]:absolute @min-[900px]:top-[var(--desk-top)] @min-[900px]:left-[var(--desk-left)]",
        // visual card
        "rounded-[16%] bg-surface border border-border",
        "shadow-[0_2px_8px_rgba(0,0,0,0.06)]",
        "p-1",
        // interaksi
        "transition-[transform,box-shadow] duration-200 ease-out",
        "[transform:rotate(var(--rot))]",
        "hover:z-30 hover:scale-110 hover:[transform:rotate(0deg)] hover:shadow-card",
        "focus-visible:z-30 focus-visible:scale-110 focus-visible:[transform:rotate(0deg)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "motion-reduce:transition-none motion-reduce:hover:scale-100",
      ].join(" ")}
    >
      {!imgError ? (
        <Image
          src={item.logoSrc}
          alt={`Logo resmi ${item.name}`}
          width={item.size}
          height={item.size}
          fill
          unoptimized
          sizes={`${item.size}px`}
          loading="lazy"
          onError={() => setImgError(true)}
          className="object-contain pointer-events-none p-[10%]"
          draggable={false}
        />
      ) : (
        /* Placeholder saat logo belum ada atau gagal dimuat */
        <span className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-muted border border-dashed border-border text-center px-1 gap-0.5">
          <span className="text-[9px] font-semibold tracking-tight text-foreground leading-none">
            {item.short}
          </span>
          <span className="text-[7px] font-mono text-muted-foreground leading-none">
            [logo]
          </span>
        </span>
      )}

      {/* Tooltip nama kampus (hover / fokus) */}
      <span
        aria-hidden="true"
        className={[
          "pointer-events-none",
          "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
          "transition-opacity duration-150",
          "absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap",
          "rounded bg-foreground px-2 py-0.5 text-[10px] font-medium text-background",
          "shadow-sm z-40",
        ].join(" ")}
      >
        {item.short}
      </span>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Komponen utama
// ─────────────────────────────────────────────────────────────────────────────

export function TrekinFooter({
  showCampusLogos = true,
}: {
  showCampusLogos?: boolean
}) {
  return (
    <footer className="w-full border-t border-border bg-background overflow-x-clip">
      {showCampusLogos ? (
        /* Kolase 25 logo PTN */
        <div className="@container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:py-8">
          {/*
          Wadah < 900px      : flex-wrap dengan offset vertikal bergantian,
            ukuran 62% dari acuan (min 40 px), tanpa overflow horizontal.
          Wadah ≥ 900px      : kanvas bebas dengan tinggi mengikuti lebar acuan
            1216 × 340, tiap badge diposisikan lewat --desk-top / --desk-left
            dan lebarnya persen dari kanvas, jadi tidak pernah bertumpuk.
          Ambang memakai container query karena lebar footer berbeda antara
          landing (tanpa sidebar) dan dashboard (pl-64).
          */}
          <div
            role="group"
            aria-label="Kolase logo 25 Perguruan Tinggi Negeri tujuan SNBT"
            className={[
              "relative w-full",
              // Wadah sempit: baris flex dengan jarak organik
              "flex flex-wrap items-center justify-center gap-x-3 gap-y-4 sm:gap-x-4 sm:gap-y-5",
              // Wadah lega: kanvas berskala
              "@min-[900px]:block @min-[900px]:aspect-[1216/340] @min-[900px]:h-auto",
            ].join(" ")}
          >
            {COLLAGE_PTN_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                // Offset vertikal bergantian hanya di wadah sempit. Di kanvas
                // offset dimatikan total: `translate: 0` masih membuat wrapper
                // jadi containing block, sehingga top% badge dihitung terhadap
                // tinggi wrapper (0) dan semua logo menumpuk di baris atas.
                className={
                  idx % 2 === 1
                    ? "translate-y-2 @min-[900px]:translate-none"
                    : "-translate-y-1 @min-[900px]:translate-none"
                }
              >
                <PtnLogoBadge item={item} />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Baris identitas */}
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border text-center">
          <div className="py-2 px-4 sm:py-2.5 flex items-center justify-center">
            <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-foreground">
              TREKIN
            </span>
          </div>
          <div className="py-2 px-4 sm:py-2.5 flex items-center justify-center">
            <span className="text-[11px] font-medium tracking-[0.10em] uppercase text-muted-foreground">
              Pantau Progresmu
            </span>
          </div>
          <div className="py-2 px-4 sm:py-2.5 flex items-center justify-center">
            <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-foreground">
              SNBT 2027
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
