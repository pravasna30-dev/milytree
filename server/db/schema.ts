import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'milytree.db');

// Ensure data directory exists
fs.mkdirSync(DATA_DIR, { recursive: true });

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma('journal_mode = WAL');
    _db.pragma('foreign_keys = ON');
    initSchema(_db);
  }
  return _db;
}

const SCHEMA_SQL = `
    -- Persons (Graph Nodes)
    CREATE TABLE IF NOT EXISTS persons (
      id                    TEXT PRIMARY KEY,
      first_name            TEXT NOT NULL,
      last_name             TEXT NOT NULL,
      first_name_tamil      TEXT,
      last_name_tamil       TEXT,
      nickname              TEXT,
      maiden_name           TEXT,

      gender                TEXT NOT NULL CHECK(gender IN ('male','female','other')),
      is_alive              INTEGER NOT NULL DEFAULT 1,

      -- Birth
      date_of_birth         TEXT,
      time_of_birth         TEXT,
      place_of_birth        TEXT,
      state_of_birth        TEXT,
      country_of_birth      TEXT,
      birth_latitude        REAL,
      birth_longitude       REAL,

      -- Death
      date_of_death         TEXT,
      place_of_death        TEXT,

      -- Astrology / Jyotish
      zodiac_sign           TEXT,
      nakshatra             TEXT,
      nakshatra_pada        INTEGER,
      rasi                  TEXT,
      lagnam                TEXT,
      tithi                 TEXT,
      yogam                 TEXT,
      karanam               TEXT,
      tamil_month           TEXT,
      tamil_year            TEXT,

      -- Current location
      current_city          TEXT,
      current_state         TEXT,
      current_country       TEXT,
      current_latitude      REAL,
      current_longitude     REAL,

      -- Life details
      occupation            TEXT,
      education             TEXT,
      bio                   TEXT,
      email                 TEXT,
      phone                 TEXT,

      -- Media
      photo_url             TEXT,

      -- Metadata
      notes                 TEXT,
      created_at            TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at            TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Relationships (Graph Edges)
    CREATE TABLE IF NOT EXISTS relationships (
      id                    TEXT PRIMARY KEY,
      from_person_id        TEXT NOT NULL REFERENCES persons(id) ON DELETE CASCADE,
      to_person_id          TEXT NOT NULL REFERENCES persons(id) ON DELETE CASCADE,
      type                  TEXT NOT NULL,
      type_tamil            TEXT,
      custom_label          TEXT,
      start_date            TEXT,
      end_date              TEXT,
      notes                 TEXT,
      created_at            TEXT NOT NULL DEFAULT (datetime('now')),

      UNIQUE(from_person_id, to_person_id, type)
    );

    -- Photos
    CREATE TABLE IF NOT EXISTS photos (
      id                    TEXT PRIMARY KEY,
      person_id             TEXT NOT NULL REFERENCES persons(id) ON DELETE CASCADE,
      filename              TEXT NOT NULL,
      original_name         TEXT NOT NULL,
      mime_type             TEXT NOT NULL,
      size                  INTEGER NOT NULL,
      caption               TEXT,
      is_primary            INTEGER NOT NULL DEFAULT 0,
      uploaded_at           TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Users (auth subjects — Gmail accounts with assigned roles)
    CREATE TABLE IF NOT EXISTS users (
      id                    TEXT PRIMARY KEY,
      email                 TEXT NOT NULL UNIQUE,
      name                  TEXT,
      picture_url           TEXT,
      role                  TEXT NOT NULL DEFAULT 'read' CHECK(role IN ('admin','write','read')),
      linked_person_id      TEXT REFERENCES persons(id) ON DELETE SET NULL,
      created_at            TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at         TEXT
    );

    -- Sessions (server-side state for HTTP-only cookies)
    CREATE TABLE IF NOT EXISTS sessions (
      token                 TEXT PRIMARY KEY,
      user_id               TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at            TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at            TEXT NOT NULL
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS idx_relationships_from ON relationships(from_person_id);
    CREATE INDEX IF NOT EXISTS idx_relationships_to ON relationships(to_person_id);
    CREATE INDEX IF NOT EXISTS idx_relationships_type ON relationships(type);
    CREATE INDEX IF NOT EXISTS idx_photos_person ON photos(person_id);
    CREATE INDEX IF NOT EXISTS idx_persons_name ON persons(first_name, last_name);
    CREATE INDEX IF NOT EXISTS idx_persons_country ON persons(country_of_birth);
    CREATE INDEX IF NOT EXISTS idx_persons_birth ON persons(date_of_birth);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
`;

function initSchema(db: Database.Database): void {
  // better-sqlite3 Database.prototype.exec runs raw SQL — not a shell command
  db.exec(SCHEMA_SQL);
}

export function closeDb(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
}
