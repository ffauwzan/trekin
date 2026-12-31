"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  AlertTriangle,
  CalendarDays,
  ChartLine,
  Database,
  LayoutDashboard,
  ListChecks,
  Menu,
  MessageCircleQuestion,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  User,
  X,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/core/usecases/utils"
import {
  DATA_EVENT,
  STORAGE_ERROR_EVENT,
} from "@/core/config/constants"
import { clearLegacyStorage } from "@/core/usecases/normalize"
import type { Route } from "@/core/config/routes"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { TrekinMark } from "@/components/ui/trekin-mark"
import { TrekinFooter } from "@/components/layout/trekin-footer"

type NavItem = {
  route: Route
  label: string
  shortLabel: string
  icon: LucideIcon
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Belajar",
    items: [
      {
        route: "today",
        label: "Today's Focus",
        shortLabel: "Today's Focus",
        icon: Sun,
      },
      {
        route: "ringkasan",
        label: "Ringkasan",
        shortLabel: "Ringkasan",
        icon: LayoutDashboard,
      },
      {
        route: "rencana",
        label: "Rencana Belajar",
        shortLabel: "Rencana",
        icon: CalendarDays,
      },
      {
        route: "materi",
        label: "Checklist Materi",
        shortLabel: "Materi",
        icon: ListChecks,
      },
      {
        route: "tryout",
        label: "Skor Tryout",
        shortLabel: "Tryout",
        icon: ChartLine,
      },
    ],
  },
  {
    label: "Menu lainnya",
    items: [
      {
        route: "profil",
        label: "Profil Belajar",
        shortLabel: "Profil",
        icon: User,
      },
      {
        route: "catatan",
        label: "Jurnal Pribadi",
        shortLabel: "Jurnal",
        icon: NotebookPen,
      },
      {
        route: "konsultasi",
        label: "Konsultasi",
        shortLabel: "Konsultasi",
        icon: MessageCircleQuestion,
      },
    ],
  },
]

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items)
const MOBILE_ROUTES: Route[] = [
  "today",
  "ringkasan",
  "rencana",
  "materi",
  "tryout",
]
const MOBILE_ITEMS = MOBILE_ROUTES.map(
  (route) => ALL_ITEMS.find((item) => item.route === route)!
)

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href="#ringkasan"
      className="flex min-h-11 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <TrekinMark
        className={cn(
          "shrink-0 rounded-lg",
          compact ? "size-8" : "size-9"
        )}
      />
      <span className="flex flex-col justify-center">
        <span
          className={cn(
            "font-bold leading-none tracking-tight text-foreground",
            compact ? "text-lg" : "text-xl"
          )}
        >
          Trekin<span className="text-primary">.</span>
        </span>
        {!compact ? (
          <span className="mt-1 text-xs font-medium text-muted-foreground">
            Teman setia pejuang SNBT
          </span>
        ) : null}
      </span>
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
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window === "undefined") return true
    try {
      const saved = window.localStorage.getItem("trekin_sidebar_open")
      if (saved !== null) return saved === "true"
    } catch {}
    return true
  })
  const [storageError, setStorageError] = useState(false)
  const menuRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault()
        setSidebarOpen((prev) => {
          const next = !prev
          try {
            localStorage.setItem("trekin_sidebar_open", String(next))
          } catch {}
          return next
        })
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev
      try {
        localStorage.setItem("trekin_sidebar_open", String(next))
      } catch {}
      return next
    })
  }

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
    <div className="min-h-dvh bg-background overflow-x-hidden">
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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary-strong focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Langsung ke konten utama
      </a>

      <aside
        id="desktop-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface px-3 py-5 transition-transform duration-300 ease-in-out lg:flex",
          !sidebarOpen && "-translate-x-full"
        )}
        aria-hidden={!sidebarOpen}
        inert={!sidebarOpen}
      >
        <div className="flex items-center justify-between gap-1 px-2">
          <Brand />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              aria-controls="desktop-sidebar"
              aria-expanded={sidebarOpen}
              aria-label="Sembunyikan sidebar (Ctrl+B)"
              title="Sembunyikan sidebar (Ctrl+B)"
              className="size-11 shrink-0 text-muted-foreground hover:text-foreground"
            >
              <PanelLeftClose aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        <nav
          aria-label="Navigasi samping"
          className="mt-6 flex-1 overflow-y-auto"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="px-3 pb-1.5 text-[11px] font-semibold text-muted-foreground">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = activeRoute === item.route
                  const Icon = item.icon
                  return (
                    <li key={item.route}>
                      <a
                        href={`#${item.route}`}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center gap-2.5 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          active
                            ? "bg-primary-soft font-semibold text-primary"
                            : "font-medium text-muted-foreground hover:bg-background hover:text-foreground"
                        )}
                      >
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            "size-[18px] shrink-0",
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

          <p className="flex items-start gap-2 border-t border-border px-3 pt-3 text-[11px] leading-4 text-muted-foreground">
          <Database aria-hidden="true" className="mt-px size-3.5 shrink-0" />
          <span>Data hanya tersimpan di browser ini. Jangan pakai Incognito atau hapus data situs.</span>
        </p>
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

      {!sidebarOpen ? (
        <div className="fixed left-5 top-5 z-40 hidden lg:block">
          <Button
            variant="secondary"
            size="icon"
            onClick={toggleSidebar}
            aria-controls="desktop-sidebar"
            aria-expanded={sidebarOpen}
            aria-label="Tampilkan sidebar (Ctrl+B)"
            title="Tampilkan sidebar (Ctrl+B)"
            className="size-11 rounded-lg border border-border bg-surface/90 text-xs font-semibold shadow-card backdrop-blur-sm hover:bg-surface hover:text-foreground"
          >
            <PanelLeftOpen aria-hidden="true" className="size-4 text-primary" />
          </Button>
        </div>
      ) : null}

      <div
        className={cn(
          "pb-[calc(4rem+env(safe-area-inset-bottom,0px))] transition-[padding] duration-300 ease-in-out lg:pb-0",
          sidebarOpen ? "lg:pl-64" : "lg:pl-0"
        )}
      >
        <main
          id="konten"
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl px-4 pt-4 pb-4 focus:outline-none sm:px-6 sm:pt-6 sm:pb-6 lg:px-10 lg:pt-10 lg:pb-10"
        >
          {children}
        </main>

        <TrekinFooter showCampusLogos={false} />
      </div>

      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-6">
          {MOBILE_ITEMS.map((item) => {
            const active = activeRoute === item.route
            const isCenter = item.route === "today"
            const Icon = item.icon

            return (
              <li key={item.route}>
                <a
                  href={`#${item.route}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-xs leading-tight font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    active || isCenter
                      ? "text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  {isCenter ? (
                    <span
                      className={cn(
                        "-mt-4 flex size-11 items-center justify-center rounded-full bg-primary-strong text-primary-foreground ring-4 ring-surface transition-transform duration-150 active:scale-95",
                        active && "ring-primary-soft"
                      )}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "flex h-7 w-10 items-center justify-center rounded-full",
                        active ? "bg-primary-soft" : null
                      )}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                  )}
                  {item.shortLabel}
                </a>
              </li>
            )
          })}
          <li key="lainnya">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu lainnya"
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-xs leading-tight font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                "text-muted-foreground"
              )}
            >
              <span
                className="flex h-7 w-10 items-center justify-center rounded-full bg-background"
              >
                <Menu className="size-5" aria-hidden="true" />
              </span>
              Menu lainnya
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
        <div className="p-4 pb-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="menu-mobile-title"
                className="text-lg font-bold text-foreground"
              >
                Menu Trekin
              </h2>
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

          <div className="mt-4 space-y-4">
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
                            "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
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
                          <span className="min-w-0 text-sm font-bold">
                          {item.label}
                          </span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>

          <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-[11px] leading-4 text-muted-foreground">
            <Database aria-hidden="true" className="mt-px size-3.5 shrink-0" />
            <span>Data hanya tersimpan di browser ini. Jangan pakai Incognito atau hapus data situs.</span>
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground">
                Mode tampilan
              </p>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                Terang atau gelap.
              </p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </dialog>
    </div>
  )
}
