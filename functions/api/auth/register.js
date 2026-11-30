import { hashPassword } from '../../_utils/crypto.js';

export async function onRequestPost({ request, env }) {
  const { username, email, password } = await request.json();
  if (!username || !email || !password || password.length < 6) {
    return Response.json({ error: '请填写完整信息，密码至少 6 位' }, { status: 400 });
  }

  const passwordHash = await hashPassword(password);
  try {
    // 首位注册用户自动设为 admin，方便平台初始化；后续均为 user
    const { count } = await env.DB.prepare('SELECT COUNT(*) as count FROM users').first();
    const role = count === 0 ? 'admin' : 'user';

    await env.DB.prepare(
      'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)'
    ).bind(username.trim(), email.trim().toLowerCase(), passwordHash, role).run();

    return Response.json({ message: '注册成功', role }, { status: 201 });
  } catch (err) {
    if (err.message?.includes('UNIQUE')) {
      return Response.json({ error: '用户名或邮箱已被占用' }, { status: 409 });
    }
    return Response.json({ error: '服务器错误' }, { status: 500 });
  }
}
