# Database

PostgreSQL 18. Ada dua skema dalam satu database:

- `public`: konten, dikelola migrasi Prisma.
- `auth`: login, bentuknya ditentukan Better Auth. Jangan diubah manual.

## Relasi

```mermaid
erDiagram
  media ||--o{ posts : "cover"
  media ||--o| profile : "foto"
  media ||--o{ project_screenshots : "gambar"
  projects ||--o{ project_screenshots : "punya"
  experiences
  educations
  certifications
  skill_groups
```

Tidak ada foreign key dari konten ke akun, karena pemiliknya hanya satu.

## DDL konten

Simpan sebagai `prisma/migrations/0001_init/migration.sql`.

```sql
-- Mengisi updated_at pada setiap UPDATE
CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- Metadata file. Isi file ada di file storage.
CREATE TABLE media (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  storage_key   text NOT NULL UNIQUE,
  original_name text NOT NULL,
  mime_type     text NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  size_bytes    integer NOT NULL CHECK (size_bytes BETWEEN 1 AND 8388608),
  width         integer CHECK (width > 0),
  height        integer CHECK (height > 0),
  alt           text NOT NULL DEFAULT '',
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'pending' OR (width IS NOT NULL AND height IS NOT NULL))
);

CREATE TABLE posts (
  id             uuid PRIMARY KEY DEFAULT uuidv7(),
  slug           text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title          text NOT NULL CHECK (btrim(title) <> ''),
  summary        text NOT NULL,
  body           text NOT NULL,
  tag            text NOT NULL CHECK (tag IN ('Tech', 'Networking', 'Travel', 'Life')),
  cover_media_id uuid REFERENCES media (id) ON DELETE RESTRICT,
  published_on   date, -- NULL berarti draft
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX posts_published_on_idx ON posts (published_on DESC, id DESC);
CREATE INDEX posts_cover_media_id_idx ON posts (cover_media_id);

CREATE TABLE projects (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title      text NOT NULL CHECK (btrim(title) <> ''),
  summary    text NOT NULL,
  details    text NOT NULL DEFAULT '',
  tech_stack text[] NOT NULL DEFAULT '{}',
  category   text NOT NULL CHECK (category IN ('platform', 'infra')),
  status     text NOT NULL CHECK (status IN ('production', 'maintained', 'active')),
  start_year smallint NOT NULL CHECK (start_year BETWEEN 1990 AND 2100),
  end_year   smallint, -- NULL berarti masih berjalan
  live_url   text CHECK (live_url ~ '^https?://'),
  repo_url   text CHECK (repo_url ~ '^https?://'),
  show_in_cv boolean NOT NULL DEFAULT false,
  position   integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_year BETWEEN start_year AND 2100)
);
CREATE INDEX projects_position_idx ON projects (position, id);

CREATE TABLE project_screenshots (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  project_id uuid NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
  media_id   uuid NOT NULL REFERENCES media (id) ON DELETE RESTRICT,
  caption    text NOT NULL DEFAULT '',
  position   integer NOT NULL DEFAULT 0,
  UNIQUE (project_id, media_id)
);
CREATE INDEX project_screenshots_order_idx ON project_screenshots (project_id, position, id);
CREATE INDEX project_screenshots_media_id_idx ON project_screenshots (media_id);

CREATE TABLE experiences (
  id           uuid PRIMARY KEY DEFAULT uuidv7(),
  organization text NOT NULL CHECK (btrim(organization) <> ''),
  role         text NOT NULL CHECK (btrim(role) <> ''),
  start_year   smallint NOT NULL CHECK (start_year BETWEEN 1990 AND 2100),
  end_year     smallint, -- NULL berarti sampai sekarang
  results      text[] NOT NULL DEFAULT '{}', -- satu elemen per baris "What you did"
  tech_stack   text[] NOT NULL DEFAULT '{}',
  position     integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (end_year BETWEEN start_year AND 2100)
);
CREATE INDEX experiences_position_idx ON experiences (position, id);

-- Selalu satu baris
CREATE TABLE profile (
  id                   smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  display_name         text NOT NULL,
  full_name            text NOT NULL,
  headline             text NOT NULL, -- judul besar Home
  intro                text NOT NULL, -- paragraf di bawah judul Home
  about                text NOT NULL,
  availability         text NOT NULL DEFAULT '',
  city                 text NOT NULL,
  timezone             text NOT NULL DEFAULT 'Asia/Jakarta',
  email                text NOT NULL,
  phone                text, -- hanya untuk CV, NULL berarti tidak dicetak
  website              text CHECK (website ~ '^https?://'),
  cv_summary           text NOT NULL DEFAULT '',
  github_url           text CHECK (github_url ~ '^https?://'),
  linkedin_url         text CHECK (linkedin_url ~ '^https?://'),
  x_url                text CHECK (x_url ~ '^https?://'),
  education_school     text,
  education_degree     text,
  education_start_year smallint,
  education_end_year   smallint,
  photo_media_id       uuid REFERENCES media (id) ON DELETE RESTRICT,
  updated_at           timestamptz NOT NULL DEFAULT now()
);

-- "Tools I reach for" di About
CREATE TABLE skill_groups (
  id       uuid PRIMARY KEY DEFAULT uuidv7(),
  name     text NOT NULL UNIQUE,
  items    text[] NOT NULL DEFAULT '{}',
  position integer NOT NULL DEFAULT 0
);

CREATE TRIGGER posts_updated_at BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER experiences_updated_at BEFORE UPDATE ON experiences
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER profile_updated_at BEFORE UPDATE ON profile
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

Migrasi kedua, `prisma/migrations/0002_education_certifications/migration.sql`, memindahkan pendidikan dari `profile` ke tabel sendiri dan menambah sertifikat:

```sql
-- Pendidikan bisa lebih dari satu
CREATE TABLE educations (
  id         uuid PRIMARY KEY DEFAULT uuidv7(),
  school     text NOT NULL CHECK (btrim(school) <> ''),
  degree     text NOT NULL DEFAULT '',
  start_year smallint NOT NULL CHECK (start_year BETWEEN 1990 AND 2100),
  end_year   smallint, -- NULL berarti masih berjalan
  position   integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_year BETWEEN start_year AND 2100)
);
CREATE INDEX educations_position_idx ON educations (position, id);

-- Tanggal disimpan per bulan, selalu tanggal 1
CREATE TABLE certifications (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  name          text NOT NULL CHECK (btrim(name) <> ''),
  issuer        text NOT NULL CHECK (btrim(issuer) <> ''),
  issued_on     date NOT NULL CHECK (extract(day FROM issued_on) = 1),
  expires_on    date CHECK (extract(day FROM expires_on) = 1), -- NULL berarti tidak kedaluwarsa
  credential_id text,
  verify_url    text CHECK (verify_url ~ '^https?://'),
  show_in_cv    boolean NOT NULL DEFAULT false,
  position      integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_on >= issued_on)
);
CREATE INDEX certifications_position_idx ON certifications (position, id);

CREATE TRIGGER educations_updated_at BEFORE UPDATE ON educations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER certifications_updated_at BEFORE UPDATE ON certifications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Pindahkan isi lama sebelum kolomnya dihapus. Gagal (dan batal seluruhnya) bila tahunnya kosong.
INSERT INTO educations (school, degree, start_year, end_year, position)
SELECT education_school, coalesce(education_degree, ''), education_start_year, education_end_year, 1
FROM profile
WHERE btrim(education_school) <> '';

ALTER TABLE profile
  DROP COLUMN education_school,
  DROP COLUMN education_degree,
  DROP COLUMN education_start_year,
  DROP COLUMN education_end_year;
```

### Alasan beberapa pilihan

- **`uuidv7()`** membuat ID berurutan menurut waktu, jadi indeks tetap rapat. Perlu PostgreSQL 18.
- **`text` dengan `CHECK`, bukan `ENUM`.** Menambah atau membuang pilihan tag cukup mengganti constraint.
- **`text[]` untuk tech stack dan hasil kerja.** Keduanya hanya ditampilkan berurutan, tidak pernah dicari atau direlasikan.
- **`ON DELETE RESTRICT` ke `media`.** File yang masih dipakai tidak mungkin terhapus.
- **`CHECK` pada URL** mencegah nilai seperti `javascript:` menjadi link.
- **Sertifikat memakai tanggal 1 setiap bulan.** Yang dikenal hanya bulan dan tahunnya. Sertifikat berlaku sampai akhir bulan `expires_on`.
- **`position` tidak unik,** supaya menukar urutan tidak perlu langkah sementara.

## DDL login

Simpan sebagai `db/auth.sql`. Isinya keluaran generator Better Auth 1.7.32 dengan plugin passkey, ditaruh di skema `auth`.

```sql
CREATE SCHEMA auth;
SET search_path = auth;

CREATE TABLE "user" (
  "id"            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "name"          text NOT NULL,
  "email"         text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL,
  "image"         text,
  "createdAt"     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "session" (
  "id"        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "expiresAt" timestamptz NOT NULL,
  "token"     text NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamptz NOT NULL,
  "ipAddress" text,
  "userAgent" text,
  "userId"    uuid NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE
);

CREATE TABLE "account" (
  "id"                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "accountId"             text NOT NULL,
  "providerId"            text NOT NULL,
  "userId"                uuid NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "accessToken"           text,
  "refreshToken"          text,
  "idToken"               text,
  "accessTokenExpiresAt"  timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope"                 text,
  "password"              text, -- bawaan Better Auth, tidak dipakai
  "createdAt"             timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"             timestamptz NOT NULL
);

CREATE TABLE "verification" (
  "id"         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "identifier" text NOT NULL,
  "value"      text NOT NULL,
  "expiresAt"  timestamptz NOT NULL,
  "createdAt"  timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"  timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "passkey" (
  "id"           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "name"         text,
  "publicKey"    text NOT NULL,
  "userId"       uuid NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
  "credentialID" text NOT NULL,
  "counter"      integer NOT NULL,
  "deviceType"   text NOT NULL,
  "backedUp"     boolean NOT NULL,
  "transports"   text,
  "createdAt"    timestamptz,
  "aaguid"       text
);

CREATE INDEX "session_userId_idx" ON "session" ("userId");
CREATE INDEX "account_userId_idx" ON "account" ("userId");
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");
CREATE INDEX "passkey_userId_idx" ON "passkey" ("userId");
CREATE INDEX "passkey_credentialID_idx" ON "passkey" ("credentialID");

RESET search_path;
```

## Data awal

Aplikasi menganggap baris `profile` selalu ada.

```sql
INSERT INTO profile (display_name, full_name, headline, intro, about, availability, city, email)
VALUES (
  'Bakti', 'Subaktiyar',
  'I build calm interfaces and the infrastructure under them.',
  'Ganti dengan paragraf pembuka Home.',
  'Ganti dengan isi About.',
  'Available for select projects', 'Jakarta, Indonesia', 'hello@bakti.dev'
);

INSERT INTO skill_groups (name, items, position) VALUES
  ('Web', '{TypeScript,Next.js,React,Node.js,Tailwind CSS}', 1),
  ('Data', '{PostgreSQL,Prisma ORM,Cloudflare R2}', 2),
  ('Infrastructure', '{Go,Linux,Docker,WireGuard,BGP}', 3);
```

## Query utama

```sql
-- Post yang tampil di Home dan Blog
SELECT slug, title, summary, published_on
FROM posts
WHERE published_on <= (now() AT TIME ZONE 'Asia/Jakarta')::date
ORDER BY published_on DESC, id DESC;

-- Proyek beserta screenshot untuk halaman detail
SELECT p.*, COALESCE(s.items, '[]') AS screenshots
FROM projects p
LEFT JOIN LATERAL (
  SELECT jsonb_agg(jsonb_build_object(
           'key', m.storage_key, 'alt', m.alt, 'caption', ps.caption,
           'width', m.width, 'height', m.height) ORDER BY ps.position, ps.id) AS items
  FROM project_screenshots ps
  JOIN media m ON m.id = ps.media_id
  WHERE ps.project_id = p.id
) s ON true
WHERE p.slug = 'netpulse';

-- Proyek untuk CV
SELECT title, summary, tech_stack, start_year, end_year
FROM projects
WHERE show_in_cv
ORDER BY position, id;

-- Pengalaman kerja untuk daftar, grafik di Work, dan CV
SELECT organization, role, start_year, end_year, results, tech_stack
FROM experiences
ORDER BY position, id;

-- Sertifikat untuk CV, tanpa yang sudah kedaluwarsa
SELECT name, issuer, issued_on, expires_on, credential_id, verify_url
FROM certifications
WHERE show_in_cv
  AND (expires_on IS NULL OR expires_on >= date_trunc('month', now() AT TIME ZONE 'Asia/Jakarta')::date)
ORDER BY position, id;
```

## Migrasi

1. Buat database, lalu jalankan `prisma migrate deploy` untuk skema konten.
2. Jalankan `psql "$DATABASE_URL" -f db/auth.sql` satu kali.
3. Jalankan `prisma db pull`. Ubah nama model dan field ke camelCase dengan `@map` dan `@@map`. Prisma mempertahankannya pada pull berikutnya.
4. Perubahan berikutnya: `prisma migrate dev --create-only`, periksa SQL-nya, baru terapkan.

`CHECK` dan trigger tidak terlihat di `schema.prisma`, tetapi tetap berlaku karena tertulis di migrasi. Jangan pakai `prisma db push`, karena melewati migrasi dan keduanya akan hilang di database baru.

## Backup

Database dan file storage harus dicadangkan bersama. `pg_dump` hanya membawa metadata gambar, bukan filenya.
