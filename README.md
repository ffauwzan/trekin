# Trekin

Dashboard persiapan SNBT untuk siswa SMA. Semua data belajar disimpan di browser pengguna.

## Fitur

- Checklist 77 butir materi di 7 subtes resmi SNBT.
- Pencatatan skor tryout dengan grafik per subtes.
- Timer fokus, istirahat, dan streak harian.
- Hitung mundur UTBK dan target kampus/jurusan.
- Catatan kesalahan tryout.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Akses Dashboard (Cloudflare Pages)

Rute dashboard (`/overview`, `/today`, `/rencana`, `/student`, `/admin`) dilindungi sesi cookie `trekin_access` (HttpOnly, SameSite=Lax, Secure di HTTPS, TTL 30 hari). Rute publik: `/`, `/masuk`, `/ajukan-akses`, `/privacy`, `/terms`.

### Kunci akses

- **Kunci pengguna:** admin menyetujui permintaan di `/admin` lalu sistem menerbitkan satu kunci unik per pengguna (disimpan sebagai hash di tabel `access_keys`). Kunci terikat ke perangkat pertama yang memakainya; perangkat lain ditolak sampai admin menekan **Reset Perangkat**. Satu pengguna hanya boleh punya satu kunci aktif. Kunci hanya ditampilkan sekali saat diterbitkan.
- **`ADMIN_KEY`:** kunci rahasia khusus admin untuk membuka `/admin` dan API admin. Tidak disimpan di database.
- **`ACCESS_KEY`:** kunci darurat bersama; hanya memberi akses dashboard biasa (bukan admin) dan tidak terikat perangkat.
- **`SESSION_SECRET`:** string acak panjang untuk meng-hash token sesi di database. Mengganti nilainya membuat semua sesi harus login ulang (kunci pengguna tetap berlaku).

### Secrets wajib

Set di **Cloudflare Pages (production & preview)**:

```bash
npx wrangler pages secret put ADMIN_KEY --project-name=trekin
npx wrangler pages secret put ACCESS_KEY --project-name=trekin
npx wrangler pages secret put SESSION_SECRET --project-name=trekin
```

Atau lewat Dashboard Cloudflare Pages > Settings > Environment variables/secrets (isi untuk Production dan Preview).

Lokal (`wrangler pages dev`): salin `.dev.vars.example` menjadi `.dev.vars` lalu isi nilainya.

```bash
cp .dev.vars.example .dev.vars
npm run build:cf
npx wrangler pages dev out
```

### Migrasi database

```bash
npx wrangler d1 migrations apply trekin-db --local
npx wrangler d1 migrations apply trekin-db --remote
```

Migrasi `0002_user_keys.sql` mengganti skema `access_keys` lama (kunci mentah) dengan kunci per pengguna berbasis hash. Kunci lama perlu diterbitkan ulang lewat `/admin`. Migrasi `0003_seed_first_users.sql` menambahkan 10 pengguna pertama beserta hash kunci masing-masing; nilai kuncinya hanya diserahkan ke pemilik dan tidak disimpan di repo.

### Rate limit

- `POST /api/access/verify` membatasi percobaan gagal per IP (D1, tabel `access_key_attempts`).
- `POST /api/access/request` membatasi pengajuan akses per IP (D1, tabel `access_request_attempts`).

Jika DB tidak tersedia, verifikasi kunci dan pengajuan akses ditolak (fail-closed).

## Teknologi

Next.js App Router, TypeScript, Tailwind CSS v4, Recharts, dan Lucide.
