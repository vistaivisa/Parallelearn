import { syncCoursesToDB } from '../_utils/sync-courses.js';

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

  const { user } = data;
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
    courseMap.get(courseId).items.push({
      title: cleanTitle,
      href: encodeURI(relPath),
      locked: row.visibility !== 'public',
      releaseAt: meta.release_at || null,
      retractAt: meta.retract_at || null,
      canPreview: user.role !== 'user',
    });
  }

  return Response.json({
    generatedAt: new Date().toISOString(),
    courses: Array.from(courseMap.values()),
  });
}
