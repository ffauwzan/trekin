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

## Teknologi

Next.js App Router, TypeScript, Tailwind CSS v4, Recharts, dan Lucide.

## Astryx

Proyek ini menyertakan [Astryx](https://astryx.atmeta.com) `0.7.17` sebagai design system untuk komponen baru.

- `@astryxdesign/core` dan `@stylexjs/stylex` ada di dependencies.
- `@astryxdesign/cli` ada di devDependencies; jalankan lewat `npx astryx`.
- Tema ada di `src/themes/trekin` dan dihasilkan ke `src/astryx-themes.ts`.
- `Theme` dipasang di `src/app/providers.tsx`, jadi komponen Astryx otomatis memakai token Trekin.

Tema memakai Inter, warna teks `#2c313a`, dan aksen `#007bff` supaya cocok dengan tampilan yang sudah ada. Setelah mengubah `src/themes/trekin/trekinTheme.ts`, build ulang temanya:

```bash
npx astryx theme build src/themes/trekin/trekinTheme.ts
```

Cek setup kapan saja:

```bash
npx astryx doctor
```
