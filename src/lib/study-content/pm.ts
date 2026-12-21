import type { TopicStudyContent } from "./types"

export const PM_CONTENT: TopicStudyContent[] = [
  {
    summary:
      "Aritmetika sosial SNBT menuntut ketelitian memodelkan diskon bertingkat, pajak pertambahan nilai, bunga tunggal, dan perbandingan paket harga.",
    keyPoints: [
      "Diskon bertingkat 25% + 20% tidak sama dengan 45%, melainkan harga akhir = 0,75 × 0,8 = 0,6 dari harga awal.",
      "Perhatikan urutan diskon dan pajak sesuai skenario pada soal.",
      "Bandingkan total pembayaran, bukan hanya persentase potongan.",
    ],
    commonTrap:
      "Menjumlahkan langsung persentase diskon ganda, misalnya menganggap 25% + 20% sama dengan 45%.",
    questions: [
      {
        id: "pm-0-1",
        passage:
          "Sebuah toko buku memberikan diskon 25% untuk pembelian paket latihan SNBT seharga Rp200.000,00. Karena membayar dengan kartu pelajar, pembeli mendapat tambahan potongan 20% dari harga setelah diskon pertama.",
        prompt: "Total uang yang harus dibayar pembeli tersebut adalah...",
        options: [
          "Rp110.000,00",
          "Rp115.000,00",
          "Rp120.000,00",
          "Rp135.000,00",
          "Rp150.000,00",
        ],
        correctIndex: 2,
        explanation:
          "Harga setelah diskon 25% = 75% × Rp200.000 = Rp150.000. Tambahan diskon 20% berarti membayar 80% × Rp150.000 = Rp120.000.",
      },
      {
        id: "pm-0-2",
        prompt:
          "Sebuah kafe menawarkan dua promo untuk kopi seharga Rp40.000 per gelas. Promo A: beli 2 gratis 1. Promo B: diskon 30% untuk setiap gelas. Jika membeli 3 gelas, pernyataan yang tepat adalah...",
        options: [
          "Promo A lebih hemat Rp4.000 dibandingkan Promo B.",
          "Promo B lebih hemat Rp4.000 dibandingkan Promo A.",
          "Promo A dan Promo B menghasilkan total harga yang sama.",
          "Promo A lebih hemat Rp8.000 dibandingkan Promo B.",
          "Promo B lebih hemat Rp8.000 dibandingkan Promo A.",
        ],
        correctIndex: 0,
        explanation:
          "Promo A: bayar 2 gelas = 2 × Rp40.000 = Rp80.000. Promo B: 3 × (70% × Rp40.000) = 3 × Rp28.000 = Rp84.000. Promo A lebih hemat Rp4.000.",
      },
    ],
  },
  {
    summary:
      "Bunga majemuk, angsuran, dan untung rugi menguji pemahaman bahwa bunga berbunga dihitung dari saldo terbaru, bukan hanya modal awal.",
    keyPoints: [
      "Bunga majemuk: modal akhir = modal awal × (1 + i)^n.",
      "Bunga tunggal: bunga = modal × suku bunga × waktu.",
      "Persentase untung atau rugi dihitung terhadap harga beli.",
    ],
    commonTrap:
      "Menghitung bunga majemuk dengan mengalikan bunga per tahun saja tanpa memperhitungkan bunga yang berbunga.",
    questions: [
      {
        id: "pm-1-1",
        passage:
          "Modal sebesar Rp5.000.000,00 dibungakan majemuk dengan suku bunga 10% per tahun selama 2 tahun.",
        prompt: "Total bunga yang diperoleh selama 2 tahun adalah...",
        options: [
          "Rp500.000,00",
          "Rp1.000.000,00",
          "Rp1.050.000,00",
          "Rp1.100.000,00",
          "Rp1.500.000,00",
        ],
        correctIndex: 2,
        explanation:
          "Modal akhir = Rp5.000.000 × (1,1)² = Rp5.000.000 × 1,21 = Rp6.050.000. Bunga total = Rp6.050.000 - Rp5.000.000 = Rp1.050.000.",
      },
      {
        id: "pm-1-2",
        prompt:
          "Seorang pedagang membeli sepatu seharga Rp150.000,00 dan menjualnya seharga Rp180.000,00. Persentase keuntungan pedagang tersebut adalah...",
        options: ["15%", "18%", "20%", "25%", "30%"],
        correctIndex: 2,
        explanation:
          "Keuntungan = Rp180.000 - Rp150.000 = Rp30.000. Persentase keuntungan terhadap harga beli = Rp30.000 / Rp150.000 × 100% = 20%.",
      },
    ],
  },
  {
    summary:
      "Perbandingan senilai terjadi bila satu besaran naik sehingga besaran lain naik dengan rasio tetap; perbandingan berbalik nilai terjadi bila satu naik dan yang lain turun.",
    keyPoints: [
      "Perbandingan senilai: a/b = c/d.",
      "Perbandingan berbalik nilai: a × b = c × d.",
      "Tentukan jenis perbandingan dari konteks cerita sebelum menyusun persamaan.",
    ],
    commonTrap:
      "Langsung memakai perkalian silang untuk semua soal perbandingan tanpa memeriksa apakah hubungannya senilai atau berbalik nilai.",
    questions: [
      {
        id: "pm-2-1",
        passage:
          "Enam pekerja dapat menyelesaikan sebuah proyek dalam waktu 12 hari dengan kecepatan kerja yang sama.",
        prompt: "Jika proyek tersebut dikerjakan oleh 4 pekerja, waktu yang dibutuhkan adalah...",
        options: ["8 hari", "10 hari", "12 hari", "16 hari", "18 hari"],
        correctIndex: 4,
        explanation:
          "Jumlah pekerja dan waktu berbanding berbalik nilai: 6 × 12 = 4 × t, sehingga t = 72 ÷ 4 = 18 hari.",
      },
      {
        id: "pm-2-2",
        prompt:
          "Harga 3 buku tulis yang sama adalah Rp45.000,00. Harga 7 buku tulis yang sama adalah...",
        options: ["Rp90.000,00", "Rp100.000,00", "Rp105.000,00", "Rp110.000,00", "Rp120.000,00"],
        correctIndex: 2,
        explanation:
          "Harga satu buku = Rp45.000 ÷ 3 = Rp15.000. Harga 7 buku = 7 × Rp15.000 = Rp105.000.",
      },
    ],
  },
  {
    summary:
      "Skala peta dan denah menghubungkan jarak atau ukuran pada gambar dengan ukuran sebenarnya melalui perbandingan senilai.",
    keyPoints: [
      "Jarak sebenarnya = jarak pada peta ÷ skala.",
      "Ubah satuan dengan cermat: 1 km = 100.000 cm dan 1 m = 100 cm.",
      "Untuk luas pada denah, kalikan panjang dan lebar sebenarnya, bukan luas pada denah saja.",
    ],
    commonTrap:
      "Lupa menyamakan satuan cm ke km atau m, sehingga hasil jarak sebenarnya salah faktor 100 atau 100.000.",
    questions: [
      {
        id: "pm-3-1",
        passage:
          "Pada peta berskala 1 : 250.000, jarak antara Kota M dan Kota N adalah 6 cm.",
        prompt: "Jarak sebenarnya antara kedua kota tersebut adalah...",
        options: ["1,5 km", "6 km", "15 km", "60 km", "150 km"],
        correctIndex: 2,
        explanation:
          "Jarak sebenarnya = 6 × 250.000 cm = 1.500.000 cm. Karena 1 km = 100.000 cm, hasilnya 1.500.000 ÷ 100.000 = 15 km.",
      },
      {
        id: "pm-3-2",
        passage:
          "Sebuah denah rumah dibuat dengan skala 1 : 200. Pada denah, sebuah ruang berbentuk persegi panjang berukuran panjang 4 cm dan lebar 3 cm.",
        prompt: "Luas ruang sebenarnya adalah...",
        options: ["12 m²", "24 m²", "36 m²", "48 m²", "96 m²"],
        correctIndex: 3,
        explanation:
          "Panjang sebenarnya = 4 × 200 = 800 cm = 8 m. Lebar sebenarnya = 3 × 200 = 600 cm = 6 m. Luas = 8 × 6 = 48 m².",
      },
    ],
  },
  {
    summary:
      "Pemodelan cerita ke sistem persamaan linear menuntut penerjemahan informasi verbal menjadi dua persamaan dengan dua variabel.",
    keyPoints: [
      "Beri nama variabel dengan jelas sesuai besaran yang ditanyakan.",
      "Susun satu persamaan untuk setiap kalimat informasi yang bermakna.",
      "Gunakan eliminasi atau substitusi, lalu periksa kembali hasil pada cerita.",
    ],
    commonTrap:
      "Menukar variabel saat menyusun persamaan sehingga nilai yang ditemukan salah meskipun aljabarnya benar.",
    questions: [
      {
        id: "pm-4-1",
        passage:
          "Harga 2 buku dan 1 pensil adalah Rp23.000,00. Harga 1 buku dan 1 pensil adalah Rp14.000,00.",
        prompt: "Harga 1 buku adalah...",
        options: ["Rp7.000,00", "Rp8.000,00", "Rp9.000,00", "Rp10.000,00", "Rp12.000,00"],
        correctIndex: 2,
        explanation:
          "Misalkan buku = b dan pensil = p. 2b + p = 23.000 dan b + p = 14.000. Kurangkan: b = 9.000, sehingga harga 1 buku Rp9.000.",
      },
      {
        id: "pm-4-2",
        prompt:
          "Jumlah dua bilangan adalah 27 dan selisihnya adalah 7. Bilangan yang lebih besar adalah...",
        options: ["10", "13", "15", "17", "20"],
        correctIndex: 3,
        explanation:
          "Misalkan bilangan x dan y dengan x + y = 27 dan x - y = 7. Menjumlahkan kedua persamaan: 2x = 34, sehingga x = 17.",
      },
    ],
  },
  {
    summary:
      "Optimasi dan pertidaksamaan linear digunakan untuk mencari nilai terbesar atau terkecil yang memenuhi batasan nyata seperti anggaran atau daya tampung.",
    keyPoints: [
      "Ubah kalimat batasan menjadi pertidaksamaan ('tidak lebih dari', 'paling banyak', 'minimal').",
      "Hitung sisa anggaran atau kapasitas setelah kebutuhan wajib dipenuhi.",
      "Pastikan jawaban berupa bilangan bulat yang masuk akal untuk konteksnya.",
    ],
    commonTrap:
      "Mengabaikan batasan lain (misalnya jumlah minimal barang) atau membulatkan ke atas padahal nilai maksimum diminta.",
    questions: [
      {
        id: "pm-5-1",
        passage:
          "Seorang siswa memiliki uang Rp50.000,00. Ia membeli 4 buku tulis seharga Rp8.000,00 per buku. Sisa uangnya akan digunakan untuk membeli pulpen seharga Rp3.000,00 per buah.",
        prompt: "Paling banyak pulpen yang dapat dibeli siswa tersebut adalah...",
        options: ["4 buah", "5 buah", "6 buah", "7 buah", "8 buah"],
        correctIndex: 2,
        explanation:
          "Biaya 4 buku = 4 × Rp8.000 = Rp32.000. Sisa uang = Rp50.000 - Rp32.000 = Rp18.000. Banyak pulpen maksimum = Rp18.000 ÷ Rp3.000 = 6 buah.",
      },
      {
        id: "pm-5-2",
        passage:
          "Sebuah persegi panjang memiliki keliling tidak lebih dari 36 cm. Panjangnya 10 cm.",
        prompt: "Lebar maksimum persegi panjang tersebut adalah...",
        options: ["6 cm", "7 cm", "8 cm", "9 cm", "10 cm"],
        correctIndex: 2,
        explanation:
          "Keliling = 2(p + l) ≤ 36, sehingga p + l ≤ 18. Dengan p = 10 cm, diperoleh l ≤ 8 cm. Lebar maksimum 8 cm.",
      },
    ],
  },
  {
    summary:
      "Pemodelan fungsi linear dan kuadrat menerjemahkan situasi nyata menjadi fungsi, lalu menafsirkan nilai atau titik pentingnya.",
    keyPoints: [
      "Fungsi linear memiliki laju perubahan tetap; bentuknya y = mx + c.",
      "Titik puncak fungsi kuadrat f(x) = ax² + bx + c berada pada x = -b/(2a).",
      "Periksa apakah nilai yang diperoleh masuk akal dalam konteks soal.",
    ],
    commonTrap:
      "Menganggap laju tetap pada semua soal cerita, atau salah menghitung tanda pada rumus titik puncak.",
    questions: [
      {
        id: "pm-6-1",
        passage:
          "Tarif taksi adalah Rp8.000,00 untuk pembukaan ditambah Rp4.000,00 untuk setiap kilometer perjalanan.",
        prompt: "Biaya perjalanan sejauh 12 km adalah...",
        options: ["Rp44.000,00", "Rp48.000,00", "Rp52.000,00", "Rp56.000,00", "Rp60.000,00"],
        correctIndex: 3,
        explanation:
          "Biaya = 8.000 + 4.000 × 12 = 8.000 + 48.000 = Rp56.000.",
      },
      {
        id: "pm-6-2",
        passage:
          "Tinggi sebuah bola yang dilempar ke atas setelah t detik dinyatakan dengan h(t) = 20t - 5t² meter.",
        prompt: "Tinggi maksimum bola tersebut adalah...",
        options: ["10 meter", "15 meter", "20 meter", "25 meter", "40 meter"],
        correctIndex: 2,
        explanation:
          "Titik puncak terjadi pada t = -b/(2a) = -20/(2 × -5) = 2 detik. Tinggi maksimum h(2) = 20(2) - 5(2²) = 40 - 20 = 20 meter.",
      },
    ],
  },
  {
    summary:
      "Soal kecepatan, jarak, dan waktu menuntut konsistensi satuan serta pemahaman gerak saling mendekat dan menyusul.",
    keyPoints: [
      "Gunakan hubungan jarak = kecepatan × waktu dengan satuan yang seragam.",
      "Berpapasan: jumlahkan kecepatan bila bergerak saling mendekat.",
      "Menyusul: kurangkan kecepatan untuk mendapat kecepatan relatif.",
    ],
    commonTrap:
      "Mencampur satuan km/jam dengan menit, atau menjumlahkan kecepatan padahal kendaraan bergerak searah (menyusul).",
    questions: [
      {
        id: "pm-7-1",
        passage:
          "Kota A dan Kota B berjarak 240 km. Mobil pertama berangkat dari Kota A pukul 08.00 menuju Kota B dengan kecepatan rata-rata 50 km/jam. Mobil kedua berangkat dari Kota B pada waktu yang sama menuju Kota A dengan kecepatan rata-rata 70 km/jam.",
        prompt: "Kedua mobil akan berpapasan pada pukul...",
        options: ["09.30", "09.45", "10.00", "10.15", "10.30"],
        correctIndex: 2,
        explanation:
          "Karena bergerak saling mendekat, kecepatan relatif = 50 + 70 = 120 km/jam. Waktu bertemu = 240 ÷ 120 = 2 jam setelah pukul 08.00, yaitu pukul 10.00.",
      },
      {
        id: "pm-7-2",
        passage:
          "Rina berjalan kaki dengan kecepatan 4 km/jam. Dua jam kemudian, Budi berangkat dari titik yang sama dengan sepeda berkecepatan 12 km/jam untuk menyusul Rina.",
        prompt: "Waktu yang dibutuhkan Budi untuk menyusul Rina adalah...",
        options: ["30 menit", "45 menit", "1 jam", "1,5 jam", "2 jam"],
        correctIndex: 2,
        explanation:
          "Selama 2 jam Rina sudah menempuh 2 × 4 = 8 km. Kecepatan relatif Budi terhadap Rina = 12 - 4 = 8 km/jam. Waktu menyusul = 8 ÷ 8 = 1 jam.",
      },
    ],
  },
  {
    summary:
      "Debit, volume pengisian, dan laju pekerjaan bersama menggunakan prinsip laju: jumlah laju masing-masing pelaku dijumlahkan bila bekerja bersama.",
    keyPoints: [
      "Debit = volume ÷ waktu; satuan volume dan waktu harus konsisten.",
      "Bila dua pompa bekerja bersama, jumlahkan debitnya.",
      "Untuk laju pekerjaan, jumlahkan laju per hari (1/waktu) lalu balikkan hasilnya.",
    ],
    commonTrap:
      "Menjumlahkan waktu penyelesaian (20 + 30 menit) alih-alih menjumlahkan laju per menit.",
    questions: [
      {
        id: "pm-8-1",
        passage:
          "Pompa A mampu mengisi penuh tangki berkapasitas 1.200 liter dalam 20 menit. Pompa B mampu mengisi penuh tangki yang sama dalam 30 menit.",
        prompt:
          "Jika kedua pompa dinyalakan bersamaan dari keadaan tangki kosong, waktu yang dibutuhkan hingga tangki penuh adalah...",
        options: ["10 menit", "12 menit", "15 menit", "24 menit", "25 menit"],
        correctIndex: 1,
        explanation:
          "Debit A = 1.200 ÷ 20 = 60 liter/menit. Debit B = 1.200 ÷ 30 = 40 liter/menit. Debit gabungan = 100 liter/menit, sehingga waktu = 1.200 ÷ 100 = 12 menit.",
      },
      {
        id: "pm-8-2",
        passage:
          "Andi dapat menyelesaikan suatu pekerjaan dalam 6 hari, sedangkan Budi dapat menyelesaikannya dalam 12 hari jika bekerja sendiri.",
        prompt: "Jika keduanya bekerja bersama, pekerjaan tersebut selesai dalam waktu...",
        options: ["2 hari", "3 hari", "4 hari", "6 hari", "9 hari"],
        correctIndex: 2,
        explanation:
          "Laju Andi = 1/6 pekerjaan per hari dan laju Budi = 1/12. Laju gabungan = 1/6 + 1/12 = 3/12 = 1/4, sehingga pekerjaan selesai dalam 4 hari.",
      },
    ],
  },
  {
    summary:
      "Pertumbuhan dan peluruhan dapat dimodelkan dengan barisan atau deret geometri dengan rasio lebih dari 1 (tumbuh) atau antara 0 dan 1 (meluruh).",
    keyPoints: [
      "Pertumbuhan berlipat ganda: jumlah akhir = awal × rasio^banyak periode.",
      "Peluruhan bertahap: kalikan dengan faktor (1 - persentase) setiap periode.",
      "Hitung banyak periode dengan membagi total waktu dengan durasi satu periode.",
    ],
    commonTrap:
      "Mengalikan pertumbuhan secara linear (awal + kenaikan tetap) padahal pertumbuhannya berlipat ganda.",
    questions: [
      {
        id: "pm-9-1",
        passage:
          "Populasi bakteri bertambah menjadi dua kali lipat setiap 3 jam. Mula-mula terdapat 100 bakteri.",
        prompt: "Jumlah bakteri setelah 12 jam adalah...",
        options: ["400 bakteri", "800 bakteri", "1.200 bakteri", "1.600 bakteri", "3.200 bakteri"],
        correctIndex: 3,
        explanation:
          "Dalam 12 jam terjadi 12 ÷ 3 = 4 kali penggandaan. Jumlah akhir = 100 × 2⁴ = 100 × 16 = 1.600 bakteri.",
      },
      {
        id: "pm-9-2",
        passage:
          "Harga sebuah barang turun 10% setiap tahun dari harga awal Rp2.000.000,00.",
        prompt: "Harga barang tersebut setelah 2 tahun adalah...",
        options: ["Rp1.600.000,00", "Rp1.620.000,00", "Rp1.680.000,00", "Rp1.700.000,00", "Rp1.800.000,00"],
        correctIndex: 1,
        explanation:
          "Setiap tahun harga menjadi 90% dari tahun sebelumnya. Harga akhir = Rp2.000.000 × 0,9² = Rp2.000.000 × 0,81 = Rp1.620.000.",
      },
    ],
  },
  {
    summary:
      "Pengukuran luas, keliling, dan jarak pada objek sehari-hari menuntut pemilihan rumus yang tepat dan konversi satuan yang konsisten.",
    keyPoints: [
      "Keliling persegi panjang = 2(p + l); luas = p × l.",
      "Selalu samakan satuan sebelum menghitung luas atau jumlah bahan.",
      "Periksa apakah jawaban masuk akal terhadap ukuran objek nyata.",
    ],
    commonTrap:
      "Menghitung luas dengan mencampur satuan meter dan sentimeter, atau tertukar antara rumus keliling dan luas.",
    questions: [
      {
        id: "pm-10-1",
        passage:
          "Sebuah kebun berbentuk persegi panjang memiliki panjang 15 m dan lebar 10 m. Kebun tersebut akan dipagari di sepanjang kelilingnya.",
        prompt: "Panjang pagar yang dibutuhkan adalah...",
        options: ["25 m", "40 m", "50 m", "60 m", "150 m"],
        correctIndex: 2,
        explanation:
          "Keliling persegi panjang = 2 × (15 + 10) = 2 × 25 = 50 m. Angka 150 m adalah luas kebun, bukan kelilingnya.",
      },
      {
        id: "pm-10-2",
        passage:
          "Lantai kamar berukuran 4 m × 3 m akan dilapisi ubin berukuran 40 cm × 40 cm.",
        prompt: "Banyak ubin yang diperlukan untuk menutupi seluruh lantai adalah...",
        options: ["60 ubin", "70 ubin", "75 ubin", "80 ubin", "90 ubin"],
        correctIndex: 2,
        explanation:
          "Luas lantai = 4 × 3 = 12 m² = 120.000 cm². Luas satu ubin = 40 × 40 = 1.600 cm². Banyak ubin = 120.000 ÷ 1.600 = 75 ubin.",
      },
    ],
  },
  {
    summary:
      "Volume dan luas permukaan bangun ruang digunakan untuk menghitung kapasitas wadah atau bahan kemasan.",
    keyPoints: [
      "Volume balok = p × l × t; volume tabung = πr²t.",
      "1 dm³ = 1 liter dan 1 cm³ = 1 mililiter (mL).",
      "Perhatikan apakah soal meminta volume atau luas permukaan sebelum menghitung.",
    ],
    commonTrap:
      "Menjawab dengan luas permukaan ketika soal menanyakan kapasitas volume, atau lupa mengubah cm³ ke liter.",
    questions: [
      {
        id: "pm-11-1",
        passage:
          "Sebuah kardus berbentuk balok berukuran panjang 40 cm, lebar 30 cm, dan tinggi 20 cm.",
        prompt: "Volume kardus tersebut adalah...",
        options: ["12 liter", "18 liter", "24 liter", "30 liter", "36 liter"],
        correctIndex: 2,
        explanation:
          "Volume = 40 × 30 × 20 = 24.000 cm³. Karena 1.000 cm³ = 1 liter, volumenya 24 liter.",
      },
      {
        id: "pm-11-2",
        passage:
          "Sebuah tabung air memiliki jari-jari 7 cm dan tinggi 20 cm. Gunakan π = 22/7.",
        prompt: "Volume tabung tersebut adalah...",
        options: ["1.540 cm³", "2.464 cm³", "3.080 cm³", "4.312 cm³", "6.160 cm³"],
        correctIndex: 2,
        explanation:
          "Volume tabung = πr²t = (22/7) × 7² × 20 = 22 × 7 × 20 = 3.080 cm³.",
      },
    ],
  },
  {
    summary:
      "Trigonometri dasar membantu menghitung tinggi atau jarak yang sulit diukur langsung melalui perbandingan sinus, kosinus, dan tangen.",
    keyPoints: [
      "sin θ = sisi depan / sisi miring; cos θ = sisi samping / sisi miring; tan θ = sisi depan / sisi samping.",
      "Pada sudut 45°, tan 45° = 1 sehingga tinggi = jarak mendatar.",
      "Pada sudut 30° dan 60°, ingat sin 30° = 1/2 dan sin 60° = √3/2.",
    ],
    commonTrap:
      "Tertukar antara sisi depan dan sisi miring, atau memakai sudut yang salah dalam perbandingan trigonometri.",
    questions: [
      {
        id: "pm-12-1",
        passage:
          "Sebuah tiang bendera diamati dari titik di tanah yang berjarak 12 m dari kaki tiang. Sudut elevasi ke puncak tiang adalah 45°.",
        prompt: "Tinggi tiang bendera tersebut adalah...",
        options: ["6 m", "8 m", "10 m", "12 m", "14 m"],
        correctIndex: 3,
        explanation:
          "tan 45° = tinggi / jarak mendatar = 1, sehingga tinggi tiang = 12 × 1 = 12 m.",
      },
      {
        id: "pm-12-2",
        passage:
          "Sebuah tangga sepanjang 5 m bersandar pada dinding dan membentuk sudut 60° dengan permukaan tanah.",
        prompt: "Tinggi ujung atas tangga dari tanah adalah sekitar...",
        options: ["2,5 m", "4,33 m", "5 m", "7,07 m", "8,66 m"],
        correctIndex: 1,
        explanation:
          "Tinggi ujung tangga = sisi depan sudut 60° = 5 × sin 60° = 5 × (√3/2) ≈ 5 × 0,866 = 4,33 m.",
      },
    ],
  },
  {
    summary:
      "Membaca data pada tabel, diagram batang, garis, atau lingkaran menuntut ketelitian menghitung selisih, total, dan bagian dari keseluruhan.",
    keyPoints: [
      "Pada diagram lingkaran, satu putaran penuh = 360° mewakili seluruh data.",
      "Nilai suatu bagian = (sudut bagian / 360°) × total data.",
      "Untuk tren, periksa perubahan antarbulan atau antarperiode, bukan hanya angka terbesar.",
    ],
    commonTrap:
      "Mengira nilai terbesar selalu berarti kenaikan terbesar, atau lupa bahwa sudut diagram lingkaran mewakili proporsi terhadap 360°.",
    questions: [
      {
        id: "pm-13-1",
        passage:
          "Tabel penjualan suatu produk (dalam unit): Januari 100, Februari 130, Maret 120, April 170.",
        prompt: "Kenaikan penjualan terbesar antarbulan terjadi pada periode...",
        options: [
          "Januari–Februari",
          "Februari–Maret",
          "Maret–April",
          "Januari–Maret",
          "Tidak ada kenaikan",
        ],
        correctIndex: 2,
        explanation:
          "Perubahan: Jan–Feb +30, Feb–Mar -10, Mar–Apr +50. Kenaikan terbesar adalah +50 unit pada Maret–April.",
      },
      {
        id: "pm-13-2",
        passage:
          "Diagram lingkaran menunjukkan pilihan kegiatan dari 180 responden: olahraga 90°, musik 120°, membaca 60°, dan lainnya 90°.",
        prompt: "Banyak responden yang memilih kegiatan membaca adalah...",
        options: ["20 responden", "25 responden", "30 responden", "36 responden", "45 responden"],
        correctIndex: 2,
        explanation:
          "Bagian membaca = 60°/360° = 1/6 dari total. Banyak responden = 1/6 × 180 = 30 responden.",
      },
    ],
  },
  {
    summary:
      "Rata-rata gabungan dan perubahan data statistik menguji pengaruh penambahan, pengurangan, atau perubahan nilai terhadap ukuran pemusatan.",
    keyPoints: [
      "Jumlah data = rata-rata × banyak data.",
      "Rata-rata baru = (jumlah lama ± jumlah perubahan) ÷ banyak data baru.",
      "Periksa kembali banyak data setelah ada penambahan atau pengurangan.",
    ],
    commonTrap:
      "Lupa mengubah banyak data (n) saat menghitung rata-rata baru, atau salah menghitung selisih jumlah nilai.",
    questions: [
      {
        id: "pm-14-1",
        passage:
          "Rata-rata nilai 20 siswa kelas A adalah 70, sedangkan rata-rata nilai 30 siswa kelas B adalah 85.",
        prompt: "Rata-rata nilai gabungan seluruh siswa kedua kelas tersebut adalah...",
        options: ["76", "77", "78", "79", "80"],
        correctIndex: 3,
        explanation:
          "Jumlah nilai kelas A = 20 × 70 = 1.400. Jumlah nilai kelas B = 30 × 85 = 2.550. Total nilai = 3.950 untuk 50 siswa, sehingga rata-rata gabungan = 3.950 ÷ 50 = 79.",
      },
      {
        id: "pm-14-2",
        passage:
          "Rata-rata dari 5 data adalah 12. Sebuah data baru bernilai 24 ditambahkan ke dalam kumpulan data tersebut.",
        prompt: "Rata-rata data setelah penambahan adalah...",
        options: ["12,5", "13", "13,5", "14", "15"],
        correctIndex: 3,
        explanation:
          "Jumlah 5 data = 5 × 12 = 60. Setelah ditambah 24, jumlahnya menjadi 84 dengan banyak data 6. Rata-rata baru = 84 ÷ 6 = 14.",
      },
    ],
  },
  {
    summary:
      "Peluang, frekuensi harapan, dan kombinatorika dalam kasus nyata menghubungkan banyak cara kejadian dengan ruang sampel atau banyak percobaan.",
    keyPoints: [
      "Peluang kejadian = banyak kejadian yang diharapkan ÷ banyak ruang sampel.",
      "Frekuensi harapan = peluang × banyak percobaan.",
      "Kombinasi dipakai bila urutan tidak diperhatikan: C(n, r) = n! / (r!(n-r)!).",
    ],
    commonTrap:
      "Menggunakan permutasi untuk pemilihan yang tidak memperhatikan urutan, atau menghitung peluang tanpa memeriksa seluruh ruang sampel.",
    questions: [
      {
        id: "pm-15-1",
        passage: "Sebuah dadu setimbang dilempar sebanyak 120 kali.",
        prompt: "Frekuensi harapan muncul mata dadu prima adalah...",
        options: ["20 kali", "30 kali", "40 kali", "60 kali", "80 kali"],
        correctIndex: 3,
        explanation:
          "Mata dadu prima adalah 2, 3, dan 5 (3 dari 6 sisi), sehingga peluangnya 3/6 = 1/2. Frekuensi harapan = 1/2 × 120 = 60 kali.",
      },
      {
        id: "pm-15-2",
        passage:
          "Dari 5 siswa akan dipilih 2 siswa untuk mewakili sekolah dalam lomba cerdas cermat.",
        prompt: "Banyak cara memilih kedua siswa tersebut adalah...",
        options: ["5 cara", "10 cara", "15 cara", "20 cara", "30 cara"],
        correctIndex: 1,
        explanation:
          "Urutan pemilihan tidak diperhatikan, sehingga memakai kombinasi C(5, 2) = (5 × 4) / 2 = 10 cara.",
      },
    ],
  },
]
