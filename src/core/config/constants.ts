export type Status = "belum" | "dipelajari" | "paham"

export type SubtestCode = "PU" | "PPU" | "PBM" | "PK" | "LIP" | "LBE" | "PM"

export type Subtes = {
  id: string
  nama: string
  singkat: SubtestCode
  grup: "Tes Potensi Skolastik" | "Tes Literasi"
  badgeTitle: string
  badgeDescription: string
  targetSessions: number
  items: readonly string[]
}

export const STATUS_LABEL: Record<Status, string> = {
  belum: "Belum",
  dipelajari: "Review",
  paham: "Yakin",
}

export const STATUS_ORDER: Status[] = ["belum", "dipelajari", "paham"]

export const SUBTES: readonly Subtes[] = [
  {
    id: "pu",
    nama: "Kemampuan Penalaran Umum",
    singkat: "PU",
    grup: "Tes Potensi Skolastik",
    badgeTitle: "Logika Tajam",
    badgeDescription: "Selesaikan sesi fokus penalaran induktif, deduktif, dan kuantitatif dasar.",
    targetSessions: 4,
    items: [
      "Logika dasar dan proposisi.",
      "Penalaran deduktif: silogisme, modus ponens, dan modus tollens.",
      "Penalaran induktif: generalisasi, analogi, dan hubungan kausal.",
      "Kesesuaian pernyataan dan simpulan logis.",
      "Evaluasi argumen: memperlemah dan memperkuat pernyataan.",
      "Penalaran kuantitatif: pola bilangan dan deret angka atau huruf.",
      "Penalaran kuantitatif: operasi hitung praktis serta analisis grafik atau tabel.",
    ],
  },
  {
    id: "ppu",
    nama: "Pengetahuan dan Pemahaman Umum",
    singkat: "PPU",
    grup: "Tes Potensi Skolastik",
    badgeTitle: "Wawasan Kata",
    badgeDescription: "Latih pemahaman makna kata, relasi konsep, dan keefektifan kalimat.",
    targetSessions: 4,
    items: [
      "Ide pokok, topik, dan inti bacaan.",
      "Makna kata denotasi, konotasi, dan kontekstual.",
      "Sinonim, antonim, dan hubungan semantik antarkata.",
      "Imbuhan atau afiksasi dan perubahan makna kata.",
      "Frasa, klausa, dan pola kalimat dasar.",
      "Kalimat efektif dan kepaduan wacana.",
      "Tujuan penulis, sikap penulis, dan keberpihakan teks.",
      "Bahasa Panda: kriptografi dan pola bahasa buatan.",
    ],
  },
  {
    id: "pbm",
    nama: "Pemahaman Bacaan dan Menulis",
    singkat: "PBM",
    grup: "Tes Potensi Skolastik",
    badgeTitle: "Editor Cermat",
    badgeDescription: "Kuasai EYD V, struktur paragraf, dan inti bacaan panjang.",
    targetSessions: 4,
    items: [
      "EYD V: huruf kapital, huruf miring, dan penulisan kata.",
      "EYD V: penggunaan tanda baca koma, titik, dan hubung.",
      "Kata baku dan tidak baku sesuai KBBI.",
      "Konjungsi intrakalimat dan antarkalimat.",
      "Kalimat inti, perluasan kalimat, dan kalimat rumpang.",
      "Kohesi dan koherensi paragraf serta kalimat sumbang.",
      "Menentukan judul dan simpulan bacaan.",
    ],
  },
  {
    id: "pk",
    nama: "Pengetahuan Kuantitatif",
    singkat: "PK",
    grup: "Tes Potensi Skolastik",
    badgeTitle: "Ahli Kuantitatif",
    badgeDescription: "Asah konsep aljabar, geometri, dan kecukupan data secara konsisten.",
    targetSessions: 5,
    items: [
      "Operasi hitung bilangan bulat, pecahan, dan desimal.",
      "Sifat bilangan, faktor, kelipatan, dan keterbagian.",
      "Operasi bentuk aljabar dan pemfaktoran.",
      "Persamaan dan pertidaksamaan linear satu variabel.",
      "Pertidaksamaan kuadrat, pecahan, dan nilai mutlak.",
      "Sifat eksponen dan persamaan eksponen.",
      "Operasi bentuk akar dan merasionalkan penyebut.",
      "Sifat dasar dan persamaan logaritma.",
      "Relasi, fungsi, domain, dan range.",
      "Komposisi fungsi dan fungsi invers.",
      "Akar-akar dan diskriminan persamaan kuadrat.",
      "Grafik dan titik puncak fungsi kuadrat.",
      "Sistem persamaan linear dua dan tiga variabel.",
      "Barisan dan deret aritmetika.",
      "Barisan dan deret geometri serta deret tak hingga.",
      "Sudut, garis sejajar, dan kesebangunan.",
      "Luas dan keliling segitiga, segi empat, dan lingkaran.",
      "Volume dan luas permukaan bangun ruang sisi datar.",
      "Volume dan luas permukaan bangun ruang sisi lengkung.",
      "Ukuran pemusatan dan penyebaran data tunggal.",
      "Aturan pengisian tempat, permutasi, dan kombinasi.",
      "Peluang kejadian tunggal dan kejadian majemuk.",
      "Operasi himpunan dan diagram Venn.",
      "Analisis kecukupan data dan perbandingan kuantitas P vs Q.",
    ],
  },
  {
    id: "lbi",
    nama: "Literasi Ilmu Pengetahuan",
    singkat: "LIP",
    grup: "Tes Literasi",
    badgeTitle: "Kritis Lintas Disiplin",
    badgeDescription: "Analisis literasi sains & teknologi (Saintek) serta sosial & humaniora (Soshum).",
    targetSessions: 4,
    items: [
      "Saintek: Pemahaman teks saintifik dan istilah teknis.",
      "Saintek: Analisis data grafik, tabel, dan diagram ilmiah.",
      "Saintek: Identifikasi variabel, metode, dan kesimpulan eksperimen.",
      "Saintek: Penalaran sebab-akibat berbasis bukti dan fakta sains.",
      "Saintek: Aplikasi konsep sains dan teknologi pada konteks masalah nyata.",
      "Soshum: Analisis wacana sosial, ekonomi, sejarah, dan budaya.",
      "Soshum: Evaluasi argumen, klaim, dan bias penulis dalam teks.",
      "Soshum: Inferensi logika dari data statistik atau tren sosial.",
      "Soshum: Keterkaitan antar-fenomena lintas disiplin ilmu.",
      "Soshum: Pemahaman makna tersirat dan simpulan dari bacaan panjang.",
    ],
  },
  {
    id: "lbe",
    nama: "Literasi Bahasa Inggris",
    singkat: "LBE",
    grup: "Tes Literasi",
    badgeTitle: "Pembaca Global",
    badgeDescription: "Pahami main idea, tone penulis, dan inferensi teks berbahasa Inggris.",
    targetSessions: 4,
    items: [
      "Main idea, topic, and purpose of the text.",
      "Explicit and implicit information or detail questions.",
      "Inference and conclusion.",
      "Vocabulary in context and pronoun reference.",
      "Author's tone, attitude, and bias.",
      "Text organization, preceding and following paragraph.",
      "Comparing paired texts and thread or forum discussion texts.",
      "Restatement and summary of the passage.",
    ],
  },
  {
    id: "pm",
    nama: "Penalaran Matematika",
    singkat: "PM",
    grup: "Tes Literasi",
    badgeTitle: "Arsitek Solusi",
    badgeDescription: "Pecahkan soal cerita terapan dengan pemodelan matematika sistematis.",
    targetSessions: 5,
    items: [
      "Aritmetika sosial: diskon bertingkat, pajak, dan bunga tunggal.",
      "Aritmetika sosial: bunga majemuk, angsuran, dan untung rugi.",
      "Perbandingan senilai dan perbandingan berbalik nilai.",
      "Perbandingan bertingkat, skala peta, dan denah.",
      "Pemodelan masalah cerita ke sistem persamaan linear.",
      "Pemodelan masalah optimasi dan pertidaksamaan linear.",
      "Pemodelan fungsi linear dan kuadrat dalam kasus nyata.",
      "Hubungan kecepatan, jarak, waktu, dan waktu berpapasan atau menyusul.",
      "Debit air, volume pengisian, dan laju pekerjaan bersama.",
      "Aplikasi barisan dan deret pada pertumbuhan dan peluruhan.",
      "Pengukuran luas, keliling, dan jarak pada objek sehari-hari.",
      "Aplikasi volume bangun ruang pada wadah dan kemasan.",
      "Trigonometri dasar pada pengukuran tinggi dan jarak.",
      "Membaca dan menafsirkan data tabel, diagram batang, garis, dan lingkaran.",
      "Analisis rata-rata gabungan dan perubahan data statistik.",
      "Peluang, frekuensi harapan, dan kombinatorika dalam kasus nyata.",
    ],
  },
]

export const TOTAL_MATERI = SUBTES.reduce((sum, subtes) => sum + subtes.items.length, 0)

/** Penanda entri lama untuk skor keseluruhan sesi tryout. */
export const TRYOUT_OVERALL_TAG = "Keseluruhan"

export const ALASAN_OPTIONS = [
  "Kurang teliti",
  "Lupa rumus",
  "Kehabisan waktu",
] as const

export type Alasan = (typeof ALASAN_OPTIONS)[number]

export const STORAGE_KEYS = {
  checklist: "trekin-checklist-v2",
  tryout: "trekin-tryout-v2",
  weeklyPlan: "trekin_weekly_plan_v2",
  weeklyPlanDraft: "trekin-weekly-plan-draft",
  timer: "trekin-timer",
  timerSession: "trekin-timer-session",
  timerSettings: "trekin-timer-settings",
  studyMaterial: "trekin-study-material",
  target: "trekin-target",
  errors: "trekin-error-log",
  theme: "trekin-theme",
  pinnedSubtes: "trekin-pinned-subtes",
  manualFocusSubtes: "trekin-manual-focus-subtes",
  pinnedMateri: "trekin-pinned-materi",
  pinnedBadges: "profile:pinned-badges",
  claimedMissions: "profile:claimed-missions",
  onboarding: "trekin_onboarding",
  initialized: "trekin:initialized-v1",
  lastExport: "trekin-last-export",
  exportReminderDismissed: "trekin-export-reminder-dismissed",
} as const

export const DATA_EVENT = "trekin:data-changed"
export const DATA_CHANGED_EVENT = DATA_EVENT
export const STORAGE_ERROR_EVENT = "trekin:storage-error"