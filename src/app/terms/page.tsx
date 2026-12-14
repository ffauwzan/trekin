import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Syarat dan Ketentuan | Trekin",
  description: "Syarat dan ketentuan penggunaan aplikasi Trekin untuk persiapan SNBT.",
}

export default function TermsPage() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-12 sm:px-6 sm:py-16">
      <article className="prose prose-lg max-w-none">
        <h1>Syarat dan Ketentuan Penggunaan Trekin</h1>

        <p>
          Terakhir diperbarui: 14 Desember 2026
        </p>

        <h2>1. Pendahuluan</h2>
        <p>
          Selamat datang di Trekin. Syarat dan Ketentuan ini mengatur penggunaan
          aplikasi Trekin (&quot;kami&quot;, &quot;aplikasi&quot;) oleh Anda (&quot;pengguna&quot;). Dengan
          mengakses atau menggunakan aplikasi ini, Anda setuju untuk terikat
          oleh syarat berikut.
        </p>

        <h2>2. Eligibilitas</h2>
        <p>
          Aplikasi ini ditujukan untuk siswa SMA, calon mahasiswa SNBT, dan
          masyarakat umum yang mempersiapkan seleksi masuk perguruan tinggi di
          Indonesia. Anda harus berusia minimal 13 tahun untuk menggunakan
          aplikasi ini.
        </p>

        <h2>3. Penggunaan Aplikasi</h2>
        <p>
          Anda diizinkan menggunakan aplikasi ini untuk tujuan pribadi dan
          non-komersial, termasuk:
        </p>
        <ul>
          <li>Mengatur target dan jadwal belajar SNBT.</li>
          <li>Melacak progres materi dan tryout.</li>
          <li>Menggunakan timer fokus dan jurnal belajar.</li>
          <li>Mengekspor dan mengimpor data pribadi Anda sendiri.</li>
        </ul>

        <h2>4. Data Pengguna</h2>
        <p>
          Semua data belajar disimpan secara lokal di browser Anda
          (localStorage). Anda bertanggung jawab penuh atas keamanan dan
          cadangan data Anda. Kami tidak bertanggung jawab atas kehilangan
          data akibat membersihkan browser, mode penyamaran, atau kerusakan
          perangkat.
        </p>

        <h2>5. Tanggung Jawab Pengguna</h2>
        <p>
          Anda bertanggung jawab atas:
        </p>
        <ul>
          <li>Keakuratan data yang Anda masukkan (nama, kampus, skor target, dll.).</li>
          <li>Penggunaan aplikasi sesuai dengan tujuan edukasi.</li>
          <li>Tidak membagikan data pribadi Anda kepada pihak yang tidak berkepentingan.</li>
        </ul>

        <h2>6. Tanggung Jawab Trekin</h2>
        <p>
          Trekin disediakan &quot;sebagaimana adanya&quot; tanpa jaminan apapun. Kami
          berusaha menyediakan informasi progres yang akurat, tetapi tidak
          menjamin hasil ujian atau penerimaan di PTN tertentu. Aplikasi ini
          bukan alat resmi dari lembaga pengelola SNBT.
        </p>

        <h2>7. Pembatasan Tanggung Jawab</h2>
        <p>
          Kami tidak bertanggung jawab atas kerusakan, kehilangan data, atau
          kerugian apapun yang timbul dari penggunaan atau ketidakmampuan
          menggunakan aplikasi ini, termasuk namun tidak terbatas pada
          kerugian langsung, indirekt, atau consequensial.
        </p>

        <h2>8. Modifikasi Syarat</h2>
        <p>
          Kami dapat memperbarui Syarat dan Ketentuan ini dari waktu ke waktu.
          Penggunaan lanjutan aplikasi setelah perubahan dianggap sebagai
          persetujuan Anda terhadap syarat baru.
        </p>

        <h2>9. Hukum yang Berlaku</h2>
        <p>
          Syarat dan Ketentuan ini diatur dan ditafsirkan sesuai dengan
          hukum Republik Indonesia, termasuk Undang-Undang Nomor 27 Tahun 2022
          tentang Pelindungan Data Pribadi.
        </p>

        <h2>10. Kontak</h2>
        <p>
          Jika Anda memiliki pertanyaan mengenai Syarat dan Ketentuan ini,
          silakan hubungi kami melalui saluran resmi Trekin.
        </p>
      </article>
    </main>
  )
}
