"use client"

import Image, { type ImageLoaderProps } from "next/image"
import { MotionConfig, motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { AboutSection } from "@/features/campus/presentation/components/about-section"
import { TrekinFooter } from "@/components/layout/trekin-footer"
import { LandingNavbar } from "@/features/landing/presentation/components/landing-navbar"
import { OnboardingCard } from "@/features/landing/presentation/components/onboarding-card"
import { FeaturesSection } from "@/features/landing/presentation/components/features-section"
import { FaqSection } from "@/features/landing/presentation/components/faq-section"
import { AccessCtaSection } from "@/features/landing/presentation/components/access-cta-section"
import { useOnboardingForm } from "@/features/landing/presentation/hooks/use-onboarding-form"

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

export default function LandingPage() {
  const onboarding = useOnboardingForm()

  if (onboarding.isEntering) {
    return (
      <Skeleton
        label="Mempersiapkan dashboard..."
        className="bg-[var(--color-landing)]"
      />
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="beranda"
        className="min-h-dvh overflow-x-hidden bg-[var(--color-landing)] font-sans text-foreground selection:bg-primary-soft"
      >
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-12 focus:items-center focus:rounded-lg focus:bg-primary focus:px-4 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          Lewati ke konten utama
        </a>

        <LandingNavbar />

        <main id="konten-utama">
          {/* ── Hero canvas: ilustrasi full-bleed selebar layar ──────────────── */}
          <div className="relative w-full overflow-hidden bg-[var(--color-landing)] lg:min-h-[min(60.3vw,820px)] lg:pb-56">
            <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
              <div className="flex flex-col">
                <OnboardingCard
                  data={onboarding.data}
                  errors={onboarding.errors}
                  keyCode={onboarding.keyCode}
                  keyError={onboarding.keyError}
                  isVerifying={onboarding.isVerifying}
                  accessActive={onboarding.accessActive}
                  saveError={onboarding.saveError}
                  nextPath={onboarding.nextPath}
                  isCompleted={onboarding.isCompleted}
                  storageBlocked={onboarding.storageBlocked}
                  showMissingNotice={onboarding.showMissingNotice}
                  burstKey={onboarding.burstKey}
                  isHydrated={onboarding.isHydrated}
                  completedFieldCount={onboarding.completedFieldCount}
                  onFieldChange={onboarding.handleChange}
                  onKeyChange={onboarding.handleKeyChange}
                  onSubmit={onboarding.handleGoToDashboard}
                  onFocusFirstEmpty={onboarding.focusFirstEmpty}
                />

                {/* ── Teks hero: mobile order-1, desktop di bawah card ──────────── */}
                <motion.div
                  className="order-1 max-w-lg lg:order-2 lg:mt-10"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="text-[32px] font-extrabold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[46px]">
                    Persiapan SNBT{" "}
                    <span className="text-primary lg:block">lebih terarah</span>
                  </h1>
                  <p className="mt-4 max-w-[480px] text-base leading-relaxed text-muted-foreground sm:text-[17px]">
                    Atur target, susun rencana, pantau progres, dan evaluasi
                    dalam satu alur belajar.
                  </p>
                  <a
                    href="#fitur"
                    className="group mt-5 inline-flex min-h-12 items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
                  >
                    <span>Pelajari Cara Kerja</span>
                    <ArrowRight
                      className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </motion.div>
              </div>
            </div>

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

          <FeaturesSection />

          <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
            <AboutSection />
          </div>

          <FaqSection />

          <AccessCtaSection />
        </main>

        <TrekinFooter />
      </div>
    </MotionConfig>
  )
}
