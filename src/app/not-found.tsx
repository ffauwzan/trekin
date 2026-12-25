import type { Metadata } from "next"
import { AppLink } from "@/components/ui/app-link"

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  description: "Alamat yang kamu buka tidak ada di Trekin.",
}

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-16 text-foreground">
      <div className="w-full max-w-lg">
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Alamat yang kamu buka tidak ada. Kembali ke halaman awal untuk mulai
          dari ringkasan.
        </p>
        <AppLink
          href="/"
          className="mt-6 inline-flex h-12 items-center justify-center rounded-md bg-primary-strong px-6 text-sm font-semibold text-primary-foreground shadow-press transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Kembali ke awal
        </AppLink>
      </div>
    </main>
  )
}
