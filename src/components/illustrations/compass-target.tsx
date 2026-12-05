type IllustrationProps = {
  className?: string
}

/**
 * Kompas belajar dengan cincin target. Dipakai di kartu countdown supaya
 * hitung mundur punya penanda arah, bukan sekadar angka besar.
 */
export function CompassTarget({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle
        cx="80"
        cy="80"
        r="72"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="4 7"
        opacity="0.7"
      />
      <circle cx="80" cy="80" r="55" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="80"
        cy="80"
        r="38"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M80 8v10M80 142v10M8 80h10M142 80h10M29 29l7 7M124 124l7 7M131 29l-7 7M36 124l-7 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M80 34 88 72 126 80 88 88 80 126 72 88 34 80 72 72Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M80 80 108 52"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="80" cy="80" r="4" fill="currentColor" />
      <circle
        cx="108"
        cy="52"
        r="3"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  )
}
