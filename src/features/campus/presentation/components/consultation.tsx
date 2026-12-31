import { AboutSection } from "@/features/campus/presentation/components/about-section"
import { PageHeader } from "@/components/ui/page-header"

export function Consultation() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Konsultasi"
        description="Dapatkan arahan belajar dan pilihan jurusan yang lebih sesuai dengan targetmu."
      />
      <AboutSection />
    </div>
  )
}
