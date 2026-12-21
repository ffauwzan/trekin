export const STORAGE_KEYS = {
  TIMER: "trekin-timer",
  CHECKLIST: "trekin-checklist-v2",
  TRYOUT: "trekin-tryout-v2",
  PINNED_BADGES: "profile:pinned-badges",
  CLAIMED_MISSIONS: "profile:claimed-missions",
} as const

export const ONBOARDING_STORAGE_KEY = "trekin_onboarding"
export const INITIALIZED_FLAG_KEY = "trekin:initialized-v1"
export const STORAGE_ERROR_EVENT = "trekin:storage-error"
export const DATA_CHANGED_EVENT = "trekin:data-changed"

export type SubtestCode = "PU" | "PPU" | "PBM" | "PK" | "LIP" | "LBE" | "PM"

export const SUBTEST_CATALOG: ReadonlyArray<{
  code: SubtestCode
  subtestName: string
  badgeTitle: string
  description: string
  targetSessions: number
}> = [
  {
    code: "PU",
    subtestName: "Penalaran Umum",
    badgeTitle: "Logika Tajam",
    description: "Selesaikan sesi fokus penalaran induktif, deduktif, dan kuantitatif dasar.",
    targetSessions: 4,
  },
  {
    code: "PPU",
    subtestName: "Pengetahuan & Pemahaman Umum",
    badgeTitle: "Wawasan Kata",
    description: "Latih pemahaman makna kata, relasi konsep, dan keefektifan kalimat.",
    targetSessions: 4,
  },
  {
    code: "PBM",
    subtestName: "Pemahaman Bacaan & Menulis",
    badgeTitle: "Editor Cermat",
    description: "Kuasai PUEBI/EYD, struktur paragraf, dan inti bacaan panjang.",
    targetSessions: 4,
  },
  {
    code: "PK",
    subtestName: "Pengetahuan Kuantitatif",
    badgeTitle: "Ahli Kuantitatif",
    description: "Asah konsep aljabar, geometri, dan kecukupan data secara konsisten.",
    targetSessions: 5,
  },
  {
    code: "LIP",
    subtestName: "Literasi Ilmu Pengetahuan",
    badgeTitle: "Kritis Teks ID",
    description: "Analisis teks sastra dan sains populer dengan pemahaman mendalam.",
    targetSessions: 4,
  },
  {
    code: "LBE",
    subtestName: "Literasi Bahasa Inggris",
    badgeTitle: "Pembaca Global",
    description: "Pahami main idea, tone penulis, dan inferensi teks berbahasa Inggris.",
    targetSessions: 4,
  },
  {
    code: "PM",
    subtestName: "Penalaran Matematika",
    badgeTitle: "Arsitek Solusi",
    description: "Pecahkan soal cerita terapan dengan pemodelan matematika sistematis.",
    targetSessions: 5,
  },
]

