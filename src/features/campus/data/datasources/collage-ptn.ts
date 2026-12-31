/**
 * Data 25 PTN untuk kolase asimetris di TrekinFooter.
 *
 * `COLLAGE_CANVAS` adalah ukuran acuan kanvas. `size` diukur dalam px pada
 * lebar 1216, `top` / `left` adalah persentase dari kanvas. Komponen mengubah
 * `size` menjadi persen lebar wadah, jadi kolase ikut mengecil bersama wadah
 * dan jarak antar logo tidak pernah berubah.
 *
 * Pada wadah < 900px komponen beralih ke flex-wrap sehingga top/left tidak
 * digunakan.
 *
 * Logo disimpan di `public/logos/campus/` dan dikreditkan di CREDITS.md.
 */
export const COLLAGE_CANVAS = { width: 1216, height: 340 } as const

export type CollagePtnItem = {
  id: string
  name: string
  short: string
  logoSrc: string
  /** diameter badge dalam px pada kanvas selebar COLLAGE_CANVAS.width */
  size: number
  /** rotasi organik dalam derajat */
  rotate: number
  /** posisi vertikal desktop (persen, 0–100) */
  top: string
  /** posisi horizontal desktop (persen, 0–100) */
  left: string
}

export const COLLAGE_PTN_ITEMS: CollagePtnItem[] = [
  // ── Focal Point Utama (88–96 px) ──────────────────────────────────────────
  {
    id: "ui",
    name: "Universitas Indonesia",
    short: "UI",
    logoSrc: "/logos/campus/ui.webp",
    size: 96,
    rotate: -6,
    top: "5%",
    left: "3%",
  },
  {
    id: "ugm",
    name: "Universitas Gadjah Mada",
    short: "UGM",
    logoSrc: "/logos/campus/ugm.webp",
    size: 92,
    rotate: 7,
    top: "16%",
    left: "26%",
  },
  {
    id: "itb",
    name: "Institut Teknologi Bandung",
    short: "ITB",
    logoSrc: "/logos/campus/itb.webp",
    size: 94,
    rotate: -5,
    top: "8%",
    left: "52%",
  },
  {
    id: "ipb",
    name: "IPB University",
    short: "IPB",
    logoSrc: "/logos/campus/ipb.webp",
    size: 88,
    rotate: 6,
    top: "18%",
    left: "78%",
  },
  {
    id: "its",
    name: "Institut Teknologi Sepuluh Nopember",
    short: "ITS",
    logoSrc: "/logos/campus/its.webp",
    size: 86,
    rotate: -8,
    top: "50%",
    left: "40%",
  },

  // ── Ukuran Menengah (68–76 px) ─────────────────────────────────────────────
  {
    id: "unair",
    name: "Universitas Airlangga",
    short: "UNAIR",
    logoSrc: "/logos/campus/unair.webp",
    size: 74,
    rotate: 8,
    top: "46%",
    left: "13%",
  },
  {
    id: "undip",
    name: "Universitas Diponegoro",
    short: "UNDIP",
    logoSrc: "/logos/campus/undip.webp",
    size: 72,
    rotate: -7,
    top: "44%",
    left: "65%",
  },
  {
    id: "unpad",
    name: "Universitas Padjadjaran",
    short: "UNPAD",
    logoSrc: "/logos/campus/unpad.webp",
    size: 76,
    rotate: 5,
    top: "52%",
    left: "87%",
  },
  {
    id: "ub",
    name: "Universitas Brawijaya",
    short: "UB",
    logoSrc: "/logos/campus/ub.webp",
    size: 74,
    rotate: -4,
    top: "12%",
    left: "14%",
  },
  {
    id: "uns",
    name: "Universitas Sebelas Maret",
    short: "UNS",
    logoSrc: "/logos/campus/uns.webp",
    size: 70,
    rotate: 9,
    top: "14%",
    left: "41%",
  },
  {
    id: "unhas",
    name: "Universitas Hasanuddin",
    short: "UNHAS",
    logoSrc: "/logos/campus/unhas.webp",
    size: 72,
    rotate: -6,
    top: "12%",
    left: "66%",
  },
  {
    id: "usu",
    name: "Universitas Sumatera Utara",
    short: "USU",
    logoSrc: "/logos/campus/usu.webp",
    size: 74,
    rotate: 5,
    top: "54%",
    left: "2%",
  },
  {
    id: "unimed",
    name: "Universitas Negeri Medan",
    short: "UNIMED",
    logoSrc: "/logos/campus/unimed.webp",
    size: 68,
    rotate: -9,
    top: "60%",
    left: "26%",
  },
  {
    id: "unand",
    name: "Universitas Andalas",
    short: "UNAND",
    logoSrc: "/logos/campus/unand.webp",
    size: 70,
    rotate: 7,
    top: "58%",
    left: "53%",
  },
  {
    id: "unsri",
    name: "Universitas Sriwijaya",
    short: "UNSRI",
    logoSrc: "/logos/campus/unsri.webp",
    size: 68,
    rotate: -5,
    top: "56%",
    left: "76%",
  },

  // ── Aksen Kecil (48–58 px) ────────────────────────────────────────────────
  {
    id: "usk",
    name: "Universitas Syiah Kuala",
    short: "USK",
    logoSrc: "/logos/campus/usk.webp",
    size: 54,
    rotate: 11,
    top: "6%",
    left: "90%",
  },
  {
    id: "unj",
    name: "Universitas Negeri Jakarta",
    short: "UNJ",
    logoSrc: "/logos/campus/unj.webp",
    size: 56,
    rotate: -10,
    top: "36%",
    left: "6%",
  },
  {
    id: "uny",
    name: "Universitas Negeri Yogyakarta",
    short: "UNY",
    logoSrc: "/logos/campus/uny.webp",
    size: 56,
    rotate: 8,
    top: "35%",
    left: "21%",
  },
  {
    id: "upi",
    name: "Universitas Pendidikan Indonesia",
    short: "UPI",
    logoSrc: "/logos/campus/upi.webp",
    size: 58,
    rotate: -7,
    top: "34%",
    left: "34%",
  },
  {
    id: "um",
    name: "Universitas Negeri Malang",
    short: "UM",
    logoSrc: "/logos/campus/um.webp",
    size: 54,
    rotate: 9,
    top: "34%",
    left: "47%",
  },
  {
    id: "unnes",
    name: "Universitas Negeri Semarang",
    short: "UNNES",
    logoSrc: "/logos/campus/unnes.webp",
    size: 54,
    rotate: -8,
    top: "33%",
    left: "60%",
  },
  {
    id: "unud",
    name: "Universitas Udayana",
    short: "UNUD",
    logoSrc: "/logos/campus/unud.webp",
    size: 56,
    rotate: 6,
    top: "34%",
    left: "73%",
  },
  {
    id: "unsoed",
    name: "Universitas Jenderal Soedirman",
    short: "UNSOED",
    logoSrc: "/logos/campus/unsoed.webp",
    size: 52,
    rotate: -11,
    top: "33%",
    left: "87%",
  },
  {
    id: "unila",
    name: "Universitas Lampung",
    short: "UNILA",
    logoSrc: "/logos/campus/unila.webp",
    size: 50,
    rotate: 10,
    top: "70%",
    left: "15%",
  },
  {
    id: "unri",
    name: "Universitas Riau",
    short: "UNRI",
    logoSrc: "/logos/campus/unri.webp",
    size: 50,
    rotate: -8,
    top: "70%",
    left: "65%",
  },
]
