"use client"

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react"
import Image, { type ImageLoaderProps } from "next/image"
import { AppLink } from "@/components/ui/app-link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  KeyRound,
  Landmark,
  Menu,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Target,
  User,
  X,
} from "lucide-react"
import { STORAGE_KEYS } from "@/lib/constants"
import { DEFAULT_TARGET_DATE } from "@/lib/types"
import {
  isKnownHash,
  onboardingDestination,
  routeFromHash,
  safeNextPath,
  type Route,
} from "@/lib/routes"

// Varian berkas yang benar-benar ada di public/images/.
// 2548 px dihilangkan: berkasnya tidak ada (hindari 404 / berkas terlalu besar).
const CAMPUS_HERO_WIDTHS = [640, 750, 828, 1080, 1200, 1920, 2048] as const

// Aspek ras ilustrasi hero (lebar × tinggi) dari varian asli.
const CAMPUS_HERO_ASPECT_WIDTH = 2048
const CAMPUS_HERO_ASPECT_HEIGHT = 1235

function campusHeroLoader({ width }: ImageLoaderProps) {
  const targetWidth =
    CAMPUS_HERO_WIDTHS.find((candidate) => candidate >= width) ?? 2048

  return `/images/campus-hero-${targetWidth}.webp`
}
import {
  DATE_KEY_MAX,
  DATE_KEY_MIN,
  cn,
  isDateWithin,
} from "@/lib/utils"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Skeleton } from "@/components/ui/skeleton"
import { TrekinMark } from "@/components/ui/trekin-mark"
import { AboutSection } from "@/components/features/about-section"
import { TrekinFooter } from "@/components/layout/trekin-footer"

type OnboardingData = {
  name: string
  campus: string
  major: string
  score: string
  date: string
}

type FieldErrors = Partial<Record<keyof OnboardingData, string>>

const NEXT_ROUTE_LABEL: Record<Route, string> = {
  today: "Today's Focus",
  ringkasan: "Ringkasan",
  rencana: "Rencana Belajar",
  materi: "Materi",
  tryout: "Tryout",
  "deep-learning": "Deep Learning",
  catatan: "Jurnal pribadi",
  profil: "Profil belajar",
  konsultasi: "Konsultasi",
}

const NAV_LINKS = [
  { label: "Beranda", href: "#beranda" },
  { label: "Fitur", href: "#fitur" },
  { label: "Konsultasi", href: "#konsultasi" },
  { label: "FAQ", href: "#faq" },
]

const FEATURES = [
  {
    icon: Target,
    title: "1. Tetapkan target",
    description:
      "Isi kampus, jurusan, dan skor target. Tanggal UTBK bisa diperbarui kapan saja di profil.",
  },
  {
    icon: CalendarDays,
    title: "2. Susun rencana belajar",
    description:
      "Buat misi mingguan per subtes dan pilih kegiatan: belajar materi, latihan, tryout, atau review.",
  },
  {
    icon: CheckCircle2,
    title: "3. Pelajari 77 materi",
    description:
      "Tandai penguasaan materi di 7 subtes dan gunakan pengingat review untuk topik yang perlu diulang.",
  },
  {
    icon: TrendingUp,
    title: "4. Ukur progres",
    description:
      "Catat skor tryout per subtes, lihat trennya, lalu evaluasi kesiapan terhadap target kampusmu.",
  },
  {
    icon: Clock,
    title: "5. Fokus dan evaluasi",
    description:
      "Gunakan timer untuk menjaga ritme belajar dan jurnal untuk mencatat serta meninjau kesalahan.",
  },
]

const FAQS = [
  {
    q: "Apakah data target dan progres saya tersimpan?",
    a: "Ya, seluruh target PTN, progres materi, skor tryout, dan catatan soal tersimpan otomatis di penyimpanan lokal browser perangkatmu tanpa perlu akun berbayar. Gunakan browser biasa (bukan mode Incognito atau webview WhatsApp) dan jangan hapus data situs, supaya progres tidak hilang.",
  },
  {
    q: "Bisakah saya mengubah target kampus atau skor nanti?",
    a: "Tentu. Setelah masuk ke dashboard, kamu bisa memperbarui kampus tujuan, jurusan, skor aman, maupun tanggal UTBK kapan saja di menu Target.",
  },
  {
    q: "Siapa saja yang cocok menggunakan Trekin?",
    a: "Siswa kelas 12, gap year, maupun pejuang SNBT 2027 yang ingin memantau kesiapan belajar secara terstruktur dalam satu tempat.",
  },
]

function nextRouteLabel(nextPath: string | null): string {
  const destination = onboardingDestination(nextPath)
  const hash = destination.includes("#")
    ? destination.slice(destination.indexOf("#"))
    : ""
  if (hash === "" || hash === "#ringkasan") return "Ringkasan"
  return NEXT_ROUTE_LABEL[routeFromHash(hash)] ?? "Profil belajar"
}

const COMPACT_INPUT_CLASS =
  "h-12 w-full rounded-lg border border-[#E2E5E9] bg-surface pr-3 text-base text-foreground transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 dark:border-input"

const subscribeToHydration = () => () => {}

function hasText(value: unknown): string | null {
  if (typeof value === "string" && value.trim() !== "") return value
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  return null
}

function readCompleted(): boolean {
  try {
    const saved = localStorage.getItem("trekin_onboarding")
    if (!saved) return false
    return Boolean(JSON.parse(saved)?.completed)
  } catch {
    return false
  }
}

export default function LandingPage() {
  const router = useRouter()

  const [data, setData] = useState<OnboardingData>({
    name: "",
    campus: "",
    major: "",
    score: "",
    date: DEFAULT_TARGET_DATE,
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [keyCode, setKeyCode] = useState("")
  const [keyError, setKeyError] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [accessActive, setAccessActive] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [isEntering, setIsEntering] = useState(false)
  const [nextPath, setNextPath] = useState<string | null>(null)
  const [isCompleted, setIsCompleted] = useState(false)
  const [storageBlocked, setStorageBlocked] = useState(false)
  const [showMissingNotice, setShowMissingNotice] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false
  )

  useEffect(() => {
    let destination: string | null = null
    try {
      const params = new URLSearchParams(window.location.search)
      destination = safeNextPath(params.get("next"))
      if (!destination && isKnownHash(window.location.hash)) {
        destination = `/overview${window.location.hash}`
      }
    } catch {
      destination = null
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tujuan redirect hanya bisa dibaca setelah hidrasi
    setNextPath(destination)

    try {
      localStorage.getItem("trekin_onboarding")
    } catch {
      setStorageBlocked(true)
      return
    }

    try {
      const saved = localStorage.getItem("trekin_onboarding")
      if (!saved) return
      const parsed = JSON.parse(saved)
      if (!parsed?.data) return

      const completed = Boolean(parsed?.completed)
      setIsCompleted(completed)

      if (completed && destination) {
        router.replace(destination)
        return
      }

      let date = String(parsed.data.date || "")
      if (date === "") {
        const rawTarget = localStorage.getItem(STORAGE_KEYS.target)
        if (rawTarget) {
          const target = JSON.parse(rawTarget)
          if (typeof target?.targetDate === "string") date = target.targetDate
        }
      }
      if (date === "") date = DEFAULT_TARGET_DATE

      setData({
        name: String(parsed.data.name || ""),
        campus: String(parsed.data.campus || ""),
        major: String(parsed.data.major || ""),
        score: String(parsed.data.score || ""),
        date,
      })
    } catch {
      localStorage.removeItem("trekin_onboarding")
    }
  }, [router])

  useEffect(() => {
    let cancelled = false
    fetch("/api/access/session")
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { authenticated?: boolean } | null) => {
        if (!cancelled && body?.authenticated) setAccessActive(true)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const handleChange = (field: keyof OnboardingData, rawValue: string) => {
    if (field === "score" && rawValue !== "" && !/^\d*$/.test(rawValue)) return

    const updated = { ...data, [field]: rawValue }
    setData(updated)
    setSaveError("")
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })

    try {
      localStorage.setItem(
        "trekin_onboarding",
        JSON.stringify({ data: updated, completed: readCompleted() })
      )
    } catch {
      // localStorage bisa penuh atau diblokir. Submit tetap memberi peringatan.
    }
  }

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    if (data.name.trim() === "") next.name = "Isi nama panggilan dulu."
    if (data.campus.trim() === "") next.campus = "Isi kampus PTN tujuan."
    if (data.major.trim() === "") next.major = "Isi jurusan yang dituju."
    if (data.score.trim() === "") {
      next.score = "Isi target skor UTBK."
    } else if (Number(data.score) > 1000) {
      next.score = "Skor UTBK maksimal 1000."
    }
    return next
  }

  const handleGoToDashboard = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate()
    const trimmedKey = keyCode.trim()
    const nextKeyError =
      !accessActive && trimmedKey === "" ? "Masukkan kunci akses." : ""
    if (Object.keys(nextErrors).length > 0 || nextKeyError) {
      setErrors(nextErrors)
      setKeyError(nextKeyError)
      if (Object.keys(nextErrors).length > 0) {
        const first = Object.keys(nextErrors)[0]
        document.getElementById(`onboarding-${first}`)?.focus()
      } else {
        document.getElementById("onboarding-key")?.focus()
      }
      return
    }

    setErrors({})
    setKeyError("")
    setSaveError("")

    if (!accessActive) {
      setIsVerifying(true)
      try {
        const response = await fetch("/api/access/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key: trimmedKey }),
        })
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as {
            error?: string
          } | null
          setKeyError(
            !body?.error || body.error === "Kunci tidak valid."
              ? "Kunci tidak valid. Periksa lagi atau ajukan akses."
              : body.error
          )
          setIsVerifying(false)
          document.getElementById("onboarding-key")?.focus()
          return
        }
        setAccessActive(true)
        setKeyCode("")
      } catch {
        setKeyError("Tidak bisa memeriksa kunci. Coba lagi.")
        setIsVerifying(false)
        return
      }
      setIsVerifying(false)
    }

    setIsEntering(true)

    const profile: OnboardingData = {
      name: data.name.trim(),
      campus: data.campus.trim(),
      major: data.major.trim(),
      score: data.score.trim(),
      date: data.date,
    }

    try {
      localStorage.setItem(
        "trekin_onboarding",
        JSON.stringify({ data: profile, completed: true })
      )

      let existing: Record<string, unknown> = {}
      const rawTarget = localStorage.getItem(STORAGE_KEYS.target)
      if (rawTarget) {
        const parsed = JSON.parse(rawTarget)
        if (parsed && typeof parsed === "object") {
          existing = parsed as Record<string, unknown>
        }
      }

      const existingDate =
        typeof existing.targetDate === "string" &&
        isDateWithin(existing.targetDate, DATE_KEY_MIN, DATE_KEY_MAX)
          ? existing.targetDate
          : null

      const target = {
        ...existing,
        targetDate: profile.date || existingDate || DEFAULT_TARGET_DATE,
        kampus: profile.campus || hasText(existing.kampus) || "",
        jurusan: profile.major || hasText(existing.jurusan) || "",
        skorAman: profile.score || hasText(existing.skorAman) || "",
      }

      localStorage.setItem(STORAGE_KEYS.target, JSON.stringify(target))
    } catch {
      setIsEntering(false)
      setSaveError(
        "Data belum bisa disimpan di browser ini. Periksa ruang penyimpanan lalu coba lagi."
      )
      return
    }

    router.push(onboardingDestination(nextPath))
  }

  const focusFirstEmpty = () => {
    const fields: (keyof OnboardingData)[] = [
      "name",
      "campus",
      "major",
      "score",
    ]
    const missing = fields.find((field) => data[field].trim() === "")
    if (!missing) {
      setShowMissingNotice(true)
      document.getElementById("onboarding-submit")?.focus()
      return
    }
    setShowMissingNotice(true)
    const element = document.getElementById(`onboarding-${missing}`)
    element?.scrollIntoView({ block: "center", behavior: "smooth" })
    element?.focus({ preventScroll: true })
  }

  const handleHeaderAction = () => {
    if (isCompleted) {
      router.push(onboardingDestination(nextPath))
      return
    }
    const el = document.getElementById("onboarding-name")
    el?.scrollIntoView({ block: "center", behavior: "smooth" })
    el?.focus({ preventScroll: true })
  }

  if (isEntering) {
    return (
      <Skeleton
        label="Mempersiapkan dashboard..."
        className="bg-[var(--color-landing)]"
      />
    )
  }

  return (
    <div
      id="beranda"
      className="min-h-dvh overflow-x-hidden bg-[var(--color-landing)] font-sans text-foreground selection:bg-primary-soft"
    >
      {/* ── Hero canvas: ilustrasi full-bleed selebar layar ──────────────── */}
      <div className="relative w-full overflow-hidden bg-[var(--color-landing)] lg:min-h-[60.3vw] lg:pb-56">
        {/* ── Navbar ───────────────────────────────────────────────────────── */}
        <header className="relative z-20 mx-auto max-w-6xl px-4 pt-3 sm:px-6 sm:pt-5">
          <div className="flex items-center justify-between gap-2">
            <AppLink
              href="#beranda"
              className="inline-flex min-h-11 items-center gap-1.5 text-xl font-extrabold tracking-tight text-foreground sm:gap-2.5 sm:text-2xl"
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
                  className="inline-flex min-h-11 items-center text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
                >
                  {item.label}
                </a>
              ))}
              <ThemeToggle />
              <AppLink
                href="/masuk"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-primary/70 bg-transparent px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Masuk dengan Kunci
              </AppLink>
              <AppLink
                href="/ajukan-akses"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-primary/70 bg-transparent px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Ajukan Akses
              </AppLink>
            </nav>

            {/* Mobile controls: tampil di bawah 1024px */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
                aria-expanded={mobileMenuOpen}
                className="inline-flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {mobileMenuOpen ? (
                  <X className="size-5" aria-hidden="true" />
                ) : (
                  <Menu className="size-5" aria-hidden="true" />
                )}
              </button>
              <ThemeToggle />
              <AppLink
                href="/masuk"
                className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-primary/70 bg-transparent px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <User className="size-4" aria-hidden="true" />
                <span className="hidden min-[430px]:inline">Masuk</span>
              </AppLink>
              <AppLink
                href="/ajukan-akses"
                className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-primary/70 bg-transparent px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Ajukan
              </AppLink>
            </div>
          </div>

          {/* Mobile dropdown menu: tampil di bawah 1024px */}
          {mobileMenuOpen ? (
            <nav
              aria-label="Navigasi mobile"
              className="mt-3 flex flex-col gap-1 rounded-2xl border border-border bg-card p-3 shadow-card lg:hidden"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-foreground transition-colors hover:bg-primary-soft hover:text-primary"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          ) : null}
        </header>

        {/* ── Konten hero: card form + teks ────────────────────────────────── */}
        <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
          <div className="flex flex-col">
            {/* ── Card form: mobile order-2, desktop order-1 ───────────────── */}
            <section
              aria-label="Form target persiapan SNBT"
              className="order-2 mt-7 lg:order-1 lg:mt-0"
            >
              <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:shadow-card sm:p-6">
                {storageBlocked ? (
                  <div
                    role="alert"
                    className="mb-4 rounded-xl border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm leading-6 text-destructive-strong"
                  >
                    Browser ini memblokir penyimpanan lokal. Matikan mode privat
                    atau izinkan cookies untuk situs ini, lalu muat ulang halaman.
                    Tanpa itu, dashboard tidak bisa menyimpan targetmu.
                  </div>
                ) : null}

                {!storageBlocked && nextPath && !isCompleted ? (
                  <div
                    role="status"
                    className="mb-4 rounded-xl border border-primary/30 bg-primary-soft px-4 py-3 text-sm leading-6 text-foreground"
                  >
                    <p className="font-semibold">
                      Tinggal satu langkah ke {nextRouteLabel(nextPath)}.
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      Dashboard butuh target dulu. Setelah data ini tersimpan,
                      kamu langsung dibawa ke halaman yang tadi kamu buka.
                    </p>
                  </div>
                ) : null}

                {showMissingNotice && !storageBlocked ? (
                  <div
                    role="status"
                    className="mb-4 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-sm leading-6 text-foreground"
                  >
                    {isCompleted
                      ? "Datamu sudah lengkap."
                      : "Masih ada data yang kosong. Lengkapi dulu supaya dashboard bisa dibuka."}
                  </div>
                ) : null}

                <h2 className="mb-4 text-sm font-bold text-foreground sm:text-base">
                  {data.name.trim()
                    ? `Hai, ${data.name.trim()}! Isi data untuk memulai:`
                    : "Hai, Pejuang PTN! Isi data untuk memulai:"}
                </h2>

                <form onSubmit={handleGoToDashboard} noValidate>
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1.15fr_1.2fr_0.95fr] lg:items-start lg:gap-3">
                    {/* Nama Panggilan */}
                    <div>
                      <label
                        htmlFor="onboarding-name"
                        className="mb-1.5 block text-xs font-semibold text-foreground/85"
                      >
                        Nama Panggilan
                      </label>
                      <div className="relative">
                        <User
                          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <input
                          id="onboarding-name"
                          type="text"
                          value={data.name}
                          onChange={(event) =>
                            handleChange("name", event.target.value)
                          }
                          placeholder="Cth: Sari"
                          aria-invalid={errors.name ? true : undefined}
                          aria-describedby={
                            errors.name ? "onboarding-name-error" : undefined
                          }
                          className={cn(
                            COMPACT_INPUT_CLASS,
                            "pl-9",
                            errors.name &&
                              "border-destructive focus:border-destructive focus:ring-destructive/30"
                          )}
                        />
                      </div>
                      {errors.name ? (
                        <p
                          id="onboarding-name-error"
                          className="mt-1 text-xs font-medium text-destructive-strong"
                        >
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    {/* Kampus PTN */}
                    <div>
                      <label
                        htmlFor="onboarding-campus"
                        className="mb-1.5 block text-xs font-semibold text-foreground/85"
                      >
                        Kampus PTN
                      </label>
                      <div className="relative">
                        <Landmark
                          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <input
                          id="onboarding-campus"
                          type="text"
                          value={data.campus}
                          onChange={(event) =>
                            handleChange("campus", event.target.value)
                          }
                          placeholder="Cth: UI, UGM, ITB"
                          aria-invalid={errors.campus ? true : undefined}
                          aria-describedby={
                            errors.campus ? "onboarding-campus-error" : undefined
                          }
                          className={cn(
                            COMPACT_INPUT_CLASS,
                            "pl-9",
                            errors.campus &&
                              "border-destructive focus:border-destructive focus:ring-destructive/30"
                          )}
                        />
                      </div>
                      {errors.campus ? (
                        <p
                          id="onboarding-campus-error"
                          className="mt-1 text-xs font-medium text-destructive-strong"
                        >
                          {errors.campus}
                        </p>
                      ) : null}
                    </div>

                    {/* Jurusan */}
                    <div>
                      <label
                        htmlFor="onboarding-major"
                        className="mb-1.5 block text-xs font-semibold text-foreground/85"
                      >
                        Jurusan
                      </label>
                      <div className="relative">
                        <BookOpen
                          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <input
                          id="onboarding-major"
                          type="text"
                          value={data.major}
                          onChange={(event) =>
                            handleChange("major", event.target.value)
                          }
                          placeholder="Cth: Ilmu Komputer"
                          aria-invalid={errors.major ? true : undefined}
                          aria-describedby={
                            errors.major ? "onboarding-major-error" : undefined
                          }
                          className={cn(
                            COMPACT_INPUT_CLASS,
                            "pl-9",
                            errors.major &&
                              "border-destructive focus:border-destructive focus:ring-destructive/30"
                          )}
                        />
                      </div>
                      {errors.major ? (
                        <p
                          id="onboarding-major-error"
                          className="mt-1 text-xs font-medium text-destructive-strong"
                        >
                          {errors.major}
                        </p>
                      ) : null}
                    </div>

                    {/* Target Skor */}
                    <div>
                      <label
                        htmlFor="onboarding-score"
                        className="mb-1.5 block text-xs font-semibold text-foreground/85"
                      >
                        Target Skor
                      </label>
                      <div className="relative">
                        <Trophy
                          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <input
                          id="onboarding-score"
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={data.score}
                          onChange={(event) =>
                            handleChange("score", event.target.value)
                          }
                          placeholder="Cth: 750"
                          aria-invalid={errors.score ? true : undefined}
                          aria-describedby={
                            errors.score ? "onboarding-score-error" : undefined
                          }
                          className={cn(
                            COMPACT_INPUT_CLASS,
                            "pl-9",
                            errors.score &&
                              "border-destructive focus:border-destructive focus:ring-destructive/30"
                          )}
                        />
                      </div>
                      {errors.score ? (
                        <p
                          id="onboarding-score-error"
                          className="mt-1 text-xs font-medium text-destructive-strong"
                        >
                          {errors.score}
                        </p>
                      ) : null}
                    </div>

                  </div>

                  <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end lg:justify-end">
                    {accessActive ? (
                      <p
                        role="status"
                        className="inline-flex h-12 items-center gap-2 rounded-lg border border-primary/30 bg-primary-soft px-3 text-sm font-medium text-foreground"
                      >
                        <ShieldCheck
                          className="size-4 text-primary"
                          aria-hidden="true"
                        />
                        Akses aktif
                      </p>
                    ) : (
                      <div className="w-full sm:flex-1 lg:max-w-xs">
                        <label
                          htmlFor="onboarding-key"
                          className="mb-1.5 block text-xs font-semibold text-foreground/85"
                        >
                          Kunci Akses
                        </label>
                        <div className="relative">
                          <KeyRound
                            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                          />
                          <input
                            id="onboarding-key"
                            type="text"
                            value={keyCode}
                            onChange={(event) => {
                              setKeyCode(event.target.value)
                              setKeyError("")
                            }}
                            placeholder="Cth: TrekinITB456"
                            autoComplete="off"
                            aria-invalid={keyError ? true : undefined}
                            aria-describedby={
                              keyError ? "onboarding-key-error" : undefined
                            }
                            className={cn(
                              COMPACT_INPUT_CLASS,
                              "pl-9",
                              keyError &&
                                "border-destructive focus:border-destructive focus:ring-destructive/30"
                            )}
                          />
                        </div>
                        {keyError ? (
                          <p
                            id="onboarding-key-error"
                            className="mt-1 text-xs font-medium text-destructive-strong"
                          >
                            {keyError}
                          </p>
                        ) : null}
                      </div>
                    )}

                    <button
                      id="onboarding-submit"
                      type="submit"
                      disabled={!isHydrated || isVerifying}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[1px] active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70 sm:w-auto"
                    >
                      <span>
                        {isVerifying ? "Memeriksa kunci..." : "Mulai Sekarang"}
                      </span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </button>

                    <AppLink
                      href="/ajukan-akses"
                      className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-lg border border-primary/70 bg-transparent px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      Ajukan Akses
                    </AppLink>
                  </div>

                  {saveError ? (
                    <p
                      role="alert"
                      className="mt-3 text-sm font-medium text-destructive-strong"
                    >
                      {saveError}
                    </p>
                  ) : null}

                  <div className="mt-3 flex justify-center lg:justify-end">
                    <p className="flex flex-wrap items-center justify-center gap-1 text-xs text-muted-foreground lg:justify-end">
                      {isCompleted
                        ? "Targetmu sudah tersimpan."
                        : "Sudah pernah mengisi target?"}{" "}
                      {isCompleted ? (
                        <AppLink
                          href={onboardingDestination(nextPath)}
                          className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
                        >
                          Lanjutkan ke {nextRouteLabel(nextPath)}
                        </AppLink>
                      ) : (
                        <button
                          type="button"
                          onClick={focusFirstEmpty}
                          className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          Isi target dulu
                        </button>
                      )}
                    </p>
                  </div>
                </form>
              </div>
            </section>

            {/* ── Teks hero: mobile order-1, desktop di bawah card ──────────── */}
            <div className="order-1 max-w-lg lg:order-2 lg:mt-10">
              <h1 className="text-[32px] font-extrabold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[46px]">
                Persiapan SNBT{" "}
                <span className="lg:block">
                  {" "}
                  <span className="text-primary">lebih terarah</span>
                </span>
              </h1>
              <p className="mt-4 max-w-[480px] text-base leading-relaxed text-muted-foreground sm:text-[17px]">
                Atur target, susun rencana, pantau progres, dan evaluasi dalam
                satu alur belajar.
              </p>
              <a
                href="#fitur"
                className="group mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
              >
                <span>Pelajari Cara Kerja</span>
                <ArrowRight
                  className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </main>

        {/* ── Ilustrasi kampus full-bleed ──────────────────────────────────── */}
        <div
          aria-hidden="true"
          className="pointer-events-none z-0 w-full select-none lg:absolute lg:inset-x-0 lg:bottom-0"
        >
          <Image
            src="/images/campus-hero-640.webp"
            alt=""
            loader={campusHeroLoader}
            width={CAMPUS_HERO_ASPECT_WIDTH}
            height={CAMPUS_HERO_ASPECT_HEIGHT}
            sizes="(max-width: 640px) 640px, (max-width: 1024px) 100vw, 1200px"
            preload
            loading="eager"
            fetchPriority="high"
            className="block h-auto w-full lg:[mask-image:linear-gradient(to_bottom,transparent_0%,black_22%,black_100%)] dark:opacity-[0.18] dark:saturate-[1.2]"
          />
        </div>
      </div>

      {/* ── Fitur / Cara Kerja Section ───────────────────────────────────── */}
      <section
        id="fitur"
        aria-labelledby="fitur-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Kiri: Header Section (Sticky di layar desktop) */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Cara Kerja Trekin
              </p>
              <h2
                id="fitur-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Semua persiapan SNBT dalam satu alur yang jelas
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Lima langkah terstruktur untuk membantu kamu memantau kesiapan
                dari nol hingga hari ujian tiba.
              </p>
            </div>
          </div>

          {/* Kolom Kanan: Daftar Langkah Tanpa Kotak (Alur Vertikal) */}
          <div className="lg:col-span-7">
            <ol className="space-y-2">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon
                const isLast = index === FEATURES.length - 1

                return (
                  <li key={feature.title} className="group relative flex gap-4">
                    {/* Kolom Ikon + Garis Penghubung */}
                    <div className="flex flex-col items-center">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary-soft text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      {!isLast && (
                        <div
                          aria-hidden="true"
                          className="my-1.5 h-full w-px bg-border transition-colors group-hover:bg-primary/40"
                        />
                      )}
                    </div>

                    {/* Kolom Teks: Judul sejajar ikon + Deskripsi di bawahnya */}
                    <div className={cn("pt-1.5", !isLast && "pb-7")}>
                      <h3 className="text-base font-bold leading-snug text-foreground sm:text-lg">
                        {feature.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        {feature.description}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Konsultasi ───────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <AboutSection />
      </div>

      {/* ── FAQ Section ──────────────────────────────────────────────────── */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="mx-auto max-w-6xl px-4 pb-14 sm:px-6"
      >
        <div className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            FAQ
          </p>
          <h2
            id="faq-heading"
            className="mt-1.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            Pertanyaan yang Sering Diajukan
          </h2>
          <div className="mt-4 divide-y divide-border">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-1 first:pt-0 last:pb-0">
                <summary className="flex min-h-12 list-none items-center justify-between gap-4 py-3 text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base">
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-lg leading-none text-muted-foreground transition-transform duration-150 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-4 pr-10 text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Akses Penuh ─────────────────────────────────────────────────── */}
      <section
        id="akses-penuh"
        aria-labelledby="akses-penuh-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Akses Penuh
          </p>
          <h2
            id="akses-penuh-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Buka semua fitur persiapan SNBT
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base max-w-[480px] mx-auto">
            Landing dan Today's Focus gratis untuk semua. Untuk materi 77
            topik, tryout, deep learning, rencana, jurnal, dan konsultasi,
            ajukan akses ke admin.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <AppLink
              href="/ajukan-akses"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Ajukan Akses Penuh
            </AppLink>
            <AppLink
              href="/masuk"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-5 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Sudah punya kunci? Masuk
            </AppLink>
          </div>
        </div>
      </section>

      <TrekinFooter />
    </div>
  )
}