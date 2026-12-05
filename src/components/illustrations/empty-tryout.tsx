type IllustrationProps = {
  className?: string
}

/**
 * Buku catatan dan pensil untuk empty state tryout. Garis grafik kecil di
 * halaman buku menandai bahwa isinya nanti skor, bukan sekadar hiasan.
 */
export function EmptyTryout({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 200 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect
        x="30"
        y="18"
        width="118"
        height="104"
        rx="10"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M30 38h118"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.6"
      />
      <path
        d="M46 54h30M46 70h22M46 86h34"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M92 104V88M108 104V74M124 104V82"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M88 74l22-16 18 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="28" r="2" fill="currentColor" opacity="0.6" />
      <circle cx="50" cy="28" r="2" fill="currentColor" opacity="0.6" />
      <circle cx="60" cy="28" r="2" fill="currentColor" opacity="0.6" />
      <path
        d="M150 122 168 62l10 3-18 60-14 4 4-7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M150 122l4-7 10 3-4 7-10-3Z"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  )
}
