import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Trekin",
  description: "Kebijakan privasi Trekin sesuai dengan UU PDP (Undang-Undang Pelindungan Data Pribadi).",
}

export default function PrivacyPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-12 sm:px-6 sm:py-16">
      <article className="prose prose-lg max-w-none">
        <h1>Kebijakan Privasi Trekin</h1>

        <p>
          Terakhir diperbarui: 14 Desember 2026
        </p>

        <h2>1. Pendahuluan</h2>
        <p>
          Trekin (&quot;kami&quot;, &quot;kita&quot;, atau &quot;aplikasi&quot;) berkomitmen melindungi
          privasi data pribadi Anda sesuai dengan Undang-Undang Nomor 27 Tahun
          2022 tentang Pelindungan Data Pribadi (&quot;UU PDP&quot;). Kebijakan Privasi
          ini menjelaskan data yang kami kumpulkan, bagaimana kami menggunakannya,
          dan hak Anda sebagai subjek data.
        </p>

        <h2>2. Data yang Kami Kumpulkan</h2>
        <p>
          Data yang disimpan bersifat lokal di penyimpanan browser perangkat
          Anda (localStorage) dan tidak dikirim ke server kami. Data tersebut
          meliputi:
        </p>
        <ul>
          <li>Data onboarding: nama, kampus, jurusan, dan skor target.</li>
          <li>Progres materi checklist SNBT per subtes.</li>
          <li>Skor tryout dan sesi belajar.</li>
          <li>Statistik timer fokus dan streak belajar.</li>
          <li>Catatan kesalahan belajar (jika ada).</li>
        </ul>

        <h2>3. Penggunaan Data</h2>
        <p>
          Data digunakan hanya untuk tujuan berikut di perangkat Anda sendiri:
        </p>
        <ul>
          <li>Menampilkan progres belajar dan rekomendasi studi.</li>
          <li>Mengatur target tanggal UTBK dan hitung mundur.</li>
          <li>Menampilkan streak dan statistik belajar harian.</li>
          <li>Fitur Cadangan Data (Export/Import) untuk memindahkan data antar perangkat secara manual oleh Anda.</li>
        </ul>

        <h2>4. Tidak Ada Pengiriman ke Server</h2>
        <p>
          Semua data disimpan secara lokal di browser Anda. Kami tidak
          mengirim, menjual, atau membagikan data pribadi Anda kepada pihak
          ketiga. Karena data tidak meninggalkan perangkat, tidak ada pemrosesan
          data lintas negara yang dilakukan oleh kami.
        </p>

        <h2>5. Hak Subjek Data (UU PDP)</h2>
        <p>
          Menurut UU PDP, Anda berhak atas:
        </p>
        <ul>
          <li>Mengakses data pribadi Anda.</li>
          <li>Mengubah atau memperbarui data pribadi Anda.</li>
          <li>Menghapus data pribadi Anda (melalui pengaturan browser atau fitur reset aplikasi).</li>
          <li>Menarik persetujuan pemrosesan data.</li>
          <li>Mengajukan keluhan kepada pengawas perlindungan data pribadi.</li>
        </ul>
        <p>
          Untuk mengeksekusi hak di atas, Anda dapat mengimpor atau mengeksport
          data melalui fitur Cadangan Data di halaman Profil, atau menghapus
          data dengan membersihkan penyimpanan situs di pengaturan browser.
        </p>

        <h2>6. Keamanan Data</h2>
        <p>
          Karena data disimpan di localStorage browser, keamanan data sangat
          tergantung pada pengaturan perangkat Anda. Kami menyarankan untuk
          tidak menggunakan mode penyamaran/incognito untuk penyimpanan
          jangka panjang, karena data dapat dihapus saat sesi ditutup.
        </p>

        <h2>7. Perubahan Kebijakan</h2>
        <p>
          Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu.
          Perubahan yang signifikan akan diumumkan melalui aplikasi.
        </p>

        <h2>8. Kontak</h2>
        <p>
          Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini atau
          ingin melaksanakan hak data pribadi Anda, silakan hubungi kami melalui
          saluran resmi Trekin.
        </p>
      </article>
    </main>
  )
}
