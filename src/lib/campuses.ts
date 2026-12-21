/**
 * Logo kampus untuk slide di landing page.
 *
 * Semua berkas ada di `public/logos/campus/`. Sumber dan lisensi tiap logo
 * dicatat di `public/logos/campus/CREDITS.md`; logo dipakai hanya untuk
 * identifikasi kampus, bukan klaim afiliasi.
 *
 * Kampus tanpa berkas logo sengaja tidak dimasukkan. Tambahkan berkasnya di
 * `public/logos/campus/` lalu isi entri di bawah saat berkasnya sudah siap.
 */
export type CampusLogo = {
  abbr: string
  name: string
  logo: string
  credit: string
}

export const CAMPUS_LOGOS: CampusLogo[] = [
  {
    abbr: "ui",
    name: "Universitas Indonesia",
    logo: "/logos/campus/ui.webp",
    credit: "Universitas Indonesia, Wikimedia (DU-Pemerintah Indonesia)",
  },
  {
    abbr: "itb",
    name: "Institut Teknologi Bandung",
    logo: "/logos/campus/itb.webp",
    credit: "Institut Teknologi Bandung, Wikimedia (DU-Pemerintah Indonesia)",
  },
  {
    abbr: "ugm",
    name: "Universitas Gadjah Mada",
    logo: "/logos/campus/ugm.webp",
    credit: "Universitas Gadjah Mada, Wikimedia",
  },
  {
    abbr: "ipb",
    name: "IPB University",
    logo: "/logos/campus/ipb.webp",
    credit: "IPB University, Wikimedia",
  },
  {
    abbr: "its",
    name: "Institut Teknologi Sepuluh Nopember",
    logo: "/logos/campus/its.webp",
    credit: "Institut Teknologi Sepuluh Nopember, Wikimedia",
  },
  {
    abbr: "unpad",
    name: "Universitas Padjadjaran",
    logo: "/logos/campus/unpad.webp",
    credit: "Universitas Padjadjaran, Wikimedia",
  },
  {
    abbr: "undip",
    name: "Universitas Diponegoro",
    logo: "/logos/campus/undip.webp",
    credit: "Universitas Diponegoro, Wikimedia",
  },
  {
    abbr: "ub",
    name: "Universitas Brawijaya",
    logo: "/logos/campus/ub.webp",
    credit: "Universitas Brawijaya, Wikimedia (public domain)",
  },
  {
    abbr: "uns",
    name: "Universitas Sebelas Maret",
    logo: "/logos/campus/uns.webp",
    credit: "Universitas Sebelas Maret, Wikimedia",
  },
  {
    abbr: "uny",
    name: "Universitas Negeri Yogyakarta",
    logo: "/logos/campus/uny.webp",
    credit: "Universitas Negeri Yogyakarta, Wikimedia (public domain)",
  },
  {
    abbr: "unhas",
    name: "Universitas Hasanuddin",
    logo: "/logos/campus/unhas.webp",
    credit: "Universitas Hasanuddin, Wikimedia (public domain)",
  },
  {
    abbr: "unair",
    name: "Universitas Airlangga",
    logo: "/logos/campus/unair.webp",
    credit: "Universitas Airlangga, Wikimedia (CC BY-SA 4.0)",
  },
  {
    abbr: "upnvj",
    name: "UPN Veteran Jakarta",
    logo: "/logos/campus/upnvj.webp",
    credit: "UPN Veteran Jakarta, Wikimedia",
  },
  {
    abbr: "uin",
    name: "UIN Syarif Hidayatullah Jakarta",
    logo: "/logos/campus/uin.webp",
    credit: "UIN Syarif Hidayatullah Jakarta, Wikimedia",
  },
  {
    abbr: "binus",
    name: "Bina Nusantara University",
    logo: "/logos/campus/binus.webp",
    credit: "Bina Nusantara University, Wikimedia",
  },
  {
    abbr: "telu",
    name: "Universitas Telkom",
    logo: "/logos/campus/telu.webp",
    credit: "Universitas Telkom, Wikimedia (CC BY-SA 4.0, Hilfans)",
  },
  {
    abbr: "unesa",
    name: "Universitas Negeri Surabaya",
    logo: "/logos/campus/unesa.webp",
    credit: "Universitas Negeri Surabaya, Wikimedia (CC BY-SA 4.0)",
  },
  {
    abbr: "upi",
    name: "Universitas Pendidikan Indonesia",
    logo: "/logos/campus/upi.webp",
    credit: "Universitas Pendidikan Indonesia, Wikimedia",
  },
  {
    abbr: "unsil",
    name: "Universitas Siliwangi",
    logo: "/logos/campus/unsil.webp",
    credit: "Universitas Siliwangi, Wikimedia",
  },
]
