export interface QuizQuestion {
  id: string
  passage?: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface TopicStudyContent {
  summary: string
  keyPoints: string[]
  commonTrap: string
  questions: QuizQuestion[]
}

const TOPIC_LIBRARY: Record<string, TopicStudyContent> = {
  "pu:0": {
    summary:
      "Logika proposisi menguji pemahaman implikasi (p → q), konvers, invers, kontraposisi (~q → ~p), dan negasi majemuk (Hukum De Morgan).",
    keyPoints: [
      "Implikasi p → q selalu ekuivalen dengan kontraposisinya (~q → ~p) dan disjungsinya (~p ∨ q).",
      "Negasi dari implikasi (p → q) adalah p ∧ ~q (p terjadi, tetapi q tidak terjadi).",
      "Hukum De Morgan: ~(p ∧ q) ≡ ~p ∨ ~q dan ~(p ∨ q) ≡ ~p ∧ ~q.",
    ],
    commonTrap:
      "Menganggap negasi dari 'Jika hujan, jalan basah' adalah 'Jika tidak hujan, jalan tidak basah' (invers). Padahal negasi implikasi tidak berbentuk 'jika-maka'.",
    questions: [
      {
        id: "pu-0-prop-1",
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
          "Ekuivalensi mutlak dari implikasi P → Q adalah kontraposisinya: ~Q → ~P ('Jika tidak Q, maka tidak P').",
      },
      {
        id: "pu-0-prop-2",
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
          "Sesuai Hukum De Morgan, negasi dari konjungsi ~(P ∧ Q) adalah disjungsi (~P ∨ ~Q): 'Rina tidak mengikuti tryout atau tidak mencatat kesalahan soal'.",
      },
    ],
  },
  "pu:1": {
    summary:
      "Penalaran deduktif menurunkan simpulan pasti dari premis umum ke kasus khusus menggunakan hukum silogisme, modus ponens, dan modus tollens.",
    keyPoints: [
      "Modus Ponens: Jika P maka Q; P terjadi -> maka Q terjadi.",
      "Modus Tollens: Jika P maka Q; Q tidak terjadi -> maka P tidak terjadi.",
      "Silogisme Kategorik: Semua A adalah B; Sebagian C adalah A -> Sebagian C adalah B.",
    ],
    commonTrap:
      "Tergelincir pada sesat pikir afirmasi konsekuen: mengira 'Jika P maka Q' dan 'Q terjadi' otomatis berarti 'P terjadi'.",
    questions: [
      {
        id: "pu-1-1",
        passage:
          "Semua peserta lolos tahap wawancara wajib mengikuti pembekalan intensif. Sebagian mahasiswa penerima beasiswa adalah peserta yang lolos tahap wawancara.",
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
          "Dari 'Semua X adalah Y' dan 'Sebagian Z adalah X', simpulan deduktif yang pasti sah adalah 'Sebagian Z adalah Y' (Sebagian mahasiswa penerima beasiswa wajib mengikuti pembekalan intensif).",
      },
      {
        id: "pu-1-2",
        prompt:
          "Jika server mengalami lonjakan trafik, waktu muat halaman melambat. Hari ini waktu muat halaman berjalan normal sangat cepat. Simpulan yang tepat adalah...",
        options: [
          "Server sedang mengalami lonjakan trafik.",
          "Server tidak mengalami lonjakan trafik hari ini.",
          "Jaringan pengguna baru saja ditingkatkan.",
          "Jika trafik rendah, halaman selalu cepat.",
          "Tidak dapat ditarik simpulan apa pun.",
        ],
        correctIndex: 1,
        explanation:
          "Dengan Modus Tollens (P -> Q, ~Q, maka ~P): karena waktu muat tidak melambat (~Q), maka server tidak mengalami lonjakan trafik (~P).",
      },
    ],
  },
  "pu:2": {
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
        id: "pu-2-ind-1",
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
        id: "pu-2-ind-2",
        prompt:
          "Survei terhadap 400 mahasiswa tingkat akhir menunjukkan 78% peserta yang rutin membuat ringkasan tulisan tangan memperoleh indeks prestasi di atas 3,50. Manakah simpulan induktif yang PALING LEMAH untuk ditolak maupun dibenarkan?",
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
    ],
  },
  "pk:0": {
    summary:
      "Topik dasar PK menguji ketelitian pada sifat bilangan ganjil-genap, kelipatan (FPB/KPK), bilangan prima, serta penyederhanaan bentuk pangkat dan akar.",
    keyPoints: [
      "Uji sifat paritas (genap/ganjil) dengan substitusi angka kecil seperti 1 dan 2 bila variabel bertipe bilangan bulat.",
      "Ingat aturan eksponen: a^m · a^n = a^(m+n), (a^m)^n = a^(mn), dan a^(-n) = 1/a^n.",
      "Rasionalkan penyebut bentuk akar dengan mengalikan sekawannya.",
    ],
    commonTrap:
      "Menganggap √(x²) = x untuk semua x real. Padahal √(x²) = |x|, yang bernilai -x ketika x < 0.",
    questions: [
      {
        id: "pk-0-1",
        prompt:
          "Diketahui x dan y adalah bilangan bulat positif dengan 3x + 2y = 24. Jika x adalah bilangan genap, berapakah nilai maksimum dari x · y?",
        options: ["18", "20", "24", "27", "30"],
        correctIndex: 2,
        explanation:
          "Karena x genap positif dan 3x < 24, nilai x yang mungkin adalah 2, 4, atau 6. Jika x = 2 -> y = 9 (x·y = 18). Jika x = 4 -> y = 6 (x·y = 24). Jika x = 6 -> y = 3 (x·y = 18). Nilai maksimum adalah 24.",
      },
      {
        id: "pk-0-2",
        prompt:
          "Jika 2^(a+1) = 12 dan 2^b = 3, maka nilai dari 2^(a - b + 2) adalah...",
        options: ["4", "6", "8", "12", "16"],
        correctIndex: 2,
        explanation:
          "Dari 2^(a+1) = 12, diperoleh 2 · 2^a = 12 sehingga 2^a = 6. Maka 2^(a - b + 2) = (2^a · 2^2) / 2^b = (6 · 4) / 3 = 8.",
      },
    ],
  },
  "pk:23": {
    summary:
      "Soal Kecukupan Data (P vs Q dan Pernyataan 1 & 2) menguji apakah informasi yang tersedia sudah menentukan nilai tunggal tanpa harus selalu menghitung hasil akhirnya.",
    keyPoints: [
      "Pada format Kecukupan Data: nilai apakah pernyataan (1) saja cukup, (2) saja cukup, harus bersama-sama, masing-masing cukup, atau tidak cukup.",
      "Suatu pernyataan TIDAK cukup jika masih menghasilkan lebih dari satu kemungkinan jawaban yang berbeda.",
      "Jangan terbawa informasi dari pernyataan (1) saat sedang menguji pernyataan (2) secara mandiri.",
    ],
    commonTrap:
      "Menganggap persamaan kuadrat x² = 16 sudah cukup menentukan nilai x. Karena x bisa 4 atau -4, nilainya tidak tunggal kecuali ada syarat x > 0.",
    questions: [
      {
        id: "pk-23-1",
        passage:
          "Diketahui persegi panjang ABCD dengan keliling 28 cm. Berapakah luas persegi panjang ABCD?\n(1) Selisih panjang dan lebar adalah 2 cm.\n(2) Panjang diagonal persegi panjang tersebut 10 cm.",
        prompt:
          "Putuskan apakah pernyataan (1) dan (2) cukup untuk menjawab pertanyaan.",
        options: [
          "Pernyataan (1) SAJA cukup, tetapi pernyataan (2) SAJA tidak cukup.",
          "Pernyataan (2) SAJA cukup, tetapi pernyataan (1) SAJA tidak cukup.",
          "DUA pernyataan BERSAMA-SAMA cukup, tetapi SATU pernyataan SAJA tidak cukup.",
          "Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA cukup.",
          "Pernyataan (1) dan pernyataan (2) tidak cukup.",
        ],
        correctIndex: 3,
        explanation:
          "Dari keliling 28 cm didapat p + l = 14. Dengan (1) |p - l| = 2, pasangan sisinya pasti 8 dan 6 -> luas tunggal 48 cm² (cukup). Dengan (2) p² + l² = 100 dan (p+l)² = 196 -> 2pl = 96 -> pl = 48 cm² (cukup). Jadi masing-masing pernyataan saja cukup.",
      },
      {
        id: "pk-23-2",
        prompt:
          "Dari 5 siswa putra dan 3 siswa putri akan dipilih tim berisi 3 orang dengan syarat minimal ada 1 putri. Banyaknya susunan tim yang dapat dibentuk adalah...",
        options: ["30", "45", "46", "55", "56"],
        correctIndex: 2,
        explanation:
          "Gunakan komplemen: Total cara memilih 3 orang dari 8 orang = C(8,3) = 56. Cara memilih tanpa putri (semua putra) = C(5,3) = 10. Jadi minimal 1 putri = 56 - 10 = 46 cara.",
      },
    ],
  },
  "lbi:0": {
    summary:
      "Literasi Bahasa Indonesia mengukur kemampuan menyaring informasi faktual dari teks panjang sekaligus merumuskan ringkasan yang mencakup seluruh gagasan pokok tanpa bias.",
    keyPoints: [
      "Identifikasi topik utama di paragraf pembuka dan pergeseran fokus pada paragraf-paragraf berikutnya.",
      "Ringkasan yang tepat harus mewakili seluruh bagian penting bacaan, bukan hanya detail satu paragraf.",
      "Cek kata kunci penanda pengecualian ('kecuali', 'bukan', 'tidak sesuai') secara cermat.",
    ],
    commonTrap:
      "Memilih opsi yang pernyataannya benar secara fakta di dunia nyata, tetapi sebenarnya tidak disebutkan atau bertentangan dengan isi teks.",
    questions: [
      {
        id: "lbi-0-1",
        passage:
          "Penggunaan transportasi publik berbasis rel di kawasan metropolitan terbukti menurunkan emisi karbon per penumpang hingga 65% dibandingkan kendaraan pribadi. Namun, tingkat adopsi masyarakat masih tertahan oleh keterbatasan integrasi angkutan pengumpan (feeder) dari kawasan permukiman menuju stasiun utama.",
        prompt:
          "Ringkasan paling akurat yang mewakili keseluruhan paragraf tersebut adalah...",
        options: [
          "Kendaraan pribadi merupakan satu-satunya penyumbang polusi udara di kota besar.",
          "Transportasi rel efektif menekan emisi karbon, tetapi adopsinya terhambat oleh belum terintegrasinya angkutan pengumpan.",
          "Masyarakat menolak menggunakan kereta karena tarifnya lebih mahal daripada mobil pribadi.",
          "Pemerintah harus segera melarang kendaraan pribadi di seluruh kawasan metropolitan.",
          "Angkutan pengumpan menghasilkan emisi karbon yang sama besarnya dengan kendaraan pribadi.",
        ],
        correctIndex: 1,
        explanation:
          "Paragraf berisi dua ide utama: keunggulan transportasi rel menurunkan emisi (kalimat 1) dan kendala integrasi feeder yang menghambat adopsi (kalimat 2). Opsi B merangkum keduanya secara akurat.",
      },
    ],
  },
  "lbe:0": {
    summary:
      "Main Idea and Author's Purpose questions test whether you understand the central claim of a passage and why the author wrote it (to argue, compare, explain, or warn).",
    keyPoints: [
      "Focus on thesis statements in the opening paragraph and concluding synthesis.",
      "Check the opening verb of purpose options ('to criticize', 'to illustrate', 'to propose') against the text's tone.",
      "Reject choices that are either too narrow (one detail) or too broad (beyond the passage).",
    ],
    commonTrap:
      "Selecting a true detail from paragraph 2 as the main idea of the entire multi-paragraph passage.",
    questions: [
      {
        id: "lbe-0-1",
        passage:
          "While urban vertical farms dramatically reduce water usage and transportation emissions, their heavy reliance on artificial LED lighting creates substantial electricity costs. Consequently, researchers argue that vertical agriculture works best as a complement to—rather than a replacement for—traditional open-field farming.",
        prompt: "What is the author's primary purpose in this passage?",
        options: [
          "To urge cities to replace all rural farms with indoor vertical facilities.",
          "To evaluate both the environmental benefits and energy constraints of vertical farming.",
          "To prove that LED lighting technology is unsuitable for food production.",
          "To compare the nutritional quality of indoor crops with organic produce.",
          "To criticize municipal governments for ignoring agricultural subsidies.",
        ],
        correctIndex: 1,
        explanation:
          "The passage balances benefits (less water and transport emissions) with limitations (electricity costs) and concludes with a complementary role, matching option B.",
      },
    ],
  },
  "pm:0": {
    summary:
      "Aritmetika sosial SNBT menuntut ketelitian memodelkan diskon bertingkat, pajak pertambahan nilai (PPN), bunga tunggal/majemuk, dan perbandingan paket harga paling hemat.",
    keyPoints: [
      "Diskon bertingkat 30% + 20% TIDAK sama dengan 50%, melainkan harga akhir = 0,7 × 0,8 = 0,56 (diskon total 44%).",
      "Perhatikan urutan: diskon umumnya dihitung sebelum PPN atau sesuai skenario eksplisit pada soal.",
      "Untuk cicilan, hitung total uang yang dibayarkan (DP + angsuran × tenor) lalu bandingkan dengan harga tunai.",
    ],
    commonTrap:
      "Menjumlahkan langsung persentase diskon ganda (misalnya 20% + 10% dianggap 30%).",
    questions: [
      {
        id: "pm-0-1",
        passage:
          "Sebuah toko buku memberikan diskon 25% untuk pembelian paket latihan SNBT seharga Rp200.000,00. Karena membayar dengan kartu pelajar, pembeli mendapat tambahan potongan 20% dari harga setelah diskon pertama.",
        prompt: "Berapa total uang yang harus dibayar pembeli tersebut?",
        options: [
          "Rp110.000,00",
          "Rp115.000,00",
          "Rp120.000,00",
          "Rp135.000,00",
          "Rp150.000,00",
        ],
        correctIndex: 2,
        explanation:
          "Harga setelah diskon pertama 25% = 75% × Rp200.000 = Rp150.000. Tambahan diskon 20% dari Rp150.000 = 80% × Rp150.000 = Rp120.000.",
      },
      {
        id: "pm-0-2",
        prompt:
          "Sebuah kafe menawarkan dua promo untuk kopi seharga Rp40.000/gelas: Promo A 'Beli 2 Gratis 1', dan Promo B 'Diskon 30% untuk setiap gelas'. Jika Budi ingin membeli 3 gelas kopi, pernyataan yang tepat adalah...",
        options: [
          "Promo A lebih hemat Rp4.000 dibandingkan Promo B.",
          "Promo B lebih hemat Rp4.000 dibandingkan Promo A.",
          "Promo A dan Promo B menghasilkan total harga yang sama.",
          "Promo A lebih hemat Rp8.000 dibandingkan Promo B.",
          "Promo B lebih hemat Rp8.000 dibandingkan Promo A.",
        ],
        correctIndex: 0,
        explanation:
          "Untuk 3 gelas: Promo A bayar 2 gelas = 2 × 40.000 = Rp80.000. Promo B bayar 3 × (70% × 40.000) = 3 × 28.000 = Rp84.000. Jadi Promo A lebih hemat Rp4.000.",
      },
    ],
  },
}

const SUBTES_FALLBACK_CONTENT: Record<
  string,
  (topicTitle: string) => TopicStudyContent
> = {
  pu: (topicTitle) => ({
    summary: `Sesi pendalaman terfokus untuk topik "${topicTitle}" pada subtes Penalaran Umum. Latih ketepatan menarik simpulan sah dari premis dan data tanpa terjebak asumsi di luar teks.`,
    keyPoints: [
      "Baca premis atau data secara terstruktur sebelum melihat pilihan jawaban.",
      "Pastikan simpulan tidak memperluas cakupan kata kuantifier ('sebagian' tidak boleh berubah menjadi 'semua').",
      "Uji opsi yang terlihat mirip dengan mencari satu kontradiksi logis.",
    ],
    commonTrap:
      "Menggunakan pengetahuan pribadi di luar premis atau membalik hubungan syarat cukup dan syarat perlu.",
    questions: [
      {
        id: `pu-gen-1-${topicTitle}`,
        passage: `Konteks Latihan (${topicTitle}): Di sebuah SMA, setiap siswa yang aktif di klub debat terbiasa menyusun argumen berbasis bukti. Sebagian siswa kelas XII-A merupakan anggota aktif klub debat.`,
        prompt: "Simpulan logis yang paling tepat dari pernyataan tersebut adalah...",
        options: [
          "Semua siswa kelas XII-A terbiasa menyusun argumen berbasis bukti.",
          "Sebagian siswa kelas XII-A terbiasa menyusun argumen berbasis bukti.",
          "Siswa yang tidak ikut klub debat tidak mampu menyusun argumen.",
          "Semua anggota klub debat berasal dari kelas XII-A.",
          "Tidak ada siswa kelas XII-A yang mengikuti klub debat.",
        ],
        correctIndex: 1,
        explanation:
          "Karena hanya sebagian siswa kelas XII-A yang menjadi anggota klub debat dan seluruh anggota klub debat memiliki kebiasaan tersebut, maka simpulan yang pasti benar adalah sebagian siswa kelas XII-A memiliki kebiasaan itu.",
      },
      {
        id: `pu-gen-2-${topicTitle}`,
        prompt:
          "Perhatikan deret bilangan berikut: 4, 7, 12, 19, 28, ... Bilangan selanjutnya pada pola tersebut adalah...",
        options: ["35", "37", "39", "41", "43"],
        correctIndex: 2,
        explanation:
          "Selisih antar suku berturut-turut adalah +3, +5, +7, +9 (bilangan ganjil berurutan). Maka selisih berikutnya adalah +11, sehingga 28 + 11 = 39.",
      },
    ],
  }),
  ppu: (topicTitle) => ({
    summary: `Pendalaman "${topicTitle}" untuk mengasah kepekaan semantik, ketepatan struktur kalimat, dan pemahaman hubungan antargagasan dalam teks UTBK.`,
    keyPoints: [
      "Tentukan makna kata berdasarkan konteks kalimat di sekitarnya, bukan semata-mata arti kamus yang terpisah.",
      "Cari kata rujukan ('tersebut', 'hal itu', 'mereka') untuk melihat koherensi antar kalimat.",
      "Evaluasi keefektifan kalimat dari kelengkapan Subjek dan Predikat serta kehematan kata.",
    ],
    commonTrap:
      "Memilih sinonim yang maknanya tepat secara umum tetapi tidak cocok secara kolokasi atau nuansa rasa kata di dalam paragraf.",
    questions: [
      {
        id: `ppu-gen-1-${topicTitle}`,
        passage:
          "Kebijakan pembatasan plastik sekali pakai di pusat perbelanjaan awalnya menuai resistansi dari sejumlah pelaku usaha ritel. Namun, setelah enam bulan berjalan, tingkat kepatuhan meningkat drastis seiring tersedianya alternatif kemasan ramah lingkungan yang terjangkau.",
        prompt:
          "Makna kata 'resistansi' yang paling tepat sesuai konteks bacaan di atas adalah...",
        options: [
          "Dukungan penuh",
          "Penolakan atau ketahanan menentang",
          "Penyesuaian bertahap",
          "Ketidakpedulian konsumen",
          "Kerugian finansial permanen",
        ],
        correctIndex: 1,
        explanation:
          "Dalam konteks kebijakan yang awalnya ditentang sebelum muncul kata pertentangan 'Namun, tingkat kepatuhan meningkat', 'resistansi' bermakna sikap menolak atau bertahan menentang.",
      },
      {
        id: `ppu-gen-2-${topicTitle}`,
        prompt:
          "Manakah kalimat di bawah ini yang memenuhi kaidah kalimat efektif?",
        options: [
          "Bagi semua peserta ujian diharapkan hadir tepat waktu.",
          "Dalam rapat kemarin membahas rencana perbaikan sistem evaluasi.",
          "Untuk mempersingkat waktu, marilah kita mulai diskusi ini.",
          "Para mahasiswa sedang mendiskusikan hasil penelitian terbaru di aula.",
          "Karena hujan deras, sehingga jalan menuju kampus menjadi macet.",
        ],
        correctIndex: 3,
        explanation:
          "Opsi D memiliki subjek jelas ('Para mahasiswa') dan predikat aktif ('sedang mendiskusikan') tanpa preposisi di awal subjek atau konjungsi ganda seperti opsi A, B, C, dan E.",
      },
    ],
  }),
  pbm: (topicTitle) => ({
    summary: `Latihan penyuntingan EYD V dan ketepatan tata tulis untuk topik "${topicTitle}". Kunci PBM adalah ketelitian membaca detail ejaan, imbuhan, tanda baca, dan kepaduan kalimat.`,
    keyPoints: [
      "Bedakan kata depan 'di' (dipisah untuk tempat/waktu) dan awalan 'di-' (disambung untuk kata kerja pasif).",
      "Gunakan tanda koma sebelum konjungsi pertentangan intrakalimat ('sedangkan', 'melainkan', 'tetapi').",
      "Hindari konjungsi antarkalimat seperti 'Oleh karena itu,' tanpa tanda koma sesudahnya.",
    ],
    commonTrap:
      "Tertukar antara penulisan kata baku dan bentuk tidak baku yang sering dipakai sehari-hari (misalnya 'analisis' vs 'analisa', 'risiko' vs 'resiko').",
    questions: [
      {
        id: `pbm-gen-1-${topicTitle}`,
        prompt:
          "Manakah kalimat yang penulisan kata depan, imbuhan, dan ejaannya sesuai EYD V?",
        options: [
          "Buku catatan itu diletakan di atas meja belajar sejak kemarin.",
          "Para peserta diwajibkan untuk mengkaji ulang resiko penelitian di lapangan.",
          "Penelitian tersebut dilakukan di laboratorium, sedangkan analisis datanya dikerjakan di rumah.",
          "Mereka berdiskusi diantara dua gedung perpustakaan yang baru di resmikan.",
          "Oleh karena itu semua pihak harus menjaga kwalitas laporan akhir.",
        ],
        correctIndex: 2,
        explanation:
          "Opsi C benar secara keseluruhan: 'dilakukan' (imbuhan serangkai), 'di laboratorium' & 'di rumah' (kata depan terpisah), koma sebelum 'sedangkan', serta kata baku 'analisis'.",
      },
      {
        id: `pbm-gen-2-${topicTitle}`,
        prompt:
          "Kata bercetak miring yang penulisan bakunya TEPAT terdapat pada kalimat...",
        options: [
          "Jadwal *apotik* jaga malam telah ditempel di papan pengumuman.",
          "Tim peneliti menyusun *hipotesa* sebelum menguji sampel air.",
          "Setiap warga wajib menaati *azas* keterbukaan informasi.",
          "Metode *sistematis* membantu siswa memetakan materi ujian.",
          "Ia menyerahkan *kwitansi* pembayaran ke bagian administrasi.",
        ],
        correctIndex: 3,
        explanation:
          "'Sistematis' adalah bentuk baku (opsi lain tidak baku: apotek, hipotesis, asas, kuitansi).",
      },
    ],
  }),
  pk: (topicTitle) => ({
    summary: `Pendalaman konsep dan aljabar terstruktur untuk "${topicTitle}". Biasakan menuliskan kondisi syarat variabel terlebih dahulu sebelum memanipulasi persamaan.`,
    keyPoints: [
      "Periksa domain atau syarat nilai (bilangan bulat, positif, penyebut ≠ 0) sebelum mengambil solusi.",
      "Manfaatkan sifat simetri, pemfaktoran, atau substitusi nilai batas untuk menghemat waktu.",
      "Pada soal geometri, gambarlah sketsa kasar dan tandai sudut atau sisi yang diketahui.",
    ],
    commonTrap:
      "Lupa membalik tanda pertidaksamaan saat mengalikan atau membagi kedua ruas dengan bilangan negatif.",
    questions: [
      {
        id: `pk-gen-1-${topicTitle}`,
        prompt:
          "Diketahui fungsi f(x) = 2x - 3 dan g(x) = x² + 1. Nilai dari (f ∘ g)(2) adalah...",
        options: ["2", "5", "7", "9", "11"],
        correctIndex: 2,
        explanation:
          "Hitung g(2) terlebih dahulu: g(2) = 2² + 1 = 5. Kemudian substitusi ke f: f(5) = 2(5) - 3 = 7.",
      },
      {
        id: `pk-gen-2-${topicTitle}`,
        prompt:
          "Rata-rata nilai matematika 8 siswa adalah 75. Setelah 2 siswa baru bergabung, rata-ratanya menjadi 78. Berapakah rata-rata nilai kedua siswa baru tersebut?",
        options: ["84", "86", "88", "90", "92"],
        correctIndex: 3,
        explanation:
          "Jumlah nilai 8 siswa = 8 × 75 = 600. Jumlah nilai 10 siswa = 10 × 78 = 780. Selisihnya = 180 untuk 2 siswa, sehingga rata-rata kedua siswa baru = 180 / 2 = 90.",
      },
    ],
  }),
  lbi: (topicTitle) => ({
    summary: `Pendalaman keterampilan membaca kritis pada topik "${topicTitle}". Fokus pada hubungan bukti, argumen penulis, dan makna tersirat di balik paragraf panjang.`,
    keyPoints: [
      "Pisahkan pernyataan berupa fakta terukur (angka, peristiwa) dari opini atau klaim evaluatif penulis.",
      "Saat menjawab soal perbandingan dua teks, buat matriks singkat persamaan fokus dan perbedaan sikap.",
      "Untuk teks sastra, perhatikan latar suasana dan dialog tokoh guna menangkap amanat tersirat.",
    ],
    commonTrap:
      "Menyimpulkan makna tersirat yang terlalu jauh hingga tidak memiliki pijakan kalimat sama sekali di dalam wacana.",
    questions: [
      {
        id: `lbi-gen-1-${topicTitle}`,
        passage:
          "Program perpustakaan keliling di tiga kecamatan pesisir meningkatkan minat baca anak usia sekolah dasar sebesar 35% dalam satu semester. Meskipun demikian, pengelola mencatat bahwa koleksi buku sains populer masih sangat terbatas dibandingkan buku cerita bergambar.",
        prompt:
          "Berdasarkan bacaan, langkah tindak lanjut yang paling relevan untuk menyempurnakan program tersebut adalah...",
        options: [
          "Menghentikan pengadaan buku cerita bergambar sepenuhnya.",
          "Menambah variasi koleksi buku sains populer pada armada perpustakaan keliling.",
          "Memindahkan perpustakaan keliling ke pusat kota yang lebih ramai.",
          "Mengganti seluruh kegiatan membaca dengan ujian tertulis mingguan.",
          "Membatasi kunjungan siswa sekolah dasar hanya sebulan sekali.",
        ],
        correctIndex: 1,
        explanation:
          "Teks menyoroti keberhasilan program sekaligus kekurangan spesifik berupa minimnya koleksi buku sains populer, sehingga tindak lanjut logisnya adalah menambah koleksi tersebut.",
      },
      {
        id: `lbi-gen-2-${topicTitle}`,
        prompt:
          "Manakah pernyataan yang termasuk FAKTA objektif dalam sebuah laporan penelitian?",
        options: [
          "Metode pembelajaran diskusi terasa jauh lebih menyenangkan bagi semua guru.",
          "Sebanyak 68 dari 100 responden memilih waktu belajar pada malam hari.",
          "Sistem ujian daring seharusnya segera diterapkan tanpa pengecualian.",
          "Kualitas buku ajar tahun ini tampaknya kurang memikat minat remaja.",
          "Para siswa pasti lebih bersemangat jika ruang kelas dicat ulang.",
        ],
        correctIndex: 1,
        explanation:
          "Opsi B menyajikan data numerik terukur ('68 dari 100 responden') yang dapat diverifikasi, sedangkan opsi lain memuat opini subjektif ('terasa', 'seharusnya', 'tampaknya', 'pasti').",
      },
    ],
  }),
  lbe: (topicTitle) => ({
    summary: `Focused practice for "${topicTitle}" in English Literacy. Strengthen comprehension of academic passages, implied meanings, and contextual vocabulary.`,
    keyPoints: [
      "Pay close attention to discourse markers ('however', 'nevertheless', 'in contrast', 'consequently') that signal shifts in argument.",
      "Resolve pronouns ('it', 'they', 'such measures') by checking grammatical number and the preceding noun phrase.",
      "Eliminate extreme options ('always', 'never', 'completely') unless explicitly stated in the passage.",
    ],
    commonTrap:
      "Choosing a familiar synonym for a vocabulary-in-context word that does not fit the specific meaning in the sentence.",
    questions: [
      {
        id: `lbe-gen-1-${topicTitle}`,
        passage:
          "Although early electric vehicles suffered from limited battery range, rapid advances in solid-state chemistry have steadily narrowed the convenience gap with combustion cars. Still, widespread adoption hinges on expanding fast-charging networks in rural corridors.",
        prompt:
          "The word 'hinges' in the second sentence is closest in meaning to...",
        options: [
          "ignores",
          "depends",
          "competes",
          "hesitates",
          "declines",
        ],
        correctIndex: 1,
        explanation:
          "In academic prose, 'hinges on' means 'depends critically on'—widespread adoption depends on expanding rural fast-charging networks.",
      },
      {
        id: `lbe-gen-2-${topicTitle}`,
        prompt:
          "Based on the passage above, what remains a key barrier to broader electric vehicle adoption?",
        options: [
          "A total lack of improvement in battery chemistry.",
          "Insufficient fast-charging infrastructure outside major urban areas.",
          "Rising prices of traditional combustion engines.",
          "Government bans on solid-state battery research.",
          "Consumer refusal to drive long distances.",
        ],
        correctIndex: 1,
        explanation:
          "The passage explicitly identifies 'expanding fast-charging networks in rural corridors' as the decisive factor still needed for widespread adoption.",
      },
    ],
  }),
  pm: (topicTitle) => ({
    summary: `Latihan pemodelan matematika kontekstual untuk "${topicTitle}". Ubah narasi soal menjadi variabel, tabel kecil, atau persamaan sebelum menghitung.`,
    keyPoints: [
      "Identifikasi besaran yang diketahui, satuannya (menit vs jam, cm vs meter), dan apa yang ditanyakan.",
      "Terjemahkan syarat kata ('paling sedikit', 'tidak lebih dari', 'berbanding terbalik') ke relasi matematika yang tepat.",
      "Cek kewajaran angka akhir terhadap konteks dunia nyata pada soal.",
    ],
    commonTrap:
      "Lupa menyamakan satuan waktu atau panjang sebelum melakukan perbandingan maupun perhitungan laju.",
    questions: [
      {
        id: `pm-gen-1-${topicTitle}`,
        passage:
          "Sebuah pompa air A mampu mengisi penuh tangki berkapasitas 1.200 liter dalam waktu 20 menit. Pompa B mampu mengisi tangki yang sama hingga penuh dalam waktu 30 menit.",
        prompt:
          "Jika kedua pompa dinyalakan bersamaan dari keadaan tangki kosong, berapa menit waktu yang dibutuhkan hingga tangki terisi penuh?",
        options: ["10 menit", "12 menit", "15 menit", "24 menit", "25 menit"],
        correctIndex: 1,
        explanation:
          "Debit A = 1.200/20 = 60 liter/menit. Debit B = 1.200/30 = 40 liter/menit. Debit gabungan = 60 + 40 = 100 liter/menit. Waktu penuh = 1.200 / 100 = 12 menit.",
      },
      {
        id: `pm-gen-2-${topicTitle}`,
        prompt:
          "Pada peta berskala 1 : 250.000, jarak antara Kota M dan Kota N adalah 6 cm. Jika sebuah bus melaju dengan kecepatan rata-rata 60 km/jam, berapa menit waktu tempuhnya?",
        options: ["12 menit", "15 menit", "18 menit", "20 menit", "25 menit"],
        correctIndex: 1,
        explanation:
          "Jarak sebenarnya = 6 × 250.000 cm = 1.500.000 cm = 15 km. Waktu tempuh = 15 km / 60 km/jam = 0,25 jam = 15 menit.",
      },
    ],
  }),
}

export function getTopicStudyContent(
  subtesId: string,
  itemIndex: number,
  topicTitle: string
): TopicStudyContent {
  const key = `${subtesId}:${itemIndex}`
  if (TOPIC_LIBRARY[key]) {
    return TOPIC_LIBRARY[key]
  }
  const builder = SUBTES_FALLBACK_CONTENT[subtesId] ?? SUBTES_FALLBACK_CONTENT.pu
  return builder(topicTitle)
}