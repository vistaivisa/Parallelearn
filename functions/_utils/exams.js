import { canReadContent } from './rbac.js';

let examTableReady = false;
let notifTableReady = false;

export async function ensureUserNotificationsTable(db) {
  if (notifTableReady) return;
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS user_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      content_id INTEGER,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      href TEXT DEFAULT '',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_un_user_read ON user_notifications(user_id, is_read)').run();
  notifTableReady = true;
}

export async function ensureExamAttemptsTable(db) {
  if (examTableReady) return;
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS exam_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      attempt_number INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted')),
      started_at_ms INTEGER NOT NULL,
      submitted_at_ms INTEGER,
      score REAL NOT NULL DEFAULT 0,
      max_score REAL NOT NULL DEFAULT 100,
      answer_json TEXT NOT NULL DEFAULT '{}',
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(content_id, user_id),
      FOREIGN KEY (content_id) REFERENCES contents(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_exam_attempts_content ON exam_attempts(content_id)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_exam_attempts_user ON exam_attempts(user_id)').run();
  examTableReady = true;
}

export function normalizeCoursePath(p = '') {
  let s = p;
  try { s = decodeURIComponent(s); } catch {}
  return s.trim().replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase();
}

export function parseContentMeta(bodyJson) {
  try {
    return JSON.parse(bodyJson || '{}');
  } catch {
    return {};
  }
}

export function getExamPolicy(meta) {
  const examMode = meta.exam_mode === 'single_attempt' ? 'single_attempt' : 'practice';
  // In practice mode, answers are released by default unless explicitly set to false.
  // In single_attempt mode, answers are held by default unless explicitly set to true.
  const answersReleased = typeof meta.answers_released === 'boolean'
    ? meta.answers_released
    : examMode !== 'single_attempt';
  return {
    examMode,
    answersReleased,
    allowPause: false,
  };
}

export async function findCourseContentByPath(db, rawPath) {
  const target = normalizeCoursePath(rawPath);
  if (!target) return null;
  const { results } = await db.prepare('SELECT * FROM contents').all();
  return results.find((row) => {
    const meta = parseContentMeta(row.body_json);
    return normalizeCoursePath(meta.path) === target;
  }) || null;
}

export const DEFAULT_EXAM_DURATION_MS = 130 * 60 * 1000;

export async function expireOverdueAttempts(db, { contentId = null, userId = null } = {}) {
  const cutoffMs = Date.now() - DEFAULT_EXAM_DURATION_MS;
  if (contentId && userId) {
    await db.prepare(`
      UPDATE exam_attempts
      SET status = 'submitted',
          submitted_at_ms = COALESCE(submitted_at_ms, started_at_ms + ?),
          updated_at = CURRENT_TIMESTAMP
      WHERE content_id = ? AND user_id = ? AND status = 'in_progress' AND started_at_ms <= ?
    `).bind(DEFAULT_EXAM_DURATION_MS, contentId, userId, cutoffMs).run();
  } else if (contentId) {
    await db.prepare(`
      UPDATE exam_attempts
      SET status = 'submitted',
          submitted_at_ms = COALESCE(submitted_at_ms, started_at_ms + ?),
          updated_at = CURRENT_TIMESTAMP
      WHERE content_id = ? AND status = 'in_progress' AND started_at_ms <= ?
    `).bind(DEFAULT_EXAM_DURATION_MS, contentId, cutoffMs).run();
  } else if (userId) {
    await db.prepare(`
      UPDATE exam_attempts
      SET status = 'submitted',
          submitted_at_ms = COALESCE(submitted_at_ms, started_at_ms + ?),
          updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ? AND status = 'in_progress' AND started_at_ms <= ?
    `).bind(DEFAULT_EXAM_DURATION_MS, userId, cutoffMs).run();
  }
}

export async function verifyCourseAccess(db, user, content) {
  if (!content) return false;
  return canReadContent(db, user, content);
}
