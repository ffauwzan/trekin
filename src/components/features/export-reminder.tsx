"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Cloud, ExternalLink } from "lucide-react"
import { Dialog } from "@/components/ui/dialog"
import { localDateKey } from "@/lib/utils"
import {
  dismissReminder,
  getDismissedAt,
  getLastExport,
  shouldShowReminder,
} from "@/lib/export-reminder"

const GOOGLE_DRIVE_URL = "https://drive.google.com/drive/my-drive"
const ICLOUD_URL = "https://www.icloud.com/"

function externalButton(children: ReactNode, href: string, icon: ReactNode) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-input bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
    >
      {icon}
      {children}
    </a>
  )
}

export function ExportReminderPopup() {
  /* Render kosong selama SSR untuk menghindari ketidakcocokan hidrasi:
   * localStorage baru tersedia setelah klien terhidrasi. */
  const [mounted, setMounted] = useState(false)
  const [dismissed, setDismissed] = useState(false)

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
  }

  return (
    <Dialog open onClose={handleDismiss} title="Backup dan Pulihkan Data">
      <p className="text-sm leading-6 text-muted-foreground">
        Data belajar Trekin disimpan di browser ini. Jika Anda mengganti HP,
        membersihkan data browser, atau membuka lewat mode Incognito dan
        webview, data yang tersimpan dapat hilang. Cadangkan secara teratur
        agar progres belajar tidak hilang.
      </p>

      <div className="mt-5 space-y-3">
        {externalButton(
          "Cadang ke Google Drive",
          GOOGLE_DRIVE_URL,
          <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
        )}
        {externalButton(
          "Cadang ke iCloud",
          ICLOUD_URL,
          <Cloud aria-hidden="true" className="size-4 shrink-0" />
        )}
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
        >
          Tutup
        </button>
      </div>
    </Dialog>
  )
}
