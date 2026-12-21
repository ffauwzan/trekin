import type { TopicStudyContent } from "./types"

export const PBM_CONTENT: TopicStudyContent[] = [
  {
    summary:
      "EYD V mengatur pemakaian huruf kapital, huruf miring, dan penulisan kata seperti kata depan, imbuhan, serta bentuk terikat.",
    keyPoints: [
      "Huruf kapital dipakai untuk nama hari, bulan, nama lembaga, dan nama geografi.",
      "Huruf miring dipakai untuk kata atau istilah asing yang belum diserap ke bahasa Indonesia.",
      "Kata depan 'di' dan 'ke' ditulis terpisah dari kata tempat, sedangkan awalan 'di-' dan 'ke-' ditulis serangkai.",
    ],
    commonTrap:
      "Menuliskan kata depan 'di' serangkai dengan tempat ('dikampus') atau menuliskan awalan 'di-' terpisah dari kata kerja ('di kerjakan').",
    questions: [
      {
        id: "pbm-0-1",
        prompt: "Penulisan huruf kapital yang sesuai EYD V terdapat pada kalimat...",
        options: [
          "Pada hari senin, kami berkunjung ke museum Nasional.",
          "Pada hari Senin, kami berkunjung ke museum nasional.",
          "Pada hari Senin, kami berkunjung ke Museum Nasional.",
          "pada hari Senin, kami berkunjung ke Museum nasional.",
          "Pada Hari Senin, kami berkunjung ke Museum Nasional.",
        ],
        correctIndex: 2,
        explanation:
          "Nama hari ('Senin') dan nama lembaga resmi ('Museum Nasional') ditulis dengan huruf kapital. Kata 'hari' bukan nama hari sehingga ditulis kecil.",
      },
      {
        id: "pbm-0-2",
        prompt:
          "Kata berikut yang menurut EYD V harus ditulis dengan huruf miring dalam teks berbahasa Indonesia adalah...",
        options: ["analisis", "perpustakaan", "penelitian", "software", "ilmiah"],
        correctIndex: 3,
        explanation:
          "'Software' masih merupakan istilah asing (Inggris) sehingga ditulis miring. 'Analisis', 'perpustakaan', 'penelitian', dan 'ilmiah' adalah kata bahasa Indonesia yang ditulis biasa.",
      },
      {
        id: "pbm-0-3",
        prompt: "Penulisan kata depan dan imbuhan yang sesuai EYD V terdapat pada kalimat...",
        options: [
          "Ia meletakan buku itu di atas meja, lalu membaca di ruang tamu.",
          "Ia meletakkan buku itu diatas meja, lalu membaca di ruang tamu.",
          "Ia meletakkan buku itu di atas meja, lalu membaca diruang tamu.",
          "Ia meletakkan buku itu di atas meja, lalu membaca di ruang tamu.",
          "Ia meletakkan buku itu diatas meja, lalu membaca diruang tamu.",
        ],
        correctIndex: 3,
        explanation:
          "'Meletakkan' memakai awalan me- dan akhiran -kan sehingga serangkai. Kata depan 'di atas' dan 'di ruang tamu' ditulis terpisah karena menunjukkan tempat.",
      },
    ],
  },
  {
    summary:
      "Tanda baca dalam EYD V mengatur pemakaian koma, titik, titik dua, dan tanda hubung sesuai fungsi sintaksisnya.",
    keyPoints: [
      "Tanda koma dipakai setelah keterangan atau anak kalimat yang terletak di awal kalimat.",
      "Tanda koma tidak diperlukan sebelum anak kalimat yang terletak di belakang induk kalimat.",
      "Bentuk terikat seperti pasca-, anti-, dan sub- ditulis serangkai dengan kata berikutnya.",
    ],
    commonTrap:
      "Menaruh koma sebelum 'karena' atau 'walaupun' yang berada di belakang induk kalimat, serta memisahkan bentuk terikat dengan tanda hubung.",
    questions: [
      {
        id: "pbm-1-1",
        prompt: "Kalimat yang penggunaan tanda komanya sesuai EYD V adalah...",
        options: [
          "Karena hujan deras kami membatalkan perjalanan.",
          "Kami membatalkan perjalanan, karena hujan deras.",
          "Karena hujan deras, kami membatalkan perjalanan.",
          "Karena, hujan deras kami membatalkan perjalanan.",
          "Karena hujan deras; kami membatalkan perjalanan.",
        ],
        correctIndex: 2,
        explanation:
          "Anak kalimat 'Karena hujan deras' berada di awal kalimat sehingga diikuti tanda koma. Opsi B salah karena koma tidak diperlukan saat anak kalimat berada di belakang.",
      },
      {
        id: "pbm-1-2",
        prompt: "Penulisan bentuk terikat yang sesuai EYD V adalah...",
        options: [
          "pasca pandemi, anti korupsi, sub bagian",
          "pascapandemi, antikorupsi, subbagian",
          "pascapandemi, anti-korupsi, sub-bagian",
          "pasca-pandemi, antikorupsi, sub bagian",
          "pascapandemi, antikorupsi, sub-bagian",
        ],
        correctIndex: 1,
        explanation:
          "Bentuk terikat pasca-, anti-, dan sub- ditulis serangkai dengan kata yang mengikutinya: pascapandemi, antikorupsi, subbagian.",
      },
      {
        id: "pbm-1-3",
        prompt: "Penulisan tanggal dan waktu yang sesuai EYD V adalah...",
        options: [
          "Senin 12 Mei 2025 pukul 08:30 WIB",
          "Senin, 12 Mei 2025 pukul 08.30 WIB",
          "Senin, 12 Mei 2025 pukul 08.30 wib",
          "senin, 12 Mei 2025 pukul 08.30 WIB",
          "Senin 12 Mei 2025 pukul 08.30 WIB",
        ],
        correctIndex: 1,
        explanation:
          "Nama hari ditulis kapital dan diikuti koma sebelum tanggal; penulisan waktu memakai titik (08.30), bukan titik dua, dan singkatan zona waktu ditulis kapital (WIB).",
      },
    ],
  },
  {
    summary:
      "Kata baku adalah kata yang sesuai dengan kaidah bahasa Indonesia dan tercantum dalam KBBI, sedangkan bentuk tidak baku tidak dipakai dalam tulisan resmi.",
    keyPoints: [
      "Gunakan KBBI untuk memastikan bentuk baku, misalnya apotek, hipotesis, asas, dan kuitansi.",
      "Bentuk tidak baku sering muncul karena pengaruh ucapan sehari-hari.",
      "Kata baku juga harus digunakan dengan tepat makna sesuai konteks kalimat.",
    ],
    commonTrap:
      "Menganggap bentuk yang sering terdengar di percakapan sebagai bentuk baku, seperti 'resiko', 'praktek', atau 'analisa'.",
    questions: [
      {
        id: "pbm-2-1",
        prompt: "Kelompok kata yang seluruhnya baku menurut KBBI adalah...",
        options: [
          "apotek, hipotesis, asas, kuitansi",
          "apotik, hipotesis, azas, kwitansi",
          "apotek, hipotesa, asas, kuitansi",
          "apotik, hipotesa, azas, kwitansi",
          "apotek, hipotesis, azas, kuitansi",
        ],
        correctIndex: 0,
        explanation:
          "Bentuk baku yang tepat adalah apotek, hipotesis, asas, dan kuitansi. Bentuk apotik, hipotesa, azas, dan kwitansi tidak baku.",
      },
      {
        id: "pbm-2-2",
        prompt: "Kalimat yang menggunakan kata baku adalah...",
        options: [
          "Para peserta diminta mengisi kwisioner penelitian.",
          "Para peserta diminta mengisi kuesioner penelitian.",
          "Para peserta diminta mengisi questioner penelitian.",
          "Para peserta diminta mengisi kuisioner penelitian.",
          "Para peserta diminta mengisi koesioner penelitian.",
        ],
        correctIndex: 1,
        explanation:
          "Bentuk baku dalam KBBI adalah 'kuesioner'. Variasi kwisioner, questioner, kuisioner, dan koesioner tidak baku.",
      },
      {
        id: "pbm-2-3",
        prompt: "Kalimat yang menggunakan kata baku dan tepat makna adalah...",
        options: [
          "Pelatih memberikan motifasi kepada para atlet.",
          "Pelatih memberikan motivasi kepada para atlit.",
          "Pelatih memberikan motivasi kepada para atlet.",
          "Pelatih memberikan motifasi kepada para atlit.",
          "Pelatih memberikan nasihat kepada para atlit.",
        ],
        correctIndex: 2,
        explanation:
          "Bentuk baku adalah 'motivasi' dan 'atlet'. Opsi C memakai keduanya dengan tepat; opsi lain masih memuat bentuk tidak baku.",
      },
    ],
  },
  {
    summary:
      "Konjungsi intrakalimat menghubungkan unsur di dalam satu kalimat, sedangkan konjungsi antarkalimat menghubungkan dua kalimat dan biasanya diikuti tanda koma.",
    keyPoints: [
      "Konjungsi intrakalimat seperti 'tetapi', 'walaupun', dan 'karena' ditulis di dalam kalimat.",
      "Konjungsi antarkalimat seperti 'oleh karena itu', 'selain itu', dan 'sebaliknya' diikuti koma.",
      "Hindari konjungsi ganda seperti 'karena ... sehingga' dalam satu kalimat.",
    ],
    commonTrap:
      "Menggunakan konjungsi antarkalimat di awal kalimat tanpa koma, atau memakai dua konjungsi sekaligus untuk satu hubungan sebab-akibat.",
    questions: [
      {
        id: "pbm-3-1",
        prompt: "Kalimat yang menggunakan konjungsi intrakalimat secara tepat adalah...",
        options: [
          "Hujan deras, maka acara tetap berlangsung.",
          "Acara tetap berlangsung walaupun hujan deras.",
          "Acara tetap berlangsung. Walaupun hujan deras.",
          "Walaupun hujan deras. Acara tetap berlangsung.",
          "Acara tetap berlangsung, walaupun, hujan deras.",
        ],
        correctIndex: 1,
        explanation:
          "'Walaupun' adalah konjungsi intrakalimat yang menghubungkan dua klausa dalam satu kalimat tanpa koma di tengah. Opsi lain memisahkan klausa secara tidak tepat atau memakai tanda baca berlebihan.",
      },
      {
        id: "pbm-3-2",
        prompt: "Kalimat yang menggunakan konjungsi antarkalimat secara tepat adalah...",
        options: [
          "Oleh karena itu, seluruh peserta wajib membawa kartu identitas.",
          "Oleh karena itu seluruh peserta wajib membawa kartu identitas.",
          "Seluruh peserta wajib membawa kartu identitas, oleh karena itu.",
          "Oleh karena itu; seluruh peserta wajib membawa kartu identitas.",
          "Oleh karena itu! seluruh peserta wajib membawa kartu identitas.",
        ],
        correctIndex: 0,
        explanation:
          "Konjungsi antarkalimat 'oleh karena itu' diikuti tanda koma. Opsi lain salah karena tidak memakai koma, meletakkannya di akhir, atau memakai tanda baca yang tidak sesuai.",
      },
      {
        id: "pbm-3-3",
        prompt:
          "Kalimat yang tidak efektif karena penggunaan konjungsi ganda terdapat pada...",
        options: [
          "Karena hujan deras, sehingga acara ditunda.",
          "Karena hujan deras, acara ditunda.",
          "Hujan deras sehingga acara ditunda.",
          "Acara ditunda karena hujan deras.",
          "Hujan deras, jadi acara ditunda.",
        ],
        correctIndex: 0,
        explanation:
          "Opsi A memakai 'karena' dan 'sehingga' sekaligus untuk hubungan sebab-akibat yang sama, sehingga boros dan tidak efektif. Cukup salah satu konjungsi.",
      },
    ],
  },
  {
    summary:
      "Kalimat inti adalah inti kalimat yang terdiri atas subjek dan predikat (beserta objek/pelengkap bila wajib), sedangkan perluasan menambahkan keterangan.",
    keyPoints: [
      "Temukan subjek, predikat, objek, dan keterangan sebelum menentukan inti kalimat.",
      "Keterangan waktu, tempat, dan cara dapat dihilangkan tanpa mengubah inti.",
      "Kalimat rumpang dilengkapi dengan kata yang sesuai fungsi sintaksis dan makna kalimat.",
    ],
    commonTrap:
      "Menganggap semua kata dalam kalimat sebagai inti sehingga tidak dapat membedakan inti dan keterangan.",
    questions: [
      {
        id: "pbm-4-1",
        prompt:
          "Inti kalimat 'Para siswa kelas XII sedang mengerjakan tugas proyek di perpustakaan sekolah.' adalah...",
        options: [
          "Para siswa kelas XII mengerjakan.",
          "Siswa mengerjakan tugas.",
          "Siswa kelas XII di perpustakaan.",
          "Mengerjakan tugas proyek.",
          "Siswa sedang di perpustakaan.",
        ],
        correctIndex: 1,
        explanation:
          "Inti kalimat memuat subjek (siswa), predikat (mengerjakan), dan objek (tugas). Kata 'para', 'kelas XII', 'sedang', 'proyek', dan 'di perpustakaan sekolah' adalah pewatas atau keterangan.",
      },
      {
        id: "pbm-4-2",
        passage:
          "Pemerintah daerah ... pembangunan jembatan itu karena dana belum mencukupi.",
        prompt: "Kata yang paling tepat untuk melengkapi kalimat rumpang tersebut adalah...",
        options: ["tertunda", "menunda", "penundaan", "ditunda", "menundanya"],
        correctIndex: 1,
        explanation:
          "Subjek 'Pemerintah daerah' memerlukan predikat kata kerja aktif 'menunda'. Bentuk 'tertunda' dan 'ditunda' pasif, 'penundaan' kata benda, dan 'menundanya' tidak sesuai karena objek sudah disebut.",
      },
      {
        id: "pbm-4-3",
        passage:
          "Kemarin malam, mahasiswa baru mengikuti kegiatan orientasi di gedung serbaguna.",
        prompt: "Inti kalimat tersebut adalah...",
        options: [
          "Kemarin malam mahasiswa mengikuti kegiatan.",
          "Mahasiswa baru mengikuti orientasi.",
          "Mahasiswa mengikuti kegiatan.",
          "Mahasiswa mengikuti kegiatan di gedung.",
          "Kegiatan orientasi di gedung serbaguna.",
        ],
        correctIndex: 2,
        explanation:
          "Inti kalimat terdiri atas subjek 'mahasiswa', predikat 'mengikuti', dan objek 'kegiatan'. 'Kemarin malam', 'baru', 'orientasi', dan 'di gedung serbaguna' merupakan unsur perluasan.",
      },
    ],
  },
  {
    summary:
      "Kohesi adalah kesatuan bentuk antarkalimat melalui referensi dan konjungsi, sedangkan koherensi adalah kesatuan makna gagasan dalam paragraf.",
    keyPoints: [
      "Gunakan konjungsi yang sesuai hubungan antargagasan: penambahan, pertentangan, sebab-akibat, atau contoh.",
      "Kalimat sumbang adalah kalimat yang tidak mendukung gagasan utama paragraf.",
      "Urutan kalimat yang padu mengikuti alur gagasan yang logis.",
    ],
    commonTrap:
      "Memilih konjungsi yang enak dibaca tanpa memeriksa hubungan makna yang sebenarnya, misalnya memakai 'sebaliknya' untuk hubungan sebab-akibat.",
    questions: [
      {
        id: "pbm-5-1",
        passage:
          "(1) Menanam pohon di halaman sekolah dapat menurunkan suhu udara. (2) Akar pohon membantu menyerap air hujan. (3) Dedaunan pohon menyerap karbon dioksida. (4) Harga buku tulis di koperasi sekolah naik menjelang tahun ajaran baru. (5) Selain itu, pohon menjadi tempat berteduh saat istirahat.",
        prompt:
          "Kalimat yang tidak padu (sumbang) dengan gagasan utama paragraf tersebut adalah kalimat nomor...",
        options: ["(1)", "(2)", "(3)", "(4)", "(5)"],
        correctIndex: 3,
        explanation:
          "Kalimat (1), (2), (3), dan (5) membahas manfaat pohon bagi lingkungan dan kegiatan sekolah. Kalimat (4) membahas harga buku tulis sehingga tidak mendukung gagasan utama.",
      },
      {
        id: "pbm-5-2",
        passage:
          "Sampah plastik membutuhkan waktu puluhan tahun untuk terurai. ..., penggunaan kantong belanja sekali pakai perlu dikurangi.",
        prompt:
          "Konjungsi yang tepat untuk melengkapi bagian rumpang agar paragraf kohesif adalah...",
        options: ["Sebagai contoh", "Oleh karena itu", "Namun", "Sementara itu", "Sebaliknya"],
        correctIndex: 1,
        explanation:
          "Kalimat kedua merupakan simpulan atau akibat dari kalimat pertama, sehingga konjungsi yang tepat adalah 'Oleh karena itu'. 'Namun' dan 'sebaliknya' menunjukkan pertentangan.",
      },
      {
        id: "pbm-5-3",
        passage:
          "(a) Pertama, siswa perlu membuat jadwal belajar yang realistis. (b) Dengan begitu, waktu belajar menjadi lebih terarah. (c) Belajar efektif tidak terjadi secara kebetulan. (d) Kedua, siswa harus mengevaluasi hasil belajar setiap minggu.",
        prompt: "Urutan kalimat agar paragraf padu adalah...",
        options: ["c-a-b-d", "c-b-a-d", "a-c-b-d", "a-b-c-d", "d-a-b-c"],
        correctIndex: 0,
        explanation:
          "Kalimat (c) menjadi gagasan utama, lalu (a) memaparkan langkah pertama, (b) menjelaskan akibat langkah pertama, dan (d) melanjutkan dengan langkah kedua. Urutan yang padu adalah c-a-b-d.",
      },
    ],
  },
  {
    summary:
      "Judul yang baik mencakup inti bacaan secara singkat, sedangkan simpulan harus didukung seluruh gagasan dalam bacaan tanpa menambah informasi baru.",
    keyPoints: [
      "Judul harus mewakili topik dan sudut pandang bacaan, bukan hanya satu detail.",
      "Simpulan yang tepat mencakup gagasan utama tanpa klaim yang melampaui teks.",
      "Hindari judul yang terlalu luas atau terlalu sempit.",
    ],
    commonTrap:
      "Memilih judul yang menarik tetapi hanya mewakili satu kalimat penjelas, atau simpulan yang menambahkan sebab baru yang tidak ada di bacaan.",
    questions: [
      {
        id: "pbm-6-1",
        passage:
          "Meningkatnya harga pangan mendorong warga kota memanfaatkan pekarangan sempit untuk menanam sayur. Selain menghemat pengeluaran, kegiatan ini membuat lingkungan lebih hijau. Namun, keterbatasan air dan bibit menjadi kendala utama.",
        prompt: "Judul yang paling tepat untuk bacaan tersebut adalah...",
        options: [
          "Cara Menanam Sayur di Sawah",
          "Peluang dan Kendala Pertanian Kota",
          "Penyebab Harga Pangan Melonjak",
          "Manfaat Pupuk Organik bagi Lingkungan",
          "Kehidupan Warga di Perkotaan",
        ],
        correctIndex: 1,
        explanation:
          "Bacaan membahas peluang (hemat pengeluaran, lingkungan hijau) dan kendala (air, bibit) pertanian di pekarangan kota. Judul B mencakup keduanya; judul lain terlalu sempit atau terlalu luas.",
      },
      {
        id: "pbm-6-2",
        passage:
          "Penelitian menunjukkan siswa yang membaca 20 menit setiap hari memiliki kosakata lebih luas dibandingkan siswa yang jarang membaca. Kebiasaan ini juga membantu mereka memahami teks pelajaran dengan lebih cepat.",
        prompt: "Simpulan yang tepat berdasarkan bacaan tersebut adalah...",
        options: [
          "Membaca rutin berhubungan dengan penguasaan kosakata dan pemahaman teks yang lebih baik.",
          "Siswa yang membaca 20 menit sehari pasti mendapat nilai tertinggi.",
          "Kosakata hanya dapat ditingkatkan melalui membaca buku pelajaran.",
          "Siswa yang jarang membaca tidak mampu memahami teks apa pun.",
          "Membaca cepat lebih penting daripada membaca rutin.",
        ],
        correctIndex: 0,
        explanation:
          "Opsi A merangkum dua temuan bacaan dengan hati-hati. Opsi lain memakai klaim mutlak atau menambah informasi yang tidak disebut.",
      },
      {
        id: "pbm-6-3",
        passage:
          "Transportasi umum yang nyaman membuat lebih banyak warga meninggalkan kendaraan pribadi. Hal itu mengurangi kemacetan dan polusi. Sayangnya, rute yang tersedia belum menjangkau kawasan pinggiran kota.",
        prompt: "Simpulan yang paling sesuai dengan bacaan tersebut adalah...",
        options: [
          "Kemacetan kota hilang setelah ada transportasi umum.",
          "Transportasi umum nyaman memberi manfaat, tetapi jangkauan rutenya masih terbatas.",
          "Warga lebih memilih kendaraan pribadi karena murah.",
          "Polusi udara hanya disebabkan kendaraan pribadi.",
          "Pemerintah tidak perlu menambah rute transportasi umum.",
        ],
        correctIndex: 1,
        explanation:
          "Bacaan menyebut manfaat transportasi umum sekaligus kendala rute yang belum menjangkau pinggiran kota. Opsi B menangkap keduanya tanpa klaim berlebihan.",
      },
    ],
  },
]
