# Deployment

Cloudflare Workers lewat adapter OpenNext. Satu repository, dua Worker yang terpisah penuh.

| | Development | Production |
| :-- | :-- | :-- |
| Branch | `development` | `main` |
| Worker | `portfolio-dev` | `portfolio` |
| Environment di `wrangler.jsonc` | `dev` | `production` |
| Database | Neon, branch `development` | Neon, branch production |
| Folder gambar di `portfolio-media` | `development/` | `images/` |
| Bucket cache halaman | `portfolio-development-cache` | `portfolio-production-cache` |

Development memakai Worker sendiri, bukan URL preview per commit. Alamatnya harus tetap, karena dipakai Google OAuth dan `BETTER_AUTH_URL`.

## Menyiapkan, sekali saja

1. Buat bucket cache. Isinya halaman jadi, terpisah dari gambar:

```bash
npx wrangler r2 bucket create portfolio-development-cache
```

```bash
npx wrangler r2 bucket create portfolio-production-cache
```

2. Di dashboard Cloudflare, buat dua Worker dari repository ini. Nama Worker harus sama dengan tabel di atas. Isi Settings > Build:

| Setelan | Development | Production |
| :-- | :-- | :-- |
| Production branch | `development` | `main` |
| Preview builds | mati | mati |
| Build command | `npx --no opennextjs-cloudflare build --env dev` | `npx --no opennextjs-cloudflare build --env production` |
| Deploy command | `npx --no opennextjs-cloudflare deploy --env dev` | `npx --no opennextjs-cloudflare deploy --env production` |

Jangan hapus `--no`. Nama `opennextjs-cloudflare` di npm dimiliki orang lain. Di branch yang belum memasang OpenNext, `npx` tanpa `--no` bisa mengunduh dan menjalankan paket itu dengan akses ke variabel build.

Isi selalu bagian **Production** di tiap Worker, termasuk di `portfolio-dev`. Di dashboard, kata itu berarti deployment utama Worker tersebut. Bagian Preview tidak dipakai, karena dari sana pembaruan cache menuju Worker utama.

3. Isi variabel. Variabel build dan runtime disimpan di dua tempat berbeda, dan tidak saling terbaca:

| Variabel | Build | Runtime | Catatan |
| :-- | :-: | :-: | :-- |
| `DATABASE_URL` | ya | secret | Build membaca database untuk membuat halaman |
| `BETTER_AUTH_URL` | ya | ya | Alamat Worker, tanpa garis miring di akhir |
| `NEXT_PUBLIC_MEDIA_URL` | ya | ya | Alamat publik bucket, sama di kedua Worker |
| `BETTER_AUTH_SECRET` | ya | secret | Berbeda di tiap environment |
| `OWNER_EMAIL` | | ya | |
| `GOOGLE_CLIENT_ID` | | ya | |
| `GOOGLE_CLIENT_SECRET` | | secret | |
| `S3_ENDPOINT` | | ya | |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | | secret | Kunci berbeda di tiap environment |
| `NODE_VERSION` | ya | | Samakan dengan `mise.toml` |

`S3_REGION`, `S3_BUCKET`, dan `S3_PREFIX` sudah tertulis di `wrangler.jsonc`. `STUDIO_DEV_PASSCODE` tidak perlu diisi, karena selalu ditolak di build produksi.

4. Di Google Cloud Console, tambahkan `https://<alamat-worker>/api/auth/callback/google` untuk kedua Worker.
5. Di bucket `portfolio-media`, izinkan kedua alamat Worker di CORS. Lihat [03-file-storage.md](03-file-storage.md).

## Merilis

1. Push ke `development`, lalu periksa di Worker development.
2. Bila ada migrasi baru, jalankan `npm run db:deploy` dengan `DATABASE_URL` milik database tujuan, sebelum kodenya dirilis. Migrasi tidak berjalan otomatis.
3. Merge `development` ke `main`.

Jangan deploy dari komputer sendiri. OpenNext menyalin isi `.env*` ke dalam bundle sebagai nilai cadangan, jadi rahasia lokal ikut terkirim. Di Cloudflare Builds file itu tidak ada.

## Mencoba Worker di komputer

```bash
npm run cf:preview
```

Aplikasi berjalan di workerd, runtime yang sama dengan Cloudflare. Next.js membaca `.env.local` lebih dulu, lalu `.env.production`, lalu `.env`. Pastikan `DATABASE_URL` yang terpakai bukan milik produksi.

## Aturan kode di Workers

- **Ambil klien dengan `getDb()` dan `getAuth()`.** Keduanya dibuat per request, karena Workers melarang koneksi dipakai lagi oleh request lain.
- **`cacheComponents` dimatikan.** Dengan fitur itu, slug yang belum ada saat build membuat Worker menggantung dan menjawab 500, termasuk post baru dari studio. Lihat [opennextjs-cloudflare#1518](https://github.com/opennextjs/opennextjs-cloudflare/issues/1518). `"use cache"` tetap jalan lewat `experimental.useCache`, yang sudah ditandai usang oleh Next.js. Kembalikan `cacheComponents` setelah [PR #1318](https://github.com/opennextjs/opennextjs-cloudflare/pull/1318) dirilis.
- **`proxy.ts` masih eksperimental di OpenNext.** Data tetap aman bila gagal, karena yang menjaga adalah `requireOwner()`.

## Batas paket gratis

Paket gratis memberi 10 ms CPU per request. Lebih dari itu, Worker bisa menjawab 503 dengan error 1102. Karena itu `enableCacheInterception` dinyalakan: halaman publik dikirim dari cache tanpa menjalankan Next.js. Matikan bila `cacheComponents` dipakai lagi, karena keduanya tidak bisa bersama.

Studio, login, dan `/resume.pdf` tetap dirender saat diminta. Bila sering gagal, pakai Workers Paid.
