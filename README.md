# Portfolio

Next.js 16, PostgreSQL 18, Prisma. Rancangan lengkap ada di [docs](docs/README.md).

## Menjalankan

1. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`.
2. Pasang Node dengan [mise](https://mise.jdx.dev). Versinya dikunci di `mise.toml`. Tanpa mise, pakai Node versi yang sama.

```bash
mise trust && mise install
```

3. Siapkan database:

```bash
npm install
npm run db:deploy
set -a; . ./.env; set +a
psql "$DATABASE_URL" -f db/auth.sql
npm run db:seed
```

4. Jalankan `npm run dev`, lalu buka http://localhost:3000.
5. Untuk gambar, jalankan `npm run storage` sekali (perlu Docker). Pengaturan R2 ada di [docs/03-file-storage.md](docs/03-file-storage.md).

`npm run build` membaca database, jadi database harus menyala saat build.

## Menguji

```bash
npm test
```

Test ada di `test/` dan memakai test bawaan Node. Tidak perlu database atau internet.

## Masuk ke studio

Buka `/login` saat `npm run dev`, lalu pakai passcode dari `STUDIO_DEV_PASSCODE` di `.env`. Setelah masuk, passkey bisa ditambahkan di Profile. Cara menyiapkan Google ada di [docs/01-struktur-aplikasi.md](docs/01-struktur-aplikasi.md#menyiapkan-google).

## Status

Sudah ada: Home, About, Blog, Work, halaman detail post dan proyek, Resume (cetak ATS, PDF, Markdown), login, studio, dan unggah gambar.

Sebelum online: isi `BETTER_AUTH_URL` dengan domain situs saat build, karena dipakai untuk sitemap dan pratinjau link. Siapkan juga Google OAuth dan bucket R2. Langkah lengkap ada di [docs/04-deployment.md](docs/04-deployment.md).
