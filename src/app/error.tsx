"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()

  useEffect(() => {
    console.error("Trekin gagal merender:", error)
  }, [error])

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-16 text-foreground">
      <div className="w-full max-w-lg">
        <h1 className="text-2xl font-bold tracking-tight">
          Ada yang tidak beres
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Data belajarmu tidak dihapus. Coba muat ulang bagian ini. Kalau masih
          gagal, kembali ke halaman awal lalu buka dashboard lagi.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={reset}>Coba lagi</Button>
          <Button variant="secondary" onClick={() => router.push("/")}>
            Kembali ke awal
          </Button>
        </div>
      </div>
    </main>
  )
}
