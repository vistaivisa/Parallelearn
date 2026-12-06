import { verifyJWT } from '../_utils/crypto.js';
import { canReadContent } from '../_utils/rbac.js';

function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : null;
}

function normalizePath(p = '') {
  let s = p;
  try { s = decodeURIComponent(s); } catch {}
  return s.trim().replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase();
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // 1. 校验登录态
  const token = getCookie(request, 'pl_token');
  if (!token) {
    return Response.redirect(new URL('/index.html', url.origin), 302);
  }

  const payload = await verifyJWT(token, env.JWT_SECRET);
  if (!payload?.uid) {
    return Response.redirect(new URL('/index.html', url.origin), 302);
  }

  // 2. 实时回查 D1，拦截封禁用户
  const user = await env.DB.prepare(
    'SELECT id, username, role, is_banned FROM users WHERE id = ?'
  ).bind(payload.uid).first();

  if (!user || user.is_banned === 1) {
    return new Response('Access denied: Account unavailable or banned.', { status: 403 });
  }

  // 把用户信息传递给下游（如 manifest.json.js）
  context.data.user = user;

  // 放行动态 manifest.json 接口
  if (url.pathname.toLowerCase() === '/courses/manifest.json') {
    return next();
  }

  // 3. 管理员直接放行
  if (user.role === 'admin') {
    return next();
  }
  // 4. 标准化比对路径
  const reqNorm = normalizePath(url.pathname);
  const { results } = await env.DB.prepare(
    'SELECT id, author_id, visibility, status, body_json FROM contents'
  ).all();

  const content = results.find(row => {
    try {
      const meta = JSON.parse(row.body_json || '{}');
      return normalizePath(meta.path) === reqNorm;
    } catch {
      return false;
    }
  });

  if (!content) {
    return new Response(`This assessment is not published or access is restricted. [req=${reqNorm}]`, { status: 403 });
  }

  // 5. 校验 RBAC 权限
  const allowed = await canReadContent(env.DB, user, content);
  if (!allowed) {
    return new Response(`Access denied to this content. [status=${content.status}, visibility=${content.visibility}]`, { status: 403 });
  }

  // 6. 校验自动收发卷时间窗口（仅限制普通用户）
  if (user.role === 'user' && content.author_id !== user.id) {
    try {
      const meta = JSON.parse(content.body_json || '{}');
      const now = Date.now();
      if (meta.release_at && now < Date.parse(meta.release_at)) {
        return new Response('This assessment is not open yet. Please check back at the scheduled release time.', { status: 403 });
      }
      if (meta.retract_at && now >= Date.parse(meta.retract_at)) {
        return new Response('This assessment is now closed.', { status: 403 });
      }
    } catch {}
  }

  return next();
}
