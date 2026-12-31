import type { TopicStudyContent } from "./types"

export const LIP_CONTENT: TopicStudyContent[] = [
  {
    summary:
      "Teks saintifik sering memuat istilah teknis yang maknanya harus ditentukan dari definisi atau penjelasan di dalam bacaan.",
    keyPoints: [
      "Temukan definisi istilah yang biasanya menyusul setelah kata 'adalah', 'merupakan', atau tanda baca penjelas.",
      "Jangan mengganti istilah teknis dengan pengetahuan luar yang tidak sejalan dengan teks.",
      "Perhatikan hubungan istilah dengan proses atau alat yang dijelaskan di sekitarnya.",
    ],
    commonTrap:
      "Mengandalkan hafalan istilah di luar bacaan sampai tertukar dengan maksud penulis dalam teks.",
    questions: [
      {
        id: "lbi-0-1",
        passage:
          "Fotosintesis adalah proses tumbuhan hijau mengubah energi cahaya menjadi energi kimia. Proses ini berlangsung di kloroplas dan menghasilkan glukosa serta oksigen. Cahaya matahari diserap oleh klorofil, pigmen hijau yang terdapat di dalam kloroplas.",
        prompt: "Istilah 'klorofil' dalam bacaan tersebut merujuk pada...",
        options: [
          "pigmen hijau penyerap cahaya di kloroplas",
          "organel tempat fotosintesis",
          "gas hasil fotosintesis",
          "energi kimia hasil fotosintesis",
          "jaringan pengangkut air",
        ],
        correctIndex: 0,
        explanation:
          "Bacaan mendefinisikan klorofil sebagai 'pigmen hijau yang terdapat di dalam kloroplas' yang menyerap cahaya matahari. Kloroplas adalah organelnya, sedangkan oksigen dan glukosa adalah hasil proses.",
      },
      {
        id: "lbi-0-2",
        passage:
          "Vaksin mRNA bekerja dengan memasukkan instruksi genetik berupa molekul mRNA ke dalam sel. Sel kemudian menggunakan instruksi tersebut untuk membuat protein permukaan virus yang dikenali sistem imun. Dengan cara itu, tubuh dapat menyiapkan respons kekebalan tanpa harus terpapar virus utuh.",
        prompt: "Berdasarkan bacaan, fungsi mRNA dalam vaksin tersebut adalah...",
        options: [
          "Membunuh virus secara langsung di dalam darah.",
          "Memberi instruksi agar sel membuat protein permukaan virus.",
          "Menggantikan seluruh materi genetik sel.",
          "Meningkatkan suhu tubuh untuk membunuh virus.",
          "Mencegah sel menghasilkan protein apa pun.",
        ],
        correctIndex: 1,
        explanation:
          "Teks menyebut mRNA membawa instruksi genetik yang dipakai sel untuk membuat protein permukaan virus. Protein itulah yang dikenali sistem imun.",
      },
      {
        id: "lbi-0-3",
        passage:
          "Kecerdasan buatan generatif adalah sistem yang dilatih dengan sejumlah besar data untuk mengenali pola dan menghasilkan keluaran baru, seperti teks atau gambar. Sistem ini tidak benar-benar memahami makna seperti manusia; ia memprediksi kemungkinan keluaran berdasarkan pola yang dipelajarinya.",
        prompt: "Menurut bacaan, cara kerja kecerdasan buatan generatif adalah...",
        options: [
          "Menyalin persis data pelatihan yang pernah dilihatnya.",
          "Memahami makna seperti manusia lalu menyusun jawaban.",
          "Mengambil jawaban dari satu buku pegangan.",
          "Memprediksi keluaran berdasarkan pola dari data pelatihan.",
          "Menghindari penggunaan data pelatihan.",
        ],
        correctIndex: 3,
        explanation:
          "Kalimat terakhir menegaskan sistem ini 'memprediksi kemungkinan keluaran berdasarkan pola yang dipelajarinya', bukan menyalin data atau memahami makna seperti manusia.",
      },
    ],
  },
  {
    summary:
      "Analisis data saintifik menuntut pembacaan tabel, grafik, dan diagram secara teliti untuk menemukan tren, nilai ekstrem, atau kesimpulan yang didukung data.",
    keyPoints: [
      "Baca judul sumbu, satuan, dan rentang data sebelum menyimpulkan.",
      "Hitung selisih atau total bila pertanyaan menuntut perbandingan.",
      "Simpulkan hanya sejauh rentang data yang ditampilkan.",
    ],
    commonTrap:
      "Menyimpulkan tren dari satu titik data atau menganggap hubungan dalam grafik berlaku di luar rentang pengamatan.",
    questions: [
      {
        id: "lbi-1-1",
        passage:
          "Hasil pengamatan pertumbuhan kecambah kacang hijau selama lima hari (panjang dalam cm): hari 1: 0,5; hari 2: 1,2; hari 3: 2,4; hari 4: 3,9; hari 5: 5,8.",
        prompt: "Berdasarkan data pengamatan tersebut, pertambahan panjang kecambah paling besar terjadi antara...",
        options: [
          "hari ke-1 dan hari ke-2",
          "hari ke-2 dan hari ke-3",
          "hari ke-3 dan hari ke-4",
          "hari ke-4 dan hari ke-5",
          "tidak dapat ditentukan dari data",
        ],
        correctIndex: 3,
        explanation:
          "Selisih panjang berturut-turut: 0,7 cm; 1,2 cm; 1,5 cm; dan 1,9 cm. Pertambahan terbesar (1,9 cm) terjadi antara hari ke-4 dan hari ke-5.",
      },
      {
        id: "lbi-1-2",
        passage:
          "Grafik menunjukkan hubungan antara suhu dan aktivitas enzim. Aktivitas enzim meningkat dari 10°C hingga mencapai puncak pada 37°C, kemudian menurun tajam pada suhu di atas 50°C.",
        prompt: "Kesimpulan yang paling sesuai dengan grafik tersebut adalah...",
        options: [
          "Aktivitas enzim selalu meningkat seiring naiknya suhu.",
          "Aktivitas enzim mencapai puncak sekitar 37°C lalu menurun pada suhu lebih tinggi.",
          "Enzim tidak aktif sama sekali pada suhu 10°C.",
          "Aktivitas enzim konstan di semua suhu.",
          "Suhu di atas 50°C meningkatkan aktivitas enzim.",
        ],
        correctIndex: 1,
        explanation:
          "Grafik naik sampai puncak 37°C kemudian turun tajam di atas 50°C. Opsi B sesuai dengan kedua bagian tren tersebut, sedangkan opsi lain melampaui atau menyalahi data.",
      },
      {
        id: "lbi-1-3",
        passage:
          "Diagram batang menunjukkan jumlah air yang diserap dua tanaman selama empat jam (ml). Tanaman A: 20, 35, 45, 60. Tanaman B: 25, 30, 40, 50.",
        prompt: "Pernyataan yang tepat berdasarkan data tersebut adalah...",
        options: [
          "Tanaman A menyerap lebih banyak air daripada tanaman B selama pengamatan.",
          "Tanaman B selalu menyerap lebih banyak air setiap jam.",
          "Selisih total penyerapan kedua tanaman 25 ml.",
          "Tanaman A menyerap air paling sedikit pada jam keempat.",
          "Kedua tanaman menyerap jumlah air yang sama.",
        ],
        correctIndex: 0,
        explanation:
          "Total A = 20 + 35 + 45 + 60 = 160 ml, total B = 25 + 30 + 40 + 50 = 145 ml. Tanaman A menyerap 15 ml lebih banyak, sehingga opsi A benar dan opsi C salah.",
      },
    ],
  },
  {
    summary:
      "Identifikasi variabel dan kesimpulan eksperimen menguji kemampuan membedakan variabel bebas, terikat, dan kontrol serta menilai sejauh mana kesimpulan didukung data.",
    keyPoints: [
      "Variabel bebas adalah faktor yang sengaja diubah peneliti.",
      "Variabel terikat adalah hasil yang diukur, sedangkan variabel kontrol dijaga tetap.",
      "Kesimpulan harus sesuai data; hindari klaim berlebihan seperti 'semua' atau 'pasti'.",
    ],
    commonTrap:
      "Menukar variabel bebas dengan variabel terikat, atau menyimpulkan sebab-akibat yang tidak diuji dalam percobaan.",
    questions: [
      {
        id: "lbi-2-1",
        passage:
          "Seorang siswa menyiram lima pot tanaman bayam dengan volume air yang sama, tetapi kadar pupuk nitrogen berbeda: 0, 2, 4, 6, dan 8 gram per liter. Setelah 14 hari, tinggi tanaman diukur.",
        prompt: "Variabel bebas dalam percobaan tersebut adalah...",
        options: [
          "tinggi tanaman setelah 14 hari",
          "kadar pupuk nitrogen dalam air siraman",
          "volume air siraman",
          "jenis tanaman bayam",
          "lama waktu pengamatan",
        ],
        correctIndex: 1,
        explanation:
          "Variabel bebas adalah faktor yang sengaja divariasikan, yaitu kadar pupuk nitrogen. Tinggi tanaman adalah variabel terikat yang diukur.",
      },
      {
        id: "lbi-2-2",
        passage:
          "Untuk menguji pengaruh cahaya terhadap pertumbuhan kacang merah, siswa menempatkan sepuluh tanaman di dua ruang berbeda: lima di ruang terang dan lima di ruang gelap. Jenis tanah, jumlah air, dan suhu ruang dibuat sama.",
        prompt: "Variabel kontrol dalam percobaan tersebut adalah...",
        options: [
          "intensitas cahaya",
          "tinggi tanaman",
          "jenis tanah, jumlah air, dan suhu ruang",
          "pertumbuhan kacang merah",
          "jumlah ruang percobaan",
        ],
        correctIndex: 2,
        explanation:
          "Variabel kontrol adalah faktor yang dijaga sama agar tidak memengaruhi hasil, yaitu jenis tanah, jumlah air, dan suhu ruang. Cahaya adalah variabel bebas, sedangkan pertumbuhan/tinggi tanaman adalah variabel terikat.",
      },
      {
        id: "lbi-2-3",
        passage:
          "Dua kelompok bakteri dibiakkan pada media yang sama. Kelompok A diberi ekstrak daun sirih 10%, kelompok B tidak diberi ekstrak. Setelah 24 jam, jumlah koloni kelompok A jauh lebih sedikit dibandingkan kelompok B.",
        prompt: "Simpulan yang paling tepat dari percobaan tersebut adalah...",
        options: [
          "Ekstrak daun sirih 10% menghambat pertumbuhan bakteri pada kondisi percobaan.",
          "Ekstrak daun sirih membunuh semua bakteri dalam waktu 24 jam.",
          "Media pertumbuhan kelompok B terkontaminasi.",
          "Ekstrak daun sirih tidak berpengaruh terhadap bakteri.",
          "Bakteri kelompok A bermutasi menjadi lebih kecil.",
        ],
        correctIndex: 0,
        explanation:
          "Data menunjukkan koloni kelompok A jauh lebih sedikit, sehingga ekstrak menghambat pertumbuhan bakteri. Namun data tidak menunjukkan semua bakteri mati, sehingga opsi B terlalu kuat.",
      },
    ],
  },
  {
    summary:
      "Penalaran sebab-akibat saintifik menuntut kesimpulan yang bertumpu pada bukti dan mempertimbangkan faktor lain yang belum diuji.",
    keyPoints: [
      "Hubungan sebab-akibat memerlukan bukti bahwa perubahan satu faktor diikuti perubahan faktor lain.",
      "Bedakan korelasi (dua hal bertepatan) dari sebab-akibat yang mapan.",
      "Gunakan bahasa hati-hati ('diduga', 'berpotensi') bila bukti masih terbatas.",
    ],
    commonTrap:
      "Menyimpulkan sebab-akibat tunggal dari data korelasi tanpa memeriksa variabel pengganggu.",
    questions: [
      {
        id: "lbi-3-1",
        passage:
          "Ikan di sungai X banyak ditemukan mati setelah hujan deras. Pengukuran menunjukkan kadar oksigen terlarut turun drastis pada hari yang sama. Limbah organik dari permukiman di hulu juga meningkat setelah hujan.",
        prompt: "Hubungan sebab-akibat yang paling didukung bukti tersebut adalah...",
        options: [
          "Ikan mati karena kekurangan makanan setelah hujan.",
          "Limbah organik setelah hujan meningkatkan oksigen terlarut.",
          "Penurunan oksigen terlarut yang bertepatan dengan peningkatan limbah organik diduga menjadi penyebab kematian ikan.",
          "Hujan deras selalu membuat semua ikan di sungai mati.",
          "Ikan mati karena suhu air meningkat mendadak.",
        ],
        correctIndex: 2,
        explanation:
          "Ketiga bukti (hujan, limbah organik meningkat, oksigen turun, ikan mati) paling mendukung dugaan bahwa penurunan oksigen akibat limbah menjadi penyebab. Opsi lain tidak didukung data atau memakai klaim mutlak.",
      },
      {
        id: "lbi-3-2",
        passage:
          "Kandungan gula dalam darah peserta yang sarapan tinggi serat lebih stabil dibandingkan peserta yang melewatkan sarapan. Peneliti menduga serat memperlambat penyerapan gula di usus.",
        prompt: "Pernyataan yang sesuai dengan penalaran sebab-akibat dalam bacaan adalah...",
        options: [
          "Serat diduga memperlambat penyerapan gula sehingga gula darah lebih stabil.",
          "Melewatkan sarapan pasti menyebabkan diabetes.",
          "Gula darah tidak dipengaruhi oleh jenis makanan.",
          "Serat menaikkan penyerapan gula secara cepat.",
          "Sarapan tinggi gula selalu lebih sehat daripada tinggi serat.",
        ],
        correctIndex: 0,
        explanation:
          "Bacaan menyebut dugaan peneliti bahwa serat memperlambat penyerapan gula, sejalan dengan gula darah yang lebih stabil pada kelompok berserat tinggi.",
      },
      {
        id: "lbi-3-3",
        passage:
          "Observasi selama lima tahun menunjukkan wilayah dengan tutupan pohon lebih rapat memiliki suhu permukaan rata-rata lebih rendah 2°C dibandingkan wilayah beraspal pada jam yang sama. Namun, penelitian ini belum menguji pengaruh angin dan ketinggian wilayah.",
        prompt: "Kesimpulan yang paling hati-hati berdasarkan bacaan tersebut adalah...",
        options: [
          "Tutupan pohon terbukti satu-satunya penyebab penurunan suhu.",
          "Wilayah beraspal selalu 2°C lebih panas sepanjang tahun.",
          "Tutupan pohon berasosiasi dengan suhu yang lebih rendah, meski faktor lain belum diuji.",
          "Angin tidak mungkin memengaruhi suhu permukaan.",
          "Ketinggian wilayah tidak perlu diperhitungkan dalam penelitian.",
        ],
        correctIndex: 2,
        explanation:
          "Data hanya menunjukkan asosiasi pada jam yang sama, dan peneliti mengakui angin serta ketinggian belum diuji. Opsi C paling sesuai dengan batas bukti tersebut.",
      },
    ],
  },
  {
    summary:
      "Aplikasi konsep sains dan teknologi pada masalah nyata menguji kemampuan menilai manfaat, keterbatasan, dan dampak suatu solusi berdasarkan informasi.",
    keyPoints: [
      "Identifikasi masalah, solusi yang diterapkan, dan hasil yang terukur.",
      "Nilai manfaat dan keterbatasan solusi secara proporsional.",
      "Waspadai pilihan yang mengklaim solusi menghilangkan masalah sepenuhnya.",
    ],
    commonTrap:
      "Menganggap teknologi tertentu sebagai solusi tunggal tanpa memperhatikan data evaluasi atau keterbatasannya.",
    questions: [
      {
        id: "lbi-4-1",
        passage:
          "Panel surya di atap sekolah menghasilkan listrik pada siang hari. Kelebihan listrik disimpan dalam baterai untuk digunakan saat malam. Sistem ini mengurangi ketergantungan pada listrik dari jaringan umum pada jam sibuk.",
        prompt: "Manfaat utama penyimpanan baterai dalam sistem tersebut adalah...",
        options: [
          "Menyimpan kelebihan listrik siang untuk kebutuhan malam.",
          "Meningkatkan panas panel surya.",
          "Menggantikan fungsi atap sekolah.",
          "Membuat panel surya bekerja tanpa sinar matahari.",
          "Menurunkan jumlah energi yang dihasilkan panel.",
        ],
        correctIndex: 0,
        explanation:
          "Bacaan menyebut kelebihan listrik siang disimpan dalam baterai untuk digunakan saat malam. Opsi D keliru karena panel tetap membutuhkan sinar matahari untuk menghasilkan listrik.",
      },
      {
        id: "lbi-4-2",
        passage:
          "Pemerintah kota menerapkan jalur sepeda khusus untuk mengurangi kemacetan. Evaluasi enam bulan menunjukkan jumlah pesepeda naik 40% dan waktu tempuh mobil di beberapa ruas turun 8%.",
        prompt: "Pernyataan yang paling tepat tentang penerapan tersebut adalah...",
        options: [
          "Jalur sepeda terbukti menghilangkan kemacetan sepenuhnya.",
          "Kenaikan jumlah pesepeda diikuti perbaikan waktu tempuh di beberapa ruas.",
          "Jalur sepeda menurunkan jumlah pesepeda.",
          "Waktu tempuh mobil tidak berubah sama sekali.",
          "Kebijakan itu tidak dapat dievaluasi.",
        ],
        correctIndex: 1,
        explanation:
          "Data evaluasi menunjukkan pesepeda naik 40% dan waktu tempuh mobil di beberapa ruas turun 8%. Opsi B merangkum data itu tanpa klaim berlebihan.",
      },
      {
        id: "lbi-4-3",
        passage:
          "Aplikasi pengingat obat mengirim notifikasi sesuai jadwal yang dimasukkan pengguna. Pada uji coba terhadap 100 pasien, 72% melaporkan lebih jarang lupa minum obat dibandingkan sebelum menggunakan aplikasi.",
        prompt: "Simpulan yang wajar dari uji coba tersebut adalah...",
        options: [
          "Aplikasi menyembuhkan semua penyakit pasien.",
          "Notifikasi aplikasi membantu mayoritas peserta lebih teratur minum obat dalam uji coba.",
          "Pasien yang tidak memakai aplikasi pasti lupa minum obat.",
          "Aplikasi tidak memberi manfaat apa pun.",
          "Semua pasien berhenti minum obat.",
        ],
        correctIndex: 1,
        explanation:
          "Sebanyak 72% peserta melaporkan lebih jarang lupa minum obat. Itu adalah mayoritas peserta uji coba, dan pilihan B tidak mengklaim lebih dari data.",
      },
    ],
  },
  {
    summary:
      "Analisis wacana sosial, ekonomi, sejarah, dan budaya menuntut kemampuan menangkap gagasan pokok, dampak, dan konteks peristiwa dari bacaan.",
    keyPoints: [
      "Hubungkan kebijakan atau peristiwa dengan dampaknya bagi kelompok masyarakat.",
      "Perhatikan penanda waktu dan hubungan sebab-akibat dalam teks sejarah atau sosial.",
      "Simpulkan sesuai bacaan, bukan berdasarkan hafalan di luar teks.",
    ],
    commonTrap:
      "Memilih pernyataan yang benar secara umum tetapi tidak dibahas dalam wacana, atau melebih-lebihkan dampak suatu kebijakan.",
    questions: [
      {
        id: "lbi-5-1",
        passage:
          "Sistem tanam paksa pada masa kolonial mewajibkan petani menanam komoditas ekspor di sebagian tanahnya. Kebijakan ini meningkatkan pemasukan pemerintah kolonial, tetapi menekan ketahanan pangan rakyat karena lahan untuk tanaman pangan berkurang.",
        prompt: "Dampak sosial-ekonomi sistem tanam paksa yang ditunjukkan bacaan adalah...",
        options: [
          "Petani memperoleh kebebasan penuh mengatur lahannya.",
          "Ketahanan pangan rakyat menurun karena lahan pangan berkurang.",
          "Pemerintah kolonial kehilangan seluruh pemasukan.",
          "Komoditas ekspor tidak pernah ditanam rakyat.",
          "Sistem tersebut hanya berlaku di perkotaan.",
        ],
        correctIndex: 1,
        explanation:
          "Bacaan menyebut lahan untuk tanaman pangan berkurang sehingga ketahanan pangan rakyat tertekan. Pemasukan pemerintah kolonial justru meningkat.",
      },
      {
        id: "lbi-5-2",
        passage:
          "Kenaikan harga minyak goreng mendorong sebagian rumah makan mengurangi porsi gorengan dan menawarkan menu rebus. Perubahan ini tampak lebih cepat terjadi pada usaha kecil yang margin keuntungannya tipis.",
        prompt: "Simpulan yang sesuai dengan wacana tersebut adalah...",
        options: [
          "Kenaikan harga minyak goreng memengaruhi pilihan menu, terutama usaha kecil bermargin tipis.",
          "Usaha kecil tidak terpengaruh perubahan harga bahan baku.",
          "Semua rumah makan berhenti menjual gorengan.",
          "Harga minyak goreng turun karena menu rebus.",
          "Menu rebus lebih mahal daripada gorengan.",
        ],
        correctIndex: 0,
        explanation:
          "Wacana menunjukkan kenaikan harga minyak goreng mengubah pilihan menu, dengan perubahan lebih cepat pada usaha kecil bermargin tipis.",
      },
      {
        id: "lbi-5-3",
        passage:
          "Tradisi sedekah laut di sejumlah daerah pesisir dilakukan sebagai ungkapan syukur nelayan setelah musim tangkap. Dalam perkembangannya, tradisi ini juga menjadi atraksi wisata yang melibatkan pedagang lokal dan kelompok seni.",
        prompt: "Pernyataan yang tepat berdasarkan bacaan tersebut adalah...",
        options: [
          "Tradisi sedekah laut hanya memiliki fungsi keagamaan dan tidak berubah.",
          "Tradisi sedekah laut kini juga berdampak pada kegiatan ekonomi dan seni lokal.",
          "Pedagang lokal menolak keterlibatan dalam tradisi tersebut.",
          "Tradisi tersebut dilakukan sebelum musim tangkap dimulai.",
          "Tradisi sedekah laut hanya ada di satu daerah.",
        ],
        correctIndex: 1,
        explanation:
          "Bacaan menyebut tradisi ini berkembang menjadi atraksi wisata yang melibatkan pedagang lokal dan kelompok seni, sehingga berdampak pada ekonomi dan seni.",
      },
    ],
  },
  {
    summary:
      "Evaluasi argumen dalam bacaan soshum menguji kemampuan menilai kekuatan bukti, generalisasi, dan kemungkinan bias penulis.",
    keyPoints: [
      "Argumen melemah bila buktinya sempit, tidak representatif, atau tidak cukup untuk klaimnya.",
      "Periksa apakah penulis memiliki kepentingan atau keberpihakan tertentu.",
      "Evaluasi harus menyebut kelemahan penalaran, bukan sekadar tidak setuju dengan kesimpulan.",
    ],
    commonTrap:
      "Menerima klaim karena disampaikan oleh pihak yang tampak berwenang tanpa memeriksa bukti pendukungnya.",
    questions: [
      {
        id: "lbi-6-1",
        passage:
          "Argumen sebuah artikel: 'Media sosial harus dilarang untuk remaja karena satu survei di satu kota menemukan 60% responden mengaku sulit fokus setelah bermain media sosial. Oleh sebab itu, seluruh remaja di Indonesia pasti mengalami hal yang sama.'",
        prompt: "Kelemahan utama argumen tersebut adalah...",
        options: [
          "Menggunakan data survei sama sekali tidak relevan.",
          "Menggeneralisasi temuan satu kota kepada seluruh remaja Indonesia.",
          "Tidak menyebut nama media sosial yang digunakan.",
          "Terlalu banyak melibatkan responden.",
          "Menggunakan istilah yang terlalu ilmiah.",
        ],
        correctIndex: 1,
        explanation:
          "Data berasal dari satu survei di satu kota, tetapi simpulannya melompat ke 'seluruh remaja di Indonesia'. Generalisasi yang terlalu luas inilah kelemahan utamanya.",
      },
      {
        id: "lbi-6-2",
        passage:
          "Menurut pendiri perusahaan kosmetik tersebut, produknya adalah satu-satunya yang layak dibeli perempuan modern. Ia tidak menyebut data uji klinis maupun perbandingan dengan produk lain.",
        prompt: "Klaim pendiri perusahaan tersebut perlu dicermati karena...",
        options: [
          "didukung data uji klinis yang lengkap",
          "disampaikan oleh pihak yang memiliki kepentingan komersial tanpa bukti pembanding",
          "menggunakan bahasa yang terlalu netral",
          "tidak menyebut nama produknya",
          "dibuat oleh perempuan modern",
        ],
        correctIndex: 1,
        explanation:
          "Pendiri perusahaan memiliki kepentingan komersial, dan klaim 'satu-satunya yang layak' tidak didukung data uji klinis atau perbandingan produk.",
      },
      {
        id: "lbi-6-3",
        passage:
          "Argumen: 'Kampus sebaiknya menghapus seluruh ujian lisan karena beberapa mahasiswa merasa gugup saat ujian lisan.'",
        prompt: "Pernyataan yang paling tepat mengevaluasi argumen tersebut adalah...",
        options: [
          "Argumen kuat karena semua mahasiswa pasti gugup.",
          "Argumen lemah karena kesulitan sebagian mahasiswa tidak otomatis berarti ujian lisan harus dihapus seluruhnya.",
          "Argumen kuat karena ujian lisan tidak memiliki manfaat.",
          "Argumen lemah karena ujian lisan tidak pernah menimbulkan masalah.",
          "Argumen tidak dapat dinilai karena tidak menyebut jumlah mahasiswa.",
        ],
        correctIndex: 1,
        explanation:
          "Premis hanya menyebut 'beberapa mahasiswa', sedangkan simpulannya menghapus seluruh ujian lisan. Lompatan dari sebagian ke seluruh kebijakan inilah kelemahan argumennya.",
      },
    ],
  },
  {
    summary:
      "Inferensi dari data statistik atau tren sosial menuntut kehati-hatian: bedakan persentase dari jumlah absolut dan hindari klaim sebab-akibat yang belum terbukti.",
    keyPoints: [
      "Persentase yang turun belum tentu berarti jumlah absolut turun bila populasi berubah.",
      "Perhatikan tahun, rentang, dan kelompok yang dibandingkan dalam data.",
      "Simpulkan tren, bukan kepastian masa depan, dari data yang terbatas.",
    ],
    commonTrap:
      "Mengira penurunan persentase selalu berarti penurunan jumlah orang, atau menganggap dua tren yang sejalan pasti saling menyebabkan.",
    questions: [
      {
        id: "lbi-7-1",
        passage:
          "Data BPS daerah X: persentase penduduk bekerja di sektor pertanian menurun dari 45% (2015) menjadi 30% (2025), sementara sektor jasa naik dari 35% menjadi 48%. Jumlah penduduk usia kerja meningkat pada periode yang sama.",
        prompt: "Inferensi yang paling tepat dari data tersebut adalah...",
        options: [
          "Jumlah absolut pekerja pertanian pasti turun.",
          "Porsi pekerja di sektor jasa meningkat dan melampaui sektor pertanian pada 2025.",
          "Semua penduduk beralih ke sektor jasa.",
          "Pertanian tidak lagi memiliki pekerja pada 2025.",
          "Penduduk usia kerja menurun drastis.",
        ],
        correctIndex: 1,
        explanation:
          "Pada 2025, porsi jasa 48% lebih besar daripada pertanian 30%. Jumlah absolut pekerja pertanian belum tentu turun karena penduduk usia kerja meningkat, sehingga opsi A tidak dapat dipastikan.",
      },
      {
        id: "lbi-7-2",
        passage:
          "Survei terhadap 1.000 responden menunjukkan 68% pengguna transportasi umum menyatakan ingin beralih ke kendaraan pribadi jika tarif naik 30%. Namun, 55% dari seluruh responden belum memiliki kendaraan pribadi.",
        prompt: "Kesimpulan yang paling hati-hati dari data tersebut adalah...",
        options: [
          "Semua pengguna transportasi umum akan beralih ke kendaraan pribadi.",
          "Kenaikan tarif berpotensi mendorong keinginan beralih, tetapi keterbatasan kepemilikan kendaraan dapat menjadi penghambat.",
          "Tarif transportasi umum pasti tidak berubah.",
          "Responden yang belum memiliki kendaraan tidak menggunakan transportasi umum.",
          "Survei tersebut tidak memiliki data yang dapat dianalisis.",
        ],
        correctIndex: 1,
        explanation:
          "Data menunjukkan keinginan beralih meningkat jika tarif naik, tetapi lebih dari separuh responden belum memiliki kendaraan pribadi sehingga niat itu belum tentu terwujud.",
      },
      {
        id: "lbi-7-3",
        passage:
          "Tingkat partisipasi perempuan dalam angkatan kerja daerah Y naik dari 48% pada 2010 menjadi 57% pada 2020. Pada periode yang sama, rata-rata lama pendidikan perempuan di daerah tersebut meningkat dari 8 menjadi 11 tahun.",
        prompt: "Inferensi yang paling sesuai dengan data tersebut adalah...",
        options: [
          "Pendidikan yang lebih tinggi pasti satu-satunya penyebab kenaikan partisipasi kerja.",
          "Kenaikan partisipasi kerja perempuan bertepatan dengan peningkatan rata-rata lama pendidikan mereka.",
          "Partisipasi kerja laki-laki menurun pada periode yang sama.",
          "Semua perempuan di daerah Y kini bekerja.",
          "Rata-rata lama pendidikan perempuan menurun.",
        ],
        correctIndex: 1,
        explanation:
          "Kedua data naik pada periode yang sama, sehingga opsi B paling tepat. Data tidak membuktikan hubungan sebab-akibat tunggal maupun menyingkirkan faktor lain.",
      },
    ],
  },
  {
    summary:
      "Keterkaitan antarfaktor lintas disiplin menuntut kemampuan melihat hubungan timbal balik antara fenomena sosial, ekonomi, lingkungan, sejarah, dan geografi.",
    keyPoints: [
      "Identifikasi hubungan sebab-akibat ganda: satu perubahan dapat memicu dampak di bidang lain.",
      "Perhatikan pihak yang diuntungkan dan dirugikan dari suatu perubahan.",
      "Hindari simpulan satu arah bila bacaan menunjukkan dampak yang saling bertentangan.",
    ],
    commonTrap:
      "Melihat hanya satu sisi dampak (misalnya ekonomi) dan mengabaikan konsekuensi lingkungan atau sosial yang disebut dalam bacaan.",
    questions: [
      {
        id: "lbi-8-1",
        passage:
          "Alih fungsi lahan mangrove menjadi tambak meningkatkan pendapatan jangka pendek warga pesisir. Namun, hilangnya mangrove membuat gelombang lebih mudah merusak permukiman dan menurunkan hasil tangkapan ikan di sekitar pantai.",
        prompt: "Keterkaitan fenomena ekonomi dan lingkungan dalam bacaan tersebut adalah...",
        options: [
          "Keuntungan tambak jangka pendek berbanding dengan risiko kerusakan lingkungan dan penurunan hasil tangkapan.",
          "Tambak selalu meningkatkan hasil tangkapan ikan.",
          "Mangrove tidak memiliki fungsi bagi warga pesisir.",
          "Alih fungsi lahan hanya berdampak pada ekonomi tanpa dampak lingkungan.",
          "Gelombang laut tidak berkaitan dengan keberadaan mangrove.",
        ],
        correctIndex: 0,
        explanation:
          "Bacaan menyajikan dua sisi: pendapatan tambak naik jangka pendek, tetapi perlindungan pesisir dan hasil tangkapan menurun. Opsi A menangkap keterkaitan itu.",
      },
      {
        id: "lbi-8-2",
        passage:
          "Pembangunan jalan tol di suatu wilayah mempersingkat waktu tempuh ke kota. Akibatnya, lahan di sekitar pintu tol berubah menjadi kawasan pergudangan dan harga tanah meningkat tajam, sementara sebagian petani penggarap terdorong keluar dari lahannya.",
        prompt: "Simpulan lintas-disiplin yang paling tepat dari bacaan tersebut adalah...",
        options: [
          "Pembangunan infrastruktur hanya membawa manfaat tanpa konsekuensi sosial.",
          "Perubahan aksesibilitas dapat mengubah tata guna lahan dan menimbulkan tekanan sosial-ekonomi.",
          "Harga tanah tidak dipengaruhi oleh pembangunan jalan.",
          "Petani penggarap diuntungkan oleh seluruh proyek jalan tol.",
          "Pergudangan selalu menurunkan nilai lahan.",
        ],
        correctIndex: 1,
        explanation:
          "Jalan tol mengubah aksesibilitas, memicu pergudangan dan kenaikan harga tanah, sekaligus menekan petani penggarap. Opsi B merangkum keterkaitan geografis, ekonomi, dan sosial tersebut.",
      },
      {
        id: "lbi-8-3",
        passage:
          "Kekeringan panjang pada abad ke-19 mendorong migrasi penduduk dari desa ke kota pelabuhan. Di pelabuhan, mereka bekerja di sektor perdagangan dan jasa, sehingga kota tumbuh lebih cepat dan muncul permukiman padat.",
        prompt: "Keterkaitan antara faktor lingkungan dan perubahan sosial dalam bacaan tersebut adalah...",
        options: [
          "Kekeringan mendorong migrasi yang mempercepat pertumbuhan kota dan permukiman padat.",
          "Migrasi ke kota menyebabkan kekeringan panjang.",
          "Pertumbuhan kota tidak berkaitan dengan migrasi.",
          "Penduduk desa tetap tinggal dan tidak mencari pekerjaan.",
          "Kota pelabuhan menolak seluruh pendatang.",
        ],
        correctIndex: 0,
        explanation:
          "Faktor lingkungan (kekeringan) mendorong migrasi, lalu migrasi mengubah struktur pekerjaan dan pertumbuhan kota. Opsi B membalik arah sebab-akibat.",
      },
    ],
  },
  {
    summary:
      "Pemahaman makna tersirat dan simpulan bacaan panjang menuntut kemampuan menghubungkan petunjuk teks untuk menarik kesimpulan yang tidak tertulis secara langsung.",
    keyPoints: [
      "Simpulan tersirat harus berpijak pada tindakan, dialog, atau detail yang disebut teks.",
      "Bedakan informasi tersurat (tertulis jelas) dan tersirat (perlu disimpulkan).",
      "Hindari pilihan yang melampaui bukti teks atau bertentangan dengan detail cerita.",
    ],
    commonTrap:
      "Memilih simpulan yang terasa masuk akal secara umum tetapi tidak memiliki dukungan kalimat dalam bacaan.",
    questions: [
      {
        id: "lbi-9-1",
        passage:
          "Setiap pagi, Pak Rudi membuka warungnya pukul lima. Ia sengaja menyiapkan nasi uduk dalam porsi kecil dengan harga terjangkau karena banyak pelajar yang mampir sebelum sekolah. Warungnya memang tidak pernah sepi, tetapi ia tak pernah memperluas ruang. Ia lebih memilih menambah meja lipat di depan agar pelanggan tetap bisa duduk dekat dengan kenalannya.",
        prompt: "Simpulan tersirat tentang sikap Pak Rudi adalah...",
        options: [
          "Ia mengutamakan harga murah dan suasana akrab bagi pelanggan ketimbang memperbesar warung.",
          "Ia ingin menutup warungnya karena terlalu ramai.",
          "Ia hanya menjual makanan untuk orang dewasa.",
          "Ia tidak memedulikan pelanggannya.",
          "Ia berencana memindahkan warung ke sekolah.",
        ],
        correctIndex: 0,
        explanation:
          "Porsi kecil harga terjangkau untuk pelajar dan tambahan meja lipat agar pelanggan duduk dekat kenalan menunjukkan ia mengutamakan keterjangkauan dan suasana akrab, bukan perluasan ruang.",
      },
      {
        id: "lbi-9-2",
        passage:
          "Ketika banjir melanda, warga RW 05 bergiliran menyalakan pompa portabel di gang sempit. Mesin besar dari kelurahan tidak bisa masuk ke lorong yang lebarnya hanya satu meter. Karena itu, mereka menyimpan iuran untuk membeli pompa kecil sendiri.",
        prompt: "Makna tersirat dari tindakan warga tersebut adalah...",
        options: [
          "Warga menolak bantuan pemerintah.",
          "Keterbatasan akses membuat warga mandiri mengatasi masalah banjir.",
          "Pompa portabel lebih mahal daripada pompa kelurahan.",
          "Gang sempit menyebabkan banjir pertama kali.",
          "Iuran warga digunakan untuk membeli mesin besar.",
        ],
        correctIndex: 1,
        explanation:
          "Mesin besar tidak bisa masuk gang sempit, sehingga warga bergiliran dan mengumpulkan iuran untuk pompa kecil. Ini menunjukkan kemandirian akibat keterbatasan akses, bukan penolakan bantuan.",
      },
      {
        id: "lbi-9-3",
        passage:
          "Dosen mata kuliah statistik mengembalikan tugas dengan banyak catatan, tetapi tidak menuliskan nilai akhir. Ia meminta mahasiswa merevisi dan mengumpulkan kembali. Beberapa mahasiswa mengeluh, namun pada pertemuan terakhir mereka menyadari bahwa kesalahan yang sama tidak terulang pada ujian.",
        prompt: "Simpulan yang paling sesuai tentang dampak catatan revisi dosen adalah...",
        options: [
          "Catatan revisi membantu mahasiswa memahami kesalahan sebelum ujian.",
          "Dosen tidak pernah memberikan umpan balik.",
          "Mahasiswa tidak merasakan manfaat revisi apa pun.",
          "Nilai akhir langsung diberikan sebelum revisi.",
          "Kesalahan mahasiswa meningkat pada ujian.",
        ],
        correctIndex: 0,
        explanation:
          "Mahasiswa sempat mengeluh, tetapi pada akhirnya menyadari kesalahan yang sama tidak terulang pada ujian. Ini menunjukkan catatan dan revisi membantu pemahaman mereka.",
      },
    ],
  },
]
