"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/core/usecases/utils"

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
    title: "3. Pelajari 80 materi",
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

export function FeaturesSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 78%", "end 55%"],
  })
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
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

        {/* Kolom Kanan: Daftar Langkah Tanpa Kotak (Alur Vertikal dengan Scroll Progress) */}
        <div ref={sectionRef} className="relative lg:col-span-7">
          <div
            aria-hidden="true"
            className="absolute bottom-8 left-[19px] top-5 w-[2px] overflow-hidden rounded-full bg-border"
          >
            <motion.div
              style={{ scaleY: lineScaleY, transformOrigin: "top" }}
              className="size-full bg-primary"
            />
          </div>
          <ol className="relative space-y-2">
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon
              const isLast = index === FEATURES.length - 1

              return (
                <motion.li
                  key={feature.title}
                  className="group relative flex gap-4"
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.34,
                    delay: index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div className="flex flex-col items-center">
                    <motion.div
                      whileInView={{ scale: [0.9, 1.06, 1] }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{
                        duration: 0.36,
                        delay: index * 0.06 + 0.08,
                        ease: [0.34, 1.56, 0.64, 1],
                      }}
                      className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary-soft text-primary transition-colors duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </motion.div>
                  </div>

                  <div className={cn("pt-1.5", !isLast && "pb-7")}>
                    <h3 className="text-base font-bold leading-snug text-foreground sm:text-lg">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                      {feature.description}
                    </p>
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
