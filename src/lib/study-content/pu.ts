import type { TopicStudyContent } from "./types"

export const PU_CONTENT: TopicStudyContent[] = [
  {
    summary:
      "Logika proposisi menguji pemahaman implikasi (p → q), konvers, invers, kontraposisi (~q → ~p), dan negasi majemuk (Hukum De Morgan).",
    keyPoints: [
      "Implikasi p → q ekuivalen dengan kontraposisinya (~q → ~p) dan disjungsinya (~p ∨ q).",
      "Negasi dari implikasi (p → q) adalah p ∧ ~q (p terjadi, tetapi q tidak terjadi).",
      "Hukum De Morgan: ~(p ∧ q) ≡ ~p ∨ ~q dan ~(p ∨ q) ≡ ~p ∧ ~q.",
    ],
    commonTrap:
      "Menganggap negasi dari 'Jika hujan, jalan basah' adalah 'Jika tidak hujan, jalan tidak basah' (invers). Padahal negasi implikasi tidak berbentuk 'jika-maka'.",
    questions: [
      {
        id: "pu-0-1",
        prompt:
          "Pernyataan yang ekuivalen dengan 'Jika siswa menguasai konsep dasar, ia mampu menyelesaikan soal aplikasi' adalah...",
        options: [
          "Jika siswa tidak menguasai konsep dasar, ia tidak mampu menyelesaikan soal aplikasi.",
          "Jika siswa mampu menyelesaikan soal aplikasi, ia menguasai konsep dasar.",
          "Jika siswa tidak mampu menyelesaikan soal aplikasi, ia tidak menguasai konsep dasar.",
          "Siswa menguasai konsep dasar dan tidak mampu menyelesaikan soal aplikasi.",
          "Siswa tidak menguasai konsep dasar dan mampu menyelesaikan soal aplikasi.",
        ],
        correctIndex: 2,
        explanation:
          "Ekuivalensi mutlak dari implikasi P → Q adalah kontraposisinya: ~Q → ~P, yaitu 'Jika siswa tidak mampu menyelesaikan soal aplikasi, ia tidak menguasai konsep dasar'.",
      },
      {
        id: "pu-0-2",
        prompt:
          "Ingkaran (negasi) dari pernyataan 'Rina mengikuti tryout dan mencatat kesalahan soal' adalah...",
        options: [
          "Rina tidak mengikuti tryout dan tidak mencatat kesalahan soal.",
          "Rina tidak mengikuti tryout atau tidak mencatat kesalahan soal.",
          "Jika Rina mengikuti tryout, ia tidak mencatat kesalahan soal.",
          "Rina mengikuti tryout atau mencatat kesalahan soal.",
          "Rina tidak mengikuti tryout tetapi mencatat kesalahan soal.",
        ],
        correctIndex: 1,
        explanation:
          "Menurut Hukum De Morgan, negasi konjungsi ~(P ∧ Q) adalah disjungsi (~P ∨ ~Q): 'Rina tidak mengikuti tryout atau tidak mencatat kesalahan soal'.",
      },
      {
        id: "pu-0-3",
        prompt:
          "Jika pernyataan 'Jika kamu rajin menabung, kamu memiliki dana darurat' bernilai benar, pernyataan yang pasti bernilai benar adalah...",
        options: [
          "Kamu rajin menabung dan kamu memiliki dana darurat.",
          "Kamu tidak rajin menabung atau kamu memiliki dana darurat.",
          "Kamu rajin menabung atau kamu tidak memiliki dana darurat.",
          "Jika kamu tidak rajin menabung, kamu tidak memiliki dana darurat.",
          "Kamu tidak rajin menabung dan kamu memiliki dana darurat.",
        ],
        correctIndex: 1,
        explanation:
          "Implikasi P → Q setara dengan ~P ∨ Q. Opsi B adalah disjungsi 'tidak menabung atau memiliki dana darurat' yang selalu benar ketika implikasinya benar. Opsi D adalah invers yang tidak ekuivalen.",
      },
    ],
  },
  {
    summary:
      "Penalaran deduktif menurunkan simpulan pasti dari premis umum ke kasus khusus menggunakan hukum silogisme, modus ponens, dan modus tollens.",
    keyPoints: [
      "Modus Ponens: Jika P maka Q; P terjadi, maka Q terjadi.",
      "Modus Tollens: Jika P maka Q; Q tidak terjadi, maka P tidak terjadi.",
      "Silogisme kategorik: Semua A adalah B; sebagian C adalah A, maka sebagian C adalah B.",
    ],
    commonTrap:
      "Tergelincir pada sesat pikir afirmasi konsekuen: mengira 'Jika P maka Q' dan 'Q terjadi' otomatis berarti 'P terjadi'.",
    questions: [
      {
        id: "pu-1-1",
        passage:
          "Semua peserta yang lolos tahap wawancara wajib mengikuti pembekalan intensif. Sebagian mahasiswa penerima beasiswa adalah peserta yang lolos tahap wawancara.",
        prompt: "Simpulan yang sah berdasarkan kedua premis di atas adalah...",
        options: [
          "Semua mahasiswa penerima beasiswa wajib mengikuti pembekalan intensif.",
          "Sebagian mahasiswa penerima beasiswa wajib mengikuti pembekalan intensif.",
          "Semua peserta pembekalan intensif adalah penerima beasiswa.",
          "Sebagian peserta yang mengikuti pembekalan tidak lolos wawancara.",
          "Tidak ada mahasiswa penerima beasiswa yang mengikuti pembekalan.",
        ],
        correctIndex: 1,
        explanation:
          "Dari 'Semua X adalah Y' dan 'Sebagian Z adalah X', simpulan deduktif yang pasti sah adalah 'Sebagian Z adalah Y', yaitu sebagian mahasiswa penerima beasiswa wajib mengikuti pembekalan intensif.",
      },
      {
        id: "pu-1-2",
        prompt:
          "Jika server mengalami lonjakan trafik, waktu muat halaman melambat. Hari ini waktu muat halaman tidak melambat. Simpulan yang tepat adalah...",
        options: [
          "Server sedang mengalami lonjakan trafik.",
          "Server tidak mengalami lonjakan trafik hari ini.",
          "Jaringan pengguna baru saja ditingkatkan.",
          "Jika trafik rendah, halaman selalu cepat.",
          "Tidak dapat ditarik simpulan apa pun.",
        ],
        correctIndex: 1,
        explanation:
          "Dengan modus tollens (P → Q, ~Q, maka ~P): karena waktu muat tidak melambat (~Q), server tidak mengalami lonjakan trafik (~P).",
      },
      {
        id: "pu-1-3",
        passage:
          "Jika lampu indikator berwarna merah, mesin pendingin otomatis menyala. Hari ini lampu indikator berwarna merah.",
        prompt: "Simpulan yang sah mengenai lampu indikator dan mesin pendingin adalah...",
        options: [
          "Mesin pendingin otomatis menyala.",
          "Mesin pendingin pasti rusak.",
          "Lampu indikator tidak berwarna merah.",
          "Mesin pendingin menyala hanya jika lampu indikator merah.",
          "Tidak dapat ditarik simpulan apa pun.",
        ],
        correctIndex: 0,
        explanation:
          "Ini adalah modus ponens: P → Q, P terjadi, maka Q terjadi. Jadi mesin pendingin otomatis menyala.",
      },
    ],
  },
  {
    summary:
      "Penalaran induktif menarik simpulan umum berdasarkan pola fakta khusus. Dalam SNBT, fokus utamanya adalah menguji apakah generalisasi didukung bukti yang memadai tanpa melompat ke asumsi ekstrem.",
    keyPoints: [
      "Bedakan antara simpulan yang pasti benar, mungkin benar, dan tidak dapat dinilai dari premis.",
      "Hindari pilihan jawaban yang memakai kata mutlak ('selalu', 'semua', 'pasti') jika premis hanya menyebut sebagian atau kecenderungan.",
      "Periksa apakah sampel data dalam bacaan representatif terhadap populasi pada simpulan.",
    ],
    commonTrap:
      "Menganggap korelasi dua kejadian sebagai hubungan sebab-akibat langsung padahal bacaan hanya menyajikan kecenderungan bersama.",
    questions: [
      {
        id: "pu-2-1",
        passage:
          "Dalam tiga tahun terakhir, setiap kali curah hujan di wilayah hulu meningkat di atas 250 mm per bulan, debit air sungai di hilir naik lebih dari 40% dan beberapa ruas jalan tergenang.",
        prompt: "Simpulan yang paling didukung oleh pernyataan tersebut adalah...",
        options: [
          "Semua banjir di hilir semata-mata disebabkan oleh curah hujan di hulu.",
          "Peningkatan curah hujan di atas 250 mm/bulan di hulu berpotensi memicu naiknya debit sungai dan genangan di hilir.",
          "Jika curah hujan di hulu di bawah 250 mm/bulan, wilayah hilir pasti bebas dari genangan.",
          "Drainase di wilayah hilir tidak berfungsi sama sekali sepanjang tahun.",
          "Kenaikan debit sungai selalu mencapai tepat 40% setiap musim hujan.",
        ],
        correctIndex: 1,
        explanation:
          "Generalisasi induktif yang tepat menjaga kehati-hatian ('berpotensi memicu') sesuai data tiga tahun terakhir. Opsi A, C, D, dan E mengandung klaim mutlak ('semata-mata', 'pasti', 'tidak sama sekali', 'selalu') yang melampaui bukti.",
      },
      {
        id: "pu-2-2",
        passage:
          "Survei terhadap 400 mahasiswa tingkat akhir menunjukkan 78% peserta yang rutin membuat ringkasan tulisan tangan memperoleh indeks prestasi di atas 3,50.",
        prompt:
          "Berdasarkan data survei tersebut, simpulan mana yang paling lemah dukungannya (tidak dapat dibenarkan oleh data)?",
        options: [
          "Sebagian besar responden yang rutin mencatat manual memiliki IP di atas 3,50.",
          "Kebiasaan menulis ringkasan berhubungan positif dengan capaian IP pada sampel survei.",
          "Mahasiswa yang tidak menulis ringkasan pasti memperoleh IP di bawah 3,50.",
          "Mayoritas peserta dalam kelompok pencatat manual meraih prestasi akademik tinggi.",
          "Terdapat 22% pencatat manual dalam survei yang IP-nya tidak melebihi 3,50.",
        ],
        correctIndex: 2,
        explanation:
          "Opsi C membuat lompatan logika (inverse fallacy): data hanya membahas kelompok yang rutin mencatat, tidak memberi informasi pasti tentang kelompok yang tidak menulis ringkasan.",
      },
      {
        id: "pu-2-3",
        passage:
          "Data sekolah menunjukkan siswa yang mengikuti klub debat rata-rata memiliki nilai bahasa Indonesia lebih tinggi. Namun, siswa yang mendaftar klub debat memang dipilih melalui seleksi kemampuan berbahasa.",
        prompt: "Simpulan yang paling tepat dari informasi tersebut adalah...",
        options: [
          "Klub debat adalah satu-satunya penyebab nilai bahasa Indonesia tinggi.",
          "Tingginya nilai bahasa Indonesia bisa saja terkait dengan seleksi awal, bukan semata efek klub debat.",
          "Siswa yang tidak ikut klub debat pasti bernilai rendah.",
          "Kemampuan berbahasa tidak berhubungan dengan keikutsertaan klub debat.",
          "Seleksi klub debat menurunkan nilai bahasa Indonesia.",
        ],
        correctIndex: 1,
        explanation:
          "Karena anggota klub debat diseleksi berdasarkan kemampuan berbahasa, perbedaan nilai tidak dapat langsung dianggap akibat kegiatan debat. Opsi B paling hati-hati; opsi lain terlalu mutlak atau menyangkal data.",
      },
    ],
  },
  {
    summary:
      "Kesesuaian pernyataan dan simpulan logis menguji apakah sebuah simpulan benar-benar mengikuti premis, bukan sekadar masuk akal secara umum.",
    keyPoints: [
      "Terjemahkan setiap premis ke bentuk 'semua/sebagian' atau 'jika-maka' sebelum menarik simpulan.",
      "Simpulan yang sah tidak boleh menambah informasi yang tidak ada di premis.",
      "Periksa kuantifier: 'sebagian' tidak dapat diperkuat menjadi 'semua'.",
    ],
    commonTrap:
      "Memilih simpulan yang terdengar benar di dunia nyata, tetapi tidak ditopang oleh premis yang diberikan.",
    questions: [
      {
        id: "pu-3-1",
        passage:
          "Perpustakaan sekolah hanya mengizinkan peminjaman buku paket kepada siswa yang memiliki kartu anggota aktif. Setiap siswa kelas XII yang mengikuti program tutorial wajib meminjam satu buku paket.",
        prompt: "Pernyataan yang pasti benar berdasarkan bacaan tersebut adalah...",
        options: [
          "Semua siswa kelas XII memiliki kartu anggota aktif.",
          "Siswa kelas XII yang mengikuti program tutorial pasti memiliki kartu anggota aktif.",
          "Semua pemegang kartu anggota aktif mengikuti program tutorial.",
          "Siswa yang tidak memiliki kartu anggota aktif tidak boleh membaca di perpustakaan.",
          "Hanya siswa kelas XII yang boleh meminjam buku paket.",
        ],
        correctIndex: 1,
        explanation:
          "Siswa tutorial wajib meminjam buku paket, sedangkan peminjaman hanya untuk pemegang kartu aktif. Maka setiap siswa tutorial pasti memiliki kartu aktif. Opsi lain memperluas atau membalik premis.",
      },
      {
        id: "pu-3-2",
        passage:
          "Jika rapat dimulai tepat waktu, semua peserta sudah menandatangani daftar hadir. Hari ini daftar hadir belum ditandatangani oleh semua peserta.",
        prompt: "Simpulan yang sah berdasarkan pernyataan tersebut adalah...",
        options: [
          "Rapat dimulai tepat waktu meskipun daftar hadir belum lengkap.",
          "Rapat tidak dimulai tepat waktu.",
          "Semua peserta terlambat hadir.",
          "Daftar hadir pasti tidak ditandatangani siapa pun.",
          "Rapat dibatalkan.",
        ],
        correctIndex: 1,
        explanation:
          "Negasi dari 'semua peserta sudah menandatangani' adalah 'tidak semua peserta sudah menandatangani'. Dengan modus tollens, rapat tidak dimulai tepat waktu. Opsi lain menambah informasi yang tidak ada.",
      },
      {
        id: "pu-3-3",
        passage:
          "Setiap artikel yang lolos seleksi redaksi memuat daftar pustaka. Sebagian artikel di buletin bulan ini tidak memuat daftar pustaka.",
        prompt: "Simpulan yang paling tepat berdasarkan bacaan tersebut adalah...",
        options: [
          "Semua artikel buletin bulan ini lolos seleksi redaksi.",
          "Sebagian artikel di buletin bulan ini tidak lolos seleksi redaksi.",
          "Semua artikel yang memuat daftar pustaka pasti lolos seleksi redaksi.",
          "Buletin bulan ini tidak memiliki artikel yang lolos seleksi.",
          "Artikel yang tidak lolos seleksi tidak boleh memuat daftar pustaka.",
        ],
        correctIndex: 1,
        explanation:
          "Artikel yang tidak memuat daftar pustaka pasti tidak lolos seleksi (kontraposisi). Karena hanya sebagian artikel yang tidak memuat daftar pustaka, sebagian artikel buletin tidak lolos seleksi.",
      },
    ],
  },
  {
    summary:
      "Evaluasi argumen menguji kemampuan menemukan bukti yang memperlemah atau memperkuat hubungan antara premis dan simpulan.",
    keyPoints: [
      "Argumen melemah jika ditemukan bukti bahwa hubungan sebab-akibat atau generalisasinya runtuh.",
      "Argumen menguat jika ditemukan bukti tambahan yang mendukung premis atau menjelaskan alternatif penyebab.",
      "Pilihan yang hanya mengulang simpulan atau membahas hal di luar topik tidak memperkuat maupun memperlemah.",
    ],
    commonTrap:
      "Mengira pernyataan yang sekadar setuju dengan kesimpulan pasti memperkuat argumen, padahal yang dinilai adalah dukungan terhadap penalarannya.",
    questions: [
      {
        id: "pu-4-1",
        passage:
          "Argumen: Sekolah sebaiknya melarang penggunaan ponsel di kelas karena siswa yang membawa ponsel terbukti lebih sering terdistraksi saat pelajaran.",
        prompt: "Pernyataan yang paling memperlemah argumen tersebut adalah...",
        options: [
          "Banyak siswa membawa ponsel untuk keperluan komunikasi darurat dengan orang tua.",
          "Di kelas yang gurunya menerapkan aturan ketat, siswa tetap terdistraksi meski tidak membawa ponsel.",
          "Ponsel dapat digunakan sebagai media pembelajaran interaktif.",
          "Sebagian siswa lupa membawa ponsel setiap hari.",
          "Pelarangan ponsel pernah diterapkan di beberapa sekolah lain.",
        ],
        correctIndex: 1,
        explanation:
          "Opsi B memutus hubungan sebab-akibat antara ponsel dan distraksi: siswa tanpa ponsel pun tetap terdistraksi jika aturan longgar. Opsi C hanya menyebut manfaat potensial tanpa menguji klaim distraksi.",
      },
      {
        id: "pu-4-2",
        passage:
          "Argumen: Perpustakaan perlu menambah jam buka hingga malam karena kunjungan siswa meningkat setelah jam sekolah.",
        prompt: "Pernyataan yang paling memperkuat argumen tersebut adalah...",
        options: [
          "Banyak siswa mengikuti kegiatan ekstrakurikuler hingga sore sehingga baru bisa ke perpustakaan setelah pukul 16.00.",
          "Perpustakaan memiliki koleksi buku yang lengkap.",
          "Sebagian siswa lebih suka membaca di rumah.",
          "Petugas perpustakaan saat ini bekerja bergiliran.",
          "Pengunjung perpustakaan menurun pada akhir pekan.",
        ],
        correctIndex: 0,
        explanation:
          "Opsi A menjelaskan alasan siswa datang setelah jam sekolah, sehingga memperkuat kebutuhan jam buka hingga malam. Opsi lain tidak berkaitan langsung dengan usulan tersebut.",
      },
      {
        id: "pu-4-3",
        passage:
          "Argumen: Pembatasan konsumsi gula wajib diterapkan pada semua kantin sekolah karena risiko diabetes meningkat.",
        prompt: "Temuan yang paling melemahkan argumen pembatasan gula di kantin sekolah adalah...",
        options: [
          "Data kesehatan menunjukkan konsumsi gula siswa di sekolah tersebut masih di bawah batas aman.",
          "Kantin sekolah menjual berbagai jenis makanan.",
          "Beberapa siswa gemar minum teh manis.",
          "Diabetes dapat dicegah dengan olahraga teratur.",
          "Kantin sudah menyediakan air mineral.",
        ],
        correctIndex: 0,
        explanation:
          "Opsi A menunjukkan premis risiko tidak berlaku di sekolah tersebut karena konsumsi gula siswa masih aman. Opsi D tidak menyangkal risiko gula berlebih, hanya menyebut cara pencegahan lain.",
      },
    ],
  },
  {
    summary:
      "Pola bilangan dan deret menguji kemampuan mengenali aturan perubahan antarsuku, baik pada deret angka maupun deret huruf.",
    keyPoints: [
      "Hitung selisih atau rasio antar suku berurutan sebelum mencari pola.",
      "Untuk pola huruf, ubah huruf menjadi angka urutan abjad bila perlu.",
      "Periksa kembali pola pada suku-suku awal agar tidak salah menyimpulkan aturan.",
    ],
    commonTrap:
      "Langsung menebak suku berikutnya dari satu selisih saja tanpa memeriksa apakah pola yang sama berlaku untuk semua suku.",
    questions: [
      {
        id: "pu-5-1",
        prompt: "Dua suku berikutnya dari barisan 3, 6, 12, 24, ... adalah...",
        options: ["36 dan 48", "40 dan 56", "42 dan 60", "48 dan 96", "48 dan 72"],
        correctIndex: 3,
        explanation:
          "Setiap suku diperoleh dengan mengalikan suku sebelumnya dengan 2. Maka dua suku berikutnya adalah 48 dan 96.",
      },
      {
        id: "pu-5-2",
        prompt: "Bilangan selanjutnya dari barisan 2, 5, 10, 17, 26, ... adalah...",
        options: ["35", "36", "37", "38", "40"],
        correctIndex: 2,
        explanation:
          "Selisih antarsuku adalah +3, +5, +7, +9 (bilangan ganjil berurutan). Selisih berikutnya +11, sehingga 26 + 11 = 37.",
      },
      {
        id: "pu-5-3",
        prompt: "Huruf selanjutnya dari barisan A, C, F, J, O, ... adalah...",
        options: ["T", "U", "V", "W", "X"],
        correctIndex: 1,
        explanation:
          "Ubah ke urutan abjad: A=1, C=3, F=6, J=10, O=15. Lompatannya +2, +3, +4, +5, sehingga lompatan berikutnya +6: 15 + 6 = 21, yaitu huruf U.",
      },
    ],
  },
  {
    summary:
      "Penalaran kuantitatif praktis menguji ketepatan operasi hitung sederhana serta kemampuan membaca dan menafsirkan data pada grafik atau tabel.",
    keyPoints: [
      "Perhatikan satuan dan apa yang ditanyakan sebelum menghitung.",
      "Pada tabel, jumlahkan data dengan teliti dan cek kembali totalnya.",
      "Untuk persentase atau selisih, tentukan nilai pembanding (total) dengan benar.",
    ],
    commonTrap:
      "Menghitung jumlah lampu di sepanjang keliling tanpa membagi jarak, atau membandingkan angka mentah tanpa menghitung persentase terhadap total yang sama.",
    questions: [
      {
        id: "pu-6-1",
        passage:
          "Sebuah taman berbentuk persegi panjang berukuran 12 m × 8 m akan dipasangi lampu di sepanjang kelilingnya dengan jarak antarlampu 4 m. Lampu pertama dipasang di salah satu titik sudut dan titik terakhir kembali ke titik semula.",
        prompt: "Banyak lampu yang diperlukan adalah...",
        options: ["8 lampu", "9 lampu", "10 lampu", "11 lampu", "12 lampu"],
        correctIndex: 2,
        explanation:
          "Keliling taman = 2(12 + 8) = 40 m. Banyak lampu = 40 ÷ 4 = 10 lampu karena titik awal dan akhir berimpit.",
      },
      {
        id: "pu-6-2",
        passage:
          "Tabel penjualan tiket selama dua hari: Senin kelas A 120, B 90, C 80; Selasa kelas A 160, B 110, C 100.",
        prompt: "Rata-rata penjualan tiket per kelas per hari adalah...",
        options: ["100 tiket", "105 tiket", "110 tiket", "115 tiket", "120 tiket"],
        correctIndex: 2,
        explanation:
          "Total penjualan = 120 + 90 + 80 + 160 + 110 + 100 = 660 tiket. Terdapat 6 data (3 kelas × 2 hari), sehingga rata-rata = 660 ÷ 6 = 110 tiket.",
      },
      {
        id: "pu-6-3",
        passage:
          "Tabel peserta ekstrakurikuler: Basket 48 siswa, Futsal 36 siswa, Paskibra 24 siswa, KIR 12 siswa.",
        prompt: "Selisih persentase peserta Basket dan Paskibra terhadap total peserta adalah...",
        options: ["12 poin persentase", "16 poin persentase", "20 poin persentase", "24 poin persentase", "28 poin persentase"],
        correctIndex: 2,
        explanation:
          "Total peserta = 48 + 36 + 24 + 12 = 120. Basket = 48/120 = 40%, Paskibra = 24/120 = 20%. Selisihnya 40% - 20% = 20 poin persentase.",
      },
    ],
  },
]
