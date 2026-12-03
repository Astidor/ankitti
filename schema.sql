-- Ankitti Cloudflare D1 Database Schema
-- Validated for Cloudflare D1 Console & SQLite

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'Student',
  avatar TEXT DEFAULT 'kitty',
  target_exam TEXT DEFAULT 'General Knowledge',
  exam_date TEXT,
  sound_enabled INTEGER DEFAULT 1,
  streak_days INTEGER DEFAULT 1,
  daily_goal INTEGER DEFAULT 25,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS decks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT DEFAULT 'kitty',
  color TEXT DEFAULT '#ff4d88',
  settings_json TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cards (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  deck_id TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'basic',
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  front_image TEXT,
  back_image TEXT,
  tags_json TEXT,
  due INTEGER NOT NULL,
  interval INTEGER NOT NULL DEFAULT 0,
  ease_factor REAL NOT NULL DEFAULT 2.5,
  repetitions INTEGER NOT NULL DEFAULT 0,
  lapses INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT 'new',
  step_index INTEGER NOT NULL DEFAULT 0,
  medical_meta_json TEXT,
  flagged INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (deck_id) REFERENCES decks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS review_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  card_id TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  review_state TEXT NOT NULL,
  interval INTEGER NOT NULL,
  last_interval INTEGER NOT NULL,
  time_taken INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (card_id) REFERENCES cards(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS drafts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  deck_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Ideas, bug reports and notes sent from the in-app feedback button.
-- Read them in the D1 console: SELECT * FROM feedback ORDER BY created_at DESC LIMIT 50;
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'idea',
  message TEXT NOT NULL,
  contact_ok INTEGER NOT NULL DEFAULT 0,
  page TEXT,
  app TEXT,
  user_agent TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Drop redundant/prefix indexes superseded by primary keys or composite covering indexes
DROP INDEX IF EXISTS idx_sessions_token;
DROP INDEX IF EXISTS idx_decks_user;
DROP INDEX IF EXISTS idx_cards_user_deck;
DROP INDEX IF EXISTS idx_reviews_user;

-- Covering/sorted indexes matching every hot query path
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_decks_user_updated ON decks(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_cards_user_due ON cards(user_id, due);
CREATE INDEX IF NOT EXISTS idx_cards_user_deck_due ON cards(user_id, deck_id, due);
CREATE INDEX IF NOT EXISTS idx_cards_deck ON cards(deck_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_ts ON review_logs(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_review_logs_card ON review_logs(card_id);
CREATE INDEX IF NOT EXISTS idx_drafts_user ON drafts(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_user_created ON feedback(user_id, created_at);

-- Images/audio from imported Anki decks. Files live in the R2 bucket "ankitti-media" at m/<key>;
-- rows tie each file to its owner and deck so deleting a deck or account deletes its files.
CREATE TABLE IF NOT EXISTS media (
  key TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  deck_id TEXT NOT NULL,
  size INTEGER NOT NULL,
  content_type TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_media_user_deck ON media(user_id, deck_id);

-- Running total per user, so the 500 MB quota check reads one row.
CREATE TABLE IF NOT EXISTS media_usage (
  user_id TEXT PRIMARY KEY,
  bytes INTEGER NOT NULL DEFAULT 0
);
