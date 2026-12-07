import { hashPassword } from '../../_utils/crypto.js';
import { ensureUserAndSettingsSchema, getAllowRegistration } from '../../_utils/settings.js';

export async function onRequestGet({ env }) {
  await ensureUserAndSettingsSchema(env.DB);
  const { results } = await env.DB.prepare(
    'SELECT id, username, full_name, tags, email, role, is_banned, created_at FROM users ORDER BY id DESC'
  ).all();
  const allowRegistration = await getAllowRegistration(env.DB);
  return Response.json({ users: results || [], allowRegistration });
}

export async function onRequestPost({ request, env }) {
  await ensureUserAndSettingsSchema(env.DB);
  const body = await request.json().catch(() => ({}));
  const username = (body.username || '').trim();
  const fullName = (body.full_name || '').trim();
  const tags = (body.tags || '').trim();
  const email = (body.email || '').trim().toLowerCase();
  const role = ['user', 'beta', 'admin'].includes(body.role) ? body.role : 'user';
  const rawPass = (body.password || '').trim() || '123456';

  if (!username || !email) {
    return Response.json({ error: 'Username and email are required.' }, { status: 400 });
  }
  if (rawPass.length < 6) {
    return Response.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
  }

  const passwordHash = await hashPassword(rawPass);
  try {
    await env.DB.prepare(
      'INSERT INTO users (username, full_name, tags, email, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(username, fullName, tags, email, passwordHash, role).run();
    return Response.json({ message: 'Student account created.', defaultPassword: rawPass }, { status: 201 });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) {
      return Response.json({ error: 'Username or email already exists.' }, { status: 409 });
    }
    return Response.json({ error: 'Failed to create user.' }, { status: 500 });
  }
}

export async function onRequestPatch({ request, env, data }) {
  await ensureUserAndSettingsSchema(env.DB);
  const { user_id, role, is_banned, full_name, tags } = await request.json();

  if (user_id === data.user.id && (is_banned === 1 || (role && role !== 'admin'))) {
    return Response.json({ error: 'Cannot ban or demote yourself.' }, { status: 400 });
  }

  await env.DB.prepare(`
    UPDATE users
    SET role = COALESCE(?, role),
        is_banned = COALESCE(?, is_banned),
        full_name = COALESCE(?, full_name),
        tags = COALESCE(?, tags),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    role ?? null,
    is_banned ?? null,
    full_name !== undefined ? String(full_name).trim() : null,
    tags !== undefined ? String(tags).trim() : null,
    user_id
  ).run();

  return Response.json({ message: 'User updated.' });
}
