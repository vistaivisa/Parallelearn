import { verifyJWT } from '../_utils/crypto.js';
import { ensureUserAndSettingsSchema } from '../_utils/settings.js';

const PUBLIC_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/logout',
  '/api/auth/send-code',
  '/api/auth/config',
  '/api/auth/reset-password',
];

function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : null;
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // 放行登录、注册、登出、发送验证码接口
  if (PUBLIC_PATHS.includes(url.pathname)) {
    return next();
  }

  const token = getCookie(request, 'pl_token');
  if (!token) {
    return Response.json({ error: 'Not signed in. Please sign in first.' }, { status: 401 });
  }

  const payload = await verifyJWT(token, env.JWT_SECRET);
  if (!payload?.uid) {
    return Response.json({ error: 'Session invalid or expired.' }, { status: 401 });
  }

  // 实时回查 D1，保证封禁与角色变更零延迟生效
  await ensureUserAndSettingsSchema(env.DB);
  const user = await env.DB.prepare(
    'SELECT id, username, full_name, email, role, is_banned FROM users WHERE id = ?'
  ).bind(payload.uid).first();

  if (!user) {
    return Response.json({ error: 'User not found.' }, { status: 401 });
  }

  let impersonator = null;
  if (payload.impBy) {
    const impAdmin = await env.DB.prepare(
      'SELECT id, username, full_name, email, role, is_banned FROM users WHERE id = ?'
    ).bind(payload.impBy).first();
    if (!impAdmin || impAdmin.role !== 'admin' || impAdmin.is_banned === 1) {
      return Response.json({ error: 'Impersonation session invalid or expired.' }, { status: 401 });
    }
    impersonator = impAdmin;
  }

  // Allow admin to stop impersonating even if previewing a banned account
  if (user.is_banned === 1 && !(impersonator && (url.pathname === '/api/auth/stop-impersonating' || url.pathname === '/api/auth/me'))) {
    return Response.json(
      { error: 'Your account has been banned. Please contact an administrator.' },
      {
        status: 403,
        headers: { 'Set-Cookie': 'pl_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' }
      }
    );
  }

  // 管理员路由守卫
  if (url.pathname.startsWith('/api/admin/') && user.role !== 'admin') {
    return Response.json({ error: 'Forbidden: Administrators only.' }, { status: 403 });
  }

  context.data.user = user;
  context.data.impersonator = impersonator;
  return next();
}
