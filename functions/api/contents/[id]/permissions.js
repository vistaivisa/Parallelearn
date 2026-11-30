import { canManageContent } from '../../../_utils/rbac.js';

async function verifyOwner(env, contentId, user) {
  const content = await env.DB.prepare('SELECT * FROM contents WHERE id = ?').bind(contentId).first();
  if (!content) return { error: '内容不存在', status: 404 };
  if (!canManageContent(user, content)) return { error: '无权管理白名单', status: 403 };
  return { content };
}

export async function onRequestGet({ env, params, data }) {
  const check = await verifyOwner(env, params.id, data.user);
  if (check.error) return Response.json({ error: check.error }, { status: check.status });

  const { results } = await env.DB.prepare(`
    SELECT u.id, u.username, u.email, cp.created_at
    FROM content_permissions cp JOIN users u ON cp.user_id = u.id
    WHERE cp.content_id = ?
  `).bind(params.id).all();

  return Response.json({ users: results });
}

export async function onRequestPost({ request, env, params, data }) {
  const check = await verifyOwner(env, params.id, data.user);
  if (check.error) return Response.json({ error: check.error }, { status: check.status });

  const { identifier } = await request.json(); // 支持按用户名或邮箱授权
  const target = await env.DB.prepare('SELECT id FROM users WHERE username = ? OR email = ?')
    .bind(identifier, identifier.toLowerCase()).first();
  if (!target) return Response.json({ error: '目标用户不存在' }, { status: 404 });

  await env.DB.prepare(`
    INSERT OR IGNORE INTO content_permissions (content_id, user_id, granted_by)
    VALUES (?, ?, ?)
  `).bind(params.id, target.id, data.user.id).run();

  return Response.json({ message: '已添加至访问白名单' }, { status: 201 });
}

export async function onRequestDelete({ request, env, params, data }) {
  const check = await verifyOwner(env, params.id, data.user);
  if (check.error) return Response.json({ error: check.error }, { status: check.status });

  const { user_id } = await request.json();
  await env.DB.prepare('DELETE FROM content_permissions WHERE content_id = ? AND user_id = ?')
    .bind(params.id, user_id).run();

  return Response.json({ message: '已移除授权' });
}
