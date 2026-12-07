import { syncCoursesToDB } from '../_utils/sync-courses.js';
import { ensureExamAttemptsTable, expireOverdueAttempts } from '../_utils/exams.js';

function isNotRetracted(bodyJson, now = Date.now()) {
  try {
    const meta = JSON.parse(bodyJson || '{}');
    if (meta.retract_at && now >= Date.parse(meta.retract_at)) return false;
    return true;
  } catch {
    return true;
  }
}

export async function onRequestGet({ env, data }) {
  await syncCoursesToDB(env.DB);
  await ensureExamAttemptsTable(env.DB);

  const { user } = data;
  await expireOverdueAttempts(env.DB, { userId: user.id });
  const { results: attemptRows } = await env.DB.prepare(
    'SELECT content_id, status, score, max_score FROM exam_attempts WHERE user_id = ?'
  ).bind(user.id).all();
  const attemptMap = new Map((attemptRows || []).map(r => [r.content_id, r]));
  let stmt;

  if (user.role === 'admin') {
    stmt = env.DB.prepare('SELECT * FROM contents ORDER BY title ASC');
  } else if (user.role === 'beta') {
    stmt = env.DB.prepare(
      `SELECT * FROM contents WHERE status IN ('published', 'testing') OR author_id = ? ORDER BY title ASC`
    ).bind(user.id);
  } else {
    stmt = env.DB.prepare(`
      SELECT * FROM contents
      WHERE author_id = ?
         OR (status = 'published' AND (
              visibility = 'public'
              OR id IN (SELECT content_id FROM content_permissions WHERE user_id = ?)
            ))
      ORDER BY title ASC
    `).bind(user.id, user.id);
  }

  const { results } = await stmt.all();
  const visible = user.role === 'user'
    ? results.filter(c => c.author_id === user.id || isNotRetracted(c.body_json))
    : results;

  const courseMap = new Map();

  for (const row of visible) {
    let meta = {};
    try { meta = JSON.parse(row.body_json || '{}'); } catch {}
    if (!meta.path || !meta.path.toLowerCase().startsWith('/courses/')) continue;

    const relPath = meta.path.replace(/^\/courses\//i, '');
    const courseId = relPath.split('/')[0];
    if (!courseId) continue;

    if (!courseMap.has(courseId)) {
      courseMap.set(courseId, {
        id: courseId,
        label: meta.course || courseId,
        items: [],
      });
    }

    const cleanTitle = (row.title || '').split(' / ').pop();
    const att = attemptMap.get(row.id);
    const attemptStatus = att
      ? (att.status === 'submitted' ? 'completed' : 'in_progress')
      : 'not_started';
    courseMap.get(courseId).items.push({
      contentId: row.id,
      course: meta.course || courseId,
      title: cleanTitle,
      href: encodeURI(relPath),
      locked: row.visibility !== 'public',
      releaseAt: meta.release_at || null,
      retractAt: meta.retract_at || null,
      canPreview: user.role !== 'user',
      notifyRelease: Boolean(meta.notify_release),
      notifyId: meta.notify_id || null,
      attemptStatus,
      score: att && att.status === 'submitted' ? att.score : null,
      maxScore: att && att.status === 'submitted' ? att.max_score : null,
    });
  }

  return Response.json({
    generatedAt: new Date().toISOString(),
    courses: Array.from(courseMap.values()),
  });
}
