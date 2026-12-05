import { MarathonLoading } from "@/components/ui/loading"

export default function Loading() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4">
      <MarathonLoading
        label="Menyiapkan ruang belajarmu..."
        caption="SNBT itu marathon—konsistensi kecil hari ini mengantar ke garis finis."
      />
    </main>
  )
}