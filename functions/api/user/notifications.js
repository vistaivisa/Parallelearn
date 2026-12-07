import { ensureUserNotificationsTable } from '../../_utils/exams.js';

export async function onRequestGet({ env, data }) {
  await ensureUserNotificationsTable(env.DB);
  const { results } = await env.DB.prepare(
    'SELECT id, content_id, title, message, href, created_at FROM user_notifications WHERE user_id = ? AND is_read = 0 ORDER BY id DESC LIMIT 20'
  ).bind(data.user.id).all();
  return Response.json({ notifications: results || [] });
}

export async function onRequestPost({ request, env, data }) {
  await ensureUserNotificationsTable(env.DB);
  const body = await request.json().catch(() => ({}));
  const ids = Array.isArray(body.ids) ? body.ids.map(Number).filter(Boolean) : [];
  if (!ids.length) {
    await env.DB.prepare('UPDATE user_notifications SET is_read = 1 WHERE user_id = ?')
      .bind(data.user.id).run();
    return Response.json({ ok: true });
  }
  const placeholders = ids.map(() => '?').join(',');
  await env.DB.prepare(
    `UPDATE user_notifications SET is_read = 1 WHERE user_id = ? AND id IN (${placeholders})`
  ).bind(data.user.id, ...ids).run();
  return Response.json({ ok: true });
}
