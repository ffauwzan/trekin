"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  AlertTriangle,
  ChartLine,
  Database,
  LayoutDashboard,
  ListChecks,
  Menu,
  NotebookPen,
  Target,
  Timer,
  X,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DATA_EVENT,
  STORAGE_ERROR_EVENT,
  SUBTES,
  TOTAL_MATERI,
} from "@/lib/constants"
import { clearLegacyStorage } from "@/lib/normalize"
import type { Route } from "@/lib/routes"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"

type NavItem = {
  route: Route
  label: string
  shortLabel: string
  description: string
  icon: LucideIcon
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Belajar",
    items: [
      {
        route: "ringkasan",
        label: "Ringkasan",
        shortLabel: "Beranda",
        description: "Pantau progres dan langkah belajarmu",
        icon: LayoutDashboard,
      },
      {
        route: "materi",
        label: "Checklist Materi",
        shortLabel: "Materi",
        description: `Cek ${TOTAL_MATERI} materi di ${SUBTES.length} subtes SNBT`,
        icon: ListChecks,
      },
      {
        route: "tryout",
        label: "Skor Tryout",
        shortLabel: "Tryout",
        description: "Catat nilai dan pantau tren tiap subtes",
        icon: ChartLine,
      },
    ],
  },
  {
    label: "Rutinitas",
    items: [
      {
        route: "timer",
        label: "Timer Fokus",
        shortLabel: "Timer",
        description: "Atur sesi fokus, istirahat, dan streak",
        icon: Timer,
      },
      {
        route: "target",
        label: "Target PTN",
        shortLabel: "Target",
        description: "Hitung mundur, kampus, dan skor aman",
        icon: Target,
      },
      {
        route: "catatan",
        label: "Catatan Salah",
        shortLabel: "Catatan",
        description: "Catat dan evaluasi soal yang meleset",
        icon: NotebookPen,
      },
    ],
  },
]

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items)
const MOBILE_ITEMS = ALL_ITEMS.filter((item) =>
  ["ringkasan", "materi", "tryout", "timer"].includes(item.route)
)

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href="#ringkasan"
      className="flex min-h-11 flex-col justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span
        className={cn(
          "font-bold tracking-tight text-foreground",
          compact ? "text-lg" : "text-xl"
        )}
      >
        Trekin<span className="text-primary">.</span>
      </span>
      {!compact ? (
        <span className="mt-0.5 text-xs font-medium text-muted-foreground">
          Teman setia pejuang SNBT
        </span>
      ) : null}
    </a>
  )
}

export function AppShell({
  activeRoute,
  children,
}: {
  activeRoute: Route
  children: ReactNode
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const menuRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    clearLegacyStorage()
  }, [])

  useEffect(() => {
    const onError = () => setStorageError(true)
    const onSaved = () => setStorageError(false)
    window.addEventListener(STORAGE_ERROR_EVENT, onError)
    window.addEventListener(DATA_EVENT, onSaved)
    return () => {
      window.removeEventListener(STORAGE_ERROR_EVENT, onError)
      window.removeEventListener(DATA_EVENT, onSaved)
    }
  }, [])

  useEffect(() => {
    const dialog = menuRef.current
    if (!dialog) return
    if (menuOpen && !dialog.open) {
      dialog.showModal()
    } else if (!menuOpen && dialog.open) {
      dialog.close()
    }
  }, [menuOpen])

  return (
    <div className="min-h-dvh bg-background">
      {storageError ? (
        <div
          role="alert"
          className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-lg items-start gap-3 rounded-lg border border-destructive/30 bg-surface p-4 shadow-card"
        >
          <AlertTriangle
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-destructive-strong"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-foreground">
              Perubahan tidak tersimpan
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Ruang penyimpanan browser penuh atau diblokir. Data bisa hilang
              saat halaman dimuat ulang.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Tutup peringatan penyimpanan"
            onClick={() => setStorageError(false)}
            className="-mr-2 -mt-2 shrink-0"
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>
      ) : null}

      <a
        href="#konten"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById("konten")
          if (!main) return
          main.focus({ preventScroll: true })
          main.scrollIntoView({ block: "start" })
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary-strong focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Langsung ke konten utama
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
        <div className="px-2">
          <Brand />
        </div>

        <div className="mt-4 px-2">
          <ThemeToggle />
        </div>

        <nav
          aria-label="Navigasi samping"
          className="mt-8 flex-1 overflow-y-auto"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-6">
              <p className="px-3 pb-2 text-xs font-semibold text-muted-foreground">
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = activeRoute === item.route
                  const Icon = item.icon
                  return (
                    <li key={item.route}>
                      <a
                        href={`#${item.route}`}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-12 items-center gap-3 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          active
                            ? "bg-primary-soft font-bold text-primary"
                            : "font-medium text-foreground hover:bg-background"
                        )}
                      >
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            "size-5 shrink-0",
                            active ? "text-primary" : "text-muted-foreground"
                          )}
                        />
                        {item.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="rounded-lg border border-border bg-background p-3">
          <p className="flex items-center gap-2 text-xs font-bold text-foreground">
            <Database aria-hidden="true" className="size-4 text-primary" />
            Simpan di Perangkat Ini
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Data belajarmu hanya ada di browser ini. Hapus data situs akan ikut
            menghapus isinya.
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-surface px-4 lg:hidden">
        <Brand compact />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
          >
            <Menu aria-hidden="true" className="size-4" />
            Menu
          </Button>
        </div>
      </header>

      <div className="lg:pl-64">
        <main
          id="konten"
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 focus:outline-none sm:px-6 lg:px-10 lg:pb-10 lg:pt-10"
        >
          {children}
        </main>

        <footer className="mx-auto w-full max-w-5xl border-t border-border px-4 py-6 pb-28 text-xs leading-5 text-muted-foreground sm:px-6 lg:px-10 lg:pb-6">
          Trekin — Alat bantu belajar mandiri SNBT 2027. Bukan layanan resmi
          SNPMB.
        </footer>
      </div>

      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {MOBILE_ITEMS.map((item) => {
            const active = activeRoute === item.route
            const Icon = item.icon
            return (
              <li key={item.route}>
                <a
                  href={`#${item.route}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    active ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-10 items-center justify-center rounded-full",
                      active ? "bg-primary-soft" : null
                    )}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  {item.shortLabel}
                </a>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              className={cn(
                "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                menuOpen ||
                  activeRoute === "target" ||
                  activeRoute === "catatan"
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-10 items-center justify-center rounded-full",
                  menuOpen ||
                    activeRoute === "target" ||
                    activeRoute === "catatan"
                    ? "bg-primary-soft"
                    : null
                )}
              >
                <Menu aria-hidden="true" className="size-5" />
              </span>
              Menu
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={menuRef}
        id="menu-mobile"
        aria-labelledby="menu-mobile-title"
        onClose={() => setMenuOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setMenuOpen(false)
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-xl border border-border bg-surface p-0 text-foreground shadow-card backdrop:bg-secondary/40 lg:hidden"
      >
        <div className="p-5 pb-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="menu-mobile-title"
                className="text-lg font-bold text-foreground"
              >
                Menu Trekin
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Mau buka fitur mana dulu?
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuOpen(false)}
              aria-label="Tutup menu"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <div className="mt-5 space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-1 pb-2 text-xs font-semibold text-muted-foreground">
                  {group.label}
                </p>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const active = activeRoute === item.route
                    return (
                      <li key={item.route}>
                        <a
                          href={`#${item.route}`}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setMenuOpen(false)}
                          className={cn(
                            "flex min-h-14 items-center gap-3 rounded-md px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                            active
                              ? "bg-primary-soft text-primary"
                              : "text-foreground hover:bg-background"
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-9 shrink-0 items-center justify-center rounded-full",
                              active
                                ? "bg-surface text-primary"
                                : "bg-background text-muted-foreground"
                            )}
                          >
                            <Icon aria-hidden="true" className="size-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-bold">
                              {item.label}
                            </span>
                            <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                              {item.description}
                            </span>
                          </span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-md border border-border bg-background p-3">
            <p className="flex items-center gap-2 text-xs font-bold text-foreground">
              <Database aria-hidden="true" className="size-4 text-primary" />
              Simpan di Perangkat Ini
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Data belajarmu hanya ada di browser ini. Hapus data situs akan ikut
              menghapus isinya.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 rounded-md border border-border bg-background p-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground">
                Mode Tampilan
              </p>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                Pilih tema terang atau gelap.
              </p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </dialog>
    </div>
  )
}