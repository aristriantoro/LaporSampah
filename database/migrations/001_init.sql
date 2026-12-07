-- LaporSampah Database Schema Migration (PostgreSQL + PostGIS)
-- Entities strictly follow PRD v0.2: users, administrative_areas, reports (3 entities only).

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;

-- Enum types
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('user', 'admin');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'admin_area_type') THEN
    CREATE TYPE admin_area_type AS ENUM ('city', 'kecamatan', 'kelurahan');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') THEN
    CREATE TYPE report_status AS ENUM ('dilaporkan', 'diproses', 'selesai');
  END IF;
END $$;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

-- 2. Administrative Areas (Official BIG GeoJSON WGS84 / EPSG:4326)
CREATE TABLE IF NOT EXISTS administrative_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  type admin_area_type NOT NULL,
  geometry geometry(MultiPolygon, 4326) NOT NULL,
  parent_id UUID NULL REFERENCES administrative_areas(id) ON DELETE CASCADE,
  CONSTRAINT chk_admin_area_geom_valid CHECK (ST_IsValid(geometry))
);

CREATE INDEX IF NOT EXISTS idx_administrative_areas_type ON administrative_areas (type);
CREATE INDEX IF NOT EXISTS idx_administrative_areas_parent_id ON administrative_areas (parent_id);
CREATE INDEX IF NOT EXISTS idx_administrative_areas_geom ON administrative_areas USING GIST (geometry);

-- 3. Reports
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  photo_url TEXT NOT NULL,
  latitude NUMERIC(9, 6) NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
  longitude NUMERIC(9, 6) NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
  location_name VARCHAR(255) NOT NULL,
  kecamatan VARCHAR(120) NOT NULL,
  kelurahan VARCHAR(120) NULL,
  description VARCHAR(300) NOT NULL CHECK (char_length(btrim(description)) BETWEEN 1 AND 300),
  status report_status NOT NULL DEFAULT 'dilaporkan',
  verified_at TIMESTAMPTZ NULL,
  verified_by UUID NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL,
  -- Business rule invariant (OQ-01): diproses/selesai require verification
  CONSTRAINT chk_report_verified_for_progress CHECK (
    status = 'dilaporkan' OR verified_at IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports (user_id);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status);
CREATE INDEX IF NOT EXISTS idx_reports_verified_at ON reports (verified_at);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_public_listing ON reports (deleted_at, verified_at, created_at DESC);

-- Automatic updated_at trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_reports_updated_at ON reports;
CREATE TRIGGER trg_reports_updated_at
  BEFORE UPDATE ON reports
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
