import { hashPassword } from '../../_utils/crypto.js';
import { getAllowRegistration } from '../../_utils/settings.js';

export async function onRequestPost({ request, env }) {
  if (!(await getAllowRegistration(env.DB))) {
    return Response.json({ error: 'Registration is currently disabled by administrator.' }, { status: 403 });
  }
  const { username, email, password, code } = await request.json();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!username || !cleanEmail || !password || password.length < 6 || !code) {
    return Response.json({ error: 'Please complete all fields and enter a 6-digit code. Password must be at least 6 characters.' }, { status: 400 });
  }

  const now = Math.floor(Date.now() / 1000);
  const record = await env.DB.prepare(`
    SELECT id FROM email_codes
    WHERE email = ? AND code = ? AND purpose = 'register' AND used = 0 AND expires_at > ?
    ORDER BY id DESC LIMIT 1
  `).bind(cleanEmail, code.trim(), now).first();

  if (!record) {
    return Response.json({ error: 'Verification code is invalid or expired.' }, { status: 400 });
  }

  const passwordHash = await hashPassword(password);
  try {
    const { count } = await env.DB.prepare('SELECT COUNT(*) as count FROM users').first();
    const role = count === 0 ? 'admin' : 'user';

    await env.DB.batch([
      env.DB.prepare('UPDATE email_codes SET used = 1 WHERE id = ?').bind(record.id),
      env.DB.prepare(
        'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)'
      ).bind(username.trim(), cleanEmail, passwordHash, role),
    ]);

    return Response.json({ message: 'Account created successfully.', role }, { status: 201 });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) {
      return Response.json({ error: 'Username or email is already in use.' }, { status: 409 });
    }
    return Response.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
