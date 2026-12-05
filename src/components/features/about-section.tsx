import { Card } from "@/components/ui/card"

export function AboutSection() {
  return (
    <section id="tentang" aria-labelledby="tentang-heading">
      <Card className="p-5 sm:p-8">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-muted-foreground">
            Tentang Trekin
          </p>
          <h2
            id="tentang-heading"
            className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            Satu Ruang Pantau Buat Pejuang SNBT 2027
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Trekin bantu kamu memantau kesiapan SNBT 2027 tanpa ribet
            pindah-pindah catatan. Di satu halaman, kamu bisa cek progres materi
            7 subtes, catat skor tryout dari waktu ke waktu, dan lihat seberapa
            dekat langkahmu ke jurusan serta PTN impian.
          </p>
        </div>

        <div className="mt-6 rounded-lg border border-border bg-success-soft p-4 sm:p-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-success-strong">
              Konsultan Pendidikan
            </p>
            <h3 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
              Masih Ragu Atur Strategi Belajar atau Pilih Jurusan?
            </h3>
            <p className="text-sm leading-relaxed text-foreground/90">
              Di balik Trekin ada Konsultan Pendidikan yang siap bantu memetakan
              target belajar dan baca hasil tryout kamu. Kalau masih bingung
              nyusun prioritas subtes, ngecek tren nilai, atau nentuin jurusan
              SNBT 2027, tinggal chat langsung lewat kontak di bawah.
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="https://wa.me/62881080558047?text=Halo%20Kak%2C%20saya%20mau%20konsultasi%20persiapan%20SNBT%202027%20lewat%20Trekin.%0ANama%3A%20%0AAsal%20Sekolah%3A%20%0ATarget%20PTN%20%26%20Jurusan%3A%20%0AKendala%2FPertanyaan%3A%20"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat Konsultan via WhatsApp (membuka tab baru)"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-md bg-primary-strong px-5 py-3 text-sm font-semibold text-white shadow-press transition-[background-color,box-shadow,transform] duration-150 hover:bg-primary-hover active:translate-y-[2px] active:shadow-press-sm motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
            >
              <svg
                aria-hidden="true"
                className="size-5 shrink-0"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.84 11.84 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44Zm-8.46 18.33h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.23-.37a9.87 9.87 0 0 1-1.52-5.28c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.9-9.9 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
              </svg>
              <span>Chat Konsultan di WhatsApp</span>
            </a>

            <span className="text-center text-xs font-medium text-muted-foreground sm:text-left">
              Kontak Konsultan: +62 881-0805-58047
            </span>
          </div>
        </div>

        <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
          Catatan: Trekin adalah aplikasi belajar mandiri buatan independen,
          bukan layanan resmi dan tidak berafiliasi dengan SNPMB.
        </p>
      </Card>
    </section>
  )
}