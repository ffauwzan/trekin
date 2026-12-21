import type { TopicStudyContent } from "./types"

export const PK_FIRST_HALF: TopicStudyContent[] = [
  {
    summary:
      "Operasi hitung bilangan bulat, pecahan, dan desimal menuntut ketelitian urutan operasi serta kesamaan bentuk bilangan.",
    keyPoints: [
      "Kerjakan operasi perkalian dan pembagian sebelum penjumlahan dan pengurangan.",
      "Samakan bentuk bilangan (pecahan, desimal, atau persen) sebelum menghitung.",
      "Perhatikan tanda negatif, terutama pada perkalian dan pembagian.",
    ],
    commonTrap:
      "Mengabaikan aturan urutan operasi atau salah mengubah persen dan desimal ke bentuk pecahan.",
    questions: [
      {
        id: "pk-0-1",
        prompt: "Hasil dari 3/4 + 0,5 - 25% adalah...",
        options: ["0,75", "0,9", "1", "1,25", "1,5"],
        correctIndex: 2,
        explanation:
          "Ubah ke desimal: 3/4 = 0,75 dan 25% = 0,25. Maka 0,75 + 0,5 - 0,25 = 1.",
      },
      {
        id: "pk-0-2",
        prompt: "Hasil dari (-12) × 5 + 36 ÷ (-4) adalah...",
        options: ["-69", "-60", "-51", "51", "69"],
        correctIndex: 0,
        explanation:
          "Kerjakan perkalian dan pembagian lebih dulu: (-12) × 5 = -60 dan 36 ÷ (-4) = -9. Jadi -60 + (-9) = -69.",
      },
    ],
  },
  {
    summary:
      "Sifat bilangan, faktor, kelipatan, dan keterbagian mencakup paritas, FPB, KPK, bilangan prima, dan pembagian bersisa.",
    keyPoints: [
      "Uji sifat paritas dengan mensubstitusi bilangan kecil yang memenuhi syarat.",
      "FPB adalah hasil kali faktor prima bersama dengan pangkat terkecil; KPK memakai pangkat terbesar.",
      "Bilangan yang habis membagi a dan b juga habis membagi a ± b.",
    ],
    commonTrap:
      "Tertukar antara FPB dan KPK, atau lupa memeriksa syarat bilangan positif/genap pada soal optimasi.",
    questions: [
      {
        id: "pk-1-1",
        prompt:
          "Diketahui x dan y adalah bilangan bulat positif dengan 3x + 2y = 24. Jika x adalah bilangan genap, berapakah nilai maksimum dari x · y?",
        options: ["18", "20", "24", "27", "30"],
        correctIndex: 2,
        explanation:
          "Karena x genap positif dan 3x < 24, nilai x yang mungkin adalah 2, 4, atau 6. Untuk x = 2, y = 9 sehingga xy = 18; x = 4, y = 6 sehingga xy = 24; x = 6, y = 3 sehingga xy = 18. Nilai maksimum 24.",
      },
      {
        id: "pk-1-2",
        prompt: "FPB dan KPK dari 24 dan 36 berturut-turut adalah...",
        options: ["6 dan 72", "12 dan 72", "12 dan 108", "6 dan 108", "18 dan 72"],
        correctIndex: 1,
        explanation:
          "24 = 2³ × 3 dan 36 = 2² × 3². FPB = 2² × 3 = 12, sedangkan KPK = 2³ × 3² = 72.",
      },
    ],
  },
  {
    summary:
      "Operasi bentuk aljabar dan pemfaktoran menguji kemampuan mengalikan, menyederhanakan, dan memfaktorkan ekspresi aljabar.",
    keyPoints: [
      "Gunakan sifat distributif saat mengalikan dua binomial: (a + b)(c + d) = ac + ad + bc + bd.",
      "Faktorkan x² + bx + c dengan mencari dua bilangan yang jumlahnya b dan hasil kalinya c.",
      "Selisih kuadrat: a² - b² = (a - b)(a + b).",
    ],
    commonTrap:
      "Lupa mengalikan semua suku saat menjabarkan perkalian binomial atau salah tanda pada faktor.",
    questions: [
      {
        id: "pk-2-1",
        prompt: "Hasil dari (2x - 3)(x + 5) adalah...",
        options: ["2x² + 7x - 15", "2x² - 7x - 15", "2x² + 13x - 15", "2x² + 7x + 15", "2x² - 13x - 15"],
        correctIndex: 0,
        explanation:
          "(2x)(x) + (2x)(5) + (-3)(x) + (-3)(5) = 2x² + 10x - 3x - 15 = 2x² + 7x - 15.",
      },
      {
        id: "pk-2-2",
        prompt: "Faktor dari x² - 5x + 6 adalah...",
        options: ["(x + 2)(x + 3)", "(x - 2)(x - 3)", "(x - 1)(x - 6)", "(x + 1)(x - 6)", "(x - 2)(x + 3)"],
        correctIndex: 1,
        explanation:
          "Cari dua bilangan yang jumlahnya -5 dan hasil kalinya 6, yaitu -2 dan -3. Jadi faktornya (x - 2)(x - 3).",
      },
    ],
  },
  {
    summary:
      "Persamaan dan pertidaksamaan linear satu variabel diselesaikan dengan menjaga keseimbangan kedua ruas.",
    keyPoints: [
      "Sederhanakan kedua ruas terlebih dahulu, lalu kumpulkan variabel di satu ruas.",
      "Saat mengalikan atau membagi pertidaksamaan dengan bilangan negatif, tanda pertidaksamaan dibalik.",
      "Periksa jawaban dengan mensubstitusi kembali ke persamaan atau pertidaksamaan awal.",
    ],
    commonTrap:
      "Lupa membalik tanda pertidaksamaan saat mengalikan atau membagi kedua ruas dengan bilangan negatif.",
    questions: [
      {
        id: "pk-3-1",
        prompt: "Jika 3(x - 2) = 2x + 5, nilai x adalah...",
        options: ["1", "7", "11", "13", "17"],
        correctIndex: 2,
        explanation:
          "3x - 6 = 2x + 5, sehingga 3x - 2x = 5 + 6 dan x = 11.",
      },
      {
        id: "pk-3-2",
        prompt: "Nilai x yang memenuhi pertidaksamaan 2x - 7 < 5 adalah...",
        options: ["x < 6", "x > 6", "x < 1", "x > 1", "x ≤ 6"],
        correctIndex: 0,
        explanation:
          "2x - 7 < 5 berarti 2x < 12, sehingga x < 6. Karena membagi dengan bilangan positif, tanda pertidaksamaan tidak berubah.",
      },
    ],
  },
  {
    summary:
      "Pertidaksamaan kuadrat, pecahan, dan nilai mutlak menuntut penentuan interval penyelesaian dengan memperhatikan titik kritis dan syarat penyebut.",
    keyPoints: [
      "Pertidaksamaan kuadrat: faktorkan, tentukan titik kritis, lalu uji tanda pada interval.",
      "Nilai mutlak |ax + b| = c memiliki dua kemungkinan: ax + b = c atau ax + b = -c.",
      "Pada pertidaksamaan pecahan, penyebut tidak boleh nol dan tanda berubah di titik kritis.",
    ],
    commonTrap:
      "Lupa bahwa |ax + b| = c dapat menghasilkan dua nilai, atau mengabaikan syarat penyebut tidak sama dengan nol.",
    questions: [
      {
        id: "pk-4-1",
        prompt: "Himpunan penyelesaian dari x² - x - 6 ≤ 0 adalah...",
        options: ["x ≤ -2 atau x ≥ 3", "-2 ≤ x ≤ 3", "-3 ≤ x ≤ 2", "x < -2 atau x > 3", "-2 < x < 3"],
        correctIndex: 1,
        explanation:
          "x² - x - 6 = (x - 3)(x + 2). Titik kritisnya x = -2 dan x = 3. Karena parabola terbuka ke atas dan tanda ≤ 0, penyelesaiannya adalah interval antara akar: -2 ≤ x ≤ 3.",
      },
      {
        id: "pk-4-2",
        prompt: "Nilai x yang memenuhi |2x - 5| = 9 adalah...",
        options: ["-7 atau 2", "-2 atau 7", "-7 atau -2", "2 atau 7", "hanya 7"],
        correctIndex: 1,
        explanation:
          "2x - 5 = 9 memberi x = 7, sedangkan 2x - 5 = -9 memberi x = -2. Jadi penyelesaiannya x = -2 atau x = 7.",
      },
    ],
  },
  {
    summary:
      "Sifat eksponen dan persamaan eksponen menguji manipulasi pangkat dan penyamaan basis untuk menentukan nilai variabel.",
    keyPoints: [
      "a^m · a^n = a^(m+n), a^m / a^n = a^(m-n), dan (a^m)^n = a^(mn).",
      "a^(-n) = 1/a^n dan a^0 = 1 untuk a ≠ 0.",
      "Untuk menyelesaikan a^f(x) = a^g(x), samakan basis lalu selesaikan f(x) = g(x).",
    ],
    commonTrap:
      "Menjumlahkan pangkat saat basis dikalikan, atau lupa bahwa pangkat negatif berarti kebalikan.",
    questions: [
      {
        id: "pk-5-1",
        prompt: "Jika 2^(a+1) = 12 dan 2^b = 3, maka nilai dari 2^(a - b + 2) adalah...",
        options: ["4", "6", "8", "12", "16"],
        correctIndex: 2,
        explanation:
          "Dari 2^(a+1) = 12 diperoleh 2^a = 6. Maka 2^(a - b + 2) = (2^a × 2²) / 2^b = (6 × 4) / 3 = 8.",
      },
      {
        id: "pk-5-2",
        prompt: "Nilai x yang memenuhi persamaan 3^(x+1) = 27 adalah...",
        options: ["1", "2", "3", "4", "9"],
        correctIndex: 1,
        explanation:
          "27 = 3³, sehingga 3^(x+1) = 3³. Samakan pangkat: x + 1 = 3, maka x = 2.",
      },
    ],
  },
  {
    summary:
      "Operasi bentuk akar dan merasionalkan penyebut menguji penyederhanaan akar serta penghilangan akar pada penyebut pecahan.",
    keyPoints: [
      "√(a²b) = a√b untuk a ≥ 0, sehingga akar dapat disederhanakan.",
      "Hanya akar sejenis yang dapat dijumlahkan atau dikurangkan, misalnya 5√2 + 3√2 = 8√2.",
      "Merasionalkan penyebut: kalikan pembilang dan penyebut dengan akar yang sama atau sekawannya.",
    ],
    commonTrap:
      "Menjumlahkan akar yang tidak sejenis, misalnya menganggap √2 + √3 = √5.",
    questions: [
      {
        id: "pk-6-1",
        prompt: "Bentuk sederhana dari √50 + √18 - √8 adalah...",
        options: ["4√2", "6√2", "8√2", "10√2", "12√2"],
        correctIndex: 1,
        explanation:
          "√50 = 5√2, √18 = 3√2, dan √8 = 2√2. Jadi 5√2 + 3√2 - 2√2 = 6√2.",
      },
      {
        id: "pk-6-2",
        prompt: "Bentuk rasional dari 6/√3 adalah...",
        options: ["2√3", "3√3", "6√3", "2", "4√3"],
        correctIndex: 0,
        explanation:
          "Kalikan pembilang dan penyebut dengan √3: (6√3) / 3 = 2√3.",
      },
    ],
  },
  {
    summary:
      "Sifat dasar dan persamaan logaritma menggunakan hubungan log_a b = c yang setara dengan a^c = b.",
    keyPoints: [
      "log_a (mn) = log_a m + log_a n dan log_a (m/n) = log_a m - log_a n.",
      "log_a b^c = c · log_a b.",
      "Jika log_a x = c, maka x = a^c.",
    ],
    commonTrap:
      "Menganggap log(a + b) = log a + log b, padahal sifat penjumlahan berlaku untuk log dari hasil kali.",
    questions: [
      {
        id: "pk-7-1",
        prompt: "Nilai dari log₂ 8 + log₂ 4 adalah...",
        options: ["2", "3", "5", "7", "12"],
        correctIndex: 2,
        explanation:
          "log₂ 8 = 3 karena 2³ = 8, dan log₂ 4 = 2 karena 2² = 4. Jadi 3 + 2 = 5.",
      },
      {
        id: "pk-7-2",
        prompt: "Jika log₃ x = 2, nilai x adalah...",
        options: ["6", "8", "9", "12", "27"],
        correctIndex: 2,
        explanation:
          "log₃ x = 2 berarti x = 3² = 9.",
      },
    ],
  },
  {
    summary:
      "Relasi dan fungsi membahas pemetaan dari domain ke kodomain, termasuk penentuan domain dan range.",
    keyPoints: [
      "Fungsi memetakan setiap anggota domain ke tepat satu anggota kodomain.",
      "Nilai fungsi f(a) diperoleh dengan mensubstitusi x = a ke rumus fungsi.",
      "Domain fungsi pecahan mengecualikan nilai x yang membuat penyebut nol.",
    ],
    commonTrap:
      "Menyamakan domain dengan kodomain, atau melupakan syarat penyebut tidak nol pada fungsi pecahan.",
    questions: [
      {
        id: "pk-8-1",
        prompt: "Diketahui f(x) = 2x - 5. Nilai f(4) adalah...",
        options: ["-3", "1", "3", "8", "13"],
        correctIndex: 2,
        explanation:
          "Substitusi x = 4: f(4) = 2(4) - 5 = 8 - 5 = 3.",
      },
      {
        id: "pk-8-2",
        prompt: "Domain fungsi f(x) = 1/(x - 3) adalah...",
        options: ["{x | x ≠ 3}", "{x | x ≠ -3}", "{x | x > 3}", "{x | x ≥ 3}", "seluruh bilangan real"],
        correctIndex: 0,
        explanation:
          "Penyebut tidak boleh nol, sehingga x - 3 ≠ 0 dan x ≠ 3. Domainnya semua bilangan real kecuali 3.",
      },
    ],
  },
  {
    summary:
      "Komposisi dan invers fungsi menguji pemahaman bahwa (f ∘ g)(x) = f(g(x)) dan f⁻¹ membalik pemetaan f.",
    keyPoints: [
      "Kerjakan fungsi yang paling dekat dengan x terlebih dahulu pada komposisi (f ∘ g)(x).",
      "Untuk mencari f⁻¹(x), tulis y = f(x), tukar x dan y, lalu selesaikan untuk y.",
      "Grafik f dan f⁻¹ simetris terhadap garis y = x.",
    ],
    commonTrap:
      "Menganggap (f ∘ g)(x) sama dengan f(x) × g(x), atau menghitung urutan komposisi secara terbalik.",
    questions: [
      {
        id: "pk-9-1",
        prompt: "Diketahui f(x) = 2x - 3 dan g(x) = x² + 1. Nilai dari (f ∘ g)(2) adalah...",
        options: ["2", "5", "7", "9", "11"],
        correctIndex: 2,
        explanation:
          "Hitung g(2) terlebih dahulu: g(2) = 2² + 1 = 5. Kemudian f(5) = 2(5) - 3 = 7.",
      },
      {
        id: "pk-9-2",
        prompt: "Diketahui f(x) = 3x + 6. Invers fungsi f⁻¹(x) adalah...",
        options: ["(x - 6)/3", "(x + 6)/3", "3x - 6", "(6 - x)/3", "(x - 3)/6"],
        correctIndex: 0,
        explanation:
          "Misalkan y = 3x + 6. Tukar x dan y: x = 3y + 6, maka 3y = x - 6 dan y = (x - 6)/3. Jadi f⁻¹(x) = (x - 6)/3.",
      },
    ],
  },
  {
    summary:
      "Akar-akar dan diskriminan persamaan kuadrat menentukan sifat akar serta hubungan jumlah dan hasil kali akar.",
    keyPoints: [
      "Untuk ax² + bx + c = 0, diskriminan D = b² - 4ac.",
      "D > 0: dua akar real berbeda; D = 0: akar kembar; D < 0: tidak memiliki akar real.",
      "Jumlah akar = -b/a dan hasil kali akar = c/a.",
    ],
    commonTrap:
      "Salah menghitung tanda pada rumus diskriminan, terutama ketika b atau c negatif.",
    questions: [
      {
        id: "pk-10-1",
        prompt: "Persamaan x² - 7x + 12 = 0 memiliki akar-akar...",
        options: ["2 dan 6", "3 dan 4", "-3 dan -4", "1 dan 12", "-2 dan -6"],
        correctIndex: 1,
        explanation:
          "Faktorkan: (x - 3)(x - 4) = 0, sehingga akar-akarnya x = 3 dan x = 4. Jumlahnya 7 dan hasil kalinya 12, sesuai persamaan.",
      },
      {
        id: "pk-10-2",
        prompt: "Nilai diskriminan dari persamaan 2x² - 3x - 5 = 0 adalah...",
        options: ["19", "31", "40", "49", "61"],
        correctIndex: 3,
        explanation:
          "D = b² - 4ac = (-3)² - 4(2)(-5) = 9 + 40 = 49.",
      },
    ],
  },
  {
    summary:
      "Grafik fungsi kuadrat berbentuk parabola dengan titik puncak di x = -b/(2a) dan sumbu simetri yang membagi grafik menjadi dua bagian cermin.",
    keyPoints: [
      "Jika a > 0 parabola terbuka ke atas dan titik puncaknya minimum; jika a < 0 terbuka ke bawah dan puncaknya maksimum.",
      "Titik puncak: x_p = -b/(2a), lalu substitusi untuk mendapat y_p.",
      "Titik potong sumbu x diperoleh dengan menyelesaikan f(x) = 0.",
    ],
    commonTrap:
      "Salah tanda saat menghitung x = -b/(2a), atau mengira titik puncak selalu berada di sumbu y.",
    questions: [
      {
        id: "pk-11-1",
        prompt: "Titik puncak fungsi f(x) = x² - 4x + 7 adalah...",
        options: ["(2, 3)", "(-2, 3)", "(2, 7)", "(4, 7)", "(-2, 11)"],
        correctIndex: 0,
        explanation:
          "x_p = -(-4)/(2 × 1) = 2. Substitusi x = 2: f(2) = 4 - 8 + 7 = 3. Jadi titik puncaknya (2, 3).",
      },
      {
        id: "pk-11-2",
        prompt: "Grafik fungsi f(x) = -x² + 6x - 5 memotong sumbu x di titik dengan absis...",
        options: ["-1 dan -5", "1 dan 5", "2 dan 3", "-1 dan 5", "tidak memotong sumbu x"],
        correctIndex: 1,
        explanation:
          "Selesaikan -x² + 6x - 5 = 0, atau x² - 6x + 5 = 0. Faktornya (x - 1)(x - 5) = 0, sehingga x = 1 atau x = 5.",
      },
    ],
  },
]
