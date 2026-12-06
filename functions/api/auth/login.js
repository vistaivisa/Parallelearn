import { verifyPassword, signJWT } from '../../_utils/crypto.js';

export async function onRequestPost({ request, env }) {
  const { identifier, password } = await request.json(); // 支持用户名或邮箱登录
  const ident = (identifier || '').trim();
  const user = await env.DB.prepare(
    'SELECT id, username, email, password_hash, role, is_banned FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)'
  ).bind(ident, ident).first();

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return Response.json({ error: 'Invalid username/email or password.' }, { status: 401 });
  }
  if (user.is_banned === 1) {
    return Response.json({ error: 'This account has been banned.' }, { status: 403 });
  }

  const token = await signJWT({ uid: user.id }, env.JWT_SECRET);
  return Response.json(
    { user: { id: user.id, username: user.username, role: user.role } },
    {
      headers: {
        'Set-Cookie': `pl_token=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`
      }
    }
  );
}
