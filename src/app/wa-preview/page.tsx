import type { Metadata } from "next"
import { AppLink } from "@/components/ui/app-link"
import { PageHeader } from "@/components/ui/page-header"
import { Card } from "@/components/ui/card"
import { WaPreviewIsland } from "@/features/campus/presentation/components/wa-preview-island"

export const metadata: Metadata = {
  title: "Uji komponen Web Awesome",
  description:
    "Halaman internal untuk memeriksa apakah jembatan token Web Awesome mengikuti design.md di mode terang dan gelap.",
  robots: { index: false, follow: false },
}

export default function WaPreviewPage() {
  return (
    <main className="mx-auto grid w-full max-w-2xl gap-6 px-4 py-8">
      <PageHeader
        title="Uji komponen Web Awesome"
        meta="Internal"
        description="Halaman ini tidak ada di navigasi. Dipakai untuk membuktikan komponen Web Awesome memakai token Trekin, bukan tema bawaannya."
      />

      <Card className="grid gap-4 p-4">
        <WaPreviewIsland />
      </Card>

      <div className="grid gap-2 text-sm text-muted-foreground">
        <p>
          Cek manual: sakelar mengubah panel ke token gelap, input mengikuti
          ketukan, tombol mengatur ulang keduanya. Coba juga Tab, Enter, dan
          Space tanpa mouse.
        </p>
        <AppLink href="/" className="w-fit font-medium text-primary underline-offset-4 hover:underline">
          Kembali ke beranda
        </AppLink>
      </div>
    </main>
  )
}
