# Dokumen teknis portfolio

Rancangan untuk membangun desain Figma `portfolio-v1` dengan Next.js 16, PostgreSQL 18, dan file storage S3-compatible.

| Dokumen | Isi |
| :-- | :-- |
| [01-struktur-aplikasi.md](01-struktur-aplikasi.md) | Rute, folder, alur data, cache, login |
| [02-database.md](02-database.md) | DDL lengkap, relasi, query utama, migrasi |
| [03-file-storage.md](03-file-storage.md) | Alur upload, aturan file, konfigurasi bucket, pembersihan |
| [04-deployment.md](04-deployment.md) | Cloudflare Workers, variabel, rilis |
| [improve-01-animasi.md](improve-01-animasi.md) | Animasi: tahap 1 selesai, tahap 2 belum |
| [improve-02-latar-waktu.md](improve-02-latar-waktu.md) | Langit di sekeliling halaman mengikuti waktu |
| [improve-03-cuaca-lokasi.md](improve-03-cuaca-lokasi.md) | Pilihan kota di studio, dan cuaca di langit |

## Gambaran besar

```text
Pengunjung ──> halaman publik (cache) ──┐
                                        ├──> PostgreSQL   teks, relasi, metadata file
Pemilik ─────> /studio (butuh login) ───┘
   │
   └── upload langsung dari browser ──────> File storage   isi file gambar
```

File gambar tidak melewati server Next.js. Server hanya memberi izin upload dan mencatat metadatanya.

## Keputusan utama

| Hal | Pilihan | Alasan |
| :-- | :-- | :-- |
| Framework | Next.js 16.5 App Router | Sudah terpasang, dijalankan di Cloudflare Workers |
| Database | PostgreSQL 18 | Punya `uuidv7()` bawaan |
| Akses data | Prisma | Sudah dipakai di v1 dan v2. DDL tetap sumber utama |
| Login | Better Auth, Google dan passkey | Dua tombol di layar Login didukung tanpa kode sendiri |
| File storage | Cloudflare R2 lewat API S3 | Bisa diganti layanan S3 lain lewat env |

## Layar Figma ke rute dan tabel

| Layar | Rute | Tabel |
| :-- | :-- | :-- |
| Home | `/` | `profile`, `projects`, `posts` |
| About | `/about` | `profile`, `skill_groups`, `educations`, `certifications` |
| Blog | `/blog` | `posts` |
| Work | `/work` | `experiences`, `projects` |
| Resume | `/resume`, `/resume.pdf` | `profile`, `experiences`, `projects`, `skill_groups`, `educations`, `certifications` |
| Login | `/login` | skema `auth` |
| Posts | `/studio` | `posts` |
| Edit post | `/studio/posts/new`, `/studio/posts/[id]` | `posts`, `media` |
| Projects | `/studio/projects` | `projects` |
| Edit project | `/studio/projects/new`, `/studio/projects/[id]` | `projects`, `project_screenshots`, `media` |
| Experience | `/studio/experience` | `experiences` |
| Edit role | `/studio/experience/new`, `/studio/experience/[id]` | `experiences` |
| Education | `/studio/education`, `/studio/education/[id]` | `educations` |
| Certifications | `/studio/certifications`, `/studio/certifications/[id]` | `certifications` |
| Profile | `/studio/profile` | `profile`, `skill_groups`, `media` |

## Yang belum ada di desain

Ini ditemukan saat mencocokkan layar dengan data. DDL sudah menampung semuanya, tetapi layarnya perlu dilengkapi.

1. **Halaman baca post.** Editor punya Body dan Cover image, tetapi belum ada layar yang menampilkannya. Rute yang disiapkan: `/blog/[slug]`.
2. **Halaman detail proyek.** Details dan Screenshots bisa diisi, tetapi belum tampil di mana pun. Rute yang disiapkan: `/work/[slug]`, dan editor perlu field Slug.
3. **Period menjadi dua field.** Grafik di Work perlu angka tahun, jadi `2024 – now` disimpan sebagai tahun mulai dan tahun selesai (kosong berarti sekarang).
4. **Skills per kelompok.** About menampilkan Web, Data, dan Infrastructure, sedangkan form Profile hanya punya satu daftar. Form memakai satu baris per kelompok: `Web: TypeScript, Astro, React`.
5. **Field Profile yang kurang:** Intro (paragraf pembuka Home), X, dan zona waktu.
6. **Status draft.** Tidak perlu kontrol baru: tanggal Published yang kosong berarti draft.
7. **Keadaan kosong, gagal simpan, dan gagal upload** belum digambar.

Di luar cakupan dokumen ini karena tidak ada di desain: command palette dari project plan lama.
