"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Menu, User, X } from "lucide-react"
import { AppLink } from "@/components/ui/app-link"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { TrekinMark } from "@/components/ui/trekin-mark"

const NAV_LINKS = [
  { label: "Beranda", href: "#beranda" },
  { label: "Fitur", href: "#fitur" },
  { label: "Konsultasi", href: "#konsultasi" },
  { label: "FAQ", href: "#faq" },
]

export function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="relative z-20 mx-auto max-w-6xl px-4 pt-3 sm:px-6 sm:pt-5">
      <div className="flex items-center justify-between gap-2">
        <AppLink
          href="#beranda"
          className="inline-flex min-h-12 items-center gap-1.5 text-xl font-extrabold tracking-tight text-foreground sm:gap-2.5 sm:text-2xl"
        >
          <TrekinMark className="hidden size-7 shrink-0 rounded-md min-[360px]:block sm:size-9 sm:rounded-lg" />
          <span>
            Trekin<span className="text-primary">.</span>
          </span>
        </AppLink>

        {/* Desktop nav: tampil mulai 1024px */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-12 items-center text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
          <ThemeToggle />
          <AppLink
            href="/masuk"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-primary/70 bg-transparent px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Masuk dengan Kunci
          </AppLink>
          <AppLink
            href="/ajukan-akses"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-primary/70 bg-transparent px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Ajukan Akses
          </AppLink>
        </nav>

        {/* Mobile controls: tampil di bawah 1024px */}
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            className="inline-flex size-12 items-center justify-center rounded-lg text-foreground hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {mobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu: tampil di bawah 1024px */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.nav
            id="mobile-nav"
            key="mobile-menu"
            aria-label="Navigasi mobile"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 flex flex-col gap-1 rounded-2xl border border-border bg-card p-3 shadow-card lg:hidden"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-12 items-center rounded-xl px-3 text-sm font-medium text-foreground transition-colors hover:bg-primary-soft hover:text-primary"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              <AppLink
                href="/masuk"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/70 bg-transparent px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <User className="size-4" aria-hidden="true" />
                Masuk dengan Kunci
              </AppLink>
              <AppLink
                href="/ajukan-akses"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary-strong px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Ajukan Akses
              </AppLink>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
