import type { TopicStudyContent } from "./types"

export const PK_SECOND_HALF: TopicStudyContent[] = [
  {
    summary:
      "Sistem persamaan linear dua atau tiga variabel diselesaikan dengan eliminasi, substitusi, atau kombinasi keduanya.",
    keyPoints: [
      "Pilih variabel yang paling mudah dieliminasi dengan menjumlahkan atau mengurangkan persamaan.",
      "Substitusi berguna bila salah satu persamaan sudah menyatakan satu variabel dalam variabel lain.",
      "Periksa kembali pasangan nilai yang diperoleh pada kedua persamaan awal.",
    ],
    commonTrap:
      "Lupa mengalikan seluruh suku saat menyamakan koefisien, atau salah tanda ketika mengurangkan persamaan.",
    questions: [
      {
        id: "pk-12-1",
        prompt: "Diketahui sistem persamaan x + y = 10 dan 2x - y = 5. Nilai x adalah...",
        options: ["3", "4", "5", "6", "7"],
        correctIndex: 2,
        explanation:
          "Jumlahkan kedua persamaan: (x + y) + (2x - y) = 10 + 5, sehingga 3x = 15 dan x = 5.",
      },
      {
        id: "pk-12-2",
        passage:
          "Harga 3 buku dan 2 pena adalah Rp34.000,00. Harga 1 buku dan 1 pena adalah Rp13.000,00.",
        prompt: "Harga 1 pena adalah...",
        options: ["Rp4.000,00", "Rp5.000,00", "Rp6.000,00", "Rp7.000,00", "Rp8.000,00"],
        correctIndex: 1,
        explanation:
          "Misalkan buku = b dan pena = p. Dari b + p = 13.000, diperoleh b = 13.000 - p. Substitusi ke 3b + 2p = 34.000: 3(13.000 - p) + 2p = 34.000, sehingga 39.000 - p = 34.000 dan p = 5.000.",
      },
    ],
  },
  {
    summary:
      "Barisan dan deret aritmetika memiliki beda tetap antar suku; suku ke-n: U_n = a + (n - 1)b dan jumlah n suku pertama: S_n = n/2 × (2a + (n - 1)b).",
    keyPoints: [
      "Cari beda b = U_n - U_(n-1) terlebih dahulu.",
      "Gunakan U_n = a + (n - 1)b untuk suku tertentu.",
      "Gunakan S_n = n/2 × (U_1 + U_n) atau bentuk dengan beda b untuk jumlah.",
    ],
    commonTrap:
      "Menggunakan n padahal yang diminta suku ke-n, atau lupa bahwa (n - 1) bukan n pada rumus suku ke-n.",
    questions: [
      {
        id: "pk-13-1",
        prompt: "Suku ke-10 dari barisan 3, 7, 11, ... adalah...",
        options: ["35", "39", "40", "43", "47"],
        correctIndex: 1,
        explanation:
          "Barisan aritmetika dengan a = 3 dan b = 4. U_10 = 3 + (10 - 1) × 4 = 3 + 36 = 39.",
      },
      {
        id: "pk-13-2",
        prompt: "Jumlah 12 suku pertama deret 2 + 5 + 8 + ... adalah...",
        options: ["186", "204", "222", "240", "264"],
        correctIndex: 2,
        explanation:
          "a = 2, b = 3, n = 12. S_12 = 12/2 × (2 × 2 + (12 - 1) × 3) = 6 × (4 + 33) = 6 × 37 = 222.",
      },
    ],
  },
  {
    summary:
      "Barisan geometri memiliki rasio tetap antar suku; deret tak hingga konvergen bila |r| < 1 dengan jumlah S∞ = a/(1 - r).",
    keyPoints: [
      "Rasio r = U_n / U_(n-1); suku ke-n: U_n = a × r^(n-1).",
      "Deret geometri tak hingga memiliki jumlah berhingga hanya jika -1 < r < 1.",
      "Jumlah n suku pertama: S_n = a(r^n - 1)/(r - 1) untuk r ≠ 1.",
    ],
    commonTrap:
      "Menghitung deret tak hingga dengan rumus jumlah aritmetika, atau memakai rasio yang salah tanda.",
    questions: [
      {
        id: "pk-14-1",
        prompt: "Suku ke-5 dari barisan geometri 2, 6, 18, ... adalah...",
        options: ["54", "108", "162", "216", "486"],
        correctIndex: 2,
        explanation:
          "a = 2 dan r = 6/2 = 3. U_5 = 2 × 3^(5 - 1) = 2 × 81 = 162.",
      },
      {
        id: "pk-14-2",
        prompt: "Jumlah deret geometri tak hingga 8 + 4 + 2 + ... adalah...",
        options: ["12", "14", "16", "18", "24"],
        correctIndex: 2,
        explanation:
          "a = 8 dan r = 1/2. Karena |r| < 1, S∞ = a/(1 - r) = 8/(1 - 1/2) = 16.",
      },
    ],
  },
  {
    summary:
      "Sudut, garis sejajar, dan kesebangunan memanfaatkan hubungan sudut berpelurus, sudut sehadap, serta perbandingan sisi segitiga sebangun.",
    keyPoints: [
      "Jumlah dua sudut berpelurus adalah 180°; sudut berseberangan pada garis sejajar sama besar.",
      "Pada segitiga sebangun, sisi-sisi yang bersesuaian memiliki perbandingan yang sama.",
      "Tuliskan pasangan sisi yang bersesuaian sebelum menyusun perbandingan.",
    ],
    commonTrap:
      "Mencampur pasangan sisi yang tidak bersesuaian pada segitiga sebangun atau salah menjumlahkan sudut berpelurus.",
    questions: [
      {
        id: "pk-15-1",
        prompt: "Dua sudut yang saling berpelurus memiliki perbandingan 2 : 3. Sudut yang lebih kecil adalah...",
        options: ["36°", "54°", "72°", "108°", "126°"],
        correctIndex: 2,
        explanation:
          "Dua sudut berpelurus berjumlah 180°. Bagian sudut terkecil = 2/5 × 180° = 72°.",
      },
      {
        id: "pk-15-2",
        passage:
          "Dua segitiga sebangun. Pada segitiga pertama terdapat sisi 6 cm dan 9 cm. Sisi pada segitiga kedua yang bersesuaian dengan sisi 6 cm panjangnya 8 cm.",
        prompt: "Panjang sisi segitiga kedua yang bersesuaian dengan sisi 9 cm adalah...",
        options: ["9 cm", "10,5 cm", "12 cm", "13,5 cm", "15 cm"],
        correctIndex: 2,
        explanation:
          "Faktor skala = 8/6 = 4/3. Sisi yang bersesuaian dengan 9 cm = 9 × 4/3 = 12 cm.",
      },
    ],
  },
  {
    summary:
      "Luas dan keliling bangun datar dihitung dengan rumus segitiga, segi empat, dan lingkaran sesuai unsur yang diketahui.",
    keyPoints: [
      "Luas segitiga = 1/2 × alas × tinggi; keliling = jumlah ketiga sisi.",
      "Luas persegi panjang = p × l; keliling = 2(p + l).",
      "Keliling lingkaran = 2πr atau πd; luas lingkaran = πr².",
    ],
    commonTrap:
      "Memakai diameter sebagai jari-jari pada rumus lingkaran, atau memakai sisi miring sebagai tinggi segitiga.",
    questions: [
      {
        id: "pk-16-1",
        prompt: "Sebuah segitiga memiliki alas 12 cm dan tinggi 9 cm. Luas segitiga tersebut adalah...",
        options: ["21 cm²", "42 cm²", "54 cm²", "108 cm²", "216 cm²"],
        correctIndex: 2,
        explanation:
          "Luas segitiga = 1/2 × alas × tinggi = 1/2 × 12 × 9 = 54 cm².",
      },
      {
        id: "pk-16-2",
        prompt: "Sebuah lingkaran memiliki diameter 14 cm. Dengan π = 22/7, keliling lingkaran tersebut adalah...",
        options: ["22 cm", "44 cm", "88 cm", "154 cm", "616 cm"],
        correctIndex: 1,
        explanation:
          "Keliling = πd = 22/7 × 14 = 44 cm. Angka 154 cm² adalah luas lingkaran jika jari-jarinya 7 cm.",
      },
    ],
  },
  {
    summary:
      "Volume dan luas permukaan bangun ruang sisi datar (kubus dan balok) dihitung dari rusuk atau panjang, lebar, dan tinggi.",
    keyPoints: [
      "Volume kubus = s³; luas permukaan kubus = 6s².",
      "Volume balok = p × l × t.",
      "Luas permukaan balok = 2(pl + pt + lt).",
    ],
    commonTrap:
      "Tertukar antara volume (satuan kubik) dan luas permukaan (satuan persegi), atau lupa mengalikan dua pada luas permukaan balok.",
    questions: [
      {
        id: "pk-17-1",
        prompt: "Sebuah kubus memiliki panjang rusuk 6 cm. Volume kubus tersebut adalah...",
        options: ["36 cm³", "72 cm³", "108 cm³", "216 cm³", "432 cm³"],
        correctIndex: 3,
        explanation:
          "Volume kubus = s³ = 6³ = 216 cm³. Angka 36 cm² adalah luas salah satu sisinya.",
      },
      {
        id: "pk-17-2",
        prompt: "Sebuah balok berukuran panjang 8 cm, lebar 5 cm, dan tinggi 4 cm. Luas permukaan balok tersebut adalah...",
        options: ["92 cm²", "160 cm²", "184 cm²", "200 cm²", "240 cm²"],
        correctIndex: 2,
        explanation:
          "Luas permukaan = 2(pl + pt + lt) = 2(8×5 + 8×4 + 5×4) = 2(40 + 32 + 20) = 2 × 92 = 184 cm².",
      },
    ],
  },
  {
    summary:
      "Volume dan luas permukaan bangun ruang sisi lengkung meliputi tabung, kerucut, dan bola dengan melibatkan π dan jari-jari.",
    keyPoints: [
      "Volume tabung = πr²t; luas selimut tabung = 2πrt.",
      "Volume kerucut = 1/3 πr²t; garis pelukis s = √(r² + t²).",
      "Volume bola = 4/3 πr³; luas permukaan bola = 4πr².",
    ],
    commonTrap:
      "Lupa faktor 1/3 pada volume kerucut atau salah mengira tinggi kerucut sama dengan garis pelukisnya.",
    questions: [
      {
        id: "pk-18-1",
        prompt: "Sebuah tabung memiliki jari-jari 7 cm dan tinggi 10 cm. Dengan π = 22/7, volume tabung tersebut adalah...",
        options: ["440 cm³", "770 cm³", "1.540 cm³", "3.080 cm³", "4.620 cm³"],
        correctIndex: 2,
        explanation:
          "Volume tabung = πr²t = 22/7 × 7² × 10 = 22 × 7 × 10 = 1.540 cm³.",
      },
      {
        id: "pk-18-2",
        prompt: "Sebuah kerucut memiliki jari-jari 6 cm dan tinggi 8 cm. Panjang garis pelukis kerucut tersebut adalah...",
        options: ["8 cm", "9 cm", "10 cm", "12 cm", "14 cm"],
        correctIndex: 2,
        explanation:
          "Garis pelukis s = √(r² + t²) = √(6² + 8²) = √(36 + 64) = √100 = 10 cm.",
      },
    ],
  },
  {
    summary:
      "Ukuran pemusatan (mean, median, modus) dan penyebaran (jangkauan) merangkum karakteristik sekumpulan data tunggal.",
    keyPoints: [
      "Mean = jumlah data ÷ banyak data.",
      "Median adalah nilai tengah setelah data diurutkan; jika banyak data genap, rata-ratakan dua nilai tengah.",
      "Jangkauan = data terbesar - data terkecil.",
    ],
    commonTrap:
      "Menghitung median tanpa mengurutkan data lebih dahulu, atau lupa membagi dua saat banyak data genap.",
    questions: [
      {
        id: "pk-19-1",
        passage:
          "Rata-rata nilai matematika 8 siswa adalah 75. Setelah 2 siswa baru bergabung, rata-rata nilai menjadi 78.",
        prompt: "Rata-rata nilai kedua siswa baru tersebut adalah...",
        options: ["84", "86", "88", "90", "92"],
        correctIndex: 3,
        explanation:
          "Jumlah nilai 8 siswa = 8 × 75 = 600. Jumlah nilai 10 siswa = 10 × 78 = 780. Selisih 180 adalah jumlah nilai 2 siswa baru, sehingga rata-ratanya 180 ÷ 2 = 90.",
      },
      {
        id: "pk-19-2",
        prompt: "Median dan jangkauan dari data 4, 6, 7, 8, 9 berturut-turut adalah...",
        options: ["7 dan 5", "7 dan 9", "6 dan 5", "8 dan 5", "7 dan 4"],
        correctIndex: 0,
        explanation:
          "Data sudah berurutan dengan nilai tengah 7, sehingga median = 7. Jangkauan = data terbesar - terkecil = 9 - 4 = 5.",
      },
    ],
  },
  {
    summary:
      "Aturan pengisian tempat, permutasi, dan kombinasi menghitung banyak susunan dengan atau tanpa memperhatikan urutan.",
    keyPoints: [
      "Aturan perkalian: jika ada m cara untuk langkah pertama dan n cara untuk langkah kedua, totalnya m × n.",
      "Permutasi memperhatikan urutan: P(n, r) = n!/(n - r)!.",
      "Kombinasi tidak memperhatikan urutan: C(n, r) = n!/(r!(n - r)!).",
    ],
    commonTrap:
      "Memakai permutasi untuk pemilihan yang tidak memperhatikan urutan, atau lupa mengurangi kasus yang tidak memenuhi syarat.",
    questions: [
      {
        id: "pk-20-1",
        passage:
          "Dari 5 siswa putra dan 3 siswa putri akan dipilih tim berisi 3 orang dengan syarat minimal ada 1 putri.",
        prompt: "Banyaknya susunan tim yang dapat dibentuk adalah...",
        options: ["30", "45", "46", "55", "56"],
        correctIndex: 2,
        explanation:
          "Total cara memilih 3 orang dari 8 orang = C(8,3) = 56. Cara memilih tanpa putri (semua putra) = C(5,3) = 10. Jadi tim dengan minimal 1 putri = 56 - 10 = 46 cara.",
      },
      {
        id: "pk-20-2",
        prompt:
          "Banyak bilangan tiga angka berbeda yang dapat dibentuk dari angka 1, 2, 3, 4, dan 5 adalah...",
        options: ["10", "20", "60", "120", "125"],
        correctIndex: 2,
        explanation:
          "Ratusan: 5 pilihan; puluhan: 4 pilihan (tidak boleh sama); satuan: 3 pilihan. Total = 5 × 4 × 3 = 60 bilangan.",
      },
    ],
  },
  {
    summary:
      "Peluang kejadian tunggal dan majemuk membandingkan banyak kejadian yang diharapkan dengan banyak ruang sampel.",
    keyPoints: [
      "P(A) = n(A)/n(S), dengan 0 ≤ P(A) ≤ 1.",
      "Peluang kejadian majemuk dapat dihitung dengan menjumlahkan atau mengalikan peluang sesuai hubungannya.",
      "Pada dua dadu, ruang sampelnya 6 × 6 = 36 hasil yang sama mungkin.",
    ],
    commonTrap:
      "Menghitung ruang sampel dua dadu sebagai 12, atau menjumlahkan peluang kejadian yang tidak saling lepas tanpa mengurangi irisannya.",
    questions: [
      {
        id: "pk-21-1",
        prompt: "Dua dadu dilempar sekali bersamaan. Peluang jumlah mata dadu 7 adalah...",
        options: ["1/12", "1/9", "1/6", "5/36", "7/36"],
        correctIndex: 2,
        explanation:
          "Pasangan mata dadu berjumlah 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1), sebanyak 6 dari 36 kemungkinan. Peluang = 6/36 = 1/6.",
      },
      {
        id: "pk-21-2",
        passage: "Dalam sebuah kantong terdapat 4 bola merah dan 6 bola biru.",
        prompt: "Jika diambil satu bola secara acak, peluang terambil bola merah adalah...",
        options: ["1/5", "2/5", "3/5", "2/3", "4/5"],
        correctIndex: 1,
        explanation:
          "Total bola = 4 + 6 = 10. Peluang bola merah = 4/10 = 2/5.",
      },
    ],
  },
  {
    summary:
      "Operasi himpunan dan diagram Venn meliputi gabungan, irisan, selisih, serta banyak anggota komplemen.",
    keyPoints: [
      "n(A ∪ B) = n(A) + n(B) - n(A ∩ B).",
      "Irisan A ∩ B memuat anggota yang ada di A dan sekaligus di B.",
      "Banyak anggota di luar A ∪ B = total - n(A ∪ B).",
    ],
    commonTrap:
      "Menjumlahkan n(A) + n(B) tanpa mengurangi irisan sehingga elemen yang dihitung dua kali.",
    questions: [
      {
        id: "pk-22-1",
        passage:
          "Dari 40 siswa, 25 siswa menyukai matematika, 20 siswa menyukai fisika, dan 10 siswa menyukai keduanya.",
        prompt: "Banyak siswa yang tidak menyukai matematika maupun fisika adalah...",
        options: ["0 siswa", "5 siswa", "10 siswa", "15 siswa", "25 siswa"],
        correctIndex: 1,
        explanation:
          "Siswa yang menyukai minimal satu pelajaran = 25 + 20 - 10 = 35. Sisanya = 40 - 35 = 5 siswa.",
      },
      {
        id: "pk-22-2",
        prompt: "Diketahui A = {1, 2, 3, 4} dan B = {3, 4, 5, 6}. Himpunan A ∩ B adalah...",
        options: ["{1, 2}", "{3, 4}", "{1, 2, 5, 6}", "{1, 2, 3, 4, 5, 6}", "{ }"],
        correctIndex: 1,
        explanation:
          "Irisan memuat anggota yang ada di kedua himpunan, yaitu 3 dan 4. Jadi A ∩ B = {3, 4}.",
      },
    ],
  },
  {
    summary:
      "Analisis kecukupan data menilai apakah pernyataan yang tersedia sudah cukup menentukan jawaban tunggal; perbandingan kuantitas membandingkan dua nilai P dan Q.",
    keyPoints: [
      "Suatu pernyataan cukup jika menghasilkan satu nilai tunggal, bukan beberapa kemungkinan.",
      "Uji pernyataan (1) dan (2) secara terpisah sebelum menguji keduanya bersama-sama.",
      "Pada P vs Q, hitung atau sederhanakan kedua kuantitas lalu tentukan hubungannya.",
    ],
    commonTrap:
      "Membawa informasi dari pernyataan (1) saat menguji pernyataan (2) secara mandiri, atau mengira persamaan kuadrat selalu menghasilkan satu nilai.",
    questions: [
      {
        id: "pk-23-1",
        passage:
          "Diketahui persegi panjang ABCD dengan keliling 28 cm. Berapakah luas persegi panjang ABCD?\n(1) Selisih panjang dan lebar adalah 2 cm.\n(2) Panjang diagonal persegi panjang tersebut 10 cm.",
        prompt: "Putuskan apakah pernyataan (1) dan (2) cukup untuk menjawab pertanyaan.",
        options: [
          "Pernyataan (1) SAJA cukup, tetapi pernyataan (2) SAJA tidak cukup.",
          "Pernyataan (2) SAJA cukup, tetapi pernyataan (1) SAJA tidak cukup.",
          "DUA pernyataan BERSAMA-SAMA cukup, tetapi SATU pernyataan SAJA tidak cukup.",
          "Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA cukup.",
          "Pernyataan (1) dan pernyataan (2) tidak cukup.",
        ],
        correctIndex: 3,
        explanation:
          "Keliling 28 cm berarti p + l = 14. Dengan (1), |p - l| = 2 sehingga pasangan sisinya 8 dan 6 dan luasnya tunggal 48 cm². Dengan (2), p² + l² = 100 dan (p + l)² = 196, sehingga 2pl = 96 dan luas = 48 cm². Kedua pernyataan masing-masing cukup.",
      },
      {
        id: "pk-23-2",
        prompt:
          "Diketahui P = 2⁵ × 3² dan Q = 2³ × 3⁴. Hubungan yang benar antara kuantitas P dan Q adalah...",
        options: ["P > Q", "P < Q", "P = Q", "2P = Q", "Tidak dapat ditentukan"],
        correctIndex: 1,
        explanation:
          "P = 32 × 9 = 288 dan Q = 8 × 81 = 648. Karena 288 < 648, hubungan yang benar adalah P < Q.",
      },
    ],
  },
]
