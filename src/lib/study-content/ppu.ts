import type { TopicStudyContent } from "./types"

export const PPU_CONTENT: TopicStudyContent[] = [
  {
    summary:
      "Ide pokok adalah gagasan inti yang menaungi seluruh paragraf, sedangkan topik adalah pokok pembicaraan yang lebih umum.",
    keyPoints: [
      "Ide pokok biasanya terdapat pada kalimat utama yang didukung kalimat penjelas.",
      "Bedakan topik (apa yang dibahas) dengan ide pokok (pernyataan inti tentang topik tersebut).",
      "Kalimat penjelas tidak boleh lebih luas daripada kalimat utama.",
    ],
    commonTrap:
      "Memilih kalimat penjelas yang menarik atau mengandung data sebagai ide pokok, padahal inti paragraf ada pada kalimat lain.",
    questions: [
      {
        id: "ppu-0-1",
        passage:
          "Kurang tidur dapat menurunkan konsentrasi belajar. Siswa yang tidur kurang dari enam jam sering kesulitan mengingat materi. Oleh karena itu, waktu tidur yang cukup perlu menjadi bagian dari jadwal belajar.",
        prompt: "Gagasan utama bacaan tersebut adalah...",
        options: [
          "Siswa perlu mengatur jadwal belajar malam.",
          "Kurang tidur berdampak pada konsentrasi belajar sehingga tidur cukup penting.",
          "Semua siswa tidur kurang dari enam jam.",
          "Kemampuan mengingat tidak dipengaruhi oleh tidur.",
          "Belajar malam lebih baik daripada tidur malam.",
        ],
        correctIndex: 1,
        explanation:
          "Kalimat pertama menyatakan gagasan utama (kurang tidur menurunkan konsentrasi), kalimat kedua mendukung, dan kalimat ketiga menyimpulkan pentingnya tidur cukup.",
      },
      {
        id: "ppu-0-2",
        passage:
          "Penggunaan plastik sekali pakai terus meningkat. Di sisi lain, proses penguraiannya memerlukan waktu sangat lama. Berbagai komunitas kini mengampanyekan penggunaan tas kain sebagai alternatif.",
        prompt: "Topik bacaan tersebut adalah...",
        options: [
          "Penggunaan plastik sekali pakai dan alternatifnya",
          "Cara membuat tas kain",
          "Sejarah industri plastik",
          "Dampak globalisasi ekonomi",
          "Kegiatan belajar komunitas",
        ],
        correctIndex: 0,
        explanation:
          "Seluruh kalimat membahas plastik sekali pakai dan alternatif tas kain. Opsi lain hanya menyinggung detail atau tidak dibahas.",
      },
      {
        id: "ppu-0-3",
        passage:
          "Batik tidak sekadar kain bermotif. Motif batik menyimpan makna budaya yang diwariskan turun-temurun. Oleh sebab itu, melestarikan batik berarti menjaga pengetahuan budaya di baliknya.",
        prompt: "Inti bacaan tersebut adalah...",
        options: [
          "Batik hanya bernilai ekonomi.",
          "Motif batik tidak memiliki makna.",
          "Melestarikan batik berarti menjaga nilai budaya yang tersimpan di dalamnya.",
          "Batik diwariskan tanpa proses belajar.",
          "Pengetahuan budaya tidak berkaitan dengan batik.",
        ],
        correctIndex: 2,
        explanation:
          "Kalimat penutup menegaskan inti bacaan: melestarikan batik sama dengan menjaga pengetahuan budaya di balik motifnya.",
      },
    ],
  },
  {
    summary:
      "Makna kata dapat bersifat denotatif (arti harfiah), konotatif (nilai rasa tambahan), atau kontekstual (sesuai pemakaian dalam kalimat).",
    keyPoints: [
      "Makna kontekstual ditentukan oleh kata-kata di sekitar kata sasaran.",
      "Denotasi adalah arti kamus dasar, sedangkan konotasi mengandung penilaian atau perasaan.",
      "Periksa kolokasi dan jenis kalimat untuk membedakan makna harfiah dan kiasan.",
    ],
    commonTrap:
      "Memilih arti kamus paling umum tanpa mencocokkannya dengan konteks kalimat.",
    questions: [
      {
        id: "ppu-1-1",
        prompt:
          "Makna kata 'bintang' pada kalimat 'Rina menjadi bintang di bidang matematika di sekolahnya' adalah...",
        options: [
          "Benda langit yang memancarkan cahaya",
          "Orang yang paling menonjol atau berprestasi",
          "Penghargaan berbentuk lambang",
          "Cahaya yang tampak di malam hari",
          "Nama sebuah rasi bintang",
        ],
        correctIndex: 1,
        explanation:
          "Dalam konteks prestasi, 'bintang' berarti orang yang paling menonjol atau berprestasi, bukan benda langit secara harfiah.",
      },
      {
        id: "ppu-1-2",
        prompt:
          "Makna konotatif kata 'kering' pada kalimat 'Pidatonya kering dan membosankan' adalah...",
        options: [
          "Tidak mengandung air",
          "Membosankan dan tanpa daya tarik",
          "Sudah dipanen",
          "Tidak subur",
          "Cepat mengering",
        ],
        correctIndex: 1,
        explanation:
          "Dalam konteks pidato, 'kering' berkonotasi tidak menarik, membosankan, atau tanpa semangat. Arti 'tidak mengandung air' adalah makna denotatif.",
      },
      {
        id: "ppu-1-3",
        prompt:
          "Kalimat yang menggunakan kata 'membuntuti' secara denotatif (harfiah) adalah...",
        options: [
          "Kucing itu membuntuti pemiliknya dari dapur hingga ke teras.",
          "Ketakutan membuntuti langkahnya sejak kejadian itu.",
          "Keraguan masih membuntuti keputusan tersebut.",
          "Bayang-bayang masa lalu membuntuti kehidupannya.",
          "Tekanan ekonomi membuntuti warga desa.",
        ],
        correctIndex: 0,
        explanation:
          "Denotasi 'membuntuti' adalah mengikuti dari belakang secara fisik, seperti pada opsi A. Opsi lain memakai makna kiasan.",
      },
    ],
  },
  {
    summary:
      "Hubungan semantik mencakup sinonim (makna sama), antonim (makna berlawanan), dan analogi hubungan antarkata.",
    keyPoints: [
      "Sinonim dan antonim harus mempertimbangkan kelas kata dan konteks pemakaian.",
      "Pada soal analogi, tentukan hubungan pasangan kata pertama (alat, pelaku, tempat, hasil, atau sifat).",
      "Pastikan pasangan jawaban memiliki hubungan yang sama dan arah yang sama.",
    ],
    commonTrap:
      "Memilih kata yang hanya mirip bunyinya atau sekadar satu tema, tanpa memeriksa hubungan makna yang tepat.",
    questions: [
      {
        id: "ppu-2-1",
        prompt:
          "Sinonim kata 'kontribusi' dalam kalimat 'Penelitian itu memberikan kontribusi besar bagi dunia kesehatan' adalah...",
        options: ["sumbangan", "tantangan", "hambatan", "persaingan", "keuntungan"],
        correctIndex: 0,
        explanation:
          "'Kontribusi' berarti sumbangan atau peran yang diberikan. Kata 'tantangan', 'hambatan', dan 'persaingan' tidak memiliki makna yang sama.",
      },
      {
        id: "ppu-2-2",
        prompt: "Antonim kata 'stabil' adalah...",
        options: ["mantap", "berubah-ubah", "tetap", "kokoh", "seimbang"],
        correctIndex: 1,
        explanation:
          "'Stabil' berarti tidak berubah atau tetap keadaan; antonimnya adalah 'berubah-ubah'. Opsi lain bersinonim atau dekat maknanya dengan stabil.",
      },
      {
        id: "ppu-2-3",
        prompt:
          "Pasangan kata 'guru : mengajar' memiliki hubungan yang sama dengan pasangan kata...",
        options: [
          "petani : sawah",
          "penulis : menulis",
          "dokter : rumah sakit",
          "koki : masakan",
          "nelayan : laut",
        ],
        correctIndex: 1,
        explanation:
          "Guru adalah pelaku yang melakukan kegiatan mengajar. Pasangan yang setara adalah penulis (pelaku) : menulis (kegiatan). Opsi lain menunjukkan tempat atau hasil.",
      },
    ],
  },
  {
    summary:
      "Afiksasi adalah penambahan imbuhan (awalan, akhiran, konfiks) pada kata dasar yang dapat mengubah kelas kata dan makna.",
    keyPoints: [
      "Kenali jenis imbuhan: prefiks (me-, ber-, di-, ke-), sufiks (-kan, -an, -i), dan konfiks (ke-an, pe-an).",
      "Imbuhan dapat mengubah makna menjadi alat, hasil, tempat, atau proses.",
      "Tentukan kata dasar terlebih dahulu sebelum menentukan imbuhan yang digunakan.",
    ],
    commonTrap:
      "Menganggap seluruh awalan 'me-' selalu berarti melakukan tindakan, padahal maknanya bergantung pada kata dasar dan konteks.",
    questions: [
      {
        id: "ppu-3-1",
        prompt:
          "Kata 'tuliskan' pada kalimat 'Tuliskan namamu di lembar jawaban!' mengandung imbuhan...",
        options: ["awalan me-", "akhiran -kan", "awalan di-", "akhiran -i", "konfiks ke-an"],
        correctIndex: 1,
        explanation:
          "Kata 'tuliskan' berasal dari kata dasar 'tulis' ditambah akhiran (sufiks) -kan, yang berarti menyuruh melakukan tindakan menulis.",
      },
      {
        id: "ppu-3-2",
        prompt: "Kata 'kekuasaan' dibentuk dari kata dasar 'kuasa' dengan menambahkan...",
        options: ["konfiks ke-an", "awalan ke- saja", "akhiran -an saja", "konfiks pe-an", "konfiks ber-an"],
        correctIndex: 0,
        explanation:
          "'Kekuasaan' terbentuk dari 'kuasa' + ke-an. Karena kedua imbuhan itu muncul bersama dan tidak lazim dipisah sebagai 'kekuasa' atau 'kuasaan', bentuknya disebut konfiks ke-an.",
      },
      {
        id: "ppu-3-3",
        prompt:
          "Imbuhan -an pada kata 'bacaan' dalam kalimat 'Bacaan itu sangat menarik' menyatakan makna...",
        options: [
          "hasil atau sesuatu yang dibaca",
          "alat untuk membaca",
          "orang yang membaca",
          "tempat membaca",
          "cara membaca",
        ],
        correctIndex: 0,
        explanation:
          "Dalam konteks tersebut, 'bacaan' merujuk pada bahan atau sesuatu yang dibaca, yaitu hasil dari kegiatan membaca.",
      },
    ],
  },
  {
    summary:
      "Frasa adalah kelompok kata bermakna dengan satu inti tanpa predikat, sedangkan klausa memiliki subjek dan predikat.",
    keyPoints: [
      "Tentukan inti frasa untuk mengenali jenisnya: nominal, verbal, adjektival, atau preposisional.",
      "Pola kalimat dasar meliputi S-P, S-P-O, S-P-Pel, dan S-P-O-K.",
      "Klausa dapat menjadi bagian kalimat, sedangkan frasa belum memiliki predikat.",
    ],
    commonTrap:
      "Menyebut frasa sebagai klausa hanya karena terdiri atas beberapa kata, padahal tidak ada subjek dan predikat.",
    questions: [
      {
        id: "ppu-4-1",
        prompt: "Frasa 'buku baru di rak' merupakan jenis frasa...",
        options: ["frasa nominal", "frasa verbal", "frasa adjektival", "frasa preposisional", "klausa"],
        correctIndex: 0,
        explanation:
          "Inti frasa tersebut adalah kata benda 'buku', sehingga tergolong frasa nominal. Kata 'baru' dan 'di rak' hanya memperluas inti.",
      },
      {
        id: "ppu-4-2",
        prompt: "Kalimat 'Ayah membaca koran di teras.' memiliki pola...",
        options: ["S-P-K", "S-P-O", "S-P-O-K", "P-O-K", "S-P-Pel-K"],
        correctIndex: 2,
        explanation:
          "Ayah = subjek, membaca = predikat, koran = objek, di teras = keterangan tempat. Polanya S-P-O-K.",
      },
      {
        id: "ppu-4-3",
        prompt: "Manakah yang termasuk klausa?",
        options: [
          "sedang membaca buku",
          "adik membaca buku",
          "buku yang tebal",
          "di ruang kelas",
          "sangat rapi",
        ],
        correctIndex: 1,
        explanation:
          "'Adik membaca buku' memiliki subjek (adik) dan predikat (membaca), sehingga merupakan klausa. Opsi lain hanya frasa.",
      },
    ],
  },
  {
    summary:
      "Kalimat efektif memenuhi syarat kesatuan gagasan, kehematan, kepaduan, dan kelogisan sehingga pesannya tersampaikan tepat.",
    keyPoints: [
      "Setiap kalimat efektif memiliki subjek dan predikat yang jelas.",
      "Hindari pemborosan kata, misalnya 'para siswa-siswa' atau 'saling membantu satu sama lain'.",
      "Kalimat efektif tidak diawali kata depan (di, bagi, untuk) di depan subjek.",
    ],
    commonTrap:
      "Menganggap kalimat panjang dan formal pasti efektif, padahal bisa kehilangan subjek atau memakai kata berulang.",
    questions: [
      {
        id: "ppu-5-1",
        prompt: "Manakah kalimat di bawah ini yang memenuhi kaidah kalimat efektif?",
        options: [
          "Bagi semua peserta ujian diharapkan hadir tepat waktu.",
          "Dalam rapat kemarin membahas rencana perbaikan sistem evaluasi.",
          "Kami membicarakan tentang rencana perbaikan sistem evaluasi.",
          "Para mahasiswa sedang mendiskusikan hasil penelitian terbaru di aula.",
          "Karena hujan deras, sehingga jalan menuju kampus menjadi macet.",
        ],
        correctIndex: 3,
        explanation:
          "Opsi D memiliki subjek jelas ('Para mahasiswa') dan predikat aktif ('sedang mendiskusikan') tanpa kata depan di awal subjek atau konjungsi ganda. Opsi A, B, C, dan E melanggar syarat kalimat efektif.",
      },
      {
        id: "ppu-5-2",
        prompt: "Kalimat yang tidak efektif karena pemborosan kata adalah...",
        options: [
          "Para siswa-siswa berbaris di lapangan.",
          "Para siswa berbaris di lapangan.",
          "Siswa berbaris rapi di lapangan.",
          "Para siswa berbaris dengan tertib.",
          "Siswa kelas XII berbaris di lapangan.",
        ],
        correctIndex: 0,
        explanation:
          "Kata 'para' sudah menyatakan jamak, sehingga tidak perlu diikuti bentuk ulang 'siswa-siswa'. Opsi A boros kata; opsi lain sudah efektif.",
      },
      {
        id: "ppu-5-3",
        prompt: "Kalimat 'Kami saling membantu satu sama lain' tidak efektif karena...",
        options: [
          "tidak memiliki subjek",
          "tidak memiliki predikat",
          "menggunakan kata kerja pasif",
          "terlalu pendek",
          "kata 'saling' dan 'satu sama lain' bermakna sama",
        ],
        correctIndex: 4,
        explanation:
          "'Saling' dan 'satu sama lain' sama-sama menyatakan hubungan timbal balik sehingga salah satunya mubazir. Cukup 'Kami saling membantu' atau 'Kami membantu satu sama lain'.",
      },
    ],
  },
  {
    summary:
      "Tujuan, sikap, dan keberpihakan penulis dapat dikenali dari pilihan kata, kalimat penilaian, dan arah argumen dalam teks.",
    keyPoints: [
      "Tujuan penulis biasanya terlihat dari kata kerja seperti mengajak, mengkritik, menjelaskan, atau membandingkan.",
      "Sikap penulis tampak pada kata bermuatan penilaian (seharusnya, sayangnya, berhasil, gagal).",
      "Keberpihakan ditunjukkan oleh pilihan bukti dan pihak yang dibela atau diserang.",
    ],
    commonTrap:
      "Mengira teks yang menyajikan data pasti netral, padahal pemilihan dan penekanan data dapat menunjukkan keberpihakan.",
    questions: [
      {
        id: "ppu-6-1",
        passage:
          "Pemerintah daerah seharusnya tidak terburu-buru menaikkan tarif angkutan umum sebelum memastikan layanan tetap terjangkau bagi pekerja berpenghasilan rendah. Kenaikan tanpa jaminan itu hanya akan membebani warga.",
        prompt: "Sikap penulis terhadap rencana kenaikan tarif adalah...",
        options: [
          "Mendukung sepenuhnya",
          "Menolak jika dilakukan tanpa jaminan keterjangkauan",
          "Netral tanpa penilaian",
          "Menganggap kenaikan tidak perlu dibahas",
          "Mendukung karena pekerja sudah mampu",
        ],
        correctIndex: 1,
        explanation:
          "Penulis tidak menolak kenaikan secara mutlak, tetapi menolak kenaikan yang terburu-buru dan tanpa jaminan keterjangkauan. Terlihat dari kata 'seharusnya tidak' dan 'hanya akan membebani'.",
      },
      {
        id: "ppu-6-2",
        passage:
          "Membaca label komposisi pada kemasan makanan membantu konsumen menghindari bahan yang tidak sesuai dengan kebutuhannya. Oleh karena itu, artikel ini mengajak pembaca membiasakan diri membaca label sebelum membeli produk.",
        prompt: "Tujuan penulis dalam bacaan tersebut adalah...",
        options: [
          "Menginformasikan cara memproduksi kemasan",
          "Mengajak pembaca membaca label makanan sebelum membeli",
          "Mengkritik produsen makanan",
          "Menjelaskan sejarah label",
          "Menghibur pembaca dengan cerita",
        ],
        correctIndex: 1,
        explanation:
          "Kalimat terakhir secara eksplisit menyebut tujuan penulis: mengajak pembaca membiasakan diri membaca label sebelum membeli produk.",
      },
      {
        id: "ppu-6-3",
        passage:
          "Produk X yang saya gunakan setiap hari selalu membuat saya merasa lebih segar. Saya yakin produk ini paling cocok untuk semua orang.",
        prompt: "Pernyataan yang paling menunjukkan keberpihakan penulis adalah...",
        options: [
          "Produk X membuat saya merasa lebih segar.",
          "Saya yakin produk ini paling cocok untuk semua orang.",
          "Saya menggunakan produk X setiap hari.",
          "Produk X dijual dalam kemasan botol.",
          "Saya membeli produk X di toko dekat rumah.",
        ],
        correctIndex: 1,
        explanation:
          "Opsi B berisi klaim subjektif dan generalisasi berlebihan ('paling cocok untuk semua orang') yang menunjukkan keberpihakan. Opsi lain berupa pengalaman atau fakta pribadi yang lebih terbatas.",
      },
    ],
  },
  {
    summary:
      "Bahasa Panda menguji kemampuan menemukan aturan sandi atau pola bahasa buatan dari contoh yang diberikan, lalu menerapkannya pada kasus baru.",
    keyPoints: [
      "Bandingkan pasangan kata asli dan sandi huruf demi huruf untuk menemukan pergeseran atau substitusi.",
      "Pada bahasa buatan, cocokkan posisi kata yang sama di beberapa kalimat untuk mengetahui artinya.",
      "Uji aturan yang ditemukan pada semua contoh sebelum memilih jawaban.",
    ],
    commonTrap:
      "Menerapkan aturan hanya pada sebagian huruf atau kata, lalu lupa memeriksa konsistensinya pada contoh lain.",
    questions: [
      {
        id: "ppu-7-1",
        prompt:
          "Dalam sebuah sandi, 'KUCING' ditulis 'LVDJOH' (setiap huruf digeser satu ke depan dalam abjad). Bentuk sandi untuk 'ANJING' adalah...",
        options: ["BOKJOH", "BOKJOG", "BPKJOH", "BNJOH", "BOKHOJ"],
        correctIndex: 0,
        explanation:
          "Setiap huruf maju satu: A→B, N→O, J→K, I→J, N→O, G→H. Jadi 'ANJING' menjadi 'BOKJOH'.",
      },
      {
        id: "ppu-7-2",
        passage:
          "Perhatikan pola bahasa buatan berikut: 'kora mela' berarti 'rumah besar'; 'tika mela' berarti 'mobil besar'.",
        prompt: "Arti kata 'kora' pada bahasa buatan tersebut adalah...",
        options: ["besar", "rumah", "mobil", "jalan", "kecil"],
        correctIndex: 1,
        explanation:
          "'Mela' selalu muncul untuk makna 'besar', sehingga 'kora' berarti 'rumah' dan 'tika' berarti 'mobil'.",
      },
      {
        id: "ppu-7-3",
        prompt:
          "Jika setiap huruf vokal dalam kata diganti dengan huruf setelahnya dalam urutan A→E, I→O, U→A dan huruf konsonan tetap, maka 'BUKU' menjadi...",
        options: ["BAKA", "BIKA", "BAKO", "BEKA", "BUKU"],
        correctIndex: 0,
        explanation:
          "B tetap, U→A, K tetap, U→A. Jadi 'BUKU' berubah menjadi 'BAKA'.",
      },
    ],
  },
]
