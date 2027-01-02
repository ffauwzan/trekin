# Trekin

Trekin adalah dashboard persiapan UTBK-SNBT untuk siswa SMA, gap year, dan pejuang SNBT yang ingin mengatur target, menyusun rencana belajar, memantau progres materi, mencatat tryout, serta mengevaluasi kesiapan secara terstruktur.

> Trekin menggunakan Next.js static export untuk Cloudflare Pages. Data belajar utama disimpan di localStorage browser, sedangkan akses, sesi, quota scan, dan migrasi D1 memakai Cloudflare Pages Functions/D1.

## Ringkasan

- 80 butir materi dalam 7 subtes.
- 4 subtes Tes Potensi Skolastik.
- 3 subtes Tes Literasi.
- Dashboard utama berbasis hash routing di `/overview`.
- Penyimpanan progres utama di localStorage browser.
- Akses dashboard berbasis sesi cookie dan Cloudflare D1.
- Scan gambar tryout memakai Gemini API melalui Cloudflare Pages Function.
- Build static export untuk Cloudflare Pages.

## Fitur utama

### Target dan rencana

- Tetapkan kampus, jurusan, skor aman, dan tanggal target.
- Susun rencana belajar mingguan.
- Buat misi per subtes dan pilih kegiatan:
  - Belajar materi
  - Latihan
  - Tryout
  - Review
- Pantau target kampus/jurusan dan hitung mundur tanggal UTBK.

### Checklist materi

- 80 butir materi dalam 7 subtes.
- Status belajar:
  - Belum
  - Review/Dipelajari
  - Yakin/Paham
- Pengingat review berbasis spaced repetition.
- Pilih materi untuk fokus belajar.
- Pin materi dan subtes yang perlu diprioritaskan.

### Tryout

- Catat sesi tryout dan skor keseluruhan.
- Isi skor 7 subtes untuk setiap sesi.
- Lihat rata-rata, skor tertinggi, skor terakhir, dan histori sesi.
- Bandingkan skor terakhir dengan target.
- Scan gambar hasil tryout untuk mengekstrak:
  - Platform
  - Paket/label tryout
  - Tanggal
  - Skor keseluruhan
  - Skor 7 subtes
- Hasil scan tetap perlu dikonfirmasi pengguna sebelum disimpan.

### Deep Learning

- Timer fokus dan istirahat.
- Pengaturan durasi fokus dan istirahat.
- Zen mode/fullscreen.
- Pemilihan materi aktif.
- Kuis HOTS/Pendalaman.
- Pencatatan sesi fokus dan statistik harian.
- Integrasi dengan streak, review, dan milestone soal.

### Jurnal dan evaluasi

- Catat kesalahan tryout.
- Kelompokkan alasan kesalahan.
- Tinjau kembali catatan dan pola kesalahan.
- Gunakan jurnal untuk evaluasi belajar pribadi.

### Gamifikasi dan profil

- Streak harian.
- Badge dan pencapaian.
- Milestone jumlah soal.
- Pencapaian per subtes.
- Profil belajar Trekin.
- Pin badge dan misi yang ingin ditampilkan.

### Konsultasi

- Informasi kampus/jurusan.
- Konsultasi persiapan SNBT.
- Target kampus dan jurusan.

## Materi per subtes

| Subtes | Singkatan | Jumlah materi |
|---|---:|---:|
| Kemampuan Penalaran Umum | PU | 7 |
| Pengetahuan dan Pemahaman Umum | PPU | 8 |
| Pemahaman Bacaan dan Menulis | PBM | 7 |
| Pengetahuan Kuantitatif | PK | 24 |
| Literasi Ilmu Pengetahuan | LIP | 10 |
| Literasi Bahasa Inggris | LBE | 8 |
| Penalaran Matematika | PM | 16 |
| **Total** |  | **80** |

## Teknologi

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS v4
- Recharts
- Motion
- Lucide React
- Cloudflare Pages
- Cloudflare Pages Functions
- Cloudflare D1
- Wrangler
- Vitest
- Testing Library
- Playwright
- ESLint

## Struktur proyek

```text
.
├── src/
│   ├── app/                 # App Router dan halaman statik
│   ├── components/          # Komponen shared dan layout
│   ├── core/                # Config, database, network, types, usecases
│   └── features/            # Feature-based modules
├── functions/               # Cloudflare Pages Functions
│   ├── api/access/          # Akses, sesi, request, admin
│   └── api/tryout/scan.ts   # Scan gambar tryout dengan Gemini
├── migrations/              # Migrasi Cloudflare D1
├── public/                  # Asset statik, manifest, icons
├── .github/workflows/       # CI/CD Cloudflare Pages
├── next.config.ts           # Static export configuration
├── wrangler.jsonc           # Cloudflare Pages/D1 configuration
└── package.json
```

Feature modules utama:

```text
src/features/
├── campus
├── checklist
├── gamification
├── journal
├── landing
├── overview
├── planner
└── tryout
```

## Menjalankan secara lokal

### Persyaratan

- Node.js 22
- npm
- Wrangler
- Cloudflare account untuk menguji D1/Pages Functions
- Gemini API key untuk menguji scan gambar

### Instalasi

```bash
npm ci
npm run dev
```

Buka:

```text
http://localhost:3000
```

Perintah development biasa tidak menjalankan Cloudflare Pages Functions/D1. Untuk menguji akses, D1, dan endpoint server secara lokal, gunakan Wrangler Pages Dev.

```bash
cp .dev.vars.example .dev.vars
npm run build
npx wrangler pages dev out
```

## Environment variables

Lokal disimpan di `.dev.vars`. Production/preview disimpan sebagai Cloudflare Pages secrets/environment variables.

| Variable | Wajib | Kegunaan |
|---|---:|---|
| `ACCESS_KEY` | Ya untuk akses darurat | Kunci bersama untuk akses dashboard biasa, bukan admin |
| `ADMIN_KEY` | Ya untuk admin | Membuka `/admin` dan API admin |
| `SESSION_SECRET` | Ya | Meng-hash token sesi dan mengamankan sesi |
| `GEMINI_API_KEY` | Untuk scan gambar | API key Gemini untuk endpoint scan tryout |
| `GEMINI_MODEL` | Tidak | Model Gemini. Default: `gemini-2.5-flash` |

Contoh `.dev.vars.example`:

```bash
ACCESS_KEY=ganti-dengan-access-key-lokal
ADMIN_KEY=ganti-dengan-admin-key-lokal
SESSION_SECRET=ganti-dengan-string-acak-panjang-min-32-karakter

GEMINI_API_KEY=ganti-dengan-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
```

Jangan commit `.dev.vars` atau credential asli.

### Cloudflare Pages secrets

```bash
npx wrangler pages secret put ADMIN_KEY --project-name=trekin
npx wrangler pages secret put ACCESS_KEY --project-name=trekin
npx wrangler pages secret put SESSION_SECRET --project-name=trekin
npx wrangler pages secret put GEMINI_API_KEY --project-name=trekin
```

`GEMINI_MODEL` dapat diatur sebagai environment variable biasa karena memiliki default model.

## Cloudflare D1

Konfigurasi database ada di `wrangler.jsonc`:

```jsonc
{
  "binding": "DB",
  "database_name": "trekin-db",
  "database_id": "1ce6915d-655c-4ac4-94a5-6d3af14f1cc0"
}
```

### Migrasi

```bash
npx wrangler d1 migrations apply trekin-db --local
npx wrangler d1 migrations apply trekin-db --remote
```

Migrasi saat ini:

| Migrasi | Kegunaan |
|---|---|
| `0001_initial.sql` | Users, access requests, access keys lama, sessions |
| `0002_user_keys.sql` | Access keys per pengguna berbasis hash dan device binding |
| `0003_seed_first_users.sql` | 10 pengguna pertama beserta hash kunci |
| `0004_tryout_scan_usage.sql` | Kuota scan gambar tryout per session/date |
| `0005_access_key_attempts.sql` | Rate limit percobaan kunci akses per IP |

`0002_user_keys.sql` mengganti skema access keys lama. Kunci lama tidak dapat dipulihkan karena skema lama menyimpan kunci mentah sementara implementasi baru hanya menerima hash. Kunci lama perlu diterbitkan ulang melalui `/admin`.

## Akses dan sesi

### Jenis kunci

- **Kunci pengguna**
  - Diterbitkan admin untuk satu pengguna.
  - Disimpan sebagai hash di tabel `access_keys`.
  - Terikat ke perangkat pertama yang menggunakannya.
  - Perangkat lain ditolak sampai admin menekan Reset Perangkat.
  - Satu pengguna hanya boleh memiliki satu kunci aktif.
  - Kunci hanya ditampilkan sekali saat diterbitkan.

- **`ADMIN_KEY`**
  - Kunci rahasia khusus admin.
  - Membuka `/admin` dan API admin.
  - Tidak disimpan di database.

- **`ACCESS_KEY`**
  - Kunci darurat bersama.
  - Memberi akses dashboard biasa, bukan admin.
  - Tidak terikat perangkat.

- **`SESSION_SECRET`**
  - Digunakan untuk meng-hash token sesi.
  - Mengganti nilainya membuat semua sesi login ulang.
  - Kunci pengguna tetap berlaku.

### Cookie sesi

Sesi menggunakan cookie `trekin_access`:

- HttpOnly
- SameSite=Lax
- Secure pada HTTPS
- TTL 30 hari

### Rute

Rute publik:

- `/`
- `/masuk`
- `/ajukan-akses`
- `/privacy`
- `/terms`
- `/today`

Rute dilindungi:

- `/overview`
- `/rencana`
- `/student`
- `/admin`

Catatan:

- `/overview` adalah dashboard utama.
- `/overview` menggunakan hash routing untuk halaman internal.
- `/rencana` melakukan redirect ke `/overview#rencana`.
- `/student` saat ini merupakan halaman legacy/placeholder.
- `/today` publik dan menjadi komponen Today's Focus.
- `/admin` hanya dapat diakses oleh sesi dengan role admin.

Hash dashboard utama:

```text
/overview#today
/overview#ringkasan
/overview#rencana
/overview#materi
/overview#tryout
/overview#deep-learning
/overview#catatan
/overview#profil
/overview#konsultasi
```

## Penyimpanan data dan privasi

### localStorage browser

Data belajar utama disimpan di browser pengguna:

- Checklist materi
- Target kampus/jurusan/skor
- Tryout
- Jurnal
- Rencana mingguan
- Timer
- Statistik streak
- Badge/pencapaian
- Profil belajar
- Onboarding

Data tidak otomatis sinkron antar browser/perangkat. Menghapus data situs atau menggunakan mode privat dapat menghapus atau menyembunyikan progres lokal.

### Cloudflare D1

D1 menyimpan data akses:

- Users
- Access requests
- Access keys/hash
- Sessions
- Rate limit attempts
- Scan usage quota

### Scan gambar tryout

Gambar tryout dikirim dari browser ke:

```text
POST /api/tryout/scan
```

Endpoint Cloudflare Pages Function mengirim gambar ke Gemini API untuk ekstraksi data. Gambar tidak disimpan dalam tabel D1 Trekin. D1 hanya menyimpan metadata kuota penggunaan scan.

Quota saat ini:

- Maksimal 3 scan per hari WIB
- Per session key
- Dihitung melalui tabel `tryout_scan_usage`

Jangan gunakan gambar yang berisi data pribadi sensitif jika tidak diperlukan.

## Rate limit dan fail-closed

- `POST /api/access/verify`
  - Dibatasi per IP.
  - Menggunakan tabel `access_key_attempts`.
- `POST /api/access/request`
  - Dibatasi per IP.
  - Menggunakan tabel `access_request_attempts`.
- Jika database tidak tersedia:
  - Verifikasi kunci ditolak.
  - Pengajuan akses ditolak.
  - Sistem menggunakan fail-closed.

## Build dan deployment

### Build lokal

```bash
npm run build
```

Build menghasilkan static export ke:

```text
out/
```

### Deploy Cloudflare Pages

```bash
npm run deploy:cf
```

Deploy script:

```bash
npm run build:cf
npx wrangler pages deploy ./out --project-name=trekin --commit-dirty=true
```

GitHub Actions juga menjalankan deployment otomatis setelah push ke branch `main`:

- npm ci
- npm run lint
- npm run typecheck
- npm test
- npm run build
- wrangler pages deploy ./out

Deployment workflow membutuhkan GitHub secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## Perintah pengembangan

```bash
npm run dev             # Next.js development server
npm run build           # Production static export
npm run lint            # ESLint src/
npm run typecheck       # TypeScript noEmit
npm test                # Vitest run
npm run test:watch      # Vitest watch
npm run test:coverage   # Vitest coverage
npm run deploy:cf       # Build + Cloudflare Pages deploy
```

## Catatan implementasi

- `next.config.ts` menggunakan `output: "export"`.
- Next.js API routes tidak digunakan sebagai server API.
- Endpoint server tersedia melalui Cloudflare Pages Functions di `functions/`.
- Dashboard utama menggunakan hash routing, bukan nested App Router routes.
- `/today` merupakan halaman publik dan komponen yang dipakai dalam `/overview`.
- `/student` masih placeholder dan belum menjadi dashboard siswa penuh.
- Data lokal tidak memiliki sinkronisasi cloud.
- Scan gambar membutuhkan Gemini API key dan D1 untuk quota usage.

## Kontribusi

Kontribusi diterima melalui pull request.

Sebelum membuat pull request:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Pastikan perubahan dokumentasi juga diperbarui ketika:

- Jumlah materi berubah.
- Route dashboard berubah.
- Environment variables berubah.
- Migrasi D1 ditambahkan.
- Fitur scan atau storage berubah.
