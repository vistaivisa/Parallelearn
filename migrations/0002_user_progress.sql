-- Isolated table for cross-device localStorage answer progress sync
-- Zero modifications to existing users / contents / submissions tables

CREATE TABLE IF NOT EXISTS user_progress_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  storage_key TEXT NOT NULL,
  value_text TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, storage_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_upi_user ON user_progress_items(user_id);
