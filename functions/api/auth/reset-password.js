import { hashPassword } from '../../_utils/crypto.js';

export async function onRequestPost({ request, env }) {
  const { email, code, newPassword } = await request.json().catch(() => ({}));
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanEmail || !code || !newPassword || newPassword.length < 6) {
    return Response.json(
      { error: 'Please enter your email, 6-digit code, and a new password (at least 6 characters).' },
      { status: 400 }
    );
  }

  const user = await env.DB.prepare('SELECT id FROM users WHERE LOWER(email) = ?').bind(cleanEmail).first();
  if (!user) {
    return Response.json({ error: 'No account found with that email address.' }, { status: 404 });
  }

  const now = Math.floor(Date.now() / 1000);
  const record = await env.DB.prepare(`
    SELECT id FROM email_codes
    WHERE email = ? AND code = ? AND purpose = 'reset' AND used = 0 AND expires_at > ?
    ORDER BY id DESC LIMIT 1
  `).bind(cleanEmail, String(code).trim(), now).first();

  if (!record) {
    return Response.json({ error: 'Verification code is invalid or expired.' }, { status: 400 });
  }

  const passwordHash = await hashPassword(newPassword);
  await env.DB.batch([
    env.DB.prepare('UPDATE email_codes SET used = 1 WHERE id = ?').bind(record.id),
    env.DB.prepare('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(passwordHash, user.id),
  ]);

  return Response.json({ message: 'Password has been reset. You can now sign in with your new password.' });
}
