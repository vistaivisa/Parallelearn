import { verifyJWT } from '../_utils/crypto.js';
import { canReadContent } from '../_utils/rbac.js';

function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : null;
}

// 统一标准化路径：解码空格、去掉末尾斜杠、去掉 .html、转小写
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
    return new Response('账号无权访问或已被封禁', { status: 403 });
  }

  // 3. 管理员直接放行
  if (user.role === 'admin') {
    return next();
  }

  // 4. 标准化比对路径（无视 .html 后缀、大小写、空格编码差异）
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
    return new Response(`该题目尚未发布或无权访问 [req=${reqNorm}]`, { status: 403 });
  }

  // 5. 校验 RBAC 权限
  const allowed = await canReadContent(env.DB, user, content);
  if (!allowed) {
    return new Response(`无权访问该内容 [status=${content.status}, visibility=${content.visibility}]`, { status: 403 });
  }

  return next();
}
