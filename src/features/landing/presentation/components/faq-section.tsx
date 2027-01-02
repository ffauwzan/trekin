"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"

const FAQS = [
  {
    q: "Apakah data target dan progres saya tersimpan?",
    a: "Ya, seluruh target PTN, progres materi, skor tryout, dan catatan soal tersimpan otomatis di penyimpanan lokal browser perangkatmu tanpa perlu akun berbayar. Gunakan browser biasa (bukan mode Incognito atau webview WhatsApp) dan jangan hapus data situs, supaya progres tidak hilang.",
  },
  {
    q: "Bisakah saya mengubah target kampus atau skor nanti?",
    a: "Tentu. Setelah masuk ke dashboard, kamu bisa memperbarui kampus tujuan, jurusan, skor aman, maupun tanggal UTBK kapan saja di menu Target.",
  },
  {
    q: "Siapa saja yang cocok menggunakan Trekin?",
    a: "Siswa kelas 12, gap year, maupun pejuang SNBT 2027 yang ingin memantau kesiapan belajar secara terstruktur dalam satu tempat.",
  },
]

export function FaqSection() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mx-auto max-w-6xl px-4 pb-14 sm:px-6"
    >
      <div className="rounded-2xl border border-border bg-card p-4 shadow-card sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          FAQ
        </p>
        <h2
          id="faq-heading"
          className="mt-1.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          Pertanyaan yang Sering Diajukan
        </h2>
        <div className="mt-4 divide-y divide-border">
          {FAQS.map((item, index) => {
            const isOpen = openFaqIndex === index
            const triggerId = `faq-trigger-${index}`
            const answerId = `faq-answer-${index}`
            return (
              <div key={item.q} className="py-1 first:pt-0 last:pb-0">
                <h3>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                  >
                    <span>{item.q}</span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-lg leading-none text-muted-foreground"
                    >
                      +
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={answerId}
                      role="region"
                      aria-labelledby={triggerId}
                      key="answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-4 pr-10 text-sm leading-relaxed text-muted-foreground">
                        {item.a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
