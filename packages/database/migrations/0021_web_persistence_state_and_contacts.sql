-- ============================================================================
-- Migration 0021: Web State Persistence Store & Contact Messages Table
-- Ensures zero data loss across ephemeral Railway container redeploys for all
-- Next.js web persistence modules and contact form submissions.
-- ============================================================================

CREATE TABLE IF NOT EXISTS web_state_store (
  store_key TEXT PRIMARY KEY,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  tracking_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  org_name TEXT NOT NULL,
  oid TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'UNREAD',
  client_ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages (created_at DESC);
