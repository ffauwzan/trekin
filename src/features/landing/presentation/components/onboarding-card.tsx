"use client"

import { useState, type FormEvent } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowRight,
  BookOpen,
  KeyRound,
  Landmark,
  ShieldCheck,
  Trophy,
  User,
  type LucideIcon,
} from "lucide-react"
import { AppLink } from "@/components/ui/app-link"
import { TiltCard } from "@/components/ui/tilt-card"
import { SvgBurst } from "@/components/ui/svg-burst"
import { RiveCompanion } from "@/components/illustrations/rive-companion"
import { onboardingDestination } from "@/core/config/routes"
import { cn } from "@/core/usecases/utils"
import {
  nextRouteLabel,
  type FieldErrors,
  type OnboardingData,
} from "@/features/landing/presentation/hooks/use-onboarding-form"

const COMPACT_INPUT_CLASS =
  "h-12 w-full rounded-lg border border-input bg-surface pr-3 text-base text-foreground transition-colors placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"

type OnboardingFieldProps = {
  id: string
  label: string
  icon: LucideIcon
  value: string
  onChange: (value: string) => void
  placeholder: string
  error?: string
  inputMode?: "numeric"
  maxLength?: number
  inputClassName?: string
  autoComplete?: string
}

function OnboardingField({
  id,
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  error,
  inputMode,
  maxLength,
  inputClassName,
  autoComplete,
}: OnboardingFieldProps) {
  const errorId = `${id}-error`
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-foreground/85"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          maxLength={maxLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            COMPACT_INPUT_CLASS,
            "pl-9",
            inputClassName,
            error &&
              "border-destructive focus:border-destructive focus:ring-destructive/30"
          )}
        />
      </div>
      {error ? (
        <p
          id={errorId}
          className="mt-1 text-xs font-medium text-destructive-strong"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}

export type OnboardingCardProps = {
  data: OnboardingData
  errors: FieldErrors
  keyCode: string
  keyError: string
  isVerifying: boolean
  accessActive: boolean
  saveError: string
  nextPath: string | null
  isCompleted: boolean
  storageBlocked: boolean
  showMissingNotice: boolean
  burstKey: number
  isHydrated: boolean
  completedFieldCount: number
  onFieldChange: (field: keyof OnboardingData, value: string) => void
  onKeyChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onSkip: () => void
}

export function OnboardingCard({
  data,
  errors,
  keyCode,
  keyError,
  isVerifying,
  accessActive,
  saveError,
  nextPath,
  isCompleted,
  storageBlocked,
  showMissingNotice,
  burstKey,
  isHydrated,
  completedFieldCount,
  onFieldChange,
  onKeyChange,
  onSubmit,
  onSkip,
}: OnboardingCardProps) {
  const [showKeyField, setShowKeyField] = useState(Boolean(keyError))
  return (
    <motion.section
      aria-label="Form target persiapan SNBT"
      className="order-2 mt-7 lg:order-1 lg:mt-0"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
    >
      <TiltCard
        maxTilt={3}
        className="rounded-2xl border border-border/70 bg-card p-5 shadow-card sm:p-6"
      >
        <SvgBurst
          burstKey={burstKey}
          className="pointer-events-none absolute -top-2 right-12 z-30 size-32 overflow-visible"
        />

        {storageBlocked ? (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-destructive/30 bg-destructive-soft px-4 py-3 text-sm leading-6 text-destructive-strong"
          >
            Browser ini memblokir penyimpanan lokal. Matikan mode privat atau
            izinkan cookies untuk situs ini, lalu muat ulang halaman. Tanpa itu,
            dashboard tidak bisa menyimpan targetmu.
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
              Dashboard butuh target dulu. Setelah data ini tersimpan, kamu
              langsung dibawa ke halaman yang tadi kamu buka.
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

        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-foreground sm:text-base">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={data.name.trim() ? "named" : "default"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="inline-block"
              >
                {data.name.trim()
                  ? `Hai, ${data.name.trim()}! Atur targetmu:`
                  : "Atur target SNBT-mu"}
              </motion.span>
            </AnimatePresence>
          </h2>
          <RiveCompanion
            completedSteps={completedFieldCount}
            totalSteps={4}
          />
        </div>

        <form onSubmit={onSubmit} noValidate>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_1.15fr_1.2fr_0.95fr] lg:items-start lg:gap-3">
            <OnboardingField
              id="onboarding-name"
              label="Nama Panggilan"
              icon={User}
              value={data.name}
              onChange={(value) => onFieldChange("name", value)}
              placeholder="Sari"
              error={errors.name}
            />
            <OnboardingField
              id="onboarding-campus"
              label="Kampus PTN"
              icon={Landmark}
              value={data.campus}
              onChange={(value) => onFieldChange("campus", value)}
              placeholder="UI, UGM, ITB"
              error={errors.campus}
            />
            <OnboardingField
              id="onboarding-major"
              label="Jurusan"
              icon={BookOpen}
              value={data.major}
              onChange={(value) => onFieldChange("major", value)}
              placeholder="Ilmu Komputer"
              error={errors.major}
            />
            <OnboardingField
              id="onboarding-score"
              label="Target Skor"
              icon={Trophy}
              value={data.score}
              onChange={(value) => onFieldChange("score", value)}
              placeholder="750"
              inputMode="numeric"
              maxLength={4}
              inputClassName="font-mono tabular-nums"
              error={errors.score}
            />
          </div>

          <div className="mt-4 space-y-3">
            {accessActive ? (
              <p
                role="status"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-primary/30 bg-primary-soft px-3 text-sm font-medium text-foreground"
              >
                <ShieldCheck
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
                Akses penuh aktif
              </p>
            ) : showKeyField || keyError ? (
              <div className="w-full sm:max-w-xs">
                <OnboardingField
                  id="onboarding-key"
                  label="Kunci Akses (opsional)"
                  icon={KeyRound}
                  value={keyCode}
                  onChange={onKeyChange}
                  placeholder="TrekinITB456"
                  autoComplete="off"
                  error={keyError}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowKeyField(true)}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <KeyRound className="size-3.5" aria-hidden="true" />
                Punya Kunci Akses? (Opsional)
              </button>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                id="onboarding-submit"
                type="submit"
                disabled={!isHydrated || isVerifying}
                className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border-b-2 border-black/25 bg-primary-strong px-5 text-sm font-semibold text-primary-foreground shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[2px] active:scale-[0.985] active:border-b-0 active:shadow-press-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70 sm:w-auto"
              >
                <span>
                  {isVerifying ? "Memeriksa kunci..." : "Mulai Gratis"}
                </span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onSkip}
                disabled={!isHydrated || isVerifying}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-muted-foreground transition-colors hover:bg-primary-soft/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
              >
                Lewati &amp; coba dulu
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {saveError ? (
            <p
              role="alert"
              className="mt-3 text-sm font-medium text-destructive-strong"
            >
              {saveError}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-border/60 pt-3 text-xs text-muted-foreground lg:justify-between">
            <AppLink
              href="/ajukan-akses"
              className="inline-flex min-h-9 items-center font-semibold text-primary underline-offset-4 hover:underline"
            >
              Minta Akses Penuh
            </AppLink>
            <p className="inline-flex items-center gap-1">
              {isCompleted ? "Targetmu tersimpan." : "Sudah punya akses?"}{" "}
              {isCompleted ? (
                <AppLink
                  href={onboardingDestination(nextPath)}
                  className="inline-flex min-h-9 items-center font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Lanjutkan ke {nextRouteLabel(nextPath)}
                </AppLink>
              ) : (
                <AppLink
                  href="/masuk"
                  className="inline-flex min-h-9 items-center font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Masuk di sini
                </AppLink>
              )}
            </p>
          </div>
        </form>
      </TiltCard>
    </motion.section>
  )
}
