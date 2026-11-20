-- Web Push: langganan perangkat + riwayat notifikasi terkirim.
-- Dijalankan pada D1 bersama (posku-db) yang dipakai app worker & posku-d1.

CREATE TABLE IF NOT EXISTS push_subscription (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  created_at TEXT NOT NULL,
  last_seen_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_push_subscription_endpoint
  ON push_subscription (endpoint);

CREATE TABLE IF NOT EXISTS push_notification (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT,
  url TEXT,
  icon TEXT,
  tag TEXT,
  entity_type TEXT,
  entity_id TEXT,
  total INTEGER NOT NULL DEFAULT 0,
  sent INTEGER NOT NULL DEFAULT 0,
  failed INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_notification_created
  ON push_notification (created_at DESC);
