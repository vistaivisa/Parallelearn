let schemaChecked = false;

export async function ensureUserAndSettingsSchema(db) {
  if (schemaChecked) return;
  try {
    const { results } = await db.prepare('PRAGMA table_info(users)').all();
    const hasFullName = (results || []).some((col) => col.name === 'full_name');
    if (!hasFullName) {
      await db.prepare("ALTER TABLE users ADD COLUMN full_name TEXT NOT NULL DEFAULT ''").run();
    }
    const hasTags = (results || []).some((col) => col.name === 'tags');
    if (!hasTags) {
      await db.prepare("ALTER TABLE users ADD COLUMN tags TEXT NOT NULL DEFAULT ''").run();
    }
    const hasEmailNotif = (results || []).some((col) => col.name === 'email_notifications');
    if (!hasEmailNotif) {
      await db.prepare('ALTER TABLE users ADD COLUMN email_notifications INTEGER NOT NULL DEFAULT 1').run();
    }
  } catch {}

  await db.prepare(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
  await db.prepare(
    "INSERT OR IGNORE INTO site_settings (key, value) VALUES ('allow_registration', 'true')"
  ).run();

  schemaChecked = true;
}

export async function getAllowRegistration(db) {
  await ensureUserAndSettingsSchema(db);
  const row = await db.prepare(
    "SELECT value FROM site_settings WHERE key = 'allow_registration'"
  ).first();
  return row ? row.value !== 'false' : true;
}

export async function setAllowRegistration(db, allow) {
  await ensureUserAndSettingsSchema(db);
  await db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('allow_registration', ?, CURRENT_TIMESTAMP)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
  `).bind(allow ? 'true' : 'false').run();
}
