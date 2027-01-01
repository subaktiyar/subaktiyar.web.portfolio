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
