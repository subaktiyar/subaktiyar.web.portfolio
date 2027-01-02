# Struktur aplikasi

## Folder

```text
portfolio-nextjs/
├── compose.yaml                   # RustFS, storage S3 lokal
├── prisma/
│   ├── schema.prisma              # hasil `prisma db pull`, lalu nama field dirapikan
│   └── migrations/                # 0001_init, 0002_education_certifications
├── db/auth.sql                    # skema login, dipisah dari Prisma
├── scripts/
│   ├── clean-media.ts             # hapus file yang tidak dipakai, dijalankan cron
│   └── setup-storage.mjs          # siapkan bucket RustFS lokal
├── test/                          # unit test, dijalankan dengan `npm test`
└── src/
    ├── proxy.ts                   # arahkan /studio ke /login bila tidak ada cookie
    ├── app/
    │   ├── layout.tsx             # <html>, font, tema
    │   ├── globals.css            # token warna dari desain
    │   ├── (site)/
    │   │   ├── layout.tsx         # header dan footer publik
    │   │   ├── page.tsx           # Home
    │   │   ├── about/page.tsx
    │   │   ├── blog/page.tsx
    │   │   ├── blog/[slug]/page.tsx
    │   │   ├── work/page.tsx
    │   │   ├── resume/page.tsx    # dibuka dari kata "resume" di Work
    │   │   ├── work/[slug]/page.tsx
    │   │   └── not-found.tsx      # 404 untuk post dan proyek yang tidak ada
    │   ├── not-found.tsx          # 404 untuk alamat yang tidak cocok dengan rute mana pun
    │   ├── login/page.tsx
    │   ├── studio/
    │   │   ├── layout.tsx         # sidebar
    │   │   ├── not-found.tsx      # 404 untuk entri yang sudah dihapus
    │   │   ├── page.tsx           # daftar Posts
    │   │   ├── posts/[id]/page.tsx        # id "new" untuk post baru
    │   │   ├── projects/page.tsx
    │   │   ├── projects/[id]/page.tsx
    │   │   ├── experience/page.tsx
    │   │   ├── experience/[id]/page.tsx
    │   │   ├── education/         # daftar dan [id], seperti experience
    │   │   ├── certifications/    # daftar dan [id], seperti experience
    │   │   └── profile/page.tsx
    │   ├── api/auth/[...all]/route.ts
    │   ├── resume.pdf/route.ts    # unduhan CV format ATS
    │   ├── sitemap.ts
    │   └── robots.ts              # tutup /studio dan /login
    ├── components/
    │   ├── resume-actions.tsx     # client: Print dan Copy as Markdown
    │   ├── site-shell.tsx         # langit, header, dan footer halaman publik
    │   ├── peek-header.tsx        # client: header muncul lagi saat scroll ke atas
    │   ├── ruler.tsx              # deretan garis, menerima data lewat props
    │   ├── clock.tsx              # client: jam di kota pemilik, pada ruler Home dan Login
    │   ├── use-weather.ts         # client: cuaca dari /api/weather, dipakai langit dan jam
    │   ├── theme-toggle.tsx       # client
    │   ├── day-ruler.tsx         # ruler matahari, dipakai Home dan Login
    │   └── studio/
    │       ├── edit-form.tsx      # client: form, field, pesan kesalahan, tombol hapus
    │       ├── item.tsx           # baris pada daftar
    │       ├── loading.tsx
    │       ├── passkeys.tsx       # client: login, tambah, dan hapus passkey
    │       ├── studio-nav.tsx     # client: menu sidebar
    │       ├── image-upload.tsx   # client: pilih, drop, progress
    │       └── form-context.ts    # error dan status unggah untuk isi form
    ├── actions/                   # Server Actions, semua tulis data lewat sini
    │   ├── auth.ts                # Google, passcode lokal, sign out
    │   ├── content.ts             # semua konten studio
    │   └── media.ts               # daftar dan periksa unggahan gambar
    └── lib/
        ├── db.ts                  # PrismaClient tunggal
        ├── queries.ts             # baca data publik, di-cache
        ├── auth.ts                # Better Auth dan login passcode lokal
        ├── auth-client.ts         # client: passkey
        ├── session.ts             # requireOwner()
        ├── forms.ts               # skema Zod untuk semua form studio
        ├── record-id.ts           # memeriksa segmen [id] di studio
        ├── format.ts              # tanggal, periode, paragraf, alamat situs
        ├── neighbors.ts           # post dan proyek terdekat di halaman detail
        ├── storage.ts             # klien S3
        ├── images.ts              # aturan file gambar
        ├── studio-image.ts        # baris media menjadi data untuk form
        └── resume.ts              # data resume menjadi PDF dan Markdown
```

Halaman publik membaca lewat `queries`. Halaman studio memanggil `requireOwner()` lalu membaca `db` langsung tanpa cache. Semua penulisan lewat `actions/`. File server di `lib/` memakai `import "server-only"`.

## Server dan client

Semua halaman adalah Server Component. Yang perlu JavaScript di browser hanya jam, langit dan cuaca, navbar, tombol tema, pilihan resume, upload gambar, dan konfirmasi hapus.

`Ruler` cukup dirender di server. Tiap halaman mengirim datanya sendiri:

| Halaman | Sumber data ruler |
| :-- | :-- |
| Home, Login | Perhitungan posisi matahari, jam diisi di client |
| About | Konstanta ketinggian rel Gambir–Bandung |
| Blog | `posts.published_on` |
| Work | `experiences.start_year` dan `end_year` |

## Membaca data

Config proyek sudah mengaktifkan `cacheComponents`, jadi cache dinyatakan per fungsi.

```ts
// src/lib/queries.ts
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

export async function getPublishedPosts() {
  "use cache";
  cacheTag("posts");
  cacheLife("hours"); // post bertanggal masa depan muncul tanpa deploy
  return db.$queryRaw<{ slug: string; title: string; summary: string; publishedOn: Date }[]>`
    SELECT slug, title, summary, published_on AS "publishedOn"
    FROM posts
    WHERE published_on <= (now() AT TIME ZONE 'Asia/Jakarta')::date
    ORDER BY published_on DESC, id DESC`;
}
```

Tag yang dipakai: `posts`, `projects`, `experiences`, `educations`, `certifications`, `profile`.

Hal yang perlu diingat:

- Halaman publik di-prerender saat build, jadi **database harus bisa diakses saat `next build`**.
- `/blog/[slug]` dan `/work/[slug]` membaca `params` di dalam `<Suspense>`. Slug yang tidak ada memanggil `notFound()`.
- Cache default tersimpan di disk server. Ini cukup untuk satu instance. Lebih dari satu instance memerlukan cache handler bersama.

## Halaman detail

`/blog/[slug]` dan `/work/[slug]` dirender statis dari database. `generateStaticParams` menyiapkan yang sudah ada saat build, dan yang dibuat sesudahnya dirender saat pertama dibuka. `ensureStatic = "navigation"` membuat slug yang tidak ada, draft, dan post terjadwal menjawab kode 404. Tanpa itu kodenya 200. `instant = false` mematikan peringatan navigasi instan dari Next.js, karena seluruh isi halaman bergantung pada slug.

Isi post adalah teks biasa: baris kosong memisahkan paragraf. Mengganti slug membuat alamat lama menjadi 404, karena pengalihan belum ada.

## Menulis data

Pola yang sama untuk semua action: cek pemilik, validasi, simpan, segarkan cache.

```ts
// src/actions/posts.ts
"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireOwner } from "@/lib/session";
import { postSchema } from "@/lib/validation";

export type FormState = { errors?: Record<string, string[] | undefined> };

export async function savePost(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  await requireOwner();
  const parsed = postSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const post = id
    ? await db.post.update({ where: { id }, data: parsed.data })
    : await db.post.create({ data: parsed.data });

  updateTag("posts"); // Home dan Blog langsung menampilkan perubahan
  redirect(`/studio/posts/${post.id}`);
}
```

Slug ganda ditolak database. Tangkap error unik itu dan tampilkan di field Slug.

| Action | Tabel yang ditulis | Tag |
| :-- | :-- | :-- |
| `savePost`, `deletePost` | `posts` | `posts` |
| `saveProject`, `deleteProject` | `projects`, `project_screenshots` (satu transaksi) | `projects` |
| `saveExperience`, `deleteExperience` | `experiences` | `experiences` |
| `saveEducation`, `deleteEducation` | `educations` | `educations` |
| `saveCertification`, `deleteCertification` | `certifications` | `certifications` |
| `saveProfile` | `profile`, `skill_groups` (satu transaksi) | `profile` |
| `createUpload`, `completeUpload` | `media` | tidak ada |

## Resume dan format ATS

Kata "resume" di deskripsi Work membuka halaman `/resume`. Di bawah kontak ada tiga pilihan:

| Pilihan | Yang terjadi |
| :-- | :-- |
| Download PDF | Membuka `/resume.pdf` |
| Print | `window.print()`. CSS `@media print` mengubah halaman menjadi format ATS A4 |
| Copy as Markdown | Menyalin teks Markdown yang sudah disiapkan server |

Ketiganya memakai satu fungsi `getResume()`, jadi isinya selalu sama. Contoh hasilnya ada di `portfolio-design/resume.html`, `resume.pdf`, dan `resume.md`.

- PDF dibuat dari database saat diminta, memakai fungsi baca yang sudah di-cache. Tidak ada file yang perlu diunggah ulang.
- Header: `Content-Type: application/pdf` dan `Content-Disposition: attachment; filename="Subaktiyar-Resume.pdf"`.
- Dibuat dengan `pdf-lib`, seperti di v1. Font bawaannya hanya mendukung karakter Latin dasar, karakter lain membuat proses gagal. Pasang font sendiri lewat `@pdf-lib/fontkit` bila perlu.

Aturan tampilan PDF dan cetak supaya mudah dibaca mesin ATS:

| Aturan | Nilai |
| :-- | :-- |
| Kertas | A4, satu kolom, hitam putih |
| Teks | Teks asli yang bisa diseleksi, bukan gambar |
| Urutan | Nama dan kontak, Summary, Experience, Projects, Skills, Education, Certifications |
| Tidak dipakai | Tabel, ikon, foto, grafik, teks di header halaman |
| Footer halaman | Alamat resume dan `Page 1 of 2`, di cetak dan PDF. Firefox belum mendukungnya saat mencetak |
| Kontak | Ditulis lengkap sebagai teks. Telepon dilewati bila kosong, karena PDF ini publik |
| Proyek | Hanya yang `show_in_cv` |
| Sertifikat | Hanya yang `show_in_cv` dan belum kedaluwarsa |

## Login

Hanya satu pemilik. Akun dengan email selain `OWNER_EMAIL` ditolak saat akan dibuat, dan diperiksa lagi setiap kali sesi dibaca.

```ts
// src/lib/auth.ts
import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { passkey } from "@better-auth/passkey";
import { Pool } from "pg";

export const isOwner = (email: string) =>
  email.toLowerCase() === process.env.OWNER_EMAIL!.toLowerCase();

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: new Pool({
    connectionString: process.env.DATABASE_URL,
    options: "-c search_path=auth",
  }),
  advanced: { database: { generateId: "uuid" } },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!isOwner(user.email)) throw new APIError("FORBIDDEN", { message: "Not the owner" });
          return { data: user };
        },
      },
    },
  },
  plugins: [passkey(), nextCookies()],
});
```

```ts
// src/lib/session.ts
import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, isOwner } from "./auth";

export const requireOwner = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !isOwner(session.user.email)) redirect("/login");
  return session.user;
});
```

Pemeriksaannya tiga lapis, dan **lapis kedua dan ketiga yang menjaga data**:

1. `proxy.ts` hanya melihat ada tidaknya cookie, supaya pengunjung cepat diarahkan ke `/login`.
2. Setiap halaman studio memanggil `requireOwner()` di komponen yang dibungkus `<Suspense>`. Jangan hanya di layout.
3. Setiap Server Action memanggil `requireOwner()` di baris pertama, karena action bisa dipanggil langsung lewat HTTP.

Passkey didaftarkan dari halaman Profile setelah login pertama.

### Login lokal tanpa Google

Saat `npm run dev`, isi `STUDIO_DEV_PASSCODE` untuk memunculkan kolom passcode di `/login`. Endpoint `/api/auth/dev-login` memeriksa `NODE_ENV`, jadi di build produksi passcode yang benar pun ditolak. Kosongkan variabelnya untuk mematikan fitur ini di lokal.

### Menyiapkan Google

1. Buat OAuth Client ID jenis "Web application" di Google Cloud Console.
2. Isi Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`, dan versi domain produksinya.
3. Isi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan `OWNER_EMAIL` (email akun Google Anda) di `.env`.

## Environment

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/portfolio"

BETTER_AUTH_URL="http://localhost:3000"
BETTER_AUTH_SECRET=""            # openssl rand -base64 32
OWNER_EMAIL=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
STUDIO_DEV_PASSCODE=""           # hanya berlaku saat `npm run dev`

S3_ENDPOINT=""                   # https://<account-id>.r2.cloudflarestorage.com
S3_REGION="auto"
S3_BUCKET=""
S3_PREFIX=""                     # folder di bucket: development atau images
S3_ACCESS_KEY_ID=""
S3_SECRET_ACCESS_KEY=""
NEXT_PUBLIC_MEDIA_URL=""         # https://media.domain-anda
```

## Paket tambahan

`@prisma/client`, `prisma`, `pg`, `better-auth`, `@better-auth/passkey`, `zod`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `image-size`, `pdf-lib`, `server-only`.

## Urutan pengerjaan

Semua tahap selesai.

1. Database: jalankan kedua DDL, `prisma db pull`, isi data awal.
2. Token warna, font, `Ruler`, lalu empat halaman publik.
3. Halaman resume, cetak ATS, PDF, dan Markdown.
4. Login dan kerangka studio.
5. Posts, Experience, dan Profile tanpa gambar.
6. File storage, lalu cover, foto, dan Projects dengan screenshot.
7. Halaman detail post dan proyek.
