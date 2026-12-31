/**
 * Helper View Transitions API dengan fallback aman untuk browser yang belum
 * mendukung atau ketika pengguna mengaktifkan prefers-reduced-motion.
 */
export function supportsViewTransition(): boolean {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false
  }
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return false
  }
  return typeof (document as Document & { startViewTransition?: unknown })
    .startViewTransition === "function"
}

export function runViewTransition(update: () => void): void {
  if (!supportsViewTransition()) {
    update()
    return
  }

  const doc = document as Document & {
    startViewTransition: (cb: () => void) => { finished: Promise<void> }
  }
  doc.startViewTransition(update)
}

/**
 * Transisi tema light <-> dark berbentuk lingkaran yang membesar dari titik
 * tombol ThemeToggle.
 */
export function runThemeViewTransition(
  update: () => void,
  origin?: { x: number; y: number }
): void {
  if (!supportsViewTransition()) {
    update()
    return
  }

  const x = origin?.x ?? window.innerWidth / 2
  const y = origin?.y ?? 32
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const doc = document as Document & {
    startViewTransition: (cb: () => void) => {
      ready: Promise<void>
      finished: Promise<void>
    }
  }

  document.documentElement.classList.add("theme-transitioning")

  const transition = doc.startViewTransition(() => {
    update()
  })

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 420,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {})

  transition.finished
    .finally(() => {
      document.documentElement.classList.remove("theme-transitioning")
    })
}
