import { canReadContent, canManageContent } from '../../../_utils/rbac.js';

export async function onRequestGet({ env, params, data }) {
  const content = await env.DB.prepare('SELECT * FROM contents WHERE id = ?').bind(params.id).first();
  if (!content) return Response.json({ error: '内容不存在' }, { status: 404 });

  if (!(await canReadContent(env.DB, data.user, content))) {
    return Response.json({ error: '无权访问该内容' }, { status: 403 });
  }
  return Response.json({ content });
}

export async function onRequestPut({ request, env, params, data }) {
  const content = await env.DB.prepare('SELECT * FROM contents WHERE id = ?').bind(params.id).first();
  if (!content) return Response.json({ error: '内容不存在' }, { status: 404 });
  if (!canManageContent(data.user, content)) {
    return Response.json({ error: '无权修改该内容' }, { status: 403 });
  }

  const { title, description, body_json, visibility, status } = await request.json();
  await env.DB.prepare(`
    UPDATE contents
    SET title = COALESCE(?, title),
        description = COALESCE(?, description),
        body_json = COALESCE(?, body_json),
        visibility = COALESCE(?, visibility),
        status = COALESCE(?, status),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(title ?? null, description ?? null, body_json ?? null, visibility ?? null, status ?? null, params.id).run();

  return Response.json({ message: '更新成功' });
}

export async function onRequestDelete({ env, params, data }) {
  const content = await env.DB.prepare('SELECT * FROM contents WHERE id = ?').bind(params.id).first();
  if (!content) return Response.json({ error: '内容不存在' }, { status: 404 });
  if (!canManageContent(data.user, content)) {
    return Response.json({ error: '无权删除该内容' }, { status: 403 });
  }

  await env.DB.prepare('DELETE FROM contents WHERE id = ?').bind(params.id).run();
  return Response.json({ message: '已删除' });
}
