import { hashPassword } from '../../_utils/crypto.js';

export async function onRequestPost({ request, env }) {
  const { username, email, password, code } = await request.json();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!username || !cleanEmail || !password || password.length < 6 || !code) {
    return Response.json({ error: '请填写完整信息与验证码，密码至少 6 位' }, { status: 400 });
  }

  const now = Math.floor(Date.now() / 1000);
  const record = await env.DB.prepare(`
    SELECT id FROM email_codes
    WHERE email = ? AND code = ? AND purpose = 'register' AND used = 0 AND expires_at > ?
    ORDER BY id DESC LIMIT 1
  `).bind(cleanEmail, code.trim(), now).first();

  if (!record) {
    return Response.json({ error: '验证码错误或已过期' }, { status: 400 });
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

    return Response.json({ message: '注册成功', role }, { status: 201 });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) {
      return Response.json({ error: '用户名或邮箱已被占用' }, { status: 409 });
    }
    return Response.json({ error: '服务器错误' }, { status: 500 });
  }
}
