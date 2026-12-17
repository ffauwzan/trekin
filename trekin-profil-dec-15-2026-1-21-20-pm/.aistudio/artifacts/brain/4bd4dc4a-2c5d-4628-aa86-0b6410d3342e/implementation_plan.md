# Penyederhanaan Halaman: Hapus Form Catat Aktivitas

Pembaruan antarmuka Trekin Profil untuk membersihkan seluruh formulir pencatatan aktivitas belajar—baik kartu **Catat sesi cepat**, tombol **Catat Belajar**, maupun tab pencatatan sesi fokus, checklist materi, dan skor tryout—sehingga halaman berfokus penuh pada tampilan **Profil & XP**, **Misi Belajar**, **Lencana Subtes**, **Pencapaian**, **Ubah Target Profil**, dan **Cadangan Data**.

## User Review & Critical Decisions

> [!IMPORTANT]
> Keputusan berikut dikonfirmasi dari jawaban Anda dan menjadi acuan pembaruan ini:

- **Penghapusan Menyeluruh Form Catat Aktivitas**: Kartu *Catat sesi cepat*, tombol *Catat Belajar* di header, tombol *Catat sesi* pada detail lencana, serta seluruh tab input sesi fokus, materi, dan tryout dihapus sepenuhnya.
- **Pertahankan Ubah Target Profil**: Pengguna tetap dapat mengubah nama, PTN tujuan, jurusan, dan target skor (serta opsi reset progres) melalui dialog ringkas **Ubah Target Profil**.
- **Pertahankan Fitur Inti Halaman**: Seluruh fitur Profil & XP, Misi Belajar dengan tombol **Klaim XP**, Pin Lencana Unggulan (beserta *UndoToast*), dek 2 kolom slide kanan-kiri **Lencana Subtes** & **Pencapaian**, serta **Cadangan Data** JSON tetap berfungsi penuh.

---

## 1. Overview & Core Concept

- **What It Does**: Menyajikan halaman profil belajar Trekin yang jauh lebih bersih, fokus, dan bebas dari form pengisian sesi atau tryout manual, sembari mempertahankan seluruh visualisasi progres, klaim XP misi, penyematan lencana unggulan, pengubahan target PTN, serta ekspor/impor cadangan data JSON.
- **Target Audience / Persona**: Pengguna yang menginginkan halaman profil murni untuk memantau level, XP, lencana subtes, pencapaian, misi belajar, dan mengatur target PTN tanpa gangguan widget pencatatan aktivitas.
- **Key Value**: Mengurangi kepadatan visual di kolom samping dan header sehingga tata letak 1 halaman menjadi lebih lega, cepat dipindai di mobile maupun desktop, dan tetap konsisten dengan desain asli komponen Trekin Profil.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Header Bersih dengan Aksi Ubah Target**: Bilah atas menampilkan wordmark **Trekin**, tautan lompat cepat bagian halaman (`Profil`, `Misi`, `Lencana`, `Pencapaian`, `Cadangan`), serta tombol aksi **Ubah Target** yang membuka dialog pengaturan profil.
  2. **Hero Profil & XP**: Menampilkan inisial, nama, level & peringkat, target kampus/jurusan/skor (dengan tombol edit cepat), bilah XP, metrik 3 kolom (*Pencapaian*, *Lencana*, *Fokus*), serta rak lencana *Unggulan* yang dapat dilepas-pasang.
  3. **Misi Belajar**: Misi yang telah memenuhi syarat langsung menampilkan tombol hijau taktil **`Klaim +XX XP`**, misi yang sudah diklaim menampilkan status **`Terklaim`**, dan misi yang masih berjalan menampilkan bilah progres beserta status progres tanpa memicu form pencatatan aktivitas.
  4. **Lencana Subtes & Pencapaian (2 Kolom Slide)**: Kedua bagian mempertahankan dek 2 kolom yang dapat digeser kanan-kiri dan diketuk untuk melihat detail (termasuk tombol Pin Unggulan di detail lencana, tanpa tombol catat sesi).
  5. **Kolom Samping Lebih Ringkas**: Kolom samping kini hanya berisi **Pencapaian** dan **Cadangan Data** (Export/Import JSON), membuat tinggi halaman jauh lebih ringkas dan seimbang.
  6. **Dialog Ubah Target Profil**: Dialog tunggal tanpa tab berisi input Nama, PTN Tujuan, Program Studi, Target Skor, serta tombol simpan dan opsi reset data.

- **Visual Identity & Theme**:
  - Mempertahankan skema light modern taktil (`#F8FAFC` latar, `#FFFFFF` kartu, aksen biru `#2563EB`, aksen hijau `#059669`), tipografi `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`), dan tanpa elemen kontrol yang tidak terhubung.

- **Interactive Feedback & Motion**:
  - Efek tekan taktil pada tombol klaim XP, navigasi slide 2 kolom yang mulus, serta notifikasi status saat menyimpan target profil atau melakukan ekspor/impor cadangan JSON.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Mengganti Tombol Aksi Misi Belum Selesai dengan Indikator Progres Jelas**
  - *Chosen Approach*: Pada misi yang belum mencapai target, tombol pemicu form catat aktivitas dihapus dan digantikan oleh label status progres yang bersih (misalnya `Belum selesai`), sedangkan misi yang selesai tetap memiliki tombol aktif `Klaim +XX XP`.
  - *Why*: Mencegah adanya tombol mati atau tombol yang membuka form yang sudah diminta untuk dihapus.
  - *Alternatives Considered*: Menghapus kartu misi seluruhnya; ditolak karena fitur klaim XP misi merupakan bagian inti profil.

- **Decision 2: Memusatkan Edit Profil ke Satu Dialog Tunggal Tanpa Tab**
  - *Chosen Approach*: Menyederhanakan dialog modal agar langsung menampilkan formulir *Ubah Target Profil* tanpa tab navigasi.
  - *Why*: Mengurangi klik dan menjaga antarmuka tetap minimalis sesuai cakupan fitur yang dipertahankan.
  - *Alternatives Considered*: Meletakkan form edit profil secara permanen di halaman; ditolak agar area kartu profil tetap ramping.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌────────────────────────────────────────────────────────────────────┐
│                Trekin One-Page Container (max-w-5xl)               │
│  Top Bar: Trekin · Nav Links (Profil..Cadangan) · [Ubah Target]    │
├────────────────────────────────────────────────────────────────────┤
│  Hero Profil & XP  (Avatar · Lv/Rank · Target · Metrics · Unggulan)│
├────────────────────────────────────┬───────────────────────────────┤
│  Kolom Utama                       │  Kolom Samping                │
│  ┌──────────────────────────────┐  │  ┌─────────────────────────┐  │
│  │ Misi Belajar (Progres+Klaim) │  │  │ Pencapaian (2-Col Slide)│  │
│  └──────────────────────────────┘  │  │  └─ Ketuk -> Detail Card│  │
│  ┌──────────────────────────────┐  │  └─────────────────────────┘  │
│  │ Lencana Subtes (2-Col Slide) │  │  ┌─────────────────────────┐  │
│  │  • Filter + Geser Kiri/Kanan │  │  │ Cadangan Data (JSON)    │  │
│  │  • Ketuk -> Detail + Pin     │  │  │  • Export / Import      │  │
│  └──────────────────────────────┘  │  └─────────────────────────┘  │
└────────────────────────────────────┴───────────────────────────────┘
│  Overlays: Dialog Ubah Target Profil · Panel Lencana/Pencapaian    │
└────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - Data profil (`trekin_onboarding`), progres tersimpan (`trekin-timer`, `trekin-checklist-v2`, `trekin-tryout-v2`), pin unggulan (`profile:pinned-badges`), dan klaim misi (`profile:claimed-missions`) tetap dibaca dan dipulihkan melalui fitur **Cadangan Data** (Export/Import JSON).
  - Fungsi mutasi aktivitas manual tidak lagi dipanggil dari UI, sementara `saveOnboardingProfile` dan `clearAllTrekinProgress` tetap aktif untuk dialog *Ubah Target Profil*.

- **Interactive Component & State Mapping**:
  - **Header & Hero Edit Trigger**: Tombol *Ubah Target* di header maupun ikon pensil di kartu profil sama-sama membuka dialog *Ubah Target Profil*.
  - **Misi Belajar**: Hanya merender tombol interaktif **`Klaim +XX XP`** ketika `isDone && !isDoneClaimed`; status selesai-terklaim maupun dalam-progres ditampilkan secara informatif tanpa tombol mati.
  - **Detail Lencana (`BadgeDetail`)**: Menampilkan informasi subtes, progres, dan tombol *Sematkan ke Unggulan* serta *Kembali ke daftar*, tanpa tombol pencatatan sesi.
