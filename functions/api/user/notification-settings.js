import { ensureUserAndSettingsSchema } from '../../_utils/settings.js';

export async function onRequestGet({ env, data }) {
  await ensureUserAndSettingsSchema(env.DB);
  const row = await env.DB.prepare(
    'SELECT email_notifications FROM users WHERE id = ?'
  ).bind(data.user.id).first();
  return Response.json({
    emailNotifications: row ? row.email_notifications !== 0 : true,
  });
}

export async function onRequestPut({ request, env, data }) {
  await ensureUserAndSettingsSchema(env.DB);
  const body = await request.json().catch(() => ({}));
  const enabled = body.emailNotifications !== false;
  await env.DB.prepare(
    'UPDATE users SET email_notifications = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).bind(enabled ? 1 : 0, data.user.id).run();
  return Response.json({ ok: true, emailNotifications: enabled });
}
