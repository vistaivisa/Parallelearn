import { signJWT } from '../../_utils/crypto.js';
import { ensureUserAndSettingsSchema } from '../../_utils/settings.js';

export async function onRequestPost({ request, env, data }) {
  // Double-check admin authority and block nested impersonation
  if (!data.user || data.user.role !== 'admin' || data.impersonator) {
    return Response.json({ error: 'Forbidden: Administrators only.' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const targetId = Number(body.user_id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return Response.json({ error: 'Invalid target user ID.' }, { status: 400 });
  }
  if (targetId === data.user.id) {
    return Response.json({ error: 'You are already signed in as this account.' }, { status: 400 });
  }

  await ensureUserAndSettingsSchema(env.DB);
  const target = await env.DB.prepare(
    'SELECT id, username, full_name, email, role, is_banned FROM users WHERE id = ?'
  ).bind(targetId).first();

  if (!target) {
    return Response.json({ error: 'Target user not found.' }, { status: 404 });
  }

  // Sign a 2-hour impersonation JWT containing both target uid and original admin impBy
  const token = await signJWT({ uid: target.id, impBy: data.user.id }, env.JWT_SECRET, 7200);
  const isHttps = new URL(request.url).protocol === 'https:';
  const secureFlag = isHttps ? ' Secure;' : '';

  return Response.json(
    {
      ok: true,
      target: {
        id: target.id,
        username: target.username,
        full_name: target.full_name || '',
        email: target.email,
        role: target.role,
      },
    },
    {
      headers: {
        'Set-Cookie': `pl_token=${token}; Path=/; HttpOnly;${secureFlag} SameSite=Lax; Max-Age=7200`,
      },
    }
  );
}
