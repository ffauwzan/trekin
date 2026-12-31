"use client"

import { useEffect, useState } from "react"
import { Cloud, ExternalLink, Loader2 } from "lucide-react"
import { Dialog } from "@/components/ui/dialog"
import { localDateKey } from "@/core/usecases/utils"
import {
  dismissReminder,
  getDismissedAt,
  getLastExport,
  shouldShowReminder,
} from "@/core/database/export-reminder"
import { exportAllData } from "@/core/database/export-data"

const GOOGLE_DRIVE_URL = "https://drive.google.com/drive/my-drive"
const ICLOUD_URL = "https://www.icloud.com/"

type Step = "pilih" | "langkah"

export function ExportReminderPopup() {
  /* Render kosong selama SSR untuk menghindari ketidakcocokan hidrasi:
   * localStorage baru tersedia setelah klien terhidrasi. */
  const [mounted, setMounted] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [step, setStep] = useState<Step>("pilih")
  const [tujuan, setTujuan] = useState<"google" | "apple" | null>(null)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)

  /* eslint-disable react-hooks/set-state-in-effect -- status montasi hanya bisa ditetapkan setelah klien terhidrasi */
  useEffect(() => {
    setMounted(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!mounted) return null

  const lastExport = getLastExport()
  const dismissedAt = getDismissedAt()

  /* Penutupan manual oleh pengguna tidak boleh memblokir keesokan harinya:
   * jika simpanan penolakan tidak lagi berlaku hari ini, tampilkan kembali. */
  const dismissalStale =
    dismissed &&
    dismissedAt !== null &&
    localDateKey(dismissedAt) !== localDateKey(new Date())

  if (
    !shouldShowReminder(lastExport, dismissedAt) ||
    (dismissed && !dismissalStale)
  ) {
    return null
  }

  const handleDismiss = () => {
    dismissReminder()
    setDismissed(true)
    setStep("pilih")
    setTujuan(null)
    setExportError(null)
  }

  const handleCadangKe = (jenis: "google" | "apple") => {
    setExporting(true)
    setExportError(null)
    const result = exportAllData()
    setExporting(false)

    if (result.success) {
      setTujuan(jenis)
      setStep("langkah")
      const href = jenis === "google" ? GOOGLE_DRIVE_URL : ICLOUD_URL
      window.open(href, "_blank", "noopener,noreferrer")
    } else {
      setExportError(result.message)
    }
  }

  const langkah =
    tujuan === "google"
      ? [
          "Buka tab Google Drive yang baru saja terbuka.",
          "Unggah file `trekin-backup-....json` yang telah diunduh tadi.",
          "Simpan di folder yang mudah ditemukan di Drive Anda.",
        ]
      : [
          "Buka tab iCloud yang baru saja terbuka.",
          "Masuk ke iCloud Drive dan unggah file `trekin-backup-....json`.",
          "Simpan agar data belajar Anda aman.",
        ]

  const primaryButton = (
    <button
      type="button"
      onClick={() => handleCadangKe("google")}
      disabled={exporting}
      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
    >
      {exporting ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Menyiapkan cadangan...
        </>
      ) : (
        <>
          <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
          Cadang ke Google Drive
        </>
      )}
    </button>
  )

  const secondaryButton = (
    <button
      type="button"
      onClick={() => handleCadangKe("apple")}
      disabled={exporting}
      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
    >
      {exporting ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Menyiapkan cadangan...
        </>
      ) : (
        <>
          <Cloud aria-hidden="true" className="size-4 shrink-0" />
          Cadang ke iCloud
        </>
      )}
    </button>
  )

  const tutupButton = (
    <button
      type="button"
      onClick={handleDismiss}
      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
    >
      Tutup
    </button>
  )

  if (step === "pilih") {
    return (
      <Dialog open onClose={handleDismiss} title="Backup dan Pulihkan Data">
        <p className="text-sm leading-6 text-muted-foreground">
          Data belajar Trekin disimpan di browser ini. Jika Anda mengganti HP,
          membersihkan data browser, atau membuka lewat mode Incognito dan
          webview, data yang tersimpan dapat hilang. Cadangkan secara teratur
          agar progres belajar tidak hilang.
        </p>

        {exportError && (
          <p className="mt-3 text-sm text-destructive-strong">
            {exportError}
          </p>
        )}

        <div className="mt-5 space-y-3">
          {primaryButton}
          {secondaryButton}
        </div>

        <div className="mt-5">{tutupButton}</div>
      </Dialog>
    )
  }

  /* step === "langkah" */
  return (
    <Dialog open onClose={handleDismiss} title="Langkah Cadangan Data">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <span
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-strong"
            aria-hidden="true"
          >
            ✓
          </span>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              File cadangan sudah diunduh
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Buka tab Google Drive atau iCloud yang baru terbuka dan unggah
              file JSON tadi.
            </p>
          </div>
        </div>

        <ol className="space-y-2 text-sm text-muted-foreground">
          {langkah.map((l, i) => (
            <li key={i} className="flex gap-2">
              <span className="shrink-0 text-primary font-bold">
                {i + 1}
              </span>
              {l}
            </li>
          ))}
        </ol>

        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Setelah diunggah, data belajar Anda aman di cloud. Untuk memulihkan
            nanti, gunakan tombol Import Data di halaman Profil.
          </p>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
          >
            Selesai
          </button>
        </div>
      </div>
    </Dialog>
  )
}
