CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  event TEXT NOT NULL,
  service TEXT DEFAULT '',
  page_path TEXT DEFAULT '/',
  session_id TEXT DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at);
CREATE INDEX IF NOT EXISTS idx_events_event_created ON events(event, created_at);