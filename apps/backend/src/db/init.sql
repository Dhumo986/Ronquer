CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username   VARCHAR(30) UNIQUE NOT NULL,
  email      VARCHAR(255) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  color      VARCHAR(7) NOT NULL DEFAULT '#FF5733',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS runs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status          VARCHAR(20) NOT NULL DEFAULT 'active',
  path            GEOGRAPHY(LineString, 4326),
  distance_meters FLOAT DEFAULT 0,
  started_at      TIMESTAMPTZ DEFAULT NOW(),
  ended_at        TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS run_points (
  id          BIGSERIAL PRIMARY KEY,
  run_id      UUID NOT NULL REFERENCES runs(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  location    GEOGRAPHY(Point, 4326) NOT NULL,
  altitude    FLOAT,
  accuracy    FLOAT,
  recorded_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_run_points_run_id ON run_points(run_id);
CREATE INDEX IF NOT EXISTS idx_run_points_location ON run_points USING GIST(location);

CREATE TABLE IF NOT EXISTS territories (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  zone       GEOGRAPHY(Polygon, 4326) NOT NULL,
  area_m2    FLOAT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_territories_user_id ON territories(user_id);
CREATE INDEX IF NOT EXISTS idx_territories_zone ON territories USING GIST(zone);

CREATE TABLE IF NOT EXISTS territory_history (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stolen_from_id UUID REFERENCES users(id) ON DELETE SET NULL,
  stolen_by_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  zone           GEOGRAPHY(Polygon, 4326) NOT NULL,
  area_m2        FLOAT NOT NULL,
  occurred_at    TIMESTAMPTZ DEFAULT NOW()
);