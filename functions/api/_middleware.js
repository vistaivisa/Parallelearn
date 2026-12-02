import { verifyJWT } from '../_utils/crypto.js';

const PUBLIC_PATHS = ['/api/auth/login', '/api/auth/register', '/api/auth/logout', '/api/auth/send-code'];

function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));//123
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
    return Response.json({ error: '未登录，请先登录' }, { status: 401 });
  }

  const payload = await verifyJWT(token, env.JWT_SECRET);
  if (!payload?.uid) {
    return Response.json({ error: '登录凭证无效或已过期' }, { status: 401 });
  }

  // 实时回查 D1，保证封禁与角色变更零延迟生效
  const user = await env.DB.prepare(
    'SELECT id, username, email, role, is_banned FROM users WHERE id = ?'
  ).bind(payload.uid).first();

  if (!user) {
    return Response.json({ error: '用户不存在' }, { status: 401 });
  }
  if (user.is_banned === 1) {
    return Response.json(
      { error: '账号已被封禁，请联系管理员' },
      {
        status: 403,
        headers: { 'Set-Cookie': 'pl_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0' }
      }
    );
  }

  // 管理员路由守卫
  if (url.pathname.startsWith('/api/admin/') && user.role !== 'admin') {
    return Response.json({ error: '权限不足：仅限管理员访问' }, { status: 403 });
  }

  context.data.user = user;
  return next();
}
