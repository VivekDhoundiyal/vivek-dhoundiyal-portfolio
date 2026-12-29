-- Newsletter subscribers table for Cloudflare D1 (free tier)
CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  source_page TEXT DEFAULT '/',
  confirmed INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_subscribers_created_at ON subscribers(created_at DESC);
