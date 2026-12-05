import type { ReactNode } from "react"
import {
  ArrowRight,
  ChartLine,
  Check,
  Compass,
  Flame,
  Target,
  type LucideIcon,
} from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"
import { cn } from "@/lib/utils"

type FlowStep = {
  number: string
  title: string
  description: string
  checks: string[]
  icon: LucideIcon
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
}

const FLOW_STEPS: FlowStep[] = [
  {
    number: "01",
    title: "Kunci target PTN dan skor",
    description:
      "Tentukan kampus, jurusan, skor aman, dan tanggal UTBK. Semua angka ini jadi acuan hitung mundur serta jarak skor di Ringkasan.",
    checks: ["Tanggal UTBK dan skor aman", "Kampus dan jurusan impian"],
    icon: Target,
    primary: { label: "Atur target", href: "#target" },
    secondary: { label: "Cek Ringkasan", href: "#ringkasan" },
  },
  {
    number: "02",
    title: "Satu subtes, satu sesi fokus",
    description:
      "Ringkasan menandai subtes prioritas dari skor TO, progres materi, dan ritme belajarmu. Buka materinya, lalu jalankan timer untuk subtes yang sama supaya fokusmu tidak pecah.",
    checks: ["Ikuti rekomendasi subtes", "Timer fokus dan streak harian"],
    icon: Flame,
    primary: { label: "Pilih 1 subtes", href: "#ringkasan" },
    secondary: { label: "Mulai timer", href: "#timer" },
  },
  {
    number: "03",
    title: "Evaluasi tryout lintas sesi",
    description:
      "Catat rata-rata skor sesi TO, lengkapi subtesnya, lalu kenali status tiap subtes.",
    checks: ["Skor sesi lalu 7 subtes", "Status aman atau perlu dikejar"],
    icon: ChartLine,
    primary: { label: "Catat skor TO", href: "#tryout" },
    secondary: { label: "Lihat prioritas", href: "#ringkasan" },
  },
]

function ActionLink({
  href,
  children,
  variant = "primary",
}: {
  href: string
  children: ReactNode
  variant?: "primary" | "secondary"
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transform-none sm:w-auto",
        variant === "primary"
          ? "bg-primary-strong text-white shadow-press hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm"
          : "border border-input bg-surface text-foreground hover:bg-background active:bg-primary-soft"
      )}
    >
      {children}
    </a>
  )
}

export function FlowGuide() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Alur Belajar Trekin"
        description="Tiga tahap singkat: kunci target, jaga ritme satu subtes tiap hari, lalu evaluasi hasil tryout. Ulangi urutan ini sampai hari UTBK."
        actions={
          <ActionLink href="#ringkasan" variant="secondary">
            Buka Ringkasan
            <ArrowRight aria-hidden="true" className="size-4" />
          </ActionLink>
        }
      />

      <section
        aria-labelledby="peta-alur-heading"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-card"
      >
        <div className="border-b border-border p-5 sm:p-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
            <Compass aria-hidden="true" className="size-3.5" />
            Peta alur
          </p>
          <h2
            id="peta-alur-heading"
            className="mt-2 text-balance text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            Target dulu, ritme harian, baru evaluasi TO
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
            Tidak perlu menunggu semua materi selesai. Kunci arah belajarmu,
            jalankan satu sesi fokus, lalu pakai hasil tryout untuk menentukan
            subtes berikutnya.
          </p>
        </div>

        <ol className="grid grid-cols-1 divide-y divide-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {FLOW_STEPS.map((step) => {
            const Icon = step.icon
            return (
              <li key={step.number} className="min-w-0 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold tabular-nums text-primary">
                    Tahap {step.number}
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-md bg-primary-soft text-primary">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-border pt-3">
                  {step.checks.map((check) => (
                    <li
                      key={check}
                      className="flex items-start gap-2 text-xs font-medium leading-5 text-foreground"
                    >
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-success-strong"
                      />
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  <ActionLink href={step.primary.href}>
                    {step.primary.label}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </ActionLink>
                  <ActionLink href={step.secondary.href} variant="secondary">
                    {step.secondary.label}
                  </ActionLink>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <p className="rounded-lg border border-border bg-background p-4 text-sm leading-6 text-muted-foreground">
        <span className="font-semibold text-foreground">Ritme yang disarankan:</span>{" "}
        satu subtes per sesi, 25 menit fokus, lalu istirahat 5 menit. Saat
        tryout tiba, catat skor keseluruhan lebih dulu, baru lengkapi nilai 7
        subtes. Setelah itu, kembali ke subtes yang statusnya{" "}
        <span className="font-semibold text-destructive-strong">
          Perlu peningkatan
        </span>
        .
      </p>
    </div>
  )
}
