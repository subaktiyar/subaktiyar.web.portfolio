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
