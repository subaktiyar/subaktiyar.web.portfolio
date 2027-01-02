# File storage

Database menyimpan metadata di tabel `media`. Isi file ada di bucket S3-compatible. Rancangan ini memakai Cloudflare R2.

## Mengapa bukan folder `public/`

v1 dan v2 punya cadangan simpan ke `public/uploads/`. Jangan dipakai lagi: file upload hilang ketika container dibuat ulang, dan tidak terbagi bila server lebih dari satu. Untuk pengembangan, pakai `npm run storage` atau folder `development/` di R2. Jalur kodenya sama dengan produksi.

## Alur upload

```text
Browser                     Server Next.js                 Storage
  │ createUpload(nama,tipe,ukuran) │                          │
  │───────────────────────────────>│ cek pemilik, tipe, ukuran│
  │                                │ simpan media: pending    │
  │<── id + URL upload (5 menit) ──│                          │
  │ PUT file, tampilkan progress ────────────────────────────>│
  │ completeUpload(id) ───────────>│ baca file, periksa isi ─>│
  │                                │ media: ready             │
  │<── id, url, lebar, tinggi ─────│                          │
  │ Save changes ─────────────────>│ hubungkan ke post/proyek │
```

Layar Edit project menampilkan progress `64%`. `fetch` tidak memberi progress upload, jadi gunakan `XMLHttpRequest` dan `xhr.upload.onprogress` untuk langkah PUT.

## Aturan file

| Aturan | Nilai |
| :-- | :-- |
| Format | JPEG, PNG, WebP, AVIF |
| Ukuran | Maksimal 8 MB |
| Nama di storage | `<S3_PREFIX>/<uuid>.<ekstensi>`, tidak memakai nama asli |
| Akses | Baca publik lewat domain media, tulis hanya lewat URL bertanda tangan |

SVG sengaja tidak diterima, karena bisa berisi skrip. v2 masih menerimanya.

File tidak pernah ditimpa. Mengganti gambar berarti membuat baris `media` baru, sehingga cache boleh berlaku selamanya.

## Kode

| File | Isi |
| :-- | :-- |
| `src/lib/storage.ts` | Klien S3, URL unggah bertanda tangan, baca, dan hapus |
| `src/lib/images.ts` | Format dan ukuran yang diterima, dipakai browser dan server |
| `src/actions/media.ts` | `createUpload` dan `completeUpload` |
| `src/components/studio/image-upload.tsx` | Pilih, drop, progress, teks gambar, urutan, dan Remove |
| `src/actions/content.ts` | Menghubungkan gambar saat form disimpan |
| `scripts/clean-media.ts` | Menghapus file yang tidak dipakai |
| `compose.yaml` | RustFS, storage S3 lokal di Docker |
| `scripts/setup-storage.mjs` | Membuat bucket lokal dan izin bacanya |

Saat menyimpan post, proyek, atau profil, `media` yang belum berstatus `ready` ditolak. Foto ponsel yang tersimpan miring dicatat dengan lebar dan tinggi sesudah diputar.

## Storage lokal

Pengembangan memakai [RustFS](https://rustfs.com) di Docker, server S3 yang dikunci di versi 1.1.0.

| Perintah | Gunanya |
| :-- | :-- |
| `npm run storage` | Menyalakan RustFS, lalu membuat bucket dan izin bacanya bila belum ada |
| `npm run storage:stop` | Mematikan RustFS. Gambar tetap tersimpan |
| `docker compose down -v` | Menghapus RustFS **beserta semua gambar lokal** |

- API ada di `http://localhost:9000`, konsol di `http://localhost:9001/rustfs/console/`. Keduanya hanya bisa dibuka dari komputer ini.
- Kunci masuknya adalah `S3_ACCESS_KEY_ID` dan `S3_SECRET_ACCESS_KEY` di `.env`. Setelah menggantinya, jalankan lagi `npm run storage`.
- RustFS menyala lagi sendiri bersama Docker, kecuali dimatikan dengan `npm run storage:stop`.
- Unggahan hanya diterima dari `http://localhost:3000`. Jika port situs berbeda, ubah `RUSTFS_CORS_ALLOWED_ORIGINS` di `compose.yaml`.

## Menampilkan gambar

Gambar tampil lewat `next/image` dengan `width`, `height`, dan `alt` dari database. `next.config.ts` mengambil domain yang diizinkan dari `NEXT_PUBLIC_MEDIA_URL` saat build, jadi build ulang setelah menggantinya.

| Gambar | Tampil di |
| :-- | :-- |
| Foto profil | About, di atas paragraf pertama |
| Cover post | `/blog/[slug]`, dan gambar pratinjau saat link dibagikan |
| Screenshot proyek | `/work/[slug]`. Yang pertama juga menjadi pratinjau link |

## Konfigurasi bucket

1. Buat satu bucket. Percobaan dan produksi dipisah dengan folder lewat `S3_PREFIX`: `development` dan `images`. Nama folder terlihat di alamat gambar, jadi produksi memakai nama yang netral.
2. Hubungkan domain kustom untuk akses baca.
3. Buat dua token API dengan izin baca dan tulis objek pada bucket itu saja: satu untuk percobaan, satu untuk produksi. Token tidak bisa dibatasi per folder, jadi kode yang menjaganya.
4. Pasang CORS supaya browser boleh mengirim file:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://domain-anda"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type"],
    "MaxAgeSeconds": 3600
  }
]
```

5. Isi `.env` produksi:

```bash
S3_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
S3_REGION="auto"
S3_BUCKET=""
S3_PREFIX="images"
S3_ACCESS_KEY_ID=""
S3_SECRET_ACCESS_KEY=""
NEXT_PUBLIC_MEDIA_URL="https://media.domain-anda"   # tanpa garis miring di akhir
```

6. Atur cache di domain media: `Cache-Control: public, max-age=31536000, immutable`.

## Menghapus file

Tombol Remove dan Delete hanya memutus hubungan di database. File dihapus oleh `npm run media:clean`, yang perlu dijadwalkan sekali sehari lewat cron, termasuk upload yang tidak selesai. Jadi hanya ada satu jalur penghapusan.

Yang dihapus hanya file di folder `S3_PREFIX`. Database percobaan bisa berupa salinan dari produksi, dan tanpa batas ini gambar produksi ikut terhapus.

Mengganti `S3_PREFIX` tidak memindahkan gambar lama. Gambar itu tetap tampil, karena database menyimpan kunci lengkapnya.

```sql
-- Hapus barisnya dulu, lalu hapus objek dengan storage_key yang dikembalikan
DELETE FROM media m
WHERE m.created_at < now() - interval '1 day'
  AND starts_with(m.storage_key, 'images/') -- dari S3_PREFIX
  AND NOT EXISTS (SELECT 1 FROM posts p WHERE p.cover_media_id = m.id)
  AND NOT EXISTS (SELECT 1 FROM project_screenshots s WHERE s.media_id = m.id)
  AND NOT EXISTS (SELECT 1 FROM profile f WHERE f.photo_media_id = m.id)
RETURNING m.storage_key;
```

Jika langkah kedua gagal, yang tersisa hanya file tak terpakai di bucket. Halaman tidak akan menunjuk ke gambar yang hilang.
