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
        fill="#10B981"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      <path
        d="M30 38h118"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.35"
      />
      <path
        d="M46 54h30M46 70h22M46 86h34"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
      />
      <path
        d="M92 104V88"
        stroke="#38BDF8"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M108 104V74"
        stroke="#10B981"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M124 104V62"
        stroke="#F59E0B"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M88 74l22-16 18 12"
        stroke="#10B981"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="28" r="2.2" fill="#F43F5E" opacity="0.85" />
      <circle cx="50" cy="28" r="2.2" fill="#F59E0B" opacity="0.85" />
      <circle cx="60" cy="28" r="2.2" fill="#10B981" opacity="0.85" />
      <path
        d="M150 122 168 62l10 3-18 60-14 4 4-7Z"
        fill="#F59E0B"
        fillOpacity="0.16"
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M150 122l4-7 10 3-4 7-10-3Z"
        fill="#F59E0B"
      />
    </svg>
  )
}
