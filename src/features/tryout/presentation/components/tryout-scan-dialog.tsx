"use client"

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  AlertTriangle,
  Camera,
  Check,
  Loader2,
  ScanLine,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { SUBTES, type SubtestCode } from "@/core/config/constants"
import { fetchJson } from "@/core/usecases/fetch-json"
import {
  SESSION_CACHE_KEYS,
  readSessionCache,
  writeSessionCache,
} from "@/core/usecases/session-cache"

const SCAN_QUOTA_TTL_MS = 30_000
import { createId } from "@/core/usecases/id"
import { type TryoutEntry, type TryoutState } from "@/core/types"
import { round1 } from "@/features/tryout/domain/usecases/tryout-evaluation"
import { cn } from "@/core/usecases/utils"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const MAX_IMAGES = 2
const MAX_DIMENSION = 1200
const JPEG_QUALITY = 0.82
const DEFAULT_DAILY_LIMIT = 3

type ConfidenceLevel = "high" | "medium" | "low"

type PreparedImage = {
  id: string
  name: string
  mimeType: "image/jpeg" | "image/png" | "image/webp"
  dataBase64: string
  previewUrl: string
  sizeKb: number
}

type ScanSubtestResponse = {
  code: SubtestCode
  score: number | null
  confidence: ConfidenceLevel
}

type ScanApiData = {
  isTryoutResult: boolean
  platform: string | null
  label: string | null
  date: string | null
  overallScore: number | null
  subtests: ScanSubtestResponse[]
}

type ScanQuota = {
  limit: number
  remainingToday: number
  usedToday: number
}

type Step = "upload" | "review"

type TryoutScanDialogProps = {
  open: boolean
  nextSessionNumber: number
  state: TryoutState
  persist: (next: TryoutState) => boolean
  onClose: () => void
  onSaved?: (sessionId: string, label: string, subtestCount: number) => void
}

function getTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
}

async function compressImageWithCanvas(file: File): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error("Gagal memuat gambar."))
      el.src = objectUrl
    })

    const largestSide = Math.max(img.naturalWidth, img.naturalHeight)
    const scale = largestSide > MAX_DIMENSION ? MAX_DIMENSION / largestSide : 1
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(img.naturalHeight * scale))

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Canvas tidak tersedia di browser ini.")

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY)
    const commaIndex = dataUrl.indexOf(",")
    const dataBase64 = commaIndex === -1 ? dataUrl : dataUrl.slice(commaIndex + 1)
    const approxBytes = Math.round((dataBase64.length * 3) / 4)

    return {
      id: createId("scan-img"),
      name: file.name || "screenshot.jpg",
      mimeType: "image/jpeg",
      dataBase64,
      previewUrl: dataUrl,
      sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function parseScoreInput(value: string): number | null {
  const trimmed = value.trim().replace(",", ".")
  if (!trimmed) return null
  const num = Number(trimmed)
  if (!Number.isFinite(num) || num < 0 || num > 1000) return null
  return Math.round(num * 100) / 100
}

export function TryoutScanDialog({
  open,
  nextSessionNumber,
  state,
  persist,
  onClose,
  onSaved,
}: TryoutScanDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  const [step, setStep] = useState<Step>("upload")
  const [images, setImages] = useState<PreparedImage[]>([])
  const [preparing, setPreparing] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [quota, setQuota] = useState<ScanQuota | null>(null)
  const [quotaLoading, setQuotaLoading] = useState(false)
  const [quotaError, setQuotaError] = useState<string | null>(null)

  // State layar review sebelum simpan ke localStorage.
  const [notTryoutWarning, setNotTryoutWarning] = useState(false)
  const [reviewLabel, setReviewLabel] = useState("")
  const [reviewPlatform, setReviewPlatform] = useState("")
  const [reviewDate, setReviewDate] = useState("")
  const [reviewOverall, setReviewOverall] = useState("")
  const [reviewSubtests, setReviewSubtests] = useState<Record<SubtestCode, string>>(
    () =>
      Object.fromEntries(SUBTES.map((s) => [s.singkat, ""])) as Record<
        SubtestCode,
        string
      >
  )
  const [confidences, setConfidences] = useState<
    Record<SubtestCode, ConfidenceLevel>
  >(
    () =>
      Object.fromEntries(SUBTES.map((s) => [s.singkat, "high"])) as Record<
        SubtestCode,
        ConfidenceLevel
      >
  )
  const [reviewErrors, setReviewErrors] = useState<Record<string, string>>({})

  const resetDialogState = useCallback(() => {
    setStep("upload")
    setImages([])
    setPreparing(false)
    setScanning(false)
    setErrorMessage(null)
    setNotTryoutWarning(false)
    setReviewErrors({})
  }, [])

  const fetchQuota = useCallback(async (force = false) => {
    setQuotaError(null)
    if (!force) {
      const cached = readSessionCache<ScanQuota>(
        SESSION_CACHE_KEYS.tryoutScanQuota
      )
      if (cached) {
        setQuota(cached)
        setQuotaLoading(false)
        return
      }
    }

    setQuotaLoading(true)
    const result = await fetchJson<ScanQuota>("/api/tryout/scan", {
      method: "GET",
    })
    if (!result.ok) {
      setQuota(null)
      setQuotaError(
        result.status === 0
          ? "Tidak bisa memeriksa sisa kuota scan."
          : (result.error ?? "Kuota scan belum bisa dimuat.")
      )
      setQuotaLoading(false)
      return
    }
    const payload = result.data
    if (!payload || typeof payload.remainingToday !== "number") {
      setQuota(null)
      setQuotaError("Kuota scan belum bisa dimuat.")
      setQuotaLoading(false)
      return
    }
    const nextQuota: ScanQuota = {
      limit: payload.limit ?? DEFAULT_DAILY_LIMIT,
      usedToday: payload.usedToday ?? 0,
      remainingToday: payload.remainingToday,
    }
    setQuota(nextQuota)
    writeSessionCache(
      SESSION_CACHE_KEYS.tryoutScanQuota,
      nextQuota,
      SCAN_QUOTA_TTL_MS
    )
    setQuotaLoading(false)
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      resetDialogState()
      dialog.showModal()
      void fetchQuota()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open, fetchQuota, resetDialogState])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const addFiles = useCallback(
    async (fileList: File[]) => {
      const validFiles = fileList.filter((file) =>
        file.type.startsWith("image/")
      )
      if (validFiles.length === 0) {
        setErrorMessage("Pilih file gambar (JPEG, PNG, atau WebP).")
        return
      }

      const slotsLeft = MAX_IMAGES - images.length
      if (slotsLeft <= 0) {
        setErrorMessage(`Maksimal ${MAX_IMAGES} gambar per sekali scan.`)
        return
      }

      setErrorMessage(null)
      setPreparing(true)
      try {
        const slice = validFiles.slice(0, slotsLeft)
        const compressed = await Promise.all(
          slice.map((file) => compressImageWithCanvas(file))
        )
        setImages((prev) => [...prev, ...compressed].slice(0, MAX_IMAGES))
        if (validFiles.length > slotsLeft) {
          setErrorMessage(
            `Hanya ${MAX_IMAGES} gambar pertama yang dipakai untuk satu scan.`
          )
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Gagal memproses gambar di browser."
        )
      } finally {
        setPreparing(false)
      }
    },
    [images.length]
  )

  // Dukungan paste screenshot Ctrl+V / Cmd+V saat dialog terbuka di langkah upload.
  useEffect(() => {
    if (!open || step !== "upload") return

    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items
      if (!items) return
      const pastedImages: File[] = []
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile()
          if (file) pastedImages.push(file)
        }
      }
      if (pastedImages.length > 0) {
        event.preventDefault()
        void addFiles(pastedImages)
      }
    }

    window.addEventListener("paste", handlePaste)
    return () => window.removeEventListener("paste", handlePaste)
  }, [open, step, addFiles])

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((item) => item.id !== id))
    setErrorMessage(null)
  }

  const handleScan = async () => {
    if (images.length === 0) {
      setErrorMessage("Unggah atau tempel minimal 1 gambar hasil tryout dulu.")
      return
    }
    if (quota && quota.remainingToday <= 0) {
      setErrorMessage(
        "Batas 3 scan hari ini sudah terpakai. Coba lagi besok atau isi skor secara manual."
      )
      return
    }

    setErrorMessage(null)
    setScanning(true)
    try {
      const result = await fetchJson<{ data?: ScanApiData; remainingToday?: number }>("/api/tryout/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: images.map(({ mimeType, dataBase64 }) => ({
            mimeType,
            dataBase64,
          })),
        }),
      })

      if (!result.ok) {
        if (result.status === 429) {
          void fetchQuota(true)
        }
        setErrorMessage(
          result.error ??
            "Gagal membaca gambar hasil tryout. Coba ulangi dengan gambar yang lebih jelas."
        )
        return
      }

      const payload = result.data
      if (typeof payload?.remainingToday === "number") {
        setQuota((prev) => {
          const limit = prev?.limit ?? DEFAULT_DAILY_LIMIT
          const nextQuota: ScanQuota = {
            limit,
            usedToday: limit - payload.remainingToday!,
            remainingToday: payload.remainingToday!,
          }
          writeSessionCache(
            SESSION_CACHE_KEYS.tryoutScanQuota,
            nextQuota,
            SCAN_QUOTA_TTL_MS
          )
          return nextQuota
        })
      }

      if (!payload?.data) {
        setErrorMessage(
          "Gagal membaca gambar hasil tryout. Coba ulangi dengan gambar yang lebih jelas."
        )
        return
      }

      const data = payload.data
      setNotTryoutWarning(!data.isTryoutResult)
      setReviewLabel(data.label?.slice(0, 40) ?? `TO ${nextSessionNumber}`)
      setReviewPlatform(data.platform ?? "")
      setReviewDate(data.date ?? getTodayIso())
      setReviewOverall(
        data.overallScore !== null ? String(data.overallScore) : ""
      )

      const nextScores = Object.fromEntries(
        SUBTES.map((s) => [s.singkat, ""])
      ) as Record<SubtestCode, string>
      const nextConfidences = Object.fromEntries(
        SUBTES.map((s) => [s.singkat, "low"])
      ) as Record<SubtestCode, ConfidenceLevel>

      for (const item of data.subtests ?? []) {
        nextScores[item.code] = item.score !== null ? String(item.score) : ""
        nextConfidences[item.code] = item.confidence
      }

      setReviewSubtests(nextScores)
      setConfidences(nextConfidences)
      setReviewErrors({})
      setStep("review")
    } catch {
      setErrorMessage(
        "Koneksi terputus saat memproses gambar. Periksa internet lalu coba lagi."
      )
    } finally {
      setScanning(false)
    }
  }

  const filledSubtestStats = useMemo(() => {
    const values: number[] = []
    for (const sub of SUBTES) {
      const parsed = parseScoreInput(reviewSubtests[sub.singkat] ?? "")
      if (parsed !== null) values.push(parsed)
    }
    const avg =
      values.length > 0
        ? round1(values.reduce((sum, value) => sum + value, 0) / values.length)
        : null
    return { count: values.length, avg }
  }, [reviewSubtests])

  const overallDiffWarning = useMemo(() => {
    const overall = parseScoreInput(reviewOverall)
    if (overall === null || filledSubtestStats.avg === null) return null
    const diff = round1(Math.abs(overall - filledSubtestStats.avg))
    if (diff <= 25) return null
    return `Skor keseluruhan (${overall}) berbeda ${diff} poin dari rata-rata ${filledSubtestStats.count} subtes (${filledSubtestStats.avg}).`
  }, [reviewOverall, filledSubtestStats])

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}

    const trimmedPlatform = reviewPlatform.trim()
    const trimmedLabel = reviewLabel.trim().slice(0, 40)
    if (!trimmedPlatform) {
      nextErrors.platform = "Isi nama platform tryout-nya dulu."
    }
    if (!reviewDate) {
      nextErrors.date = "Pilih tanggal tryout-nya dulu."
    }

    let overallNum: number | null = null
    if (reviewOverall.trim()) {
      overallNum = parseScoreInput(reviewOverall)
      if (overallNum === null) {
        nextErrors.overall = "Skor keseluruhan harus di rentang 0 sampai 1000."
      }
    }

    const subtestEntriesToSave: Array<{ nama: string; score: number }> = []
    for (const sub of SUBTES) {
      const raw = reviewSubtests[sub.singkat] ?? ""
      if (!raw.trim()) continue
      const parsed = parseScoreInput(raw)
      if (parsed === null) {
        nextErrors[sub.singkat] = "Rentang 0–1000."
      } else {
        subtestEntriesToSave.push({ nama: sub.nama, score: parsed })
      }
    }

    if (overallNum === null && subtestEntriesToSave.length === 0) {
      nextErrors.overall =
        "Isi minimal skor keseluruhan atau salah satu skor subtes."
    }

    if (Object.keys(nextErrors).length > 0) {
      setReviewErrors(nextErrors)
      return
    }

    const sessionId = createId("session")
    const label = trimmedLabel || `TO ${nextSessionNumber}`

    const newEntries: TryoutEntry[] = subtestEntriesToSave.map((item) => ({
      id: createId("to"),
      platform: trimmedPlatform,
      subtes: item.nama,
      score: item.score,
      date: reviewDate,
      sessionId,
    }))

    const nextState: TryoutState = {
      sessions: [
        ...state.sessions,
        {
          id: sessionId,
          label,
          platform: trimmedPlatform,
          date: reviewDate,
          overallScore: overallNum,
        },
      ],
      entries: [...(state.entries ?? []), ...newEntries],
    }

    if (!persist(nextState)) {
      setReviewErrors({
        submit:
          "Gagal menyimpan ke browser. Periksa ruang penyimpanan perangkat.",
      })
      return
    }

    onSaved?.(sessionId, label, newEntries.length)
    onClose()
  }

  const quotaExhausted = quota !== null && quota.remainingToday <= 0
  const quotaLimit = quota?.limit ?? DEFAULT_DAILY_LIMIT

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose()
      }}
      className="fixed inset-0 z-50 m-auto max-h-[92dvh] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto rounded-lg border border-border bg-surface p-0 text-foreground backdrop:bg-black/50 sm:w-[calc(100%-2rem)]"
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-surface p-4 sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={titleId} className="text-lg font-bold text-foreground">
              {step === "upload" ? "Scan Hasil Tryout" : "Periksa Hasil Scan"}
            </h2>
            {quotaLoading ? (
              <span className="rounded-full bg-background px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                Cek kuota...
              </span>
            ) : quota ? (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums",
                  quotaExhausted
                    ? "bg-destructive-soft text-destructive-strong"
                    : "bg-primary-soft text-primary"
                )}
              >
                Sisa {quota.remainingToday}/{quotaLimit} hari ini
              </span>
            ) : null}
          </div>
          <p id={descriptionId} className="mt-1 text-xs leading-5 text-muted-foreground">
            {step === "upload"
              ? "Unggah 1–2 screenshot laporan TO, foto dari kamera, atau tekan Ctrl+V."
              : "Cek angka yang terbaca sebelum disimpan ke perangkatmu."}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Tutup dialog scan"
          className="shrink-0"
        >
          <X aria-hidden="true" className="size-5" />
        </Button>
      </div>

      <div className="p-4 sm:p-5">
        {step === "upload" ? (
          <div className="space-y-4">
            {quotaError ? (
              <p className="rounded-md border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
                {quotaError}
              </p>
            ) : null}

            <div className="rounded-md border border-dashed border-border bg-background p-4 text-center sm:p-6">
              <ScanLine
                aria-hidden="true"
                className="mx-auto size-8 text-primary"
              />
              <p className="mt-2 text-sm font-semibold text-foreground">
                Pilih atau tempel screenshot skor TO
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Otomatis dikompres di browser sebelum dibaca. Maksimal{" "}
                {MAX_IMAGES} gambar (JPEG, PNG, WebP).
              </p>

              <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full sm:w-auto"
                  disabled={preparing || scanning || images.length >= MAX_IMAGES}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload aria-hidden="true" className="size-4" />
                  Pilih Gambar
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full sm:w-auto"
                  disabled={preparing || scanning || images.length >= MAX_IMAGES}
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera aria-hidden="true" className="size-4" />
                  Ambil Foto
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? [])
                  event.target.value = ""
                  if (files.length > 0) void addFiles(files)
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? [])
                  event.target.value = ""
                  if (files.length > 0) void addFiles(files)
                }}
              />
            </div>

            {preparing ? (
              <p
                role="status"
                className="flex items-center gap-2 text-xs text-muted-foreground"
              >
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                Mengompres gambar...
              </p>
            ) : null}

            {images.length > 0 ? (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {images.map((item) => (
                  <li
                    key={item.id}
                    className="overflow-hidden rounded-md border border-border bg-background"
                  >
                    <div className="relative aspect-[4/3] w-full bg-surface">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.previewUrl}
                        alt={`Pratinjau ${item.name}`}
                        className="size-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {item.name}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {item.sizeKb} KB (JPEG)
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeImage(item.id)}
                        aria-label={`Hapus gambar ${item.name}`}
                        className="size-11 shrink-0 text-destructive-strong hover:bg-destructive-soft"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}

            <p className="rounded-md bg-background px-3 py-2 text-xs leading-5 text-muted-foreground">
              Gambar tidak disimpan di server. Sebaiknya potong atau sensor
              nama, email, atau nomor peserta sebelum scan.
            </p>

            {errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive-soft px-3 py-2.5 text-sm text-destructive-strong"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={onClose} disabled={scanning}>
                Batal
              </Button>
              <Button
                variant="primary"
                onClick={handleScan}
                disabled={
                  images.length === 0 || preparing || scanning || quotaExhausted
                }
              >
                {scanning ? (
                  <>
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                    Membaca skor...
                  </>
                ) : (
                  <>
                    <ScanLine aria-hidden="true" className="size-4" />
                    Baca Skor Sekarang
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} noValidate className="space-y-4">
            {notTryoutWarning ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2.5 text-xs leading-5 text-warning-strong"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>
                  Gambar ini tampak bukan laporan skor tryout UTBK-SNBT. Kamu
                  tetap bisa mengisi skor secara manual atau kembali pilih
                  gambar lain.
                </span>
              </div>
            ) : null}

            {overallDiffWarning ? (
              <div className="flex flex-col gap-2 rounded-md bg-warning-soft px-3 py-2.5 text-xs leading-5 text-warning-strong sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2">
                  <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{overallDiffWarning}</span>
                </div>
                {filledSubtestStats.avg !== null ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="shrink-0"
                    onClick={() =>
                      setReviewOverall(String(filledSubtestStats.avg))
                    }
                  >
                    Pakai {filledSubtestStats.avg}
                  </Button>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nama sesi" htmlFor="scan-review-label">
                <Input
                  id="scan-review-label"
                  value={reviewLabel}
                  onChange={(event) => setReviewLabel(event.target.value)}
                  maxLength={40}
                  placeholder={`TO ${nextSessionNumber}`}
                />
              </Field>
              <Field
                label="Platform tryout"
                htmlFor="scan-review-platform"
                error={reviewErrors.platform}
              >
                <Input
                  id="scan-review-platform"
                  value={reviewPlatform}
                  onChange={(event) => setReviewPlatform(event.target.value)}
                  maxLength={60}
                  placeholder="Contoh: Pahamify"
                  aria-invalid={Boolean(reviewErrors.platform)}
                />
              </Field>
              <Field
                label="Tanggal tryout"
                htmlFor="scan-review-date"
                error={reviewErrors.date}
              >
                <Input
                  id="scan-review-date"
                  type="date"
                  value={reviewDate}
                  onChange={(event) => setReviewDate(event.target.value)}
                  aria-invalid={Boolean(reviewErrors.date)}
                />
              </Field>
              <Field
                label="Skor keseluruhan"
                htmlFor="scan-review-overall"
                error={reviewErrors.overall}
                hint={
                  !reviewOverall.trim() && filledSubtestStats.avg !== null
                    ? `Rata-rata subtes terbaca: ${filledSubtestStats.avg}`
                    : "Rentang 0–1000."
                }
              >
                <div className="flex gap-2">
                  <Input
                    id="scan-review-overall"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={1000}
                    step="0.01"
                    value={reviewOverall}
                    onChange={(event) => setReviewOverall(event.target.value)}
                    placeholder="Contoh: 642.5"
                    className="font-mono tabular-nums"
                    aria-invalid={Boolean(reviewErrors.overall)}
                  />
                  {!reviewOverall.trim() && filledSubtestStats.avg !== null ? (
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      className="shrink-0"
                      onClick={() =>
                        setReviewOverall(String(filledSubtestStats.avg))
                      }
                    >
                      Isi rata-rata
                    </Button>
                  ) : null}
                </div>
              </Field>
            </div>

            <div className="border-t border-border pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-foreground">
                  Rincian 7 Subtes
                </h3>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {filledSubtestStats.count}/{SUBTES.length} terisi
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SUBTES.map((sub) => {
                  const value = reviewSubtests[sub.singkat] ?? ""
                  const confidence = confidences[sub.singkat] ?? "high"
                  const needsCheck = !value.trim() || confidence !== "high"
                  const error = reviewErrors[sub.singkat]

                  return (
                    <div
                      key={sub.id}
                      className={cn(
                        "rounded-md border p-3",
                        error
                          ? "border-destructive/50 bg-destructive-soft/40"
                          : needsCheck
                            ? "border-warning/50 bg-warning-soft/30"
                            : "border-border bg-background"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`scan-sub-${sub.singkat}`}
                          className="text-xs font-bold text-foreground"
                        >
                          {sub.singkat}
                        </label>
                        {!value.trim() ? (
                          <span className="text-[11px] font-semibold text-warning-strong">
                            Kosong
                          </span>
                        ) : confidence === "low" ? (
                          <span className="text-[11px] font-semibold text-warning-strong">
                            Cek ulang
                          </span>
                        ) : confidence === "medium" ? (
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            Periksa ringan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success-strong">
                            <Check aria-hidden="true" className="size-3" />
                            Jelas
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {sub.nama}
                      </p>
                      <Input
                        id={`scan-sub-${sub.singkat}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={1000}
                        step="0.01"
                        value={value}
                        onChange={(event) => {
                          const nextVal = event.target.value
                          setReviewSubtests((prev) => ({
                            ...prev,
                            [sub.singkat]: nextVal,
                          }))
                          if (reviewErrors[sub.singkat]) {
                            setReviewErrors((prev) => {
                              const copy = { ...prev }
                              delete copy[sub.singkat]
                              return copy
                            })
                          }
                        }}
                        placeholder="0–1000"
                        className="mt-2 font-mono tabular-nums"
                        aria-invalid={Boolean(error)}
                      />
                      {error ? (
                        <p className="mt-1 text-xs text-destructive-strong">
                          {error}
                        </p>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </div>

            {reviewErrors.submit ? (
              <p
                role="alert"
                className="rounded-md bg-destructive-soft px-3 py-2 text-sm text-destructive-strong"
              >
                {reviewErrors.submit}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("upload")}
              >
                Kembali ke Gambar
              </Button>
              <Button type="submit" variant="primary">
                Simpan Sesi & Subtes
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  )
}
