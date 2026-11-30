import { verifyJWT } from '../_utils/crypto.js';
import { canReadContent } from '../_utils/rbac.js';

function getCookie(request, name) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? match[1] : null;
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

  // 3. 管理员直接放行（方便预览尚未登记到数据库的测试文件）
  if (user.role === 'admin') {
    return next();
  }

  // 4. 按路径反查 D1 权限（解码空格与特殊字符）
  const decodedPath = decodeURIComponent(url.pathname);
  const content = await env.DB.prepare(
    `SELECT * FROM contents WHERE json_extract(body_json, '$.path') = ?`
  ).bind(decodedPath).first();

  if (!content) {
    return new Response('该题目尚未发布或无权访问', { status: 403 });
  }

  // 5. 复用 RBAC 规则（自动兼容 beta 全量视角与 user 白名单）
  const allowed = await canReadContent(env.DB, user, content);
  if (!allowed) {
    return new Response('无权访问该内容（请联系作者加入白名单）', { status: 403 });
  }

  // 校验通过，放行并返回 public/courses/ 下的真实静态 HTML
  return next();
}
