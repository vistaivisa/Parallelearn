import { canReadContent } from './rbac.js';

let examTableReady = false;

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

export async function verifyCourseAccess(db, user, content) {
  if (!content) return false;
  return canReadContent(db, user, content);
}
