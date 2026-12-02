import { syncCoursesToDB } from '../../_utils/sync-courses.js';

function isWithinSchedule(bodyJson, now = Date.now()) {
  try {
    const meta = JSON.parse(bodyJson || '{}');
    if (meta.release_at && now < Date.parse(meta.release_at)) return false;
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
    stmt = env.DB.prepare(`
      SELECT c.*, u.username AS author_name
      FROM contents c JOIN users u ON c.author_id = u.id
      ORDER BY c.created_at DESC
    `);
  } else if (user.role === 'beta') {
    stmt = env.DB.prepare(`
      SELECT c.*, u.username AS author_name
      FROM contents c JOIN users u ON c.author_id = u.id
      WHERE c.status IN ('published', 'testing') OR c.author_id = ?
      ORDER BY c.created_at DESC
    `).bind(user.id);
  } else {
    stmt = env.DB.prepare(`
      SELECT c.*, u.username AS author_name
      FROM contents c JOIN users u ON c.author_id = u.id
      WHERE c.author_id = ?
         OR (c.status = 'published' AND (
              c.visibility = 'public'
              OR c.id IN (SELECT content_id FROM content_permissions WHERE user_id = ?)
            ))
      ORDER BY c.created_at DESC
    `).bind(user.id, user.id);
  }

  const { results } = await stmt.all();
  const visible = user.role === 'user'
    ? results.filter(c => c.author_id === user.id || isWithinSchedule(c.body_json))
    : results;

  return Response.json({ contents: visible });
}

export async function onRequestPost({ request, env, data }) {
  const { title, description = '', body_json = '{}', visibility = 'private', status = 'published' } = await request.json();
  if (!title?.trim()) {
    return Response.json({ error: '标题不能为空' }, { status: 400 });
  }

  const res = await env.DB.prepare(`
    INSERT INTO contents (author_id, title, description, body_json, visibility, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(data.user.id, title.trim(), description, body_json, visibility, status).run();

  return Response.json({ id: res.meta.last_row_id, message: '发布成功' }, { status: 201 });
}
