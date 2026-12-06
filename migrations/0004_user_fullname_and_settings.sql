-- Add real name (full_name) to users and site_settings table for registration toggle
ALTER TABLE users ADD COLUMN full_name TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO site_settings (key, value) VALUES ('allow_registration', 'true');
