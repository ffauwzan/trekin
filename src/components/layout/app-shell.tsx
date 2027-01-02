"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  AlertTriangle,
  CalendarDays,
  ChartLine,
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
  badgeClass: string
  activeIconClass: string
  activePillClass: string
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Belajar",
    items: [
      {
        route: "today",
        label: "Today's Focus",
        shortLabel: "Focus",
        icon: Sun,
        badgeClass: "bg-emerald-500/15 text-emerald-500 dark:text-emerald-400",
        activeIconClass: "text-emerald-600 dark:text-emerald-400",
        activePillClass: "bg-emerald-500/15",
      },
      {
        route: "ringkasan",
        label: "Ringkasan",
        shortLabel: "Ringkasan",
        icon: LayoutDashboard,
        badgeClass: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
        activeIconClass: "text-teal-600 dark:text-teal-400",
        activePillClass: "bg-teal-500/15",
      },
      {
        route: "rencana",
        label: "Rencana Belajar",
        shortLabel: "Rencana",
        icon: CalendarDays,
        badgeClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
        activeIconClass: "text-indigo-600 dark:text-indigo-400",
        activePillClass: "bg-indigo-500/15",
      },
      {
        route: "materi",
        label: "Checklist Materi",
        shortLabel: "Materi",
        icon: ListChecks,
        badgeClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
        activeIconClass: "text-sky-600 dark:text-sky-400",
        activePillClass: "bg-sky-500/15",
      },
      {
        route: "tryout",
        label: "Skor Tryout",
        shortLabel: "Tryout",
        icon: ChartLine,
        badgeClass: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
        activeIconClass: "text-rose-600 dark:text-rose-400",
        activePillClass: "bg-rose-500/15",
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
        badgeClass: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
        activeIconClass: "text-violet-600 dark:text-violet-400",
        activePillClass: "bg-violet-500/15",
      },
      {
        route: "catatan",
        label: "Jurnal Pribadi",
        shortLabel: "Jurnal",
        icon: NotebookPen,
        badgeClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
        activeIconClass: "text-amber-600 dark:text-amber-400",
        activePillClass: "bg-amber-500/15",
      },
      {
        route: "konsultasi",
        label: "Konsultasi",
        shortLabel: "Konsultasi",
        icon: MessageCircleQuestion,
        badgeClass: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
        activeIconClass: "text-cyan-600 dark:text-cyan-400",
        activePillClass: "bg-cyan-500/15",
      },
    ],
  },
]

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items)
const MOBILE_ROUTES: Route[] = [
  "rencana",
  "materi",
  "today",
  "tryout",
  "profil",
]
const MOBILE_ITEMS = MOBILE_ROUTES.map(
  (route) => ALL_ITEMS.find((item) => item.route === route)!
)

function Brand({
  compact = false,
  iconOnly = false,
}: {
  compact?: boolean
  iconOnly?: boolean
}) {
  return (
    <a
      href="#ringkasan"
      aria-label={iconOnly ? "Trekin" : undefined}
      title={iconOnly ? "Trekin" : undefined}
      className={cn(
        "flex min-h-11 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        iconOnly ? "justify-center" : "gap-2.5"
      )}
    >
      <TrekinMark
        className={cn(
          "shrink-0 rounded-lg",
          compact || iconOnly ? "size-8" : "size-9"
        )}
      />
      {!iconOnly ? (
        <span className="flex flex-col justify-center">
          <span
            className={cn(
              "font-bold leading-none tracking-tight text-foreground",
              compact ? "text-lg" : "text-xl"
            )}
          >
            Trekin<span className="text-primary">.</span>
          </span>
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
        data-collapsed={!sidebarOpen}
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-surface py-5 transition-[width,padding] duration-300 ease-in-out lg:flex",
          sidebarOpen ? "w-64 px-3" : "w-16 px-2"
        )}
      >
        <div
          className={cn(
            "flex items-center",
            sidebarOpen
              ? "justify-between gap-1 px-2"
              : "flex-col gap-2"
          )}
        >
          <Brand iconOnly={!sidebarOpen} />
          <div
            className={cn(
              "flex items-center gap-1",
              !sidebarOpen && "flex-col"
            )}
          >
            {sidebarOpen ? <ThemeToggle /> : null}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              aria-controls="desktop-sidebar"
              aria-expanded={sidebarOpen}
              aria-label={
                sidebarOpen
                  ? "Sembunyikan sidebar (Ctrl+B)"
                  : "Tampilkan sidebar (Ctrl+B)"
              }
              title={
                sidebarOpen
                  ? "Sembunyikan sidebar (Ctrl+B)"
                  : "Tampilkan sidebar (Ctrl+B)"
              }
              className="size-11 shrink-0 text-muted-foreground hover:text-foreground"
            >
              {sidebarOpen ? (
                <PanelLeftClose aria-hidden="true" className="size-4" />
              ) : (
                <PanelLeftOpen aria-hidden="true" className="size-4 text-primary" />
              )}
            </Button>
          </div>
        </div>

        <nav
          aria-label="Navigasi samping"
          className="mt-6 flex-1 overflow-y-auto"
        >
          {NAV_GROUPS.map((group, groupIndex) => (
            <div
              key={group.label}
              className={cn(
                "mb-5",
                !sidebarOpen &&
                  groupIndex > 0 &&
                  "border-t border-border pt-3"
              )}
            >
              {sidebarOpen ? (
                <p className="px-3 pb-1.5 text-[11px] font-semibold text-muted-foreground">
                  {group.label}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = activeRoute === item.route
                  const Icon = item.icon
                  return (
                    <li key={item.route}>
                      <a
                        href={`#${item.route}`}
                        aria-current={active ? "page" : undefined}
                        aria-label={!sidebarOpen ? item.label : undefined}
                        title={!sidebarOpen ? item.label : undefined}
                        className={cn(
                          "flex min-h-11 items-center rounded-md text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          sidebarOpen
                            ? "gap-2.5 px-3"
                            : "justify-center px-0",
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
                        {sidebarOpen ? item.label : null}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {!sidebarOpen ? (
          <div className="flex justify-center border-t border-border pt-3">
            <ThemeToggle />
          </div>
        ) : null}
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

      <div
        className={cn(
          "pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] transition-[padding] duration-300 ease-in-out lg:pb-0",
          sidebarOpen ? "lg:pl-64" : "lg:pl-16"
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
        <ul className="grid grid-cols-5">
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
                    "flex min-h-16 flex-col items-center justify-center gap-1 px-1 pt-1 pb-2 text-[11px] leading-tight font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    active ? item.activeIconClass : "text-muted-foreground"
                  )}
                >
                  {isCenter ? (
                    <span
                      className={cn(
                        "-mt-5 flex size-12 items-center justify-center rounded-full ring-4 ring-surface transition-all duration-150 active:scale-95",
                        active
                          ? "bg-primary-strong text-primary-foreground ring-primary-soft"
                          : "border-2 border-emerald-500/50 bg-surface text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-5"
                        strokeWidth={active ? 2.4 : 1.9}
                      />
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "flex h-7 w-10 items-center justify-center rounded-full transition-colors",
                        active ? item.activePillClass : null
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-5"
                        strokeWidth={active ? 2.4 : 1.75}
                      />
                    </span>
                  )}
                  <span className="truncate">{item.shortLabel}</span>
                </a>
              </li>
            )
          })}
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
                              "flex size-9 shrink-0 items-center justify-center rounded-lg",
                              active ? item.badgeClass : item.badgeClass
                            )}
                          >
                            <Icon
                              aria-hidden="true"
                              className="size-4"
                              strokeWidth={active ? 2.4 : 2}
                            />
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

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-xs font-semibold text-foreground">Tema</p>
            <ThemeToggle />
          </div>
        </div>
      </dialog>
    </div>
  )
}
