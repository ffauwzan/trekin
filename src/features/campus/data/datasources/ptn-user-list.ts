/**
 * Daftar contoh 30 pengguna dengan kunci akses format baru:
 *   - Pengguna (student): Trekin{PTN}{3 digit}      → TrekinITB456
 *   - Admin:            TrekinAdmin{3 digit}        → TrekinAdmin258
 *
 * Kode PTN diambil dari 25 PTN di src/lib/collage-ptn.ts.
 */

export type PtnUser = {
  no: number
  name: string
  email: string
  ptn: string
  key: string
  role: "student" | "admin"
}

export const PTN_USER_LIST: PtnUser[] = [
  // ── Mahasiswa (26 entri) ──────────────────────────────────────────────
  { no: 1, name: "Aisyah Sari", email: "aisyah.sari@email.com", ptn: "UI", key: "TrekinUI124", role: "student" },
  { no: 2, name: "Budi Santoso", email: "budi.santoso@email.com", ptn: "UGM", key: "TrekinUGM357", role: "student" },
  { no: 3, name: "Citra Dewi", email: "citra.dewi@email.com", ptn: "ITB", key: "TrekinITB456", role: "student" },
  { no: 4, name: "Dedi Kurniawan", email: "dedi.kurniawan@email.com", ptn: "IPB", key: "TrekinIPB689", role: "student" },
  { no: 5, name: "Eka Putri", email: "eka.putri@email.com", ptn: "ITS", key: "TrekinITS123", role: "student" },
  { no: 6, name: "Farhan Malik", email: "farhan.malik@email.com", ptn: "UNAIR", key: "TrekinUNAIR456", role: "student" },
  { no: 7, name: "Gita Permata", email: "gita.permata@email.com", ptn: "UNDIP", key: "TrekinUNDIP789", role: "student" },
  { no: 8, name: "Hendra Wijaya", email: "hendra.wijaya@email.com", ptn: "UNPAD", key: "TrekinUNPAD234", role: "student" },
  { no: 9, name: "Indah Lestari", email: "indah.lestari@email.com", ptn: "UB", key: "TrekinUB567", role: "student" },
  { no: 10, name: "Joko Prasetyo", email: "joko.prasetyo@email.com", ptn: "UNS", key: "TrekinUNS890", role: "student" },
  { no: 11, name: "Kartika Sari", email: "kartika.sari@email.com", ptn: "UNHAS", key: "TrekinUNHAS123", role: "student" },
  { no: 12, name: "Lukman Hakim", email: "lukman.hakim@email.com", ptn: "USU", key: "TrekinUSU456", role: "student" },
  { no: 13, name: "Maya Anggraini", email: "maya.anggi@email.com", ptn: "UNIMED", key: "TrekinUNIMED789", role: "student" },
  { no: 14, name: "Nanda Pratama", email: "nanda.pratama@email.com", ptn: "UNAND", key: "TrekinUNAND012", role: "student" },
  { no: 15, name: "Olivia Hasanah", email: "olivia.hasanah@email.com", ptn: "UNSRI", key: "TrekinUNSRI345", role: "student" },
  { no: 16, name: "Panji Saputra", email: "panji.saputra@email.com", ptn: "USK", key: "TrekinUSK678", role: "student" },
  { no: 17, name: "Qotrunnada", email: "qotrun@email.com", ptn: "UNJ", key: "TrekinUNJ901", role: "student" },
  { no: 18, name: "Rina Marlina", email: "rina.marlina@email.com", ptn: "UNY", key: "TrekinUNY234", role: "student" },
  { no: 19, name: "Satrio Wibowo", email: "satrio.wibowo@email.com", ptn: "UPI", key: "TrekinUPI567", role: "student" },
  { no: 20, name: "Tina Kusuma", email: "tina.kusuma@email.com", ptn: "UM", key: "TrekinUM890", role: "student" },
  { no: 21, name: "Umar Farouk", email: "umar.farouk@email.com", ptn: "UNNES", key: "TrekinUNNES123", role: "student" },
  { no: 22, name: "Vina Ayuningtyas", email: "vina.ayuning@email.com", ptn: "UNUD", key: "TrekinUNUD456", role: "student" },
  { no: 23, name: "Wira Kusuma", email: "wara.kusuma@email.com", ptn: "UNSOED", key: "TrekinUNSOED789", role: "student" },
  { no: 24, name: "Xavier Renaldo", email: "xavier.renaldo@email.com", ptn: "UNILA", key: "TrekinUNILA012", role: "student" },
  { no: 25, name: "Yudha Saputra", email: "yudha.saputra@email.com", ptn: "UNRI", key: "TrekinUNRI345", role: "student" },
  { no: 26, name: "Zahra Azizah", email: "zahra.azizah@email.com", ptn: "ITB", key: "TrekinITB789", role: "student" },

  // ── Admin (4 entri) ───────────────────────────────────────────────────
  { no: 27, name: "Admin Trekin ITB", email: "admin.itb@trekin.internal", ptn: "Admin", key: "TrekinAdmin258", role: "admin" },
  { no: 28, name: "Admin Trekin UI", email: "admin.ui@trekin.internal", ptn: "Admin", key: "TrekinAdmin147", role: "admin" },
  { no: 29, name: "Admin Trekin UGM", email: "admin.ugm@trekin.internal", ptn: "Admin", key: "TrekinAdmin369", role: "admin" },
  { no: 30, name: "Admin Trekin IPB", email: "admin.ipb@trekin.internal", ptn: "Admin", key: "TrekinAdmin951", role: "admin" },
]

export function getPTNUserByEmail(email: string): PtnUser | undefined {
  return PTN_USER_LIST.find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function getPTNUserByKey(key: string): PtnUser | undefined {
  return PTN_USER_LIST.find((u) => u.key === key)
}

export function getAdminUsers(): PtnUser[] {
  return PTN_USER_LIST.filter((u) => u.role === "admin")
}

export function getStudentUsers(): PtnUser[] {
  return PTN_USER_LIST.filter((u) => u.role === "student")
}
