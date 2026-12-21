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

### Secrets wajib

- `ACCESS_KEY`: kunci akses yang dibagikan ke pengguna.
- `SESSION_SECRET`: string acak panjang untuk tanda tangan sesi HMAC.

Set di **Cloudflare Pages (production & preview)**:

```bash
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

### Rate limit kunci

Endpoint `POST /api/access/verify` membatasi percobaan gagal per IP (D1 `trekin-db`, tabel `access_key_attempts`). Terapkan migrasi:

```bash
npx wrangler d1 migrations apply trekin-db --local
npx wrangler d1 migrations apply trekin-db --remote
```

Jika DB rate-limit tidak tersedia, verifikasi kunci ditolak (fail-closed).

## Teknologi

Next.js App Router, TypeScript, Tailwind CSS v4, Recharts, dan Lucide.
